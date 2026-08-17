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
}
