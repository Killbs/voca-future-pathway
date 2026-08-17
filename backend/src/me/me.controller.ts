import { Body, Controller, Delete, Get, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { SupabaseJwtPayload } from '../auth/jwt.strategy';
import { MeService } from './me.service';
import { UpdateMeDto } from './dto/update-me.dto';
import { CreateConsentDto } from './dto/create-consent.dto';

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

  @Delete()
  async deleteMe(@CurrentUser() user: SupabaseJwtPayload) {
    await this.me.deleteMe(user.sub);
    return { deleted: true };
  }
}
