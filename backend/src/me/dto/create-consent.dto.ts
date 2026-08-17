import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsString } from 'class-validator';

export const CONSENT_TYPES = ['terms_of_service', 'privacy_policy', 'data_processing_minor'] as const;
export type ConsentType = (typeof CONSENT_TYPES)[number];

/**
 * Versão "atual" dos documentos de termos/privacidade usada quando o
 * consentimento é capturado por um fluxo do backend (hoje só o signup) em
 * vez de vir explicitamente do client. Sem conteúdo jurídico versionado
 * ainda (fora de escopo deste corte) — bump manual quando isso existir.
 */
export const CURRENT_CONSENT_VERSION = '1.0';

/** Consents exigidos no cadastro — ver docs/architecture.md. */
export const SIGNUP_REQUIRED_CONSENT_TYPES = ['terms_of_service', 'privacy_policy'] as const satisfies readonly ConsentType[];

export class CreateConsentDto {
  @ApiProperty({ enum: CONSENT_TYPES })
  @IsIn(CONSENT_TYPES)
  consentType!: ConsentType;

  @ApiProperty()
  @IsString()
  version!: string;
}
