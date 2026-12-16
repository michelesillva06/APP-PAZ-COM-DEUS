export interface EbookItem {
  id: string;
  type: 'intro' | 'day' | 'outro';
  journeyNumber?: 1 | 2 | 3;
  dayNumber?: number;
  title: string;
  subtitle?: string;
  bibleRef?: string;
  message: string[];
  reflection: string[];
  prayer: string[];
  practice: string[];
  heartQuote: string;
  imageUrl?: string;
}

export const EBOOK_INTRO_ITEMS: EbookItem[] = [
  {
    id: 'intro-1',
    type: 'intro',
    title: 'Apresentação e boas-vindas',
    subtitle: 'Por Mariza Mendanha',
    message: [
      'Seja muito bem-vinda ao devocional Encontrando a Paz com Deus. É uma alegria imensa caminhar ao seu lado por estes 21 dias de renovação espiritual, descanso e comunhão profunda com o Criador.',
      'Em um mundo acelerado, repleto de ruídos, cobranças e incertezas, é muito fácil permitir que a ansiedade ocupe o espaço onde a paz de Deus deveria habitar. Este e-book foi preparado com muito carinho e oração para ser um refúgio diário para o seu coração.',
      'Aqui, cada página foi desenhada para lembrar você de que nunca está sozinha. O Pai conhece cada batalha silenciosa, cada lágrima derramada e cada desejo do seu interior. Que ao longo desta jornada você experimente a serenidade que excede todo entendimento.',
    ],
    reflection: [
      'Como tem sido o seu ritmo diário diante das pressões e preocupações da vida?',
      'O que significa para você experimentar uma paz que não depende das circunstâncias ao seu redor?',
    ],
    prayer: [
      'Senhor meu Deus, obrigado por me trazer até aqui. Prepara o meu coração para receber a Tua Palavra e renovar minhas forças em Ti.',
    ],
    practice: ['Reserve um momento de silêncio hoje para respirar fundo e entregar suas expectativas nas mãos de Deus.'],
    heartQuote: '“A paz não é a ausência de lutas, mas a presença constante de Deus em meio a elas.”',
    imageUrl: '/src/assets/images/splash_cross_left_sunrise_1797297064925.jpg',
  },
  {
    id: 'intro-2',
    type: 'intro',
    title: 'Como aproveitar este devocional',
    subtitle: 'Diretrizes para a sua jornada diária',
    message: [
      'Para que esta experiência frutifique plenamente em sua vida, recomendamos que você reserve de 10 a 15 minutos todos os dias, de preferência no mesmo horário e em um lugar tranquilo onde possa se concentrar.',
      'Tenha sempre por perto um caderno ou utilize as anotações do celular para registrar suas reflexões, respostas aos exercícios práticos e motivos de gratidão.',
      'Não tenha pressa ao ler. Leia a mensagem devagar, saboreie o versículo bíblico e permita que a oração e o exercício prático transformem o seu dia de dentro para fora.',
    ],
    reflection: ['Qual é o melhor momento do seu dia para dedicar exclusivamente à comunhão com Deus?'],
    prayer: ['Pai, ajuda-me a manter a constância e a abrir meu coração sem reservas para ouvir a Tua voz todos os dias.'],
    practice: ['Defina agora mesmo o horário fixo do seu dia em que fará o devocional.'],
    heartQuote: '“Buscar a Deus em primeiro lugar transforma toda a direção do nosso dia.”',
    imageUrl: '/src/assets/images/daily_bible_sunlight_vivid_1797296473329.jpg',
  },
  {
    id: 'intro-3',
    type: 'intro',
    title: 'Organização do devocional',
    subtitle: 'Estrutura da sua caminhada de 21 dias',
    message: [
      'Este devocional está dividido em três jornadas especiais, cuidadosamente estruturadas para conduzir você passo a passo rumo a uma vida de profunda paz em Deus:',
      '• Primeira Jornada (Dias 1 a 7): Fortalecendo os primeiros passos da fé, firmando alicerces na graça e aprendendo a soltar o controle.',
      '• Segunda Jornada (Dias 8 a 14): Aprendendo a confiar e descansar em Deus, vencendo a ansiedade e encontrando refúgio nos dias difíceis.',
      '• Terceira Jornada (Dias 15 a 21): Vivendo uma fé renovada e permanecendo na presença de Deus, frutificando com alegria e perseverança.',
      'Cada dia contém leitura bíblica, mensagem, reflexão, oração, exercício prático e uma frase especial para guardar no coração.',
    ],
    reflection: ['Qual destas três jornadas você sente que mais dialoga com o momento atual da sua vida?'],
    prayer: ['Senhor, guia cada passo meu por estas três jornadas, transformando minha mente e renovando meu espírito.'],
    practice: ['Explore o menu do aplicativo e conheça as seções de Início, Leitura, Orações, Minha Jornada e Favoritos.'],
    heartQuote: '“Um dia de cada vez, guiados pela graça do Senhor rumo à plenitude da paz.”',
    imageUrl: '/src/assets/images/devotional_sprout_soil_vivid_1797296472522.jpg',
  },
];

export const EBOOK_JOURNEY_1_ITEMS: EbookItem[] = [
  {
    id: 'day-1',
    type: 'day',
    journeyNumber: 1,
    dayNumber: 1,
    title: 'DIA 1 — Encontrando a paz na presença de Deus',
    subtitle: 'Primeira jornada · Fortalecendo os primeiros passos da fé',
    bibleRef: 'Filipenses 4:6-7 — Almeida Revista e Atualizada (ARA)',
    message: [
      'A ansiedade é um dos maiores ladrões da nossa paz interior. Ela nos projeta para um futuro incerto e nos faz carregar fardos que nunca fomos chamados a suportar sozinhos.',
      'O apóstolo Paulo nos convida a não andarmos ansiosos por coisa alguma, mas em tudo, pela oração e súplica, com ações de graças, apresentarmos nossos pedidos a Deus.',
      'Quando decidimos depositar nossas inquietações nas mãos do Pai, algo sobrenatural acontece: a paz de Deus, que excede todo o entendimento humano, guarda o nosso coração e a nossa mente em Cristo Jesus.',
    ],
    reflection: [
      'Quais são os pensamentos ansiosos que mais têm roubado a sua tranquilidade ultimamente?',
      'O que impede você de entregar totalmente esses fardos nas mãos do Senhor?',
    ],
    prayer: [
      'Senhor, eu oro para que o Teu Espírito acalme os meus sobressaltos. Onde houver ansiedade em meu coração, derrama a Tua paz que excede todo entendimento. Em nome de Jesus, amém.',
    ],
    practice: ['Escreva em um caderno ou nas anotações do celular a principal preocupação que você tem hoje e entregue-a formalmente a Deus em oração.'],
    heartQuote: '“Não andeis ansiosos de coisa alguma; em tudo, porém, sejam conhecidas diante de Deus as vossas petições.”',
    imageUrl: '/src/assets/images/prayer_morning_horizon_vivid_1797296474024.jpg',
  },
  {
    id: 'day-2',
    type: 'day',
    journeyNumber: 1,
    dayNumber: 2,
    title: 'DIA 2 — O silêncio que acalma a alma',
    subtitle: 'Primeira jornada · Fortalecendo os primeiros passos da fé',
    bibleRef: 'Salmos 62:1-2 — Almeida Revista e Atualizada (ARA)',
    message: [
      'Vivemos em um mundo barulhento. Notícias alarmantes, notificações constantes e cobranças diárias mantêm nossa mente em estado de alerta permanente.',
      'O salmista Davi nos lembra que somente em Deus a nossa alma acha descanso. É no silêncio da comunhão com Ele que recuperamos o fôlego e a serenidade.',
      'Silenciar não é ausência de som, mas a quietude de um coração que confia que Deus está no controle absoluto de todas as coisas.',
    ],
    reflection: [
      'Você tem conseguido encontrar momentos de silêncio diário para ouvir a voz de Deus?',
      'Como o barulho ao seu redor tem influenciado o seu estado emocional?',
    ],
    prayer: [
      'Pai querido, ensina-me a aquietar minha alma diante de Ti. Que eu saiba silenciar as vozes do mundo para escutar o sussurro do Teu amor. Amém.',
    ],
    practice: ['Desligue o celular por 10 minutos hoje e permaneça em silêncio na presença de Deus, meditando em Sua bondade.'],
    heartQuote: '“Somente em Deus a minha alma espera em silêncio; dela vem a minha salvação.”',
    imageUrl: '/src/assets/images/daily_bible_sunlight_vivid_1797296473329.jpg',
  },
  {
    id: 'day-3',
    type: 'day',
    journeyNumber: 1,
    dayNumber: 3,
    title: 'DIA 3 — Soltando o controle e abraçando a graça',
    subtitle: 'Primeira jornada · Fortalecendo os primeiros passos da fé',
    bibleRef: 'Provérbios 3:5-6 — Almeida Revista e Atualizada (ARA)',
    message: [
      'Querermos controlar cada detalhe do nosso destino é uma carga pesada demais. Quando as coisas saem do roteiro planejado, a frustração e o medo tentam nos paralisar.',
      'A Palavra de Deus nos exorta a confiar no Senhor de todo o nosso coração e a não nos apoiar na nossa própria prudência. Reconhecê-Lo em todos os nossos caminhos garante que Ele endireite as nossas veredas.',
      'Soltar o controle é um ato diário de rendição e fé na bondade do Pai.',
    ],
    reflection: [
      'Em qual área da sua vida você tem lutado mais para manter o controle?',
      'De que maneira a graça de Deus se manifesta quando aceitamos nossa limitação?',
    ],
    prayer: [
      'Senhor, eu abro mão do meu desejo de controlar tudo. Confio na Tua direção e na Tua sabedoria perfeita para a minha vida. Em nome de Jesus, amém.',
    ],
    practice: ['Identifique uma situação que você não pode mudar e entregue-a conscientemente a Deus em oração.'],
    heartQuote: '“Confia no Senhor de todo o teu coração e não te estribes no teu próprio entendimento.”',
    imageUrl: '/src/assets/images/devotional_sprout_soil_vivid_1797296472522.jpg',
  },
  {
    id: 'day-4',
    type: 'day',
    journeyNumber: 1,
    dayNumber: 4,
    title: 'DIA 4 — Renovando as forças nas águas tranquilas',
    subtitle: 'Primeira jornada · Fortalecendo os primeiros passos da fé',
    bibleRef: 'Salmos 23:1-3 — Almeida Revista e Atualizada (ARA)',
    message: [
      'O Senhor é o nosso pastor, e nada nos faltará. Ele nos conduz a repastos verdejantes e nos guia mansamente a águas tranquilas.',
      'Águas turbulentas trazem desespero, mas as águas tranquilas restauram a nossa alma cansada. Deus conhece o nosso desgaste físico e espiritual e nos oferece refrigério.',
      'Permita que o Bom Pastor recupere as suas energias hoje, guiando seus passos pelo caminho da paz.',
    ],
    reflection: [
      'Você tem se sentido espiritualmente esgotada ou refrigereda?',
      'Como você pode buscar o refrigério do Pastor em sua rotina?',
    ],
    prayer: [
      'Bom Pastor, restaura a minha alma. Conduz-me às águas tranquilas da Tua graça e renova minhas forças para cada novo dia. Amém.',
    ],
    practice: ['Leia o Salmo 23 completo em voz alta, pausando em cada versículo para agradecer ao Senhor pelo Seu cuidado.'],
    heartQuote: '“Deita-me em verdes pastos, guia-me mansa a águas tranquilas; refrigera a minha alma.”',
    imageUrl: '/src/assets/images/challenge_mountain_arms_vivid_1797296473966.jpg',
  },
  {
    id: 'day-5',
    type: 'day',
    journeyNumber: 1,
    dayNumber: 5,
    title: 'DIA 5 — Derramando o coração diante do Pai',
    subtitle: 'Primeira jornada · Fortalecendo os primeiros passos da fé',
    bibleRef: 'Salmos 62:8 — Almeida Revista e Atualizada (ARA)',
    message: [
      'Deus não exige que nos apresentemos diante Dele com máscaras de perfeição ou força fingida. Ele deseja sinceridade.',
      'O salmista nos convida: “Confiai nele, ó povo, em todo o tempo; derramai perante ele o vosso coração; Deus é o nosso refúgio”.',
      'Derramar o coração é abrir as comportas da alma, confessando medos, dores, alegrias e esperanças Àquele que nos acolhe com braços abertos.',
    ],
    reflection: [
      'Você tem conseguido ser transparente em suas orações ou tem guardado sentimentos para si?',
      'O que significa para você ter a Deus como refúgio seguro?',
    ],
    prayer: [
      'Pai celestial, derramo diante de Ti todas as minhas emoções e expectativas. Sê o meu refúgio e a minha fortaleza em todo o tempo. Amém.',
    ],
    practice: ['Escreva uma oração totalmente sincera no Diário, sem filtros, contando a Deus exatamente o que vai no seu coração.'],
    heartQuote: '“Confiai nele, ó povo, em todo o tempo; derramai perante ele o vosso coração; Deus é o nosso refúgio.”',
    imageUrl: '/src/assets/images/prayer_morning_horizon_vivid_1797296474024.jpg',
  },
  {
    id: 'day-6',
    type: 'day',
    journeyNumber: 1,
    dayNumber: 6,
    title: 'DIA 6 — Vestindo a armadura da paz',
    subtitle: 'Primeira jornada · Fortalecendo os primeiros passos da fé',
    bibleRef: 'Efésios 6:13-15 — Almeida Revista e Atualizada (ARA)',
    message: [
      'A vida cristã envolve batalhas espirituais diárias. O apóstolo Paulo nos orienta a vestir toda a armadura de Deus para resistirmos no dia mau.',
      'Um dos elementos cruciais dessa armadura é calçar os pés com a preparação do evangelho da paz.',
      'Ter os pés calçados com a paz significa caminhar firme na certeza de que estamos reconciliados com Deus, prontos para avançar sem tropeçar nas ciladas do desespero.',
    ],
    reflection: [
      'Em quais momentos você sente que sua firmeza espiritual é testada pelas circunstâncias?',
      'Como a Palavra do Evangelho tem sido o fundamento dos seus passos?',
    ],
    prayer: [
      'Senhor, calça os meus pés com o evangelho da paz. Que eu caminhe firme e inabalável nos Teus caminhos. Em nome de Jesus, amém.',
    ],
    practice: ['Medite em uma promessa de Deus e declare-a em voz alta ao iniciar o seu dia.'],
    heartQuote: '“E calçados os pés com a preparação do evangelho da paz.”',
    imageUrl: '/src/assets/images/daily_bible_sunlight_vivid_1797296473329.jpg',
  },
  {
    id: 'day-7',
    type: 'day',
    journeyNumber: 1,
    dayNumber: 7,
    title: 'DIA 7 — Descansando no amor que afasta o medo',
    subtitle: 'Primeira jornada · Fortalecendo os primeiros passos da fé',
    bibleRef: '1 João 4:18 — Almeida Revista e Atualizada (ARA)',
    message: [
      'O medo paralisa, encolhe a alma e nos afasta da liberdade que Cristo conquistou para nós. No entanto, a Palavra nos garante que o perfeito amor lança fora todo o medo.',
      'O amor de Deus por você não se baseia no seu desempenho, mas na Sua graça inesgotável.',
      'Quando compreendemos quão profundamente somos amadas pelo Pai, os temores perdem a força e a paz volta a habitar em nosso interior.',
    ],
    reflection: [
      'Qual medo tem tentado paralisar os seus passos recentemente?',
      'De que maneira o amor de Deus pode ser experimentado concretamente hoje?',
    ],
    prayer: [
      'Pai amado, derrama o Teu perfeito amor sobre mim e dissipa todo medo e insegurança. Descanso em Teus braços. Amém.',
    ],
    practice: ['Conclua a primeira jornada agradecendo a Deus por cada um dos 7 dias concluídos com dedicação.'],
    heartQuote: '“No amor não existe medo; antes, o perfeito amor lança fora o medo.”',
    imageUrl: '/src/assets/images/devotional_sprout_soil_vivid_1797296472522.jpg',
  },
];

export const EBOOK_JOURNEY_2_ITEMS: EbookItem[] = [
  {
    id: 'day-8',
    type: 'day',
    journeyNumber: 2,
    dayNumber: 8,
    title: 'DIA 8 — Confiança que vence a ansiedade',
    subtitle: 'Segunda jornada · Aprendendo a confiar e descansar em Deus',
    bibleRef: 'Mateus 6:25-27 — Almeida Revista e Atualizada (ARA)',
    message: [
      'Jesus nos convida a contemplar as aves do céu e os lírios do campo. Eles não se preocupam excessivamente com o amanhã, pois o Pai celestial cuida de cada um deles.',
      'Por que nos inquietamos tanto quanto ao alimento, à veste ou ao futuro? O valor que temos para Deus é infinitamente maior.',
      'Confiar é trocar a nossa ansiedade pela certeza de que o nosso Pai governa os mínimos detalhes da nossa história.',
    ],
    reflection: [
      'O que mais tem gerado preocupação material ou emocional em sua mente?',
      'Como você pode exercitar a confiança nas pequenas provisões diárias de Deus?',
    ],
    prayer: [
      'Senhor, ajuda-me a olhar para os céus e lembrar que Tu cuidas de mim com muito mais amor. Livra-me da ansiedade paralisante. Amém.',
    ],
    practice: ['Liste três bênçãos cotidianas e simples que você recebeu hoje e agradeça a Deus por elas.'],
    heartQuote: '“Por isso vos digo: não andeis ansiosos pela vossa vida... Olhai para as aves do céu.”',
    imageUrl: '/src/assets/images/challenge_mountain_arms_vivid_1797296473966.jpg',
  },
  {
    id: 'day-9',
    type: 'day',
    journeyNumber: 2,
    dayNumber: 9,
    title: 'DIA 9 — A fortaleza nos dias difíceis',
    subtitle: 'Segunda jornada · Aprendendo a confiar e descansar em Deus',
    bibleRef: 'Naum 1:7 — Almeida Revista e Atualizada (ARA)',
    message: [
      'Haverá dias em que o vento sopra forte e os desafios parecem intransponíveis. Nesses momentos, precisamos recordar onde está a nossa verdadeira segurança.',
      'O Senhor é bom, uma fortaleza no dia da angústia, e conhece os que confiam Nele.',
      'Saber que Deus nos conhece pelo nome e nos acolhe como fortaleza inabalável nos devolve a paz em meio à tormenta.',
    ],
    reflection: [
      'Como você tem buscado refúgio nos dias em que a angústia bate à porta?',
      'O que significa para você saber que Deus conhece cada detalhe da sua dor?',
    ],
    prayer: [
      'Meu Deus, sê a minha fortaleza e o meu refúgio seguro no dia da angústia. Em Ti confio inabalavelmente. Amém.',
    ],
    practice: ['Guarde no coração o versículo de hoje e repita-o sempre que sentir o peso do dia.'],
    heartQuote: '“O Senhor é bom, uma fortaleza no dia da angústia, e conhece os que nele confiam.”',
    imageUrl: '/src/assets/images/prayer_morning_horizon_vivid_1797296474024.jpg',
  },
  {
    id: 'day-10',
    type: 'day',
    journeyNumber: 2,
    dayNumber: 10,
    title: 'DIA 10 — Renovando a esperança a cada manhã',
    subtitle: 'Segunda jornada · Aprendendo a confiar e descansar em Deus',
    bibleRef: 'Lamentações 3:22-23 — Almeida Revista e Atualizada (ARA)',
    message: [
      'As misericórdias do Senhor são a razão de não sermos consumidos, porque as Suas compassões não têm fim; renovam-se cada manhã.',
      'Não importa quão difícil tenha sido o dia de ontem ou quantas falhas tenhamos cometido; o sol nasce trazendo a promessa de uma nova graça.',
      'A cada amanhecer, Deus nos estende a mão para recomeçarmos com esperança renovada.',
    ],
    reflection: [
      'De que maneira a certeza das misericórdias renovadas impacta o seu despertar?',
      'Qual peso do passado você precisa deixar ir para viver a graça de hoje?',
    ],
    prayer: [
      'Pai, obrigado porque a Tua misericórdia se renova hoje para mim. Concede-me um coração esperançoso e grato. Amém.',
    ],
    practice: ['Ao acordar amanhã, declare em voz alta: “As misericórdias do Senhor se renovam sobre a minha vida hoje”.'],
    heartQuote: '“As misericórdias do Senhor são a causa de não sermos consumidos, porque as suas misericórdias não têm fim.”',
    imageUrl: '/src/assets/images/daily_bible_sunlight_vivid_1797296473329.jpg',
  },
  {
    id: 'day-11',
    type: 'day',
    journeyNumber: 2,
    dayNumber: 11,
    title: 'DIA 11 — Entregando o fardo pesado',
    subtitle: 'Segunda jornada · Aprendendo a confiar e descansar em Deus',
    bibleRef: 'Mateus 11:28-30 — Almeida Revista e Atualizada (ARA)',
    message: [
      '“Vinde a mim, todos os que estais cansados e oprimidos, e eu vos aliviarei.” Este é um dos convites mais doces e acolhedores de Jesus.',
      'Muitas vezes caminhamos curvados sob o peso de culpas, obrigações excessivas e exigências próprias. Jesus nos chama a trocar o nosso jugo pesados pelo Seu jugo suave.',
      'Descansar em Cristo é aprender a confiar que Ele realiza em nós o que não conseguimos sozinhos.',
    ],
    reflection: [
      'Qual fardo pesado você tem carregado por esforço próprio?',
      'Como é a sensação de aceitar o convite de Jesus para descansar Nele?',
    ],
    prayer: [
      'Senhor Jesus, venho a Ti com meu cansaço e minhas opressões. Recebo o Teu alívio e o Teu descanso manso e humilde. Amém.',
    ],
    practice: ['Faça uma pausa agora, feche os olhos e entregue visualmente seu fardo pesado nas mãos de Jesus.'],
    heartQuote: '“Vinde a mim, todos os que estais cansados e oprimidos, e eu vos aliviarei.”',
    imageUrl: '/src/assets/images/devotional_sprout_soil_vivid_1797296472522.jpg',
  },
  {
    id: 'day-12',
    type: 'day',
    journeyNumber: 2,
    dayNumber: 12,
    title: 'DIA 12 — A segurança de ser guiado pelo Bom Pastor',
    subtitle: 'Segunda jornada · Aprendendo a confiar e descansar em Deus',
    bibleRef: 'Salmos 23:4 — Almeida Revista e Atualizada (ARA)',
    message: [
      '“Ainda que eu ande pelo vale da sombra da morte, não temerei mal algum, porque tu estás comigo; a tua vara e o teu cajado me consolam.”',
      'O vale escuro faz parte da jornada humana, mas a presença do Pastor transforma a ameaça em segurança.',
      'Sua vara defende e seu cajado conduz; não há o que temer quando sabemos quem caminha ao nosso lado.',
    ],
    reflection: [
      'Você tem atravessado algum "vale escuro" em sua vida neste momento?',
      'Como a presença consoladora de Deus tem se manifestado nos momentos difíceis?',
    ],
    prayer: [
      'Meu Deus e Pastor, obrigado porque nunca estou sozinha, nem mesmo nos vales mais sombrios. Tua presença me acalma. Amém.',
    ],
    practice: ['Escreva um bilhete para si mesma lembrando que o Senhor está com você em qualquer circunstância.'],
    heartQuote: '“Ainda que eu ande pelo vale da sombra da morte, não temerei mal algum, porque tu estás comigo.”',
    imageUrl: '/src/assets/images/challenge_mountain_arms_vivid_1797296473966.jpg',
  },
  {
    id: 'day-13',
    type: 'day',
    journeyNumber: 2,
    dayNumber: 13,
    title: 'DIA 13 — Paz em meio à tempestade',
    subtitle: 'Segunda jornada · Aprendendo a confiar e descansar em Deus',
    bibleRef: 'Marcos 4:39 — Almeida Revista e Atualizada (ARA)',
    message: [
      'Quando os discípulos enfrentaram uma tempestade furiosa no mar, Jesus dormia na popa do barco. Tomados pelo pavor, acordaram-Mestres.',
      'Com uma só palavra — “Acalma-te, emudece!” —, o vento cessou e fez-se grande bonança.',
      'A mesma voz que acalmou o mar da Galileia tem o poder de ordenar paz sobre as tempestades que agitam o seu coração.',
    ],
    reflection: [
      'Qual tempestade emocional ou circunstancial parece ameaçar o seu barco hoje?',
      'Onde está depositada a sua fé quando os ventos sopram forte?',
    ],
    prayer: [
      'Senhor Jesus, levanta-Te em meu coração e acalma toda tempestade de medo e incerteza. Concede-me a Tua bonança. Amém.',
    ],
    practice: ['Concentre-se na respiração por 2 minutos, imaginando Jesus dizendo "Acalma-te" para as suas inquietações.'],
    heartQuote: '“E ele, despertando, repreendeu o vento, e disse ao mar: Acalma-te, enudece! E o vento se acalmou, e houve grande bonança.”',
    imageUrl: '/src/assets/images/prayer_morning_horizon_vivid_1797296474024.jpg',
  },
  {
    id: 'day-14',
    type: 'day',
    journeyNumber: 2,
    dayNumber: 14,
    title: 'DIA 14 — Cultivando um coração agradecido',
    subtitle: 'Segunda jornada · Aprendendo a confiar e descansar em Deus',
    bibleRef: 'Filipenses 4:4-6 — Almeida Revista e Atualizada (ARA)',
    message: [
      'A gratidão é antídoto poderoso contra a ansiedade e o descontentamento. Quando agradecemos a Deus pelo que Ele é e pelo que tem feito, nossa perspectiva se transforma.',
      'O apóstolo Paulo nos exorta a regozijar-nos sempre no Senhor e a apresentar nossos pedidos com ações de graças.',
      'Um coração agradecido reconhece a bondade divina mesmo nas estações mais simples da vida.',
    ],
    reflection: [
      'De que maneira a prática da gratidão muda o seu ânimo diário?',
      'Quais motivos de louvor você pode enumerar agora mesmo?',
    ],
    prayer: [
      'Pai amado, obrigado por Tua bondade sem fim. Transforma meu coração em um manancial constante de gratidão e louvor. Amém.',
    ],
    practice: ['Conclua a segunda jornada escrevendo 5 motivos específicos de agradecimento em um caderno ou nas anotações do celular.'],
    heartQuote: '“Alegrai-vos sempre no Senhor... Não andeis ansiosos de coisa alguma; em tudo, porém, sejam conhecidas as vossas petições.”',
    imageUrl: '/src/assets/images/daily_bible_sunlight_vivid_1797296473329.jpg',
  },
];

export const EBOOK_JOURNEY_3_ITEMS: EbookItem[] = [
  {
    id: 'day-15',
    type: 'day',
    journeyNumber: 3,
    dayNumber: 15,
    title: 'DIA 15 — Caminhando na luz da verdade',
    subtitle: 'Terceira jornada · Vivendo uma fé renovada e permanecendo na presença de Deus',
    bibleRef: 'Salmos 119:105 — Almeida Revista e Atualizada (ARA)',
    message: [
      '“Lâmpada para os meus pés é a tua palavra e luz para o meu caminho.”',
      'Quando o futuro é incerto e não sabemos qual direção tomar, a Palavra de Deus atua como luz segura que ilumina o passo seguinte.',
      'Não precisamos enxergar a estrada inteira; basta confiar na luz suficiente para o dia de hoje.',
    ],
    reflection: [
      'Como a leitura bíblica tem iluminado as suas decisões diárias?',
      'Qual passagem da Escritura tem sido o seu consolo constante?',
    ],
    prayer: [
      'Senhor, que a Tua Palavra seja sempre lâmpada viva para os meus pés. Guia meus passos na Tua verdade. Amém.',
    ],
    practice: ['Leia um capítulo dos Salmos ou Provérbios hoje com atenção plena.'],
    heartQuote: '“Lâmpada para os meus pés é a tua palavra e luz para o meu caminho.”',
    imageUrl: '/src/assets/images/devotional_sprout_soil_vivid_1797296472522.jpg',
  },
  {
    id: 'day-16',
    type: 'day',
    journeyNumber: 3,
    dayNumber: 16,
    title: 'DIA 16 — O poder da oração perseverante',
    subtitle: 'Terceira jornada · Vivendo uma fé renovada e permanecendo na presença de Deus',
    bibleRef: 'Colossenses 4:2 — Almeida Revista e Atualizada (ARA)',
    message: [
      'Perseverar na oração é manter a comunhão aberta com o Pai, vigiando em ação de graças.',
      'A oração não é um monólogo mecânico, mas um diálogo íntimo com Aquele que nos ama.',
      'Quando perseveramos em dobrar os joelhos, nossa fé se fortalece e a paz inunda nosso ser.',
    ],
    reflection: [
      'Como tem sido a sua constância na vida de oração?',
      'De que maneira a oração tem transformado a sua perspectiva diante dos problemas?',
    ],
    prayer: [
      'Pai, ensina-me a perseverar na oração com alegria e confiança, sabendo que Tu ouves cada clamor meu. Amém.',
    ],
    practice: ['Dedique 10 minutos intercedendo por uma pessoa querida que precisa de paz e consolo.'],
    heartQuote: '“Perseverai na oração, vigiando nela com ações de graças.”',
    imageUrl: '/src/assets/images/challenge_mountain_arms_vivid_1797296473966.jpg',
  },
  {
    id: 'day-17',
    type: 'day',
    journeyNumber: 3,
    dayNumber: 17,
    title: 'DIA 17 — Alegria que fortalece o espírito',
    subtitle: 'Terceira jornada · Vivendo uma fé renovada e permanecendo na presença de Deus',
    bibleRef: 'Neemias 8:10 — Almeida Revista e Atualizada (ARA)',
    message: [
      '“A alegria do Senhor é a vossa força.” Esta verdade proclamada no tempo de Neemias continua ecoando com poder em nossos dias.',
      'A alegria que Deus nos dá não depende das circunstâncias favoráveis, mas da certeza de que pertencemos a Ele.',
      'Essa alegria profunda revigora o ânimo e afasta o abatimento da alma.',
    ],
    reflection: [
      'Onde você tem buscado sua alegria cotidiana?',
      'Como a alegria em Deus pode renovar as suas forças hoje?',
    ],
    prayer: [
      'Senhor, enche o meu coração com a Tua alegria contagiante. Que ela seja a minha força em todo tempo. Amém.',
    ],
    practice: ['Sorria e compartilhe uma palavra de incentivo e carinho com alguém hoje.'],
    heartQuote: '“A alegria do Senhor é a vossa força.”',
    imageUrl: '/src/assets/images/prayer_morning_horizon_vivid_1797296474024.jpg',
  },
  {
    id: 'day-18',
    type: 'day',
    journeyNumber: 3,
    dayNumber: 18,
    title: 'DIA 18 — Perdão que liberta a alma',
    subtitle: 'Terceira jornada · Vivendo uma fé renovada e permanecendo na presença de Deus',
    bibleRef: 'Colossenses 3:13 — Almeida Revista e Atualizada (ARA)',
    message: [
      'Guardar ressentimentos e mágoas é como tomar um veneno esperando que o outro sofra. O perdão, por outro lado, é um ato de libertação.',
      'Assim como o Senhor nos perdoou generosamente em Cristo, somos chamadas a perdoar uns aos outros.',
      'Perdoar traz leveza ao coração e restaura a paz interior.',
    ],
    reflection: [
      'Existe alguma mágoa antiga que você precisa entregar a Deus para ser liberta?',
      'Como a prática do perdão reflete a graça que recebemos?',
    ],
    prayer: [
      'Pai, dá-me a graça de perdoar assim como fui perdoada. Liberta meu coração de todo ressentimento. Amém.',
    ],
    practice: ['Ore por alguém que a tenha ferido, pedindo que Deus abençoe a vida dessa pessoa.'],
    heartQuote: '“Suportai-vos uns aos outros e perdoai-vos mutuamente... assim como o Senhor vos perdoou, so-o vós também.”',
    imageUrl: '/src/assets/images/daily_bible_sunlight_vivid_1797296473329.jpg',
  },
  {
    id: 'day-19',
    type: 'day',
    journeyNumber: 3,
    dayNumber: 19,
    title: 'DIA 19 — Luz e sal na rotina diária',
    subtitle: 'Terceira jornada · Vivendo uma fé renovada e permanecendo na presença de Deus',
    bibleRef: 'Mateus 5:14-16 — Almeida Revista e Atualizada (ARA)',
    message: [
      'Jesus nos chamou de sal da terra e luz do mundo. Nossa missão não é nos isolarmos, mas refletirmos o Seu amor onde quer que estejamos.',
      'Através de gestos simples de bondade, paciência e integridade, tornamos visível a presença de Deus no cotidiano.',
      'Que a sua vida seja um farol de esperança para quem vive na escuridão.',
    ],
    reflection: [
      'De que maneira você pode ser luz e bênção no seu ambiente de trabalho ou em sua casa hoje?',
      'Como suas atitudes refletem a paz de Cristo?',
    ],
    prayer: [
      'Senhor, usa a minha vida como instrumento da Tua luz e do Teu amor neste mundo. Amém.',
    ],
    practice: ['Realize uma boa ação anônima ou ofereça ajuda prática a alguém hoje.'],
    heartQuote: '“Vós sois a luz do mundo... Brilhe a vossa luz diante dos homens, para que vejam as vossas boas obras.”',
    imageUrl: '/src/assets/images/devotional_sprout_soil_vivid_1797296472522.jpg',
  },
  {
    id: 'day-20',
    type: 'day',
    journeyNumber: 3,
    dayNumber: 20,
    title: 'DIA 20 — Perseverança com os olhos em Cristo',
    subtitle: 'Terceira jornada · Vivendo uma fé renovada e permanecendo na presença de Deus',
    bibleRef: 'Hebreus 12:1-2 — Almeida Revista e Atualizada (ARA)',
    message: [
      'A corrida da fé exige perseverança e despojamento de tudo o que nos peso e nos embaraça.',
      'Olhando firmemente para Jesus, o autor e consumador da nossa fé, corremos com paciência a carreira que nos está proposta.',
      'Ele suportou a cruz com alegria posta diante de Si; Nele encontramos ânimo para nunca desistir.',
    ],
    reflection: [
      'Qual peso desnecessário você tem carregado em sua caminhada espiritual?',
      'Como olhar para Jesus renova a sua disposição de continuar?',
    ],
    prayer: [
      'Jesus, autor e consumador da minha fé, firma meus olhos em Ti para que eu corra sem desfalecer. Amém.',
    ],
    practice: ['Relembre uma vitória que Deus lhe deu no passado para renovar sua coragem hoje.'],
    heartQuote: '“Olhando firmemente para o Autor e Consumador da fé, Jesus.”',
    imageUrl: '/src/assets/images/challenge_mountain_arms_vivid_1797296473966.jpg',
  },
  {
    id: 'day-21',
    type: 'day',
    journeyNumber: 3,
    dayNumber: 21,
    title: 'DIA 21 — Vivendo em paz todos os dias',
    subtitle: 'Terceira jornada · Vivendo uma fé renovada e permanecendo na presença de Deus',
    bibleRef: 'Números 6:24-26 — Almeida Revista e Atualizada (ARA)',
    message: [
      'Chegamos ao vigésimo primeiro dia desta abençoada jornada. Que a bênção sacerdotal de Números repouse ricamente sobre a sua vida:',
      '“O Senhor te abençoe e te guarde; o Senhor faça resplandecer o seu rosto sobre ti e te dê graça; o Senhor levante sobre ti o seu rosto e te dê a paz.”',
      'Que a paz de Deus continue guardando seus passos, sua casa e seu coração em todos os dias da sua caminhada.',
    ],
    reflection: [
      'Como sua vida espiritual se transformou ao longo destes 21 dias?',
      'De que maneira você continuará cultivando o hábito diário da comunhão e da paz com Deus?',
    ],
    prayer: [
      'Senhor Deus, obrigado por cada dia desta jornada. Que a Tua paz inesgotável reine soberana em meu coração hoje e para todo sempre. Em nome de Jesus, amém.',
    ],
    practice: ['Celebre a conclusão dos 21 dias escrevendo um testemunho de gratidão em um caderno ou nas anotações do celular.'],
    heartQuote: '“O Senhor te abençoe e te guarde... e o Senhor te dê a paz.”',
    imageUrl: '/src/assets/images/prayer_morning_horizon_vivid_1797296474024.jpg',
  },
];

export const EBOOK_OUTRO_ITEMS: EbookItem[] = [
  {
    id: 'outro-1',
    type: 'outro',
    title: 'Encerramento',
    subtitle: 'Por Mariza Mendanha',
    message: [
      'Chegar ao final deste devocional não significa o fim da sua caminhada com Deus, mas sim o fortalecimento de um hábito precioso que acompanhará você por toda a vida.',
      'Lembre-se sempre de que a paz com Deus é um tesouro diário cultivado na oração, na leitura da Sua Palavra e na entrega sincera de cada preocupação.',
      'Que o Senhor continue abençoando abundantemente a sua vida, sua família e seus passos. Continue firme na fé e desfrutando da doce presença do Pai!',
      'Com carinho e orações,',
      'Mariza Mendanha',
    ],
    reflection: [
      'Qual compromisso espiritual você assume consigo mesma a partir de hoje?',
      'Como você pode compartilhar a paz que recebeu com outras pessoas ao seu redor?',
    ],
    prayer: [
      'Pai celestial, sela em meu coração tudo o que aprendi e vivi nestes dias. Que minha vida reflita o Teu amor e a Tua paz. Amém.',
    ],
    practice: ['Compartilhe este devocional ou uma palavra de esperança com alguém que esteja precisando de paz.'],
    heartQuote: '“A paz de Deus, que excede todo o entendimento, habite ricamente em vossos corações.”',
    imageUrl: '/src/assets/images/splash_cross_left_sunrise_1797297064925.jpg',
  },
];

export const ALL_EBOOK_ITEMS: EbookItem[] = [
  ...EBOOK_INTRO_ITEMS,
  ...EBOOK_JOURNEY_1_ITEMS,
  ...EBOOK_JOURNEY_2_ITEMS,
  ...EBOOK_JOURNEY_3_ITEMS,
  ...EBOOK_OUTRO_ITEMS,
];
