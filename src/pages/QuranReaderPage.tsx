import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode, type TouchEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router';
import { ArrowLeft, Bookmark, BookmarkCheck, ChevronLeft, ChevronRight, Copy, Languages, Share2, X } from 'lucide-react';
import { useI18n } from '../i18n';
import { SURAH, TOTAL_AYAH, TOTAL_PAGES } from '../data/quranMeta';
import {
  fetchPageText,
  fetchPageTranslation,
  firstAyahOfPage,
  fmtPages,
  juzOfAyah,
  readingRange,
  surahAyah,
  toArabicDigits,
  type Ayah,
} from '../lib/quran';
import { useQuran } from '../state/useQuran';
import { LAST_PAGE_KEY } from './QuranPage';

const TR_KEY = 'haramain_quran_tr';

/** Bingkai nama surah di awal surah. */
function SurahBanner({ surah, bismillah }: { surah: number; bismillah?: string }) {
  const [name, arabic, count, , makki] = SURAH[surah - 1];
  const { t } = useI18n();
  return (
    <div className="my-3 flex flex-col items-center gap-2 font-sans" dir="ltr">
      <div className="flex w-full items-center gap-2 rounded-xl border-2 border-double border-gold bg-[#F3E7C6] px-3 py-1.5">
        <span className="text-[10px] font-bold text-gold-deep">{t(makki ? 'quran_makki' : 'quran_madani')}</span>
        <span dir="rtl" lang="ar" className="flex-1 text-center font-quran text-[22px] leading-[1.6] text-ink">
          سُورَةُ {arabic.replace(/^سُورَةُ\s*/, '')}
        </span>
        <span className="text-[10px] font-bold text-gold-deep">{t('quran_ayahs', { n: count })}</span>
      </div>
      <span className="text-[11px] font-bold text-muted">{name}</span>
      {bismillah && (
        <p dir="rtl" lang="ar" className="m-0 text-center font-quran text-[24px] leading-[2]">
          {bismillah}
        </p>
      )}
    </div>
  );
}

interface SheetState {
  ayah: Ayah;
}

export default function QuranReaderPage() {
  const { page: pageParam } = useParams();
  const page = Number(pageParam);
  const navigate = useNavigate();
  const location = useLocation();
  const { t, lang } = useI18n();
  const { store, setMark } = useQuran();
  const [ayahs, setAyahs] = useState<Ayah[] | null | 'error'>(null);
  const [tr, setTr] = useState<Record<number, string> | null>(null);
  const [showTr, setShowTr] = useState(() => localStorage.getItem(TR_KEY) === '1');
  const [sheet, setSheet] = useState<SheetState | null>(null);
  const [toast, setToast] = useState('');
  const touch = useRef<{ x: number; y: number } | null>(null);

  const valid = Number.isInteger(page) && page >= 1 && page <= TOTAL_PAGES;

  const load = useCallback(() => {
    if (!valid) return;
    setAyahs(null);
    fetchPageText(page)
      .then(setAyahs)
      .catch(() => setAyahs('error'));
    // Muat halaman berikutnya lebih dulu agar terbuka cepat (& tersimpan untuk luring)
    if (page < TOTAL_PAGES) fetch(`https://api.alquran.cloud/v1/page/${page + 1}/quran-uthmani`).catch(() => undefined);
  }, [page, valid]);

  useEffect(() => {
    load();
    if (valid) localStorage.setItem(LAST_PAGE_KEY, String(page));
    window.scrollTo(0, 0);
  }, [load, page, valid]);

  useEffect(() => {
    if (!valid || !showTr) return;
    setTr(null);
    fetchPageTranslation(page)
      .then(setTr)
      .catch(() => setTr({}));
  }, [page, showTr, valid]);

  // Gulir ke ayat dari tautan #aNNN
  useEffect(() => {
    if (!Array.isArray(ayahs) || !location.hash) return;
    const el = document.getElementById(location.hash.slice(1));
    el?.scrollIntoView({ block: 'center' });
  }, [ayahs, location.hash]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(''), 3500);
    return () => window.clearTimeout(id);
  }, [toast]);

  if (!valid) return <Navigate to="/quran" replace />;

  const go = (p: number) => {
    if (p >= 1 && p <= TOTAL_PAGES) navigate(`/quran/hal/${p}`, { replace: true });
  };
  // Mushaf dibaca dari kanan ke kiri: geser ke kanan = halaman berikutnya
  const onTouchStart = (e: TouchEvent) => {
    touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const onTouchEnd = (e: TouchEvent) => {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current.x;
    const dy = e.changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx > 0 ? page + 1 : page - 1);
  };

  const toggleTr = () => {
    const v = !showTr;
    setShowTr(v);
    localStorage.setItem(TR_KEY, v ? '1' : '0');
  };

  const first = Array.isArray(ayahs) && ayahs.length ? ayahs[0] : null;
  const headSurah = first ? SURAH[first.surah - 1][0] : SURAH[surahAyah(firstAyahOfPage(page)).surah - 1][0];
  const markAyah = store.mark?.ayah ?? 0;

  const endMark = (a: Ayah) => (
    <span className="mx-1 inline-block font-quran text-[0.8em] text-gold-deep" aria-label={t('quran_ayah_n', { n: a.numberInSurah })}>
      ﴿{toArabicDigits(a.numberInSurah)}﴾
    </span>
  );

  return (
    <div className="min-h-dvh pb-40" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      {/* Kepala ringkas */}
      <header className="sticky top-0 z-30 flex items-center gap-2 bg-ink px-3 py-2.5 text-white">
        <Link to="/quran" aria-label={t('back')} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ink-edge">
          <ArrowLeft aria-hidden size={20} />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="m-0 truncate text-[15px] font-extrabold">{headSurah}</p>
          <p className="m-0 text-[11px] text-sub">{t('quran_page_juz', { page, juz: juzOfAyah(firstAyahOfPage(page)) })}</p>
        </div>
        <button
          type="button"
          onClick={toggleTr}
          aria-pressed={showTr}
          className={`flex h-10 items-center gap-1.5 rounded-full border px-3 text-xs font-bold ${showTr ? 'border-gold bg-gold text-ink' : 'border-ink-edge bg-transparent text-white'}`}
        >
          <Languages aria-hidden size={16} /> {t('quran_translation')}
        </button>
      </header>

      {/* Halaman mushaf */}
      <div className="px-3 pt-3">
        <div className="rounded-[22px] border-2 border-[#D9C38E] bg-[#FBF6E9] px-4 py-4 shadow-[inset_0_0_0_4px_#FBF6E9,inset_0_0_0_5px_#E9D9AF]">
          {ayahs === null ? (
            <div className="flex flex-col gap-4 py-2" role="status" aria-label={t('loading')}>
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-6 animate-pulse rounded bg-[#EFE4C8]" />
              ))}
            </div>
          ) : ayahs === 'error' ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <p className="m-0 text-sm text-muted">{t('quran_load_error')}</p>
              <button type="button" onClick={load} className="min-h-10 cursor-pointer rounded-xl border-0 bg-ink px-4 text-[13px] font-bold text-white">
                {t('retry')}
              </button>
            </div>
          ) : showTr ? (
            <div className="flex flex-col">
              {ayahs.map((a) => (
                <div key={a.number} id={`a${a.number}`}>
                  {a.numberInSurah === 1 && <SurahBanner surah={a.surah} bismillah={a.bismillah} />}
                  <button
                    type="button"
                    onClick={() => setSheet({ ayah: a })}
                    className={`block w-full cursor-pointer border-0 border-b border-[#EADFC2] bg-transparent px-1 py-3 text-left ${a.number === markAyah ? 'bg-gold/20' : ''}`}
                  >
                    <p dir="rtl" lang="ar" className="m-0 font-quran text-[24px] leading-[2.1] text-ink">
                      {a.text}
                      {endMark(a)}
                    </p>
                    <p className="m-0 mt-1 text-[13px] leading-relaxed text-muted">
                      <b className="text-gold-deep">{a.numberInSurah}.</b> {tr ? (tr[a.number] ?? '') : '…'}
                    </p>
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div dir="rtl" lang="ar" className="text-justify font-quran text-[25px] leading-[2.25] text-ink [text-align-last:center]">
              {ayahs.map((a) => (
                <Fragment key={a.number}>
                  {a.numberInSurah === 1 && <SurahBanner surah={a.surah} bismillah={a.bismillah} />}
                  <span
                    id={`a${a.number}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSheet({ ayah: a })}
                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSheet({ ayah: a })}
                    className={`cursor-pointer rounded-md transition-colors ${
                      sheet?.ayah.number === a.number ? 'bg-[#E8F0EA]' : a.number === markAyah ? 'bg-gold/25' : ''
                    }`}
                  >
                    {a.text}
                    {endMark(a)}
                    {a.number === markAyah && <Bookmark aria-label={t('quran_last_mark')} size={18} className="mx-0.5 inline align-middle text-gold-deep" fill="currentColor" />}
                  </span>{' '}
                </Fragment>
              ))}
            </div>
          )}
          <p className="m-0 mt-3 text-center text-xs font-bold text-gold-deep tabular-nums">{toArabicDigits(page)}</p>
        </div>
      </div>

      {/* Navigasi halaman (kanan = sebelumnya, kiri = berikutnya, seperti mushaf) */}
      <nav aria-label={t('quran_page_nav')} className="fixed bottom-[92px] left-1/2 z-30 flex w-[calc(100%-24px)] max-w-[456px] -translate-x-1/2 items-center gap-2 rounded-2xl bg-ink p-1.5 shadow-lg">
        <button
          type="button"
          onClick={() => go(page + 1)}
          disabled={page >= TOTAL_PAGES}
          className="flex h-11 flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl border-0 bg-ink-2 text-xs font-bold text-white disabled:opacity-40"
        >
          <ChevronLeft aria-hidden size={18} /> {t('quran_next')}
        </button>
        <span className="px-2 text-xs font-extrabold text-gold tabular-nums">
          {page}/{TOTAL_PAGES}
        </span>
        <button
          type="button"
          onClick={() => go(page - 1)}
          disabled={page <= 1}
          className="flex h-11 flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl border-0 bg-ink-2 text-xs font-bold text-white disabled:opacity-40"
        >
          {t('quran_prev')} <ChevronRight aria-hidden size={18} />
        </button>
      </nav>

      {sheet && (
        <AyahSheet
          ayah={sheet.ayah}
          page={page}
          markAyah={markAyah || null}
          translation={tr?.[sheet.ayah.number]}
          onClose={() => setSheet(null)}
          onMark={(mode, startFrom) => {
            const range = setMark(sheet.ayah.number, mode, startFrom);
            setSheet(null);
            setToast(range ? t('quran_marked_logged', { n: fmtPages(range.pages, lang), a: range.ayahs }) : t('quran_marked'));
          }}
        />
      )}

      {toast && (
        <div role="status" className="fixed bottom-[160px] left-1/2 z-40 flex max-w-[440px] -translate-x-1/2 items-center gap-2 rounded-2xl bg-pine px-4 py-2.5 text-[13px] font-bold text-white shadow-lg">
          <BookmarkCheck aria-hidden size={18} /> {toast}
        </div>
      )}
    </div>
  );
}

function AyahSheet({
  ayah,
  page,
  markAyah,
  translation,
  onClose,
  onMark,
}: {
  ayah: Ayah;
  page: number;
  markAyah: number | null;
  translation?: string;
  onClose: () => void;
  onMark: (mode: 'log' | 'khatam' | 'move', startFrom?: number) => void;
}) {
  const { t, lang } = useI18n();
  const info = surahAyah(ayah.number);
  const ref = `QS ${info.name} : ${info.ayah}`;
  const [msg, setMsg] = useState('');

  const forward = markAyah ? readingRange(markAyah, ayah.number, false) : null;
  const khatam = markAyah && ayah.number <= markAyah ? readingRange(markAyah, ayah.number, true) : null;
  const fromPage = !markAyah ? readingRange(firstAyahOfPage(page) - 1, ayah.number, false) : null;
  const fromStart = !markAyah && page > 1 ? readingRange(0, ayah.number, false) : null;
  const markInfo = markAyah ? surahAyah(markAyah) : null;

  const copy = async () => {
    const text = `${ayah.bismillah ? `${ayah.bismillah}\n` : ''}${ayah.text} ﴿${toArabicDigits(ayah.numberInSurah)}﴾\n${translation ? `${translation}\n` : ''}(${ref})`;
    try {
      if (navigator.share) await navigator.share({ title: ref, text });
      else {
        await navigator.clipboard.writeText(text);
        setMsg(t('copied'));
      }
    } catch {
      /* dibatalkan */
    }
  };
  const copyOnly = async () => {
    try {
      await navigator.clipboard.writeText(`${ayah.text} ﴿${toArabicDigits(ayah.numberInSurah)}﴾ (${ref})`);
      setMsg(t('copied'));
    } catch {
      /* abaikan */
    }
  };

  const Btn = ({ primary, onClick, children }: { primary?: boolean; onClick: () => void; children: ReactNode }) => (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-12 w-full cursor-pointer flex-col items-center justify-center rounded-xl px-3 py-2 text-center text-[13px] font-extrabold ${
        primary ? 'border-0 bg-gold text-ink' : 'border border-ink-edge bg-transparent text-white'
      }`}
    >
      {children}
    </button>
  );
  const Sub = ({ children }: { children: ReactNode }) => <span className="block text-[11px] font-semibold opacity-80">{children}</span>;

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50" onClick={onClose} role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={ref}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85dvh] w-full max-w-[480px] flex-col gap-3 overflow-y-auto rounded-t-[26px] bg-ink px-4 pt-3 pb-[max(18px,env(safe-area-inset-bottom))] text-white"
      >
        <div className="flex items-center gap-2">
          <p className="m-0 flex-1 text-sm font-extrabold">
            {ref} <span className="font-semibold text-sub">· {t('quran_page_n', { n: page })}</span>
          </p>
          <button type="button" onClick={onClose} aria-label={t('close')} className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-ink-edge bg-transparent text-white">
            <X aria-hidden size={20} />
          </button>
        </div>
        <p dir="rtl" lang="ar" className="m-0 max-h-32 overflow-y-auto rounded-xl bg-ink-2 p-3 font-quran text-[20px] leading-[1.9]">
          {ayah.text}
        </p>

        <p className="m-0 text-xs font-bold text-gold">{t('quran_mark_here')}</p>
        {markInfo && (
          <p className="m-0 -mt-2 text-[11px] text-sub">{t('quran_prev_mark', { ref: `${markInfo.name} : ${markInfo.ayah}` })}</p>
        )}

        {forward && (
          <>
            <Btn primary onClick={() => onMark('log')}>
              {t('quran_save_log')}
              <Sub>{t('quran_range', { n: fmtPages(forward.pages, lang), a: forward.ayahs })}</Sub>
            </Btn>
            <Btn onClick={() => onMark('move')}>{t('quran_move_only')}</Btn>
          </>
        )}
        {khatam && (
          <>
            <Btn primary onClick={() => onMark('khatam')}>
              {t('quran_khatam_restart')}
              <Sub>{t('quran_range', { n: fmtPages(khatam.pages, lang), a: khatam.ayahs })}</Sub>
            </Btn>
            <Btn onClick={() => onMark('move')}>
              {t('quran_move_back')}
              <Sub>{t('quran_not_logged')}</Sub>
            </Btn>
          </>
        )}
        {!markAyah && (
          <>
            {fromPage && (
              <Btn primary onClick={() => onMark('log', firstAyahOfPage(page))}>
                {t('quran_log_from_page', { page })}
                <Sub>{t('quran_range', { n: fmtPages(fromPage.pages, lang), a: fromPage.ayahs })}</Sub>
              </Btn>
            )}
            {fromStart && ayah.number < TOTAL_AYAH && (
              <Btn onClick={() => onMark('log', 1)}>
                {t('quran_log_from_start')}
                <Sub>{t('quran_range', { n: fmtPages(fromStart.pages, lang), a: fromStart.ayahs })}</Sub>
              </Btn>
            )}
            <Btn onClick={() => onMark('move')}>{t('quran_mark_only')}</Btn>
          </>
        )}

        <div className="mt-1 grid grid-cols-2 gap-2">
          <button type="button" onClick={copyOnly} className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-ink-edge bg-transparent text-xs font-bold text-white">
            <Copy aria-hidden size={16} /> {t('quran_copy')}
          </button>
          <button type="button" onClick={copy} className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-ink-edge bg-transparent text-xs font-bold text-white">
            <Share2 aria-hidden size={16} /> {t('share')}
          </button>
        </div>
        {msg && <p role="status" className="m-0 text-center text-xs font-bold text-gold">{msg}</p>}
      </div>
    </div>
  );
}
