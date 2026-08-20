
import { describe, it, expect } from 'vitest';
import { professionFutureVisionData, findProfessionFutureVisionByKey, findProfessionFutureVisionByName } from './professionFutureVision';
import { PROFESSION_STORIES } from '../../backend/src/simulator/story-beats';
import { professionsData as simulatorCatalog } from '@/components/sections/simulator/ProfessionCards';

/**
 * Teste de integridade de catálogo (docs/visao-de-futuro-spec.md, seção 9):
 * `professionKey` é compartilhada entre 3 catálogos independentes (Visão de
 * Futuro, simulador de carreira, catálogo completo de profissões). Este
 * teste existe para nunca reintroduzir o gap descrito na seção 7 da spec —
 * um catálogo usando uma chave "quase igual" a outro (typo, hífen vs.
 * underscore, maiúscula) em vez da mesma string exata.
 */
describe('alinhamento de professionKey entre catálogos', () => {
  it('nenhuma professionKey se repete dentro de professionFutureVisionData', () => {
    const keys = professionFutureVisionData.map((entry) => entry.professionKey);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('as 2 profissões que hoje se sobrepõem com o simulador (Dev de Software e RH) usam exatamente a mesma professionKey', () => {
    const simulatorKeys = new Set(Object.keys(PROFESSION_STORIES));
    const overlapping = professionFutureVisionData.filter((entry) =>
      simulatorKeys.has(entry.professionKey),
    );

    // Se este número mudar, é porque o catálogo cresceu — atualize a lista
    // abaixo junto, não relaxe o teste.
    expect(overlapping.map((entry) => entry.professionKey).sort()).toEqual(['dev_software', 'hr_manager']);
  });

  it('nenhuma professionKey de professionFutureVisionData é uma quase-igual de uma chave do simulador sem ser idêntica', () => {
    const simulatorKeys = Object.keys(PROFESSION_STORIES);
    const normalize = (value: string) => value.toLowerCase().replace(/[-_\s]/g, '');

    professionFutureVisionData.forEach((entry) => {
      simulatorKeys.forEach((simulatorKey) => {
        const sameNormalized = normalize(entry.professionKey) === normalize(simulatorKey);
        const identical = entry.professionKey === simulatorKey;
        if (sameNormalized) {
          expect(identical).toBe(true);
        }
      });
    });
  });

  it('toda profissão do catálogo do simulador (ProfessionCards) com simulationRoute aponta para uma professionKey real em PROFESSION_STORIES', () => {
    const simulatorKeys = new Set(Object.keys(PROFESSION_STORIES));
    const routedProfessions = simulatorCatalog.filter((profession) => profession.simulationRoute);

    expect(routedProfessions.length).toBeGreaterThan(0);
    routedProfessions.forEach((profession) => {
      const key = profession.simulationRoute!.split('/').pop()!;
      expect(simulatorKeys.has(key)).toBe(true);
    });
  });

  it('findProfessionFutureVisionByKey e findProfessionFutureVisionByName encontram a mesma entrada', () => {
    const byKey = findProfessionFutureVisionByKey('dev_software');
    const byName = findProfessionFutureVisionByName('Desenvolvimento de Software');

    expect(byKey).toBeDefined();
    expect(byKey).toBe(byName);
  });

  it('professionKey desconhecida não quebra, só devolve undefined', () => {
    expect(findProfessionFutureVisionByKey('profissao-que-nao-existe')).toBeUndefined();
  });
});
