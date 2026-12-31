import { useEffect, useState, type ComponentType } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Check, Footprints, Hotel, BarChart3, Bell, BookOpen, BookOpenText, Calculator, Clock, GraduationCap, CloudSun, Compass, Siren, HandHeart, Images, Newspaper, Tent, Wifi, Landmark, Languages, Map, MapPinned, ScrollText, Mic2, Users, type LucideIcon, Headphones, Play } from 'lucide-react';
import { CitySilhouette } from '../components/CitySilhouette';
import { KaabaIcon } from '../components/KaabaIcon';
import { BELAJAR_STEP_IDS } from '../data/belajarMeta';
import { loadBelajarDone } from '../lib/belajarProgress';
import { EVT_PROGRESS_SYNCED } from '../lib/progressSync';
import { SIRAH_TOTAL } from '../data/sirahMeta';
import { FUSHA_META, FUSHA_UNIT_TOTAL } from '../data/fushaMeta';
import { unitDone, useFusha } from '../lib/fushaProgress';
import { useReadProgress } from '../lib/readProgress';
import { usePendamping, type PendampingStore } from '../lib/pendamping';
import { useI18n, type TKey } from '../i18n';
import { useAppState } from '../state/AppState';
import { useAuth } from '../state/Auth';
import { useNow } from '../hooks/useNow';
import { formatAst, nextPrayer, remaining } from '../lib/prayer';
import { crowdNow } from '../lib/crowd';
import { CityToggle } from '../components/ui';
import { loadStore, pageOfAyah, surahAyah } from '../lib/quran';

/** Kartu Al-Qur'an: lanjutkan dari batas bacaan terakhir. */
function QuranCard() {
  const { t } = useI18n();
  const mark = loadStore().mark;
  const info = mark ? surahAyah(mark.ayah) : null;
  const page = mark ? pageOfAyah(mark.ayah) : 0;
  return (
    <div className="px-5 pt-7">
      <Link
        to={mark ? `/quran/hal/${page}#a${mark.ayah}` : '/quran'}
        className="flex items-center gap-3.5 rounded-[22px] bg-ink p-4 text-white"
      >
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[18px] bg-gold text-ink">
          <BookOpenText aria-hidden size={28} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-extrabold">
            {t('quran_title')}
          </span>
          <span className="block text-xs leading-snug text-sub">
            {info ? `${t('quran_last_mark')}: ${info.name} ${info.ayah} · ${t('quran_page_n', { n: page })}` : t('quran_home_desc')}
          </span>
        </span>
        <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink-2 text-gold">
          <ArrowRight size={18} />
        </span>
      </Link>
    </div>
  );
}

type Badge = 'live' | 'new' | 'login' | 'soon';
const menus: { to: string; label: TKey; Icon: LucideIcon; badge?: Badge }[] = [
  // Ibadah harian
  { to: '/jadwal-shalat', label: 'menu_prayer', Icon: Clock },
  { to: '/live', label: 'menu_live', Icon: Landmark, badge: 'live' },
  { to: '/doa', label: 'menu_dua', Icon: HandHeart },
  { to: '/jadwal-shalat/kiblat', label: 'menu_qibla', Icon: Compass },
  // Manasik
  { to: '/estimasi', label: 'menu_estimator', Icon: Calculator },
  { to: '/jurnal', label: 'menu_journal', Icon: BookOpen },
  { to: '/peta', label: 'menu_map', Icon: Map, badge: 'new' },
  { to: '/tren', label: 'menu_trend', Icon: BarChart3 },
  // Ilmu
  { to: '/kajian', label: 'menu_kajian_all', Icon: GraduationCap },
  { to: '/fawaid', label: 'menu_fawaid', Icon: Images },
  { to: '/imam', label: 'menu_imam', Icon: Mic2 },
  { to: '/berita', label: 'menu_news', Icon: Newspaper },
  // Perjalanan
  { to: '/hotel-kuliner', label: 'menu_hotel', Icon: Hotel, badge: 'new' },
  { to: '/cuaca', label: 'menu_weather', Icon: CloudSun },
  { to: '/roaming', label: 'menu_roaming', Icon: Wifi },
  { to: '/darurat', label: 'menu_emergency', Icon: Siren, badge: 'new' },
];

const badgeStyle: Record<Badge, string> = {
  live: 'bg-live text-white',
  new: 'bg-gold text-ink',
  login: 'bg-ink text-white',
  soon: 'bg-ink text-gold',
};
const badgeKey: Record<Badge, TKey> = { live: 'badge_live', new: 'badge_new', login: 'badge_login', soon: 'badge_soon' };

/** Palet kartu fitur di beranda: latar gradasi lembut + kotak ikon berwarna senada. */
const TONES = {
  gold: {
    card: 'border-line bg-[linear-gradient(150deg,#FFFFFF_35%,#FBF0D6_100%)]',
    tile: 'bg-gold',
    ink: 'text-ink',
    mark: 'text-gold/[0.12]',
    desc: 'text-muted',
    arrow: 'bg-cream text-gold-deep',
  },
  pine: {
    card: 'border-line bg-[linear-gradient(150deg,#FFFFFF_35%,#E3EEE6_100%)]',
    tile: 'bg-pine',
    ink: 'text-white',
    mark: 'text-pine/[0.07]',
    desc: 'text-muted',
    arrow: 'bg-mint text-pine',
  },
} as const;
type Tone = (typeof TONES)[keyof typeof TONES];

/** Baris fitur di panel "Belajar & Ziarah": ikon bergaya grid menu, deskripsi satu baris. */
function FeatureRow({ to, Icon, title, desc, badge, progress, last }: { to: string; Icon: LucideIcon; title: string; desc: string; badge?: Badge; progress?: { n: number; total: number }; last?: boolean }) {
  const { t } = useI18n();
  return (
    <Link to={to} className={`flex items-center gap-3.5 px-4 py-3.5 ${last ? '' : 'border-b border-line-soft'}`}>
      <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] border border-line bg-white">
        <span className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-mint">
          <Icon aria-hidden size={20} className="text-pine" strokeWidth={1.8} />
        </span>
        {badge === 'new' && <span aria-hidden className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-gold ring-2 ring-white" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 text-[15px] font-extrabold">
          <span className="truncate">{title}</span>
          {badge && badge !== 'new' && (
            <span className={`shrink-0 rounded-lg px-[7px] py-0.5 text-[9px] font-extrabold tracking-wide ${badgeStyle[badge]}`}>{t(badgeKey[badge])}</span>
          )}
          {badge === 'new' && <span className="sr-only">{t('badge_new')}</span>}
        </span>
        <span className="block truncate text-xs text-muted">{desc}</span>
        {progress && (
          <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-ink/10" aria-hidden>
            <span className="block h-full rounded-full bg-gold" style={{ width: `${(progress.n / progress.total) * 100}%` }} />
          </span>
        )}
      </span>
      <ArrowRight aria-hidden size={18} className="shrink-0 text-gold-deep" />
    </Link>
  );
}

type CardIcon = ComponentType<{ size?: number; className?: string; strokeWidth?: number }>;

/**
 * Kartu bergaya Belajar dengan status: cincin progres di sekeliling ikon, lencana, keterangan, dan tombol.
 * Dipakai Belajar Haji/Umrah dan Pendamping Haji/Umrah.
 */
function StatusCard({ to, tone, Icon, title, state, pct, badge, desc, cta, ringIdle = false }: {
  to: string;
  tone: Tone;
  Icon: CardIcon;
  title: string;
  state: 'idle' | 'on' | 'done';
  pct: number;
  badge?: string;
  desc: string;
  cta: string;
  /** Tampilkan cincin titik-titik saat belum mulai. */
  ringIdle?: boolean;
}) {
  const R = 37;
  const C = 2 * Math.PI * R;
  const pine = tone === TONES.pine;
  const ringOn = pine ? '#1E4A35' : '#E2B24C';
  const ringOff = pine ? 'rgba(30,74,53,0.12)' : 'rgba(226,178,76,0.22)';
  const showRing = state !== 'idle' || ringIdle;
  return (
    <Link to={to} className={`group relative flex flex-col items-center gap-2 overflow-hidden rounded-[22px] border px-3 pt-4 pb-4 text-center ${tone.card}`}>
      <Icon aria-hidden size={96} strokeWidth={1.2} className={`pointer-events-none absolute -right-5 -bottom-6 ${tone.mark}`} />
      {badge && (
        <span
          className={`relative rounded-full px-2 py-0.5 text-[9.5px] font-extrabold tracking-[0.08em] uppercase ${
            state === 'done' ? 'bg-pine text-white' : state === 'on' ? 'bg-gold text-ink' : 'bg-white/80 text-muted ring-1 ring-line'
          }`}
        >
          {badge}
        </span>
      )}
      <span className="relative flex h-[84px] w-[84px] items-center justify-center">
        {showRing && (
          <svg aria-hidden viewBox="0 0 84 84" className="absolute inset-0 -rotate-90">
            <circle cx="42" cy="42" r={R} fill="none" stroke={ringOff} strokeWidth="3.5" strokeDasharray={state === 'idle' ? '2 5.5' : undefined} />
            {state !== 'idle' && (
              <circle
                cx="42"
                cy="42"
                r={R}
                fill="none"
                stroke={ringOn}
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray={`${Math.max(Math.min(pct, 1) * C, 0.01)} ${C}`}
                className="transition-[stroke-dasharray] duration-700"
              />
            )}
          </svg>
        )}
        <span className={`relative flex h-14 w-14 items-center justify-center rounded-[18px] shadow-sm transition-transform group-active:scale-95 ${tone.tile} ${tone.ink}`}>
          <Icon aria-hidden size={28} />
          {state === 'done' && (
            <span aria-hidden className="absolute -right-1.5 -bottom-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-pine text-white ring-[3px] ring-white">
              <Check size={14} strokeWidth={3} />
            </span>
          )}
        </span>
      </span>
      <span className="relative text-[15px] leading-tight font-extrabold">{title}</span>
      <span className={`relative mb-1 text-xs leading-snug ${state === 'done' ? 'font-semibold text-pine' : tone.desc}`}>{desc}</span>
      <span className={`relative mt-auto flex items-center gap-1 rounded-xl px-3.5 py-1.5 text-[13px] font-bold ${tone.arrow}`}>
        {cta} <ArrowRight aria-hidden size={14} />
      </span>
    </Link>
  );
}

/** Kartu Pendamping Haji/Umrah. */
function CompanionCard({ to, tone, Icon, title, store, idle }: { to: string; tone: Tone; Icon: LucideIcon; title: string; store: PendampingStore; idle: string }) {
  const { t } = useI18n();
  const { run } = store;
  const total = run.total || 1;
  const state = run.finishedAt ? 'done' : run.startedAt ? 'on' : 'idle';
  return (
    <StatusCard
      to={to}
      tone={tone}
      Icon={Icon}
      title={title}
      state={state}
      pct={state === 'done' ? 1 : run.step / total}
      ringIdle
      badge={t(state === 'done' ? 'comp_badge_done' : state === 'on' ? 'comp_badge_on' : 'comp_badge')}
      desc={state === 'done' ? t('comp_done_desc') : state === 'on' ? t('pu_step_of', { n: run.step + 1, total }) : idle}
      cta={t(state === 'done' ? 'comp_view' : state === 'on' ? 'comp_continue' : 'comp_start')}
    />
  );
}

/** Kartu Belajar Haji/Umrah dengan progres materi yang sudah ditandai selesai. */
function LearnCard({ kind, tone, Icon }: { kind: 'haji' | 'umrah'; tone: Tone; Icon: CardIcon }) {
  const { t } = useI18n();
  const ids = BELAJAR_STEP_IDS[kind] as readonly string[];
  const count = () => loadBelajarDone(kind).filter((id) => ids.includes(id)).length;
  const [n, setN] = useState(count);
  useEffect(() => {
    const on = () => setN(count());
    window.addEventListener(EVT_PROGRESS_SYNCED, on);
    return () => window.removeEventListener(EVT_PROGRESS_SYNCED, on);
  }, [kind]);
  const total = ids.length;
  const state = n >= total ? 'done' : n > 0 ? 'on' : 'idle';
  const haji = kind === 'haji';
  return (
    <StatusCard
      to={`/belajar/${kind}`}
      tone={tone}
      Icon={Icon}
      title={t(haji ? 'learn_hajj' : 'learn_umrah')}
      state={state}
      pct={n / total}
      badge={state === 'done' ? t(haji ? 'learn_ready_haji' : 'learn_ready_umrah') : state === 'on' ? t('learn_badge_on') : undefined}
      desc={
        state === 'done'
          ? t(haji ? 'learn_done_haji' : 'learn_done_umrah')
          : state === 'on'
            ? t('learn_progress', { n, total })
            : t(haji ? 'learn_hajj_desc' : 'learn_umrah_desc')
      }
      cta={t(state === 'done' ? 'learn_review' : state === 'on' ? 'comp_continue' : 'learn_open')}
    />
  );
}

export default function HomePage() {
  const { progress: sirahProg } = useReadProgress('sirah');
  const { store: umrah } = usePendamping('umrah');
  const { store: haji } = usePendamping('haji');
  const sirahDone = Math.min(new Set(sirahProg.done).size, SIRAH_TOTAL);
  const fusha = useFusha();
  const fushaDone = FUSHA_META.reduce((n, l) => n + l.units.filter((id) => unitDone(fusha, id)).length, 0);
  const { t, lang, setLang } = useI18n();
  const { city } = useAppState();
  const { user, displayName, isAdmin } = useAuth();
  const now = useNow(1000 * 15);
  const next = nextPrayer(city, now);
  const left = remaining(next.time, now);
  const crowd = crowdNow(city, now, lang);
  const mosque = t(city === 'makkah' ? 'haram' : 'nabawi');

  return (
    <div>
      {/* Bagian atas gelap */}
      <div className="flex flex-col gap-[18px] bg-ink px-5 pt-5 pb-[120px]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src="/logo-96.webp" alt="" width={48} height={48} className="h-12 w-12 rounded-full" />
            <h1 className="m-0 text-[22px] font-extrabold tracking-tight text-white">
              Haramain <span className="text-gold">Life</span>
            </h1>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setLang(lang === 'id' ? 'en' : 'id')}
              aria-label={t('switch_lang')}
              className="h-11 cursor-pointer rounded-full border border-ink-edge bg-transparent px-3.5 text-[13px] font-bold text-white"
            >
              {lang.toUpperCase()}
            </button>
            <Link
              to="/jadwal-shalat"
              aria-label={t('notifications')}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-ink-edge text-white"
            >
              <Bell aria-hidden size={22} />
            </Link>
          </div>
        </div>

        {/* Kartu sapaan & waktu */}
        <div className="relative flex flex-col gap-3.5 rounded-[22px] border border-ink-line bg-ink-2 p-[18px]">
          <CitySilhouette city={city} />
          <div className="relative flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="m-0 line-clamp-2 text-lg font-bold text-white">{user && displayName ? t('greeting_user', { name: displayName }) : t('greeting')}</p>
              <p className="m-0 mt-0.5 text-xs text-sub">{user ? t('greeting_user_sub') : t('greeting_sub')}</p>
            </div>
            {!user && (
              <Link to="/masuk" className="flex h-11 shrink-0 items-center rounded-full bg-gold px-[18px] text-sm font-extrabold whitespace-nowrap text-ink">
                {t('login')}
              </Link>
            )}
          </div>

          <div className="relative grid grid-cols-2">
            <div className="py-3 pr-3.5">
              <p className="m-0 text-xs font-semibold text-sub">{t('local_time', { city: t(city) })}</p>
              <p className="m-0 mt-0.5 text-[30px] font-extrabold tracking-tight text-white tabular-nums">{formatAst(now)}</p>
            </div>
            <Link to="/jadwal-shalat" className="block border-l border-ink-line py-3 pl-4">
              <p className="m-0 text-xs font-semibold text-sub">{t('next_prayer')}</p>
              <p className="m-0 mt-1 text-xl font-extrabold text-gold tabular-nums">
                {t(next.key)} {next.label}
              </p>
              <p className="m-0 text-xs text-sub">
                {left.h > 0 && `${left.h} ${t('hour')} `}
                {left.m} {t('minute')} {t('in_time')}
              </p>
            </Link>
          </div>

          <div className="relative">
            <CityToggle />
          </div>
        </div>
      </div>

      {/* Banner kepadatan */}
      <div className="relative mx-5 -mt-[100px] flex items-center gap-3.5 rounded-[22px] bg-cream py-4 pr-4 pl-[18px] shadow-[0_8px_24px_rgba(19,38,29,0.12)]">
        <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-2xl bg-ink">
          <Users aria-hidden size={26} className="text-gold" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="m-0 text-xs font-bold text-[#6B4A0C]">{t('crowd_now', { mosque })}</p>
          <p className="m-0 mt-0.5 text-[17px] font-extrabold">
            {crowd.status} · {crowd.density}%{' '}
            <span className="text-[11px] font-semibold text-[#6B4A0C]">({t(crowd.ramadan ? 'estimate_ramadan' : 'estimate')})</span>
          </p>
          <Link to="/estimasi" className="mt-1.5 inline-flex min-h-7 items-center gap-1 text-[13px] font-extrabold">
            {t('calc_umrah')} <ArrowRight aria-hidden size={16} strokeWidth={2.4} />
          </Link>
        </div>
      </div>

      {/* Grid menu */}
      <nav aria-label="Menu" className="grid grid-cols-4 gap-x-2.5 gap-y-[22px] px-5 pt-[26px]">
        {menus.map(({ to, label, Icon, badge: base }) => {
          // Paket Roaming baru dibuka untuk umum: label BARU.
          const badge: Badge | undefined = to === '/roaming' ? 'new' : base;
          return (
          <Link key={to} to={to === '/live' ? `/live/${city}` : to} className="flex flex-col items-center gap-2">
            <span className="relative flex h-16 w-16 items-center justify-center rounded-[20px] border border-line bg-white">
              <span className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-mint">
                <Icon aria-hidden size={22} className="text-pine" strokeWidth={1.8} />
              </span>
              {badge && (
                <span
                  className={`absolute -top-[9px] left-1/2 -translate-x-1/2 rounded-lg px-[7px] py-0.5 text-[9px] font-extrabold tracking-wide whitespace-nowrap ${badgeStyle[badge]}`}
                >
                  {t(badgeKey[badge])}
                </span>
              )}
            </span>
            <span className="text-center text-xs leading-tight font-semibold">{t(label)}</span>
          </Link>
          );
        })}
      </nav>

      {/* Al-Qur'an */}
      <QuranCard />

      {/* Belajar Haji & Umrah, dengan progres materi */}
      <section className="grid grid-cols-2 gap-3 px-5 pt-3">
        <LearnCard kind="haji" tone={TONES.gold} Icon={Tent} />
        <LearnCard kind="umrah" tone={TONES.pine} Icon={KaabaIcon} />
      </section>

      {/* Pendamping Haji & Umrah, tepat di bawah kartu Belajar dan senada */}
      <section aria-label={t('comp_section')} className="grid grid-cols-2 gap-3 px-5 pt-3">
        <CompanionCard to="/pendamping-haji" tone={TONES.gold} Icon={Tent} title={t('ph_title')} store={haji} idle={t('comp_haji_desc')} />
        <CompanionCard to="/pendamping-umrah" tone={TONES.pine} Icon={Footprints} title={t('pu_title')} store={umrah} idle={t('comp_umrah_desc')} />
      </section>
      {/* Belajar & Ziarah: Sirah sebagai kartu unggulan, fitur lain dalam satu panel */}
      <section className="px-5 pt-7">
        <h2 className="m-0 mb-3 text-lg font-extrabold">{t('learn_section')}</h2>
        <Link
          to="/sirah"
          className="relative flex flex-col gap-2 overflow-hidden rounded-[22px] bg-[linear-gradient(135deg,#1F4A35_0%,#13261D_70%)] p-4"
        >
          <ScrollText aria-hidden size={110} strokeWidth={1.1} className="pointer-events-none absolute -right-4 -bottom-6 text-gold/15" />
          {sirahDone === 0 && <span className="relative self-start rounded-lg bg-gold px-[9px] py-[3px] text-[10px] font-extrabold text-ink">{t('badge_new')}</span>}
          <span className="relative text-base leading-snug font-extrabold text-white">{t('sirah_title')}</span>
          <span className="relative max-w-[250px] text-xs text-sub">
            {sirahDone > 0 ? t('read_done_n', { n: sirahDone, total: SIRAH_TOTAL }) : t('sirah_home_desc')}
          </span>
          {sirahDone > 0 && (
            <span className="relative block h-1.5 max-w-[250px] overflow-hidden rounded-full bg-white/15" aria-hidden>
              <span className="block h-full rounded-full bg-gold" style={{ width: `${(sirahDone / SIRAH_TOTAL) * 100}%` }} />
            </span>
          )}
          <span className="relative mt-1 inline-flex items-center gap-1.5 self-start rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold text-gold">
            {t(sirahDone > 0 ? 'sirah_cta_continue' : 'sirah_cta_start')} <ArrowRight aria-hidden size={13} />
          </span>
        </Link>
        <div className="mt-3 overflow-hidden rounded-[22px] border border-line bg-white">
          <FeatureRow to="/bahasa-arab" Icon={Languages} title={t('ar_home_title')} desc={t('ar_home_desc')} badge="new" />
          <FeatureRow
            to="/bahasa-arab/fusha"
            Icon={GraduationCap}
            title={t('fusha_home_title')}
            desc={fushaDone > 0 ? t('fusha_home_done', { n: fushaDone, total: FUSHA_UNIT_TOTAL }) : t('fusha_home_desc')}
            badge={!isAdmin ? 'soon' : fushaDone > 0 ? undefined : 'new'}
            progress={fushaDone > 0 ? { n: fushaDone, total: FUSHA_UNIT_TOTAL } : undefined}
          />
          <FeatureRow to="/ziyarah" Icon={MapPinned} title={t('ziy_title')} desc={t('ziy_home_desc')} last />
        </div>
      </section>

      {/* Sorotan */}
      <section className="pt-7 pl-5">
        <h2 className="m-0 mb-3 pr-5 text-lg font-extrabold">{t('highlights')}</h2>
        <div className="scroll-row flex gap-3 overflow-x-auto pr-5 pb-1">
          <Link
            to="/imam/murottal"
            className="relative flex w-[268px] shrink-0 flex-col gap-2 overflow-hidden rounded-[20px] bg-[linear-gradient(135deg,#1F4A35_0%,#13261D_70%)] p-4"
          >
            <Headphones aria-hidden size={92} strokeWidth={1.2} className="pointer-events-none absolute -right-4 -bottom-5 text-gold/15" />
            <span className="self-start rounded-lg bg-gold px-[9px] py-[3px] text-[10px] font-extrabold text-ink">{t('hl_murottal_badge')}</span>
            <span className="text-base leading-snug font-extrabold text-white">{t('hl_murottal_title')}</span>
            <span className="text-xs text-sub">{t('hl_murottal_desc')}</span>
            <span className="mt-1 inline-flex items-center gap-1.5 self-start rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold text-gold">
              <Play aria-hidden size={13} fill="currentColor" /> {t('hl_murottal_cta')}
            </span>
          </Link>
          <Link to="/estimasi" className="flex w-[268px] shrink-0 flex-col gap-2 rounded-[20px] bg-ink p-4">
            <span className="self-start rounded-lg bg-gold px-[9px] py-[3px] text-[10px] font-extrabold text-ink">{t('hl_tips_badge')}</span>
            <span className="text-base leading-snug font-extrabold text-white">{t(crowd.ramadan ? 'hl_tips_title_ramadan' : 'hl_tips_title')}</span>
            <span className="text-xs text-sub">{t(crowd.ramadan ? 'hl_tips_desc_ramadan' : 'hl_tips_desc')}</span>
          </Link>
          <Link to="/live/makkah" className="flex w-[268px] shrink-0 flex-col gap-2 rounded-[20px] border border-line bg-white p-4">
            <span className="self-start rounded-lg bg-[#FDE2E0] px-[9px] py-[3px] text-[10px] font-extrabold text-[#9B1C14]">{t('hl_live_badge')}</span>
            <span className="text-base leading-snug font-extrabold">{t('hl_live_title')}</span>
            <span className="text-xs text-muted">{t('hl_live_desc')}</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
