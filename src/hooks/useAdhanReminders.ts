import { useEffect, useRef } from 'react';
import { useAppState } from '../state/AppState';
import { useI18n } from '../i18n';
import { prayerTimesFor } from '../lib/prayer';

/**
 * Menampilkan notifikasi peramban saat masuk waktu shalat yang pengingatnya aktif.
 * Berjalan selama aplikasi terbuka (notifikasi terjadwal di latar belakang
 * membutuhkan push server dan menyusul di tahap berikutnya).
 */
export function useAdhanReminders() {
  const { city, reminders, adhanEnabled } = useAppState();
  const { t } = useI18n();
  const fired = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!adhanEnabled) return;
    const check = () => {
      if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
      const now = new Date();
      for (const p of prayerTimesFor(city, now)) {
        if (p.key === 'sunrise' || !reminders[p.key]) continue;
        const diff = now.getTime() - p.time.getTime();
        const id = `${city}-${p.key}-${p.time.toISOString()}`;
        if (diff >= 0 && diff < 60000 && !fired.current.has(id)) {
          fired.current.add(id);
          const options = { body: t('notif_body', { name: t(p.key), city: t(city) }), icon: '/pwa-192x192.png', tag: id };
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
  }, [city, reminders, adhanEnabled, t]);
}
