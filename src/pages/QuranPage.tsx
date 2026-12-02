import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { BarChart3, BookOpen, Bookmark, ChevronLeft, Flame } from 'lucide-react';
import { useI18n } from '../i18n';
import { JUZ_START, SURAH, TOTAL_PAGES } from '../data/quranMeta';
import { fmtPages, juzOfAyah, pageOfAyah, pageOfJuz, pageOfSurah, summarize, surahAyah, todayLocal } from '../lib/quran';
import { useQuran } from '../state/useQuran';
import { PageHeader } from '../components/PageHeader';
import { Card, DarkSegmented, Page } from '../components/ui';

type Tab = 'surah' | 'juz';

export const LAST_PAGE_KEY = 'haramain_quran_page';

export default function QuranPage() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const { store } = useQuran();
  const [tab, setTab] = useState<Tab>('surah');
  const [q, setQ] = useState('');
  const [pageInput, setPageInput] = useState('');

  const lastPage = Number(localStorage.getItem(LAST_PAGE_KEY)) || 0;
  const mark = store.mark;
  const markInfo = mark ? surahAyah(mark.ayah) : null;
  const markPage = mark ? pageOfAyah(mark.ayah) : 0;

  const stats = useMemo(() => summarize(store.logs), [store.logs]);
  const todayPages = useMemo(() => store.logs.filter((l) => l.read_on === todayLocal()).reduce((a, l) => a + l.pages, 0), [store.logs]);

  const surahs = useMemo(() => {
    const term = q.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    return SURAH.map((s, i) => ({ n: i + 1, s })).filter(
      ({ n, s }) => !term || String(n) === term || s[0].toLowerCase().replace(/[^a-z0-9]/g, '').includes(term) || s[1].includes(q.trim()),
    );
  }, [q]);

  const goPage = (e: FormEvent) => {
    e.preventDefault();
    const p = Math.round(Number(pageInput));
    if (p >= 1 && p <= TOTAL_PAGES) navigate(`/quran/hal/${p}`);
  };

  return (
    <div>
      <PageHeader title={t('quran_title')} subtitle={t('quran_sub')}>
        {/* Lanjutkan membaca */}
        <div className="flex flex-col gap-3 rounded-2xl bg-ink-2 p-4">
          {markInfo ? (
            <>
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold text-ink">
                  <Bookmark aria-hidden size={22} fill="currentColor" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="m-0 text-xs font-semibold text-sub">{t('quran_last_mark')}</p>
                  <p className="m-0 text-lg font-extrabold text-white">
                    {markInfo.name} : {markInfo.ayah}
                  </p>
                  <p className="m-0 text-xs text-sub">
                    {t('quran_page_juz', { page: markPage, juz: juzOfAyah(mark!.ayah) })}
                  </p>
                </div>
                <span dir="rtl" lang="ar" className="font-quran text-xl text-gold">
                  {markInfo.arabic}
                </span>
              </div>
              <div>
                <div className="mb-1 flex justify-between text-[11px] font-semibold text-sub">
                  <span>{t('quran_khatam_progress')}</span>
                  <span className="tabular-nums">{Math.round((markPage / TOTAL_PAGES) * 100)}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-ink-line">
                  <div className="h-full rounded-full bg-gold" style={{ width: `${(markPage / TOTAL_PAGES) * 100}%` }} />
                </div>
              </div>
              <Link to={`/quran/hal/${markPage}#a${mark!.ayah}`} className="flex h-11 items-center justify-center rounded-xl bg-gold text-sm font-extrabold text-ink">
                {t('quran_continue')}
              </Link>
            </>
          ) : (
            <>
              <p className="m-0 text-sm leading-snug text-white">{t('quran_no_mark')}</p>
              <Link
                to={`/quran/hal/${lastPage || 1}`}
                className="flex h-11 items-center justify-center rounded-xl bg-gold text-sm font-extrabold text-ink"
              >
                {lastPage > 1 ? t('quran_continue_page', { page: lastPage }) : t('quran_start')}
              </Link>
            </>
          )}
        </div>
      </PageHeader>

      <Page>
        {/* Ringkas tadarus */}
        <Link to="/quran/tadarus" className="flex items-center gap-3 rounded-[20px] border border-line bg-white p-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-mint text-pine">
            <BarChart3 aria-hidden size={22} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-extrabold">{t('tadarus_title')}</span>
            <span className="block text-xs text-muted">
              {t('quran_today_pages', { n: fmtPages(todayPages, lang) })} · {t('quran_avg_day', { n: fmtPages(stats.avgPerDay, lang) })}
            </span>
          </span>
          {stats.streak > 0 && (
            <span className="flex items-center gap-1 rounded-full bg-cream px-2.5 py-1 text-xs font-extrabold text-gold-deep">
              <Flame aria-hidden size={14} /> {stats.streak}
            </span>
          )}
          <ChevronLeft aria-hidden size={18} className="rotate-180 text-muted" />
        </Link>

        <DarkSegmented<Tab>
          label={t('quran_index')}
          value={tab}
          onChange={setTab}
          options={[
            { value: 'surah', label: t('quran_surah') },
            { value: 'juz', label: t('quran_juz') },
          ]}
        />

        <div className="flex gap-2">
          {tab === 'surah' && (
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t('quran_search')}
              aria-label={t('quran_search')}
              className="min-w-0 flex-1 rounded-xl border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-pine"
            />
          )}
          <form onSubmit={goPage} className={`flex gap-1.5 ${tab === 'juz' ? 'flex-1' : ''}`}>
            <input
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value.replace(/\D/g, '').slice(0, 3))}
              inputMode="numeric"
              placeholder={t('quran_page_short')}
              aria-label={t('quran_go_page')}
              className={`rounded-xl border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-pine ${tab === 'juz' ? 'min-w-0 flex-1' : 'w-20'}`}
            />
            <button type="submit" className="cursor-pointer rounded-xl border-0 bg-ink px-3 text-xs font-bold text-white">
              {t('quran_go')}
            </button>
          </form>
        </div>

        {tab === 'surah' ? (
          <Card className="divide-y divide-line-soft overflow-hidden">
            {surahs.map(({ n, s }) => (
              <Link key={n} to={`/quran/hal/${pageOfSurah(n)}`} className="flex items-center gap-3 px-3.5 py-3">
                <span className="flex h-9 w-9 shrink-0 rotate-45 items-center justify-center rounded-lg border border-gold/60">
                  <span className="-rotate-45 text-xs font-extrabold tabular-nums">{n}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-extrabold">{s[0]}</span>
                  <span className="block text-[11px] text-muted">
                    {t(s[4] ? 'quran_makki' : 'quran_madani')} · {t('quran_ayahs', { n: s[2] })} · {t('quran_page_n', { n: pageOfSurah(n) })}
                  </span>
                </span>
                <span dir="rtl" lang="ar" className="font-quran text-xl text-pine">
                  {s[1]}
                </span>
              </Link>
            ))}
          </Card>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {Array.from({ length: 30 }, (_, i) => i + 1).map((j) => {
              const p = pageOfJuz(j);
              const start = surahAyah(JUZ_START[j - 1]);
              return (
                <Link key={j} to={`/quran/hal/${p}`} className="flex flex-col items-center gap-0.5 rounded-2xl border border-line bg-white py-3">
                  <span className="text-[11px] font-bold text-muted">{t('quran_juz')}</span>
                  <span className="text-xl font-extrabold tabular-nums">{j}</span>
                  <span className="max-w-full truncate px-1 text-[10px] text-muted">
                    {start.name} {start.ayah} · {t('quran_page_n', { n: p })}
                  </span>
                </Link>
              );
            })}
          </div>
        )}

        <p className="m-0 mb-3 flex items-start gap-2 text-[11px] leading-snug text-muted">
          <BookOpen aria-hidden size={14} className="mt-0.5 shrink-0" />
          {t('quran_source_note')}
        </p>
      </Page>
    </div>
  );
}
