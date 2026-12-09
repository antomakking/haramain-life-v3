import { Link } from 'react-router';
import { ArrowRight, Hotel, BarChart3, Bell, BookOpen, BookOpenText, Calculator, Clock, GraduationCap, CloudSun, Compass, Siren, HandHeart, Images, Newspaper, Tent, Wifi, Landmark, Languages, Map, MapPinned, ScrollText, Mic2, Users, type LucideIcon, Headphones, Play } from 'lucide-react';
import { CitySilhouette } from '../components/CitySilhouette';
import { SIRAH_TOTAL } from '../data/sirahMeta';
import { useReadProgress } from '../lib/readProgress';
import { useI18n, type TKey } from '../i18n';
import { useAppState } from '../state/AppState';
import { useAuth } from '../state/Auth';
import { useNow } from '../hooks/useNow';
import { formatAst, nextPrayer, remaining } from '../lib/prayer';
import { crowdNow } from '../lib/crowd';
import { CityToggle } from '../components/ui';
import { loadStore, pageOfAyah, surahAyah } from '../lib/quran';

/** Ikon Ka'bah sederhana (lucide belum punya). */
function KaabaIcon({ size = 24, className, strokeWidth = 1.8 }: { size?: number; className?: string; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" aria-hidden>
      <path d="M12 3 3.5 6.5v10L12 21l8.5-4.5v-10L12 3Z" />
      <path d="M3.5 6.5 12 10l8.5-3.5M12 10v11" />
      <path d="M3.5 9.5 12 13l8.5-3.5" strokeWidth={2.6} />
      <path d="M15 19.4v-4.6l2.6-1.1v4.3" />
    </svg>
  );
}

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
type MenuItem = { to: string; label: TKey; Icon: LucideIcon; badge?: Badge };
/** Menu beranda dikelompokkan per kebutuhan jamaah; warna kartu bergantian emas & hijau. */
const menuGroups: { title: TKey; tone: 'gold' | 'pine'; items: MenuItem[] }[] = [
  {
    title: 'grp_ibadah',
    tone: 'gold',
    items: [
      { to: '/jadwal-shalat', label: 'menu_prayer', Icon: Clock },
      { to: '/live', label: 'menu_live', Icon: Landmark, badge: 'live' },
      { to: '/doa', label: 'menu_dua', Icon: HandHeart },
      { to: '/jadwal-shalat/kiblat', label: 'menu_qibla', Icon: Compass },
    ],
  },
  {
    title: 'grp_manasik',
    tone: 'pine',
    items: [
      { to: '/estimasi', label: 'menu_estimator', Icon: Calculator },
      { to: '/jurnal', label: 'menu_journal', Icon: BookOpen },
      { to: '/peta', label: 'menu_map', Icon: Map, badge: 'new' },
      { to: '/tren', label: 'menu_trend', Icon: BarChart3 },
    ],
  },
  {
    title: 'grp_ilmu',
    tone: 'gold',
    items: [
      { to: '/kajian', label: 'menu_kajian_all', Icon: GraduationCap },
      { to: '/fawaid', label: 'menu_fawaid', Icon: Images },
      { to: '/imam', label: 'menu_imam', Icon: Mic2 },
      { to: '/berita', label: 'menu_news', Icon: Newspaper },
    ],
  },
  {
    title: 'grp_trip',
    tone: 'pine',
    items: [
      { to: '/hotel-kuliner', label: 'menu_hotel', Icon: Hotel, badge: 'new' },
      { to: '/cuaca', label: 'menu_weather', Icon: CloudSun },
      { to: '/roaming', label: 'menu_roaming', Icon: Wifi },
      { to: '/darurat', label: 'menu_emergency', Icon: Siren, badge: 'new' },
    ],
  },
];

/** Gaya kartu kelompok menu, senada dengan kartu fitur. */
const GROUP_TONE = {
  gold: {
    card: 'bg-[linear-gradient(160deg,#FFFFFF_40%,#FBF0D6_100%)]',
    dot: 'bg-gold',
    tile: 'bg-[#FBF0D6] text-gold-deep ring-1 ring-[#F1DFAF]',
    mark: 'text-gold/[0.14]',
  },
  pine: {
    card: 'bg-[linear-gradient(160deg,#FFFFFF_40%,#E3EEE6_100%)]',
    dot: 'bg-pine',
    tile: 'bg-mint text-pine ring-1 ring-[#D3E3D8]',
    mark: 'text-pine/[0.07]',
  },
} as const;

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
  ink: {
    card: 'border-transparent bg-ink text-white',
    tile: 'bg-gold',
    ink: 'text-ink',
    mark: 'text-gold/10',
    desc: 'text-sub',
    arrow: 'bg-ink-2 text-gold',
  },
} as const;
type Tone = (typeof TONES)[keyof typeof TONES];

function FeatureCard({ to, tone, Icon, title, desc, badge, progress }: { to: string; tone: Tone; Icon: LucideIcon; title: string; desc: string; badge?: string; progress?: { n: number; total: number } }) {
  return (
    <div className="px-5 pt-3">
      <Link to={to} className={`relative flex items-center gap-3.5 overflow-hidden rounded-[22px] border p-4 ${tone.card}`}>
        <Icon aria-hidden size={96} strokeWidth={1.1} className={`pointer-events-none absolute right-14 -bottom-10 ${tone.mark}`} />
        <span className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-[18px] shadow-sm ${tone.tile} ${tone.ink}`}>
          <Icon aria-hidden size={28} />
        </span>
        <span className="relative min-w-0 flex-1">
          <span className="flex items-center gap-2 text-[15px] font-extrabold">
            {title}
            {badge && <span className="rounded-full bg-gold px-2 py-0.5 text-[10px] font-extrabold text-ink">{badge}</span>}
          </span>
          <span className={`block text-xs leading-snug ${tone.desc}`}>{desc}</span>
          {progress && (
            <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-white/15" aria-hidden>
              <span className="block h-full rounded-full bg-gold" style={{ width: `${(progress.n / progress.total) * 100}%` }} />
            </span>
          )}
        </span>
        <span aria-hidden className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${tone.arrow}`}>
          <ArrowRight size={18} />
        </span>
      </Link>
    </div>
  );
}

export default function HomePage() {
  const { progress: sirahProg } = useReadProgress('sirah');
  const sirahDone = Math.min(new Set(sirahProg.done).size, SIRAH_TOTAL);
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
            <img src="/logo.png" alt="" className="h-12 w-12 rounded-full" />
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
            <span className="text-[11px] font-semibold text-[#6B4A0C]">({t('estimate')})</span>
          </p>
          <Link to="/estimasi" className="mt-1.5 inline-flex min-h-7 items-center gap-1 text-[13px] font-extrabold">
            {t('calc_umrah')} <ArrowRight aria-hidden size={16} strokeWidth={2.4} />
          </Link>
        </div>
      </div>

      {/* Menu, dikelompokkan */}
      <nav aria-label="Menu" className="flex flex-col gap-3 px-5 pt-[22px]">
        {menuGroups.map(({ title, tone, items }) => {
          const g = GROUP_TONE[tone];
          const Mark = items[0].Icon;
          return (
            <section key={title} aria-label={t(title)} className={`relative overflow-hidden rounded-[22px] border border-line px-2 pt-3 pb-3.5 ${g.card}`}>
              <Mark aria-hidden size={92} strokeWidth={1.1} className={`pointer-events-none absolute -right-5 -bottom-7 ${g.mark}`} />
              <h2 className="relative m-0 flex items-center gap-2 px-2.5 text-[11px] font-extrabold tracking-[0.08em] text-muted uppercase">
                <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${g.dot}`} />
                {t(title)}
              </h2>
              <div className="relative mt-3 grid grid-cols-4 gap-x-1">
                {items.map(({ to, label, Icon, badge: base }) => {
                  // Paket Roaming sementara hanya untuk admin; pengguna lain melihat label SEGERA.
                  const badge: Badge | undefined = to === '/roaming' ? (isAdmin ? 'new' : 'soon') : base;
                  const live = badge === 'live';
                  return (
                    <Link
                      key={to}
                      to={to === '/live' ? `/live/${city}` : to}
                      className="group flex flex-col items-center gap-1.5 rounded-2xl px-0.5 pt-1.5 pb-1 transition-colors active:bg-black/[0.04]"
                    >
                      <span
                        className={`relative flex h-[52px] w-[52px] items-center justify-center rounded-[17px] transition-transform group-active:scale-95 ${
                          live ? 'bg-ink text-gold shadow-[0_6px_14px_-6px_rgba(19,38,29,0.6)]' : `${g.tile} shadow-[0_4px_10px_-6px_rgba(19,38,29,0.25)]`
                        }`}
                      >
                        <Icon aria-hidden size={24} strokeWidth={1.8} />
                        {badge && (
                          <span
                            className={`absolute -top-2 -right-2.5 flex items-center gap-1 rounded-full px-1.5 py-px text-[8.5px] font-extrabold tracking-wide whitespace-nowrap shadow-sm ${badgeStyle[badge]}`}
                          >
                            {live && <span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />}
                            {t(badgeKey[badge])}
                          </span>
                        )}
                      </span>
                      <span className="text-center text-[11.5px] leading-tight font-semibold text-ink">{t(label)}</span>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </nav>

      {/* Al-Qur'an */}
      <QuranCard />

      {/* Belajar Haji & Umrah */}
      <section className="grid grid-cols-2 gap-3 px-5 pt-3">
        {(
          [
            { to: '/belajar/haji', title: 'learn_hajj', desc: 'learn_hajj_desc', tone: TONES.gold, Icon: Tent },
            { to: '/belajar/umrah', title: 'learn_umrah', desc: 'learn_umrah_desc', tone: TONES.pine, Icon: KaabaIcon },
          ] as const
        ).map(({ to, title, desc, tone, Icon }) => (
          <Link
            key={to}
            to={to}
            className={`relative flex flex-col items-center gap-2 overflow-hidden rounded-[22px] border px-3 pt-5 pb-4 text-center ${tone.card}`}
          >
            <Icon aria-hidden size={96} strokeWidth={1.2} className={`pointer-events-none absolute -right-5 -bottom-6 ${tone.mark}`} />
            <span className={`relative flex h-14 w-14 items-center justify-center rounded-[18px] shadow-sm ${tone.tile} ${tone.ink}`}>
              <Icon aria-hidden size={28} />
            </span>
            <span className="relative mt-1 text-[15px] font-extrabold">{t(title)}</span>
            <span className={`relative text-xs leading-snug ${tone.desc}`}>{t(desc)}</span>
            <span className={`relative mt-1 flex items-center gap-1 rounded-xl px-3.5 py-1.5 text-[13px] font-bold ${tone.arrow}`}>
              {t('learn_open')} <ArrowRight aria-hidden size={14} />
            </span>
          </Link>
        ))}
      </section>

      <FeatureCard to="/bahasa-arab" tone={TONES.gold} Icon={Languages} title={t('ar_home_title')} desc={t('ar_home_desc')} badge={t('badge_new')} />
      <FeatureCard to="/ziyarah" tone={TONES.pine} Icon={MapPinned} title={t('ziy_title')} desc={t('ziy_home_desc')} />
      <FeatureCard
        to="/sirah"
        tone={TONES.ink}
        Icon={ScrollText}
        title={t('sirah_title')}
        desc={sirahDone > 0 ? t('read_done_n', { n: sirahDone, total: SIRAH_TOTAL }) : t('sirah_home_desc')}
        badge={sirahDone > 0 ? undefined : t('badge_new')}
        progress={sirahDone > 0 ? { n: sirahDone, total: SIRAH_TOTAL } : undefined}
      />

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
            <span className="text-base leading-snug font-extrabold text-white">{t('hl_tips_title')}</span>
            <span className="text-xs text-sub">{t('hl_tips_desc')}</span>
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
