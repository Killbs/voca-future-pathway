import { BadRequestException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SupabaseAdminService } from './supabase-admin.service';
import { ProfilesService } from '../profiles/profiles.service';

describe('AuthService.signup', () => {
  let supabaseAdmin: { client: { auth: { admin: { createUser: jest.Mock } } } };
  let profiles: jest.Mocked<Pick<ProfilesService, 'ensureProfile'>>;
  let service: AuthService;

  beforeEach(() => {
    supabaseAdmin = { client: { auth: { admin: { createUser: jest.fn() } } } };
    profiles = { ensureProfile: jest.fn() };
    service = new AuthService(
      supabaseAdmin as unknown as SupabaseAdminService,
      profiles as unknown as ProfilesService,
    );
  });

  it('lança BadRequestException quando o Supabase Auth rejeita o signup', async () => {
    supabaseAdmin.client.auth.admin.createUser.mockResolvedValue({
      data: { user: null },
      error: { message: 'email já cadastrado' },
    });

    await expect(
      service.signup({ email: 'a@a.com', password: 'senha1234', name: 'Ana' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('não propaga erro se a criação do profile falhar logo após o signup — fica pra reconciliação preguiçosa no GET /me', async () => {
    supabaseAdmin.client.auth.admin.createUser.mockResolvedValue({
      data: { user: { id: 'user-1', email: 'a@a.com' } },
      error: null,
    });
    profiles.ensureProfile.mockRejectedValue(new Error('db indisponível'));

    const result = await service.signup({ email: 'a@a.com', password: 'senha1234', name: 'Ana' });

    expect(result).toEqual({ userId: 'user-1', email: 'a@a.com' });
  });
});
