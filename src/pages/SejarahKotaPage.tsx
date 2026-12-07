import type { ReactNode } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { ArrowLeft, BookMarked, BookOpen, ChevronLeft, ChevronRight, Clock, Lightbulb } from 'lucide-react';
import { useI18n } from '../i18n';
import { CITY_HISTORY, HISTORY_SOURCES, type Block, type CityHistory } from '../data/sejarahKota';
import type { ZCity } from '../lib/zcity';
import { Card, Page } from '../components/ui';

/** Kepala bergambar ala sampul buku: gradasi hijau tua + kaligrafi nama kota. */
function Hero({ h, back, children }: { h: CityHistory; back: () => void; children?: ReactNode }) {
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
        <span className="text-xs font-bold tracking-wide text-sub uppercase">{t('city_history_label')}</span>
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

export default function SejarahKotaPage() {
  const { city: cityParam, bab: babId } = useParams();
  const navigate = useNavigate();
  const { t, lang } = useI18n();
  const city: ZCity | null = cityParam === 'makkah' || cityParam === 'madinah' || cityParam === 'taif' ? cityParam : null;
  if (!city) return <Navigate to="/ziyarah" replace />;
  const h = CITY_HISTORY[city];
  const idx = babId ? h.babs.findIndex((b) => b.id === babId) : -1;

  const goBack = () => {
    if (window.history.state && window.history.state.idx > 0) navigate(-1);
    else navigate(babId ? `/ziyarah/sejarah/${city}` : `/ziyarah?kota=${city}`);
  };

  // ───── Daftar bab ─────
  if (!babId || idx < 0) {
    if (babId) return <Navigate to={`/ziyarah/sejarah/${city}`} replace />;
    return (
      <div>
        <Hero h={h} back={goBack}>
          <p className="relative m-0 mt-3 text-center text-[13px] leading-relaxed text-sub">{h.intro}</p>
        </Hero>
        <Page>
          {lang === 'en' && <p className="m-0 rounded-xl bg-cream p-3 text-xs">{t('city_history_lang_note')}</p>}
          <div className="flex flex-col gap-3">
            {h.babs.map((b, i) => (
              <Link key={b.id} to={`/ziyarah/sejarah/${city}/${b.id}`} className="flex items-center gap-3.5 rounded-[22px] border border-line bg-white p-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-cream text-lg font-extrabold text-gold-deep">{i + 1}</span>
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
          <p className="m-0 mb-3 flex items-start gap-2 text-[11px] leading-snug text-muted">
            <BookMarked aria-hidden size={14} className="mt-0.5 shrink-0" />
            <span>
              <b>{t('city_history_sources')}:</b> {HISTORY_SOURCES} {t('city_history_note')}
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
  return (
    <div>
      <Hero h={h} back={goBack}>
        <div className="relative mt-4 rounded-2xl bg-ink-2 p-3.5">
          <p className="m-0 text-[11px] font-extrabold text-gold">
            {t('city_history_part', { n: idx + 1, total: h.babs.length })}
          </p>
          <h2 className="m-0 mt-0.5 text-lg leading-snug font-extrabold">{bab.title}</h2>
          <p className="m-0 mt-1.5 flex items-center gap-1.5 text-xs text-sub">
            <Clock aria-hidden size={13} /> {bab.period}
          </p>
        </div>
      </Hero>
      <Page>
        <article className="flex flex-col gap-3.5">
          {bab.blocks.map((b, i) => (
            <BlockView key={i} b={b} />
          ))}
        </article>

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

        <div className="mb-3 grid grid-cols-2 gap-2">
          {prev ? (
            <Link to={`/ziyarah/sejarah/${city}/${prev.id}`} replace className="flex min-h-14 items-center gap-1.5 rounded-2xl border border-line bg-white px-3 text-left">
              <ChevronLeft aria-hidden size={18} className="shrink-0 text-gold-deep" />
              <span className="min-w-0">
                <span className="block text-[10px] font-bold text-muted">{t('city_history_prev')}</span>
                <span className="line-clamp-2 block text-xs font-extrabold">{prev.title}</span>
              </span>
            </Link>
          ) : (
            <Link to={`/ziyarah/sejarah/${city}`} replace className="flex min-h-14 items-center gap-1.5 rounded-2xl border border-line bg-white px-3 text-xs font-extrabold">
              <ChevronLeft aria-hidden size={18} className="shrink-0 text-gold-deep" /> {t('city_history_toc')}
            </Link>
          )}
          {next ? (
            <Link to={`/ziyarah/sejarah/${city}/${next.id}`} replace className="flex min-h-14 items-center justify-end gap-1.5 rounded-2xl bg-ink px-3 text-right text-white">
              <span className="min-w-0">
                <span className="block text-[10px] font-bold text-sub">{t('city_history_next')}</span>
                <span className="line-clamp-2 block text-xs font-extrabold">{next.title}</span>
              </span>
              <ChevronRight aria-hidden size={18} className="shrink-0 text-gold" />
            </Link>
          ) : (
            <Link to={`/ziyarah/sejarah/${city}`} replace className="flex min-h-14 items-center justify-center rounded-2xl bg-ink px-3 text-xs font-extrabold text-white">
              {t('city_history_toc')}
            </Link>
          )}
        </div>
      </Page>
    </div>
  );
}
