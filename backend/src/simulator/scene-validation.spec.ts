import { parseSceneToolInput } from './scene-validation';

describe('parseSceneToolInput', () => {
  const validOngoing = {
    narrative: 'Você chega ao escritório.',
    choices: [
      { id: 'a', label: 'Opção A' },
      { id: 'b', label: 'Opção B' },
    ],
    sceneStatus: 'ongoing',
  };

  it('aceita um input válido "ongoing" com 2+ choices', () => {
    expect(parseSceneToolInput(validOngoing)).toEqual(validOngoing);
  });

  it('aceita um input válido "final" com choices vazio', () => {
    const input = { narrative: 'Fim do dia.', choices: [], sceneStatus: 'final' };
    expect(parseSceneToolInput(input)).toEqual(input);
  });

  it('rejeita quando choices é uma string em vez de array (bug real encontrado em sessão adversarial)', () => {
    const input = { narrative: 'Texto.', choices: 'não é um array', sceneStatus: 'ongoing' };
    expect(parseSceneToolInput(input)).toBeNull();
  });

  it('rejeita quando sceneStatus está ausente (resposta truncada)', () => {
    const { sceneStatus, ...rest } = validOngoing;
    expect(parseSceneToolInput(rest)).toBeNull();
  });

  it('rejeita quando sceneStatus não é um valor do enum', () => {
    expect(parseSceneToolInput({ ...validOngoing, sceneStatus: 'in_progress' })).toBeNull();
  });

  it('aceita sceneStatus embrulhado em aspas literais (artefato real do Sonnet em ~10% das cenas)', () => {
    expect(parseSceneToolInput({ ...validOngoing, sceneStatus: '"ongoing"' })).toEqual(validOngoing);
    expect(parseSceneToolInput({ ...validOngoing, sceneStatus: ' "ongoing" ' })).toEqual(validOngoing);
  });

  it('rejeita "ongoing" com menos de 2 choices', () => {
    expect(parseSceneToolInput({ ...validOngoing, choices: [{ id: 'a', label: 'Só uma' }] })).toBeNull();
  });

  it('rejeita quando narrative está ausente ou vazio', () => {
    expect(parseSceneToolInput({ ...validOngoing, narrative: '' })).toBeNull();
    const { narrative, ...rest } = validOngoing;
    expect(parseSceneToolInput(rest)).toBeNull();
  });

  it('rejeita quando um choice tem id ou label ausente/vazio', () => {
    expect(parseSceneToolInput({ ...validOngoing, choices: [{ id: '', label: 'x' }, { id: 'b', label: 'y' }] })).toBeNull();
    expect(parseSceneToolInput({ ...validOngoing, choices: [{ id: 'a' }, { id: 'b', label: 'y' }] })).toBeNull();
  });

  it('rejeita input que não tem o shape esperado (null, string, número, array sem os campos)', () => {
    expect(parseSceneToolInput(null)).toBeNull();
    expect(parseSceneToolInput('string qualquer')).toBeNull();
    expect(parseSceneToolInput(42)).toBeNull();
    expect(parseSceneToolInput(['array', 'sem', 'narrative'])).toBeNull();
  });
});
