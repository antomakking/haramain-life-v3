/**
 * Data hasil migrasi dari portal Haramain Life v2 (index.html lama).
 * Diperbarui dengan mengganti berkas JSON di folder ./portal.
 */
import type { City } from '../lib/prayer';
import streamsJson from './portal/streams.json';
import imamsJson from './portal/imams.json';
import muadzinsJson from './portal/muadzins.json';
import fridayJson from './portal/friday-khatib.json';
import mapJson from './portal/map.json';

export interface Bi {
  id: string;
  en: string;
}

export interface StreamInfo {
  /** ID kanal YouTube resmi; dipakai agar selalu memutar siaran yang sedang tayang. */
  channelId: string;
  /** ID video siaran yang diketahui aktif; dicoba lebih dulu, lalu jatuh ke kanal. */
  videoIds: string[];
  /** Siaran HLS langsung (m3u8); bila ada, diputar lebih dulu sebelum YouTube. */
  hlsUrls?: string[];
  embedUrl: string;
  externalUrl: string;
  shortSubtitle: Bi;
}

export interface ImamEntry {
  prayerKey: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
  name: string;
  arabic: string;
  backupName?: string;
  role: Bi;
  bio: Bi;
  tag: Bi;
}

export interface MuadzinEntry {
  prayerKey: 'fajr1' | 'fajr2' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
  time: string;
  name: string;
  arabic: string;
  maqam: string;
  adhanType: Bi;
  iqamah: string;
}

export interface MuadzinDay {
  key: string;
  dayName: Bi;
  dateFull: string;
  schedule: MuadzinEntry[];
}

export interface FridayKhatib {
  hijriDate: Bi;
  khateebName: string;
  khateebArabic: string;
  role: Bi;
  backupName: string;
}

export interface MapPoi {
  id: string;
  category: 'gate' | 'sacred' | 'health' | 'hotel' | 'food' | 'museum';
  coords: [number, number];
  gateNo?: string;
  name: Bi;
  arabic?: string;
  badge?: Bi;
  desc: Bi;
  distance?: string;
  phone?: string;
}

export interface MosqueMap {
  name: Bi;
  center: [number, number];
  defaultZoom: number;
  pois: MapPoi[];
}

export const STREAMS = streamsJson as unknown as Record<City, StreamInfo>;
export const IMAM_PERIOD = imamsJson.period as Bi;
export const IMAMS = imamsJson.byMosque as unknown as Record<City, ImamEntry[]>;
export const MUADZINS = muadzinsJson as unknown as Record<City, Record<string, MuadzinDay>>;
export const FRIDAY_KHATIB = fridayJson as unknown as Record<City, FridayKhatib>;
export const MOSQUE_MAP = mapJson as unknown as Record<City, MosqueMap>;

/** Kunci hari pada jadwal muadzin, indeks 0 = Ahad. */
export const DAY_KEYS = ['ahad', 'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu'];
