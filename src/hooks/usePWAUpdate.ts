import { useCallback, useEffect, useRef, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';

export function usePWAUpdate() {
  const [needRefresh, setNeedRefresh] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const updateSWRef = useRef<((reloadPage?: boolean) => Promise<void>) | null>(null);
  const registrationRef = useRef<ServiceWorkerRegistration | undefined>(undefined);

  useEffect(() => {
    const updateSW = registerSW({
      immediate: true,
      onNeedRefresh() {
        setNeedRefresh(true);
      },
      onRegisteredSW(_swUrl, registration) {
        registrationRef.current = registration;
      },
    });

    updateSWRef.current = updateSW;

    const checkForUpdates = () => {
      if (navigator.onLine && registrationRef.current) {
        registrationRef.current.update().catch(() => {
          // Ignore transient network errors when checking for SW updates
        });
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkForUpdates();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', checkForUpdates);
    const intervalId = window.setInterval(checkForUpdates, 30 * 60 * 1000);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', checkForUpdates);
      window.clearInterval(intervalId);
    };
  }, []);

  const applyUpdate = useCallback(async () => {
    setIsUpdating(true);
    try {
      if (updateSWRef.current) {
        await updateSWRef.current(true);
      }
    } finally {
      // Fallback reload if controllerchange does not fire immediately
      window.setTimeout(() => {
        window.location.reload();
      }, 400);
    }
  }, []);

  const dismissUpdate = useCallback(() => {
    setNeedRefresh(false);
  }, []);

  return {
    needRefresh,
    isUpdating,
    applyUpdate,
    dismissUpdate,
  };
}
