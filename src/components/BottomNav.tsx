import { NavLink } from 'react-router';
import { Home, Lock, Radio, ShoppingBag, User, type LucideIcon } from 'lucide-react';
import { useI18n, type TKey } from '../i18n';
import { useAppState } from '../state/AppState';

const items: { to: string; label: TKey; Icon: LucideIcon; end?: boolean }[] = [
  { to: '/', label: 'nav_home', Icon: Home, end: true },
  { to: '/store', label: 'nav_store', Icon: ShoppingBag },
  { to: '/riwayat', label: 'nav_history', Icon: Lock },
  { to: '/profil', label: 'nav_profile', Icon: User },
];

function Item({ to, label, Icon, end }: (typeof items)[number]) {
  const { t } = useI18n();
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `flex min-h-12 flex-col items-center justify-center gap-1 ${isActive ? 'text-gold-nav' : 'text-muted'}`
      }
    >
      {({ isActive }) => (
        <>
          <Icon aria-hidden size={24} strokeWidth={isActive ? 2.2 : 1.8} />
          <span className={`text-[11px] ${isActive ? 'font-extrabold' : 'font-semibold'}`}>{t(label)}</span>
        </>
      )}
    </NavLink>
  );
}

export function BottomNav() {
  const { t } = useI18n();
  const { city } = useAppState();
  return (
    <nav
      aria-label={t('nav_main')}
      className="fixed bottom-0 left-1/2 z-40 grid h-[84px] w-full max-w-[480px] -translate-x-1/2 grid-cols-5 items-center rounded-t-3xl border-t border-line bg-white px-1.5 pb-[env(safe-area-inset-bottom)]"
    >
      <Item {...items[0]} />
      <Item {...items[1]} />
      <NavLink to={`/live/${city}`} aria-label={t('live_title')} className="flex justify-center">
        <span className="-mt-10 flex h-[68px] w-[68px] flex-col items-center justify-center gap-px rounded-full border-4 border-sand bg-ink">
          <Radio aria-hidden size={22} className="text-gold" strokeWidth={2} />
          <span className="text-[10px] font-extrabold text-white">{t('nav_live')}</span>
        </span>
      </NavLink>
      <Item {...items[2]} />
      <Item {...items[3]} />
    </nav>
  );
}
