import { useCallback, useEffect, useRef, useState } from 'react';
import { User, X } from 'lucide-react';
import { pick, useI18n } from '../i18n';
import { useAppState } from '../state/AppState';
import { useNow } from '../hooks/useNow';
import { astDateParts, nextPrayer, prayerTimesFor, type City } from '../lib/prayer';
import { DAY_KEYS, IMAM_PERIOD, IMAMS, MUADZINS, type Bi, type ImamEntry } from '../data/portal';
import type { LiveImamSchedule } from '../data/imamSchedule';
import type { LiveMuadzinDay, LiveMuadzinWeek } from '../data/muadzinSchedule';
import { findScholar, type ScholarProfile } from '../data/scholars';
import { PageHeader } from '../components/PageHeader';
import { SectionTabs } from '../components/SectionTabs';
import { Card, CityToggle, Page, SectionTitle } from '../components/ui';
import { MemberMore, useIsMember } from '../components/MemberMore';

function ProfileSheet({ name, onClose }: { name: string; onClose: () => void }) {
  const { t, lang } = useI18n();
  const [profile, setProfile] = useState<ScholarProfile | null | undefined>(undefined);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let alive = true;
    findScholar(name).then((p) => alive && setProfile(p));
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      alive = false;
      window.removeEventListener('keydown', onKey);
    };
  }, [name, onClose]);

  const list = (v?: { id: string[]; en: string[] }) => (v ? (lang === 'en' ? v.en : v.id) ?? [] : []);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={name}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[85dvh] w-full max-w-[480px] overflow-y-auto rounded-t-[28px] bg-sand px-5 pt-5 pb-8"
      >
        <div className="mb-4 flex items-start gap-3">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-gold bg-ink">
            <User aria-hidden size={26} className="text-gold" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="m-0 text-lg leading-snug font-extrabold">{profile?.name ?? name}</h2>
            {profile?.arabic && (
              <p dir="rtl" className="m-0 mt-1 font-arabic text-base text-muted">
                {profile.arabic}
              </p>
            )}
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t('close')}
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-white"
          >
            <X aria-hidden size={20} />
          </button>
        </div>

        {profile === undefined && <p className="text-sm text-muted">…</p>}
        {profile === null && <p className="text-sm text-muted">{t('profile_missing')}</p>}
        {profile && (
          <div className="flex flex-col gap-3 text-sm leading-relaxed">
            {profile.roleBadge && <p className="m-0 font-bold text-pine">{pick(profile.roleBadge, lang)}</p>}
            {profile.birth?.short && (
              <Card className="p-3.5">
                <p className="m-0 text-xs font-bold text-muted">{t('profile_birth')}</p>
                <p className="m-0 mt-0.5 font-semibold">{pick(profile.birth.short, lang)}</p>
                {profile.birth.desc && <p className="m-0 mt-1.5 text-[13px] text-muted">{pick(profile.birth.desc, lang)}</p>}
              </Card>
            )}
            {profile.highestDegree && (
              <Card className="p-3.5">
                <p className="m-0 text-xs font-bold text-muted">{t('profile_degree')}</p>
                <p className="m-0 mt-0.5 font-semibold">{pick(profile.highestDegree, lang)}</p>
              </Card>
            )}
            {[
              ['profile_education', profile.education],
              ['profile_career', profile.career],
            ].map(([label, v]) =>
              list(v as ScholarProfile['education']).length ? (
                <Card key={label as string} className="p-3.5">
                  <p className="m-0 mb-1.5 text-xs font-bold text-muted">{t(label as 'profile_education')}</p>
                  <ul className="m-0 flex flex-col gap-1.5 pl-4 text-[13px]">
                    {list(v as ScholarProfile['education']).map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </Card>
              ) : null,
            )}
            {profile.tilawah && (
              <Card className="p-3.5">
                <p className="m-0 text-xs font-bold text-muted">{t('profile_tilawah')}</p>
                <p className="m-0 mt-0.5 text-[13px]">{pick(profile.tilawah, lang)}</p>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const LIVE_KEY = 'hl:imam-schedule';

/** Jadwal imam mingguan terbaru dari /api/imam-schedule (disimpan sementara di perangkat). */
function useLiveImams(): LiveImamSchedule | null {
  const [data, setData] = useState<LiveImamSchedule | null>(() => {
    try {
      const raw = localStorage.getItem(LIVE_KEY);
      return raw ? (JSON.parse(raw) as LiveImamSchedule) : null;
    } catch {
      return null;
    }
  });
  useEffect(() => {
    let alive = true;
    fetch('/api/imam-schedule')
      .then((r) => (r.ok ? r.json() : null))
      .then((j: LiveImamSchedule | null) => {
        if (!alive || !j || !(j.makkah || j.madinah)) return;
        setData(j);
        try {
          localStorage.setItem(LIVE_KEY, JSON.stringify(j));
        } catch {
          /* abaikan */
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return data;
}

const MUADZIN_KEY = 'hl:muadzin-schedule';

/** Jadwal muadzin Haram hari ini dari /api/muadzin-schedule (gambar resmi dibaca Gemini). */
function useLiveMuadzinToday(now: Date, dayKey: string): LiveMuadzinDay | null {
  const [weeks, setWeeks] = useState<LiveMuadzinWeek[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(MUADZIN_KEY) ?? '[]') as LiveMuadzinWeek[];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    let alive = true;
    fetch('/api/muadzin-schedule')
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { makkah?: LiveMuadzinWeek[] } | null) => {
        if (!alive || !j?.makkah?.length) return;
        setWeeks(j.makkah);
        try {
          localStorage.setItem(MUADZIN_KEY, JSON.stringify(j.makkah));
        } catch {
          /* abaikan */
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  const today = new Date(now.getTime() + 3 * 3600_000).toISOString().slice(0, 10);
  const week = weeks.find((w) => {
    const end = new Date(`${w.start}T00:00:00Z`);
    end.setUTCDate(end.getUTCDate() + 7);
    return w.start <= today && today < end.toISOString().slice(0, 10);
  });
  return week?.days.find((d) => d.day === dayKey) ?? null;
}

export default function ImamPage() {
  const { t, lang } = useI18n();
  const { city } = useAppState();
  const now = useNow(30000);
  const [open, setOpenRaw] = useState<string | null>(null);
  // Jadwal hari ini terbuka untuk semua; profil imam khusus anggota.
  const member = useIsMember();
  const setOpen = (name: string) => {
    if (member) setOpenRaw(name);
  };
  const closeSheet = useCallback(() => setOpenRaw(null), []);

  const liveAll = useLiveImams();
  const live = liveAll?.[city as City];
  const { weekday } = astDateParts(now);
  const isFriday = weekday === 5;
  // Khatib Jumat: dipakai hanya bila diumumkan hari ini/kemarin (waktu Makkah).
  const ksaDay = (d: Date) => new Date(d.getTime() + 3 * 3600_000).toISOString().slice(0, 10);
  const khutbahRaw = liveAll?.friday?.[city as City];
  const khutbah =
    isFriday && khutbahRaw?.date && now.getTime() - new Date(khutbahRaw.date).getTime() < 36 * 3600_000 && ksaDay(new Date(khutbahRaw.date)) <= ksaDay(now)
      ? khutbahRaw
      : null;
  const isJumuah = (key: string) => isFriday && key === 'dhuhr';
  const prayerLabel = (key: ImamEntry['prayerKey']) => (isJumuah(key) ? t('jumuah_prayer') : t(key));
  const staticImams = IMAMS[city as City];
  const imams: ImamEntry[] = (live
    ? live.entries.map((e) => {
        const known = staticImams.find((s) => s.name === e.name && s.prayerKey === e.prayerKey);
        const label = t('imam_primary', { prayer: t(e.prayerKey) });
        const tag: Bi = known?.tag ?? { id: label, en: label };
        return { prayerKey: e.prayerKey, name: e.name, backupName: e.backupName, arabic: known?.arabic ?? '', role: known?.role ?? tag, bio: known?.bio ?? tag, tag };
      })
    : staticImams
  ).slice();
  if (isFriday) {
    const i = imams.findIndex((im) => im.prayerKey === 'dhuhr');
    if (i >= 0) {
      // Sebelum pengumuman resmi khatib terbit, pakai imam Dzuhur pekan ini sebagai imam & khatib (sementara).
      const suffix = khutbah ? { id: ` · ${khutbah.hijri.id}`, en: ` · ${khutbah.hijri.en}` } : { id: ` · ${t('jumuah_tentative')}`, en: ` · ${t('jumuah_tentative')}` };
      const tag: Bi = { id: `${t('khatib_imam_jumuah')}${suffix.id}`, en: `${t('khatib_imam_jumuah')}${suffix.en}` };
      imams[i] = khutbah
        ? { ...imams[i], name: khutbah.khatib, backupName: khutbah.reserve, arabic: '', role: tag, bio: tag, tag }
        : { ...imams[i], role: tag, bio: tag, tag };
    }
  }
  const period = live?.period.id ? live.period : IMAM_PERIOD;
  const times = prayerTimesFor(city, now);
  const timeOf = (key: string) => times.find((p) => p.key === key)?.label ?? '';
  const next = nextPrayer(city, now);
  const nextKey = next.key === 'sunrise' ? 'dhuhr' : next.key;
  const nextImam = imams.find((i) => i.prayerKey === nextKey) ?? imams[0];

  const day = MUADZINS[city][DAY_KEYS[weekday]];
  const liveMuadzin = useLiveMuadzinToday(now, DAY_KEYS[weekday]);
  const liveDay = city === 'makkah' ? liveMuadzin : null;
  const mosque = t(city === 'makkah' ? 'haram' : 'nabawi');

  return (
    <>
      <PageHeader title={t('imam_title')} subtitle={t('imam_sub')}>
        <SectionTabs
          label={t('menu_imam')}
          tabs={[
            { to: '/imam', label: t('tab_imam_profile') },
            { to: '/imam/murottal', label: t('tab_imam_murottal') },
            { to: '/audio-adzan', label: t('tab_imam_audio') },
          ]}
        />
        <CityToggle />
      </PageHeader>
      <Page>
        <div className="flex items-center gap-3.5 rounded-[22px] bg-ink p-4">
          <span className="flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-full border-2 border-gold bg-ink-2">
            <User aria-hidden size={28} className="text-gold" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="m-0 text-[11px] font-extrabold tracking-wide text-gold">{t('next_imam', { prayer: prayerLabel(nextKey).toUpperCase() })}</p>
            <p className="m-0 mt-0.5 text-base font-extrabold text-white">{nextImam.name}</p>
            {member && (
              <button
                type="button"
                onClick={() => setOpen(nextImam.name)}
                className="inline-flex min-h-8 cursor-pointer items-center border-0 bg-transparent p-0 text-xs font-bold text-sub"
              >
                {t('view_profile')}
              </button>
            )}
          </div>
        </div>

        <section>
          <SectionTitle right={<span className="text-xs font-semibold text-muted">{mosque}</span>}>{t('today_schedule')}</SectionTitle>
          <Card className="overflow-hidden">
            {imams.map((im) => (
              <button
                key={im.prayerKey}
                type="button"
                onClick={() => setOpen(im.name)}
                className={`flex w-full ${member ? 'cursor-pointer' : 'cursor-default'} items-center gap-3 border-0 border-b border-line-soft bg-white px-4 py-3.5 text-left last:border-b-0`}
              >
                <span className="w-[66px] shrink-0">
                  <span className="block text-[13px] font-extrabold">{prayerLabel(im.prayerKey)}</span>
                  <span className="block text-xs text-muted tabular-nums">{timeOf(im.prayerKey)}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-bold">{im.name}</span>
                  <span className="block text-xs text-muted">{pick(im.tag, lang)}</span>
                  {im.backupName && (
                    <span className="block text-[11px] text-muted">
                      {t(isJumuah(im.prayerKey) && khutbah ? 'backup_khatib' : 'backup_imam')}: {im.backupName}
                    </span>
                  )}
                </span>
              </button>
            ))}
          </Card>
          <p className="m-0 mt-2 px-1 text-[11px] text-muted">{t('imam_week', { period: pick(period, lang) })}
            {live && <span className="block">{t('imam_auto_source')}</span>}
          </p>
        </section>

        {liveDay ? (
          <section>
            <SectionTitle>{t('muadzin_today', { day: pick(day?.dayName ?? { id: '', en: '' }, lang) })}</SectionTitle>
            <Card className="overflow-hidden">
              {liveDay.slots.map((m) => (
                <div key={m.key} className="flex items-center gap-3 border-b border-line-soft px-4 py-3 last:border-b-0">
                  <span className="w-[84px] shrink-0 text-[13px] font-extrabold">{t(m.key)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-bold">{m.name}</span>
                    {m.arabic && (
                      <span dir="rtl" className="block font-arabic text-xs text-muted">
                        {m.arabic}
                      </span>
                    )}
                  </span>
                </div>
              ))}
            </Card>
            <p className="m-0 mt-2 px-1 text-[11px] text-muted">{t('muadzin_auto_source')}</p>
          </section>
        ) : day && (
          <section>
            <SectionTitle>{t('muadzin_today', { day: pick(day.dayName, lang) })}</SectionTitle>
            <Card className="overflow-hidden">
              {day.schedule.map((m) => (
                <div key={m.prayerKey} className="flex items-center gap-3 border-b border-line-soft px-4 py-3 last:border-b-0">
                  <span className="w-[84px] shrink-0">
                    <span className="block text-[13px] font-extrabold">
                      {t(m.prayerKey)}
                    </span>
                    <span className="block text-xs text-muted">{m.maqam}</span>
                  </span>
                  <span className="min-w-0 flex-1 text-[13px] font-bold">{m.name}</span>
                </div>
              ))}
            </Card>
          </section>
        )}
        {!member && <MemberMore />}
      </Page>
      {open && <ProfileSheet name={open} onClose={closeSheet} />}
    </>
  );
}
