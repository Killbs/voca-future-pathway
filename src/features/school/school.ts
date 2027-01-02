import { demoKeys, isDemoMode, newId, readDemo, removeDemo, writeDemo } from '@/demo/demoMode';
import type { User } from '@/contexts/AuthContext';

/**
 * Visão mínima para escolas. Só existe na demonstração, com contas do mesmo
 * navegador: compartilhar dados entre pessoas exige o backend (ver
 * docs/visao-escolas.md). As regras de privacidade já são as definitivas:
 *  - a escola só vê quem entrou com o código e autorizou;
 *  - vê o andamento, nunca a persona, as respostas ou as conversas dos casos;
 *  - menor de idade só entra com a autorização do responsável;
 *  - interesses aparecem somados, a partir de cinco alunos.
 */
export const SCHOOL_AVAILABLE = isDemoMode;
export const MIN_GROUP = 5;

export interface Progress { test: boolean; riasec: boolean; cases: number; plans: number }
export interface Student { id: string; name: string; progress: Progress; /** Só para a soma da turma. */ interests: string[] }
export interface ClassRoom { code: string; name: string; ownerId: string; createdAt: string; students: Student[]; /** Turma fictícia, para conhecer a tela. */ example?: boolean }

const key = (code: string) => `turma:${code}`;
/** Sem letras e números que se confundem ao ditar (0/O, 1/I). */
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const randomCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (n) => ALPHABET[n % ALPHABET.length]).join('');

export const findClass = (code: string) => readDemo<ClassRoom | null>(key(code.trim().toUpperCase()), null);
export const classesOf = (ownerId: string) => demoKeys('turma:').map((k) => readDemo<ClassRoom | null>(k, null)).filter((room): room is ClassRoom => room?.ownerId === ownerId).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
export const classOfStudent = (userId: string) => demoKeys('turma:').map((k) => readDemo<ClassRoom | null>(k, null)).find((room) => room?.students.some((student) => student.id === userId)) ?? null;

export function createClass(ownerId: string, name: string, students: Student[] = [], example = false): ClassRoom {
  const room: ClassRoom = { code: randomCode(), name: name.trim().slice(0, 60), ownerId, createdAt: new Date().toISOString(), students, example };
  writeDemo(key(room.code), room);
  return room;
}
export const deleteClass = (code: string) => removeDemo(key(code));

export type JoinError = 'codigo' | 'responsavel' | 'ja-esta';
/** Entra ou atualiza o próprio andamento. Nada é enviado sem o código e o aceite. */
export function joinClass(code: string, user: Pick<User, 'id' | 'name' | 'isMinor' | 'guardianConsentAt' | 'interests'>, progress: Progress): { room: ClassRoom } | { error: JoinError } {
  const room = findClass(code);
  if (!room || room.example) return { error: 'codigo' };
  if (user.isMinor && !user.guardianConsentAt) return { error: 'responsavel' };
  const other = classOfStudent(user.id);
  if (other && other.code !== room.code) return { error: 'ja-esta' };
  const student: Student = { id: user.id, name: user.name, progress, interests: user.interests };
  const next = { ...room, students: [...room.students.filter((item) => item.id !== user.id), student] };
  writeDemo(key(room.code), next);
  return { room: next };
}
export function leaveClass(userId: string) {
  const room = classOfStudent(userId);
  if (room) writeDemo(key(room.code), { ...room, students: room.students.filter((student) => student.id !== userId) });
}

export function summarize(students: Student[]) {
  const count = (test: (progress: Progress) => boolean) => students.filter(({ progress }) => test(progress)).length;
  const totals = new Map<string, number>();
  students.forEach(({ interests }) => interests.forEach((item) => totals.set(item, (totals.get(item) ?? 0) + 1)));
  return {
    total: students.length,
    test: count((p) => p.test),
    riasec: count((p) => p.riasec),
    cases: count((p) => p.cases > 0),
    plans: count((p) => p.plans > 0),
    /** `null` em turma pequena: daria para adivinhar quem é quem. */
    interests: students.length < MIN_GROUP ? null : [...totals].sort((a, b) => b[1] - a[1]).slice(0, 6),
  };
}

const example = (i: number, name: string, test: boolean, riasec: boolean, cases: number, plans: number, interests: string[]): Student => ({ id: `${newId()}-${i}`, name, progress: { test, riasec, cases, plans }, interests });
export const exampleStudents = () => [
  example(1, 'Aluna 1', true, true, 2, 1, ['Tecnologia', 'Jogos']),
  example(2, 'Aluno 2', true, false, 1, 0, ['Ajudar pessoas', 'Ciências']),
  example(3, 'Aluna 3', true, true, 0, 0, ['Desenho e design', 'Tecnologia']),
  example(4, 'Aluno 4', true, false, 3, 1, ['Esportes', 'Ensinar']),
  example(5, 'Aluna 5', false, false, 0, 0, ['Ciências']),
  example(6, 'Aluno 6', true, false, 0, 0, ['Tecnologia', 'Música']),
  example(7, 'Aluna 7', false, false, 0, 0, []),
  example(8, 'Aluno 8', true, true, 1, 1, ['Ajudar pessoas', 'Tecnologia']),
];
