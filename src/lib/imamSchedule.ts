import { useEffect, useState } from 'react';
import type { LiveImamSchedule, LiveKhutbah } from '../data/imamSchedule';
import { isFridayAst, type City } from './prayer';

const LIVE_KEY = 'hl:imam-schedule';

/** Jadwal imam & khatib terbaru dari /api/imam-schedule (disimpan sementara di perangkat). */
export function useLiveImams(): LiveImamSchedule | null {
  const [data, setData] = useState<LiveImamSchedule | null>(() => {
    try {
      const raw = localStorage.getItem(LIVE_KEY);
      return raw ? (JSON.parse(raw) as LiveImamSchedule) : null;
    } catch {
      return null;
    }
  });
  useEffect(() => {
    let alive = true;
    fetch('/api/imam-schedule')
      .then((r) => (r.ok ? r.json() : null))
      .then((j: LiveImamSchedule | null) => {
        if (!alive || !j || !(j.makkah || j.madinah)) return;
        setData(j);
        try {
          localStorage.setItem(LIVE_KEY, JSON.stringify(j));
        } catch {
          /* abaikan */
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return data;
}

/** Pengumuman khatib terbit 1-3 hari sebelum Jumat; pengumuman pekan lalu selalu lebih tua dari 5 hari. */
const MAX_AGE_MS = 5 * 24 * 3600_000;

/** Khatib untuk hari Jumat ini, atau null bila bukan Jumat / pengumuman pekan ini belum ada. */
export function khutbahToday(schedule: LiveImamSchedule | null, city: City, now: Date): LiveKhutbah | null {
  const k = schedule?.friday?.[city];
  if (!k?.date || !isFridayAst(now)) return null;
  const age = now.getTime() - new Date(k.date).getTime();
  return age >= 0 && age < MAX_AGE_MS ? k : null;
}
