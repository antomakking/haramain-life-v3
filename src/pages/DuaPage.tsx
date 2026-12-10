import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import {
  BookOpen,
  Bookmark,
  BookmarkCheck,
  ChevronRight,
  Clock,
  CloudLightning,
  CloudRain,
  Flower2,
  Footprints,
  Gift,
  GraduationCap,
  HandHeart,
  Heart,
  HeartHandshake,
  House,
  Landmark,
  Moon,
  Plane,
  Plus,
  Repeat,
  RotateCcw,
  Search,
  ShieldPlus,
  Sparkles,
  Sunrise,
  Sunset,
  Utensils,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useI18n } from '../i18n';
import { ALL_DOA, DOA_CATEGORIES, type Doa } from '../data/doaDzikir';
import { PageHeader } from '../components/PageHeader';
import { MemberMore, useIsMember } from '../components/MemberMore';
import { useSeo } from '../components/Seo';
import { PREVIEW, doaCategoryMeta } from '../seo/detail';
import { Card, Page } from '../components/ui';

const BM_KEY = 'hl-doa-bookmarks';

/** Ikon kategori, senada dengan kartu menu di beranda. */
const CAT_ICON: Record<string, LucideIcon> = {
  quran: BookOpen,
  pagi: Sunrise,
  petang: Sunset,
  harian: Utensils,
  'haji-umrah': Footprints,
  shalat: Landmark,
  ruqyah: ShieldPlus,
  sebab: HandHeart,
  'setiap-saat': Clock,
  'setelah-shalat': Repeat,
  dianjurkan: Sparkles,
  ied: Gift,
  akhlak: Heart,
  keluarga: House,
  kematian: Flower2,
  perjalanan: Plane,
  ilmu: GraduationCap,
  ramadhan: Moon,
  musibah: CloudLightning,
  nikah: HeartHandshake,
  alam: CloudRain,
};

function CatIcon({ id, big }: { id: string; big?: boolean }) {
  const Icon = CAT_ICON[id] ?? BookOpen;
  return (
    <span className={`flex shrink-0 items-center justify-center bg-mint ${big ? 'h-14 w-14 rounded-[18px]' : 'h-10 w-10 rounded-[13px]'}`}>
      <Icon aria-hidden size={big ? 28 : 22} className="text-pine" strokeWidth={1.8} />
    </span>
  );
}

function readBookmarks(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(BM_KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function useBookmarks() {
  const [ids, setIds] = useState<string[]>(readBookmarks);
  useEffect(() => {
    try {
      localStorage.setItem(BM_KEY, JSON.stringify(ids));
    } catch {
      /* penyimpanan tidak tersedia */
    }
  }, [ids]);
  const toggle = (id: string) => setIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  return { ids, has: (id: string) => ids.includes(id), toggle };
}

type Bm = ReturnType<typeof useBookmarks>;

function Counter({ target, label }: { target: number; label: string }) {
  const { t } = useI18n();
  const [n, setN] = useState(0);
  const done = n >= target;
  return (
    <div className={`flex items-center gap-3 rounded-2xl p-2.5 ${done ? 'bg-mint' : 'bg-sand'}`}>
      <span className={`flex-1 text-sm font-extrabold tabular-nums ${done ? 'text-pine' : ''}`} aria-live="polite">
        {n} / {target}×
      </span>
      <button
        type="button"
        onClick={() => setN(0)}
        aria-label={`${t('reset')} ${label}`}
        className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-line bg-white text-muted"
      >
        <RotateCcw aria-hidden size={18} />
      </button>
      <button
        type="button"
        onClick={() => setN((v) => Math.min(target, v + 1))}
        disabled={done}
        aria-label={`${label} +1`}
        className="flex h-11 min-w-20 cursor-pointer items-center justify-center gap-1 rounded-xl border-0 bg-ink px-3 font-bold text-gold disabled:cursor-default disabled:bg-pine disabled:text-white"
      >
        {done ? '✓' : <Plus aria-hidden size={22} />}
      </button>
    </div>
  );
}

function DoaCard({ d, bm, catTitle }: { d: Doa; bm: Bm; catTitle?: string }) {
  const { t } = useI18n();
  const saved = bm.has(d.id);
  return (
    <Card className="flex flex-col gap-3 p-4">
      <div className="flex items-start gap-2 border-b border-line-soft pb-2">
        <div className="min-w-0 flex-1">
          {catTitle && <p className="m-0 text-[11px] font-bold text-pine">{catTitle}</p>}
          <h2 className="m-0 text-sm font-extrabold">{d.title}</h2>
        </div>
        <button
          type="button"
          onClick={() => bm.toggle(d.id)}
          aria-pressed={saved}
          aria-label={saved ? t('dz_unsave') : t('dz_save')}
          className={`flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border ${saved ? 'border-gold bg-gold/15 text-gold-deep' : 'border-line bg-white text-muted'}`}
        >
          {saved ? <BookmarkCheck aria-hidden size={18} /> : <Bookmark aria-hidden size={18} />}
        </button>
      </div>
      {d.arabic &&
        d.arabic.split('\n').map((a) => (
          <p key={a} dir="rtl" lang="ar" className="m-0 font-arabic text-[22px] leading-[2.1]">
            {a}
          </p>
        ))}
      {d.latin && <p className="m-0 text-[13px] leading-relaxed font-semibold text-pine italic">{d.latin}</p>}
      <div className="rounded-xl bg-sand p-3">
        <p className="m-0 text-[11px] font-extrabold text-muted">{d.arabic ? t('meaning') : t('dz_guide')}</p>
        <p className="m-0 mt-1 text-[13px] leading-relaxed">{d.arabic && !d.arti.includes('“') ? `“${d.arti}”` : d.arti}</p>
      </div>
      {d.note && (
        <p className="m-0 flex items-start gap-2 text-xs leading-snug text-gold-deep">
          <Sparkles aria-hidden size={14} className="mt-0.5 shrink-0" />
          {d.note}
        </p>
      )}
      <p className="m-0 text-[11px] font-bold text-muted">📜 {d.ref}</p>
      {d.count && d.count > 1 && <Counter target={d.count} label={d.title} />}
    </Card>
  );
}

function HeaderButtons({ onSearch }: { onSearch?: () => void }) {
  const { t } = useI18n();
  return (
    <div className="flex gap-2">
      <Link
        to="/doa/tersimpan"
        aria-label={t('dz_saved')}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-ink-edge text-white"
      >
        <Bookmark aria-hidden size={20} />
      </Link>
      {onSearch && (
        <button
          type="button"
          onClick={onSearch}
          aria-label={t('dz_search')}
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-ink-edge bg-transparent text-white"
        >
          <Search aria-hidden size={20} />
        </button>
      )}
    </div>
  );
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ’‘'`]/g, '');

function EnNote() {
  const { t, lang } = useI18n();
  if (lang !== 'en') return null;
  return <p className="m-0 rounded-xl bg-sand px-3 py-2 text-xs text-muted">{t('dz_en_note')}</p>;
}

function Home() {
  const { t } = useI18n();
  const bm = useBookmarks();
  const member = useIsMember();
  const [searching, setSearching] = useState(false);
  const [q, setQ] = useState('');
  const results = useMemo(() => {
    const k = norm(q.trim());
    if (k.length < 2) return [];
    return ALL_DOA.filter((d) => norm(`${d.title} ${d.latin ?? ''} ${d.arti} ${d.ref}`).includes(k) || (d.arabic ?? '').includes(q.trim())).slice(0, 40);
  }, [q]);
  const catTitle = (id: string) => DOA_CATEGORIES.find((c) => c.id === id)?.title;

  return (
    <>
      <PageHeader title={t('dua_title')} subtitle={t('dua_sub')} right={<HeaderButtons onSearch={member ? () => setSearching((s) => !s) : undefined} />}>
        {searching && (
          <div className="flex items-center gap-2 rounded-2xl bg-white px-3">
            <Search aria-hidden size={18} className="text-muted" />
            <input
              autoFocus
              type="text"
              role="searchbox"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t('dz_search_ph')}
              aria-label={t('dz_search')}
              className="h-11 min-w-0 flex-1 border-0 bg-transparent text-sm outline-none"
            />
            {q && (
              <button type="button" onClick={() => setQ('')} aria-label={t('dz_clear')} className="cursor-pointer border-0 bg-transparent p-1 text-muted">
                <X aria-hidden size={18} />
              </button>
            )}
          </div>
        )}
      </PageHeader>
      <Page>
        <EnNote />
        {searching && q.trim().length >= 2 ? (
          <>
            <p className="m-0 px-1 text-xs font-bold text-muted">{t('dz_results', { n: results.length })}</p>
            {results.map((d) => (
              <DoaCard key={d.id} d={d} bm={bm} catTitle={catTitle(d.cat)} />
            ))}
          </>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {DOA_CATEGORIES.map((c) =>
              c.wide ? (
                <Link key={c.id} to={`/doa/${c.id}`} className="col-span-2 flex items-center gap-3.5 rounded-[22px] border border-line bg-white p-4 text-inherit no-underline">
                  <CatIcon id={c.id} big />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-extrabold">{c.title}</span>
                    <span className="block text-xs leading-snug text-muted">{c.desc}</span>
                  </span>
                  <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sand text-pine">
                    <ChevronRight size={20} />
                  </span>
                </Link>
              ) : (
                <Link key={c.id} to={`/doa/${c.id}`} className="flex flex-col gap-2.5 rounded-[20px] border border-line bg-white p-3.5 text-inherit no-underline">
                  <CatIcon id={c.id} />
                  <span>
                    <span className="block text-[13px] leading-snug font-extrabold">{c.title}</span>
                    <span className="mt-0.5 block text-[11px] font-semibold text-muted">{t('dz_count', { n: c.items.length })}</span>
                  </span>
                </Link>
              ),
            )}
          </div>
        )}
        <p className="m-0 px-1 text-[11px] leading-relaxed text-muted">{t('dz_source_note')}</p>
      </Page>
    </>
  );
}

function CategoryView({ id }: { id: string }) {
  const { t } = useI18n();
  const bm = useBookmarks();
  const member = useIsMember();
  const c = DOA_CATEGORIES.find((x) => x.id === id);
  const seo = c ? doaCategoryMeta(c) : undefined;
  useSeo(seo?.title, seo?.description);
  if (!c) return <Navigate to="/doa" replace />;
  // Tamu melihat 3 bacaan pertama
  const items = member ? c.items : c.items.slice(0, PREVIEW.doaItems);
  return (
    <>
      <PageHeader title={c.title} subtitle={c.desc} />
      <Page>
        <EnNote />
        {items.map((d) => (
          <DoaCard key={d.id} d={d} bm={bm} />
        ))}
        {!member && c.items.length > items.length && <MemberMore />}
        <Link to="/doa" className="flex items-center justify-center gap-1 py-2 text-sm font-bold text-pine no-underline">
          {t('dz_all_cat')} <ChevronRight aria-hidden size={16} />
        </Link>
      </Page>
    </>
  );
}

function SavedView() {
  const { t } = useI18n();
  const bm = useBookmarks();
  const items = ALL_DOA.filter((d) => bm.has(d.id));
  return (
    <>
      <PageHeader title={t('dz_saved')} subtitle={t('dz_saved_sub')} />
      <Page>
        {items.length === 0 ? (
          <Card className="flex flex-col items-center gap-2 p-6 text-center">
            <Bookmark aria-hidden size={28} className="text-muted" />
            <p className="m-0 text-sm text-muted">{t('dz_saved_empty')}</p>
            <Link to="/doa" className="text-sm font-bold text-pine">
              {t('dz_all_cat')}
            </Link>
          </Card>
        ) : (
          items.map((d) => <DoaCard key={d.id} d={d} bm={bm} catTitle={DOA_CATEGORIES.find((c) => c.id === d.cat)?.title} />)
        )}
      </Page>
    </>
  );
}

export default function DuaPage() {
  const { cat } = useParams();
  if (!cat) return <Home />;
  if (cat === 'tersimpan') return <SavedView />;
  return <CategoryView key={cat} id={cat} />;
}
