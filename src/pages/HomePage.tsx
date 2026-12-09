import { Link } from 'react-router';
import { ArrowRight, Hotel, BarChart3, Bell, BookOpen, BookOpenText, Calculator, Clock, GraduationCap, CloudSun, Compass, Siren, HandHeart, Images, Newspaper, Tent, Wifi, Landmark, Languages, Map, MapPinned, ScrollText, Mic2, Users, type LucideIcon, Headphones, Play } from 'lucide-react';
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
    card: 'border-[#EBD7A6] bg-[linear-gradient(150deg,#FFF8E6_0%,#F8E3B0_100%)]',
    tile: 'bg-[linear-gradient(140deg,#E8B94F,#C68B1E)]',
    mark: 'text-[#C68B1E]/15',
    desc: 'text-[#6E4E12]',
    arrow: 'bg-[#C68B1E] text-white',
    ink: 'text-white',
  },
  teal: {
    card: 'border-[#BFE0D5] bg-[linear-gradient(150deg,#EEF8F4_0%,#C9E8DD_100%)]',
    tile: 'bg-[linear-gradient(140deg,#4FA38E,#2D7766)]',
    mark: 'text-[#2D7766]/15',
    desc: 'text-[#245E51]',
    arrow: 'bg-[#2D7766] text-white',
    ink: 'text-white',
  },
  clay: {
    card: 'border-[#F0CDBB] bg-[linear-gradient(120deg,#FFF4EE_0%,#F7D9C8_100%)]',
    tile: 'bg-[linear-gradient(140deg,#E07A52,#B4532F)]',
    mark: 'text-[#B4532F]/12',
    desc: 'text-[#7A3A20]',
    arrow: 'bg-[#B4532F] text-white',
    ink: 'text-white',
  },
  sage: {
    card: 'border-[#C9DECF] bg-[linear-gradient(120deg,#F1F7F2_0%,#D3E7D8_100%)]',
    tile: 'bg-[linear-gradient(140deg,#3D7A5A,#1E4A35)]',
    mark: 'text-[#1E4A35]/12',
    desc: 'text-[#2F5D46]',
    arrow: 'bg-pine text-white',
    ink: 'text-white',
  },
  navy: {
    card: 'border-transparent bg-[linear-gradient(125deg,#1F3B5E_0%,#12243B_100%)] text-white',
    tile: 'bg-[linear-gradient(140deg,#F0C766,#D19A2A)]',
    mark: 'text-gold/15',
    desc: 'text-[#C4D2E3]',
    arrow: 'bg-gold text-ink',
    ink: 'text-ink',
  },
} as const;
type Tone = (typeof TONES)[keyof typeof TONES];

function FeatureCard({ to, tone, Icon, title, desc, badge }: { to: string; tone: Tone; Icon: LucideIcon; title: string; desc: string; badge?: string }) {
  return (
    <div className="px-5 pt-3">
      <Link to={to} className={`relative flex items-center gap-3.5 overflow-hidden rounded-[22px] border p-4 ${tone.card}`}>
        <Icon aria-hidden size={96} strokeWidth={1.1} className={`pointer-events-none absolute right-14 -bottom-10 ${tone.mark}`} />
        <span className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-[18px] shadow-md ${tone.tile} ${tone.ink}`}>
          <Icon aria-hidden size={28} />
        </span>
        <span className="relative min-w-0 flex-1">
          <span className="flex items-center gap-2 text-[15px] font-extrabold">
            {title}
            {badge && <span className="rounded-full bg-gold px-2 py-0.5 text-[10px] font-extrabold text-ink">{badge}</span>}
          </span>
          <span className={`block text-xs leading-snug ${tone.desc}`}>{desc}</span>
        </span>
        <span aria-hidden className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full shadow-sm ${tone.arrow}`}>
          <ArrowRight size={18} />
        </span>
      </Link>
    </div>
  );
}

export default function HomePage() {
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
        <div className="flex flex-col gap-3.5 rounded-[22px] border border-ink-line bg-ink-2 p-[18px]">
          <div className="flex items-center justify-between gap-3">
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

          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-ink-line">
            <div className="bg-ink-2 py-3 pr-3.5">
              <p className="m-0 text-xs font-semibold text-sub">{t('local_time', { city: t(city) })}</p>
              <p className="m-0 mt-0.5 text-[30px] font-extrabold tracking-tight text-white tabular-nums">{formatAst(now)}</p>
            </div>
            <Link to="/jadwal-shalat" className="block bg-ink-2 py-3 pl-4">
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

          <CityToggle />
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

      {/* Grid menu */}
      <nav aria-label="Menu" className="grid grid-cols-4 gap-x-2.5 gap-y-[22px] px-5 pt-[26px]">
        {menus.map(({ to, label, Icon, badge: base }) => {
          // Paket Roaming sementara hanya untuk admin; pengguna lain melihat label SEGERA.
          const badge: Badge | undefined = to === '/roaming' ? (isAdmin ? 'new' : 'soon') : base;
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

      {/* Belajar Haji & Umrah */}
      <section className="grid grid-cols-2 gap-3 px-5 pt-3">
        {(
          [
            { to: '/belajar/haji', title: 'learn_hajj', desc: 'learn_hajj_desc', tone: TONES.gold, Icon: Tent },
            { to: '/belajar/umrah', title: 'learn_umrah', desc: 'learn_umrah_desc', tone: TONES.teal, Icon: KaabaIcon },
          ] as const
        ).map(({ to, title, desc, tone, Icon }) => (
          <Link
            key={to}
            to={to}
            className={`relative flex flex-col items-center gap-2 overflow-hidden rounded-[22px] border px-3 pt-5 pb-4 text-center ${tone.card}`}
          >
            <Icon aria-hidden size={96} strokeWidth={1.2} className={`pointer-events-none absolute -right-5 -bottom-6 ${tone.mark}`} />
            <span className={`relative flex h-14 w-14 items-center justify-center rounded-[18px] text-white shadow-md ${tone.tile}`}>
              <Icon aria-hidden size={28} />
            </span>
            <span className="relative mt-1 text-[15px] font-extrabold">{t(title)}</span>
            <span className={`relative text-xs leading-snug ${tone.desc}`}>{t(desc)}</span>
            <span className={`relative mt-1 flex items-center gap-1 rounded-xl px-3.5 py-1.5 text-[13px] font-bold text-white ${tone.tile}`}>
              {t('learn_open')} <ArrowRight aria-hidden size={14} />
            </span>
          </Link>
        ))}
      </section>

      <FeatureCard to="/bahasa-arab" tone={TONES.clay} Icon={Languages} title={t('ar_home_title')} desc={t('ar_home_desc')} badge={t('badge_new')} />
      <FeatureCard to="/ziyarah" tone={TONES.sage} Icon={MapPinned} title={t('ziy_title')} desc={t('ziy_home_desc')} />
      <FeatureCard to="/sirah" tone={TONES.navy} Icon={ScrollText} title={t('sirah_title')} desc={t('sirah_home_desc')} badge={t('badge_new')} />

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
