/**
 * Jadwal muadzin mingguan Masjidil Haram yang dibaca otomatis dari gambar resmi
 * kanal Telegram @moathemam ("جدول المؤذنين الأسبوعي بالمسجد الحرام …").
 */
import { htmlToLines } from './imamSchedule.js';

export type MuadzinSlotKey = 'fajr1' | 'fajr2' | 'dhuhr' | 'jumuah' | 'asr' | 'maghrib' | 'isha';
export const MUADZIN_DAY_KEYS = ['ahad', 'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu'] as const;
export type MuadzinDayKey = (typeof MUADZIN_DAY_KEYS)[number];

export interface LiveMuadzinSlot {
  key: MuadzinSlotKey;
  name: string;
  arabic: string;
}

export interface LiveMuadzinDay {
  day: MuadzinDayKey;
  hijri?: string;
  slots: LiveMuadzinSlot[];
}

export interface LiveMuadzinWeek {
  post: number;
  /** Tanggal Masehi (YYYY-MM-DD, waktu Makkah) hari Ahad awal pekan jadwal. */
  start: string;
  caption: string;
  days: LiveMuadzinDay[];
}

export interface MuadzinPost {
  post: number;
  caption: string;
  photo: string;
  /** ISO waktu posting. */
  date: string;
}

/** Ambil pos "جدول المؤذنين الأسبوعي بالمسجد الحرام" beserta URL gambarnya, terbaru dulu. */
export function parseMuadzinPosts(html: string): MuadzinPost[] {
  const out: MuadzinPost[] = [];
  for (const part of html.split(/(?=<div class="tgme_widget_message_wrap)/)) {
    const post = Number(part.match(/data-post="[^"/]+\/(\d+)"/)?.[1] ?? 0);
    const body = part.match(/<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/)?.[1];
    const photo = part.match(/tgme_widget_message_photo_wrap[^>]*background-image:url\('([^']+)'\)/)?.[1];
    const date = part.match(/<time[^>]*datetime="([^"]+)"/)?.[1];
    if (!post || !body || !photo || !date) continue;
    const caption = htmlToLines(body).join(' ').replace(/[‎‏⁦-⁩]/g, '');
    if (!/جدول المؤذنين/.test(caption) || !/الحرام/.test(caption)) continue;
    out.push({ post, caption, photo, date });
  }
  return out.sort((a, b) => b.post - a.post);
}

/** Ahad pertama setelah tanggal posting (waktu Makkah, UTC+3). */
export function weekStartAfter(iso: string): string {
  const ksa = new Date(new Date(iso).getTime() + 3 * 3600_000);
  const d = new Date(Date.UTC(ksa.getUTCFullYear(), ksa.getUTCMonth(), ksa.getUTCDate()));
  const add = (7 - d.getUTCDay()) % 7 || 7;
  d.setUTCDate(d.getUTCDate() + add);
  return d.toISOString().slice(0, 10);
}

/** Prompt & skema keluaran untuk Gemini. */
export const MUADZIN_PROMPT = `Gambar ini adalah jadwal mingguan muadzin Masjidil Haram (bahasa Arab).
Untuk setiap hari (الأحد=ahad, الاثنين=senin, الثلاثاء=selasa, الأربعاء=rabu, الخميس=kamis, الجمعة=jumat, السبت=sabtu) ambil:
- hijri: tanggal yang tertulis di judul hari (mis. "19/6"), angka Latin.
- slots: satu entri untuk SETIAP baris pada kotak hari itu (biasanya 6 baris). key ditentukan oleh label waktu yang tertulis di baris itu sendiri:
  الفجر١=fajr1, الفجر٢=fajr2, الظهر=dhuhr, الجمعة=jumuah, العصر=asr, المغرب=maghrib, العشاء=isha.
  Jangan menggeser nama ke baris lain. Bila baris الجمعة hanya berisi tulisan "الأذان (١) | الأذان (٢)" tanpa nama orang, isi arabic dan name dengan "-".
  arabic: nama muadzin persis seperti tertulis (tanpa kata "الشيخ"); bila ada dua nama (Jumat), gabungkan dengan " / ".
  name: transliterasi Latin gaya Indonesia diawali "Syekh", mis. "Syekh Abdullah Ba'afif", "Syekh Ali Mulla"; dua nama digabung " / ".
Jangan mengarang; hanya isi yang terbaca jelas.`;

export const MUADZIN_SCHEMA = {
  type: 'OBJECT',
  properties: {
    days: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          day: { type: 'STRING', enum: [...MUADZIN_DAY_KEYS] },
          hijri: { type: 'STRING' },
          slots: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                key: { type: 'STRING', enum: ['fajr1', 'fajr2', 'dhuhr', 'jumuah', 'asr', 'maghrib', 'isha'] },
                arabic: { type: 'STRING' },
                name: { type: 'STRING' },
              },
              required: ['key', 'arabic', 'name'],
            },
          },
        },
        required: ['day', 'slots'],
      },
    },
  },
  required: ['days'],
};

const SLOT_ORDER: MuadzinSlotKey[] = ['fajr1', 'fajr2', 'dhuhr', 'jumuah', 'asr', 'maghrib', 'isha'];

/** Rapikan hasil Gemini: buang entri kosong/ganda, urutkan. */
export function normalizeDays(raw: unknown): LiveMuadzinDay[] {
  const days = (raw as { days?: LiveMuadzinDay[] } | null)?.days;
  if (!Array.isArray(days)) return [];
  const byDay = new Map<MuadzinDayKey, LiveMuadzinDay>();
  for (const d of days) {
    if (!d || !MUADZIN_DAY_KEYS.includes(d.day) || byDay.has(d.day)) continue;
    const seen = new Set<string>();
    const slots = (Array.isArray(d.slots) ? d.slots : [])
      // Buang baris yang hanya berisi label (mis. "الأذان (١) | الأذان (٢)") tanpa nama muadzin.
      .filter((s) => s && !/الأذان|^adzan|^adhan|^-$/i.test(`${s.arabic ?? ''} ${s.name ?? ''}`.trim()) && String(s.name ?? '').trim() !== '-')
      .filter((s) => s && SLOT_ORDER.includes(s.key) && String(s.name ?? '').trim() && !seen.has(s.key) && seen.add(s.key))
      .map((s) => ({ key: s.key, name: String(s.name).trim(), arabic: String(s.arabic ?? '').trim() }))
      .sort((a, b) => SLOT_ORDER.indexOf(a.key) - SLOT_ORDER.indexOf(b.key));
    if (slots.length >= 3) byDay.set(d.day, { day: d.day, hijri: d.hijri ? String(d.hijri) : undefined, slots });
  }
  return MUADZIN_DAY_KEYS.filter((k) => byDay.has(k)).map((k) => byDay.get(k)!);
}
