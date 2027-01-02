import { beforeEach, describe, expect, it } from 'vitest';
import type { User } from '@/contexts/AuthContext';
import { enneagramTypes } from '@/data/enneagramTypes';
import { saveCaseExperience, saveExperience } from '@/features/workday/storage';
import { checkInterest, INTERESTS, MAX_INTERESTS, readInterests } from './interests';
import { CAREERS, findCareer } from './careers';
import { suggestCareers, WEIGHTS } from './suggest';
import { buildPortrait } from './portrait';

const day = (wouldDo: 'sim' | 'talvez' | 'nao') => ({ completedAt: '2027-01-02', feelings: {}, wouldDo });
const none = { interests: [], typeIds: [], experiences: {}, riasec: null, dismissed: [] };

describe('interesses', () => {
  it('a lista não repete nomes e cada carreira ligada existe na plataforma', () => {
    expect(new Set(INTERESTS.map((item) => item.label)).size).toBe(INTERESTS.length);
    INTERESTS.forEach((item) => item.careers.forEach((key) => expect(findCareer(key)).toBeTruthy()));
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
  const keys = (input: object) => suggestCareers({ ...none, ...input }).suggestions.map((item) => item.key);
  const flat = { R: 50, I: 50, A: 50, S: 50, E: 50, C: 50 };

  it('sem nada marcado, não inventa sugestão nem surpresa', () => expect(suggestCareers(none)).toEqual({ suggestions: [], surprise: null }));
  it('todo interesse da lista leva a alguma carreira', () => INTERESTS.forEach((item) => expect(keys({ interests: [item.label] }).length).toBeGreaterThan(0)));
  it('Tecnologia e Jogos trazem o caso de Dev primeiro, com o motivo', () => {
    expect(suggestCareers({ ...none, interests: ['Tecnologia', 'Jogos'] }).suggestions[0]).toMatchObject({ key: 'dev_software', reason: 'Porque você marcou Tecnologia e Jogos.', action: { to: '/dashboard/simulador/dev_software/mesa' } });
  });
  it('a ordem de peso é vivência, RIASEC, interesses e persona', () => {
    const { livedYes, riasecMax, interestMax, persona } = WEIGHTS;
    expect([livedYes, riasecMax, interestMax, persona]).toEqual([...[livedYes, riasecMax, interestMax, persona]].sort((a, b) => b - a));
    const input = { interests: ['Natureza e animais'], typeIds: [8], riasec: { ...flat, A: 100 }, experiences: { hr_manager: day('sim') } };
    const order = keys(input);
    expect(order[0]).toBe('hr_manager');
    expect(order.indexOf('design')).toBeLessThan(order.indexOf('veterinaria'));
    expect(order.indexOf('veterinaria')).toBeLessThan(order.indexOf('empreendedorismo'));
  });
  it('quem respondeu tudo igual no RIASEC não ganha sugestão por ele', () => expect(keys({ riasec: flat })).toEqual([]));
  it('"não faria" e "não é para mim" tiram a carreira, até da surpresa', () => {
    const interests = ['Debates'];
    expect(keys({ interests, experiences: { advocacia: day('nao') } })).not.toContain('advocacia');
    const dismissed = CAREERS.map((career) => career.key).filter((key) => key !== 'jornalismo');
    expect(suggestCareers({ ...none, interests, dismissed })).toMatchObject({ suggestions: [{ key: 'jornalismo' }], surprise: null });
  });
  it('a surpresa não repete as sugestões, é de outro tipo e muda com a semana', () => {
    const at = (date: string) => suggestCareers({ ...none, interests: ['Tecnologia'], now: new Date(date) });
    const { suggestions, surprise } = at('2027-01-04');
    expect(suggestions.map((item) => item.key)).not.toContain(surprise!.key);
    expect(findCareer(surprise!.key)!.riasec[0]).not.toBe('I');
    expect(at('2027-01-11').surprise!.key).not.toBe(surprise!.key);
  });
  it('texto próprio não muda a sugestão', () => expect(keys({ interests: ['Astronomia'] })).toEqual([]));
});

describe('retrato', () => {
  const user = { id: 'u1', name: 'Ana', interests: [], enneagramResult: null, enneagramV2: null } as unknown as User;
  const type = (id: number) => enneagramTypes.find((t) => t.id === id)!;
  beforeEach(() => localStorage.clear());

  it('conta nova começa sem persona, sem símbolo e sem conquistas', () => {
    const portrait = buildPortrait(user, null);
    expect(portrait).toMatchObject({ mascot: null, achievements: [], lived: 0 });
    expect(portrait.next?.id).toBe('persona');
  });
  it('o símbolo é sempre o da persona', () => {
    enneagramTypes.forEach((t) => expect(buildPortrait({ ...user, enneagramResult: t }, null).mascot?.enneagramId).toBe(t.id));
  });
  it('empate mostra as duas personas', () => {
    const portrait = buildPortrait({ ...user, enneagramResult: type(2), enneagramV2: { isTie: true, tiedTypeIds: [2, 9], wing: null, secondaryTendencyTypeId: null, inconsistentTypeIds: [] } }, null);
    expect(portrait.name).toBe('O Conector Empático e O Mediador Harmonioso');
  });
  it('conquistas só com o que foi feito: três casos para Explorador', () => {
    const titles = () => buildPortrait(user, null).achievements.map((a) => a.title);
    saveExperience('u1', day('sim')); saveCaseExperience('u1', 'marketing', day('sim'));
    expect(titles()).toEqual(['Mão na Massa']);
    saveCaseExperience('u1', 'advocacia', day('sim'));
    expect(titles()).toEqual(['Mão na Massa', 'Explorador de Carreiras']);
  });
});
