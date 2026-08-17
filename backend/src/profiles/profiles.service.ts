import { Injectable, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export interface EnsureProfileDefaults {
  name: string;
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
}
