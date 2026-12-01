import { Language, reactTranslations } from '../translations';

/** Waktu sekarang dalam zona Arab Saudi (AST, Asia/Riyadh). */
export function getSaudiNowDate(): Date {
  const now = new Date();
  const astString = now.toLocaleString('en-US', { timeZone: 'Asia/Riyadh' });
  return new Date(astString);
}

/** Format durasi menit menjadi "X jam Y menit" sesuai bahasa. */
export function formatMinutes(totalMins: number, lang: Language): string {
  const t = reactTranslations[lang];
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hours === 0) return `${mins} ${t.time_min_unit}`;
  if (mins === 0) return `${hours} ${t.time_hour_unit}`;
  return `${hours} ${t.time_hour_unit} ${mins} ${t.time_min_unit}`;
}

/** Tambah menit ke jam mulai, hasil "HH:MM AST" (berputar setelah 24 jam). */
export function addMinutesToTime(startHour: number, startMinute: number, addedMinutes: number): string {
  const total = startHour * 60 + startMinute + addedMinutes;
  const wrapped = total % (24 * 60);
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} AST`;
}

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}
