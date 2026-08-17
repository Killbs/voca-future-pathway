import { BadRequestException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SupabaseAdminService } from './supabase-admin.service';
import { ProfilesService } from '../profiles/profiles.service';

describe('AuthService.signup', () => {
  let supabaseAdmin: { client: { auth: { admin: { createUser: jest.Mock } } } };
  let profiles: jest.Mocked<Pick<ProfilesService, 'ensureProfile' | 'upsertSensitiveData' | 'recordConsent'>>;
  let service: AuthService;

  const validDto = {
    email: 'a@a.com',
    password: 'senha1234',
    name: 'Ana',
    birthDate: '2000-01-01',
    acceptedTerms: true,
  };

  beforeEach(() => {
    supabaseAdmin = { client: { auth: { admin: { createUser: jest.fn() } } } };
    profiles = {
      ensureProfile: jest.fn(),
      upsertSensitiveData: jest.fn(),
      recordConsent: jest.fn(),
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

  it('não propaga erro se a criação do profile falhar logo após o signup — fica pra reconciliação preguiçosa no GET /me', async () => {
    supabaseAdmin.client.auth.admin.createUser.mockResolvedValue({
      data: { user: { id: 'user-1', email: 'a@a.com' } },
      error: null,
    });
    profiles.ensureProfile.mockRejectedValue(new Error('db indisponível'));

    const result = await service.signup(validDto);

    expect(result).toEqual({ userId: 'user-1', email: 'a@a.com' });
  });

  it('grava birth_date em sensitive_data via ProfilesService.upsertSensitiveData', async () => {
    supabaseAdmin.client.auth.admin.createUser.mockResolvedValue({
      data: { user: { id: 'user-1', email: 'a@a.com' } },
      error: null,
    });

    await service.signup(validDto);

    expect(profiles.upsertSensitiveData).toHaveBeenCalledWith('user-1', {
      birthDate: new Date('2000-01-01'),
    });
  });

  it('grava consents de terms_of_service e privacy_policy com ip do request', async () => {
    supabaseAdmin.client.auth.admin.createUser.mockResolvedValue({
      data: { user: { id: 'user-1', email: 'a@a.com' } },
      error: null,
    });

    await service.signup(validDto, '203.0.113.1');

    expect(profiles.recordConsent).toHaveBeenCalledWith('user-1', {
      consentType: 'terms_of_service',
      version: '1.0',
      ipAddress: '203.0.113.1',
    });
    expect(profiles.recordConsent).toHaveBeenCalledWith('user-1', {
      consentType: 'privacy_policy',
      version: '1.0',
      ipAddress: '203.0.113.1',
    });
  });

  it('não propaga erro se a escrita de sensitive_data ou consents falhar pós-signup', async () => {
    supabaseAdmin.client.auth.admin.createUser.mockResolvedValue({
      data: { user: { id: 'user-1', email: 'a@a.com' } },
      error: null,
    });
    profiles.upsertSensitiveData.mockRejectedValue(new Error('db indisponível'));
    profiles.recordConsent.mockRejectedValue(new Error('db indisponível'));

    const result = await service.signup(validDto);

    expect(result).toEqual({ userId: 'user-1', email: 'a@a.com' });
  });
});
