import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { MeController } from './me.controller';
import { MeService } from './me.service';
import { ProfilesModule } from '../profiles/profiles.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [PassportModule, ProfilesModule, AuthModule],
  controllers: [MeController],
  providers: [MeService],
})
export class MeModule {}
