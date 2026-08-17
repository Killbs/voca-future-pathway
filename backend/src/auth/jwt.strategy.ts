import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import * as jwksRsa from 'jwks-rsa';

export interface SupabaseJwtPayload {
  sub: string;
  email?: string;
  role?: string;
  [key: string]: unknown;
}

/**
 * Valida o JWT emitido pelo Supabase Auth via JWKS do projeto — o backend
 * nunca reimplementa login, só confirma que o token é legítimo (ver
 * docs/architecture.md).
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      issuer: config.get<string>('SUPABASE_JWT_ISSUER'),
      // Supabase assina com chaves assimétricas via JWKS — o algoritmo real
      // depende da configuração do projeto (local usa EC/ES256; projetos
      // Cloud mais antigos podem usar RSA/RS256). Aceitar os dois em vez de
      // travar em um só evita rejeitar tokens válidos por alg mismatch.
      algorithms: ['ES256', 'RS256'],
      secretOrKeyProvider: jwksRsa.passportJwtSecret({
        cache: true,
        rateLimit: true,
        jwksRequestsPerMinute: 5,
        jwksUri: config.getOrThrow<string>('SUPABASE_JWKS_URI'),
      }),
    });
  }

  async validate(payload: SupabaseJwtPayload): Promise<SupabaseJwtPayload> {
    // passport-jwt já rejeita token expirado/assinatura inválida antes de
    // chegar aqui; isso só repassa o payload para req.user.
    return payload;
  }
}
