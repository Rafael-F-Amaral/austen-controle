import { useEffect, useRef } from 'react';
import {
  getLastActivity,
  updateLastActivity,
  IDLE_TIMEOUT_MS,
  LAST_ACTIVITY_KEY,
} from '../lib/auth';

const ACTIVITY_EVENTS = [
  'mousemove',
  'mousedown',
  'mouseup',
  'keydown',
  'keyup',
  'click',
  'scroll',
  'touchstart',
  'touchend',
  'touchmove',
  'pointerdown',
  'pointermove',
  'wheel',
  'focus',
] as const;

interface UseIdleTimeoutOptions {
  enabled: boolean;
  onTimeout: (message: string) => void;
  onRemoteLogout: () => void;
}

/**
 * Monitora ociosidade real por 1 hora (IDLE_TIMEOUT_MS) e sincroniza logout entre abas.
 * Remove todos os event listeners (incluindo visibilitychange) no cleanup.
 */
export function useIdleTimeout({ enabled, onTimeout, onRemoteLogout }: UseIdleTimeoutOptions): void {
  const onTimeoutRef = useRef(onTimeout);
  const onRemoteLogoutRef = useRef(onRemoteLogout);

  useEffect(() => {
    onTimeoutRef.current = onTimeout;
  }, [onTimeout]);

  useEffect(() => {
    onRemoteLogoutRef.current = onRemoteLogout;
  }, [onRemoteLogout]);

  useEffect(() => {
    if (!enabled) return;

    let lastRecordedActivity = Date.now();

    const handleUserActivity = () => {
      const now = Date.now();
      if (now - lastRecordedActivity > 2000) {
        lastRecordedActivity = now;
        updateLastActivity();
      }
    };

    const checkInactivityInterval = setInterval(() => {
      const lastActive = getLastActivity();
      const elapsed = Date.now() - lastActive;

      if (elapsed >= IDLE_TIMEOUT_MS) {
        onTimeoutRef.current('Sessão encerrada automaticamente por inatividade (1 hora sem interação).');
      }
    }, 10000);

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === LAST_ACTIVITY_KEY && e.newValue) {
        lastRecordedActivity = Number(e.newValue);
      }
      if (e.key === 'austen_supervisor_session' && !e.newValue) {
        onRemoteLogoutRef.current();
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        const lastActive = getLastActivity();
        const elapsed = Date.now() - lastActive;
        if (elapsed >= IDLE_TIMEOUT_MS) {
          onTimeoutRef.current('Sessão encerrada automaticamente por inatividade (1 hora sem interação).');
        } else {
          handleUserActivity();
        }
      }
    };

    ACTIVITY_EVENTS.forEach((event) => {
      window.addEventListener(event, handleUserActivity, { capture: true, passive: true });
      document.addEventListener(event, handleUserActivity, { capture: true, passive: true });
    });

    window.addEventListener('storage', handleStorageChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(checkInactivityInterval);
      ACTIVITY_EVENTS.forEach((event) => {
        window.removeEventListener(event, handleUserActivity, true);
        document.removeEventListener(event, handleUserActivity, true);
      });
      window.removeEventListener('storage', handleStorageChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [enabled]);
}
