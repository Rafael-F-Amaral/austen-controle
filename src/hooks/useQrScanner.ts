import { useState, useEffect, useRef, useCallback } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

interface UseQrScannerOptions {
  onScan: (decodedText: string) => void;
}

export function useQrScanner({ onScan }: UseQrScannerOptions) {
  const [readerId] = useState(() => `prod-scanner-${Math.random().toString(36).substring(2, 8)}`);
  const [permissaoNegada, setPermissaoNegada] = useState(false);

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const onScanRef = useRef(onScan);

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  const playBeep = useCallback(() => {
    try {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(1100, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } catch {
      // AudioContext bloqueado pelo navegador antes do primeiro clique
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const startCamera = async () => {
      try {
        if (!scannerRef.current) {
          scannerRef.current = new Html5Qrcode(readerId);
        }
        await scannerRef.current.start(
          { facingMode: 'environment' },
          { fps: 10, aspectRatio: 1.333334 },
          (decodedText) => {
            onScanRef.current(decodedText);
          },
          () => {}
        );
        if (isMounted) {
          setPermissaoNegada(false);
        }
      } catch (err: unknown) {
        const errName = err instanceof Error ? err.name : '';
        if (errName === 'NotAllowedError') {
          if (isMounted) setPermissaoNegada(true);
          return;
        }
        try {
          if (scannerRef.current) {
            await scannerRef.current.start(
              {},
              { fps: 10, aspectRatio: 1.333334 },
              (decodedText) => {
                onScanRef.current(decodedText);
              },
              () => {}
            );
          }
        } catch (fallbackErr: unknown) {
          if (isMounted) {
            const fbName = fallbackErr instanceof Error ? fallbackErr.name : '';
            if (fbName === 'NotAllowedError') setPermissaoNegada(true);
          }
        }
      }
    };

    void startCamera();

    return () => {
      isMounted = false;
      if (scannerRef.current && scannerRef.current.getState() === 2) {
        scannerRef.current.stop().catch(() => {});
      }
      scannerRef.current = null;
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, [readerId]);

  const pauseCamera = useCallback(() => {
    if (scannerRef.current && scannerRef.current.getState() === 2) {
      scannerRef.current.pause(true);
    }
  }, []);

  const resumeCamera = useCallback(() => {
    if (scannerRef.current && scannerRef.current.getState() === 3) {
      scannerRef.current.resume();
    }
  }, []);

  return {
    readerId,
    permissaoNegada,
    playBeep,
    pauseCamera,
    resumeCamera,
  };
}
