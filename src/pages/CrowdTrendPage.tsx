import { useState } from 'react';
import { Link } from 'react-router';
import { pick, useI18n, type TKey } from '../i18n';
import { useAppState } from '../state/AppState';
import { WEEKLY_TREND_DATA } from '../data/weeklyTrend';
import { astDateParts } from '../lib/prayer';
import { ramadanNight } from '../lib/crowd';
import { PageHeader } from '../components/PageHeader';
import { Card, CityToggle, Page, SectionTitle } from '../components/ui';

const PRAYERS: { key: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'; label: TKey }[] = [
  { key: 'fajr', label: 'fajr' },
  { key: 'dhuhr', label: 'dhuhr' },
  { key: 'asr', label: 'asr' },
  { key: 'maghrib', label: 'maghrib' },
  { key: 'isha', label: 'isha' },
];

const ID_SHORT = ['Ahad', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export default function CrowdTrendPage() {
  const { t, lang } = useI18n();
  const { city } = useAppState();
  const [day, setDay] = useState(() => astDateParts(new Date()).weekday);
  const isMakkah = city === 'makkah';
  const val = (d: (typeof WEEKLY_TREND_DATA)[number]) => (isMakkah ? d.makkahAvg : d.madinahAvg);
  const sel = WEEKLY_TREND_DATA[day];
  const prayers = isMakkah ? sel.makkahPrayers : sel.madinahPrayers;
  const sorted = [...WEEKLY_TREND_DATA].sort((a, b) => val(a) - val(b));
  const mosque = t(isMakkah ? 'haram' : 'nabawi');

  return (
    <>
      <PageHeader title={t('trend_title')} subtitle={t('trend_sub')}>
        <CityToggle />
      </PageHeader>
      <Page>
        {ramadanNight(city, new Date()) > 0 && <p className="m-0 rounded-2xl bg-cream px-4 py-3 text-[13px] leading-normal font-semibold">{t('trend_ramadan')}</p>}
        <Card className="p-4">
          <SectionTitle right={<span className="text-xs font-semibold text-muted">{mosque}</span>}>{t('trend_per_day')}</SectionTitle>
          <div role="radiogroup" aria-label={t('trend_per_day')} className="grid h-[200px] grid-cols-7 items-end gap-2">
            {WEEKLY_TREND_DATA.map((d, i) => {
              const on = i === day;
              const v = val(d);
              return (
                <button
                  key={d.dayKey}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  aria-label={`${pick(d.dayShort, lang)} ${v}%`}
                  onClick={() => setDay(i)}
                  className="flex h-full cursor-pointer flex-col items-center justify-end gap-1.5 border-0 bg-transparent p-0"
                >
                  <span className="text-[11px] font-extrabold">{v}</span>
                  <span className={`w-full rounded-t-lg rounded-b ${on ? 'bg-gold' : 'bg-pine'}`} style={{ height: `${Math.round(v * 1.5)}px` }} />
                  <span className={`text-[11px] font-bold ${on ? 'text-gold-deep' : 'text-muted'}`}>{lang === 'en' ? d.dayShort.en : ID_SHORT[i]}</span>
                </button>
              );
            })}
          </div>
        </Card>

        <section aria-live="polite" className="rounded-[20px] bg-ink p-4 text-white">
          <p className="m-0 text-[11px] font-extrabold tracking-wide text-gold">{(lang === 'en' ? sel.dayFull.en : sel.dayShort.id).toUpperCase()}</p>
          <p className="m-0 mt-1 text-[26px] font-extrabold">{val(sel)}%</p>
          <p className="m-0 mt-1 text-[13px] leading-normal text-sub">{pick(sel.note, lang)}</p>
        </section>

        <section>
          <SectionTitle>{t('trend_per_prayer')}</SectionTitle>
          <Card className="flex flex-col gap-2.5 p-4">
            {PRAYERS.map((p) => (
              <div key={p.key} className="flex items-center gap-3">
                <span className="w-16 shrink-0 text-[13px] font-bold">{t(p.label)}</span>
                <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-line" aria-hidden>
                  <span className="block h-2.5 rounded-full bg-pine" style={{ width: `${prayers[p.key]}%` }} />
                </span>
                <span className="w-10 text-right text-[13px] font-extrabold tabular-nums">{prayers[p.key]}%</span>
              </div>
            ))}
          </Card>
        </section>

        <div className="grid grid-cols-2 gap-2.5">
          <Card className="p-3.5">
            <p className="m-0 text-xs font-semibold text-muted">{t('trend_quietest')}</p>
            <p className="m-0 mt-1 text-[17px] font-extrabold">{pick(sorted[0].dayShort, lang)}</p>
          </Card>
          <Card className="p-3.5">
            <p className="m-0 text-xs font-semibold text-muted">{t('trend_busiest')}</p>
            <p className="m-0 mt-1 text-[17px] font-extrabold">{pick(sorted[sorted.length - 1].dayShort, lang)}</p>
          </Card>
        </div>
        <Link to="/estimasi" className="flex h-12 items-center justify-center rounded-2xl bg-gold text-sm font-extrabold text-ink">
          {t('trend_plan')}
        </Link>
      </Page>
    </>
  );
}
