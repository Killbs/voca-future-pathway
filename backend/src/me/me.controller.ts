import { Body, Controller, Delete, Get, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { SupabaseJwtPayload } from '../auth/jwt.strategy';
import { MeService } from './me.service';
import { UpdateMeDto } from './dto/update-me.dto';
import { CreateConsentDto } from './dto/create-consent.dto';
import { CreateTestResultDto } from './dto/create-test-result.dto';
import { GetTestResultQueryDto } from './dto/get-test-result-query.dto';

@ApiTags('me')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('me')
export class MeController {
  constructor(private readonly me: MeService) {}

  @Get()
  getMe(@CurrentUser() user: SupabaseJwtPayload) {
    return this.me.getMe(user.sub, user.email);
  }

  @Patch()
  updateMe(@CurrentUser() user: SupabaseJwtPayload, @Body() dto: UpdateMeDto) {
    return this.me.updateMe(user.sub, dto);
  }

  @Post('consents')
  addConsent(
    @CurrentUser() user: SupabaseJwtPayload,
    @Body() dto: CreateConsentDto,
    @Req() req: Request,
  ) {
    return this.me.addConsent(user.sub, dto, req.ip);
  }

  @Get('test-result')
  getTestResult(@CurrentUser() user: SupabaseJwtPayload, @Query() query: GetTestResultQueryDto) {
    return this.me.getLatestTestResult(user.sub, query.testType ?? 'enneagram');
  }

  @Post('test-result')
  addTestResult(@CurrentUser() user: SupabaseJwtPayload, @Body() dto: CreateTestResultDto) {
    return this.me.addTestResult(user.sub, dto);
  }

  /** Cópia dos dados do titular em formato legível por máquina — LGPD, art. 18. */
  @Get('export')
  exportMe(@CurrentUser() user: SupabaseJwtPayload) {
    return this.me.exportMe(user.sub, user.email);
  }

  /** "Começar do zero": apaga testes, simulações e escolhas, e mantém a conta. */
  @Delete('journey')
  async resetJourney(@CurrentUser() user: SupabaseJwtPayload) {
    await this.me.resetJourney(user.sub);
    return { reset: true };
  }

  @Delete()
  async deleteMe(@CurrentUser() user: SupabaseJwtPayload) {
    await this.me.deleteMe(user.sub);
    return { deleted: true };
  }
}
