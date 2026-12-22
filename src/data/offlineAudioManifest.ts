export interface RecordedAudioAsset {
  audioId: string;
  fileName: string;
  publicUrl: string;
  bytes: number;
  durationSeconds: number;
}

/**
 * Mapa gerado automaticamente a partir dos arquivos MP3 reais presentes em public/audio/.
 * Itens ausentes deste mapa usam a rota /api/tts como reserva quando houver conexão.
 */
export const RECORDED_AUDIO_ASSETS: Record<string, RecordedAudioAsset> = {
  'dia-01': { audioId: 'dia-01', fileName: 'dia-01.mp3', publicUrl: '/audio/dia-01.mp3', bytes: 747840, durationSeconds: 93.48 },
  'oracao-dia-01': { audioId: 'oracao-dia-01', fileName: 'oracao-dia-01.mp3', publicUrl: '/audio/oracao-dia-01.mp3', bytes: 166656, durationSeconds: 20.83 },
  'situacao-dividas': { audioId: 'situacao-dividas', fileName: 'situacao-dividas.mp3', publicUrl: '/audio/situacao-dividas.mp3', bytes: 393984, durationSeconds: 49.25 },
  'situacao-contas-apertadas': { audioId: 'situacao-contas-apertadas', fileName: 'situacao-contas-apertadas.mp3', publicUrl: '/audio/situacao-contas-apertadas.mp3', bytes: 374976, durationSeconds: 46.87 },
  'situacao-crise-financeira': { audioId: 'situacao-crise-financeira', fileName: 'situacao-crise-financeira.mp3', publicUrl: '/audio/situacao-crise-financeira.mp3', bytes: 398400, durationSeconds: 49.8 },
  'situacao-medo-do-futuro': { audioId: 'situacao-medo-do-futuro', fileName: 'situacao-medo-do-futuro.mp3', publicUrl: '/audio/situacao-medo-do-futuro.mp3', bytes: 346560, durationSeconds: 43.32 },
  'situacao-conflitos-em-casa': { audioId: 'situacao-conflitos-em-casa', fileName: 'situacao-conflitos-em-casa.mp3', publicUrl: '/audio/situacao-conflitos-em-casa.mp3', bytes: 387840, durationSeconds: 48.48 },
  'dia-02': { audioId: 'dia-02', fileName: 'dia-02.mp3', publicUrl: '/audio/dia-02.mp3', bytes: 600768, durationSeconds: 75.1 },
  'oracao-dia-02': { audioId: 'oracao-dia-02', fileName: 'oracao-dia-02.mp3', publicUrl: '/audio/oracao-dia-02.mp3', bytes: 144384, durationSeconds: 18.05 },
  'dia-03': { audioId: 'dia-03', fileName: 'dia-03.mp3', publicUrl: '/audio/dia-03.mp3', bytes: 624768, durationSeconds: 78.1 },
  'oracao-dia-03': { audioId: 'oracao-dia-03', fileName: 'oracao-dia-03.mp3', publicUrl: '/audio/oracao-dia-03.mp3', bytes: 150336, durationSeconds: 18.79 },
  'dia-04': { audioId: 'dia-04', fileName: 'dia-04.mp3', publicUrl: '/audio/dia-04.mp3', bytes: 597504, durationSeconds: 74.69 },
  'oracao-dia-04': { audioId: 'oracao-dia-04', fileName: 'oracao-dia-04.mp3', publicUrl: '/audio/oracao-dia-04.mp3', bytes: 127488, durationSeconds: 15.94 },
  'dia-05': { audioId: 'dia-05', fileName: 'dia-05.mp3', publicUrl: '/audio/dia-05.mp3', bytes: 617472, durationSeconds: 77.18 },
  'oracao-dia-05': { audioId: 'oracao-dia-05', fileName: 'oracao-dia-05.mp3', publicUrl: '/audio/oracao-dia-05.mp3', bytes: 146880, durationSeconds: 18.36 },
  'dia-06': { audioId: 'dia-06', fileName: 'dia-06.mp3', publicUrl: '/audio/dia-06.mp3', bytes: 555264, durationSeconds: 69.41 },
  'oracao-dia-06': { audioId: 'oracao-dia-06', fileName: 'oracao-dia-06.mp3', publicUrl: '/audio/oracao-dia-06.mp3', bytes: 124416, durationSeconds: 15.55 },
  'dia-07': { audioId: 'dia-07', fileName: 'dia-07.mp3', publicUrl: '/audio/dia-07.mp3', bytes: 578688, durationSeconds: 72.34 },
  'oracao-dia-07': { audioId: 'oracao-dia-07', fileName: 'oracao-dia-07.mp3', publicUrl: '/audio/oracao-dia-07.mp3', bytes: 132864, durationSeconds: 16.61 },
  'dia-08': { audioId: 'dia-08', fileName: 'dia-08.mp3', publicUrl: '/audio/dia-08.mp3', bytes: 626304, durationSeconds: 78.29 },
  'oracao-dia-08': { audioId: 'oracao-dia-08', fileName: 'oracao-dia-08.mp3', publicUrl: '/audio/oracao-dia-08.mp3', bytes: 135936, durationSeconds: 16.99 },
  'dia-09': { audioId: 'dia-09', fileName: 'dia-09.mp3', publicUrl: '/audio/dia-09.mp3', bytes: 557952, durationSeconds: 69.74 },
  'oracao-dia-09': { audioId: 'oracao-dia-09', fileName: 'oracao-dia-09.mp3', publicUrl: '/audio/oracao-dia-09.mp3', bytes: 129408, durationSeconds: 16.18 },
  'dia-10': { audioId: 'dia-10', fileName: 'dia-10.mp3', publicUrl: '/audio/dia-10.mp3', bytes: 597312, durationSeconds: 74.66 },
  'oracao-dia-10': { audioId: 'oracao-dia-10', fileName: 'oracao-dia-10.mp3', publicUrl: '/audio/oracao-dia-10.mp3', bytes: 123072, durationSeconds: 15.38 },
  'dia-11': { audioId: 'dia-11', fileName: 'dia-11.mp3', publicUrl: '/audio/dia-11.mp3', bytes: 581952, durationSeconds: 72.74 },
  'oracao-dia-11': { audioId: 'oracao-dia-11', fileName: 'oracao-dia-11.mp3', publicUrl: '/audio/oracao-dia-11.mp3', bytes: 123840, durationSeconds: 15.48 },
  'dia-12': { audioId: 'dia-12', fileName: 'dia-12.mp3', publicUrl: '/audio/dia-12.mp3', bytes: 517056, durationSeconds: 64.63 },
  'oracao-dia-12': { audioId: 'oracao-dia-12', fileName: 'oracao-dia-12.mp3', publicUrl: '/audio/oracao-dia-12.mp3', bytes: 126720, durationSeconds: 15.84 },
  'dia-13': { audioId: 'dia-13', fileName: 'dia-13.mp3', publicUrl: '/audio/dia-13.mp3', bytes: 597888, durationSeconds: 74.74 },
  'oracao-dia-13': { audioId: 'oracao-dia-13', fileName: 'oracao-dia-13.mp3', publicUrl: '/audio/oracao-dia-13.mp3', bytes: 119424, durationSeconds: 14.93 },
  'dia-14': { audioId: 'dia-14', fileName: 'dia-14.mp3', publicUrl: '/audio/dia-14.mp3', bytes: 582144, durationSeconds: 72.77 },
  'oracao-dia-14': { audioId: 'oracao-dia-14', fileName: 'oracao-dia-14.mp3', publicUrl: '/audio/oracao-dia-14.mp3', bytes: 137472, durationSeconds: 17.18 },
  'dia-15': { audioId: 'dia-15', fileName: 'dia-15.mp3', publicUrl: '/audio/dia-15.mp3', bytes: 442176, durationSeconds: 55.27 },
  'oracao-dia-15': { audioId: 'oracao-dia-15', fileName: 'oracao-dia-15.mp3', publicUrl: '/audio/oracao-dia-15.mp3', bytes: 108864, durationSeconds: 13.61 },
  'dia-16': { audioId: 'dia-16', fileName: 'dia-16.mp3', publicUrl: '/audio/dia-16.mp3', bytes: 455616, durationSeconds: 56.95 },
  'oracao-dia-16': { audioId: 'oracao-dia-16', fileName: 'oracao-dia-16.mp3', publicUrl: '/audio/oracao-dia-16.mp3', bytes: 120192, durationSeconds: 15.02 },
  'dia-17': { audioId: 'dia-17', fileName: 'dia-17.mp3', publicUrl: '/audio/dia-17.mp3', bytes: 452352, durationSeconds: 56.54 },
  'oracao-dia-17': { audioId: 'oracao-dia-17', fileName: 'oracao-dia-17.mp3', publicUrl: '/audio/oracao-dia-17.mp3', bytes: 117312, durationSeconds: 14.66 },
  'dia-18': { audioId: 'dia-18', fileName: 'dia-18.mp3', publicUrl: '/audio/dia-18.mp3', bytes: 539904, durationSeconds: 67.49 },
  'oracao-dia-18': { audioId: 'oracao-dia-18', fileName: 'oracao-dia-18.mp3', publicUrl: '/audio/oracao-dia-18.mp3', bytes: 120000, durationSeconds: 15.0 },
  'dia-19': { audioId: 'dia-19', fileName: 'dia-19.mp3', publicUrl: '/audio/dia-19.mp3', bytes: 540096, durationSeconds: 67.51 },
  'oracao-dia-19': { audioId: 'oracao-dia-19', fileName: 'oracao-dia-19.mp3', publicUrl: '/audio/oracao-dia-19.mp3', bytes: 99264, durationSeconds: 12.41 },
  'dia-20': { audioId: 'dia-20', fileName: 'dia-20.mp3', publicUrl: '/audio/dia-20.mp3', bytes: 497664, durationSeconds: 62.21 },
  'oracao-dia-20': { audioId: 'oracao-dia-20', fileName: 'oracao-dia-20.mp3', publicUrl: '/audio/oracao-dia-20.mp3', bytes: 126912, durationSeconds: 15.86 },
  'dia-21': { audioId: 'dia-21', fileName: 'dia-21.mp3', publicUrl: '/audio/dia-21.mp3', bytes: 584832, durationSeconds: 73.1 },
  'oracao-dia-21': { audioId: 'oracao-dia-21', fileName: 'oracao-dia-21.mp3', publicUrl: '/audio/oracao-dia-21.mp3', bytes: 161472, durationSeconds: 20.18 },
  'situacao-perda-da-paz': { audioId: 'situacao-perda-da-paz', fileName: 'situacao-perda-da-paz.mp3', publicUrl: '/audio/situacao-perda-da-paz.mp3', bytes: 391104, durationSeconds: 48.89 },
  'situacao-cansaco-e-desanimo': { audioId: 'situacao-cansaco-e-desanimo', fileName: 'situacao-cansaco-e-desanimo.mp3', publicUrl: '/audio/situacao-cansaco-e-desanimo.mp3', bytes: 374400, durationSeconds: 46.8 },
  'situacao-gratidao': { audioId: 'situacao-gratidao', fileName: 'situacao-gratidao.mp3', publicUrl: '/audio/situacao-gratidao.mp3', bytes: 374592, durationSeconds: 46.82 },
};
