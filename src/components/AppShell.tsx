import { useEffect, type ReactNode } from 'react';
import { Outlet, useLocation } from 'react-router';
import { BottomNav } from './BottomNav';
import { useAdhanReminders } from '../hooks/useAdhanReminders';
import { PrivacyNotice } from './Tracking';

/** Kolom aplikasi selebar HP; di layar lebar tampil di tengah. */
export function Frame({ children }: { children: ReactNode }) {
  return <div className="relative mx-auto min-h-dvh w-full max-w-[480px] bg-sand shadow-[0_0_40px_rgba(19,38,29,0.08)]">{children}</div>;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function AppShell() {
  useAdhanReminders();
  return (
    <Frame>
      <ScrollToTop />
      <main className="pb-32">
        <Outlet />
      </main>
      <PrivacyNotice />
      <BottomNav />
    </Frame>
  );
}
