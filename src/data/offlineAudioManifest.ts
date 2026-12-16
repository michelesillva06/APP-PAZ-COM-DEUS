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
export const RECORDED_AUDIO_ASSETS: Record<string, RecordedAudioAsset> = {};
