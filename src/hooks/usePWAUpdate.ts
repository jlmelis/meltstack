import { useCallback, useEffect, useRef, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';

export function usePWAUpdate() {
  const [needRefresh, setNeedRefresh] = useState(false);
  const updateSWRef = useRef<((reloadPage?: boolean) => Promise<void>) | null>(null);

  useEffect(() => {
    let intervalId: number | undefined;
    let initialTimer: number | undefined;
    let visibilityHandler: (() => void) | undefined;

    const updateSW = registerSW({
      immediate: true,
      onNeedRefresh() {
        setNeedRefresh(true);
      },
      onRegisteredSW(_swUrl, registration) {
        if (!registration) return;

        const checkUpdate = () => {
          if (navigator.onLine) {
            registration.update().catch(() => {
              // Ignore transient offline update check failures
            });
          }
        };

        // Check shortly after standalone launch
        initialTimer = window.setTimeout(checkUpdate, 3000);

        // Check whenever the installed PWA returns to the foreground
        visibilityHandler = () => {
          if (document.visibilityState === 'visible') {
            checkUpdate();
          }
        };
        document.addEventListener('visibilitychange', visibilityHandler);

        // Periodic background check every 30 minutes
        intervalId = window.setInterval(checkUpdate, 30 * 60 * 1000);
      },
    });

    updateSWRef.current = updateSW;

    return () => {
      if (initialTimer) window.clearTimeout(initialTimer);
      if (intervalId) window.clearInterval(intervalId);
      if (visibilityHandler) {
        document.removeEventListener('visibilitychange', visibilityHandler);
      }
    };
  }, []);

  const applyUpdate = useCallback(async () => {
    if (updateSWRef.current) {
      await updateSWRef.current(true);
    } else {
      window.location.reload();
    }
  }, []);

  const dismissUpdate = useCallback(() => {
    setNeedRefresh(false);
  }, []);

  return {
    needRefresh,
    applyUpdate,
    dismissUpdate,
  };
}
