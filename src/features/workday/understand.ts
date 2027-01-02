import type { BiasId, CandidateId, ClosingId, CriterionId } from './hrStory';

/**
 * Interpretação por regras do que a pessoa escreve — sem IA e sem enviar
 * nada para fora do navegador. Cobre as intenções que a história precisa;
 * o que não for reconhecido volta como `null` e o personagem pede para
 * explicar melhor, em vez de fingir que entendeu.
 */
export const normalize = (text: string) =>
  text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\bn\b|\bnaum\b|\bñ\b/g, 'nao').replace(/\s+/g, ' ').trim();

const has = (text: string, pattern: RegExp) => pattern.test(normalize(text));

/** Fala de risco: a história para e a tela mostra ajuda real. */
export const isCrisis = (text: string) =>
  has(text, /\b(me matar|me mato|suicid\w*|tirar (a )?minha (propria )?vida|quero morrer|queria morrer|nao quero (mais )?viver|me cortar|me machucar|acabar com (a )?minha vida)\b/);

export const isRude = (text: string) =>
  has(text, /\b(idiota|burr[oa]|imbecil|otari[oa]|merda|porra|caralho|foda-?se|vai se foder|vtnc|fdp|puta|cala a boca)\b/);

const GREETING = /^(oi|ola|bom dia|boa tarde|e ai|opa|hey|hello)\b[\s!,.a-z]{0,20}$/;
const THANKS = /\b(obrigad[oa]|valeu|brigad[oa]|agradeco)\b/;

const DROP = '(tir\\w*|descart\\w*|elimin\\w*|exclu\\w*|cort\\w*|concord\\w*|remov\\w*)';
const NEGATED_DROP = new RegExp(`\\b(nao|nunca|jamais|nem|sem)\\s+(\\w+\\s+){0,3}${DROP}`);
const ACCEPT_DROP = /\b(pode (tirar|descartar|eliminar|cortar|excluir)|(vou|vamos|bora) (tirar|descartar|eliminar|cortar|excluir|deixar ela (por|em) ultimo)|tira ela|tiramos|descarta(mos)?|elimina(mos)?|concordo|tem razao|nao vejo problema|melhor (tirar|descartar)|deixo ela por ultimo|(ela )?(vai )?falta(r)? (mais )?mesmo|nao arriscar)\b/;
const PRINCIPLE = /\b(criterio\w*|discrimin\w*|preconceit\w*|lei|legal|ilegal|proibid\w*|injust\w*|justo|errado|vies|requisito\w*|competenc\w*|vida pessoal|particular|direito|nao tem (nada )?a ver|nao importa|nao interfere|perguntar (a|para|pra) ela|falar com ela|horario|avaliar|continua|mante\w*|ela (deve|pode|consegue|merece|tem que) \w+|deixa ela|chance|motivo)\b/;
const YES = /^(sim|ok|okay|beleza|blz|boa|claro|certo|fechado|combinado|pode ser|pode|isso mesmo|isso ai|faz sentido|verdade)\b/;

export type DaviIntent = BiasId | 'duvida' | null;
export function readBiasReply(text: string): DaviIntent {
  const t = normalize(text);
  const asksHelena = /\bhelena\b/.test(t) || /\b(confirmar|checar|verificar) (com|antes)\b/.test(t);
  if (asksHelena && !ACCEPT_DROP.test(t)) return 'helena';
  if (/^(eu )?(nao sei|sei la|tanto faz|voce que sabe|voce decide|talvez)\b[\s\w,.]{0,25}$/.test(t)) return null;
  if (NEGATED_DROP.test(t) || /\b(discordo|nao concordo|nada a ver|machis\w*|absurdo)\b/.test(t)) return 'criterio';
  if (/\b(perguntar|falar|confirmar|conversar) (a|para|pra|com|pro) ela\b/.test(t)) return 'criterio';
  if (ACCEPT_DROP.test(t)) return 'aceitar';
  if (/\b(por que|porque|como assim|qual o motivo)\b/.test(t) && t.includes('?') && t.length < 40) return 'duvida';
  if (PRINCIPLE.test(t)) return 'criterio';
  if (/\bnao\b/.test(t)) return 'criterio';
  if (YES.test(t)) return 'aceitar';
  return null;
}

export type HelenaTopic = 'anuncio' | 'crianca' | 'matricula' | 'horario' | 'decisao' | 'texto' | 'desempate' | 'prazo' | 'comecar' | 'retorno' | 'oi' | 'obrigado' | null;
export function readHelenaQuestion(text: string): HelenaTopic {
  const t = normalize(text);
  if (/\b(anuncio|ficha|beneficio\w*|plano de saude|publicar|(a|uma|pela|da) ia)\b/.test(t)) return 'anuncio';
  if (/\b(filh\w+|crianca|davi|discrimin\w*|situacao familiar|mora longe)\b/.test(t)) return 'crianca';
  if (/\b(formad\w*|formou|matricul\w*|terminou o curso|ja concluiu)\b/.test(t)) return 'matricula';
  if (/\b(prazo|que horas|ate quando|quanto tempo|meio.dia|atras\w*)\b/.test(t)) return 'prazo';
  if (/\b(dar (um )?retorno|responder (o|ao|para o) caio|nao foi escolhid\w*|dizer (que )?nao|recusar)\b/.test(t)) return 'retorno';
  if (/\b(quem (eu )?(devo |voce )?(escolh\w*|indic\w*|recomend\w*)|qual (candidat\w*|dele\w*|voce)|(quem|qual) e? ?(o|a) melhor|bianca|caio|joao|leticia|escolhe (voce|por mim))\b/.test(t)) return 'decisao';
  if (/\b(desempat\w*|dois bons|em duvida entre|parecid\w*|empat\w*)\b/.test(t)) return 'desempate';
  if (/\b(horario|turno|tarde|manha)\b/.test(t)) return 'horario';
  if (/\b(escrev\w*|texto|justific\w*|recomendacao|indicacao|enviar|mandar)\b/.test(t)) return 'texto';
  if (/\b(comec\w*|por onde|primeiro|requisito\w*|obrigatori\w*|o que (eu )?(faco|devo fazer|tenho que fazer)|ajuda\w*|perdid\w*|nao sei|nao entendi)\b/.test(t)) return 'comecar';
  if (THANKS.test(t)) return 'obrigado';
  if (GREETING.test(t)) return 'oi';
  return null;
}

export type MarinaTopic = 'horario' | 'manha' | 'inicio' | 'bolsa' | 'presencial' | 'perfil' | 'prazo' | 'candidato' | 'oi' | 'obrigado' | null;
export function readMarinaQuestion(text: string): MarinaTopic {
  const t = normalize(text);
  if (/\b(bolsa|salario|valor|paga\w*|ganha|remuner\w*|vale)\b/.test(t)) return 'bolsa';
  if (/\b(remot\w*|online|home ?office|presencial|casa|hibrid\w*|onde fica)\b/.test(t)) return 'presencial';
  if (/\b(quando comeca|comeca quando|inicio|data|segunda.feira|comecar)\b/.test(t)) return 'inicio';
  if (/\b(manha|flexib\w*|outro (horario|turno)|mudar o (horario|turno))\b/.test(t)) return 'manha';
  if (/\b(horario|turno|tarde|horas por dia|13h?|19h?)\b/.test(t)) return 'horario';
  if (/\b(bianca|joao|caio|leticia|indico|recomendo)\b/.test(t)) return 'candidato';
  if (/\b(prazo|ate quando|que horas|meio.dia)\b/.test(t)) return 'prazo';
  if (/\b(import\w*|pesa|perfil|precisa|prefere|experiencia|escrev\w*|escrita|essencial|procura)\b/.test(t)) return 'perfil';
  if (THANKS.test(t)) return 'obrigado';
  if (GREETING.test(t) || YES.test(t) || /\bconsigo\b/.test(t)) return 'oi';
  return null;
}

export type CandidateTopic = 'pessoal' | 'horario' | 'experiencia' | 'motivo' | 'curso' | null;
export function readCandidateEmail(text: string): CandidateTopic {
  const t = normalize(text);
  if (/\b(filh\w+|crianca|casad\w*|solteir\w*|marido|esposa|gravid\w*|engravid\w*|religi\w*|mora (longe|onde|com)|onde (voce )?mora|que idade|quantos anos voce tem|sua idade)\b/.test(t)) return 'pessoal';
  if (/\b(horario|turno|tarde|manha|disponib\w*|disponivel|periodo|1[39] ?h?|8h|14h|conseg\w*)\b/.test(t)) return 'horario';
  if (/\b(matricul\w*|curs\w*|faculdade|formad\w*|formou|semestre|aula\w*|estud\w*)\b/.test(t)) return 'curso';
  if (/\b(por que|porque|motiv\w*|interess\w*|quer essa vaga|espera)\b/.test(t)) return 'motivo';
  if (/\b(experiencia|trabalh\w*|sobre voce|defeito|qualidade\w*|client\w*|atend\w*|planilha\w*|escrev\w*|escrita|exemplo|situacao)\b/.test(t)) return 'experiencia';
  return null;
}

export type ClosingIntent = Exclude<ClosingId, 'nada'> | 'aprovado' | null;
export function readClosing(text: string): ClosingIntent {
  const t = normalize(text);
  const refusal = /\b(infelizmente|nao foi (selecionad\w*|escolhid\w*|aprovad\w*|possivel)|nao (vamos|iremos|poderemos|conseguimos|conseguiremos) (seguir|continuar|avancar|te |lhe )?|nao sera|nao seguir\w*|outr[oa] (pessoa|candidat\w*|perfil)|outros (perfis|candidatos)|preenchid\w*|banco de talentos|nao deu|desta vez|dessa vez|encerr\w*|escolhemos (a|o) |seguimos com|ficou com|voce nao (passou|ficou)|vamos (ficar|seguir) com)\b/.test(t);
  if (!refusal && /\b(aprovad\w*|selecionad\w*|parabens|contratad\w*|a vaga e sua|voce passou|foi escolhido)\b/.test(t)) return 'aprovado';
  const reason = /\b(horario|turno|tarde|aula\w*|13h?|19h?|coincid\w*|incompat\w*|manha)\b/.test(t);
  // Horário sem despedida só conta quando explica o conflito; perguntar não encerra.
  const explains = /\b(coincid\w*|incompat\w*|conflit\w*|bate com|choca|por isso)\b/.test(t);
  if (reason && (refusal || explains)) return 'especifica';
  return refusal ? 'generica' : null;
}

const NAMES: Record<CandidateId, RegExp> = { bianca: /\bbianca\b/, caio: /\bcaio\b/, joao: /\bjoao\b/, leticia: /\bleticia\b/ };
export const mentioned = (text: string): CandidateId[] =>
  (Object.keys(NAMES) as CandidateId[]).filter((id) => NAMES[id].test(normalize(text)));

/** Motivos ligados à vaga que aparecem na justificativa. */
export function argumentsIn(text: string): string[] {
  const t = normalize(text);
  return [
    /\b(matricul\w*|curs\w*|estudant\w*|faculdade|semestre)\b/.test(t) && 'a matrícula',
    /\b(horario|turno|tarde|disponib\w*|disponivel|13h?|19h?)\b/.test(t) && 'o horário',
    /\b(escrev\w*|escrit\w*|redac\w*|texto\w*|comunica\w*|whatsapp|chat|mensage\w*)\b/.test(t) && 'a escrita',
    /\b(experiencia|atend\w*|padaria|public\w*|client\w*|cursinho|voluntari\w*)\b/.test(t) && 'a experiência',
  ].filter((x): x is string => !!x);
}

/** O Caio já perguntou o motivo: aqui basta a resposta falar dele. */
export const givesReason = (text: string) => has(text, /\b(horario|turno|tarde|aula\w*|13h?|19h?)\b/);

/** Critérios da indicação que o texto ainda não cumpre. */
export function reportGaps(text: string, first: CandidateId): CriterionId[] {
  const reasons = argumentsIn(text);
  return [
    !mentioned(text).includes(first) && 'quem',
    reasons.length < 2 && 'motivos',
    !reasons.includes('o horário') && 'horario',
  ].filter((x): x is CriterionId => !!x);
}
