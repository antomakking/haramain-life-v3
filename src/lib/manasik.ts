import type { ThawafFloorItem, SaiModeItem, TahallulModeItem } from '../translations';
import { addMinutesToTime } from './time';

export type ThawafFloor = ThawafFloorItem['id'];
export type SaiMode = SaiModeItem['id'];
export type TahallulMode = TahallulModeItem['id'];

/** Jarak Sa'i 7 putaran (Shafa ⇆ Marwah) dalam km. */
export const SAI_DISTANCE_KM = 3.15;
/** Perkiraan jarak transisi Mataf → Shafa dalam km. */
const TRANSITION_DISTANCE_KM = 0.3;

export interface ManasikInput {
  densityPercent: number;
  startHour: number;
  startMinute: number;
  thawafFloor: ThawafFloorItem;
  saiMode: SaiMode;
  tahallul: TahallulModeItem;
}

export interface ManasikResult {
  thawafDuration: number;
  prayerAndZamzamDuration: number;
  transitionDuration: number;
  saiDuration: number;
  tahallulDuration: number;
  totalMinutes: number;
  totalDistanceKm: number;
  caloriesBurned: number;
  times: {
    start: string;
    afterThawaf: string;
    afterPrayerZamzam: string;
    startSai: string;
    afterSai: string;
    finish: string;
  };
}

/** Durasi Thawaf 7 putaran (menit), berdasarkan lantai & kepadatan. */
function thawafMinutes(floor: ThawafFloor, density: number): number {
  const d = density / 100;
  switch (floor) {
    case 'ground':
      return Math.round(28 + d * 45);
    case 'mezzanine':
      return Math.round(50 + d * 32);
    case 'roof':
      return Math.round(70 + d * 38);
    default: // scooter
      return Math.round(22 + d * 7);
  }
}

/** Durasi Sa'i 7 putaran (menit), berdasarkan moda & kepadatan. */
function saiMinutes(mode: SaiMode, density: number): number {
  const d = density / 100;
  switch (mode) {
    case 'walk_normal':
      return Math.round(48 + d * 28);
    case 'walk_elderly':
      return Math.round(70 + d * 30);
    case 'scooter':
      return Math.round(26 + d * 8);
    default: // wheelchair
      return Math.round(40 + d * 16);
  }
}

/** Hitung estimasi waktu, jarak, kalori, dan jam tiap etape manasik umroh. */
export function calculateManasik(input: ManasikInput): ManasikResult {
  const { densityPercent, startHour, startMinute, thawafFloor, saiMode, tahallul } = input;
  const d = densityPercent / 100;

  // 1. Thawaf
  const thawafDuration = thawafMinutes(thawafFloor.id, densityPercent);
  // 2. Shalat sunnah Thawaf & minum Zamzam
  const prayerAndZamzamDuration = Math.round(10 + d * 12);
  // 3. Transisi dari Mataf ke Bukit Shafa
  const transitionDuration = Math.round(8 + d * 8);
  // 4. Sa'i
  const saiDuration = saiMinutes(saiMode, densityPercent);
  // 5. Tahallul (antre lebih lama di barbershop saat sangat padat)
  let tahallulDuration = tahallul.minutes;
  if (tahallul.id === 'barber_outside' && densityPercent > 75) {
    tahallulDuration += Math.round(d * 15);
  }

  const totalMinutes =
    thawafDuration + prayerAndZamzamDuration + transitionDuration + saiDuration + tahallulDuration;

  const totalDistanceKm = Number(
    (thawafFloor.distanceKm + SAI_DISTANCE_KM + TRANSITION_DISTANCE_KM).toFixed(2),
  );
  const caloriesBurned = Math.round(totalDistanceKm * 65 * 0.95);

  const at = (mins: number) => addMinutesToTime(startHour, startMinute, mins);
  const afterThawaf = thawafDuration;
  const afterPrayer = afterThawaf + prayerAndZamzamDuration;
  const startSai = afterPrayer + transitionDuration;
  const afterSai = startSai + saiDuration;

  return {
    thawafDuration,
    prayerAndZamzamDuration,
    transitionDuration,
    saiDuration,
    tahallulDuration,
    totalMinutes,
    totalDistanceKm,
    caloriesBurned,
    times: {
      start: at(0),
      afterThawaf: at(afterThawaf),
      afterPrayerZamzam: at(afterPrayer),
      startSai: at(startSai),
      afterSai: at(afterSai),
      finish: at(totalMinutes),
    },
  };
}

export interface ComfortStatus {
  level: string;
  color: string;
  bgColor: string;
  dotColor: string;
  icon: string;
  note: string;
}

/** Tingkat kenyamanan berdasarkan persentase kepadatan. */
export function getComfortStatus(
  densityPercent: number,
  t: {
    comfort_level_1: string; comfort_note_1: string;
    comfort_level_2: string; comfort_note_2: string;
    comfort_level_3: string; comfort_note_3: string;
    comfort_level_4: string; comfort_note_4: string;
  },
): ComfortStatus {
  if (densityPercent < 50) {
    return {
      level: t.comfort_level_1,
      color: 'text-emerald-700 dark:text-emerald-300',
      bgColor: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800',
      dotColor: 'bg-emerald-500',
      icon: '🌿',
      note: t.comfort_note_1,
    };
  }
  if (densityPercent < 75) {
    return {
      level: t.comfort_level_2,
      color: 'text-amber-700 dark:text-amber-300',
      bgColor: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800',
      dotColor: 'bg-amber-500',
      icon: '🌙',
      note: t.comfort_note_2,
    };
  }
  if (densityPercent < 88) {
    return {
      level: t.comfort_level_3,
      color: 'text-orange-700 dark:text-orange-300',
      bgColor: 'bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-800',
      dotColor: 'bg-orange-500',
      icon: '⚠️',
      note: t.comfort_note_3,
    };
  }
  return {
    level: t.comfort_level_4,
    color: 'text-red-700 dark:text-red-300',
    bgColor: 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800',
    dotColor: 'bg-red-500',
    icon: '⛔',
    note: t.comfort_note_4,
  };
}
