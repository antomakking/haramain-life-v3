import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { ArrowRight, Check, ChevronDown, Footprints, Info, Tent, ShieldAlert } from 'lucide-react';
import { pick, useI18n } from '../i18n';
import { LARANGAN_IHRAM, LARANGAN_NOTE, PANDUAN, type Ibadah, type Langkah } from '../data/belajar';
import { PageHeader } from '../components/PageHeader';
import { Card, DarkSegmented, Page } from '../components/ui';
import { trackEvent } from '../lib/analytics';
import { loadBelajarDone } from '../lib/belajarProgress';
import { EVT_PROGRESS_SYNCED, notifyProgressChanged } from '../lib/progressSync';
import { BacaanBox } from '../components/BacaanBox';
import { MemberMore, useIsMember } from '../components/MemberMore';
import { PREVIEW } from '../seo/detail';

type Tab = 'langkah' | 'rukun' | 'larangan';


function StepCard({ step, n, last, open, done, locked, member, onToggle, onDone }: {
  step: Langkah;
  /** Isi langkah hanya untuk anggota (tamu melihat judul & ringkasan). */
  locked: boolean;
  member: boolean;
  n: number;
  last: boolean;
  open: boolean;
  done: boolean;
  onToggle: () => void;
  onDone: () => void;
}) {
  const { t, lang } = useI18n();
  const hukumStyle = { rukun: 'bg-ink text-white', wajib: 'bg-gold text-ink', sunnah: 'border border-line text-muted' } as const;
  return (
    <li className="flex gap-3">
      {/* Garis waktu */}
      <div className="flex flex-col items-center">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${
            done ? 'bg-pine text-white' : 'border-2 border-pine bg-white text-pine'
          }`}
        >
          {done ? <Check aria-hidden size={18} strokeWidth={3} /> : n}
        </span>
        {!last && <span className="w-0.5 flex-1 bg-line" />}
      </div>

      <Card className="mb-3 min-w-0 flex-1 overflow-hidden">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className="flex w-full cursor-pointer items-start gap-2 border-0 bg-transparent p-3.5 text-left text-ink"
        >
          <span className="min-w-0 flex-1">
            {step.when && <span className="block text-[11px] font-extrabold text-gold-deep">{pick(step.when, lang)}</span>}
            <span className="block text-[15px] leading-snug font-extrabold">{pick(step.title, lang)}</span>
            <span className="mt-0.5 block text-xs leading-snug text-muted">{pick(step.summary, lang)}</span>
          </span>
          <ChevronDown aria-hidden size={20} className={`mt-1 shrink-0 text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>

        {open && locked && (
          <div className="border-t border-line-soft p-3">
            <MemberMore />
          </div>
        )}
        {open && !locked && (
          <div className="flex flex-col gap-3 border-t border-line-soft px-3.5 pt-3 pb-3.5">
            {step.hukum && (
              <span className={`self-start rounded-full px-2 py-0.5 text-[10px] font-extrabold ${hukumStyle[step.hukum]}`}>
                {t(`belajar_${step.hukum}`)}
              </span>
            )}
            <ul className="m-0 flex list-disc flex-col gap-1.5 pl-4 text-[13px] leading-snug">
              {step.points.map((p) => (
                <li key={p.id}>{pick(p, lang)}</li>
              ))}
            </ul>
            {step.bacaan?.map((b) => <BacaanBox key={b.latin} b={b} />)}
            {member && (
              <button
                type="button"
                onClick={onDone}
                aria-pressed={done}
                className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl text-[13px] font-bold ${
                  done ? 'border border-pine bg-mint text-pine' : 'border-0 bg-ink text-white'
                }`}
              >
                <Check aria-hidden size={16} />
                {t(done ? 'belajar_done' : 'belajar_mark_done')}
              </button>
            )}
          </div>
        )}
      </Card>
    </li>
  );
}

export default function BelajarPage() {
  const { jenis } = useParams();
  const { t, lang } = useI18n();
  const kind: Ibadah | null = jenis === 'haji' || jenis === 'umrah' ? jenis : null;
  const [tab, setTab] = useState<Tab>('langkah');
  const [open, setOpen] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>(() => (kind ? loadBelajarDone(kind) : []));
  const member = useIsMember();

  // Ganti jenis (haji ⇄ umrah) → muat progres masing-masing
  useEffect(() => {
    if (!kind) return;
    setDone(loadBelajarDone(kind));
    setOpen(PANDUAN[kind].steps[0].id);
    setTab('langkah');
  }, [kind]);

  // Progres dimuat dari akun / dihapus saat keluar
  useEffect(() => {
    if (!kind) return;
    const on = () => setDone(loadBelajarDone(kind));
    window.addEventListener(EVT_PROGRESS_SYNCED, on);
    return () => window.removeEventListener(EVT_PROGRESS_SYNCED, on);
  }, [kind]);

  if (!kind) return <Navigate to="/belajar/umrah" replace />;
  const g = PANDUAN[kind];
  const total = g.steps.length;
  const count = g.steps.filter((s) => done.includes(s.id)).length;

  const toggleDone = (id: string) => {
    const next = done.includes(id) ? done.filter((x) => x !== id) : [...done, id];
    setDone(next);
    try {
      localStorage.setItem(`haramain_belajar_${kind}`, JSON.stringify(next));
    } catch {
      /* penyimpanan tidak tersedia */
    }
    notifyProgressChanged(`haramain_belajar_${kind}`);
    if (!done.includes(id)) {
      trackEvent('belajar_step_done', { jenis: kind, step: id });
      // Buka langkah berikutnya yang belum selesai
      const idx = g.steps.findIndex((s) => s.id === id);
      const nextStep = g.steps.slice(idx + 1).find((s) => !next.includes(s.id));
      setOpen(nextStep ? nextStep.id : null);
    }
  };

  return (
    <div>
      <PageHeader title={pick(g.title, lang)} subtitle={t('belajar_sub')}>
        <div className="flex flex-col gap-1.5 rounded-2xl bg-ink-2 p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-sub">
            <span>{t('belajar_progress')}</span>
            <span className="font-extrabold text-gold tabular-nums">
              {count}/{total}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-ink-line" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={count}>
            <div className="h-full rounded-full bg-gold transition-[width]" style={{ width: `${(count / total) * 100}%` }} />
          </div>
        </div>
        <DarkSegmented<Tab>
          label={t('belajar_sections')}
          value={tab}
          onChange={setTab}
          options={[
            { value: 'langkah', label: t('belajar_tab_steps') },
            { value: 'rukun', label: t('belajar_tab_rukun') },
            { value: 'larangan', label: t('belajar_tab_larangan') },
          ]}
        />
      </PageHeader>

      <Page>
        {tab === 'langkah' && (
          <>
            <p className="m-0 text-[13px] leading-relaxed text-muted">{pick(g.intro, lang)}</p>
            <Link to={kind === 'umrah' ? '/pendamping-umrah' : '/pendamping-haji'} className="flex items-center gap-3 rounded-2xl bg-ink p-3.5 text-white">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-gold text-ink">
                  {kind === 'umrah' ? <Footprints aria-hidden size={22} /> : <Tent aria-hidden size={22} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-extrabold">{t(kind === 'umrah' ? 'pu_open' : 'ph_open')}</span>
                  <span className="block text-xs text-sub">{t(kind === 'umrah' ? 'pu_home_desc' : 'ph_home_desc')}</span>
                </span>
                <ArrowRight aria-hidden size={18} className="shrink-0 text-gold" />
              </Link>
            <ol className="m-0 list-none p-0">
              {g.steps.map((s, i) => (
                <StepCard
                  key={s.id}
                  step={s}
                  n={i + 1}
                  last={i === total - 1}
                  open={open === s.id}
                  done={done.includes(s.id)}
                  locked={!member && i >= PREVIEW.belajarSteps}
                  member={member}
                  onToggle={() => setOpen(open === s.id ? null : s.id)}
                  onDone={() => toggleDone(s.id)}
                />
              ))}
            </ol>
            {count === total && (
              <Card className="flex flex-col items-center gap-2 border-pine bg-mint p-4 text-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-pine text-white">
                  <Check aria-hidden size={22} strokeWidth={3} />
                </span>
                <p className="m-0 text-[15px] font-extrabold text-pine">{t(kind === 'haji' ? 'learn_done_haji' : 'learn_done_umrah')}</p>
                <p className="m-0 text-xs text-muted">{t('belajar_complete_next')}</p>
                <Link
                  to={kind === 'umrah' ? '/pendamping-umrah' : '/pendamping-haji'}
                  className="mt-1 flex items-center gap-1.5 rounded-xl bg-pine px-4 py-2 text-[13px] font-bold text-white"
                >
                  {t(kind === 'umrah' ? 'pu_open' : 'ph_open')} <ArrowRight aria-hidden size={15} />
                </Link>
              </Card>
            )}
          </>
        )}

        {tab === 'rukun' && (
          <>
            {([
              ['belajar_rukun_title', 'belajar_rukun_desc', g.rukun, 'bg-ink text-white'],
              ['belajar_wajib_title', 'belajar_wajib_desc', g.wajib, 'bg-gold text-ink'],
            ] as const).map(([title, desc, items, numStyle]) => (
              <Card key={title} className="flex flex-col gap-2.5 p-4">
                <div>
                  <h2 className="m-0 text-base font-extrabold">{t(title, { ibadah: pick(g.title, lang).replace(/^(Belajar|Learn) /, '') })}</h2>
                  <p className="m-0 mt-0.5 text-xs text-muted">{t(desc)}</p>
                </div>
                <ol className="m-0 flex list-none flex-col gap-2 p-0">
                  {items.map((r, i) => (
                    <li key={r.id} className="flex items-center gap-2.5 text-[13px] font-semibold">
                      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${numStyle}`}>{i + 1}</span>
                      {pick(r, lang)}
                    </li>
                  ))}
                </ol>
              </Card>
            ))}
            <p className="m-0 flex items-start gap-2 rounded-2xl bg-sand p-3.5 text-xs leading-snug text-muted">
              <Info aria-hidden size={16} className="mt-0.5 shrink-0" />
              {pick(g.note, lang)}
            </p>
          </>
        )}

        {tab === 'larangan' && (
          <>
            <Card className="flex flex-col gap-2.5 p-4">
              <h2 className="m-0 text-base font-extrabold">{t('belajar_larangan_title')}</h2>
              <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                {LARANGAN_IHRAM.map((l) => (
                  <li key={l.id} className="flex items-start gap-2.5 text-[13px] leading-snug">
                    <ShieldAlert aria-hidden size={17} className="mt-0.5 shrink-0 text-live" />
                    {pick(l, lang)}
                  </li>
                ))}
              </ul>
            </Card>
            <p className="m-0 flex items-start gap-2 rounded-2xl bg-sand p-3.5 text-xs leading-snug text-muted">
              <Info aria-hidden size={16} className="mt-0.5 shrink-0" />
              {pick(LARANGAN_NOTE, lang)}
            </p>
          </>
        )}
        <Link
          to="/panduan"
          className="flex items-center justify-between gap-2 rounded-2xl border border-line bg-white p-3.5 text-[13px] font-bold text-leaf no-underline"
        >
          Panduan: doa thawaf & sa'i, niat umroh, Raudhah, perlengkapan
          <ArrowRight aria-hidden size={16} className="shrink-0" />
        </Link>
        <div className="h-2" />
      </Page>
    </div>
  );
}
