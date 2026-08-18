import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { ProfilesService } from '../profiles/profiles.service';
import { SupabaseAdminService } from '../auth/supabase-admin.service';
import { UpdateMeDto } from './dto/update-me.dto';
import { CreateConsentDto } from './dto/create-consent.dto';
import { CreateTestResultDto } from './dto/create-test-result.dto';

interface SensitiveDataWithMinorFlag {
  user_id: string;
  birth_date: Date | null;
  gender: string | null;
  guardian_email: string | null;
  guardian_consent_at: Date | null;
  is_minor: boolean;
}

@Injectable()
export class MeService {
  private readonly logger = new Logger(MeService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly profiles: ProfilesService,
    private readonly supabaseAdmin: SupabaseAdminService,
  ) {}

  /**
   * Reconciliação preguiçosa: se o usuário existe no Supabase Auth mas por
   * algum motivo não tem profile ainda (signup parcialmente falho), cria
   * aqui em vez de devolver 404 — ver docs/architecture.md.
   */
  async getMe(userId: string, fallbackEmail?: string) {
    const profile = await this.profiles.ensureProfile(userId, {
      name: fallbackEmail?.split('@')[0] ?? 'Usuário',
    });

    // is_minor nunca é lido de uma coluna armazenada — vem da view que
    // deriva a partir de birth_date em tempo de consulta.
    const [sensitive] = await this.prisma.$queryRaw<SensitiveDataWithMinorFlag[]>`
      SELECT user_id, birth_date, gender, guardian_email, guardian_consent_at, is_minor
      FROM sensitive_data_with_minor_flag
      WHERE user_id = ${userId}::uuid
    `;

    const testResult = await this.getLatestTestResult(userId);

    return {
      id: profile.id,
      name: profile.name,
      avatarUrl: profile.avatarUrl,
      plan: profile.plan,
      status: profile.status,
      preferences: profile.preferences,
      isMinor: sensitive?.is_minor ?? false,
      guardianConsentAt: sensitive?.guardian_consent_at ?? null,
      testResult,
    };
  }

  /**
   * Resultado "atual" do usuário = tentativa mais recente por `completedAt`
   * (ver racional de histórico vs. upsert no schema.prisma). `null` quando o
   * usuário ainda não fez o teste — o front usa isso para mostrar o estado
   * "Faça o teste".
   *
   * Formato de retorno: `resultTypeId`/`answers`/`completedAt` continuam
   * exatamente como antes (mesmo shape que o front já consome hoje,
   * `src/lib/api.ts#TestResultResponse`) — `testType`/`algorithmVersion`/
   * `resultPayload` são sempre incluídos também, mas como campos adicionais
   * (nunca substituindo os antigos), para não quebrar consumidores
   * existentes de Eneagrama v1.
   */
  async getLatestTestResult(userId: string) {
    const latest = await this.prisma.testResult.findFirst({
      where: { userId },
      orderBy: { completedAt: 'desc' },
    });

    if (!latest) return null;

    return this.toTestResultResponse(latest);
  }

  /**
   * Persiste uma nova tentativa do teste vocacional (POST /me/test-result).
   * Sempre insere uma linha nova — nunca faz upsert sobre a anterior (ver
   * racional no schema.prisma: histórico serve para auditoria e para
   * reprocessamento futuro se o algoritmo mudar).
   *
   * `testType`/`algorithmVersion` default para "enneagram"/"v1" quando
   * ausentes no DTO — mantém o formato antigo (`{ resultTypeId, answers }`,
   * sem esses campos no body) funcionando exatamente como antes.
   */
  async addTestResult(userId: string, dto: CreateTestResultDto) {
    // Reconciliação preguiçosa também aqui: garante que a FK para profiles
    // não falhe se, por algum motivo, o profile ainda não existir.
    await this.profiles.ensureProfile(userId, { name: 'Usuário' });

    const testType = dto.testType ?? 'enneagram';
    const algorithmVersion = dto.algorithmVersion ?? 'v1';

    // `dto.resultPayload` chega como instância de classe (class-transformer,
    // ver CreateTestResultDto/RiasecResultPayloadDto) — Prisma exige um
    // valor JSON "puro" (com index signature de string), não uma instância;
    // o round-trip por JSON garante um objeto plano equivalente.
    const resultPayload: Prisma.InputJsonValue | undefined = dto.resultPayload
      ? (JSON.parse(JSON.stringify(dto.resultPayload)) as Prisma.InputJsonValue)
      : undefined;

    const created = await this.prisma.testResult.create({
      data: {
        userId,
        testType,
        algorithmVersion,
        resultTypeId: dto.resultTypeId ?? null,
        answers: dto.answers ?? [],
        resultPayload,
      },
    });

    this.logger.log(
      JSON.stringify({
        event: 'test_result_saved',
        userId,
        testType: created.testType,
        algorithmVersion: created.algorithmVersion,
        resultTypeId: created.resultTypeId,
      }),
    );

    return this.toTestResultResponse(created);
  }

  private toTestResultResponse(row: {
    resultTypeId: number | null;
    answers: number[];
    completedAt: Date;
    testType: string;
    algorithmVersion: string;
    resultPayload: unknown;
  }) {
    return {
      resultTypeId: row.resultTypeId,
      answers: row.answers,
      completedAt: row.completedAt,
      testType: row.testType,
      algorithmVersion: row.algorithmVersion,
      resultPayload: row.resultPayload ?? null,
    };
  }

  async updateMe(userId: string, dto: UpdateMeDto) {
    if (dto.preferences) {
      await this.profiles.updatePreferences(userId, dto.preferences);
    }
    const { name, avatarUrl, status } = dto;
    if (name !== undefined || avatarUrl !== undefined || status !== undefined) {
      await this.profiles.updateBasicFields(userId, { name, avatarUrl, status });
    }
    return this.getMe(userId);
  }

  async addConsent(userId: string, dto: CreateConsentDto, ipAddress?: string) {
    // Delegado pra ProfilesService.recordConsent — mesmo ponto de escrita
    // usado pelo signup (AuthService), pra não duplicar a lógica de gravação
    // em `consents`.
    return this.profiles.recordConsent(userId, {
      consentType: dto.consentType,
      version: dto.version,
      ipAddress,
    });
  }

  /**
   * Exclusão real de conta (DELETE /me) — LGPD Art. 18 (direito de
   * eliminação). Remove o profile (cascade cuida de sensitive_data e
   * consents) e o usuário no Supabase Auth via service role.
   */
  async deleteMe(userId: string) {
    const profile = await this.prisma.profile.findUnique({ where: { id: userId } });
    if (!profile) {
      throw new NotFoundException('Perfil não encontrado.');
    }

    await this.profiles.deleteProfile(userId);

    const { error } = await this.supabaseAdmin.client.auth.admin.deleteUser(userId);
    if (error) {
      this.logger.error(
        JSON.stringify({ event: 'auth_user_deletion_failed', userId, error: error.message }),
      );
      throw error;
    }

    this.logger.log(JSON.stringify({ event: 'account_deleted', userId }));
  }
}
