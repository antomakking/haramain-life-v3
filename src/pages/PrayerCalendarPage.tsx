import { useState } from 'react';
import { ahad } from '../lib/hari';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useI18n } from '../i18n';
import { useNow } from '../hooks/useNow';
import { hijriLabel } from '../lib/prayer';
import { computeDay, datePartsIn, resolveMethod, usePrayerLoc, usePrayerSettings, type RowKey } from '../lib/prayerLocation';
import { PageHeader } from '../components/PageHeader';
import { Page } from '../components/ui';
import type { TKey } from '../i18n';

const COLS: RowKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

export default function PrayerCalendarPage() {
  const { t, lang } = useI18n();
  const loc = usePrayerLoc();
  const settings = usePrayerSettings();
  const now = useNow(60000);
  const today = datePartsIn(loc.tz, now);
  const [ym, setYm] = useState({ y: today.y, m: today.m });
  const days = new Date(Date.UTC(ym.y, ym.m + 1, 0)).getUTCDate();
  const locale = lang === 'en' ? 'en-GB' : 'id-ID';
  const monthLabel = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(ym.y, ym.m, 15)));
  const shift = (d: number) => setYm(({ y, m }) => ({ y: m + d < 0 ? y - 1 : m + d > 11 ? y + 1 : y, m: (m + d + 12) % 12 }));

  const rows = Array.from({ length: days }, (_, i) => {
    const d = i + 1;
    const r = computeDay(loc, settings, ym.y, ym.m, d);
    const dz = r.find((x) => x.key === 'dhuhr')!.time;
    const wd = ahad(new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: loc.tz }).format(dz));
    const hp = hijriLabel(dz, lang, loc.tz, settings.hijriShift).split(' ');
    // Nama bulan Hijriah hanya pada baris pertama & awal bulan
    const hijri = d === 1 || hp[0] === '1' ? hp.slice(0, -2).join(' ') : hp[0];
    return { d, wd, hijri, isFri: new Date(Date.UTC(ym.y, ym.m, d)).getUTCDay() === 5, times: COLS.map((k) => r.find((x) => x.key === k)!.label) };
  });
  const isToday = (d: number) => ym.y === today.y && ym.m === today.m && d === today.d;

  return (
    <>
      <PageHeader title={t('pt_cal_title')} subtitle={`${loc.name} · ${t(`pt_m_${resolveMethod(loc, settings)}` as TKey)}`} />
      <Page>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => shift(-1)} aria-label={t('pt_prev_month')} className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-line bg-white text-pine">
            <ChevronLeft aria-hidden size={22} />
          </button>
          <h2 className="m-0 flex-1 text-center text-lg font-extrabold capitalize">{monthLabel}</h2>
          <button type="button" onClick={() => shift(1)} aria-label={t('pt_next_month')} className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-line bg-white text-pine">
            <ChevronRight aria-hidden size={22} />
          </button>
        </div>
        <div className="overflow-x-auto rounded-[20px] border border-line bg-white">
          <table className="w-full table-fixed border-collapse text-center text-[11.5px] tabular-nums">
            <thead>
              <tr className="bg-ink text-white">
                <th scope="col" className="w-[19%] px-1.5 py-2 text-left font-bold">{t('pt_date')}</th>
                {COLS.map((k) => (
                  <th key={k} scope="col" className="px-0 py-2 text-[10.5px] font-bold">
                    {t(k)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.d} className={`border-t border-line-soft ${isToday(r.d) ? 'bg-gold/25 font-extrabold' : r.isFri ? 'bg-mint/60' : ''}`} aria-current={isToday(r.d) ? 'date' : undefined}>
                  <th scope="row" className="px-1.5 py-1.5 text-left font-bold whitespace-nowrap">
                    {r.d} <span className="font-semibold text-muted">{r.wd}</span>
                    <span className="block truncate text-[10px] font-semibold text-pine">{r.hijri}</span>
                  </th>
                  {r.times.map((x, i) => (
                    <td key={COLS[i]} className={`px-0 py-1.5 ${COLS[i] === 'sunrise' ? 'text-muted' : ''}`}>
                      {x}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Page>
    </>
  );
}
