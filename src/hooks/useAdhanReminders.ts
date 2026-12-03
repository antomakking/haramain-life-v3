import { useEffect, useRef } from 'react';
import { useAppState } from '../state/AppState';
import { useI18n } from '../i18n';
import { computeToday, usePrayerLoc, usePrayerSettings } from '../lib/prayerLocation';

/**
 * Menampilkan notifikasi peramban saat masuk waktu shalat yang pengingatnya aktif.
 * Berjalan selama aplikasi terbuka (notifikasi terjadwal di latar belakang
 * membutuhkan push server dan menyusul di tahap berikutnya).
 */
export function useAdhanReminders() {
  const { reminders, adhanEnabled } = useAppState();
  const loc = usePrayerLoc();
  const settings = usePrayerSettings();
  const { t } = useI18n();
  const fired = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!adhanEnabled) return;
    const check = () => {
      if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
      const now = new Date();
      for (const p of computeToday(loc, settings, now)) {
        if (!reminders[p.key]) continue;
        const diff = now.getTime() - p.time.getTime();
        const id = `${loc.id}-${p.key}-${p.time.toISOString()}`;
        if (diff >= 0 && diff < 60000 && !fired.current.has(id)) {
          fired.current.add(id);
          const options = { body: t('notif_body', { name: t(p.key), city: loc.name }), icon: '/icons/icon-192-v2.png', tag: id };
          // Android Chrome hanya mengizinkan notifikasi lewat service worker
          if ('serviceWorker' in navigator) {
            navigator.serviceWorker.ready
              .then((reg) => reg.showNotification('Haramain Life', options))
              .catch(() => {
                try {
                  new Notification('Haramain Life', options);
                } catch {}
              });
          } else {
            try {
              new Notification('Haramain Life', options);
            } catch {}
          }
        }
      }
    };
    check();
    const timer = setInterval(check, 20000);
    return () => clearInterval(timer);
  }, [loc, settings, reminders, adhanEnabled, t]);
}
