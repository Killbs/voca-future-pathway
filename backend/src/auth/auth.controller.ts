import { Body, Controller, Post, Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Request } from 'express';
import { AuthService } from './auth.service';
import { SignupDto } from './dto/signup.dto';
import { SIGNUP_THROTTLE } from '../common/rate-limit.constants';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  /**
   * 5 req / 10 min por IP (`ThrottlerGuard` padrão, sem customização — ver
   * docs/architecture.md, "Rate limit + teto de sessões diário no
   * simulador"): `signup` passa pela Admin API do Supabase, não pelo
   * endpoint público do GoTrue, então o rate limit nativo do Supabase não
   * protege esse endpoint hoje.
   */
  @Throttle({ default: SIGNUP_THROTTLE })
  @Post('signup')
  signup(@Body() dto: SignupDto, @Req() req: Request) {
    return this.auth.signup(dto, req.ip);
  }
}
