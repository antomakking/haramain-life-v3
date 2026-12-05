import { useMemo, useState, type ReactNode } from 'react';
import { ahad } from '../lib/hari';
import { Link } from 'react-router';
import {
  Bell,
  BellOff,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  CloudSun,
  Compass,
  LocateFixed,
  MapPin,
  Moon,
  MoonStar,
  Search,
  Settings,
  Sun,
  Sunrise,
  Sunset,
  X,
} from 'lucide-react';
import { useI18n, type TKey } from '../i18n';
import { useAppState } from '../state/AppState';
import { useNow } from '../hooks/useNow';
import { hijriLabel } from '../lib/prayer';
import {
  PRESET_LOCS,
  computeToday,
  countryFromTz,
  fmtTime,
  resolveMethod,
  reverseGeocode,
  setPrayerLoc,
  setPrayerSettings,
  usePrayerLoc,
  usePrayerSettings,
  type MethodId,
  type PrayerLoc,
  type RowKey,
} from '../lib/prayerLocation';
import { PageHeader } from '../components/PageHeader';
import { trackEvent } from '../lib/analytics';
import { Page } from '../components/ui';

const icons: Record<RowKey, typeof Sun> = {
  fajr: Sunrise,
  sunrise: Sun,
  dhuha: Sun,
  dhuhr: Sun,
  asr: CloudSun,
  maghrib: Sunset,
  isha: Moon,
  midnight: MoonStar,
  lastThird: MoonStar,
};
/** Baris yang menjadi acuan "berikutnya". */
const NEXT_KEYS: RowKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50" onClick={onClose} role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85vh] w-full max-w-[480px] flex-col rounded-t-[28px] bg-white pb-[max(16px,env(safe-area-inset-bottom))]"
      >
        <div className="flex items-center gap-2 border-b border-line-soft px-5 py-4">
          <h2 className="m-0 flex-1 text-base font-extrabold">{title}</h2>
          <button type="button" onClick={onClose} aria-label={t('pt_close')} className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-line bg-white">
            <X aria-hidden size={18} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-3">{children}</div>
      </div>
    </div>
  );
}

function LocationSheet({ onClose }: { onClose: () => void }) {
  const { t, lang } = useI18n();
  const current = usePrayerLoc();
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const list = useMemo(() => {
    const k = q.trim().toLowerCase();
    return k ? PRESET_LOCS.filter((l) => `${l.name} ${l.region}`.toLowerCase().includes(k)) : PRESET_LOCS;
  }, [q]);

  const choose = (l: PrayerLoc) => {
    setPrayerLoc(l);
    trackEvent('prayer_location', { id: l.id });
    onClose();
  };

  const useGps = () => {
    if (!('geolocation' in navigator)) return setErr(t('pt_loc_fail'));
    setBusy(true);
    setErr('');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
        const place = await reverseGeocode(lat, lng, lang);
        setBusy(false);
        choose({
          id: 'gps',
          name: place?.name || t('pt_my_loc_name'),
          region: place?.region || `${lat.toFixed(3)}, ${lng.toFixed(3)}`,
          lat,
          lng,
          tz,
          country: countryFromTz(tz),
        });
      },
      () => {
        setBusy(false);
        setErr(t('pt_loc_fail'));
      },
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 },
    );
  };

  return (
    <Sheet title={t('pt_change_loc')} onClose={onClose}>
      <button
        type="button"
        onClick={useGps}
        disabled={busy}
        className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border-0 bg-ink px-4 py-3.5 text-left font-bold text-white disabled:opacity-70"
      >
        <LocateFixed aria-hidden size={20} className="text-gold" />
        {busy ? t('pt_locating') : t('pt_my_loc')}
      </button>
      {err && (
        <p role="alert" className="m-0 mt-2 rounded-xl bg-[#FDE2E0] px-3 py-2 text-xs font-semibold text-[#9B1C14]">
          {err}
        </p>
      )}
      <div className="mt-3 flex items-center gap-2 rounded-2xl border border-line px-3">
        <Search aria-hidden size={18} className="text-muted" />
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t('pt_search_city')}
          aria-label={t('pt_search_city')}
          className="h-11 min-w-0 flex-1 border-0 bg-transparent text-sm outline-none"
        />
      </div>
      <ul className="m-0 mt-2 list-none p-0">
        {list.map((l) => {
          const active = current.id === l.id;
          return (
            <li key={l.id}>
              <button
                type="button"
                onClick={() => choose(l)}
                className="flex w-full cursor-pointer items-center gap-3 border-0 border-b border-line-soft bg-transparent px-1 py-3 text-left"
              >
                <MapPin aria-hidden size={18} className={active ? 'text-pine' : 'text-muted'} />
                <span className="min-w-0 flex-1">
                  <span className={`block text-sm font-bold ${active ? 'text-pine' : ''}`}>{l.name}</span>
                  <span className="block text-xs text-muted">{l.region}</span>
                </span>
                {active && <Check aria-hidden size={18} className="text-pine" />}
              </button>
            </li>
          );
        })}
      </ul>
    </Sheet>
  );
}

const METHODS: MethodId[] = ['auto', 'ummalqura', 'kemenag', 'jakim', 'mwl', 'egypt'];

function SettingsSheet({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const s = usePrayerSettings();
  const loc = usePrayerLoc();
  return (
    <Sheet title={t('pt_settings')} onClose={onClose}>
      <h3 className="m-0 mb-2 text-xs font-extrabold text-muted uppercase">{t('pt_method')}</h3>
      <div className="flex flex-col gap-1.5">
        {METHODS.map((m) => {
          const active = s.method === m;
          return (
            <button
              key={m}
              type="button"
              aria-pressed={active}
              onClick={() => setPrayerSettings({ ...s, method: m })}
              className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm font-bold ${active ? 'border-pine bg-mint text-pine' : 'border-line bg-white'}`}
            >
              <span className="flex-1">
                {t(`pt_m_${m}` as TKey)}
                {m === 'auto' && <span className="block text-[11px] font-semibold text-muted">→ {t(`pt_m_${resolveMethod(loc, { ...s, method: 'auto' })}` as TKey)}</span>}
              </span>
              {active && <Check aria-hidden size={16} />}
            </button>
          );
        })}
      </div>
      <h3 className="m-0 mt-5 mb-1 text-xs font-extrabold text-muted uppercase">{t('pt_hijri_shift')}</h3>
      <p className="m-0 mb-2 text-xs text-muted">{t('pt_hijri_shift_d')}</p>
      <div className="flex gap-2">
        {([-1, 0, 1] as const).map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={s.hijriShift === v}
            onClick={() => setPrayerSettings({ ...s, hijriShift: v })}
            className={`h-11 flex-1 cursor-pointer rounded-xl border text-sm font-bold ${s.hijriShift === v ? 'border-pine bg-mint text-pine' : 'border-line bg-white'}`}
          >
            {v > 0 ? `+${v}` : v}
          </button>
        ))}
      </div>
      <button type="button" onClick={onClose} className="mt-5 h-12 w-full cursor-pointer rounded-2xl border-0 bg-ink font-bold text-white">
        {t('pt_done')}
      </button>
    </Sheet>
  );
}

export default function PrayerTimesPage() {
  const { t, lang } = useI18n();
  const { reminders, toggleReminder, adhanEnabled, setAdhanEnabled } = useAppState();
  const loc = usePrayerLoc();
  const settings = usePrayerSettings();
  const now = useNow(1000);
  const [offset, setOffset] = useState(0);
  const [sheet, setSheet] = useState<'loc' | 'settings' | null>(null);
  const [notice, setNotice] = useState('');

  const rows = computeToday(loc, settings, now, offset);
  // Shalat berikutnya (hari ini atau Subuh esok)
  const next = useMemo(() => {
    const today = computeToday(loc, settings, now).filter((r) => NEXT_KEYS.includes(r.key));
    return today.find((r) => r.time > now) ?? computeToday(loc, settings, now, 1)[0];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loc, settings, Math.floor(now.getTime() / 30000)]);
  const mins = Math.max(0, Math.ceil((next.time.getTime() - now.getTime()) / 60000));

  const dayRef = rows.find((r) => r.key === 'dhuhr')!.time;
  const gregorian = ahad(new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'id-ID', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: loc.tz,
  }).format(dayRef));
  const tzAbbr = new Intl.DateTimeFormat('en-US', { timeZone: loc.tz, timeZoneName: 'short' }).formatToParts(now).find((p) => p.type === 'timeZoneName')?.value;
  const tzLabel =
    loc.country === 'ID' ? ({ 'Asia/Jakarta': 'WIB', 'Asia/Pontianak': 'WIB', 'Asia/Makassar': 'WITA', 'Asia/Jayapura': 'WIT' } as Record<string, string>)[loc.tz] : loc.tz === 'Asia/Riyadh' ? 'AST' : tzAbbr;

  const onBell = async (key: RowKey) => {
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

  const settingsBtn = (
    <button
      type="button"
      onClick={() => setSheet('settings')}
      aria-label={t('pt_settings')}
      className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-ink-edge bg-transparent text-white"
    >
      <Settings aria-hidden size={20} />
    </button>
  );

  return (
    <>
      <PageHeader title={t('prayer_title')} right={settingsBtn} />
      <Page>
        {/* Jam & lokasi */}
        <section className="flex flex-col items-center gap-2 rounded-[24px] border border-pine/20 bg-mint px-4 pt-5 pb-4 text-center">
          <p className="m-0 text-[52px] leading-none font-extrabold tracking-tight tabular-nums" aria-label={fmtTime(loc.tz, now)}>
            {fmtTime(loc.tz, now, true)}
            <span className="ml-1.5 align-top text-xs font-bold text-pine">{tzLabel}</span>
          </p>
          <p className="m-0 text-sm text-muted">
            <span className="font-bold text-ink">{loc.name}</span>
            {loc.region ? ` – ${loc.region}` : ''}
          </p>
          <button type="button" onClick={() => setSheet('loc')} className="flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-1 text-sm font-bold text-pine">
            <MapPin aria-hidden size={16} /> {t('pt_change_loc')}
          </button>
          <p className="m-0 rounded-full bg-white/70 px-3 py-1 text-xs font-bold text-pine tabular-nums" aria-live="polite">
            {mins >= 60 ? t('pt_in', { name: t(next.key), h: Math.floor(mins / 60), m: mins % 60 }) : t('pt_in_m', { name: t(next.key), m: mins })} · {next.label}
          </p>
          <div className="mt-1 grid w-full grid-cols-2 gap-2.5">
            <Link to="/jadwal-shalat/kalender" className="flex h-12 items-center justify-center gap-2 rounded-full bg-white font-bold text-pine no-underline shadow-sm">
              <CalendarDays aria-hidden size={18} /> {t('pt_calendar')}
            </Link>
            <Link to="/jadwal-shalat/kiblat" className="flex h-12 items-center justify-center gap-2 rounded-full bg-white font-bold text-pine no-underline shadow-sm">
              <Compass aria-hidden size={18} /> {t('pt_qibla')}
            </Link>
          </div>
        </section>

        {/* Navigasi tanggal */}
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setOffset((o) => o - 1)} aria-label={t('pt_prev_day')} className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-pine">
            <ChevronLeft aria-hidden size={28} />
          </button>
          <button
            type="button"
            onClick={() => setOffset(0)}
            disabled={offset === 0}
            title={offset ? t('pt_today') : undefined}
            className="min-w-0 flex-1 cursor-pointer border-0 bg-transparent text-center disabled:cursor-default"
          >
            <span className="block text-lg font-extrabold">{gregorian}</span>
            <span className="block text-sm text-muted">{hijriLabel(dayRef, lang, loc.tz, settings.hijriShift)}</span>
            {offset !== 0 && <span className="mt-0.5 inline-block rounded-full bg-mint px-2 text-[11px] font-bold text-pine">↺ {t('pt_today')}</span>}
          </button>
          <button type="button" onClick={() => setOffset((o) => o + 1)} aria-label={t('pt_next_day')} className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-pine">
            <ChevronRight aria-hidden size={28} />
          </button>
        </div>

        {/* Daftar waktu */}
        <ul className="m-0 list-none overflow-hidden rounded-[24px] border border-line bg-white p-0 py-1">
          {rows.map((p) => {
            const isNext = offset === 0 && p.key === next.key && p.time.getTime() === next.time.getTime();
            const Icon = icons[p.key];
            const on = !!reminders[p.key] && adhanEnabled;
            const extra = p.key === 'sunrise' || p.key === 'dhuha' || p.key === 'midnight' || p.key === 'lastThird';
            return (
              <li
                key={p.key}
                className={`mx-1 flex items-center gap-3 rounded-2xl py-2 pr-1 pl-3 ${isNext ? 'bg-ink' : ''}`}
                aria-current={isNext ? 'time' : undefined}
              >
                <span className={`flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl ${isNext ? 'bg-gold' : extra ? 'bg-sand' : 'bg-mint'}`}>
                  <Icon aria-hidden size={20} className={isNext ? 'text-ink' : extra ? 'text-gold-deep' : 'text-pine'} />
                </span>
                <span className={`min-w-0 flex-1 text-[15px] ${isNext ? 'font-bold text-white' : extra ? 'font-semibold text-muted' : 'font-bold'}`}>
                  {t(p.key)}
                  {p.key === 'dhuha' && <span className="block text-[11px] font-semibold">{t('dhuha_sub')}</span>}
                </span>
                <span className={`text-[17px] tabular-nums ${isNext ? 'font-extrabold text-white' : extra ? 'font-bold text-muted' : 'font-extrabold'}`}>{p.label}</span>
                <button
                  type="button"
                  onClick={() => onBell(p.key)}
                  aria-label={t('reminder_for', { name: t(p.key) })}
                  aria-pressed={on}
                  className="flex h-11 w-11 cursor-pointer items-center justify-center border-0 bg-transparent"
                >
                  {on ? (
                    <Bell aria-hidden size={20} className="fill-gold text-gold-nav" />
                  ) : (
                    <BellOff aria-hidden size={20} className={isNext ? 'text-white/70' : 'text-muted/70'} />
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        {notice && (
          <p role="alert" className="m-0 rounded-xl bg-[#FDE2E0] px-3 py-2 text-xs font-semibold text-[#9B1C14]">
            {notice}
          </p>
        )}
        <p className="m-0 px-1 text-xs leading-normal text-muted">
          {t(`pt_m_${resolveMethod(loc, settings)}` as TKey)}. {t('pt_note2')}
        </p>
      </Page>
      {sheet === 'loc' && <LocationSheet onClose={() => setSheet(null)} />}
      {sheet === 'settings' && <SettingsSheet onClose={() => setSheet(null)} />}
    </>
  );
}

