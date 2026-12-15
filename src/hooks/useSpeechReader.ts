import { useEffect, useRef, useState } from 'react';

export type SpeechRate = 0.75 | 1 | 1.25 | 1.5;

interface UseSpeechReaderOptions {
  onEnded?: () => void;
}

export function useSpeechReader(options?: UseSpeechReaderOptions) {
  const [isSupported, setIsSupported] = useState(false);
  const [status, setStatus] = useState<'idle' | 'loading' | 'playing' | 'paused'>('idle');
  const [rate, setRate] = useState<SpeechRate>(1);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setIsSupported(false);
      return;
    }
    setIsSupported(true);

    const loadVoices = () => {
      try {
        const allVoices = window.speechSynthesis.getVoices();
        setVoices(allVoices);
      } catch {
        // ignore
      }
    };

    loadVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    return () => {
      try {
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
      } catch {
        // ignore
      }
    };
  }, []);

  const getBestVoice = (): SpeechSynthesisVoice | null => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    try {
      const allVoices = window.speechSynthesis.getVoices();
      const ptVoices = allVoices.filter(
        (v) => v.lang === 'pt-BR' || v.lang.toLowerCase().startsWith('pt')
      );
      if (ptVoices.length > 0) {
        return (
          ptVoices.find(
            (v) =>
              v.name.toLowerCase().includes('natural') ||
              v.name.toLowerCase().includes('google') ||
              v.name.toLowerCase().includes('lucia') ||
              v.name.toLowerCase().includes('maria') ||
              v.name.toLowerCase().includes('enhanced') ||
              v.name.toLowerCase().includes('siri') ||
              v.name.toLowerCase().includes('felipe')
          ) || ptVoices.find((v) => v.lang === 'pt-BR') || ptVoices[0]
        );
      }
      return allVoices[0] || null;
    } catch {
      return null;
    }
  };

  const stop = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
    setStatus('idle');
    utteranceRef.current = null;
  };

  const pause = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
        window.speechSynthesis.pause();
        setStatus('paused');
      }
    } catch {
      // ignore
    }
  };

  const resume = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        setStatus('playing');
      }
    } catch {
      // ignore
    }
  };

  const playText = (textToRead: string) => {
    if (!isSupported) {
      setErrorMsg('A leitura em voz alta não está disponível neste aparelho.');
      return;
    }

    const cleanText = textToRead.trim();
    if (!cleanText) return;

    stop();
    setErrorMsg(null);
    setStatus('loading');

    try {
      window.setTimeout(() => {
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.rate = rate;
        utterance.pitch = 0.96; // Warm, natural human tone
        utterance.lang = 'pt-BR';

        const voice = getBestVoice();
        if (voice) {
          utterance.voice = voice;
        }

        utterance.onstart = () => {
          setStatus('playing');
        };

        utterance.onresume = () => {
          setStatus('playing');
        };

        utterance.onpause = () => {
          setStatus('paused');
        };

        utterance.onend = () => {
          setStatus('idle');
          utteranceRef.current = null;
          options?.onEnded?.();
        };

        utterance.onerror = (e) => {
          const errName = (e as SpeechSynthesisErrorEvent)?.error;
          if (errName === 'canceled' || errName === 'interrupted') {
            return;
          }
          console.warn('Speech synthesis warning:', e);
          setStatus('idle');
          utteranceRef.current = null;
        };

        utteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
      }, 50);
    } catch (err: unknown) {
      setStatus('idle');
      setErrorMsg(
        err instanceof Error ? err.message : 'A leitura em voz alta não está disponível neste aparelho.'
      );
    }
  };

  const changeRate = (newRate: SpeechRate) => {
    setRate(newRate);
    if (status === 'playing' && utteranceRef.current) {
      const currentText = utteranceRef.current.text;
      stop();
      if (currentText) {
        window.setTimeout(() => {
          playText(currentText);
        }, 120);
      }
    }
  };

  return {
    isSupported,
    status,
    rate,
    voices,
    errorMsg,
    playText,
    pause,
    resume,
    stop,
    changeRate,
  };
}
