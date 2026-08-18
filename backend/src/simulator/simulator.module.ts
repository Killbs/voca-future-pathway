import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { SimulatorController } from './simulator.controller';
import { SimulatorService } from './simulator.service';
import { ProfilesModule } from '../profiles/profiles.module';
import { AuthModule } from '../auth/auth.module';
import { anthropicClientProvider } from './anthropic-client.provider';
import { SimulatorUserThrottlerGuard } from '../common/guards/simulator-user-throttler.guard';

@Module({
  imports: [PassportModule, ProfilesModule, AuthModule],
  controllers: [SimulatorController],
  providers: [SimulatorService, anthropicClientProvider, SimulatorUserThrottlerGuard],
})
export class SimulatorModule {}
