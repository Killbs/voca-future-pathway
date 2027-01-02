import type { CareerKey } from '@/features/portrait/careers';
import type { SkillKey } from '@/features/portrait/skills';

/**
 * Formação e mercado das 24 carreiras do catálogo.
 *
 * Salário: valor de ENTRADA em contratações com carteira assinada, de out/2025
 * a set/2026. Dados do Novo Caged (Ministério do Trabalho), tabulados pelo
 * ViniEnsina; consulta em 02/01/2027. `low`/`mid`/`high` = 25%, metade e 75%
 * das contratações. Não inclui autônomos, PJ nem servidores. Sem ocupação
 * representativa, fica `null` e a tela diz que não há dado. Nunca estimar.
 *
 * `outlook` e `education` são análise nossa, sem número, e a tela diz isso.
 */
export const SALARY_SOURCE = {
  label: 'Novo Caged, Ministério do Trabalho, tabulado por ViniEnsina',
  url: 'https://viniensina.com.br/profissoes-mais-bem-pagas-do-brasil/',
  period: 'out/2025 a set/2026',
};

export interface Salary {
  /** Nome da ocupação na base: nem sempre é igual ao da carreira. */
  occupation: string;
  cbo: string;
  low: number;
  mid: number;
  high: number;
  hires: number;
  /** Variação do salário do meio desde 2021/22, já descontada a inflação (0.05 = +5%). */
  change: number | null;
}

export interface CareerDetails {
  salary: Salary | null;
  /** Por que não há salário, quando não há. */
  noSalary?: string;
  courses: string[];
  /** Caminhos sem graduação, ou que começam antes dela. */
  shortcuts: string[];
  /** Registro ou exigência legal. */
  requirement?: string;
  changing: string;
  opening: string;
  attention: string;
  /** Algo pequeno e gratuito para fazer nesta semana. */
  firstStep: string;
  skills: SkillKey[];
}

const pay = (cbo: string, occupation: string, low: number, mid: number, high: number, hires: number, change: number | null): Salary => ({ cbo, occupation, low, mid, high, hires, change });

export const careerDetails: Record<CareerKey, CareerDetails> = {
  dev_software: {
    salary: pay('2124-05', 'Analista de desenvolvimento de sistemas', 4290, 7490, 11000, 69327, 0.0392),
    courses: ['Ciência da Computação', 'Sistemas de Informação', 'Engenharia de Software', 'Análise e Desenvolvimento de Sistemas (tecnólogo)'],
    shortcuts: ['Curso técnico em Informática', 'Cursos livres com projetos próprios para mostrar'],
    changing: 'Ferramentas de IA já escrevem parte do código. Conferir, decidir e entender o problema pesa mais do que digitar.',
    opening: 'Todo setor usa software: saúde, campo, banco, escola.', attention: 'As vagas de entrada ficaram mais disputadas. Ter projetos para mostrar ajuda muito.',
    firstStep: 'Faça uma página simples sobre um assunto de que você gosta, com um tutorial gratuito.', skills: ['tecnologia', 'pesquisar', 'organizar'],
  },
  ciencia_de_dados: {
    salary: pay('2112-20', 'Cientista de dados', 5500, 9500, 13500, 1291, null),
    courses: ['Estatística', 'Ciência de Dados', 'Matemática', 'Ciência da Computação'],
    shortcuts: ['Começar como analista de dados, com planilhas e cursos livres'],
    changing: 'A parte repetitiva da análise está sendo automatizada. Fazer a pergunta certa e explicar o resultado vale mais.',
    opening: 'Empresas de qualquer área precisam de gente que entenda dados e fale a língua de quem decide.', attention: 'São poucas vagas com este nome. Muita gente entra por análise de dados.',
    firstStep: 'Escolha uma pergunta simples e responda com dados públicos do IBGE em uma planilha.', skills: ['numeros', 'pesquisar', 'tecnologia'],
  },
  advocacia: {
    salary: pay('2410-05', 'Advogado', 2790, 4170, 6500, 13920, -0.0081),
    courses: ['Direito'], shortcuts: ['Técnico em Serviços Jurídicos, para conhecer a área antes'], requirement: 'Para advogar, é preciso passar no Exame da OAB.',
    changing: 'Pesquisa e modelos de documento são cada vez mais feitos com IA. Conferir, argumentar e negociar continuam humanos.',
    opening: 'Temas digitais, ambientais e de consumo trazem trabalho novo.', attention: 'Há muitos formados. Estágio e uma área de foco fazem diferença. Quem trabalha por conta própria não aparece neste salário.',
    firstStep: 'Assista a uma audiência pública ou a uma sessão de julgamento transmitida na internet.', skills: ['escrever', 'negociar', 'pesquisar', 'falar'],
  },
  marketing: {
    salary: pay('1423-15', 'Gerente de marketing', 3000, 7000, 16000, 9550, -0.1675),
    courses: ['Marketing', 'Publicidade e Propaganda', 'Administração', 'Comunicação Social'], shortcuts: ['Tecnólogo em Marketing', 'Cuidar das redes de um negócio pequeno e guardar os resultados'],
    changing: 'IA cria textos e imagens em segundos. Entender o público e medir o que funciona virou o centro do trabalho.',
    opening: 'Pequenos negócios precisam de quem una criação e números.', attention: 'O salário acima é de gerentes, um cargo de quem já tem experiência. Quem começa costuma ganhar menos.',
    firstStep: 'Escolha uma propaganda de que você gostou e escreva para quem ela foi feita e por que funciona.', skills: ['criar', 'escrever', 'numeros', 'negociar'],
  },
  hr_manager: {
    salary: pay('2524-05', 'Analista de recursos humanos', 3000, 3800, 5000, 58026, 0.0545),
    courses: ['Administração', 'Psicologia', 'Gestão de Recursos Humanos (tecnólogo)'], shortcuts: ['Técnico em Administração ou Recursos Humanos', 'Começar como assistente'],
    changing: 'A triagem de currículos usa cada vez mais tecnologia. Evitar injustiças e cuidar das pessoas ganha importância.',
    opening: 'Saúde mental, diversidade e treinamento são temas em crescimento nas empresas.', attention: 'Nem tudo é conversa: há muita regra, prazo e decisão difícil.',
    firstStep: 'Pergunte a alguém que trabalha como foi a sua contratação e o que faria diferente.', skills: ['ouvir', 'organizar', 'escrever', 'negociar'],
  },
  psicologia: {
    salary: pay('2515-10', 'Psicólogo clínico', 3000, 3560, 4470, 9203, -0.0121),
    courses: ['Psicologia'], shortcuts: [], requirement: 'Exige graduação e registro no CRP.',
    changing: 'O atendimento on-line se firmou, e falar de saúde mental ficou mais comum.',
    opening: 'Escolas, empresas, esporte e saúde pública, além do consultório.', attention: 'Muitos atendem por conta própria, com renda que varia. O salário acima é só de quem tem carteira assinada.',
    firstStep: 'Leia sobre as áreas da psicologia e veja que ela vai muito além do consultório.', skills: ['ouvir', 'escrever', 'pesquisar'],
  },
  empreendedorismo: {
    salary: null, noSalary: 'Quem empreende não tem salário de contratação. A renda varia e pode demorar a aparecer.',
    courses: ['Administração', 'Gestão Comercial (tecnólogo)', 'O curso da área em que você quer empreender'], shortcuts: ['Cursos gratuitos do Sebrae', 'Testar uma venda pequena antes de investir'],
    changing: 'Ficou mais barato testar uma ideia pela internet, e a concorrência também aumentou.',
    opening: 'Resolver um problema que você conhece de perto, no seu bairro ou na sua área.', attention: 'Muitos negócios fecham nos primeiros anos. Ter reserva e testar pequeno reduz o risco.',
    firstStep: 'Pergunte a cinco pessoas qual problema do dia a dia elas pagariam para resolver.', skills: ['negociar', 'numeros', 'organizar', 'pressao'],
  },
  design: {
    salary: pay('2624-10', 'Designer gráfico', 2000, 2800, 4370, 15148, -0.0407),
    courses: ['Design', 'Design Gráfico', 'Design Digital'], shortcuts: ['Técnico em Comunicação Visual', 'Cursos de UX com portfólio'],
    changing: 'IA gera imagens prontas. Entender a pessoa que usa e escolher bem passou a valer mais que produzir volume.',
    opening: 'Produtos digitais e serviços públicos precisam ser mais fáceis de usar.', attention: 'O portfólio conta mais que o diploma, e quem começa costuma ganhar pouco.',
    firstStep: 'Redesenhe uma tela ou um cartaz que te irrita e explique o que mudou.', skills: ['criar', 'pesquisar', 'tecnologia'],
  },
  audiovisual: {
    salary: pay('3744-05', 'Editor de TV e vídeo', 1950, 2500, 3500, 4113, -0.0365),
    courses: ['Cinema e Audiovisual', 'Fotografia (tecnólogo)', 'Rádio, TV e Internet'], shortcuts: ['Técnico em Produção de Áudio e Vídeo', 'Gravar e editar com o celular'],
    changing: 'Vídeo curto e edição com IA mudaram o ritmo de produção.',
    opening: 'Empresas, escolas e criadores contratam vídeo, não só TV e cinema.', attention: 'Há muito trabalho por projeto, com renda que varia e fora deste salário.',
    firstStep: 'Conte uma história de um minuto só com imagens, sem nenhuma fala.', skills: ['criar', 'tecnologia', 'organizar'],
  },
  musica: {
    salary: null, noSalary: 'Não encontramos um número confiável. A maior parte do trabalho é por apresentação, aula ou projeto, sem carteira.',
    courses: ['Música (bacharelado)', 'Música (licenciatura)', 'Produção Fonográfica (tecnólogo)'], shortcuts: ['Conservatório e projetos sociais de música', 'Técnico em Música'],
    changing: 'Gravar e publicar ficou acessível. Ser encontrado no meio de tanta música ficou mais difícil.',
    opening: 'Trilhas, aulas, produção e eventos somam renda à carreira de artista.', attention: 'Poucos vivem só de shows. Muitos combinam duas ou três atividades.',
    firstStep: 'Grave um minuto tocando ou cantando e peça a opinião de alguém que entenda.', skills: ['criar', 'ensinar', 'organizar'],
  },
  artes_cenicas: {
    salary: null, noSalary: 'Não encontramos um número confiável. O trabalho costuma ser por temporada ou projeto.',
    courses: ['Artes Cênicas', 'Teatro (licenciatura)', 'Dança'], shortcuts: ['Curso técnico de ator ou de dança', 'Grupos e oficinas do seu bairro'], requirement: 'Para atuar profissionalmente, pode ser preciso registro. Confira no sindicato do seu estado.',
    changing: 'Séries e vídeos abriram novos palcos, e testes de elenco por vídeo viraram rotina.',
    opening: 'Aulas, dublagem, eventos e projetos culturais.', attention: 'A renda varia muito. Ter uma segunda atividade é comum.',
    firstStep: 'Participe de uma oficina aberta de teatro ou dança e observe como se sente.', skills: ['falar', 'criar', 'ouvir'],
  },
  moda: {
    salary: pay('2624-25', 'Designer de moda', 2300, 3000, 5000, 1461, -0.005),
    courses: ['Moda', 'Design de Moda (tecnólogo)'], shortcuts: ['Técnico em Vestuário ou Modelagem', 'Curso de costura'],
    changing: 'A procura por roupa durável e de segunda mão cresce, e a produção se digitaliza.',
    opening: 'Modelagem, conserto, brechó e marcas pequenas, além da criação.', attention: 'Criar é só uma parte. Custo, prazo e produção ocupam boa parte do tempo.',
    firstStep: 'Transforme uma peça que você não usa mais e fotografe o antes e o depois.', skills: ['criar', 'manual', 'negociar'],
  },
  jornalismo: {
    salary: pay('2611-25', 'Jornalista', 3000, 4070, 6320, 1647, 0.2321),
    courses: ['Jornalismo', 'Comunicação Social'], shortcuts: ['Jornal da escola, podcast ou página do bairro'],
    changing: 'As redações encolheram e surgiram boletins, podcasts e veículos menores.',
    opening: 'Checagem de fatos e comunicação de empresas, governos e organizações.', attention: 'Poucas contratações com carteira. Conferir informação é o que separa o jornalista de quem só publica.',
    firstStep: 'Escolha uma notícia que recebeu e descubra a fonte original dela.', skills: ['escrever', 'pesquisar', 'ouvir', 'falar'],
  },
  educacao: {
    salary: pay('2312-10', 'Professor dos anos iniciais', 2350, 3710, 4840, 32780, 0.1744),
    courses: ['Pedagogia', 'Licenciatura em Matemática, Letras, História, Ciências…'], shortcuts: ['Monitoria e reforço escolar, para experimentar'], requirement: 'Dar aula na educação básica exige pedagogia ou licenciatura.',
    changing: 'A IA entrou nas tarefas de casa. Ensinar a pensar e a conferir ficou mais importante.',
    opening: 'Há procura por professores de matemática, física e química em muitas regiões.', attention: 'Este salário é de escolas particulares e de contratos com carteira. Na rede pública, a entrada é por concurso.',
    firstStep: 'Ajude alguém mais novo em uma matéria e perceba se você gosta de explicar.', skills: ['ensinar', 'falar', 'ouvir', 'organizar'],
  },
  enfermagem: {
    salary: pay('2235-05', 'Enfermeiro', 3460, 4240, 5010, 100625, 0.0568),
    courses: ['Enfermagem'], shortcuts: ['Técnico em Enfermagem: entrada mais rápida, e dá para seguir para a graduação'], requirement: 'Exige registro no Coren.',
    changing: 'A população está envelhecendo, e mais cuidado acontece em casa.',
    opening: 'É uma das profissões de nível superior com mais contratações nesta lista.', attention: 'Há plantões, noites e pressão emocional. Conversar com quem vive a rotina ajuda a decidir.',
    firstStep: 'Pergunte a alguém da enfermagem como foi o último plantão.', skills: ['ouvir', 'pressao', 'organizar', 'manual'],
  },
  educacao_fisica: {
    salary: pay('2241-20', 'Preparador físico', 2100, 2650, 3420, 30241, 0.0505),
    courses: ['Educação Física (bacharelado)', 'Educação Física (licenciatura)'], shortcuts: ['Ajudar em projetos esportivos do bairro'], requirement: 'Fora da escola, exige registro no Cref.',
    changing: 'O foco vai da estética para saúde, envelhecimento e bem-estar.',
    opening: 'Atividade física para idosos, empresas e programas de saúde.', attention: 'Muitos somam aulas em vários lugares. Atendimento particular não entra neste salário.',
    firstStep: 'Acompanhe um treino e observe o professor, não o atleta.', skills: ['ensinar', 'manual', 'ouvir'],
  },
  gastronomia: {
    salary: pay('2711-05', 'Chefe de cozinha', 2120, 2600, 3500, 12407, 0.0822),
    courses: ['Gastronomia (tecnólogo)', 'Nutrição'], shortcuts: ['Técnico em Cozinha', 'Começar como auxiliar de cozinha'],
    changing: 'Entrega em casa, restrições alimentares e menos desperdício mudaram os cardápios.',
    opening: 'Eventos, produção por encomenda e alimentação em empresas.', attention: 'Trabalha-se quando os outros descansam: noites, fins de semana e feriados.',
    firstStep: 'Cozinhe para quatro pessoas, com hora marcada e um limite de gasto.', skills: ['manual', 'pressao', 'organizar', 'criar'],
  },
  veterinaria: {
    salary: pay('2233-05', 'Médico veterinário', 2800, 4140, 6500, 3646, 0.1488),
    courses: ['Medicina Veterinária'], shortcuts: ['Auxiliar de veterinário ou técnico em Agropecuária'], requirement: 'Exige registro no CRMV.',
    changing: 'Animais de casa recebem cuidados cada vez mais especializados.',
    opening: 'Produção de alimentos, vigilância em saúde e conservação, além das clínicas.', attention: 'É preciso lidar com perdas e com donos aflitos, não só com animais.',
    firstStep: 'Converse com um veterinário sobre um dia difícil de trabalho.', skills: ['ouvir', 'manual', 'pressao', 'pesquisar'],
  },
  meio_ambiente: {
    salary: pay('2140-10', 'Tecnólogo em meio ambiente', 3190, 4940, 7000, 889, 0.3708),
    courses: ['Biologia', 'Engenharia Ambiental', 'Gestão Ambiental (tecnólogo)', 'Oceanografia'], shortcuts: ['Técnico em Meio Ambiente'],
    changing: 'Clima e exigências ambientais entraram nas decisões de empresas e governos.',
    opening: 'Energia limpa, saneamento, resíduos e restauração de áreas.', attention: 'São poucas contratações com este nome. Há bastante trabalho de campo e também de escritório.',
    firstStep: 'Registre as plantas e os bichos da sua rua durante uma semana.', skills: ['pesquisar', 'numeros', 'escrever', 'manual'],
  },
  engenharia: {
    salary: pay('2142-05', 'Engenheiro civil', 6000, 10420, 13200, 13185, 0.1535),
    courses: ['Engenharia Civil', 'Engenharia Mecânica', 'Engenharia Elétrica', 'Engenharia Mecatrônica'], shortcuts: ['Técnico em Edificações, Mecânica, Eletrotécnica ou Mecatrônica'], requirement: 'Exige registro no Crea.',
    changing: 'Projetos digitais, automação e energia limpa mudam o que se constrói e como.',
    opening: 'Infraestrutura, energia e automação.', attention: 'O curso é longo e tem bastante matemática e física. O curso técnico ajuda a testar antes.',
    firstStep: 'Construa uma ponte de palitos ou um circuito simples e teste até quebrar.', skills: ['numeros', 'manual', 'tecnologia', 'organizar'],
  },
  turismo_eventos: {
    salary: pay('3548-20', 'Organizador de evento', 2040, 2800, 4000, 19486, 0.0595),
    courses: ['Turismo', 'Hotelaria (tecnólogo)', 'Eventos (tecnólogo)'], shortcuts: ['Técnico em Guia de Turismo ou Eventos', 'Trabalhar em um evento para conhecer'],
    changing: 'As pessoas buscam experiências, e a organização acontece cada vez mais on-line.',
    opening: 'Turismo de natureza, eventos de empresas e cultura local.', attention: 'O movimento varia ao longo do ano e inclui fins de semana.',
    firstStep: 'Organize um passeio de um dia para amigos, com roteiro, custo e plano B.', skills: ['organizar', 'negociar', 'pressao', 'falar'],
  },
  financas: {
    salary: pay('2522-10', 'Contador', 3400, 4500, 6000, 40359, 0.0704),
    courses: ['Ciências Contábeis', 'Economia', 'Administração'], shortcuts: ['Técnico em Contabilidade ou Administração'], requirement: 'Para ser contador, é preciso registro no CRC.',
    changing: 'Lançar números ficou automático. Explicar e aconselhar é o que sobra para as pessoas.',
    opening: 'Orientação a pequenos negócios e a famílias.', attention: 'Há épocas do ano com muito trabalho e prazos rígidos.',
    firstStep: 'Anote todos os seus gastos por um mês e descubra para onde vai o dinheiro.', skills: ['numeros', 'organizar', 'tecnologia', 'negociar'],
  },
  historia: {
    salary: null, noSalary: 'Não encontramos uma ocupação que represente a área. Quem dá aulas pode usar os dados de Educação como referência.',
    courses: ['História (licenciatura)', 'História (bacharelado)', 'Museologia', 'Arquivologia'], shortcuts: ['Trabalho voluntário em museus e arquivos'], requirement: 'Dar aula na educação básica exige licenciatura.',
    changing: 'Acervos estão sendo digitalizados e chegam a mais gente.',
    opening: 'Educação, museus, turismo cultural, pesquisa para livros e filmes.', attention: 'A maioria trabalha com ensino. Vagas em museus e arquivos são poucas, muitas por concurso.',
    firstStep: 'Entreviste a pessoa mais velha da família e escreva uma história que só ela conhece.', skills: ['pesquisar', 'escrever', 'ensinar'],
  },
  traducao: {
    salary: pay('2614-20', 'Tradutor', 3500, 5000, 10000, 324, 0.1893),
    courses: ['Letras com Tradução', 'Tradução e Interpretação'], shortcuts: ['Certificado de idioma e prática com textos curtos'],
    changing: 'A tradução automática faz o primeiro rascunho. Revisar, adaptar e garantir o sentido ficou com as pessoas.',
    opening: 'Legendas, jogos, textos técnicos e Libras.', attention: 'Foram só 324 contratações com carteira em um ano. A maioria trabalha por conta própria.',
    firstStep: 'Traduza a cena de uma série e compare com a legenda oficial.', skills: ['escrever', 'pesquisar', 'criar'],
  },
};
