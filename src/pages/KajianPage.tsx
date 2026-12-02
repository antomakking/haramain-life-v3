import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { BookOpenText, Clock, ExternalLink, Info, Lightbulb, MapPin } from 'lucide-react';
import { pick, useI18n, type TKey } from '../i18n';
import { useAppState } from '../state/AppState';
import { useNow } from '../hooks/useNow';
import { astDateParts, prayerTimesFor, type City, type PrayerKey } from '../lib/prayer';
import { KAJIAN, KAJIAN_OFFICIAL_URL, KAJIAN_TIPS, type Kajian } from '../data/kajian';
import { PageHeader } from '../components/PageHeader';
import { SectionTabs } from '../components/SectionTabs';
import { Card, Chips, CityToggle, Page, SectionTitle } from '../components/ui';

const DAY_KEYS: TKey[] = ['day_sun', 'day_mon', 'day_tue', 'day_wed', 'day_thu', 'day_fri', 'day_sat'];
const PRAYER_ORDER: PrayerKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
const ALL_DAYS = -1;

function KajianCard({ k, times, isToday }: { k: Kajian; times: Record<PrayerKey, string>; isToday: boolean }) {
  const { t, lang } = useI18n();
  const after = k.after.map((p) => `${t(p)} ±${times[p]}`).join(' · ');
  return (
    <Card className="flex flex-col gap-2.5 p-4">
      <div className="flex flex-wrap gap-1.5">
        {isToday && <span className="rounded-full bg-pine px-2 py-0.5 text-[10px] font-extrabold text-white">{t('today').toUpperCase()}</span>}
        {k.indonesian && <span className="rounded-full bg-gold px-2 py-0.5 text-[10px] font-extrabold text-ink">{t('kajian_indonesian')}</span>}
        {k.pattern !== 'tetap' && (
          <span className="rounded-full border border-line px-2 py-0.5 text-[10px] font-extrabold text-muted">
            {t(k.pattern === 'periodik' ? 'kajian_periodic' : 'kajian_seasonal')}
          </span>
        )}
      </div>
      <div>
        <h3 className="m-0 text-[15px] leading-snug font-extrabold">{k.name}</h3>
        {k.role && <p className="m-0 mt-0.5 text-xs font-semibold text-pine">{pick(k.role, lang)}</p>}
      </div>
      <p className="m-0 flex items-start gap-2 text-[13px]">
        <BookOpenText aria-hidden size={16} className="mt-0.5 shrink-0 text-gold-deep" />
        <span>
          <b>{pick(k.topics, lang)}</b>
          {k.books && k.books.length > 0 && <span className="text-muted"> — {k.books.join(', ')}</span>}
        </span>
      </p>
      <p className="m-0 flex items-start gap-2 text-[13px]">
        <Clock aria-hidden size={16} className="mt-0.5 shrink-0 text-gold-deep" />
        <span>
          <b>{pick(k.daysLabel, lang)}</b>
          <br />
          {k.timeNote ? pick(k.timeNote, lang) : t('kajian_after', { prayers: k.after.map((p) => t(p)).join(' & ') })}
          <span className="block text-xs text-muted tabular-nums">{t('kajian_approx', { times: after })}</span>
        </span>
      </p>
      <p className="m-0 flex items-start gap-2 text-[13px]">
        <MapPin aria-hidden size={16} className="mt-0.5 shrink-0 text-gold-deep" />
        <span>{pick(k.location, lang)}</span>
      </p>
    </Card>
  );
}

export default function KajianPage() {
  const { t, lang } = useI18n();
  const app = useAppState();
  const [city, setCity] = useState<City>(app.city);
  const now = useNow(60 * 1000);
  const todayIdx = astDateParts(now).weekday;
  const [day, setDay] = useState<number>(todayIdx);

  // Jam perkiraan memakai jadwal shalat pada hari yang dipilih
  const times = useMemo(() => {
    const offset = day === ALL_DAYS ? 0 : (day - todayIdx + 7) % 7;
    const map = {} as Record<PrayerKey, string>;
    for (const p of prayerTimesFor(city, now, offset)) map[p.key] = p.label;
    return map;
  }, [city, day, todayIdx, now]);

  const list = useMemo(
    () =>
      KAJIAN.filter((k) => k.city === city && (day === ALL_DAYS || k.days.includes(day))).sort(
        (a, b) => PRAYER_ORDER.indexOf(a.after[0]) - PRAYER_ORDER.indexOf(b.after[0]),
      ),
    [city, day],
  );

  const dayOptions = [
    ...DAY_KEYS.map((key, i) => ({ value: i, label: i === todayIdx ? `${t(key)} · ${t('today')}` : t(key) })),
    { value: ALL_DAYS, label: t('kajian_all_days') },
  ];

  return (
    <div>
      <PageHeader title={t('kajian_title')} subtitle={t('kajian_sub')}>
        <SectionTabs
          label={t('menu_kajian_all')}
          tabs={[
            { to: '/kajian', label: t('tab_kajian_schedule') },
            { to: '/video-kajian', label: t('tab_kajian_video') },
          ]}
        />
        <CityToggle value={city} onChange={setCity} />
      </PageHeader>
      <Page>
        <Chips label={t('kajian_choose_day')} options={dayOptions} value={day} onChange={setDay} />

        <section>
          <SectionTitle right={<span className="text-xs font-semibold text-muted">{t('kajian_count', { n: list.length })}</span>}>
            {t(city === 'makkah' ? 'haram' : 'nabawi')}
          </SectionTitle>
          {list.length === 0 ? (
            <Card className="p-4 text-center text-[13px] text-muted">{t('kajian_empty')}</Card>
          ) : (
            <div className="flex flex-col gap-2.5">
              {list.map((k) => (
                <KajianCard key={k.id} k={k} times={times} isToday={day === todayIdx || (day === ALL_DAYS && k.days.includes(todayIdx))} />
              ))}
            </div>
          )}
        </section>

        <section>
          <SectionTitle>{t('kajian_tips')}</SectionTitle>
          <Card className="flex flex-col gap-2.5 p-4">
            {KAJIAN_TIPS[city].map((tip) => (
              <p key={tip.id} className="m-0 flex items-start gap-2 text-[13px] leading-snug">
                <Lightbulb aria-hidden size={16} className="mt-0.5 shrink-0 text-gold-deep" />
                {pick(tip, lang)}
              </p>
            ))}
            <div className="mt-1 flex flex-wrap gap-2">
              <Link to={`/live/${city}`} className="flex min-h-10 items-center rounded-xl bg-ink px-3.5 text-[13px] font-bold text-white">
                {t('kajian_watch_live')}
              </Link>
              <Link to="/peta" className="flex min-h-10 items-center rounded-xl border border-line bg-white px-3.5 text-[13px] font-bold text-ink">
                {t('kajian_gate_map')}
              </Link>
              {city === 'madinah' && (
                <a
                  href={KAJIAN_OFFICIAL_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-10 items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 text-[13px] font-bold text-ink"
                >
                  {t('kajian_official')} <ExternalLink aria-hidden size={14} />
                </a>
              )}
            </div>
          </Card>
        </section>

        <p className="m-0 mb-4 flex items-start gap-2 rounded-2xl bg-sand p-3.5 text-xs leading-snug text-muted">
          <Info aria-hidden size={16} className="mt-0.5 shrink-0" />
          {t('kajian_disclaimer')}
        </p>
      </Page>
    </div>
  );
}
