import { useState } from 'react';
import { Bell, CloudSun, Moon, Sun, Sunrise, Sunset } from 'lucide-react';
import { useI18n } from '../i18n';
import { useAppState } from '../state/AppState';
import { useNow } from '../hooks/useNow';
import { AST_TZ, nextPrayer, prayerTimesFor, type PrayerKey } from '../lib/prayer';
import { PageHeader } from '../components/PageHeader';
import { trackEvent } from '../lib/analytics';
import { CityToggle, Page } from '../components/ui';

const icons: Record<PrayerKey, typeof Sun> = {
  fajr: Sunrise,
  sunrise: Sun,
  dhuhr: Sun,
  asr: CloudSun,
  maghrib: Sunset,
  isha: Moon,
};

function hijriLabel(now: Date, lang: string): string {
  try {
    return new Intl.DateTimeFormat(`${lang === 'en' ? 'en' : 'id'}-u-ca-islamic-umalqura`, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: AST_TZ,
    }).format(now);
  } catch {
    return '';
  }
}

export default function PrayerTimesPage() {
  const { t, lang } = useI18n();
  const { city, reminders, toggleReminder, adhanEnabled, setAdhanEnabled } = useAppState();
  const now = useNow(15000);
  const times = prayerTimesFor(city, now);
  const next = nextPrayer(city, now);
  const [notice, setNotice] = useState('');

  const gregorian = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: AST_TZ,
  }).format(now);

  const onBell = async (key: PrayerKey) => {
    const turningOn = !reminders[key];
    toggleReminder(key);
    if (!turningOn) return;
    trackEvent('reminder_on', { prayer: key });
    if (!adhanEnabled) setAdhanEnabled(true);
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      const res = await Notification.requestPermission();
      if (res === 'denied') setNotice(t('notif_denied'));
    } else if (typeof Notification !== 'undefined' && Notification.permission === 'denied') {
      setNotice(t('notif_denied'));
    }
  };

  return (
    <>
      <PageHeader title={t('prayer_title')} subtitle={t('prayer_sub')}>
        <CityToggle />
      </PageHeader>
      <Page>
        <div className="flex items-center justify-between gap-3 rounded-[20px] bg-cream p-4">
          <div>
            <p className="m-0 text-xs font-bold text-[#6B4A0C]">{gregorian}</p>
            <p className="m-0 mt-0.5 text-base font-extrabold">{hijriLabel(now, lang)}</p>
          </div>
          <div className="text-right">
            <p className="m-0 text-xs font-bold text-[#6B4A0C]">{t('next_label')}</p>
            <p className="m-0 text-base font-extrabold tabular-nums">
              {t(next.key)} {next.label}
            </p>
          </div>
        </div>

        <ul className="m-0 list-none overflow-hidden rounded-[20px] border border-line bg-white p-0">
          {times.map((p) => {
            const isNext = p.key === next.key && p.time.getTime() === next.time.getTime();
            const Icon = icons[p.key];
            const on = !!reminders[p.key] && adhanEnabled;
            return (
              <li
                key={p.key}
                className={`flex items-center gap-3 border-b border-line-soft py-2.5 pr-2 pl-4 last:border-b-0 ${isNext ? 'bg-ink' : ''}`}
                aria-current={isNext ? 'time' : undefined}
              >
                <span className={`flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl ${isNext ? 'bg-gold' : 'bg-mint'}`}>
                  <Icon aria-hidden size={20} className={isNext ? 'text-ink' : 'text-pine'} />
                </span>
                <span className={`flex-1 text-[15px] font-bold ${isNext ? 'text-white' : ''}`}>{t(p.key)}</span>
                <span className={`text-[17px] font-extrabold tabular-nums ${isNext ? 'text-white' : ''}`}>{p.label}</span>
                {p.key === 'sunrise' ? (
                  <span className="w-11" />
                ) : (
                  <button
                    type="button"
                    onClick={() => onBell(p.key)}
                    aria-label={t('reminder_for', { name: t(p.key) })}
                    aria-pressed={on}
                    className="flex h-11 w-11 cursor-pointer items-center justify-center border-0 bg-transparent"
                  >
                    <Bell
                      aria-hidden
                      size={20}
                      className={on ? 'fill-gold text-gold-nav' : isNext ? 'text-white' : 'text-muted'}
                    />
                  </button>
                )}
              </li>
            );
          })}
        </ul>

        {notice && (
          <p role="alert" className="m-0 rounded-xl bg-[#FDE2E0] px-3 py-2 text-xs font-semibold text-[#9B1C14]">
            {notice}
          </p>
        )}
        <p className="m-0 px-1 text-xs leading-normal text-muted">{t('prayer_note')}</p>
      </Page>
    </>
  );
}
