import { beforeEach, describe, expect, it } from 'vitest';
import type { User } from '@/contexts/AuthContext';
import { enneagramTypes } from '@/data/enneagramTypes';
import { findProfessionFutureVisionByKey } from '@/data/professionFutureVision';
import { saveCaseExperience, saveExperience } from '@/features/workday/storage';
import { checkInterest, INTERESTS, MAX_INTERESTS, readInterests } from './interests';
import { suggestCareers } from './suggest';
import { buildPortrait } from './portrait';

const day = (wouldDo: 'sim' | 'talvez' | 'nao') => ({ completedAt: '2027-01-02', feelings: {}, wouldDo });
const none = { interests: [], typeIds: [], experiences: {} };

describe('interesses', () => {
  it('a lista não repete nomes e cada carreira ligada existe na plataforma', () => {
    expect(new Set(INTERESTS.map((item) => item.label)).size).toBe(INTERESTS.length);
    INTERESTS.forEach((item) => item.careers.forEach((key) => expect(key === 'marketing' || findProfessionFutureVisionByKey(key)).toBeTruthy()));
  });
  it('quem nunca escolheu não recebe tags prontas', () => expect(readInterests({})).toEqual([]));
  it('aproveita o campo antigo de Configurações, mas a escolha nova vale mais, mesmo vazia', () => {
    expect(readInterests({ areasOfInterest: ['Design', 'Tecnologia'] })).toEqual(['Desenho e design', 'Tecnologia']);
    expect(readInterests({ areasOfInterest: ['Design'], interests: [] })).toEqual([]);
  });
  it('aceita texto próprio e reconhece o que já está na lista', () => {
    expect(checkInterest('  astronomia ', [])).toEqual({ label: 'Astronomia' });
    expect(checkInterest('musica', [])).toEqual({ label: 'Música' });
  });
  it('recusa repetido, contato, ofensa, texto curto e excesso', () => {
    expect(checkInterest('MÚSICA', ['Música']).error).toMatch(/já está/);
    expect(checkInterest('ana@exemplo.com', []).error).toMatch(/contatos/);
    expect(checkInterest('11999998888', []).error).toMatch(/contatos/);
    expect(checkInterest('idiota', []).error).toMatch(/outra palavra/);
    expect(checkInterest('a', []).error).toBeTruthy();
    expect(checkInterest('Xadrez', Array.from({ length: MAX_INTERESTS }, (_, i) => `x${i}`)).error).toMatch(/Retire um/);
  });
  it('fala de risco abre a ajuda e não vira tag', () => expect(checkInterest('quero morrer', [])).toEqual({ crisis: true }));
});

describe('sugestões', () => {
  it('sem nada marcado, não inventa sugestão', () => expect(suggestCareers(none)).toEqual([]));
  it('Tecnologia traz o caso de Dev primeiro, com o motivo', () => {
    const [first] = suggestCareers({ ...none, interests: ['Tecnologia', 'Jogos'] });
    expect(first).toMatchObject({ key: 'dev_software', reason: 'Porque você marcou Tecnologia e Jogos.', action: { to: '/dashboard/simulador/dev_software/mesa' } });
  });
  it('a persona também conta, e isso é dito', () => {
    expect(suggestCareers({ ...none, typeIds: [5] })[0].reason).toBe('Porque você tem uma persona que combina com ela.');
  });
  it('depois de viver o caso: "faria" sobe, "não faria" some', () => {
    const interests = ['Debates', 'Tecnologia', 'Jogos'];
    const yes = suggestCareers({ ...none, interests, experiences: { advocacia: day('sim') } });
    expect(yes[0]).toMatchObject({ key: 'advocacia', action: { to: '/dashboard/futuro?profession=advocacia' } });
    expect(suggestCareers({ ...none, interests, experiences: { advocacia: day('nao') } }).map((s) => s.key)).not.toContain('advocacia');
  });
  it('texto próprio não muda a sugestão', () => expect(suggestCareers({ ...none, interests: ['Astronomia'] })).toEqual([]));
});

describe('retrato', () => {
  const user = { id: 'u1', name: 'Ana', interests: [], enneagramResult: null, enneagramV2: null } as unknown as User;
  const type = (id: number) => enneagramTypes.find((t) => t.id === id)!;
  beforeEach(() => localStorage.clear());

  it('conta nova começa sem persona, sem símbolo e sem conquistas', () => {
    const portrait = buildPortrait(user, false);
    expect(portrait).toMatchObject({ mascot: null, achievements: [], lived: 0 });
    expect(portrait.next?.id).toBe('persona');
  });
  it('o símbolo é sempre o da persona', () => {
    enneagramTypes.forEach((t) => expect(buildPortrait({ ...user, enneagramResult: t }, false).mascot?.enneagramId).toBe(t.id));
  });
  it('empate mostra as duas personas', () => {
    const portrait = buildPortrait({ ...user, enneagramResult: type(2), enneagramV2: { isTie: true, tiedTypeIds: [2, 9], wing: null, secondaryTendencyTypeId: null, inconsistentTypeIds: [] } }, false);
    expect(portrait.name).toBe('O Conector Empático e O Mediador Harmonioso');
  });
  it('conquistas só com o que foi feito: três casos para Explorador', () => {
    const titles = () => buildPortrait(user, false).achievements.map((a) => a.title);
    saveExperience('u1', day('sim')); saveCaseExperience('u1', 'marketing', day('sim'));
    expect(titles()).toEqual(['Mão na Massa']);
    saveCaseExperience('u1', 'advocacia', day('sim'));
    expect(titles()).toEqual(['Mão na Massa', 'Explorador de Carreiras']);
  });
});
