import { ASSETS } from './content';

export interface SituationalPrayer {
  id: string;
  title: string;
  situationTag: string;
  verseRef: string;
  verseText: string;
  prayer: string[];
  practicalStep: string;
  imageUrl: string;
}

export interface DailyPracticeExtra {
  day: number;
  title: string;
  instruction: string;
}

export const SITUATIONAL_PRAYERS: SituationalPrayer[] = [
  {
    id: 'sit-crise-financeira',
    title: 'Crise financeira e falta de recursos',
    situationTag: 'Finanças e provisão',
    verseRef: 'Salmos 23:1',
    verseText: '“O Senhor é o meu pastor; nada me faltará.”',
    prayer: [
      'Senhor meu Deus, Tu conheces a realidade da minha casa e o aperto que estou enfrentando neste momento. Acalma o meu coração diante das incertezas e livra-me do desespero que paralisa.',
      'Dá-me sabedoria para administrar o pouco ou o muito com responsabilidade, clareza para enxergar portas honestas de trabalho ou renda e serenidade para caminhar um dia de cada vez confiando no Teu cuidado. Em nome de Jesus, amém.',
    ],
    practicalStep:
      'Separe 15 minutos hoje para anotar apenas o que é essencial para a semana (alimentação, moradia e contas urgentes) e busque uma ação concreta de trabalho, venda ou apoio comunitário confiável.',
    imageUrl: ASSETS.prayerWorkProvision,
  },
  {
    id: 'sit-dividas',
    title: 'Dívidas e preocupação com o que devo',
    situationTag: 'Dívidas e recomeço',
    verseRef: 'Provérbios 21:5',
    verseText: '“Os planos do diligente tendem à abundância, mas a pressa excessiva leva à pobreza.”',
    prayer: [
      'Pai querido, entrego em Tuas mãos o peso das dívidas e a vergonha ou angústia que às vezes apertam o meu peito. Não permitas que o medo me impeça de encarar a realidade com coragem e honestidade.',
      'Guia minhas decisões para que eu saiba negociar com prudência, cortar o que não é necessário e reconstruir minha organização financeira passo a passo, com paz no coração e dignidade. Em nome de Jesus, amém.',
    ],
    practicalStep:
      'Coloque todas as dívidas em uma folha com valor e juros. Escolha a menor ou mais urgente para pesquisar uma renegociação realista ou procure orientação financeira gratuita confiável antes de assumir qualquer novo compromisso.',
    imageUrl: ASSETS.dailyBible,
  },
  {
    id: 'sit-contas-fim-mes',
    title: 'Contas apertadas e fim do mês',
    situationTag: 'Rotina e orçamento',
    verseRef: 'Filipenses 4:19',
    verseText: '“E o meu Deus, segundo a sua riqueza em glória, há de suprir, em Cristo Jesus, cada uma de vossas necessidades.”',
    prayer: [
      'Senhor, os boletos e despesas do fim do mês chegaram, e a conta parece curta diante das necessidades da minha família. Sustenta a minha mente para que a preocupação não roube a paz dentro de casa.',
      'Ajuda-me a usar cada recurso com discernimento, evitar compras por impulso e encontrar soluções simples e honestas para atravessar estes dias com fé e tranquilidade. Em nome de Jesus, amém.',
    ],
    practicalStep:
      'Liste as três contas mais urgentes por data de vencimento, revise se há algum gasto pequeno que possa ser pausado esta semana e converse com transparência com quem divide as despesas em casa.',
    imageUrl: ASSETS.morningHorizon,
  },
  {
    id: 'sit-medo-futuro',
    title: 'Medo do futuro e incertezas',
    situationTag: 'Confiança no amanhã',
    verseRef: 'Isaías 41:10',
    verseText: '“Não temas, porque eu sou contigo; não te assombres, porque eu sou o teu Deus.”',
    prayer: [
      'Deus eterno, quando olho para os próximos meses e não tenho respostas prontas, o meu coração se agita com cenários que ainda nem aconteceram. Eu escolho trazer os meus pensamentos de volta para a Tua presença hoje.',
      'Ensina-me a viver o presente com fidelidade, fazendo a minha parte com dedicação e entregando o amanhã ao Teu governo amoroso. Em nome de Jesus, amém.',
    ],
    practicalStep:
      'Escreva uma preocupação sobre o futuro que não depende de você hoje e entregue-a em oração; em seguida, escolha uma única tarefa simples que esteja ao seu alcance agora e faça-a com calma.',
    imageUrl: ASSETS.challengeMountain,
  },
  {
    id: 'sit-conflitos-familia',
    title: 'Conflitos em casa e na família',
    situationTag: 'Lar e relacionamentos',
    verseRef: 'Colossenses 3:13-14',
    verseText: '“Suportai-vos uns aos outros, perdoai-vos mutuamente... acima de tudo, porém, esteja o amor.”',
    prayer: [
      'Senhor da paz, o ambiente em minha casa tem estado tenso e palavras duras têm ferido corações que deveriam se apoiar. Toca primeiro o meu próprio coração para que eu não responda na raiva ou no ressentimento.',
      'Dá-nos paciência para ouvir, humildade para pedir perdão quando errarmos e sabedoria para buscar diálogo saudável — ou ajuda de aconselhamento quando o peso for grande demais. Em nome de Jesus, amém.',
    ],
    practicalStep:
      'Antes de responder em uma discussão hoje, respire fundo e faça uma pausa de cinco minutos; se o clima estiver calmo depois, convide a pessoa para uma conversa curta focada em ouvir com respeito.',
    imageUrl: ASSETS.prayerFamilyHome,
  },
  {
    id: 'sit-perda-paz',
    title: 'Perda da paz e ansiedade',
    situationTag: 'Serenidade da mente',
    verseRef: 'Filipenses 4:6-7',
    verseText: '“A paz de Deus, que excede todo o entendimento, guardará o vosso coração e a vossa mente.”',
    prayer: [
      'Pai amado, sinto meu pensamento acelerado, o peito apertado e a calma escapando das minhas mãos. Tu não desprezas a minha fragilidade; por isso me coloco diante de Ti exatamente como estou.',
      'Acalma minha respiração, organiza meus pensamentos e lembra-me de que não preciso carregar o mundo sozinha. Se eu precisar de cuidado físico ou emocional, mostra-me com humildade os passos certos para cuidar da minha saúde. Em nome de Jesus, amém.',
    ],
    practicalStep:
      'Desligue notícias e notificações por 30 minutos hoje, respire devagar por dois minutos em silêncio e, se a ansiedade estiver constante ou atrapalhando o sono, considere procurar um médico ou psicólogo.',
    imageUrl: ASSETS.prayerNightPeace,
  },
  {
    id: 'sit-cansaco-desistir',
    title: 'Cansaço e vontade de desistir',
    situationTag: 'Renovo e ânimo',
    verseRef: 'Mateus 11:28',
    verseText: '“Vinde a mim, todos os que estais cansados e sobrecarregados, e eu vos aliviarei.”',
    prayer: [
      'Senhor Jesus, hoje minhas forças parecem pequenas e a rotina tem pesado mais do que consigo suportar. Não quero fingir força diante de Ti; venho buscar descanso verdadeiro no Teu colo.',
      'Renova meu ânimo aos poucos, ajuda-me a reconhecer meus limites humanos sem culpa e dá-me coragem para dar apenas o próximo pequeno passo hoje, sem desistir da caminhada. Em nome de Jesus, amém.',
    ],
    practicalStep:
      'Reduza sua lista de hoje ao essencial, separe ao menos 20 minutos para descanso real ou sono mais cedo e compartilhe como você está se sentindo com uma pessoa de confiança ou profissional de saúde.',
    imageUrl: ASSETS.prayerCalmWaters,
  },
  {
    id: 'sit-gratidao-melhora',
    title: 'Gratidão quando algo melhora',
    situationTag: 'Ação de graças',
    verseRef: 'Salmos 107:1',
    verseText: '“Rendei graças ao Senhor, porque ele é bom, e a sua misericórdia dura para sempre.”',
    prayer: [
      'Senhor meu Deus, hoje o meu coração se alegra e agradece porque Tu me sustentaste até aqui e trouxeste alívio em meio à caminhada. Obrigado por cada porta que se abriu, pela saúde preservada e pelos livramentos silenciosos.',
      'Não permitas que eu esqueça da Tua bondade quando os dias ficarem mais leves. Conserva em mim um coração humilde, generoso e disposto a continuar firme Contigo. Em nome de Jesus, amém.',
    ],
    practicalStep:
      'Anote em um caderno ou no celular três motivos concretos pelos quais você é grato esta semana e envie uma mensagem sincera agradecendo alguém que ajudou você nesse processo.',
    imageUrl: ASSETS.devotionalSprout,
  },
];

export const DAILY_ENCOURAGEMENT_BY_DAY: Record<number, string> = {
  1: 'Você não precisa resolver toda a sua vida hoje. Respire fundo, entregue sua maior inquietação a Deus e dê apenas o passo que está ao seu alcance agora.',
  2: 'Em meio ao barulho das cobranças e notícias, alguns minutos de silêncio diante de Deus devolvem clareza à sua mente e descanso ao seu coração.',
  3: 'Soltar o controle não é desistir; é confiar a Deus o que não depende das suas mãos enquanto você faz com paz o que lhe cabe hoje.',
  4: 'Se o ritmo dos últimos dias deixou você exausta, lembre-se de que o Bom Pastor não exige pressa: Ele conduz você com cuidado para águas tranquilas.',
  5: 'Com Deus você não precisa esconder lágrimas ou cansaço. Derramar o coração com sinceridade já é o começo do alívio.',
  6: 'Antes de sair para resolver problemas ou conversas difíceis, vista a calma de Deus. A paz protege suas reações durante todo o dia.',
  7: 'Quando o medo tentar desenhar cenários ruins para o seu futuro, lembre-se de que o amor de Deus permanece firme hoje e amanhã.',
  8: 'A ansiedade tenta cobrar agora uma conta do amanhã que ainda não chegou. Foque no cuidado fiel deste dia e confie na provisão de Deus.',
  9: 'Mesmo nos dias em que tudo parece apertado, Deus continua sendo refúgio seguro. Você tem abrigo para atravessar este tempo.',
  10: 'Ontem pode ter sido difícil, mas esta manhã traz um recomeço real. A misericórdia de Deus renova sua disposição hoje.',
  11: 'Não carregue sozinha fardos que precisam ser repartidos em oração e apoio. Jesus convida você a trocar o peso extremo pelo cuidado dEle.',
  12: 'Mesmo quando o caminho parece estreito ou incerto, você tem direção. Um passo de cada vez com prudência já mantém você avançando.',
  13: 'A tempestade ao redor não define a estabilidade dentro de você. Quando Cristo está no barco, há serenidade para decidir melhor.',
  14: 'Agradecer pelas pequenas conquistas não apaga os desafios, mas impede que as lutas ceguem você para o bem que já existe hoje.',
  15: 'A Palavra de Deus ilumina o próximo passo, mesmo quando você ainda não enxerga a estrada inteira. Caminhe na verdade e com responsabilidade.',
  16: 'Orar com constância mantém a esperança acesa nos dias lentos. Continue falando com Deus com simplicidade em meio às suas tarefas.',
  17: 'A alegria que vem do Senhor não depende de tudo estar perfeito; ela fortalece o seu ânimo para continuar construindo dias melhores.',
  18: 'Guardar mágoas consome energia que você precisa para viver em paz. Liberar perdão é abrir espaço para a leveza dentro de você e do seu lar.',
  19: 'Sua fé ganha vida nos gestos comuns: na palavra gentil dentro de casa, na honestidade no trabalho e no cuidado com quem está ao seu lado.',
  20: 'Quando bater a vontade de parar, lembre o quanto você já caminhou até aqui. Mantenha os olhos em Cristo e siga com constância.',
  21: 'A paz com Deus não termina no dia 21; ela se torna seu estilo de vida diário, unindo oração, sabedoria prática e confiança contínua.',
};

export const DAILY_PRACTICAL_EXERCISES: Record<number, DailyPracticeExtra> = {
  1: {
    day: 1,
    title: 'Respirar e orar antes de reagir',
    instruction: 'Hoje, antes de responder a qualquer mensagem ou situação tensa, faça 3 respirações lentas e uma oração silenciosa de 10 segundos pedindo calma.',
  },
  2: {
    day: 2,
    title: 'Pausa de silêncio sem telas',
    instruction: 'Separe 10 minutos hoje longe do celular e das notícias apenas para descansar a mente e ler com calma o texto bíblico do dia.',
  },
  3: {
    day: 3,
    title: 'Separar o que depende de você',
    instruction: 'Escreva duas colunas em um papel: “O que posso fazer hoje” e “O que entrego a Deus”. Concentre sua energia apenas na primeira coluna.',
  },
  4: {
    day: 4,
    title: 'Cuidar do corpo com descanso',
    instruction: 'Beba água ao longo do dia, alimente-se sem pressa em pelo menos uma refeição e planeje deitar 20 minutos mais cedo hoje.',
  },
  5: {
    day: 5,
    title: 'Desabafo sincero em papel ou oração',
    instruction: 'Escreva sem filtro, em um caderno ou nota do celular, aquilo que tem pesado no seu coração e transforme cada frase em pedido a Deus.',
  },
  6: {
    day: 6,
    title: 'Organizar um cantinho de paz',
    instruction: 'Arrume um pequeno espaço da sua casa hoje (sua mesa, cabeceira ou pia) para diminuir a sensação visual de bagunça e trazer leveza.',
  },
  7: {
    day: 7,
    title: 'Trocar um pensamento de medo por verdade',
    instruction: 'Sempre que surgir um pensamento pessimista hoje, leia em voz baixa o versículo de 1 João 4:18 e dê um passo prático simples no presente.',
  },
  8: {
    day: 8,
    title: 'Listar 3 contas ou tarefas e priorizar',
    instruction: 'Anote as 3 contas ou pendências mais importantes desta semana, coloque em ordem de prioridade e resolva ou planeje apenas a primeira hoje.',
  },
  9: {
    day: 9,
    title: 'Pedir ajuda ou conselho sábio',
    instruction: 'Se houver um problema prático pesado (financeiro, familiar ou de saúde), converse hoje com alguém de confiança ou busque orientação profissional.',
  },
  10: {
    day: 10,
    title: 'Começar o dia com intenção positiva',
    instruction: 'Logo ao acordar ou ao ler este dia, defina uma única meta realista e saudável para concluir antes do fim da tarde.',
  },
  11: {
    day: 11,
    title: 'Dizer “não” ao excesso hoje',
    instruction: 'Identifique uma cobrança ou tarefa não urgente que você possa adiar ou delegar hoje para preservar sua saúde física e emocional.',
  },
  12: {
    day: 12,
    title: 'Revisar um hábito financeiro simples',
    instruction: 'Anote os gastos de hoje sem culpa, apenas para enxergar para onde o dinheiro está indo e tomar decisões mais tranquilas no mês.',
  },
  13: {
    day: 13,
    title: 'Conversar com calma em família',
    instruction: 'Reserve 10 minutos para ouvir alguém da sua casa com atenção total, sem interromper e sem levantar a voz.',
  },
  14: {
    day: 14,
    title: 'Agradecer por 3 coisas concretas',
    instruction: 'Antes de dormir hoje, anote ou diga em oração 3 coisas específicas que aconteceram bem no seu dia, mesmo que pareçam pequenas.',
  },
  15: {
    day: 15,
    title: 'Escolher uma fonte saudável de leitura',
    instruction: 'Troque 15 minutos de redes sociais ou discussões online por uma leitura edificante, um louvor tranquilo ou o áudio deste devocional.',
  },
  16: {
    day: 16,
    title: 'Orar brevemente durante a rotina',
    instruction: 'Escolha três momentos comuns do dia (no transporte, ao lavar a louça ou antes de trabalhar) para fazer uma oração breve de entrega.',
  },
  17: {
    day: 17,
    title: 'Um gesto simples de alegria no lar',
    instruction: 'Prepare algo simples que traga bem-estar ao seu dia — ouvir uma música de adoração, tomar um café em paz ou ligar para quem você ama.',
  },
  18: {
    day: 18,
    title: 'Liberar uma mágoa diante de Deus',
    instruction: 'Lembre-se de alguém que feriu você, ore entregando essa dor a Deus e decida não alimentar ressentimentos nas suas conversas de hoje.',
  },
  19: {
    day: 19,
    title: 'Enviar uma palavra de ânimo',
    instruction: 'Mande uma mensagem sincera encorajando um amigo, familiar ou colega que também esteja precisando de paz hoje.',
  },
  20: {
    day: 20,
    title: 'Relembrar suas vitórias até aqui',
    instruction: 'Olhe para os dias que você já concluiu nesta jornada e reconheça dois aprendizados práticos que fortaleceram sua fé.',
  },
  21: {
    day: 21,
    title: 'Definir sua rotina de paz contínua',
    instruction: 'Escolha o horário fixo, o lugar e uma oração favorita deste aplicativo para continuar praticando seu momento diário com Deus após o dia 21.',
  },
};
