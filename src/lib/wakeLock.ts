import { useCallback, useEffect, useState } from 'react';

const PREF = 'haramain_layar_menyala';

function readPref() {
  try {
    return localStorage.getItem(PREF) !== '0';
  } catch {
    return true;
  }
}

export type WakeStatus = 'unsupported' | 'off' | 'on' | 'blocked';

/**
 * Menjaga layar tetap menyala selama `active` dan pengguna tidak mematikannya.
 * Sistem melepas kunci ini tiap kali aplikasi tidak terlihat, jadi diminta lagi saat kembali.
 * Bila ditolak (hemat baterai, atau Safari yang butuh sentuhan), dicoba lagi pada ketukan berikutnya.
 */
export function useWakeLock(active: boolean): { status: WakeStatus; enabled: boolean; setEnabled: (v: boolean) => void } {
  const supported = 'wakeLock' in navigator;
  const [enabled, setPref] = useState(readPref);
  const [held, setHeld] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const want = supported && active && enabled;

  useEffect(() => {
    if (!want) return;
    let alive = true;
    let pending = false;
    let lock: WakeLockSentinel | null = null;
    const acquire = async () => {
      if (!alive || pending || (lock && !lock.released) || document.visibilityState !== 'visible') return;
      pending = true;
      try {
        const l = await navigator.wakeLock.request('screen');
        if (!alive) {
          l.release().catch(() => undefined);
          return;
        }
        lock = l;
        setHeld(true);
        setBlocked(false);
        l.addEventListener('release', () => {
          if (alive) setHeld(false);
        });
      } catch {
        // Ditolak karena aplikasi keburu disembunyikan bukan masalah: diminta lagi saat kembali
        if (alive && document.visibilityState === 'visible') setBlocked(true);
      } finally {
        pending = false;
      }
    };
    acquire();
    document.addEventListener('visibilitychange', acquire);
    document.addEventListener('click', acquire);
    return () => {
      alive = false;
      document.removeEventListener('visibilitychange', acquire);
      document.removeEventListener('click', acquire);
      lock?.release().catch(() => undefined);
      setHeld(false);
      setBlocked(false);
    };
  }, [want]);

  const setEnabled = useCallback((v: boolean) => {
    setPref(v);
    try {
      localStorage.setItem(PREF, v ? '1' : '0');
    } catch {
      /* penyimpanan tidak tersedia */
    }
  }, []);

  return { status: !supported ? 'unsupported' : held ? 'on' : blocked && enabled ? 'blocked' : 'off', enabled, setEnabled };
}
