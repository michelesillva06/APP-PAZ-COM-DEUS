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
};
