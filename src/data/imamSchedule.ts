/**
 * Parser jadwal imam mingguan dari kanal Telegram @haramainsharif
 * (teks "Masjid Al-Haram – Weekly Imams Schedule" / "Masjid An-Nabawi – …"),
 * yang menyalin gambar jadwal resmi @moathemam setiap pekan.
 */
import type { City } from '../lib/prayer';

export type ImamPrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface LiveImamEntry {
  prayerKey: ImamPrayerKey;
  name: string;
  backupName?: string;
}

export interface LiveImamWeek {
  post: number;
  period: { id: string; en: string };
  entries: LiveImamEntry[];
}

export type LiveImamSchedule = Partial<Record<City, LiveImamWeek>>;

const PRAYERS: Record<string, ImamPrayerKey> = {
  fajr: 'fajr',
  dhuhr: 'dhuhr',
  zuhr: 'dhuhr',
  asr: 'asr',
  maghrib: 'maghrib',
  isha: 'isha',
};

/** Nama bulan Hijriah (ejaan kanal) → [Indonesia, Inggris]. */
const MONTHS: [RegExp, string, string][] = [
  [/^muharram/i, 'Muharram', 'Muharram'],
  [/^safar/i, 'Safar', 'Safar'],
  [/^rabi.*(awwal|ula|first|i\b)/i, 'Rabiul Awal', "Rabi' Al-Awwal"],
  [/^rabi/i, 'Rabiul Akhir', "Rabi' Al-Akhir"],
  [/^jumad.*(ula|awwal|first)/i, 'Jumadil Awal', 'Jumada Al-Ula'],
  [/^jumad/i, 'Jumadil Akhir', 'Jumada Al-Akhirah'],
  [/^rajab/i, 'Rajab', 'Rajab'],
  [/^sha.?ban/i, "Sya'ban", "Sha'ban"],
  [/^rama/i, 'Ramadhan', 'Ramadan'],
  [/^shaw/i, 'Syawal', 'Shawwal'],
  [/^dh?u.?l.?qa/i, "Dzulqa'dah", "Dhu Al-Qa'dah"],
  [/^dh?u.?l.?hi/i, 'Dzulhijjah', 'Dhu Al-Hijjah'],
];

function month(raw: string): [string, string] {
  const s = raw.trim();
  for (const [re, id, en] of MONTHS) if (re.test(s)) return [id, en];
  return [s, s];
}

function decodeEntities(s: string): string {
  return s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}

/** Ubah HTML teks pesan menjadi baris teks polos. */
export function htmlToLines(html: string): string[] {
  const text = decodeEntities(html.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ''));
  return text
    .split('\n')
    .map((l) => l.replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

const cleanName = (s: string) => s.replace(/^(Sheikh|Shaikh|Shaykh)\b/i, 'Syekh').replace(/\s+/g, ' ').trim();

/** Parse satu pesan jadwal. Mengembalikan null bila bukan jadwal imam mingguan. */
export function parseImamPost(lines: string[], post: number): { city: City; week: LiveImamWeek } | null {
  const head = lines.find((l) => /weekly\s+imams?\s+schedule/i.test(l));
  if (!head) return null;
  const city: City | null = /haram/i.test(head) ? 'makkah' : /nabaw/i.test(head) ? 'madinah' : null;
  if (!city) return null;

  const periodLine = lines.find((l) => /^from\b/i.test(l)) ?? '';
  const pm = periodLine.match(/from\s+\w+\s+(\d{1,2})\s+(.+?)\s+to\s+\w+\s+(\d{1,2})\s+(.+?)\s+(\d{4})/i);
  let period = { id: periodLine, en: periodLine };
  if (pm) {
    const [, d1, m1raw, d2, m2raw, y] = pm;
    const m1 = month(m1raw);
    const m2 = month(m2raw);
    const same = m1[1] === m2[1];
    period = {
      id: `Ahad, ${d1}${same ? '' : ` ${m1[0]}`} – Sabtu, ${d2} ${m2[0]} ${y} H`,
      en: `Sun, ${d1}${same ? '' : ` ${m1[1]}`} – Sat, ${d2} ${m2[1]} ${y} AH`,
    };
  }

  const entries: LiveImamEntry[] = [];
  let cur: LiveImamEntry | null = null;
  for (const l of lines) {
    const key = PRAYERS[l.toLowerCase().replace(/[^a-z]/g, '')];
    if (key) {
      cur = { prayerKey: key, name: '' };
      entries.push(cur);
      continue;
    }
    if (!cur) continue;
    const backup = l.match(/^backup\s+imam\s*:\s*(.+)$/i);
    if (backup) cur.backupName = cleanName(backup[1]);
    else if (!cur.name) cur.name = cleanName(l);
  }
  const valid = entries.filter((e) => e.name);
  if (valid.length < 3) return null;
  return { city, week: { post, period, entries: valid } };
}

/** Parse halaman pratinjau t.me/s/<kanal>: ambil jadwal terbaru per kota. */
export function parseTelegramPage(html: string, into: LiveImamSchedule = {}): LiveImamSchedule {
  const parts = html.split(/(?=<div class="tgme_widget_message_wrap)/);
  for (const part of parts) {
    const post = Number(part.match(/data-post="[^"/]+\/(\d+)"/)?.[1] ?? 0);
    const body = part.match(/<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/)?.[1];
    if (!post || !body) continue;
    const parsed = parseImamPost(htmlToLines(body), post);
    if (!parsed) continue;
    const prev = into[parsed.city];
    if (!prev || prev.post < post) into[parsed.city] = parsed.week;
  }
  return into;
}
