import { BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SupabaseAdminService } from './supabase-admin.service';
import { ProfilesService } from '../profiles/profiles.service';

describe('AuthService.signup', () => {
  let supabaseAdmin: {
    client: { auth: { admin: { createUser: jest.Mock; deleteUser: jest.Mock } } };
  };
  let profiles: jest.Mocked<Pick<ProfilesService, 'createProfileWithConsents'>>;
  let service: AuthService;

  const validDto = {
    email: 'a@a.com',
    password: 'senha1234',
    name: 'Ana',
    birthDate: '2000-01-01',
    acceptedTerms: true,
  };

  beforeEach(() => {
    supabaseAdmin = {
      client: { auth: { admin: { createUser: jest.fn(), deleteUser: jest.fn() } } },
    };
    profiles = {
      createProfileWithConsents: jest.fn(),
    };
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

    await expect(service.signup(validDto)).rejects.toBeInstanceOf(BadRequestException);
  });

  it('lança BadRequestException e não chama o Supabase Auth quando acceptedTerms é false', async () => {
    await expect(service.signup({ ...validDto, acceptedTerms: false })).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(supabaseAdmin.client.auth.admin.createUser).not.toHaveBeenCalled();
  });

  it('cria o usuário já com e-mail confirmado (ambiente sem infra de e-mail real)', async () => {
    supabaseAdmin.client.auth.admin.createUser.mockResolvedValue({
      data: { user: { id: 'user-1', email: 'a@a.com' } },
      error: null,
    });
    profiles.createProfileWithConsents.mockResolvedValue({ id: 'user-1' } as any);

    await service.signup(validDto);

    expect(supabaseAdmin.client.auth.admin.createUser).toHaveBeenCalledWith(
      expect.objectContaining({ email_confirm: true }),
    );
  });

  it('grava profile + birth_date + consents numa única chamada transacional', async () => {
    supabaseAdmin.client.auth.admin.createUser.mockResolvedValue({
      data: { user: { id: 'user-1', email: 'a@a.com' } },
      error: null,
    });
    profiles.createProfileWithConsents.mockResolvedValue({ id: 'user-1' } as any);

    await service.signup(validDto, '203.0.113.1');

    expect(profiles.createProfileWithConsents).toHaveBeenCalledWith('user-1', {
      name: 'Ana',
      birthDate: new Date('2000-01-01'),
      consents: [
        { consentType: 'terms_of_service', version: '1.0', ipAddress: '203.0.113.1' },
        { consentType: 'privacy_policy', version: '1.0', ipAddress: '203.0.113.1' },
      ],
    });
  });

  it('devolve { userId, email } quando tudo dá certo', async () => {
    supabaseAdmin.client.auth.admin.createUser.mockResolvedValue({
      data: { user: { id: 'user-1', email: 'a@a.com' } },
      error: null,
    });
    profiles.createProfileWithConsents.mockResolvedValue({ id: 'user-1' } as any);

    const result = await service.signup(validDto);

    expect(result).toEqual({ userId: 'user-1', email: 'a@a.com' });
  });

  it('desfaz o usuário no Supabase Auth e lança 5xx quando a escrita transacional falha — nunca 201 com dado faltando', async () => {
    supabaseAdmin.client.auth.admin.createUser.mockResolvedValue({
      data: { user: { id: 'user-1', email: 'a@a.com' } },
      error: null,
    });
    profiles.createProfileWithConsents.mockRejectedValue(new Error('db indisponível'));
    supabaseAdmin.client.auth.admin.deleteUser.mockResolvedValue({ error: null });

    await expect(service.signup(validDto)).rejects.toBeInstanceOf(InternalServerErrorException);
    expect(supabaseAdmin.client.auth.admin.deleteUser).toHaveBeenCalledWith('user-1');
  });

  it('ainda lança 5xx mesmo se a compensação (deleteUser) também falhar', async () => {
    supabaseAdmin.client.auth.admin.createUser.mockResolvedValue({
      data: { user: { id: 'user-1', email: 'a@a.com' } },
      error: null,
    });
    profiles.createProfileWithConsents.mockRejectedValue(new Error('db indisponível'));
    supabaseAdmin.client.auth.admin.deleteUser.mockResolvedValue({ error: { message: 'boom' } });

    await expect(service.signup(validDto)).rejects.toBeInstanceOf(InternalServerErrorException);
  });
});
