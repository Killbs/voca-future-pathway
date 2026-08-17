import { Injectable, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { ConsentType } from '../me/dto/create-consent.dto';

export interface EnsureProfileDefaults {
  name: string;
}

export interface UpsertSensitiveDataInput {
  birthDate?: Date;
  gender?: string;
}

export interface RecordConsentInput {
  consentType: ConsentType;
  version: string;
  ipAddress?: string | null;
}

@Injectable()
export class ProfilesService {
  private readonly logger = new Logger(ProfilesService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Reconciliação preguiçosa: o signup no Supabase Auth e a criação da linha
   * em `profiles` não são uma transação só (são dois sistemas). Em vez de
   * tentar atomicidade entre eles, todo caminho que precisa do perfil passa
   * por aqui e cria a linha se ela ainda não existir — decisão validada em
   * docs/architecture.md.
   */
  async ensureProfile(userId: string, defaults: EnsureProfileDefaults) {
    const existing = await this.prisma.profile.findUnique({ where: { id: userId } });
    if (existing) {
      return existing;
    }

    this.logger.log(
      JSON.stringify({ event: 'profile_reconciled', userId }),
    );

    return this.prisma.profile.create({
      data: {
        id: userId,
        name: defaults.name,
      },
    });
  }

  async getFullProfile(userId: string) {
    return this.prisma.profile.findUnique({
      where: { id: userId },
      include: { sensitiveData: true },
    });
  }

  async updatePreferences(userId: string, patch: Record<string, unknown>) {
    const current = await this.prisma.profile.findUniqueOrThrow({ where: { id: userId } });
    const preferences = { ...(current.preferences as Record<string, unknown>), ...patch };
    return this.prisma.profile.update({
      where: { id: userId },
      data: { preferences: preferences as Prisma.InputJsonValue },
    });
  }

  async updateBasicFields(userId: string, patch: { name?: string; avatarUrl?: string; status?: string }) {
    return this.prisma.profile.update({ where: { id: userId }, data: patch });
  }

  async deleteProfile(userId: string) {
    // sensitive_data e consents têm onDelete: Cascade a partir de profiles.
    await this.prisma.profile.delete({ where: { id: userId } });
  }

  /**
   * Upsert por userId: usado hoje só pelo signup, pra gravar `birth_date`
   * (sem isso `is_minor` nunca sai de `false` — ver docs/architecture.md).
   * Upsert em vez de create puro porque a reconciliação preguiçosa pode
   * eventualmente chamar isso mais de uma vez para o mesmo usuário.
   */
  async upsertSensitiveData(userId: string, data: UpsertSensitiveDataInput) {
    return this.prisma.sensitiveData.upsert({
      where: { userId },
      create: { userId, ...data },
      update: { ...data },
    });
  }

  /**
   * Ponto único de escrita em `consents`, reaproveitado por `MeService.addConsent`
   * (POST /me/consents, com sessão) e por `AuthService.signup` (sem sessão —
   * o usuário ainda não tem JWT nesse ponto do fluxo).
   */
  async recordConsent(userId: string, data: RecordConsentInput) {
    return this.prisma.consent.create({
      data: {
        userId,
        consentType: data.consentType,
        version: data.version,
        ipAddress: data.ipAddress ?? undefined,
      },
    });
  }

  /**
   * Escreve profile + sensitive_data (birth_date + guardian_email, quando
   * informado) + consents numa única transação — usado só pelo signup
   * (AuthService). Diferente de `ensureProfile` (reconciliação preguiçosa
   * tolerante a falha parcial, própria de um `profile` "comum"), aqui não
   * há reconciliação possível pra birth_date/guardian_email/consents: o
   * dado só existe no request de signup, então uma falha parcial perderia
   * prova de consentimento LGPD ou zeraria a proteção a menores
   * silenciosamente. Se qualquer escrita falhar, tudo é revertido
   * (Postgres) e quem chama é responsável por desfazer o usuário no
   * Supabase Auth e devolver erro ao cliente — nunca 201 com dado
   * faltando.
   *
   * `guardianEmail` só é gravado aqui (não há reconciliação preguiçosa
   * para ele, assim como birth_date) — a emissão do token de consentimento
   * do responsável é responsabilidade de `GuardianConsentService`, chamado
   * por `AuthService.signup` DEPOIS desta transação commitar.
   */
  async createProfileWithConsents(
    userId: string,
    data: { name: string; birthDate: Date; guardianEmail?: string; consents: RecordConsentInput[] },
  ) {
    return this.prisma.$transaction(async (tx) => {
      const profile = await tx.profile.create({ data: { id: userId, name: data.name } });

      await tx.sensitiveData.upsert({
        where: { userId },
        create: { userId, birthDate: data.birthDate, guardianEmail: data.guardianEmail },
        update: { birthDate: data.birthDate, guardianEmail: data.guardianEmail },
      });

      await tx.consent.createMany({
        data: data.consents.map((consent) => ({
          userId,
          consentType: consent.consentType,
          version: consent.version,
          ipAddress: consent.ipAddress ?? undefined,
        })),
      });

      return profile;
    });
  }
}
