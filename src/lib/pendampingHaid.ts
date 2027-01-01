import { useCallback, useEffect, useState } from 'react';

/**
 * Pilihan "Saya sedang haid" di Pendamping Umrah. Ini data kesehatan: hanya disimpan di
 * perangkat, TIDAK ikut dikirim ke akun (progressSync) maupun analitik.
 */
const KEY = 'haramain_pendamping_haid';
const EVT = 'haramain-pendamping-haid';

function load() {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

export function setHaid(on: boolean) {
  try {
    if (on) localStorage.setItem(KEY, '1');
    else localStorage.removeItem(KEY);
  } catch {
    /* penyimpanan tidak tersedia */
  }
  window.dispatchEvent(new Event(EVT));
}

export function useHaid(): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(load);
  useEffect(() => {
    const sync = () => setOn(load());
    window.addEventListener(EVT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  return [on, useCallback(setHaid, [])];
}
