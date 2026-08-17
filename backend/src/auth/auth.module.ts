import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { SupabaseAdminService } from './supabase-admin.service';
import { JwtStrategy } from './jwt.strategy';
import { ProfilesModule } from '../profiles/profiles.module';
import { GuardianConsentModule } from '../guardian-consent/guardian-consent.module';

@Module({
  imports: [PassportModule, ProfilesModule, GuardianConsentModule],
  controllers: [AuthController],
  providers: [AuthService, SupabaseAdminService, JwtStrategy],
  exports: [SupabaseAdminService],
})
export class AuthModule {}
