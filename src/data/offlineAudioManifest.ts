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
};
