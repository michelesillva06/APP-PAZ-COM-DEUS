import type {
  AudioMeditation,
  BibleChapter,
  BibleStudy,
  ChatMessage,
  DailyDevotional,
  FavoriteItem,
  JournalEntry,
  JourneyDay,
  PrayerItem,
} from '../types/app';

export const ASSETS = {
  splashBg: '/src/assets/images/splash_cross_left_sunrise_1797297064925.jpg',
  dailyBible: '/src/assets/images/daily_bible_sunlight_vivid_1797296473329.jpg',
  devotionalSprout: '/src/assets/images/devotional_sprout_soil_vivid_1797296472522.jpg',
  challengeMountain: '/src/assets/images/challenge_mountain_arms_vivid_1797296473966.jpg',
  morningHorizon: '/src/assets/images/prayer_morning_horizon_vivid_1797296474024.jpg',
  avatarMaria: '/src/assets/images/user_avatar_maria_vivid_1797296473778.jpg',
};

export const DAILY_MESSAGE = {
  kicker: 'Mensagem do Dia',
  title: 'Deus cuida de você!',
  verseText: '“Lançando sobre Ele toda a vossa ansiedade, porque Ele tem cuidado de vós.”',
  verseRef: '1 Pedro 5:7',
  imageUrl: ASSETS.dailyBible,
};

export const DAILY_DEVOTIONAL: DailyDevotional = {
  id: 'devotional-confianca-em-deus',
  dateLabel: 'Devocional de Hoje',
  title: 'Confiança em Deus',
  subtitle: 'Por que podemos confiar em Deus, mesmo quando não entendemos?',
  leadParagraph:
    'Deus vê o que não vemos, cuida do que não conseguimos cuidar e guia nossos passos, mesmo na incerteza.',
  paragraphs: [
    'Muitas vezes desejamos enxergar todo o caminho antes de dar o primeiro passo. A incerteza desperta inquietação no coração humano, mas a fé nos convida a descansar na certeza de quem segura as nossas mãos.',
    'Confiar em Deus não significa ignorar as dificuldades, nem fingir que o peso não existe. Significa entregar conscientemente cada preocupação diante do Pai, sabendo que Seu amor é constante e Sua sabedoria alcança além do nosso horizonte.',
    'Quando o amanhã parecer silencioso ou nebuloso, lembre-se da fidelidade de Deus em cada estação que você já atravessou. Ele continua escrevendo histórias de restauração, cuidado e paz.',
  ],
  verseRef: 'Jeremias 29:11',
  verseText:
    '“Porque eu bem sei os planos que tenho para vós, diz o Senhor, planos de paz e não de mal, para vos dar um futuro e uma esperança.”',
  reflectionQuestions: [
    'Qual preocupação você precisa entregar nas mãos de Deus hoje?',
    'De que maneira você pode lembrar-se da fidelidade do Senhor nos momentos de dúvida?',
  ],
  closingPrayer:
    'Senhor, eu entrego minhas inquietações diante de Ti. Ensina meu coração a confiar em Teu tempo perfeito e a descansar na Tua paz que excede todo entendimento. Em nome de Jesus, amém.',
  imageUrl: ASSETS.devotionalSprout,
};

export const PRAYERS: PrayerItem[] = [
  {
    id: 'prayer-manha',
    title: 'Oração da Manhã',
    subtitle: 'Comece o dia com Deus',
    category: 'Gratidão',
    duration: '3 min',
    verseRef: 'Salmos 143:8',
    verseText: '“Faze-me ouvir a Tua benignidade pela manhã, pois em Ti confio.”',
    imageUrl: ASSETS.morningHorizon,
    themeGradient: 'from-[#E89B4D] via-[#C67B42] to-[#3A4D3E]',
    body: [
      'Senhor meu Deus, obrigado por este novo amanhecer e pelo dom da vida. Antes que as tarefas e preocupações do dia ocupem meus pensamentos, eu coloco minha mente e meu coração diante da Tua presença.',
      'Guia minhas palavras, ilumina minhas decisões e dá-me discernimento em cada passo. Que a Tua graça me envolva para que eu seja instrumento de paz, paciência e bondade com todas as pessoas que encontrar hoje.',
      'Entrego em Tuas mãos os meus planos, minha casa e meu trabalho. Caminha comigo neste dia e fortalece a minha fé. Em nome de Jesus, amém.',
    ],
  },
  {
    id: 'prayer-noite',
    title: 'Oração da Noite',
    subtitle: 'Entregue seu dia a Ele',
    category: 'Paz',
    duration: '4 min',
    verseRef: 'Salmos 4:8',
    verseText: '“Em paz também me deitarei e dormirei, porque só Tu, Senhor, me fazes habitar em segurança.”',
    themeGradient: 'from-[#1F3448] via-[#2A4964] to-[#13202E]',
    body: [
      'Pai celestial, ao encerrar este dia, eu me achego a Ti com um coração grato por cada livramento, aprendizado e sustento recebido até aqui.',
      'Entrego o cansaço do corpo e as inquietações da mente. Perdoa minhas falhas e renova as minhas forças enquanto descanso sob a proteção das Tuas asas.',
      'Abençoa o meu sono, guarda minha casa e prepara o meu coração para um amanhã cheio da Tua presença. Em nome de Jesus, amém.',
    ],
  },
  {
    id: 'prayer-familia',
    title: 'Oração pela Família',
    subtitle: 'Unidos na fé',
    category: 'Família',
    duration: '4 min',
    verseRef: 'Josué 24:15',
    verseText: '“Porém eu e a minha casa serviremos ao Senhor.”',
    imageUrl: ASSETS.dailyBible,
    themeGradient: 'from-[#8A6D46] via-[#5E4E39] to-[#2B3B2E]',
    body: [
      'Senhor, apresento cada pessoa da minha família diante do Teu altar. Cobre o nosso lar com o Teu amor, com o perdão e com o diálogo sincero.',
      'Guarda nossos familiares em cada saída e em cada retorno. Onde houver cansaço, traz ânimo; onde houver distância ou mal-entendidos, derrama reconciliação e ternura.',
      'Que a nossa casa seja um refúgio de fé, respeito e alegria, firmada na Tua Palavra. Em nome de Jesus, amém.',
    ],
  },
  {
    id: 'prayer-saude',
    title: 'Oração por Saúde',
    subtitle: 'Corpo e alma em paz',
    category: 'Saúde',
    duration: '3 min',
    verseRef: 'Salmos 103:2-3',
    verseText: '“Bendize, ó minha alma, ao Senhor, que perdoa todas as tuas iniquidades e sara todas as tuas enfermidades.”',
    imageUrl: ASSETS.devotionalSprout,
    themeGradient: 'from-[#5D7A63] via-[#3A5A44] to-[#223B2B]',
    body: [
      'Deus de toda cura e consolo, eu peço a Tua mão restauradora sobre a minha saúde física, emocional e espiritual, e também pela saúde daqueles por quem intercedo hoje.',
      'Acalma todo medo, traz alívio às dores e renova o vigor em cada célula do corpo. Dá sabedoria aos médicos e serenidade a quem cuida.',
      'Confio no Teu cuidado amoroso em cada instante. Em nome de Jesus, amém.',
    ],
  },
  {
    id: 'prayer-trabalho',
    title: 'Oração por Trabalho',
    subtitle: 'Direção e propósito',
    category: 'Trabalho',
    duration: '3 min',
    verseRef: 'Colossenses 3:23',
    verseText: '“E tudo quanto fizerdes, fazei-o de todo o coração, como ao Senhor, e não aos homens.”',
    themeGradient: 'from-[#6B7A62] via-[#455640] to-[#273425]',
    body: [
      'Senhor, agradeço pelas portas que abriste e pelas habilidades que me deste. Consagro a Ti o meu trabalho, os meus projetos e as minhas responsabilidades.',
      'Concede-me sabedoria para resolver desafios, ética nas atitudes e serenidade sob pressão. Se houver alguém buscando uma oportunidade, abre caminhos de provisão e dignidade.',
      'Que o fruto do meu esforço glorifique o Teu nome e abençoe a minha casa. Em nome de Jesus, amém.',
    ],
  },
  {
    id: 'prayer-paz-interior',
    title: 'Oração pela Paz Interior',
    subtitle: 'Acalmando a ansiedade',
    category: 'Paz',
    duration: '3 min',
    verseRef: 'Filipenses 4:6-7',
    verseText: '“E a paz de Deus, que excede todo o entendimento, guardará os vossos corações e os vossos sentimentos em Cristo Jesus.”',
    imageUrl: ASSETS.challengeMountain,
    themeGradient: 'from-[#44625A] via-[#2B483E] to-[#1B3027]',
    body: [
      'Príncipe da Paz, acalma o ruído dos pensamentos acelerados dentro de mim. Quando o coração se apertar pelo que não posso controlar, lembra-me de que Tu já estás no controle de todas as coisas.',
      'Substitui a angústia pela serenidade da Tua voz. Enche este momento de silêncio e confiança. Em nome de Jesus, amém.',
    ],
  },
];

export const FEATURED_BIBLE_VERSE = {
  id: 'verse-lucas-1-37',
  text: '“Porque para Deus nada é impossível.”',
  reference: 'Lucas 1:37',
  imageUrl: ASSETS.morningHorizon,
};

export const BIBLE_CHAPTERS: BibleChapter[] = [
  {
    id: 'salmos-23',
    book: 'Salmos',
    chapter: 23,
    title: 'O Senhor é o meu pastor',
    verses: [
      { number: 1, text: 'O Senhor é o meu pastor; nada me faltará.' },
      { number: 2, text: 'Deitar-me faz em verdes pastos, guia-me mansamente a águas tranquilas.' },
      { number: 3, text: 'Refrigera a minha alma; guia-me pelas veredas da justiça, por amor do seu nome.' },
      { number: 4, text: 'Ainda que eu andasse pelo vale da sombra da morte, não temeria mal algum, porque Tu estás comigo; a Tua vara e o Teu cajado me consolam.' },
      { number: 5, text: 'Preparas uma mesa perante mim na presença dos meus inimigos, unges a minha cabeça com óleo, o meu cálice transborda.' },
      { number: 6, text: 'Certamente que a bondade e a misericórdia me seguirão todos os dias da minha vida; e habitarei na casa do Senhor por longos dias.' },
    ],
  },
  {
    id: 'salmos-37',
    book: 'Salmos',
    chapter: 37,
    title: 'Confia no Senhor',
    verses: [
      { number: 3, text: 'Confia no Senhor e faze o bem; habitarás na terra, e verdadeiramente serás alimentado.' },
      { number: 4, text: 'Deleita-te também no Senhor, e Ele te concederá o que deseja o teu coração.' },
      { number: 5, text: 'Entrega o teu caminho ao Senhor; confia nEle, e Ele tudo fará.' },
      { number: 7, text: 'Descansa no Senhor, e espera nEle; não te indignes por causa daquele que prospera em seu caminho.' },
    ],
  },
  {
    id: 'isaias-41',
    book: 'Isaías',
    chapter: 41,
    title: 'Não temas, Eu sou contigo',
    verses: [
      { number: 10, text: 'Não temas, porque Eu sou contigo; não te assombres, porque Eu sou o teu Deus; Eu te fortaleço, e te ajudo, e te sustento com a destra da minha justiça.' },
      { number: 13, text: 'Porque Eu, o Senhor teu Deus, te tomo pela tua mão direita; e te digo: Não temas, Eu te ajudo.' },
    ],
  },
  {
    id: 'filipenses-4',
    book: 'Filipenses',
    chapter: 4,
    title: 'A paz que guarda o coração',
    verses: [
      { number: 4, text: 'Regozijai-vos sempre no Senhor; outra vez digo, regozijai-vos.' },
      { number: 6, text: 'Não estejais inquietos por coisa alguma; antes as vossas petições sejam em tudo conhecidas diante de Deus pela oração e súplica, com ação de graças.' },
      { number: 7, text: 'E a paz de Deus, que excede todo o entendimento, guardará os vossos corações e os vossos sentimentos em Cristo Jesus.' },
      { number: 13, text: 'Posso todas as coisas em Cristo que me fortalece.' },
    ],
  },
  {
    id: 'lucas-1',
    book: 'Lucas',
    chapter: 1,
    title: 'Nada é impossível para Deus',
    verses: [
      { number: 37, text: 'Porque para Deus nada é impossível.' },
      { number: 38, text: 'Disse então Maria: Eis aqui a serva do Senhor; cumpra-se em mim segundo a tua palavra.' },
    ],
  },
  {
    id: '1-pedro-5',
    book: '1 Pedro',
    chapter: 5,
    title: 'Ele tem cuidado de vós',
    verses: [
      { number: 6, text: 'Humilhai-vos, pois, debaixo da potente mão de Deus, para que a seu tempo vos exalte.' },
      { number: 7, text: 'Lançando sobre Ele toda a vossa ansiedade, porque Ele tem cuidado de vós.' },
    ],
  },
];

export const BIBLE_STUDIES: BibleStudy[] = [
  {
    id: 'study-amor-de-deus',
    title: 'O Amor de Deus',
    subtitle: 'Um amor que transforma',
    duration: '6 min de leitura',
    verseRef: 'Romanos 8:38-39',
    verseText: '“Nem a morte, nem a vida... poderá separar-nos do amor de Deus, que está em Cristo Jesus nosso Senhor.”',
    imageUrl: ASSETS.dailyBible,
    themeGradient: 'from-[#564336] via-[#3A2E25] to-[#231B16]',
    sections: [
      {
        heading: '1. Um amor que não depende de perfeição',
        content:
          'Diferente do afeto condicionado pelo desempenho humano, o amor de Deus (ágape) alcança o ser humano antes mesmo que ele tenha forças para mudar. Ele acolhe e, a partir do acolhimento, transforma.',
      },
      {
        heading: '2. Segurança nos dias difíceis',
        content:
          'Quando compreendemos que somos amados de maneira inabalável, o medo de falhar perde força. O amor do Pai gera identidade, cura feridas antigas e nos torna capazes de amar ao próximo com generosidade.',
      },
    ],
    application: 'Hoje, reserve dois minutos em silêncio para agradecer a Deus por um sinal concreto do amor dEle em sua vida.',
  },
  {
    id: 'study-fe-montanhas',
    title: 'A Fé que Move Montanhas',
    subtitle: 'Confie em Deus',
    duration: '5 min de leitura',
    verseRef: 'Mateus 17:20',
    verseText: '“Se tiverdes fé como um grão de mostarda... nada vos será impossível.”',
    imageUrl: ASSETS.challengeMountain,
    themeGradient: 'from-[#6A5A40] via-[#463B2A] to-[#242018]',
    sections: [
      {
        heading: '1. O tamanho da fé versus a grandeza de Deus',
        content:
          'Jesus comparou a fé viva a uma pequena semente de mostarda. O poder não está na força emocional de quem crê, mas na fidelidade daquele em quem depositamos confiança.',
      },
      {
        heading: '2. Pequenos passos diários',
        content:
          'A fé cresce quando é exercitada nas pequenas escolhas: orar antes de reagir, perdoar quando é difícil e manter a esperança mesmo enquanto a resposta ainda está sendo gerada.',
      },
    ],
    application: 'Escreva no seu Diário um desafio atual que você decide entregar à ação de Deus nesta semana.',
  },
  {
    id: 'study-oracao-fortalece',
    title: 'A Oração que Fortalece',
    subtitle: 'Fale com Deus',
    duration: '5 min de leitura',
    verseRef: 'Jeremias 33:3',
    verseText: '“Clama a Mim, e responder-te-ei, e anunciar-te-ei coisas grandes e firmes que não sabes.”',
    imageUrl: ASSETS.splashBg,
    themeGradient: 'from-[#3B5242] via-[#283B2E] to-[#18241C]',
    sections: [
      {
        heading: '1. Oração é relacionamento, não formalidade',
        content:
          'Orar não exige palavras rebuscadas. Deus deseja ouvir a sinceridade do seu coração, suas alegrias, dúvidas e lágrimas, como um amigo que escuta com atenção.',
      },
      {
        heading: '2. O lugar da escuta',
        content:
          'Depois de falar com Deus, permaneça alguns instantes em quietude lendo um breve trecho bíblico. Muitas vezes a força que buscamos nasce exatamente quando aquietamos a alma diante da Palavra.',
      },
    ],
    application: 'Separe 5 minutos fixos hoje para conversar com Deus sem pressa.',
  },
  {
    id: 'study-paz-tempestade',
    title: 'Paz em Meio à Tempestade',
    subtitle: 'Descanso na presença',
    duration: '6 min de leitura',
    verseRef: 'Marcos 4:39',
    verseText: '“E Ele, despertando, repreendeu o vento, e disse ao mar: Cala-te, aquieta-te.”',
    imageUrl: ASSETS.morningHorizon,
    themeGradient: 'from-[#354E5E] via-[#243743] to-[#16222A]',
    sections: [
      {
        heading: '1. A presença no barco',
        content:
          'Os discípulos temeram o vento forte mesmo tendo Jesus dentro do barco. Muitas vezes esquecemos que a presença de Cristo na nossa história é maior do que qualquer tempestade passageira.',
      },
      {
        heading: '2. A voz que acalma o mar',
        content:
          'Quando convidamos Jesus a assumir o leme das nossas emoções, Ele traz serenidade ao interior antes mesmo que as circunstâncias externas mudem por completo.',
      },
    ],
    application: 'Quando sentir ansiedade hoje, repita lentamente: “Senhor, Tu estás no barco comigo”.',
  },
];

export const AUDIO_MEDITATIONS: AudioMeditation[] = [
  {
    id: 'audio-despertar-paz',
    title: 'Despertar na Presença de Deus',
    subtitle: 'Meditação guiada matinal · 3 min',
    durationLabel: '03:15',
    verseRef: 'Lamentações 3:22-23',
    script:
      'Respire fundo e acolha este novo dia. As misericórdias do Senhor se renovam sobre a sua vida nesta manhã. Solte o peso das preocupações de ontem e receba a paz de Cristo no seu coração. Senhor, guia os meus passos hoje e enche a minha casa com a Tua luz. Amém.',
  },
  {
    id: 'audio-acalmar-ansiedade',
    title: 'Acalmando o Coração Ansioso',
    subtitle: 'Respiração e Salmo 23 · 4 min',
    durationLabel: '04:00',
    verseRef: 'Salmos 23:1-3',
    script:
      'Feche os olhos por um instante. O Senhor é o seu pastor e nada lhe faltará. Ele conduz você a águas tranquilas e refrigera a sua alma. Inspire confiança, expire o medo. Deus está cuidando de cada detalhe que hoje parece difícil para você.',
  },
  {
    id: 'audio-repouso-noite',
    title: 'Repouso Sob as Asas do Pai',
    subtitle: 'Oração para dormir em paz · 3 min',
    durationLabel: '03:30',
    verseRef: 'Salmos 91:1-2',
    script:
      'O dia chegou ao fim. Entregue cada tarefa não concluída e cada pensamento inquieto nas mãos de Deus. Aquele que guarda você não dorme. Descanse em segurança, pois o Senhor guarda o seu lar e prepara um novo amanhecer de esperança.',
  },
];

export const JOURNEY_21_DAYS: JourneyDay[] = [
  { day: 1, title: 'Entrega', theme: 'Soltar o controle nas mãos de Deus', verseRef: 'Salmos 37:5', verseText: '“Entrega o teu caminho ao Senhor; confia nEle, e Ele tudo fará.”', practice: 'Escreva uma situação que você decide entregar a Deus hoje.', prayer: 'Senhor, entrego meu caminho a Ti e descanso no Teu cuidado.' },
  { day: 2, title: 'Confiança', theme: 'Caminhar por fé e não só pelo que se vê', verseRef: 'Provérbios 3:5', verseText: '“Confia no Senhor de todo o teu coração, e não te estribes no teu próprio entendimento.”', practice: 'Substitua um pensamento de dúvida pela leitura de Provérbios 3:5.', prayer: 'Pai, ensina-me a confiar mesmo quando ainda não vejo toda a resposta.' },
  { day: 3, title: 'Gratidão', theme: 'Reconhecer as bênçãos cotidianas', verseRef: '1 Tessalonicenses 5:18', verseText: '“Em tudo dai graças, porque esta é a vontade de Deus em Cristo Jesus para convosco.”', practice: 'Liste 3 motivos de gratidão simples pelo dia de hoje.', prayer: 'Obrigado, Senhor, pela vida, pelo sustento e pela Tua fidelidade.' },
  { day: 4, title: 'Perdão', theme: 'Aliviar o coração das mágoas', verseRef: 'Efésios 4:32', verseText: '“Antes sede uns para com os outros benignos, misericordiosos, perdoando-vos uns aos outros.”', practice: 'Ore abençoando alguém com quem você teve um atrito recente.', prayer: 'Senhor, cura minhas feridas e dá-me graça para perdoar.' },
  { day: 5, title: 'Quietude', theme: 'Silenciar a pressa para ouvir Deus', verseRef: 'Salmos 46:10', verseText: '“Aquietai-vos, e sabei que Eu sou Deus.”', practice: 'Permaneça 3 minutos em silêncio absoluto antes de abrir as redes sociais.', prayer: 'Fala comigo, Senhor, no silêncio do meu coração.' },
  { day: 6, title: 'Esperança', theme: 'Renovar a expectativa no amanhã', verseRef: 'Romanos 15:13', verseText: '“Ora o Deus de esperança vos encha de todo o gozo e paz em crença.”', practice: 'Envie uma mensagem de encorajamento a um amigo hoje.', prayer: 'Deus da esperança, renova minhas forças e meu sorriso.' },
  { day: 7, title: 'Cuidado do Pai', theme: 'Lançar toda ansiedade sobre Ele', verseRef: '1 Pedro 5:7', verseText: '“Lançando sobre Ele toda a vossa ansiedade, porque Ele tem cuidado de vós.”', practice: 'Ao sentir preocupação hoje, pause, respire fundo e faça uma oração curta.', prayer: 'Pai amado, eu lanço minha ansiedade sobre Ti porque sei que cuidas de mim.' },
  { day: 8, title: 'Sabedoria', theme: 'Pedir direção antes de decidir', verseRef: 'Tiago 1:5', verseText: '“E, se algum de vós tem falta de sabedoria, peça-a a Deus, que a todos dá liberalmente.”', practice: 'Ore antes de tomar qualquer decisão importante no trabalho ou em casa.', prayer: 'Dá-me sabedoria do alto para escolher o que é justo e bom.' },
  { day: 9, title: 'Família', theme: 'Abençoar o lar com palavras de vida', verseRef: 'Colossenses 3:14', verseText: '“E, sobre tudo isto, revesti-vos de amor, que é o vínculo da perfeição.”', practice: 'Expresse carinho ou gratidão a um familiar hoje.', prayer: 'Senhor, guarda minha família unida em amor e proteção.' },
  { day: 10, title: 'Paciência', theme: 'Esperar o tempo certo de Deus', verseRef: 'Eclesiastes 3:1', verseText: '“Tudo tem o seu tempo determinado, e há tempo para todo o propósito debaixo do céu.”', practice: 'Pratique responder com mansidão em um momento de demora ou fila.', prayer: 'Ensina-me a esperar com serenidade pelo Teu tempo perfeito.' },
  { day: 11, title: 'Proteção', theme: 'Habitar no abrigo do Altíssimo', verseRef: 'Salmos 91:1', verseText: '“Aquele que habita no esconderijo do Altíssimo, à sombra do Onipotente descansará.”', practice: 'Leia o Salmo 91 antes de dormir.', prayer: 'Guarda minha casa e meus caminhos sob a Tua proteção.' },
  { day: 12, title: 'Generosidade', theme: 'Compartilhar o bem que recebemos', verseRef: 'Atos 20:35', verseText: '“Mais bem-aventurada coisa é dar do que receber.”', practice: 'Pratique um gesto espontâneo de generosidade ou serviço hoje.', prayer: 'Faz de mim um canal da Tua bondade na vida de outras pessoas.' },
  { day: 13, title: 'Coragem', theme: 'Vencer o medo com a presença de Deus', verseRef: 'Josué 1:9', verseText: '“Esforça-te, e tem bom ânimo; não temas, nem te espantes; porque o Senhor teu Deus é contigo.”', practice: 'Dê o passo que você tem adiado por receio, orando antes.', prayer: 'Comigo estás, Senhor; por isso sigo com coragem e paz.' },
  { day: 14, title: 'Palavra Viva', theme: 'Alimentar a alma nas Escrituras', verseRef: 'Salmos 119:105', verseText: '“Lâmpada para os meus pés é Tua palavra, e luz para o meu caminho.”', practice: 'Leia um capítulo inteiro da Bíblia na aba Bíblia hoje.', prayer: 'Ilumina meu entendimento quando abro a Tua Palavra.' },
  { day: 15, title: 'Renovo', theme: 'Receber novas forças no cansaço', verseRef: 'Isaías 40:31', verseText: '“Mas os que esperam no Senhor renovarão as forças.”', practice: 'Faça uma pausa consciente de 10 minutos para descansar em oração.', prayer: 'Renova meu vigor físico e espiritual neste dia.' },
  { day: 16, title: 'Propósito', theme: 'Trabalhar e servir com sentido', verseRef: 'Efésios 2:10', verseText: '“Porque somos feitura sua, criados em Cristo Jesus para as boas obras.”', practice: 'Dedique suas tarefas de hoje como um serviço oferecido a Deus.', prayer: 'Mostra-me o propósito eterno nas minhas atitudes diárias.' },
  { day: 17, title: 'Alegria', theme: 'A alegria que vem do Senhor', verseRef: 'Neemias 8:10', verseText: '“A alegria do Senhor é a vossa força.”', practice: 'Ouça um louvor ou uma meditação em áudio e cante em gratidão.', prayer: 'Enche minha casa com a Tua alegria verdadeira.' },
  { day: 18, title: 'Mansidão', theme: 'Palavras que curam e edificam', verseRef: 'Provérbios 15:1', verseText: '“A resposta branda desvia o furor, mas a palavra dura suscita a ira.”', practice: 'Escolha palavras gentis mesmo em conversas desafiadoras.', prayer: 'Coloca guarda nos meus lábios e ternura nas minhas respostas.' },
  { day: 19, title: 'Fidelidade', theme: 'Constância na caminhada com Deus', verseRef: 'Gálatas 6:9', verseText: '“E não nos cansemos de fazer bem, porque a seu tempo ceifaremos, se não houvermos desfalecido.”', practice: 'Releia suas anotações no Diário espiritual desde o início da jornada.', prayer: 'Sustenta minha constância na oração todos os dias.' },
  { day: 20, title: 'Amor ao Próximo', theme: 'Olhar com compaixão ao redor', verseRef: 'João 13:34', verseText: '“Que vos ameis uns aos outros; como Eu vos amei a vós.”', practice: 'Ore especificamente por alguém que está passando por uma luta.', prayer: 'Dá-me olhos compassivos como os de Jesus.' },
  { day: 21, title: 'Vida em Paz', theme: 'Celebrar um novo hábito espiritual', verseRef: 'Números 6:24-26', verseText: '“O Senhor te abençoe e te guarde; o Senhor faça resplandecer o seu rosto sobre ti e te dê a paz.”', practice: 'Escreva uma carta de gratidão a Deus no Diário encerrando os 21 dias.', prayer: 'Obrigado por cada passo até aqui. Sigo contigo em paz todos os dias. Amém!' },
];

export const INITIAL_FAVORITES: FavoriteItem[] = [
  {
    id: 'prayer-manha',
    type: 'prayer',
    title: 'Oração da Manhã',
    subtitle: 'Comece o dia com Deus',
    savedAt: 'Hoje',
  },
  {
    id: 'verse-lucas-1-37',
    type: 'verse',
    title: 'Lucas 1:37',
    subtitle: 'Porque para Deus nada é impossível.',
    savedAt: 'Hoje',
  },
  {
    id: 'study-amor-de-deus',
    type: 'study',
    title: 'O Amor de Deus',
    subtitle: 'Um amor que transforma',
    savedAt: 'Ontem',
  },
];

export const INITIAL_JOURNAL: JournalEntry[] = [
  {
    id: 'journal-1',
    title: 'Gratidão pela semana que começa',
    content:
      'Hoje acordei sentindo o coração mais tranquilo após meditar em 1 Pedro 5:7. Entreguei minhas preocupações com o trabalho e senti paz para seguir um passo de cada vez.',
    mood: 'Gratidão',
    verseRef: '1 Pedro 5:7',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'journal-2',
    title: 'Oração pela minha família',
    content:
      'Pedi a Deus proteção, saúde e diálogo sereno em nossa casa. Quero cultivar o hábito de orar antes de dormir todos os dias desta jornada de 21 dias.',
    mood: 'Paz',
    verseRef: 'Salmos 4:8',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-welcome-1',
    role: 'user',
    text: 'Estou com medo do futuro...',
    timestamp: '09:40',
  },
  {
    id: 'msg-welcome-2',
    role: 'assistant',
    text: 'Deus entende seus medos e está com você. Lembre-se das palavras de Isaías 41:10:\n\n“Não temas, porque eu sou contigo; não te assombres, porque eu sou o teu Deus; eu te fortaleço, e te ajudo...”\n\nVocê pode orar comigo?',
    timestamp: '09:41',
    showPrayerAction: true,
  },
];
