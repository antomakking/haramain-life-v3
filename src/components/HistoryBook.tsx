import { useEffect, type ReactNode } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { ArrowLeft, BookMarked, BookOpen, Check, ChevronLeft, ChevronRight, Clock, Lightbulb, Play, RotateCcw } from 'lucide-react';
import { useReadProgress } from '../lib/readProgress';
import { useI18n } from '../i18n';
import type { Block } from '../data/sejarahKota';
import type { HistoryBook } from '../data/sirah';
import { Card, Page } from './ui';
import { MemberMore, useIsMember } from './MemberMore';
import { useSeo } from './Seo';

/** Kepala bergambar ala sampul buku: gradasi hijau tua + kaligrafi nama kota. */
function Hero({ h, label, back, children }: { h: HistoryBook; label: string; back: () => void; children?: ReactNode }) {
  const { t } = useI18n();
  return (
    <header className="relative overflow-hidden rounded-b-[28px] bg-ink px-5 pt-5 pb-7 text-white">
      {/* Pola geometris lembut */}
      <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.09]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="geo" width="44" height="44" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect x="11" y="11" width="22" height="22" fill="none" stroke="#E2B24C" strokeWidth="1.2" />
            <circle cx="22" cy="22" r="4" fill="none" stroke="#E2B24C" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#geo)" />
      </svg>
      <div className="relative flex items-center gap-3">
        <button
          type="button"
          onClick={back}
          aria-label={t('back')}
          className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-ink-edge bg-ink/60 text-white"
        >
          <ArrowLeft aria-hidden size={22} />
        </button>
        <span className="text-xs font-bold tracking-wide text-sub uppercase">{label}</span>
      </div>
      <p dir="rtl" lang="ar" className="relative m-0 mt-4 text-center font-arabic text-[44px] leading-tight text-gold">
        {h.arabic}
      </p>
      <h1 className="relative m-0 mt-1 flex items-center justify-center gap-2 text-center text-2xl font-extrabold">
        <BookOpen aria-hidden size={24} className="text-gold" /> {h.title}
      </h1>
      {children}
    </header>
  );
}

function BlockView({ b }: { b: Block }) {
  if (b.t === 'h') return <h3 className="m-0 mt-2 text-base font-extrabold text-pine">{b.text}</h3>;
  if (b.t === 'p') return <p className="m-0 text-[14.5px] leading-[1.75]">{b.text}</p>;
  return (
    <div className="flex flex-col gap-1.5 rounded-2xl border-l-4 border-gold bg-sand p-3.5">
      {b.arabic && (
        <p dir="rtl" lang="ar" className="m-0 font-arabic text-[21px] leading-[1.9]">
          {b.arabic}
        </p>
      )}
      <p className="m-0 text-[13.5px] leading-relaxed">{b.text}</p>
      <p className="m-0 text-[11px] font-bold text-gold-deep">{b.ref}</p>
    </div>
  );
}

/**
 * Buku sejarah bergaya bab (dipakai Sejarah Kota & Sirah Nabawiyah).
 * `basePath` = URL daftar isi; bab dibuka di `${basePath}/${bab.id}`.
 */
export function HistoryBookView({
  h,
  babId,
  basePath,
  backTo,
  label,
  sources,
  progressKey,
  onDone,
}: {
  h: HistoryBook;
  babId?: string;
  basePath: string;
  backTo: string;
  label: string;
  sources: string;
  /** Bila diisi, progres membaca disimpan & ditampilkan. */
  progressKey?: string;
  onDone?: (babId: string) => void;
}) {
  const navigate = useNavigate();
  const { t, lang } = useI18n();
  const idx = babId ? h.babs.findIndex((b) => b.id === babId) : -1;
  const tracking = !!progressKey;
  const { progress, toggleDone, setLast, reset } = useReadProgress(progressKey);
  const curId = idx >= 0 ? h.babs[idx].id : undefined;
  useEffect(() => {
    if (tracking && curId) setLast(curId);
  }, [tracking, curId, setLast]);
  const total = h.babs.length;
  const doneCount = h.babs.filter((b) => progress.done.includes(b.id)).length;
  const isDone = (id: string) => progress.done.includes(id);
  const member = useIsMember();
  const seoBab = idx >= 0 ? h.babs[idx] : undefined;
  const firstPara = seoBab?.blocks.find((b) => b.t === 'p')?.text ?? '';
  useSeo(
    seoBab ? `${seoBab.title} – ${h.title}` : h.title,
    seoBab ? `${seoBab.subtitle}. ${firstPara}` : h.intro,
  );

  const goBack = () => {
    if (window.history.state && window.history.state.idx > 0) navigate(-1);
    else navigate(babId ? basePath : backTo);
  };

  // ───── Daftar bab ─────
  if (!babId || idx < 0) {
    if (babId) return <Navigate to={basePath} replace />;
    return (
      <div>
        <Hero h={h} label={label} back={goBack}>
          <p className="relative m-0 mt-3 text-center text-[13px] leading-relaxed text-sub">{h.intro}</p>
          {tracking && (() => {
            const lastBab = h.babs.find((b) => b.id === progress.last);
            const target =
              lastBab && !isDone(lastBab.id)
                ? lastBab
                : (h.babs.find((b, i) => !isDone(b.id) && (!lastBab || i > h.babs.indexOf(lastBab))) ?? h.babs.find((b) => !isDone(b.id)));
            const n = target ? h.babs.indexOf(target) + 1 : 0;
            return (
              <div className="relative mt-4 flex flex-col gap-2.5 rounded-2xl bg-ink-2 p-3.5">
                <div className="flex items-center justify-between text-xs font-semibold text-sub">
                  <span>{t('read_progress')}</span>
                  <span className="font-extrabold text-gold tabular-nums">
                    {doneCount}/{total}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-ink-line" role="progressbar" aria-label={t('read_progress')} aria-valuemin={0} aria-valuemax={total} aria-valuenow={doneCount}>
                  <div className="h-full rounded-full bg-gold transition-[width]" style={{ width: `${(doneCount / total) * 100}%` }} />
                </div>
                {target && (
                  <Link to={`${basePath}/${target.id}`} className="flex items-center gap-2.5 rounded-xl bg-gold px-3 py-2.5 text-ink">
                    <Play aria-hidden size={16} fill="currentColor" className="shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11px] font-bold">{doneCount === 0 && !lastBab ? t('read_start') : t('read_continue')}</span>
                      <span className="line-clamp-1 block text-[13px] font-extrabold">
                        Bagian {n} — {target.title}
                      </span>
                    </span>
                    <ChevronRight aria-hidden size={18} className="shrink-0" />
                  </Link>
                )}
              </div>
            );
          })()}
        </Hero>
        <Page>
          {lang === 'en' && <p className="m-0 rounded-xl bg-cream p-3 text-xs">{t('city_history_lang_note')}</p>}
          <div className="flex flex-col gap-3">
            {h.babs.map((b, i) => (
              <Link key={b.id} to={`${basePath}/${b.id}`} className="flex items-center gap-3.5 rounded-[22px] border border-line bg-white p-4">
                {tracking && isDone(b.id) ? (
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-pine text-white" aria-label={t('read_done')}>
                    <Check aria-hidden size={22} strokeWidth={3} />
                  </span>
                ) : (
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-cream text-lg font-extrabold text-gold-deep">{i + 1}</span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 block text-[15px] leading-snug font-extrabold">
                    Bagian {i + 1} — {b.title}
                  </span>
                  <span className="mt-0.5 line-clamp-2 block text-xs leading-snug text-muted">{b.subtitle}</span>
                </span>
                <ChevronRight aria-hidden size={18} className="shrink-0 text-gold-deep" />
              </Link>
            ))}
          </div>
          {tracking && doneCount === total && (
            <Card className="border-pine bg-mint p-4 text-center text-[13px] font-bold text-pine">{t('read_complete')}</Card>
          )}
          {tracking && doneCount > 0 && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm(t('read_reset_confirm'))) reset();
              }}
              className="flex cursor-pointer items-center justify-center gap-1.5 self-center rounded-full border border-line bg-white px-4 py-2 text-xs font-bold text-muted"
            >
              <RotateCcw aria-hidden size={14} /> {t('read_reset')}
            </button>
          )}
          <p className="m-0 mb-3 flex items-start gap-2 text-[11px] leading-snug text-muted">
            <BookMarked aria-hidden size={14} className="mt-0.5 shrink-0" />
            <span>
              <b>{t('city_history_sources')}:</b> {sources} {t('city_history_note')}
            </span>
          </p>
        </Page>
      </div>
    );
  }

  // ───── Isi bab ─────
  const bab = h.babs[idx];
  const prev = h.babs[idx - 1];
  const next = h.babs[idx + 1];
  // Tamu membaca sepertiga awal bab, sisanya setelah masuk
  const blocks = member ? bab.blocks : bab.blocks.slice(0, Math.max(2, Math.ceil(bab.blocks.length / 3)));
  return (
    <div>
      <Hero h={h} label={label} back={goBack}>
        <div className="relative mt-4 rounded-2xl bg-ink-2 p-3.5">
          <p className="m-0 text-[11px] font-extrabold text-gold">
            {t('city_history_part', { n: idx + 1, total: h.babs.length })}
          </p>
          <h2 className="m-0 mt-0.5 text-lg leading-snug font-extrabold">{bab.title}</h2>
          <p className="m-0 mt-1.5 flex items-center gap-1.5 text-xs text-sub">
            <Clock aria-hidden size={13} /> {bab.period}
          </p>
          {tracking && isDone(bab.id) && (
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-mint px-2.5 py-1 text-[11px] font-extrabold text-pine">
              <Check aria-hidden size={13} strokeWidth={3} /> {t('read_done')}
            </span>
          )}
        </div>
      </Hero>
      <Page>
        <article className="flex flex-col gap-3.5">
          {blocks.map((b, i) => (
            <BlockView key={i} b={b} />
          ))}
        </article>

        {!member && <MemberMore />}

        {member && (
          <Card className="flex flex-col gap-2.5 p-4">
            <h3 className="m-0 flex items-center gap-2 text-[15px] font-extrabold">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-mint text-pine">
                <Lightbulb aria-hidden size={18} />
              </span>
              {t('ziy_lessons')}
            </h3>
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {bab.lessons.map((l) => (
                <li key={l} className="flex items-start gap-2 text-[13px] leading-relaxed">
                  <span className="mt-2 block h-1.5 w-1.5 shrink-0 rounded-full bg-pine" />
                  {l}
                </li>
              ))}
            </ul>
          </Card>
        )}

        {member && tracking && (
          <button
            type="button"
            aria-pressed={isDone(bab.id)}
            onClick={() => {
              if (!isDone(bab.id)) onDone?.(bab.id);
              toggleDone(bab.id);
            }}
            className={`flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl text-sm font-extrabold ${
              isDone(bab.id) ? 'border border-pine bg-mint text-pine' : 'border-0 bg-pine text-white'
            }`}
          >
            <Check aria-hidden size={18} strokeWidth={3} />
            {isDone(bab.id) ? t('read_done') : t('read_mark_done')}
          </button>
        )}

        <div className="mb-3 grid grid-cols-2 gap-2">
          {prev ? (
            <Link to={`${basePath}/${prev.id}`} replace className="flex min-h-14 items-center gap-1.5 rounded-2xl border border-line bg-white px-3 text-left">
              <ChevronLeft aria-hidden size={18} className="shrink-0 text-gold-deep" />
              <span className="min-w-0">
                <span className="block text-[10px] font-bold text-muted">{t('city_history_prev')}</span>
                <span className="line-clamp-2 block text-xs font-extrabold">{prev.title}</span>
              </span>
            </Link>
          ) : (
            <Link to={basePath} replace className="flex min-h-14 items-center gap-1.5 rounded-2xl border border-line bg-white px-3 text-xs font-extrabold">
              <ChevronLeft aria-hidden size={18} className="shrink-0 text-gold-deep" /> {t('city_history_toc')}
            </Link>
          )}
          {next ? (
            <Link to={`${basePath}/${next.id}`} replace className="flex min-h-14 items-center justify-end gap-1.5 rounded-2xl bg-ink px-3 text-right text-white">
              <span className="min-w-0">
                <span className="block text-[10px] font-bold text-sub">{t('city_history_next')}</span>
                <span className="line-clamp-2 block text-xs font-extrabold">{next.title}</span>
              </span>
              <ChevronRight aria-hidden size={18} className="shrink-0 text-gold" />
            </Link>
          ) : (
            <Link to={basePath} replace className="flex min-h-14 items-center justify-center rounded-2xl bg-ink px-3 text-xs font-extrabold text-white">
              {t('city_history_toc')}
            </Link>
          )}
        </div>
      </Page>
    </div>
  );
}
