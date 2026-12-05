import { useMemo, useState, type FormEvent } from 'react';
import { ahad } from '../lib/hari';
import { Link } from 'react-router';
import { Cloud, CloudOff, Flame, Plus, Table2, Trash2, X } from 'lucide-react';
import { useI18n, type TKey } from '../i18n';
import { buckets, fmtPages, summarize, surahAyah, todayLocal, type Bucket, type Period, type TadarusLog } from '../lib/quran';
import { useQuran, type SyncState } from '../state/useQuran';
import { PageHeader } from '../components/PageHeader';
import { Card, DarkSegmented, Page, SectionTitle } from '../components/ui';

const BAR = '#2E7D55'; // divalidasi: kroma & kontras lolos di latar putih

const PERIOD_LABEL: Record<Period, TKey> = { day: 'tadarus_daily', week: 'tadarus_weekly', month: 'tadarus_monthly', year: 'tadarus_yearly' };
const CURRENT_LABEL: Record<Period, TKey> = { day: 'tadarus_today', week: 'tadarus_this_week', month: 'tadarus_this_month', year: 'tadarus_this_year' };
const AVG_LABEL: Record<Period, TKey> = { day: 'tadarus_avg_day', week: 'tadarus_avg_week', month: 'tadarus_avg_month', year: 'tadarus_avg_year' };

function bucketLabel(b: Bucket, period: Period, lang: string, short = false): string {
  const loc = lang === 'en' ? 'en-GB' : 'id-ID';
  if (period === 'day') return ahad(b.start.toLocaleDateString(loc, short ? { day: 'numeric' } : { weekday: 'short', day: 'numeric', month: 'short' }));
  if (period === 'week') {
    const end = new Date(b.start);
    end.setDate(end.getDate() + 6);
    const f = (d: Date) => d.toLocaleDateString(loc, { day: 'numeric', month: 'short' });
    return short ? b.start.toLocaleDateString(loc, { day: 'numeric', month: 'numeric' }) : `${f(b.start)} – ${f(end)}`;
  }
  if (period === 'month') return b.start.toLocaleDateString(loc, short ? { month: 'short' } : { month: 'long', year: 'numeric' });
  return String(b.start.getFullYear());
}

/** Grafik batang satu seri (halaman per periode) + garis rata-rata + tooltip per batang. */
function PagesChart({ data, period, avg }: { data: Bucket[]; period: Period; avg: number }) {
  const { t, lang } = useI18n();
  const [active, setActive] = useState<number | null>(null);
  const W = 340;
  const H = 170;
  const padL = 30;
  const padB = 22;
  const padT = 10;
  const max = Math.max(1, ...data.map((d) => d.pages), avg);
  const step = max <= 5 ? 1 : max <= 20 ? 5 : max <= 50 ? 10 : max <= 200 ? 50 : max <= 1000 ? 200 : 1000;
  const top = Math.ceil(max / step) * step;
  const ticks = Array.from({ length: Math.floor(top / step) + 1 }, (_, i) => i * step).filter((v, i, a) => a.length <= 6 || i % 2 === 0 || i === a.length - 1);
  const slot = (W - padL) / data.length;
  const bw = Math.min(24, slot * 0.62);
  const y = (v: number) => padT + (H - padT - padB) * (1 - v / top);
  const labelEvery = data.length > 12 ? 2 : 1;
  const sel = active !== null ? data[active] : null;

  return (
    <div className="relative">
      {avg > 0 && (
        <p className="m-0 mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-muted">
          <span aria-hidden className="inline-block h-px w-4 bg-gold-deep" />
          {t('tadarus_avg_short')} {fmtPages(avg, lang)} {t('tadarus_pages_unit')}
        </p>
      )}
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label={t('tadarus_chart_label', { period: t(PERIOD_LABEL[period]) })}>
        {ticks.map((v) => (
          <g key={v}>
            <line x1={padL} x2={W} y1={y(v)} y2={y(v)} stroke="#ECE6D9" strokeWidth={1} />
            <text x={padL - 6} y={y(v) + 3.5} textAnchor="end" fontSize={9.5} fill="#4A5D52">
              {v}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const x = padL + slot * i + (slot - bw) / 2;
          const h = Math.max(0, y(0) - y(d.pages));
          const r = Math.min(4, h);
          const isLast = i === data.length - 1;
          return (
            <g key={d.key}>
              {h > 0 && (
                <path
                  d={`M${x},${y(0)} V${y(0) - h + r} Q${x},${y(0) - h} ${x + r},${y(0) - h} H${x + bw - r} Q${x + bw},${y(0) - h} ${x + bw},${y(0) - h + r} V${y(0)} Z`}
                  fill={BAR}
                  opacity={active === null || active === i ? 1 : 0.45}
                />
              )}
              {(i % labelEvery === 0 || isLast) && (
                <text x={x + bw / 2} y={H - 6} textAnchor="middle" fontSize={9} fill="#4A5D52" fontWeight={isLast ? 800 : 500}>
                  {bucketLabel(d, period, lang, true)}
                </text>
              )}
              {/* Area sentuh lebih besar dari batang */}
              <rect
                x={padL + slot * i}
                y={padT}
                width={slot}
                height={H - padT - padB}
                fill="transparent"
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                onClick={() => setActive(active === i ? null : i)}
                style={{ cursor: 'pointer' }}
              />
            </g>
          );
        })}
        {avg > 0 && (
          <g pointerEvents="none">
            <line x1={padL} x2={W} y1={y(avg)} y2={y(avg)} stroke="#8A5E0A" strokeWidth={1} />
          </g>
        )}
        <line x1={padL} x2={W} y1={y(0)} y2={y(0)} stroke="#C9BFA8" strokeWidth={1} />
      </svg>
      {sel && (
        <div className="pointer-events-none absolute top-5 left-1/2 -translate-x-1/2 rounded-xl bg-ink px-3 py-2 text-center text-white shadow-lg">
          <p className="m-0 text-[11px] text-sub">{bucketLabel(sel, period, lang)}</p>
          <p className="m-0 text-sm font-extrabold">
            {fmtPages(sel.pages, lang)} {t('tadarus_pages_unit')}
            {sel.ayahs > 0 && <span className="font-semibold text-sub"> · {sel.ayahs} {t('tadarus_ayahs_unit')}</span>}
          </p>
        </div>
      )}
    </div>
  );
}

function Tile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <Card className="p-3.5">
      <p className="m-0 text-[11px] font-bold text-muted">{label}</p>
      <p className="m-0 mt-0.5 text-[22px] font-extrabold tracking-tight tabular-nums">{value}</p>
      {sub && <p className="m-0 text-[11px] text-muted">{sub}</p>}
    </Card>
  );
}

function SyncNote({ sync, onRetry }: { sync: SyncState; onRetry: () => void }) {
  const { t } = useI18n();
  if (sync === 'synced' || sync === 'syncing')
    return (
      <p className="m-0 flex items-center gap-1.5 text-[11px] font-semibold text-pine">
        <Cloud aria-hidden size={14} /> {t(sync === 'synced' ? 'tadarus_synced' : 'tadarus_syncing')}
      </p>
    );
  if (sync === 'local')
    return (
      <p className="m-0 flex items-center gap-1.5 text-[11px] text-muted">
        <CloudOff aria-hidden size={14} className="shrink-0" />
        <span>
          {t('tadarus_local')}{' '}
          <Link to="/masuk?next=%2Fquran%2Ftadarus" className="font-bold text-leaf underline">
            {t('login')}
          </Link>
        </span>
      </p>
    );
  return (
    <p className="m-0 flex items-center gap-1.5 text-[11px] text-live">
      <CloudOff aria-hidden size={14} className="shrink-0" />
      <span>
        {t(sync === 'no-table' ? 'tadarus_no_table' : 'tadarus_sync_error')}{' '}
        <button type="button" onClick={onRetry} className="cursor-pointer border-0 bg-transparent p-0 font-bold text-leaf underline">
          {t('retry')}
        </button>
      </span>
    </p>
  );
}

function ManualForm({ onSave, onClose }: { onSave: (pages: number, day: string) => void; onClose: () => void }) {
  const { t } = useI18n();
  const [pages, setPages] = useState('');
  const [day, setDay] = useState(todayLocal());
  const n = Number(pages.replace(',', '.'));
  const ok = n > 0 && n <= 604 && day <= todayLocal();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (ok) onSave(n, day);
  };
  return (
    <Card className="p-4">
      <form onSubmit={submit} className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="m-0 text-base font-extrabold">{t('tadarus_manual')}</h3>
          <button type="button" onClick={onClose} aria-label={t('close')} className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-line bg-white">
            <X aria-hidden size={18} />
          </button>
        </div>
        <p className="m-0 -mt-1 text-xs text-muted">{t('tadarus_manual_hint')}</p>
        <div className="flex flex-wrap gap-2">
          {[
            [1, t('tadarus_q_1page')],
            [10, t('tadarus_q_half')],
            [20, t('tadarus_q_juz')],
          ].map(([v, l]) => (
            <button
              key={String(v)}
              type="button"
              onClick={() => setPages(String(v))}
              className={`min-h-10 cursor-pointer rounded-xl border px-3 text-xs font-bold ${Number(pages) === v ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink'}`}
            >
              {l}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-bold">{t('tadarus_pages_label')}</span>
            <input value={pages} onChange={(e) => setPages(e.target.value.replace(/[^0-9.,]/g, '').slice(0, 5))} inputMode="decimal" required className="rounded-xl border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-pine" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-bold">{t('tadarus_date')}</span>
            <input type="date" value={day} max={todayLocal()} onChange={(e) => setDay(e.target.value)} required className="rounded-xl border border-line bg-white px-3 py-2 text-sm outline-none focus:border-pine" />
          </label>
        </div>
        <button type="submit" disabled={!ok} className="min-h-11 cursor-pointer rounded-xl border-0 bg-ink text-sm font-extrabold text-white disabled:opacity-50">
          {t('tadarus_save')}
        </button>
      </form>
    </Card>
  );
}

function logText(l: TadarusLog, t: ReturnType<typeof useI18n>['t']): string {
  if (l.source === 'manual' || !l.from_ayah || !l.to_ayah) return t('tadarus_manual_entry');
  const a = surahAyah(l.from_ayah);
  const b = surahAyah(l.to_ayah);
  return a.surah === b.surah ? `${a.name} ${a.ayah}–${b.ayah}` : `${a.name} ${a.ayah} – ${b.name} ${b.ayah}`;
}

export default function TadarusPage() {
  const { t, lang } = useI18n();
  const { store, sync, addManual, removeLog, retrySync } = useQuran();
  const [period, setPeriod] = useState<Period>('day');
  const [showTable, setShowTable] = useState(false);
  const [adding, setAdding] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const data = useMemo(() => buckets(store.logs, period), [store.logs, period]);
  const sum = useMemo(() => summarize(store.logs), [store.logs]);
  const current = data[data.length - 1];
  // Rata-rata per ember sejak catatan pertama yang masuk rentang grafik
  const firstIdx = data.findIndex((b) => b.pages > 0);
  const rangeAvg = firstIdx >= 0 ? data.slice(firstIdx).reduce((a, b) => a + b.pages, 0) / (data.length - firstIdx) : 0;
  const nf = (n: number) => fmtPages(n, lang);
  const logs = [...store.logs].sort((a, b) => (b.read_on + b.created_at).localeCompare(a.read_on + a.created_at));

  return (
    <div>
      <PageHeader title={t('tadarus_title')} subtitle={t('tadarus_sub')}>
        <DarkSegmented<Period>
          label={t('tadarus_period')}
          value={period}
          onChange={setPeriod}
          options={(['day', 'week', 'month', 'year'] as Period[]).map((p) => ({ value: p, label: t(PERIOD_LABEL[p]) }))}
        />
      </PageHeader>
      <Page>
        <SyncNote sync={sync} onRetry={retrySync} />

        <div className="grid grid-cols-2 gap-2.5">
          <Tile label={t(CURRENT_LABEL[period])} value={`${nf(current.pages)} ${t('tadarus_pages_unit')}`} sub={current.ayahs ? `${current.ayahs} ${t('tadarus_ayahs_unit')}` : undefined} />
          <Tile label={t(AVG_LABEL[period])} value={`${nf(rangeAvg)} ${t('tadarus_pages_unit')}`} sub={t('tadarus_in_range', { n: data.length - Math.max(0, firstIdx) })} />
        </div>

        <Card className="p-3.5">
          <div className="mb-1 flex items-center justify-between">
            <h2 className="m-0 text-sm font-extrabold">{t('tadarus_chart_title', { period: t(PERIOD_LABEL[period]).toLowerCase() })}</h2>
            <button
              type="button"
              onClick={() => setShowTable(!showTable)}
              aria-pressed={showTable}
              className="flex min-h-9 cursor-pointer items-center gap-1 rounded-lg border border-line bg-white px-2.5 text-[11px] font-bold text-muted"
            >
              <Table2 aria-hidden size={14} /> {t(showTable ? 'tadarus_show_chart' : 'tadarus_show_table')}
            </button>
          </div>
          {showTable ? (
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="text-left text-muted">
                  <th className="py-1.5 font-bold">{t('tadarus_period')}</th>
                  <th className="py-1.5 text-right font-bold">{t('tadarus_pages_label')}</th>
                  <th className="py-1.5 text-right font-bold">{t('tadarus_ayahs_label')}</th>
                </tr>
              </thead>
              <tbody>
                {[...data].reverse().map((b) => (
                  <tr key={b.key} className="border-t border-line-soft">
                    <td className="py-1.5">{bucketLabel(b, period, lang)}</td>
                    <td className="py-1.5 text-right font-bold tabular-nums">{nf(b.pages)}</td>
                    <td className="py-1.5 text-right tabular-nums">{b.ayahs || '–'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <PagesChart data={data} period={period} avg={rangeAvg} />
          )}
        </Card>

        <section>
          <SectionTitle>{t('tadarus_overall')}</SectionTitle>
          <Card className="grid grid-cols-2 gap-x-3 gap-y-3 p-4">
            {[
              [t('tadarus_total_pages'), `${nf(sum.totalPages)}`],
              [t('tadarus_khatam'), new Intl.NumberFormat(lang === 'en' ? 'en' : 'id-ID', { maximumFractionDigits: 2 }).format(sum.khatam)],
              [t('tadarus_avg_day'), `${nf(sum.avgPerDay)} ${t('tadarus_pages_unit')}`],
              [t('tadarus_avg_week'), `${nf(sum.avgPerWeek)} ${t('tadarus_pages_unit')}`],
              [t('tadarus_avg_month'), `${nf(sum.avgPerMonth)} ${t('tadarus_pages_unit')}`],
              [t('tadarus_active_days'), String(sum.activeDays)],
              [t('tadarus_total_ayahs'), String(sum.totalAyahs)],
              [t('tadarus_best_streak'), t('tadarus_days', { n: sum.bestStreak })],
            ].map(([l, v]) => (
              <div key={l}>
                <p className="m-0 text-[11px] font-bold text-muted">{l}</p>
                <p className="m-0 text-base font-extrabold tabular-nums">{v}</p>
              </div>
            ))}
          </Card>
          {sum.streak > 0 && (
            <p className="m-0 mt-2 flex items-center gap-1.5 text-xs font-bold text-gold-deep">
              <Flame aria-hidden size={15} /> {t('tadarus_streak', { n: sum.streak })}
            </p>
          )}
          {sum.firstDay && <p className="m-0 mt-1 text-[11px] text-muted">{t('tadarus_since', { d: new Date(`${sum.firstDay}T12:00`).toLocaleDateString(lang === 'en' ? 'en-GB' : 'id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) })}</p>}
        </section>

        {adding ? (
          <ManualForm
            onClose={() => setAdding(false)}
            onSave={(p, d) => {
              addManual(p, d);
              setAdding(false);
            }}
          />
        ) : (
          <button type="button" onClick={() => setAdding(true)} className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-gold text-sm font-extrabold text-ink">
            <Plus aria-hidden size={18} /> {t('tadarus_manual')}
          </button>
        )}

        <section>
          <SectionTitle>{t('tadarus_history')}</SectionTitle>
          {logs.length === 0 ? (
            <Card className="p-4 text-center text-[13px] leading-snug text-muted">
              {t('tadarus_empty')}{' '}
              <Link to="/quran" className="font-bold text-leaf underline">
                {t('tadarus_open_quran')}
              </Link>
            </Card>
          ) : (
            <Card className="divide-y divide-line-soft overflow-hidden">
              {(showAll ? logs : logs.slice(0, 20)).map((l) => (
                <div key={l.id} className="flex items-center gap-3 px-3.5 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="m-0 truncate text-[13px] font-bold">{logText(l, t)}</p>
                    <p className="m-0 text-[11px] text-muted">
                      {ahad(new Date(`${l.read_on}T12:00`).toLocaleDateString(lang === 'en' ? 'en-GB' : 'id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }))}
                      {l.ayahs ? ` · ${l.ayahs} ${t('tadarus_ayahs_unit')}` : ''}
                    </p>
                  </div>
                  <span className="text-sm font-extrabold tabular-nums">
                    {nf(l.pages)} <span className="text-[11px] font-semibold text-muted">{t('tadarus_pages_unit')}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => window.confirm(t('tadarus_delete_confirm')) && removeLog(l)}
                    aria-label={t('tadarus_delete')}
                    className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-line bg-white text-live"
                  >
                    <Trash2 aria-hidden size={15} />
                  </button>
                </div>
              ))}
            </Card>
          )}
          {logs.length > 20 && !showAll && (
            <button type="button" onClick={() => setShowAll(true)} className="mt-2 w-full cursor-pointer border-0 bg-transparent text-xs font-bold text-leaf underline">
              {t('tadarus_show_all', { n: logs.length })}
            </button>
          )}
        </section>
        <div className="h-2" />
      </Page>
    </div>
  );
}
