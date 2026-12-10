import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Check, ChevronDown, Lightbulb, MapPin, PartyPopper, RotateCcw, Undo2, BookOpenCheck, Footprints } from 'lucide-react';
import { pick, useI18n, type TKey } from '../i18n';
import { PENDAMPING_UMRAH as STEPS, SETELAH_UMRAH, UCAPAN_SELESAI, type PendampingStep } from '../data/pendampingUmrah';
import { usePendampingUmrah, type UmrahRun } from '../lib/pendampingUmrah';
import { PageHeader } from '../components/PageHeader';
import { BacaanBox } from '../components/BacaanBox';
import { Card, Page } from '../components/ui';
import { KaabaIcon } from '../components/KaabaIcon';
import { trackEvent } from '../lib/analytics';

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

function formatDuration(ms: number, t: (k: TKey) => string) {
  const min = Math.max(1, Math.round(ms / 60000));
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h > 0 ? `${h} ${t('hour')} ` : ''}${m} ${t('minute')}`;
}

/** Penghitung putaran thawaf / lintasan sa'i. */
function Counter({ kind, value, onChange }: { kind: 'thawaf' | 'sai'; value: number; onChange: (n: number) => void }) {
  const { t } = useI18n();
  const done = value >= 7;
  const sai = kind === 'sai';
  // Lintasan ganjil: Shafa → Marwah; genap: Marwah → Shafa
  const lap = Math.min(value + 1, 7);
  const dir = lap % 2 === 1 ? t('pu_safa_marwah') : t('pu_marwah_safa');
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
    <div className="flex flex-col items-center gap-3 rounded-[20px] bg-ink px-4 pt-4 pb-3.5 text-white">
      <button
        type="button"
        onClick={tap}
        disabled={done}
        aria-label={done ? t(sai ? 'pu_counter_done_sai' : 'pu_counter_done_thawaf') : `${t(sai ? 'pu_lap' : 'pu_round')} ${lap}`}
        className={`relative flex h-[148px] w-[148px] cursor-pointer flex-col items-center justify-center rounded-full border-0 transition-transform active:scale-95 disabled:cursor-default ${
          done ? 'bg-gold text-ink' : 'bg-[radial-gradient(circle_at_50%_35%,#2A5A43_0%,#1D3529_70%)] text-white'
        }`}
      >
        {/* Cincin 7 titik */}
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
            <span className="text-[11px] font-bold tracking-wide text-sub uppercase">{t(sai ? 'pu_lap_nth' : 'pu_round_nth')}</span>
            <span className="text-[44px] leading-none font-extrabold tabular-nums">
              {lap}
              <span className="text-lg text-sub">/7</span>
            </span>
          </>
        )}
      </button>
      <p aria-live="polite" className="m-0 text-center text-[13px] font-bold">
        {done ? t(sai ? 'pu_counter_done_sai' : 'pu_counter_done_thawaf') : sai ? dir : t('pu_tap_thawaf')}
      </p>
      {!done && sai && <p className="m-0 -mt-2 text-center text-[11px] text-sub">{t('pu_tap_sai')}</p>}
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

function StepDetail({ step, run, onCheck, onCount }: {
  step: PendampingStep;
  run: UmrahRun;
  onCheck: (i: number) => void;
  onCount: (n: number) => void;
}) {
  const { t, lang } = useI18n();
  const checked = run.checks[step.id] ?? [];
  const [tipsOpen, setTipsOpen] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      {step.counter && <Counter kind={step.counter} value={run[step.counter]} onChange={onCount} />}

      <div>
        <p className="m-0 mb-2 text-xs font-extrabold tracking-wide text-muted uppercase">{t('pu_checklist')}</p>
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {step.checks.map((c, i) => {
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

function StartView({ count, onStart }: { count: number; onStart: () => void }) {
  const { t, lang } = useI18n();
  return (
    <>
      <section className="relative overflow-hidden rounded-[22px] bg-ink p-5 text-white">
        <KaabaIcon aria-hidden className="pointer-events-none absolute -right-6 -bottom-8 h-40 w-40 text-gold/10" strokeWidth={0.8} />
        <span className="relative flex h-14 w-14 items-center justify-center rounded-[18px] bg-gold text-ink">
          <Footprints aria-hidden size={28} />
        </span>
        <h2 className="relative m-0 mt-3 text-xl font-extrabold">{t('pu_start_title')}</h2>
        <p className="relative m-0 mt-1.5 text-[13px] leading-relaxed text-sub">{t('pu_intro')}</p>
        <p className="relative m-0 mt-2 text-xs font-bold text-gold">{t('pu_duration')}</p>
        <button
          type="button"
          onClick={onStart}
          className="relative mt-4 flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-gold text-[15px] font-extrabold text-ink"
        >
          {t('pu_start')} <ArrowRight aria-hidden size={18} />
        </button>
        {count > 0 && <p className="relative m-0 mt-3 text-center text-xs text-sub">{t('pu_done_count', { n: count })}</p>}
      </section>

      <Card className="p-4">
        <p className="m-0 mb-3 text-xs font-extrabold tracking-wide text-muted uppercase">{t('pu_overview')}</p>
        <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
          {STEPS.map((s, i) => (
            <li key={s.id} className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-mint text-xs font-extrabold text-pine">{i + 1}</span>
              <span className="min-w-0">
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

function FinishView({ run, onAgain, onReview }: { run: UmrahRun; onAgain: () => void; onReview: () => void }) {
  const { t, lang } = useI18n();
  const ms = run.startedAt && run.finishedAt ? new Date(run.finishedAt).getTime() - new Date(run.startedAt).getTime() : 0;
  return (
    <>
      <section className="relative overflow-hidden rounded-[22px] bg-ink px-5 pt-6 pb-5 text-center text-white">
        <KaabaIcon aria-hidden className="pointer-events-none absolute -bottom-10 -left-8 h-44 w-44 text-gold/10" strokeWidth={0.8} />
        <span className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gold text-ink shadow-[0_0_0_8px_rgba(226,178,76,0.18)]">
          <PartyPopper aria-hidden size={30} />
        </span>
        <h2 className="relative m-0 mt-4 text-[21px] leading-tight font-extrabold">{t('pu_congrats')}</h2>
        <p className="relative m-0 mt-2 text-[13px] leading-relaxed text-sub">{t('pu_congrats_sub')}</p>
        <p dir="rtl" lang="ar" className="relative m-0 mt-4 font-arabic text-[26px] leading-[1.8] text-gold">
          {UCAPAN_SELESAI.arabic}
        </p>
        <p className="relative m-0 text-xs font-semibold text-white italic">{UCAPAN_SELESAI.latin}</p>
        <p className="relative m-0 mt-0.5 text-xs text-sub">{pick(UCAPAN_SELESAI.meaning, lang)}</p>
        {ms > 0 && (
          <p className="relative m-0 mt-4 inline-flex rounded-full bg-ink-2 px-3 py-1 text-xs font-bold text-gold">
            {t('pu_duration_done', { d: formatDuration(ms, t) })}
          </p>
        )}
      </section>

      <Card className="p-4">
        <p className="m-0 mb-2.5 text-xs font-extrabold tracking-wide text-muted uppercase">{t('pu_after')}</p>
        <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
          {SETELAH_UMRAH.map((s) => (
            <li key={s.id} className="flex gap-2.5 text-[13px] leading-snug">
              <Check aria-hidden size={16} className="mt-0.5 shrink-0 text-pine" strokeWidth={2.6} />
              <span>{pick(s, lang)}</span>
            </li>
          ))}
        </ul>
      </Card>

      <div className="grid grid-cols-2 gap-2.5">
        <Link to="/jurnal" className="flex min-h-12 items-center justify-center gap-1.5 rounded-2xl bg-gold px-3 text-center text-[13px] font-extrabold text-ink">
          <BookOpenCheck aria-hidden size={17} /> {t('pu_journal')}
        </Link>
        <button type="button" onClick={onReview} className="min-h-12 cursor-pointer rounded-2xl border border-line bg-white px-3 text-[13px] font-bold text-ink">
          {t('pu_review')}
        </button>
      </div>
      <button type="button" onClick={onAgain} className="flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border-0 bg-transparent text-[13px] font-bold text-leaf">
        <RotateCcw aria-hidden size={15} /> {t('pu_again')}
      </button>
    </>
  );
}

export default function PendampingUmrahPage() {
  const { t, lang } = useI18n();
  const { store, start, setStep, toggleCheck, setCount, finish, reset } = usePendampingUmrah();
  const run = store.run;
  const [view, setView] = useState<number | null>(null);
  const [reviewing, setReviewing] = useState(false);

  const started = !!run.startedAt;
  const finished = !!run.finishedAt;
  const current = Math.min(run.step, STEPS.length - 1);
  const shown = view ?? current;
  const step = STEPS[shown];
  const next = STEPS[shown + 1];
  const isCurrent = shown === current && !finished;
  const needCount = step.counter ? run[step.counter] < 7 : false;
  const doneSteps = finished ? STEPS.length : current;
  const pct = Math.round((doneSteps / STEPS.length) * 100);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [shown, finished]);

  const advance = () => {
    trackEvent('umrah_step_done', { step: step.id });
    if (next) {
      setStep(shown + 1);
      setView(null);
    } else {
      finish();
      trackEvent('umrah_done', {});
      setView(null);
      setReviewing(false);
    }
  };

  const confirmReset = () => {
    if (window.confirm(t('pu_reset_confirm'))) {
      reset();
      setView(null);
      setReviewing(false);
    }
  };

  return (
    <>
      <PageHeader title={t('pu_title')} subtitle={t('pu_sub')}>
        {started && (
          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between text-xs">
              <span className="font-bold text-white">{finished ? t('pu_status_done') : t('pu_step_of', { n: current + 1, total: STEPS.length })}</span>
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
        {!started && (
          <StartView
            count={store.history.length}
            onStart={() => {
              start();
              trackEvent('umrah_start', {});
            }}
          />
        )}

        {started && finished && !reviewing && (
          <FinishView
            run={run}
            onAgain={() => {
              start();
              setView(null);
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

            {/* Langkah yang sedang dibuka */}
            <section className="flex flex-col gap-3.5 rounded-[22px] border border-line bg-[linear-gradient(160deg,#FFFFFF_45%,#FBF0D6_100%)] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold tracking-wide ${isCurrent ? 'bg-gold text-ink' : 'bg-mint text-pine'}`}>
                  {isCurrent ? t('pu_now') : shown < current || finished ? t('pu_step_done') : t('pu_step_later')} · {shown + 1}/{STEPS.length}
                </span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${HUKUM_STYLE[step.hukum]}`}>{t(HUKUM_KEY[step.hukum])}</span>
              </div>
              <div>
                <h2 className="m-0 text-[20px] leading-tight font-extrabold">{pick(step.title, lang)}</h2>
                <p className="m-0 mt-1.5 flex items-start gap-1.5 text-xs font-semibold text-gold-deep">
                  <MapPin aria-hidden size={14} className="mt-px shrink-0" /> {pick(step.where, lang)}
                </p>
                <p className="m-0 mt-2 text-[13px] leading-relaxed text-muted">{pick(step.intro, lang)}</p>
              </div>
              <StepDetail
                step={step}
                run={run}
                onCheck={(i) => toggleCheck(step.id, i)}
                onCount={(n) => step.counter && setCount(step.counter, n)}
              />
            </section>

            {isCurrent && (
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={advance}
                  disabled={needCount}
                  className="flex min-h-[52px] cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-ink px-4 text-[15px] font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {next ? t('pu_next_btn') : t('pu_finish_btn')} <ArrowRight aria-hidden size={18} className="text-gold" />
                </button>
                {needCount && step.counter && (
                  <p className="m-0 text-center text-xs text-muted">{t(step.counter === 'sai' ? 'pu_need_sai' : 'pu_need_thawaf')}</p>
                )}
              </div>
            )}

            {/* Tuntunan berikutnya */}
            {next && (
              <button
                type="button"
                onClick={() => setView(shown + 1)}
                className="flex cursor-pointer items-center gap-3 rounded-2xl border border-line bg-white p-3.5 text-left"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] bg-mint text-sm font-extrabold text-pine">{shown + 2}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[10px] font-extrabold tracking-wide text-muted uppercase">{t('pu_next')}</span>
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
                  const now = i === current && !finished;
                  return (
                    <li key={s.id} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                            done ? 'bg-pine text-white' : now ? 'bg-gold text-ink ring-4 ring-gold/25' : 'border-2 border-line bg-white text-muted'
                          }`}
                        >
                          {done ? <Check aria-hidden size={14} strokeWidth={3} /> : i + 1}
                        </span>
                        {i < STEPS.length - 1 && <span className={`my-0.5 w-0.5 flex-1 ${done ? 'bg-pine/40' : 'bg-line'}`} />}
                      </div>
                      <button
                        type="button"
                        onClick={() => setView(i)}
                        className={`mb-3 min-w-0 flex-1 cursor-pointer rounded-xl border-0 px-2 py-1 text-left ${i === shown ? 'bg-sand' : 'bg-transparent'}`}
                      >
                        <span className={`block text-[13px] ${now ? 'font-extrabold' : 'font-bold'} ${done || now ? 'text-ink' : 'text-muted'}`}>{pick(s.title, lang)}</span>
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
