import { useCallback, useEffect, useState } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    __deferredPWAInstallPrompt?: BeforeInstallPromptEvent | null;
    __pwaInstalled?: boolean;
  }
}

type Listener = () => void;

let globalDeferredPrompt: BeforeInstallPromptEvent | null = null;
let globalIsInstalled = false;
let globalWaitingAutoInstall = false;
const listeners = new Set<Listener>();

function notifyListeners() {
  listeners.forEach((fn) => fn());
}

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: window-controls-overlay)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true ||
    window.__pwaInstalled === true
  );
}

async function triggerDeferredPrompt(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  if (!globalDeferredPrompt) return 'unavailable';
  const promptEvent = globalDeferredPrompt;
  try {
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    globalDeferredPrompt = null;
    window.__deferredPWAInstallPrompt = null;
    globalWaitingAutoInstall = false;
    if (outcome === 'accepted') {
      globalIsInstalled = true;
      window.__pwaInstalled = true;
      notifyListeners();
      return 'accepted';
    }
    notifyListeners();
    return 'dismissed';
  } catch {
    globalDeferredPrompt = null;
    window.__deferredPWAInstallPrompt = null;
    globalWaitingAutoInstall = false;
    notifyListeners();
    return 'unavailable';
  }
}

if (typeof window !== 'undefined') {
  globalIsInstalled = detectStandalone();
  if (window.__deferredPWAInstallPrompt && !globalDeferredPrompt) {
    globalDeferredPrompt = window.__deferredPWAInstallPrompt;
  }

  const displayMedia = window.matchMedia('(display-mode: standalone)');
  if (typeof displayMedia.addEventListener === 'function') {
    displayMedia.addEventListener('change', (ev) => {
      if (ev.matches) {
        globalIsInstalled = true;
        globalDeferredPrompt = null;
        globalWaitingAutoInstall = false;
        notifyListeners();
      }
    });
  }

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    const promptEvent = e as BeforeInstallPromptEvent;
    globalDeferredPrompt = promptEvent;
    window.__deferredPWAInstallPrompt = promptEvent;
    notifyListeners();

    if (globalWaitingAutoInstall) {
      globalWaitingAutoInstall = false;
      void triggerDeferredPrompt();
    }
  });

  window.addEventListener('appinstalled', () => {
    globalIsInstalled = true;
    window.__pwaInstalled = true;
    globalDeferredPrompt = null;
    window.__deferredPWAInstallPrompt = null;
    globalWaitingAutoInstall = false;
    notifyListeners();
  });
}

export function usePWAInstall() {
  const [, setTick] = useState(0);
  const [isIOS, setIsIOS] = useState(false);
  const [isInIframe, setIsInIframe] = useState(false);

  useEffect(() => {
    if (window.__deferredPWAInstallPrompt && !globalDeferredPrompt) {
      globalDeferredPrompt = window.__deferredPWAInstallPrompt;
      setTick((t) => t + 1);
    }
    if (detectStandalone() && !globalIsInstalled) {
      globalIsInstalled = true;
      setTick((t) => t + 1);
    }

    const ua = window.navigator.userAgent.toLowerCase();
    const isIPadDesktopUA =
      window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1;
    setIsIOS(/iphone|ipad|ipod/.test(ua) || isIPadDesktopUA);

    try {
      setIsInIframe(window.self !== window.top);
    } catch {
      setIsInIframe(true);
    }

    const onUpdate = () => setTick((t) => t + 1);
    listeners.add(onUpdate);
    return () => {
      listeners.delete(onUpdate);
    };
  }, []);

  const install = useCallback(async () => {
    return triggerDeferredPrompt();
  }, []);

  const requestAutoInstallWhenReady = useCallback(() => {
    if (globalDeferredPrompt) {
      return triggerDeferredPrompt();
    }
    globalWaitingAutoInstall = true;
    notifyListeners();
    return Promise.resolve<'unavailable'>('unavailable');
  }, []);

  const cancelAutoInstall = useCallback(() => {
    globalWaitingAutoInstall = false;
    notifyListeners();
  }, []);

  return {
    isInstallable: !!globalDeferredPrompt,
    isInstalled: globalIsInstalled,
    isIOS,
    isInIframe,
    waitingForPrompt: globalWaitingAutoInstall,
    install,
    requestAutoInstallWhenReady,
    cancelAutoInstall,
  };
}
