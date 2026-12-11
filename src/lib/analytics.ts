import { supabase } from './supabase';
import { isStandalone } from './pwa';

/**
 * Pencatatan pengunjung anonim.
 * - ID acak disimpan di perangkat (bukan nama, email, atau alamat IP).
 * - Yang dicatat: halaman yang dibuka, jenis perangkat/peramban, bahasa, kota pilihan.
 * - Pengunjung bisa mematikannya di Profil → "Statistik anonim".
 */

const ID_KEY = 'haramain_visitor_id';
const OPT_OUT_KEY = 'haramain_analytics_off';

function uuid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  // Cadangan untuk peramban lama
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export function visitorId(): string {
  try {
    let id = localStorage.getItem(ID_KEY);
    if (!id) {
      id = uuid();
      localStorage.setItem(ID_KEY, id);
    }
    return id;
  } catch {
    return uuid();
  }
}

export function analyticsEnabled(): boolean {
  try {
    return localStorage.getItem(OPT_OUT_KEY) !== '1';
  } catch {
    return true;
  }
}

export function setAnalyticsEnabled(on: boolean) {
  try {
    if (on) localStorage.removeItem(OPT_OUT_KEY);
    else localStorage.setItem(OPT_OUT_KEY, '1');
  } catch {}
}

function deviceInfo() {
  const ua = navigator.userAgent.toLowerCase();
  const os = /android/.test(ua)
    ? 'android'
    : /iphone|ipad|ipod/.test(ua)
      ? 'ios'
      : /windows/.test(ua)
        ? 'windows'
        : /mac os/.test(ua)
          ? 'macos'
          : /linux/.test(ua)
            ? 'linux'
            : 'other';
  const browser = /edg\//.test(ua)
    ? 'edge'
    : /samsungbrowser/.test(ua)
      ? 'samsung'
      : /firefox|fxios/.test(ua)
        ? 'firefox'
        : /chrome|crios/.test(ua)
          ? 'chrome'
          : /safari/.test(ua)
            ? 'safari'
            : 'other';
  const device = /ipad|tablet/.test(ua) ? 'tablet' : /mobi|iphone|android/.test(ua) ? 'mobile' : 'desktop';
  return { os, browser, device };
}

function referrerHost(): string | null {
  try {
    if (!document.referrer) return null;
    const host = new URL(document.referrer).host;
    return host === location.host ? null : host;
  } catch {
    return null;
  }
}

let firstView = true;

/** Meta Pixel (dimuat di index.html). Selalu aktif, terlepas dari pengaturan Statistik anonim (dijelaskan di halaman Privasi). */
export function metaPixel(...args: unknown[]) {
  const fbq = (window as unknown as { fbq?: (...a: unknown[]) => void }).fbq;
  if (typeof fbq === 'function') fbq(...args);
}

export function trackPageView(path: string, extra: { lang: string; city: string }) {
  metaPixel('track', 'PageView');
  if (!analyticsEnabled()) return;
  const { os, browser, device } = deviceInfo();
  const ref = firstView ? referrerHost() : null;
  firstView = false;
  supabase
    .rpc('track_page_view', {
      p_visitor_id: visitorId(),
      p_path: path,
      p_referrer: ref,
      p_device: device,
      p_browser: browser,
      p_os: os,
      p_lang: extra.lang,
      p_city: extra.city,
      p_standalone: isStandalone(),
    })
    .then(({ error }) => {
      if (error && import.meta.env.DEV) console.warn('track_page_view', error.message);
    });
}

/** Nama event yang dipakai, supaya konsisten di laporan admin. */
export type EventName =
  | 'play_live'
  | 'play_audio'
  | 'copy_estimator'
  | 'add_to_cart'
  | 'install_app'
  | 'reminder_on'
  | 'prayer_location'
  | 'open_roaming_portal'
  | 'sign_up'
  | 'sign_in'
  | 'journal_add'
  | 'belajar_step_done'
  | 'sirah_bab_done'
  | 'umrah_start'
  | 'umrah_step_done'
  | 'umrah_done'
  | 'haji_start'
  | 'haji_step_done'
  | 'haji_done'
  | 'play_video'
  | 'quran_mark'
  | 'page_time'
  | 'roaming_choose'
  | 'roaming_order'
  | 'roaming_proof'
  | 'store_order'
  | 'store_proof'
  | 'ebook_download';

/** Event internal yang juga dikirim ke Meta Pixel sebagai event standar (untuk optimasi iklan). */
const META_EVENTS: Partial<Record<EventName, string>> = {
  sign_up: 'CompleteRegistration',
};

export function trackEvent(name: EventName, props: Record<string, string | number | boolean> = {}, path?: string) {
  const metaName = META_EVENTS[name];
  if (metaName) metaPixel('track', metaName, typeof props.method === 'string' ? { method: props.method } : {});
  if (!analyticsEnabled()) return;
  supabase
    .rpc('track_event', {
      p_visitor_id: visitorId(),
      p_name: name,
      p_path: path ?? location.pathname,
      p_props: props,
    })
    .then(({ error }) => {
      if (error && import.meta.env.DEV) console.warn('track_event', error.message);
    });
}
