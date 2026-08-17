import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsString } from 'class-validator';

export const CONSENT_TYPES = ['terms_of_service', 'privacy_policy', 'data_processing_minor'] as const;
export type ConsentType = (typeof CONSENT_TYPES)[number];

export class CreateConsentDto {
  @ApiProperty({ enum: CONSENT_TYPES })
  @IsIn(CONSENT_TYPES)
  consentType!: ConsentType;

  @ApiProperty()
  @IsString()
  version!: string;
}
