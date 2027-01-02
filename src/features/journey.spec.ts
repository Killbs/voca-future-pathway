import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { User } from '@/contexts/AuthContext';
import { careerDetails, SALARY_SOURCE } from '@/data/careerDetails';
import { compareSkills, momentOf, savePendingMoment, STATUS_OF, takePendingMoment, transitionCost } from '@/features/moment/moment';
import { activePlans, planFor, startPlan, stopPlan, togglePlanStep } from '@/features/plan/plan';
import { CAREERS } from '@/features/portrait/careers';
import { SKILLS } from '@/features/portrait/skills';
import { chosenValues, VALUE_PAIRS } from '@/features/portrait/values';
import { classOfStudent, classesOf, createClass, deleteClass, exampleStudents, joinClass, leaveClass, MIN_GROUP, summarize } from '@/features/school/school';
import { saveCaseExperience } from '@/features/workday/storage';

const user = (extra: Partial<User> = {}) => ({ id: 'u1', name: 'Ana', interests: ['Jogos'], isMinor: false, guardianConsentAt: null, ...extra }) as User;
const progress = { test: true, riasec: false, cases: 2, plans: 1 };

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });

describe('dados das carreiras', () => {
  it('toda carreira do catálogo tem formação, mercado, primeiro passo e habilidades válidas', () => {
    expect(Object.keys(careerDetails).sort()).toEqual(CAREERS.map((career) => career.key).sort());
    Object.entries(careerDetails).forEach(([key, details]) => {
      expect(details.courses.length, key).toBeGreaterThan(0);
      [details.changing, details.opening, details.attention, details.firstStep].forEach((text) => expect(text.length, key).toBeGreaterThan(20));
      details.skills.forEach((skill) => expect(SKILLS, key).toHaveProperty(skill));
    });
  });
  it('salário tem faixa coerente e fonte; sem dado, a tela explica por quê', () => {
    expect(SALARY_SOURCE.url).toMatch(/^https:/);
    Object.entries(careerDetails).forEach(([key, { salary, noSalary }]) => {
      if (!salary) { expect(noSalary, key).toBeTruthy(); return; }
      expect(salary.low, key).toBeGreaterThan(1000);
      expect(salary.low, key).toBeLessThanOrEqual(salary.mid);
      expect(salary.mid, key).toBeLessThanOrEqual(salary.high);
      expect(salary.hires, key).toBeGreaterThan(0);
    });
  });
});

describe('plano por carreira', () => {
  it('muda o passo de estudo conforme o momento', () => {
    const titles = (['escola', 'faculdade', 'mudanca'] as const).map((moment) => planFor(user(), 'historia', moment)[2].title);
    expect(new Set(titles).size).toBe(3);
  });
  it('viver um dia se marca sozinho, e só quando o caso termina', () => {
    expect(planFor(user(), 'enfermagem', null)[0]).toMatchObject({ auto: true, done: false });
    saveCaseExperience('u1', 'enfermagem', { completedAt: '2027-01-01', feelings: {}, wouldDo: 'sim' });
    expect(planFor(user(), 'enfermagem', null)[0].done).toBe(true);
    expect(planFor(user({ plans: { enfermagem: ['viver'] } }), 'historia', null)[0].auto).toBeUndefined();
  });
  it('começa, marca, desmarca e para sem afetar os outros planos', () => {
    const plans = togglePlanStep(startPlan({ musica: ['passo'] }, 'historia'), 'historia', 'conversar');
    expect(plans).toEqual({ musica: ['passo'], historia: ['conversar'] });
    expect(togglePlanStep(plans, 'historia', 'conversar').historia).toEqual([]);
    expect(stopPlan(plans, 'historia')).toEqual({ musica: ['passo'] });
    expect(activePlans(user({ plans: { ...plans, inventada: [] } as never }))).toEqual(['musica', 'historia']);
  });
});

describe('momento de vida', () => {
  it('ida e volta com o campo do perfil; "já no mercado" usa as ferramentas de transição', () => {
    Object.entries(STATUS_OF).forEach(([moment, status]) => expect(momentOf(status)).toBe(moment));
    expect(momentOf('Já no mercado')).toBe('mudanca');
    expect(momentOf('' as never)).toBeNull();
  });
  it('a resposta do teste sem conta é usada uma vez', () => {
    savePendingMoment('faculdade');
    expect([takePendingMoment(), takePendingMoment()]).toEqual(['faculdade', null]);
  });
  it('separa o que a pessoa leva do que falta', () => {
    const [first] = careerDetails.enfermagem.skills;
    const { have, missing } = compareSkills([first], 'enfermagem');
    expect(have).toEqual([SKILLS[first]]);
    expect(missing).toHaveLength(careerDetails.enfermagem.skills.length - 1);
  });
  it('conta da mudança, sem ficar negativa', () => {
    expect(transitionCost({ monthly: 3000, partial: 1500, months: 12, course: 4000 })).toEqual({ gap: 1500, total: 22000 });
    expect(transitionCost({ monthly: 1000, partial: 2000, months: 6, course: 500 })).toEqual({ gap: 0, total: 500 });
  });
});

describe('valores', () => {
  it('o resultado é o que a pessoa escolheu, e muda com a escolha', () => {
    const all = (side: 'a' | 'b') => Object.fromEntries(VALUE_PAIRS.map((pair) => [pair.id, side]));
    expect(chosenValues(all('a')).map((item) => item.label)).toEqual(VALUE_PAIRS.map((pair) => pair.a.label));
    expect(chosenValues(all('b')).map((item) => item.label)).toEqual(VALUE_PAIRS.map((pair) => pair.b.label));
    expect(chosenValues(undefined)).toEqual([]);
  });
});

describe('escola', () => {
  it('aluno entra com o código, atualiza sem duplicar e sai sem deixar rastro', () => {
    const room = createClass('escola', '3º B');
    joinClass(room.code.toLowerCase(), user(), progress);
    joinClass(room.code, user(), { ...progress, cases: 3 });
    expect(classesOf('escola')[0].students).toEqual([{ id: 'u1', name: 'Ana', interests: ['Jogos'], progress: { ...progress, cases: 3 } }]);
    leaveClass('u1');
    expect(JSON.stringify({ ...localStorage })).not.toContain('Ana');
    expect(classOfStudent('u1')).toBeNull();
  });
  it('recusa código errado, turma de exemplo, segunda turma e menor sem autorização', () => {
    const [room, other] = [createClass('e', 'A'), createClass('e', 'B')];
    const example = createClass('e', 'Exemplo', exampleStudents(), true);
    expect(joinClass('XXXXXX', user(), progress)).toEqual({ error: 'codigo' });
    expect(joinClass(example.code, user(), progress)).toEqual({ error: 'codigo' });
    expect(joinClass(room.code, user({ isMinor: true }), progress)).toEqual({ error: 'responsavel' });
    expect(joinClass(room.code, user({ isMinor: true, guardianConsentAt: '2027-01-01' }), progress)).toHaveProperty('room');
    expect(joinClass(other.code, user(), progress)).toEqual({ error: 'ja-esta' });
  });
  it('cada escola só vê as próprias turmas', () => {
    createClass('e1', 'A');
    const mine = createClass('e2', 'B');
    expect(classesOf('e2').map((room) => room.name)).toEqual(['B']);
    deleteClass(mine.code);
    expect(classesOf('e2')).toEqual([]);
  });
  it('interesses só aparecem somados a partir de cinco alunos', () => {
    const students = Array.from({ length: MIN_GROUP }, (_, i) => ({ id: `${i}`, name: `Aluno ${i}`, progress, interests: ['Jogos'] }));
    expect(summarize(students.slice(1)).interests).toBeNull();
    expect(summarize(students)).toMatchObject({ total: 5, test: 5, riasec: 0, cases: 5, interests: [['Jogos', 5]] });
  });
});
