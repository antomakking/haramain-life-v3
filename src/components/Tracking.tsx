import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { ShieldCheck } from 'lucide-react';
import { useI18n } from '../i18n';
import { useAppState } from '../state/AppState';
import { trackEvent, trackPageView } from '../lib/analytics';

/** Catat setiap perpindahan halaman (anonim). */
export function RouteTracker() {
  const { pathname } = useLocation();
  const { lang } = useI18n();
  const { city } = useAppState();
  useEffect(() => {
    trackPageView(pathname, { lang, city });
    // Bahasa/kota sengaja tidak memicu pencatatan ulang
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);
  usePageTime(pathname);
  return null;
}

/**
 * Catat lama halaman benar-benar terlihat di layar (event "page_time", detik),
 * dikirim saat pindah halaman atau saat aplikasi ditinggalkan/ditutup.
 */
function usePageTime(pathname: string) {
  const acc = useRef(0);
  const since = useRef<number | null>(null);
  useEffect(() => {
    acc.current = 0;
    since.current = document.visibilityState === 'visible' ? Date.now() : null;
    const flush = () => {
      if (since.current !== null) acc.current += Date.now() - since.current;
      since.current = null;
      const seconds = Math.round(acc.current / 1000);
      acc.current = 0;
      if (seconds >= 2) trackEvent('page_time', { seconds: Math.min(seconds, 3600) }, pathname);
    };
    const onVis = () => {
      if (document.visibilityState === 'visible') since.current = Date.now();
      else flush();
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pagehide', flush);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [pathname]);
}

const SEEN_KEY = 'haramain_notice_seen';

/** Pemberitahuan sekali tentang pencatatan anonim. */
export function PrivacyNotice() {
  const { t } = useI18n();
  const [show, setShow] = useState(() => {
    try {
      return localStorage.getItem(SEEN_KEY) !== '1';
    } catch {
      return false;
    }
  });
  if (!show) return null;
  const close = () => {
    try {
      localStorage.setItem(SEEN_KEY, '1');
    } catch {}
    setShow(false);
  };
  return (
    <div
      role="region"
      aria-label={t('privacy')}
      className="fixed bottom-[96px] left-1/2 z-40 w-[calc(100%-24px)] max-w-[456px] -translate-x-1/2 rounded-2xl bg-ink p-3.5 text-white shadow-[0_8px_24px_rgba(0,0,0,0.25)]"
    >
      <div className="flex items-start gap-2.5">
        <ShieldCheck aria-hidden size={20} className="mt-0.5 shrink-0 text-gold" />
        <p className="m-0 text-xs leading-snug text-sub">
          {t('notice_text')}{' '}
          <Link to="/privasi" onClick={close} className="font-bold text-white underline">
            {t('privacy')}
          </Link>
        </p>
      </div>
      <div className="mt-2.5 flex justify-end gap-2">
        <Link to="/profil" onClick={close} className="flex h-9 items-center rounded-full border border-ink-edge px-3.5 text-xs font-bold text-white">
          {t('notice_settings')}
        </Link>
        <button type="button" onClick={close} className="h-9 cursor-pointer rounded-full border-0 bg-gold px-4 text-xs font-extrabold text-ink">
          {t('notice_ok')}
        </button>
      </div>
    </div>
  );
}
