/**
 * GET /api/imam-schedule
 * Jadwal imam mingguan Masjidil Haram & Masjid Nabawi, dibaca dari pratinjau
 * publik kanal Telegram @haramainsharif (salinan teks jadwal resmi @moathemam).
 * Juga khatib Jumat ("Friday Khutbah Schedule"). Tanpa API key. Bila gagal, aplikasi memakai data bawaan (imams.json).
 */
import { parseTelegramPage, type LiveImamSchedule } from '../src/data/imamSchedule';

export const config = { runtime: 'edge' };

const CHANNEL = 'haramainsharif';
const URLS = [
  `https://t.me/s/${CHANNEL}?q=${encodeURIComponent('Weekly Imams Schedule')}`,
  `https://t.me/s/${CHANNEL}?q=${encodeURIComponent('Friday Khutbah Schedule')}`,
];

export default async function handler(): Promise<Response> {
  const result: LiveImamSchedule = {};
  for (const url of URLS) {
    try {
      const res = await fetch(url, {
        headers: { 'user-agent': 'Mozilla/5.0 (compatible; HaramainLife/1.0)', 'accept-language': 'en' },
      });
      if (res.ok) parseTelegramPage(await res.text(), result);
    } catch {
      /* coba sumber berikutnya */
    }
  }
  const ok = Boolean(result.makkah || result.madinah);
  return new Response(JSON.stringify({ source: `https://t.me/${CHANNEL}`, ...result }), {
    status: ok ? 200 : 502,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': ok ? 'public, s-maxage=3600, stale-while-revalidate=86400' : 'no-store',
    },
  });
}
