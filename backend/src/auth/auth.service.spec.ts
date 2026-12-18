import { BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SupabaseAdminService } from './supabase-admin.service';
import { ProfilesService } from '../profiles/profiles.service';
import { GuardianConsentService } from '../guardian-consent/guardian-consent.service';

describe('AuthService.signup', () => {
  let supabaseAdmin: {
    client: { auth: { admin: { createUser: jest.Mock; deleteUser: jest.Mock } } };
  };
  let profiles: jest.Mocked<Pick<ProfilesService, 'createProfileWithConsents'>>;
  let guardianConsent: jest.Mocked<Pick<GuardianConsentService, 'issueToken'>>;
  let service: AuthService;

  const validDto = {
    email: 'a@a.com',
    password: 'senha1234',
    name: 'Ana',
    birthDate: '2000-01-01',
    acceptedTerms: true,
  };

  const minorDto = {
    ...validDto,
    birthDate: '2015-01-01',
    guardianEmail: 'responsavel@example.com',
  };

  beforeEach(() => {
    supabaseAdmin = {
      client: { auth: { admin: { createUser: jest.fn(), deleteUser: jest.fn() } } },
    };
    profiles = {
      createProfileWithConsents: jest.fn(),
    };
    guardianConsent = {
      issueToken: jest.fn(),
    };
    service = new AuthService(
      supabaseAdmin as unknown as SupabaseAdminService,
      profiles as unknown as ProfilesService,
      guardianConsent as unknown as GuardianConsentService,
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
    profiles.createProfileWithConsents.mockResolvedValue({ id: 'user-1' } as never);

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
    profiles.createProfileWithConsents.mockResolvedValue({ id: 'user-1' } as never);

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
    profiles.createProfileWithConsents.mockResolvedValue({ id: 'user-1' } as never);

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

  describe('menor de idade — guardianEmail e emissão do token de consentimento', () => {
    it('grava guardianEmail dentro da mesma transação de createProfileWithConsents', async () => {
      supabaseAdmin.client.auth.admin.createUser.mockResolvedValue({
        data: { user: { id: 'user-1', email: 'a@a.com' } },
        error: null,
      });
      profiles.createProfileWithConsents.mockResolvedValue({ id: 'user-1' } as never);
      guardianConsent.issueToken.mockResolvedValue({ token: 'raw-token', expiresAt: new Date('2026-08-24') });

      await service.signup(minorDto);

      expect(profiles.createProfileWithConsents).toHaveBeenCalledWith(
        'user-1',
        expect.objectContaining({ guardianEmail: 'responsavel@example.com' }),
      );
    });

    it('emite o token de consentimento do responsável e devolve confirmUrl/expiresAt na resposta', async () => {
      supabaseAdmin.client.auth.admin.createUser.mockResolvedValue({
        data: { user: { id: 'user-1', email: 'a@a.com' } },
        error: null,
      });
      profiles.createProfileWithConsents.mockResolvedValue({ id: 'user-1' } as never);
      guardianConsent.issueToken.mockResolvedValue({ token: 'raw-token', expiresAt: new Date('2026-08-24T00:00:00.000Z') });

      const result = await service.signup(minorDto);

      expect(guardianConsent.issueToken).toHaveBeenCalledWith('user-1');
      expect(result).toEqual({
        userId: 'user-1',
        email: 'a@a.com',
        guardianConsent: {
          required: true,
          confirmUrl: expect.stringContaining('token=raw-token'),
          expiresAt: '2026-08-24T00:00:00.000Z',
        },
      });
    });

    it('não emite token nem inclui guardianConsent na resposta para usuário adulto', async () => {
      supabaseAdmin.client.auth.admin.createUser.mockResolvedValue({
        data: { user: { id: 'user-1', email: 'a@a.com' } },
        error: null,
      });
      profiles.createProfileWithConsents.mockResolvedValue({ id: 'user-1' } as never);

      const result = await service.signup(validDto);

      expect(guardianConsent.issueToken).not.toHaveBeenCalled();
      expect(result).toEqual({ userId: 'user-1', email: 'a@a.com' });
    });

    it('não falha o signup se a emissão do token falhar — profile/consents já commitados', async () => {
      supabaseAdmin.client.auth.admin.createUser.mockResolvedValue({
        data: { user: { id: 'user-1', email: 'a@a.com' } },
        error: null,
      });
      profiles.createProfileWithConsents.mockResolvedValue({ id: 'user-1' } as never);
      guardianConsent.issueToken.mockRejectedValue(new Error('db indisponível'));

      const result = await service.signup(minorDto);

      expect(result).toEqual({
        userId: 'user-1',
        email: 'a@a.com',
        guardianConsent: { required: true, confirmUrl: null, expiresAt: null },
      });
    });
  });
});
