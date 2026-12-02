import { useEffect, useState } from 'react';

/** Waktu sekarang yang diperbarui berkala (default tiap 15 detik). */
export function useNow(intervalMs = 15000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}
