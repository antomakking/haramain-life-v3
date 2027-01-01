import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowRight, BookOpenCheck, Check, ChevronDown, ExternalLink, HeartHandshake, Lightbulb, MapPin, PartyPopper, RotateCcw, SkipForward, Sun, Undo2, type LucideIcon } from 'lucide-react';
import { pick, useI18n, type TKey } from '../i18n';
import type { Bacaan } from '../data/belajar';
import type { HaidSection } from '../data/pendampingHaid';
import type { Bi, Mulai, Nusuk, PendampingCounter, PendampingStep } from '../data/pendamping';
import { usePendamping, type PendampingKind, type PendampingRun } from '../lib/pendamping';
import { useHaid } from '../lib/pendampingHaid';
import { useWakeLock } from '../lib/wakeLock';
import { PageHeader } from './PageHeader';
import { BacaanBox } from './BacaanBox';
import { Card, Page } from './ui';
import { KaabaIcon } from './KaabaIcon';
import { trackEvent, type EventName } from '../lib/analytics';

export interface PendampingConfig {
  kind: PendampingKind;
  Icon: LucideIcon;
  /** Daftar langkah, bisa bergantung jenis haji atau titik mulai umrah. */
  steps: (nusuk: Nusuk | null, mulai: Mulai | null) => PendampingStep[];
  /** Pilihan jenis haji sebelum mulai. */
  nusukOptions?: { id: Nusuk; title: Bi; desc: Bi }[];
  /** Pilihan titik mulai (umrah pertama dari miqat / umrah kedua dari Makkah). */
  mulaiOptions?: { id: Mulai; title: Bi; desc: Bi }[];
  /** Panduan jamaah haid, dan alasan suatu langkah ditahan selama haid. */
  haid?: { guide: HaidSection[]; hold: (stepId: string, counts: Record<string, number>) => Bi | null };
  text: {
    title: TKey;
    sub: TKey;
    startTitle: TKey;
    intro: TKey;
    duration: TKey;
    start: TKey;
    doneCount: TKey;
    overview: TKey;
    finishBtn: TKey;
    statusDone: TKey;
    congrats: TKey;
    congratsSub: TKey;
    resetConfirm: TKey;
    again: TKey;
    after: TKey;
  };
  ucapan: Bacaan;
  /** Kutipan dalil keutamaan di kartu selesai. */
  keutamaan?: Bi;
  after: Bi[];
  events: { start: EventName; step: EventName; done: EventName };
}

const HUKUM_STYLE = {
  rukun: 'bg-ink text-white',
  wajib: 'bg-gold text-ink',
  sunnah: 'border border-line text-muted',
  persiapan: 'bg-mint text-pine',
} as const;
const HUKUM_KEY: Record<PendampingStep['hukum'], TKey> = {
  rukun: 'belajar_rukun',
  wajib: 'belajar_wajib',
  sunnah: 'belajar_sunnah',
  persiapan: 'pu_persiapan',
};
const COUNTER_TEXT: Record<PendampingCounter['kind'], { nth: TKey; done: TKey; tap: TKey; need: TKey }> = {
  thawaf: { nth: 'pu_round_nth', done: 'pu_counter_done_thawaf', tap: 'pu_tap_thawaf', need: 'pu_need_thawaf' },
  sai: { nth: 'pu_lap_nth', done: 'pu_counter_done_sai', tap: 'pu_tap_sai', need: 'pu_need_sai' },
  lempar: { nth: 'ph_throw_nth', done: 'ph_counter_done_throw', tap: 'ph_tap_throw', need: 'ph_need_throw' },
};

function isOptional(c: PendampingCounter, nusuk: Nusuk | null) {
  return c.optional === true || (Array.isArray(c.optional) && !!nusuk && c.optional.includes(nusuk));
}

function formatDuration(ms: number, t: (k: TKey) => string) {
  const min = Math.max(1, Math.round(ms / 60000));
  const d = Math.floor(min / 1440);
  const h = Math.floor((min % 1440) / 60);
  const m = min % 60;
  if (d > 0) return `${d} ${t('day')} ${h} ${t('hour')}`;
  return `${h > 0 ? `${h} ${t('hour')} ` : ''}${m} ${t('minute')}`;
}

/** Penghitung putaran thawaf / lintasan sa'i / lemparan jumrah. */
function Counter({ c, value, onChange, optional }: { c: PendampingCounter; value: number; onChange: (n: number) => void; optional: boolean }) {
  const { t } = useI18n();
  const tx = COUNTER_TEXT[c.kind];
  const done = value >= 7;
  const nth = Math.min(value + 1, 7);
  const tap = () => {
    if (done) return;
    onChange(value + 1);
    try {
      navigator.vibrate?.(25);
    } catch {
      /* abaikan */
    }
  };
  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={tap}
        disabled={done}
        aria-label={done ? t(tx.done) : `${t(tx.nth)} ${nth}`}
        className={`relative flex h-[148px] w-[148px] cursor-pointer flex-col items-center justify-center rounded-full border-0 transition-transform active:scale-95 disabled:cursor-default ${
          done ? 'bg-gold text-ink' : 'bg-[radial-gradient(circle_at_50%_35%,#2A5A43_0%,#1D3529_70%)] text-white'
        }`}
      >
        {Array.from({ length: 7 }, (_, i) => {
          const a = (i / 7) * Math.PI * 2 - Math.PI / 2;
          return (
            <span
              key={i}
              aria-hidden
              className={`absolute h-2.5 w-2.5 rounded-full ${i < value ? (done ? 'bg-ink' : 'bg-gold') : done ? 'bg-ink/25' : 'bg-white/20'}`}
              style={{ left: `calc(50% + ${Math.cos(a) * 62}px - 5px)`, top: `calc(50% + ${Math.sin(a) * 62}px - 5px)` }}
            />
          );
        })}
        {done ? (
          <Check aria-hidden size={52} strokeWidth={2.6} />
        ) : (
          <>
            <span className="text-[11px] font-bold tracking-wide text-sub uppercase">{t(tx.nth)}</span>
            <span className="text-[44px] leading-none font-extrabold tabular-nums">
              {nth}
              <span className="text-lg text-sub">/7</span>
            </span>
          </>
        )}
      </button>
      <p aria-live="polite" className="m-0 text-center text-[13px] font-bold">
        {done ? t(tx.done) : c.kind === 'sai' ? t(nth % 2 === 1 ? 'pu_safa_marwah' : 'pu_marwah_safa') : t(tx.tap)}
      </p>
      {!done && c.kind === 'sai' && <p className="m-0 -mt-2 text-center text-[11px] text-sub">{t(tx.tap)}</p>}
      {optional && !done && <p className="m-0 -mt-1 text-center text-[11px] text-gold">{t('ph_counter_optional')}</p>}
      {value > 0 && (
        <button
          type="button"
          onClick={() => onChange(value - 1)}
          className="flex cursor-pointer items-center gap-1 rounded-full border border-ink-edge bg-transparent px-3 py-1 text-[11px] font-bold text-sub"
        >
          <Undo2 aria-hidden size={13} /> {t('pu_undo')}
        </button>
      )}
    </div>
  );
}

function Counters({ step, run, onCount }: { step: PendampingStep; run: PendampingRun; onCount: (key: string, n: number) => void }) {
  const { lang } = useI18n();
  const list = step.counters ?? [];
  const firstOpen = Math.max(0, list.findIndex((c) => (run.counts[c.key] ?? 0) < 7));
  const [sel, setSel] = useState<number | null>(null);
  const active = list[sel ?? firstOpen] ?? list[0];
  if (!active) return null;
  return (
    <div className="flex flex-col items-center gap-3 rounded-[20px] bg-ink px-4 pt-4 pb-3.5 text-white">
      {list.length > 1 && (
        <div role="tablist" className="flex w-full gap-1.5">
          {list.map((c, i) => {
            const v = run.counts[c.key] ?? 0;
            const on = c.key === active.key;
            return (
              <button
                key={c.key}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setSel(i)}
                className={`flex min-h-10 flex-1 cursor-pointer flex-col items-center justify-center rounded-xl border px-1 text-[11px] leading-tight font-bold ${
                  on ? 'border-gold bg-gold/15 text-white' : 'border-ink-edge bg-transparent text-sub'
                }`}
              >
                <span className="truncate">{c.label ? pick(c.label, lang) : ''}</span>
                <span className={`tabular-nums ${v >= 7 ? 'text-gold' : ''}`}>{v >= 7 ? '✓ 7/7' : `${v}/7`}</span>
              </button>
            );
          })}
        </div>
      )}
      <Counter
        key={active.key}
        c={active}
        value={run.counts[active.key] ?? 0}
        optional={isOptional(active, run.nusuk)}
        onChange={(n) => {
          onCount(active.key, n);
          // Pindah otomatis ke penghitung berikutnya setelah 7
          if (n >= 7) setSel(null);
        }}
      />
    </div>
  );
}

function StepDetail({ step, run, counting, onCheck, onCount }: {
  step: PendampingStep;
  run: PendampingRun;
  /** Sedang menghitung tawaf/sai: layar dijaga tetap menyala. */
  counting: boolean;
  onCheck: (i: number) => void;
  onCount: (key: string, n: number) => void;
}) {
  const { t, lang } = useI18n();
  const checked = run.checks[step.id] ?? [];
  const [tipsOpen, setTipsOpen] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      {step.counters && <Counters key={step.id} step={step} run={run} onCount={onCount} />}
      <WakeToggle active={counting} />

      <div>
        <p className="m-0 mb-2 text-xs font-extrabold tracking-wide text-muted uppercase">{t('pu_checklist')}</p>
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {step.checks.map((c, i) => {
            if (c.nusuk && (!run.nusuk || !c.nusuk.includes(run.nusuk))) return null;
            const on = checked.includes(i);
            return (
              <li key={c.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  onClick={() => onCheck(i)}
                  className={`flex w-full cursor-pointer items-start gap-3 rounded-2xl border p-3 text-left text-[13px] leading-snug transition-colors ${
                    on ? 'border-pine/30 bg-mint text-pine' : 'border-line bg-white text-ink'
                  }`}
                >
                  <span
                    aria-hidden
                    className={`mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-md ${on ? 'bg-pine text-white' : 'border-2 border-line'}`}
                  >
                    {on && <Check size={14} strokeWidth={3} />}
                  </span>
                  <span className={on ? 'font-semibold' : ''}>{pick(c, lang)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {step.link && (
        <Link to={step.link.to} className="flex items-center gap-2 rounded-2xl border border-gold/40 bg-[#FBF0D6] p-3 text-[13px] font-bold text-gold-deep">
          <ExternalLink aria-hidden size={16} /> <span className="flex-1">{pick(step.link.label, lang)}</span> <ArrowRight aria-hidden size={16} />
        </Link>
      )}

      {step.bacaan && step.bacaan.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="m-0 text-xs font-extrabold tracking-wide text-muted uppercase">{t('pu_bacaan')}</p>
          {step.bacaan.map((b) => (
            <BacaanBox key={b.latin} b={b} />
          ))}
        </div>
      )}

      {(step.tips || step.dalil) && (
        <div className="overflow-hidden rounded-2xl border border-line bg-white">
          <button
            type="button"
            onClick={() => setTipsOpen(!tipsOpen)}
            aria-expanded={tipsOpen}
            className="flex w-full cursor-pointer items-center gap-2 border-0 bg-transparent p-3 text-left text-[13px] font-bold text-ink"
          >
            <Lightbulb aria-hidden size={16} className="text-gold-deep" />
            <span className="flex-1">{t('pu_tips')}</span>
            <ChevronDown aria-hidden size={18} className={`text-muted transition-transform ${tipsOpen ? 'rotate-180' : ''}`} />
          </button>
          {tipsOpen && (
            <div className="flex flex-col gap-2 border-t border-line-soft px-3 pt-2.5 pb-3 text-[13px] leading-snug">
              {step.tips?.map((tip) => (
                <p key={tip.id} className="m-0">
                  • {pick(tip, lang)}
                </p>
              ))}
              {step.dalil && (
                <p className="m-0 rounded-xl bg-sand p-2.5 text-xs text-muted">
                  <b className="text-ink">{t('pu_dalil')}:</b> {pick(step.dalil, lang)}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Pilihan tunggal di atas kartu gelap (jenis haji, titik mulai umrah). */
function OptionGroup<T extends string>({ label, options, value, onChange }: { label: string; options: { id: T; title: Bi; desc: Bi }[]; value: T | null; onChange: (v: T) => void }) {
  const { lang } = useI18n();
  return (
    <div role="radiogroup" aria-label={label} className="relative mt-4 flex flex-col gap-2">
      <p className="m-0 text-xs font-extrabold tracking-wide text-sub uppercase">{label}</p>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.id)}
            className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-3 text-left ${on ? 'border-gold bg-gold/10' : 'border-ink-edge bg-transparent'}`}
          >
            <span aria-hidden className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${on ? 'border-gold' : 'border-ink-edge'}`}>
              {on && <span className="h-2.5 w-2.5 rounded-full bg-gold" />}
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-extrabold text-white">{pick(o.title, lang)}</span>
              <span className="block text-xs leading-snug text-sub">{pick(o.desc, lang)}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Sakelar layar tetap menyala di bawah penghitung tawaf/sai. */
function WakeToggle({ active }: { active: boolean }) {
  const { t } = useI18n();
  const { status, enabled, setEnabled } = useWakeLock(active);
  if (!active) return null;
  if (status === 'unsupported') return <p className="m-0 flex items-start gap-2 rounded-2xl bg-sand p-3 text-xs leading-snug text-muted"><Sun aria-hidden size={16} className="shrink-0" /> {t('wake_unsupported')}</p>;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={() => setEnabled(!enabled)}
      className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-line bg-white p-3 text-left text-ink"
    >
      <Sun aria-hidden size={20} className={`shrink-0 ${status === 'on' ? 'text-gold-deep' : 'text-muted'}`} />
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-bold">{t('wake_title')}</span>
        <span className="block text-xs leading-snug text-muted">{t(!enabled ? 'wake_off' : status === 'blocked' ? 'wake_blocked' : 'wake_on')}</span>
      </span>
      <span aria-hidden className={`flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${enabled ? 'justify-end bg-pine' : 'justify-start bg-line'}`}>
        <span className="h-5 w-5 rounded-full bg-white" />
      </span>
    </button>
  );
}

/** Pilihan "Saya sedang haid" beserta panduannya. */
function HaidCard({ guide, on, onChange, onRestartTawaf }: { guide: HaidSection[]; on: boolean; onChange: (v: boolean) => void; onRestartTawaf?: () => void }) {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <section className={`overflow-hidden rounded-2xl border bg-white ${on ? 'border-gold' : 'border-line'}`}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center gap-3 border-0 bg-transparent p-3.5 text-left text-ink"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] bg-mint text-pine">
          <HeartHandshake aria-hidden size={20} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-extrabold">{t(on ? 'haid_active' : 'haid_ask')}</span>
          <span className="block text-xs text-muted">{t(on ? (open ? 'haid_close' : 'haid_open') : 'haid_ask_sub')}</span>
        </span>
        <ChevronDown aria-hidden size={18} className={`shrink-0 text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="flex flex-col gap-4 border-t border-line-soft p-3.5">
          <div>
            <h3 className="m-0 text-base font-extrabold">{t('haid_title')}</h3>
            <p className="m-0 mt-1 text-[13px] leading-relaxed text-muted">{t('haid_lead')}</p>
          </div>
          {guide.map((s) => (
            <div key={s.id}>
              <h4 className={`m-0 mb-2 text-[13px] font-extrabold ${s.id === 'tunda' || s.id === 'pulang' ? 'text-gold-deep' : 'text-pine'}`}>{pick(s.title, lang)}</h4>
              <ul className="m-0 flex list-disc flex-col gap-2 pl-4 text-[13px] leading-snug">
                {s.items.map((it) => (
                  <li key={it.text.id}>
                    {pick(it.text, lang)}
                    {it.ref && <span className="mt-0.5 block text-[11px] text-muted">{pick(it.ref, lang)}</span>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
      {(on || open) && (
        <div className="flex flex-col gap-2 border-t border-line-soft p-3.5">
          <button
            type="button"
            onClick={() => {
              onChange(!on);
              setOpen(false);
            }}
            className={`min-h-11 cursor-pointer rounded-2xl border-0 px-3 text-[13px] font-extrabold ${on ? 'bg-ink text-white' : 'bg-gold text-ink'}`}
          >
            {t(on ? 'haid_done' : 'haid_enable')}
          </button>
          {on && onRestartTawaf && (
            <button type="button" onClick={onRestartTawaf} className="min-h-11 cursor-pointer rounded-2xl border border-line bg-white px-3 text-[13px] font-bold text-ink">
              {t('haid_restart_tawaf')}
            </button>
          )}
          <p className="m-0 text-center text-[11px] text-muted">{t('haid_private')}</p>
        </div>
      )}
    </section>
  );
}

function StartView({ cfg, count, initialMulai, haidCard, onStart }: {
  cfg: PendampingConfig;
  count: number;
  initialMulai: Mulai | null;
  haidCard: ReactNode;
  onStart: (nusuk: Nusuk | null, mulai: Mulai | null) => void;
}) {
  const { t, lang } = useI18n();
  const [nusuk, setNusuk] = useState<Nusuk | null>(cfg.nusukOptions?.[0]?.id ?? null);
  const [mulai, setMulai] = useState<Mulai | null>(initialMulai ?? cfg.mulaiOptions?.[0]?.id ?? null);
  const steps = cfg.steps(nusuk, mulai);
  const Icon = cfg.Icon;
  return (
    <>
      <section className="relative overflow-hidden rounded-[22px] bg-ink p-5 text-white">
        <KaabaIcon className="pointer-events-none absolute -right-6 -bottom-8 h-40 w-40 text-gold/10" strokeWidth={0.8} />
        <span className="relative flex h-14 w-14 items-center justify-center rounded-[18px] bg-gold text-ink">
          <Icon aria-hidden size={28} />
        </span>
        <h2 className="relative m-0 mt-3 text-xl font-extrabold">{t(cfg.text.startTitle)}</h2>
        <p className="relative m-0 mt-1.5 text-[13px] leading-relaxed text-sub">{t(cfg.text.intro)}</p>
        <p className="relative m-0 mt-2 text-xs font-bold text-gold">{t(cfg.text.duration)}</p>

        {cfg.nusukOptions && <OptionGroup label={t('ph_choose_nusuk')} options={cfg.nusukOptions} value={nusuk} onChange={setNusuk} />}
        {cfg.mulaiOptions && <OptionGroup label={t('pu_choose_start')} options={cfg.mulaiOptions} value={mulai} onChange={setMulai} />}

        <button
          type="button"
          onClick={() => onStart(nusuk, mulai)}
          className="relative mt-4 flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-gold text-[15px] font-extrabold text-ink"
        >
          {t(cfg.text.start)} <ArrowRight aria-hidden size={18} />
        </button>
        {count > 0 && <p className="relative m-0 mt-3 text-center text-xs text-sub">{t(cfg.text.doneCount, { n: count })}</p>}
      </section>

      {haidCard}

      <Card className="p-4">
        <p className="m-0 mb-3 text-xs font-extrabold tracking-wide text-muted uppercase">{t(cfg.text.overview)}</p>
        <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
          {steps.map((s, i) => (
            <li key={s.id} className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-mint text-xs font-extrabold text-pine">{i + 1}</span>
              <span className="min-w-0">
                {s.when && <span className="block text-[11px] font-extrabold text-gold-deep">{pick(s.when, lang)}</span>}
                <span className="block text-[13px] font-bold">{pick(s.title, lang)}</span>
                <span className="block text-xs text-muted">{pick(s.where, lang)}</span>
              </span>
            </li>
          ))}
        </ol>
      </Card>
    </>
  );
}

function FinishView({ cfg, run, onAgain, onReview }: { cfg: PendampingConfig; run: PendampingRun; onAgain: (mulai?: Mulai) => void; onReview: () => void }) {
  const { t, lang } = useI18n();
  const ms = run.startedAt && run.finishedAt ? new Date(run.finishedAt).getTime() - new Date(run.startedAt).getTime() : 0;
  return (
    <>
      <section className="relative overflow-hidden rounded-[22px] bg-ink px-5 pt-6 pb-5 text-center text-white">
        <KaabaIcon className="pointer-events-none absolute -bottom-10 -left-8 h-44 w-44 text-gold/10" strokeWidth={0.8} />
        <span className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gold text-ink shadow-[0_0_0_8px_rgba(226,178,76,0.18)]">
          <PartyPopper aria-hidden size={30} />
        </span>
        <h2 className="relative m-0 mt-4 text-[21px] leading-tight font-extrabold">{t(cfg.text.congrats)}</h2>
        <p className="relative m-0 mt-2 text-[13px] leading-relaxed text-sub">{t(cfg.text.congratsSub)}</p>
        <p dir="rtl" lang="ar" className="relative m-0 mt-4 font-arabic text-[26px] leading-[1.8] text-gold">
          {cfg.ucapan.arabic}
        </p>
        <p className="relative m-0 text-xs font-semibold text-white italic">{cfg.ucapan.latin}</p>
        <p className="relative m-0 mt-0.5 text-xs text-sub">{pick(cfg.ucapan.meaning, lang)}</p>
        {cfg.keutamaan && <p className="relative m-0 mt-3 rounded-xl bg-ink-2 px-3 py-2 text-xs leading-snug text-white">{pick(cfg.keutamaan, lang)}</p>}
        {ms > 0 && (
          <p className="relative m-0 mt-4 inline-flex rounded-full bg-ink-2 px-3 py-1 text-xs font-bold text-gold">
            {t('pu_duration_done', { d: formatDuration(ms, t) })}
          </p>
        )}
      </section>

      <Card className="p-4">
        <p className="m-0 mb-2.5 text-xs font-extrabold tracking-wide text-muted uppercase">{t(cfg.text.after)}</p>
        <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
          {cfg.after.map((s) => (
            <li key={s.id} className="flex gap-2.5 text-[13px] leading-snug">
              <Check aria-hidden size={16} className="mt-0.5 shrink-0 text-pine" strokeWidth={2.6} />
              <span>{pick(s, lang)}</span>
            </li>
          ))}
        </ul>
      </Card>

      <div className="grid grid-cols-2 gap-2.5">
        <Link to={`/jurnal?catat=${cfg.kind}${run.nusuk ? `&rincian=${run.nusuk}` : ''}`} className="flex min-h-12 items-center justify-center gap-1.5 rounded-2xl bg-gold px-3 text-center text-[13px] font-extrabold text-ink">
          <BookOpenCheck aria-hidden size={17} /> {t('pu_journal')}
        </Link>
        <button type="button" onClick={onReview} className="min-h-12 cursor-pointer rounded-2xl border border-line bg-white px-3 text-[13px] font-bold text-ink">
          {t('pu_review')}
        </button>
      </div>
      {cfg.mulaiOptions && (
        <button
          type="button"
          onClick={() => onAgain('makkah')}
          className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-ink px-3 text-[13px] font-extrabold text-white"
        >
          <RotateCcw aria-hidden size={16} className="text-gold" /> {t('pu_again_makkah')}
        </button>
      )}
      <button type="button" onClick={() => onAgain()} className="flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border-0 bg-transparent text-[13px] font-bold text-leaf">
        <RotateCcw aria-hidden size={15} /> {t(cfg.text.again)}
      </button>
    </>
  );
}

export function PendampingView({ cfg }: { cfg: PendampingConfig }) {
  const { t, lang } = useI18n();
  const { store, start, setStep, skip, toggleCheck, setCount, finish, reset } = usePendamping(cfg.kind);
  const run = store.run;
  const STEPS = useMemo(() => cfg.steps(run.nusuk, run.mulai), [cfg, run.nusuk, run.mulai]);
  const [view, setView] = useState<number | null>(null);
  const [reviewing, setReviewing] = useState(false);
  const [nextMulai, setNextMulai] = useState<Mulai | null>(null);
  const [haidPref, setHaid] = useHaid();
  const haid = !!cfg.haid && haidPref;

  const started = !!run.startedAt;
  const finished = !!run.finishedAt;
  const current = Math.min(run.step, STEPS.length - 1);
  const shown = Math.min(view ?? current, STEPS.length - 1);
  const step = STEPS[shown];
  const next = STEPS[shown + 1];
  const isCurrent = shown === current && !finished;
  const pending = (step.counters ?? []).filter((c) => !isOptional(c, run.nusuk) && (run.counts[c.key] ?? 0) < 7);
  // Langkah yang sudah lewat (dikerjakan sebelum haid) tidak ditahan
  const hold = haid && !finished && shown >= current ? (cfg.haid?.hold(step.id, run.counts) ?? null) : null;
  const counting = isCurrent && !hold && pending.some((c) => c.kind !== 'lempar');
  const doneSteps = finished ? STEPS.length : current;
  const pct = Math.round((doneSteps / STEPS.length) * 100);
  const nusukTitle = (cfg.nusukOptions?.find((o) => o.id === run.nusuk) ?? (run.mulai === 'makkah' ? cfg.mulaiOptions?.find((o) => o.id === run.mulai) : undefined))?.title;
  const thawaf = run.counts.thawaf ?? 0;
  const haidCard = cfg.haid && !finished && (
    <HaidCard key={String(haid)} guide={cfg.haid.guide} on={haid} onChange={setHaid} onRestartTawaf={started && thawaf > 0 && thawaf < 7 ? () => setCount('thawaf', 0) : undefined} />
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [shown, finished]);

  const advance = () => {
    trackEvent(cfg.events.step, { step: step.id });
    if (next) {
      setStep(shown + 1);
      setView(null);
    } else {
      finish();
      if (cfg.haid) setHaid(false);
      trackEvent(cfg.events.done, run.nusuk ? { nusuk: run.nusuk } : {});
      setView(null);
      setReviewing(false);
    }
  };

  const doSkip = () => {
    if (next) {
      skip(step.id, shown + 1);
      setView(null);
    } else {
      skip(step.id, shown);
      finish();
      trackEvent(cfg.events.done, run.nusuk ? { nusuk: run.nusuk } : {});
    }
  };

  const confirmReset = () => {
    if (window.confirm(t(cfg.text.resetConfirm))) {
      reset();
      setNextMulai(null);
      setView(null);
      setReviewing(false);
    }
  };

  const begin = (nusuk: Nusuk | null, mulai: Mulai | null) => {
    start(cfg.steps(nusuk, mulai).length, nusuk, mulai);
    trackEvent(cfg.events.start, nusuk ? { nusuk } : {});
    setView(null);
    setReviewing(false);
  };

  return (
    <>
      <PageHeader title={t(cfg.text.title)} subtitle={t(cfg.text.sub)}>
        {started && (
          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="font-bold text-white">
                {finished ? t(cfg.text.statusDone) : t('pu_step_of', { n: current + 1, total: STEPS.length })}
                {nusukTitle && <span className="ml-1.5 font-semibold text-sub">· {pick(nusukTitle, lang)}</span>}
              </span>
              <span className="font-extrabold text-gold tabular-nums">{pct}%</span>
            </div>
            <div className="flex gap-1" aria-hidden>
              {STEPS.map((s, i) => (
                <span key={s.id} className={`h-1.5 flex-1 rounded-full ${i < doneSteps ? 'bg-gold' : i === current && !finished ? 'bg-gold/45' : 'bg-white/15'}`} />
              ))}
            </div>
          </div>
        )}
      </PageHeader>
      <Page>
        {!started && <StartView cfg={cfg} count={store.history.length} initialMulai={nextMulai} haidCard={haidCard} onStart={begin} />}

        {started && finished && !reviewing && (
          <FinishView
            cfg={cfg}
            run={run}
            onAgain={(mulai) => {
              setNextMulai(mulai ?? null);
              reset();
            }}
            onReview={() => {
              setReviewing(true);
              setView(0);
            }}
          />
        )}

        {started && (!finished || reviewing) && (
          <>
            {(view !== null && view !== current) || (finished && reviewing) ? (
              <button
                type="button"
                onClick={() => {
                  setView(null);
                  setReviewing(false);
                }}
                className="flex cursor-pointer items-center justify-between gap-2 rounded-2xl border border-gold/40 bg-[#FBF0D6] px-3.5 py-2.5 text-left text-xs font-bold text-gold-deep"
              >
                <span>{t('pu_viewing')}</span>
                <span className="flex items-center gap-1 whitespace-nowrap">
                  {t(finished ? 'pu_back_finish' : 'pu_back_current')} <ArrowRight aria-hidden size={14} />
                </span>
              </button>
            ) : null}

            {haid && haidCard}

            {/* Langkah yang sedang dibuka */}
            <section className="flex flex-col gap-3.5 rounded-[22px] border border-line bg-[linear-gradient(160deg,#FFFFFF_45%,#FBF0D6_100%)] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold tracking-wide ${isCurrent ? 'bg-gold text-ink' : 'bg-mint text-pine'}`}>
                  {hold ? t('haid_held') : isCurrent ? t('pu_now') : run.skipped.includes(step.id) ? t('ph_step_skipped') : shown < current || finished ? t('pu_step_done') : t('pu_step_later')} · {shown + 1}/
                  {STEPS.length}
                </span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${HUKUM_STYLE[step.hukum]}`}>{t(HUKUM_KEY[step.hukum])}</span>
              </div>
              <div>
                {step.when && <p className="m-0 mb-1 text-xs font-extrabold text-pine">{pick(step.when, lang)}</p>}
                <h2 className="m-0 text-[20px] leading-tight font-extrabold">{pick(step.title, lang)}</h2>
                <p className="m-0 mt-1.5 flex items-start gap-1.5 text-xs font-semibold text-gold-deep">
                  <MapPin aria-hidden size={14} className="mt-px shrink-0" /> {pick(step.where, lang)}
                </p>
                <p className="m-0 mt-2 text-[13px] leading-relaxed text-muted">{pick(step.intro, lang)}</p>
              </div>
              {hold ? (
                <p className="m-0 rounded-2xl border border-gold/40 bg-[#FBF0D6] p-3.5 text-[13px] leading-relaxed font-semibold text-ink">{pick(hold, lang)}</p>
              ) : (
                <StepDetail step={step} run={run} counting={counting} onCheck={(i) => toggleCheck(step.id, i)} onCount={setCount} />
              )}
            </section>

            {isCurrent && hold && step.id === 'shalat' && (
              <button
                type="button"
                onClick={doSkip}
                className="flex min-h-[52px] cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-ink px-4 text-[15px] font-extrabold text-white"
              >
                {t('haid_skip_salat')} <ArrowRight aria-hidden size={18} className="text-gold" />
              </button>
            )}

            {isCurrent && !hold && (
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={advance}
                  disabled={pending.length > 0}
                  className="flex min-h-[52px] cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-ink px-4 text-[15px] font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {next ? t('pu_next_btn') : t(cfg.text.finishBtn)} <ArrowRight aria-hidden size={18} className="text-gold" />
                </button>
                {pending.length > 0 && <p className="m-0 text-center text-xs text-muted">{t(COUNTER_TEXT[pending[0].kind].need)}</p>}
                {step.skippable && (
                  <button
                    type="button"
                    onClick={doSkip}
                    className="flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-line bg-white text-[13px] font-bold text-ink"
                  >
                    <SkipForward aria-hidden size={16} className="text-gold-deep" /> {pick(step.skippable, lang)}
                  </button>
                )}
              </div>
            )}

            {!haid && haidCard}

            {/* Tuntunan berikutnya */}
            {next && (
              <button
                type="button"
                onClick={() => setView(shown + 1)}
                className="flex cursor-pointer items-center gap-3 rounded-2xl border border-line bg-white p-3.5 text-left"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] bg-mint text-sm font-extrabold text-pine">{shown + 2}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[10px] font-extrabold tracking-wide text-muted uppercase">
                    {t('pu_next')}
                    {next.when && ` · ${pick(next.when, lang)}`}
                  </span>
                  <span className="block text-sm font-extrabold text-ink">{pick(next.title, lang)}</span>
                  <span className="block truncate text-xs text-muted">{pick(next.where, lang)}</span>
                </span>
                <ArrowRight aria-hidden size={18} className="shrink-0 text-muted" />
              </button>
            )}

            {/* Semua langkah */}
            <Card className="p-4">
              <p className="m-0 mb-3 text-xs font-extrabold tracking-wide text-muted uppercase">{t('pu_all_steps')}</p>
              <ol className="m-0 flex list-none flex-col p-0">
                {STEPS.map((s, i) => {
                  const done = i < doneSteps;
                  const skipped = run.skipped.includes(s.id);
                  const now = i === current && !finished;
                  return (
                    <li key={s.id} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                            skipped ? 'border-2 border-line bg-sand text-muted' : done ? 'bg-pine text-white' : now ? 'bg-gold text-ink ring-4 ring-gold/25' : 'border-2 border-line bg-white text-muted'
                          }`}
                        >
                          {skipped ? <SkipForward aria-hidden size={12} /> : done ? <Check aria-hidden size={14} strokeWidth={3} /> : i + 1}
                        </span>
                        {i < STEPS.length - 1 && <span className={`my-0.5 w-0.5 flex-1 ${done ? 'bg-pine/40' : 'bg-line'}`} />}
                      </div>
                      <button
                        type="button"
                        onClick={() => setView(i)}
                        className={`mb-3 min-w-0 flex-1 cursor-pointer rounded-xl border-0 px-2 py-1 text-left ${i === shown ? 'bg-sand' : 'bg-transparent'}`}
                      >
                        {s.when && <span className="block text-[10px] font-extrabold text-gold-deep">{pick(s.when, lang)}</span>}
                        <span className={`block text-[13px] ${now ? 'font-extrabold' : 'font-bold'} ${done || now ? 'text-ink' : 'text-muted'} ${skipped ? 'line-through' : ''}`}>
                          {pick(s.title, lang)}
                        </span>
                        <span className="block truncate text-[11px] text-muted">{pick(s.where, lang)}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </Card>

            {!finished && (
              <button
                type="button"
                onClick={confirmReset}
                className="flex min-h-10 cursor-pointer items-center justify-center gap-1.5 border-0 bg-transparent text-xs font-bold text-muted"
              >
                <RotateCcw aria-hidden size={14} /> {t('pu_reset')}
              </button>
            )}
          </>
        )}
      </Page>
    </>
  );
}
