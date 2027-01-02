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

/** Preferências que não fazem parte da jornada e sobrevivem ao "começar do zero". */
const KEPT_ON_RESET = ['accessibilityPreferences', 'accountType'] as const;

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
   * Resultado "atual" do usuário = tentativa mais recente **daquele
   * `testType`** por `completedAt` (ver racional de histórico vs. upsert no
   * schema.prisma). `null` quando o usuário ainda não fez aquele teste — o
   * front usa isso para mostrar o estado "Faça o teste".
   *
   * `testType` default `"enneagram"` — é isso que alimenta `GET /me` e
   * `GET /me/test-result` sem query param, ou seja, é o que
   * `AuthContext.tsx`/`ReportsPage.tsx`/`DashboardPage.tsx` etc. consomem
   * hoje. Filtrar por `testType` aqui é obrigatório, não cosmético: sem
   * isso, um usuário que já fez o Eneagrama e depois faz o RIASEC (2ª etapa
   * opcional, decisão de produto — RIASEC é sempre *depois* do Eneagrama)
   * faria `findFirst` (sem filtro) devolver a linha RIASEC mais recente —
   * `resultTypeId: null` — e todo consumidor de Eneagrama regrediria pro
   * estado "faça o teste" mesmo já tendo um resultado válido. Bug real
   * encontrado em revisão (2026-08-18), coberto pelo teste
   * "não perde o resultado de Eneagrama quando existe um RIASEC mais
   * recente do mesmo usuário" em me.service.spec.ts.
   *
   * Formato de retorno: `resultTypeId`/`answers`/`completedAt` continuam
   * exatamente como antes (mesmo shape que o front já consome hoje,
   * `src/lib/api.ts#TestResultResponse`) — `testType`/`algorithmVersion`/
   * `resultPayload` são sempre incluídos também, mas como campos adicionais
   * (nunca substituindo os antigos), para não quebrar consumidores
   * existentes de Eneagrama v1.
   */
  async getLatestTestResult(userId: string, testType: string = 'enneagram') {
    const latest = await this.prisma.testResult.findFirst({
      where: { userId, testType },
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
    const { resultTypeId, answers, resultPayload } = this.computePersistedTestFields(
      testType,
      algorithmVersion,
      dto,
    );

    const created = await this.prisma.testResult.create({
      data: { userId, testType, algorithmVersion, resultTypeId, answers, resultPayload },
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

  /**
   * `CreateTestResultDto` só valida o *shape* do que veio no body — o
   * `ValidationPipe` global usa `whitelist: true` **sem**
   * `forbidNonWhitelisted`, então um campo que tem decorator na DTO (mesmo
   * que `@ValidateIf` o desligue para o `testType` enviado, ex.
   * `resultTypeId`/`answers` num body `testType: "riasec"`) sobrevive ao
   * whitelist — ele só remove chaves que não têm decorator nenhum. Sem esta
   * função, esses campos "sobreviventes" eram gravados como vieram no body
   * (bug real: `{ testType: 'riasec', resultTypeId: 999, answers: [42, -7] }`
   * gravava `result_type_id = 999`, fora do range 1-9 de Eneagrama).
   *
   * Aqui é onde a persistência de fato decide "o que este testType usa":
   *   - `enneagram`: `resultTypeId`/`answers` vêm do body como enviados
   *     (já validados pela DTO); `resultPayload` só é persistido para
   *     `algorithmVersion !== "v1"` (hoje, "v2") — a v1 nunca usou esse
   *     campo, então qualquer `resultPayload` enviado com `testType:
   *     "enneagram"`+`algorithmVersion: "v1"` (que a DTO não valida, já que
   *     não há decorator de shape para esse caso) é descartado aqui, nunca
   *     persistido.
   *   - `riasec`: `resultTypeId`/`answers` são sempre forçados para
   *     `null`/`[]`, **independente do que veio no body** — RIASEC não usa
   *     essas colunas; `resultPayload` (já validado como obrigatório pela
   *     DTO) é o que é persistido.
   *   - qualquer outro valor (não deveria chegar aqui — `CreateTestResultDto
   *     .testType` já rejeita via `@IsIn` — mas defensivo): não persiste
   *     nenhum campo específico de teste.
   */
  private computePersistedTestFields(
    testType: string,
    algorithmVersion: string,
    dto: CreateTestResultDto,
  ): { resultTypeId: number | null; answers: number[]; resultPayload: Prisma.InputJsonValue | undefined } {
    if (testType === 'enneagram') {
      return {
        resultTypeId: dto.resultTypeId ?? null,
        answers: dto.answers ?? [],
        resultPayload: algorithmVersion !== 'v1' ? this.toJsonValue(dto.resultPayload) : undefined,
      };
    }

    if (testType === 'riasec') {
      return {
        resultTypeId: null,
        answers: [],
        resultPayload: this.toJsonValue(dto.resultPayload),
      };
    }

    return { resultTypeId: null, answers: [], resultPayload: undefined };
  }

  /**
   * `dto.resultPayload` chega como instância de classe (class-transformer,
   * ver CreateTestResultDto/RiasecResultPayloadDto) — Prisma exige um valor
   * JSON "puro" (com index signature de string), não uma instância; o
   * round-trip por JSON garante um objeto plano equivalente.
   */
  private toJsonValue(value: unknown): Prisma.InputJsonValue | undefined {
    return value != null ? (JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue) : undefined;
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
   * Cópia dos dados do titular (GET /me/export) — LGPD, art. 18. Inclui tudo o
   * que guardamos sobre a pessoa, menos o que não é dela para levar: o hash do
   * token do responsável e o CPF cifrado (só indicamos se existe).
   */
  async exportMe(userId: string, email?: string) {
    const profile = await this.prisma.profile.findUnique({
      where: { id: userId },
      include: {
        sensitiveData: true,
        consents: { orderBy: { grantedAt: 'asc' } },
        testResults: { orderBy: { completedAt: 'asc' } },
        simulationSessions: { orderBy: { startedAt: 'asc' }, include: { messages: { orderBy: { turnNumber: 'asc' } } } },
      },
    });
    if (!profile) throw new NotFoundException('Perfil não encontrado.');

    const { sensitiveData, consents, testResults, simulationSessions, ...account } = profile;
    this.logger.log(JSON.stringify({ event: 'data_exported', userId }));
    return {
      exportedAt: new Date().toISOString(),
      account: { ...account, email: email ?? null },
      personal: sensitiveData && {
        birthDate: sensitiveData.birthDate,
        gender: sensitiveData.gender,
        guardianEmail: sensitiveData.guardianEmail,
        guardianConsentAt: sensitiveData.guardianConsentAt,
        hasCpf: sensitiveData.cpfEncrypted != null,
      },
      consents,
      testResults,
      simulations: simulationSessions,
    };
  }

  /** Apaga a jornada (DELETE /me/journey) numa transação só: ou some tudo, ou nada. */
  async resetJourney(userId: string) {
    await this.prisma.$transaction(async (tx) => {
      const profile = await tx.profile.findUnique({ where: { id: userId } });
      if (!profile) throw new NotFoundException('Perfil não encontrado.');
      const current = (profile.preferences ?? {}) as Record<string, unknown>;
      const preferences = Object.fromEntries(KEPT_ON_RESET.filter((key) => key in current).map((key) => [key, current[key]]));
      await tx.testResult.deleteMany({ where: { userId } });
      await tx.simulationSession.deleteMany({ where: { userId } });
      await tx.profile.update({ where: { id: userId }, data: { status: null, preferences: preferences as Prisma.InputJsonValue } });
    });
    this.logger.log(JSON.stringify({ event: 'journey_reset', userId }));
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
