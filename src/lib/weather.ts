import type { Lang } from '../i18n';
import { CITY_COORDS, type City } from './prayer';

export interface WeatherNow {
  temp: number;
  feels: number;
  humidity: number;
  wind: number;
  code: number;
  isDay: boolean;
}

export interface WeatherDay {
  date: string; // YYYY-MM-DD (AST)
  code: number;
  max: number;
  min: number;
  feelsMax: number;
  uv: number;
}

export interface WeatherData {
  now: WeatherNow;
  days: WeatherDay[];
  fetchedAt: number;
}

/** Prakiraan cuaca gratis dari Open-Meteo (tanpa kunci API). */
export async function fetchWeather(city: City, signal?: AbortSignal): Promise<WeatherData> {
  const [lat, lon] = CITY_COORDS[city];
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    '&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m' +
    '&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,uv_index_max' +
    '&timezone=Asia%2FRiyadh&forecast_days=5';
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Open-Meteo ${res.status}`);
  const j = await res.json();
  const c = j.current;
  const d = j.daily;
  return {
    now: {
      temp: Math.round(c.temperature_2m),
      feels: Math.round(c.apparent_temperature),
      humidity: Math.round(c.relative_humidity_2m),
      wind: Math.round(c.wind_speed_10m),
      code: c.weather_code,
      isDay: c.is_day === 1,
    },
    days: (d.time as string[]).map((date, i) => ({
      date,
      code: d.weather_code[i],
      max: Math.round(d.temperature_2m_max[i]),
      min: Math.round(d.temperature_2m_min[i]),
      feelsMax: Math.round(d.apparent_temperature_max[i]),
      uv: Math.round(d.uv_index_max[i]),
    })),
    fetchedAt: Date.now(),
  };
}

export type WeatherKind = 'clear' | 'partly' | 'cloudy' | 'fog' | 'rain' | 'storm' | 'dust';

/** Kode cuaca WMO → jenis & keterangan. */
export function describeCode(code: number, lang: Lang): { kind: WeatherKind; label: string } {
  const L = (id: string, en: string) => (lang === 'en' ? en : id);
  if (code === 0) return { kind: 'clear', label: L('Cerah', 'Clear') };
  if (code === 1) return { kind: 'partly', label: L('Cerah berawan', 'Mostly clear') };
  if (code === 2) return { kind: 'partly', label: L('Berawan sebagian', 'Partly cloudy') };
  if (code === 3) return { kind: 'cloudy', label: L('Berawan', 'Overcast') };
  if (code === 45 || code === 48) return { kind: 'fog', label: L('Berkabut', 'Fog') };
  if (code >= 51 && code <= 57) return { kind: 'rain', label: L('Gerimis', 'Drizzle') };
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { kind: 'rain', label: L('Hujan', 'Rain') };
  if (code >= 95) return { kind: 'storm', label: L('Badai petir', 'Thunderstorm') };
  return { kind: 'cloudy', label: L('Berawan', 'Cloudy') };
}

/** Saran ibadah berdasarkan suhu terasa & indeks UV. */
export function heatAdvice(feels: number, uv: number, lang: Lang): { level: 'ok' | 'warm' | 'hot' | 'extreme'; text: string } {
  const L = (id: string, en: string) => (lang === 'en' ? en : id);
  if (feels >= 45)
    return {
      level: 'extreme',
      text: L(
        'Panas ekstrem. Hindari pelataran terbuka pukul 11:00–16:00, pakai payung & alas kaki, minum Zamzam tiap 30 menit.',
        'Extreme heat. Avoid open courtyards 11:00–16:00, use an umbrella & footwear, drink Zamzam every 30 minutes.',
      ),
    };
  if (feels >= 38)
    return {
      level: 'hot',
      text: L(
        'Sangat panas. Pilih thawaf malam atau lantai ber-AC, bawa botol air, dan istirahat di area teduh.',
        'Very hot. Choose night tawaf or air-conditioned floors, carry water and rest in the shade.',
      ),
    };
  if (feels >= 30 || uv >= 8)
    return {
      level: 'warm',
      text: L(
        'Hangat dengan sinar matahari kuat. Gunakan pelindung kepala dan perbanyak minum.',
        'Warm with strong sun. Cover your head and drink plenty of water.',
      ),
    };
  return {
    level: 'ok',
    text: L('Cuaca bersahabat untuk beribadah dan berjalan kaki.', 'Pleasant weather for worship and walking.'),
  };
}
