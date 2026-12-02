import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { BarChart3, Bell, LayoutDashboard, ChevronRight, Download, Info, Languages, LogOut, MapPin, Shield, User, type LucideIcon } from 'lucide-react';
import { useI18n } from '../i18n';
import { useAppState } from '../state/AppState';
import { usePwaInstall } from '../lib/pwa';
import { useAuth } from '../state/Auth';
import { analyticsEnabled, setAnalyticsEnabled, trackEvent } from '../lib/analytics';
import { PageHeader } from '../components/PageHeader';
import { Page } from '../components/ui';

function Row({ Icon, label, children }: { Icon: LucideIcon; label: string; children?: ReactNode }) {
  return (
    <div className="flex min-h-14 items-center gap-3 border-b border-line-soft px-4 last:border-b-0">
      <Icon aria-hidden size={20} className="shrink-0 text-pine" />
      <span className="flex-1 text-sm font-semibold">{label}</span>
      {children}
    </div>
  );
}

function LinkRow({ Icon, label, to }: { Icon: LucideIcon; label: string; to: string }) {
  return (
    <Link to={to} className="flex min-h-14 items-center gap-3 border-b border-line-soft px-4 last:border-b-0">
      <Icon aria-hidden size={20} className="shrink-0 text-pine" />
      <span className="flex-1 text-sm font-semibold">{label}</span>
      <ChevronRight aria-hidden size={18} className="text-[#8A9A90]" />
    </Link>
  );
}

function MiniSeg<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-1 rounded-xl bg-sand p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          onClick={() => onChange(o.value)}
          className={`min-h-9 cursor-pointer rounded-lg border-0 px-2.5 text-xs font-bold ${o.value === value ? 'bg-ink text-white' : 'bg-transparent text-ink'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function ProfilePage() {
  const { t, lang, setLang } = useI18n();
  const { city, setCity, adhanEnabled, setAdhanEnabled } = useAppState();
  const pwa = usePwaInstall();
  const auth = useAuth();
  const [installMsg, setInstallMsg] = useState('');
  const [stats, setStats] = useState(analyticsEnabled);
  const toggleStats = () => {
    setAnalyticsEnabled(!stats);
    setStats(!stats);
  };

  const onInstall = async () => {
    if (pwa.installed) return setInstallMsg(t('installed'));
    if (pwa.canPrompt) {
      const res = await pwa.install();
      if (res === 'accepted') trackEvent('install_app');
      return;
    }
    setInstallMsg(pwa.ios ? t('install_ios') : t('install_unsupported'));
  };

  const toggleAdhan = async () => {
    const next = !adhanEnabled;
    setAdhanEnabled(next);
    if (next && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  };

  return (
    <>
      <PageHeader title={t('profile_title')} back={false} right={<span />}>
        <div className="flex items-center gap-3.5">
          <span className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 ${auth.user ? 'border-gold bg-ink-2' : 'border-ink-edge bg-ink-2'}`}>
            {auth.user && auth.displayName ? (
              <span className="text-2xl font-extrabold text-gold">{auth.displayName.charAt(0).toUpperCase()}</span>
            ) : (
              <User aria-hidden size={30} className="text-sub" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <p className="m-0 truncate text-lg font-extrabold text-white">{auth.user ? auth.displayName : t('guest')}</p>
            <p className="m-0 mt-0.5 truncate text-xs text-sub">{auth.user ? auth.user.email : t('not_signed_in')}</p>
          </div>
        </div>
        {auth.user ? (
          <button
            type="button"
            onClick={() => auth.signOut()}
            className="flex h-[46px] cursor-pointer items-center justify-center gap-2 rounded-[14px] border border-ink-edge bg-transparent text-sm font-bold text-white"
          >
            <LogOut aria-hidden size={18} /> {t('sign_out')}
          </button>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            <Link to="/masuk" className="flex h-[46px] items-center justify-center rounded-[14px] bg-gold text-sm font-extrabold text-ink">
              {t('login')}
            </Link>
            <Link to="/masuk?tab=daftar" className="flex h-[46px] items-center justify-center rounded-[14px] border border-ink-edge text-sm font-bold text-white">
              {t('register')}
            </Link>
          </div>
        )}
      </PageHeader>

      <Page>
        {auth.isAdmin && (
          <Link to="/admin" className="flex min-h-14 items-center gap-3 rounded-[20px] bg-cream px-4 font-extrabold">
            <LayoutDashboard aria-hidden size={20} className="text-pine" />
            <span className="flex-1 text-sm">{t('admin_dashboard')}</span>
            <ChevronRight aria-hidden size={18} />
          </Link>
        )}
        <section>
          <h2 className="m-0 mx-1 mb-2 text-xs font-extrabold tracking-wide text-muted">{t('settings')}</h2>
          <div className="overflow-hidden rounded-[20px] border border-line bg-white">
            <Row Icon={Languages} label={t('language')}>
              <MiniSeg
                label={t('language')}
                value={lang}
                onChange={setLang}
                options={[
                  { value: 'id', label: 'ID' },
                  { value: 'en', label: 'EN' },
                ]}
              />
            </Row>
            <Row Icon={MapPin} label={t('default_city')}>
              <MiniSeg
                label={t('default_city')}
                value={city}
                onChange={setCity}
                options={[
                  { value: 'makkah', label: t('makkah') },
                  { value: 'madinah', label: t('madinah') },
                ]}
              />
            </Row>
            <Row Icon={Bell} label={t('adhan_notif')}>
              <button
                type="button"
                role="switch"
                aria-checked={adhanEnabled}
                aria-label={t('adhan_notif')}
                onClick={toggleAdhan}
                className={`flex h-8 w-[52px] cursor-pointer rounded-full border-0 p-[3px] ${adhanEnabled ? 'justify-end bg-pine' : 'justify-start bg-[#C9C2B3]'}`}
              >
                <span className="h-[26px] w-[26px] rounded-full bg-white" />
              </button>
            </Row>
            <Row Icon={BarChart3} label={t('analytics_toggle')}>
              <button
                type="button"
                role="switch"
                aria-checked={stats}
                aria-label={t('analytics_toggle')}
                title={t('analytics_hint')}
                onClick={toggleStats}
                className={`flex h-8 w-[52px] cursor-pointer rounded-full border-0 p-[3px] ${stats ? 'justify-end bg-pine' : 'justify-start bg-[#C9C2B3]'}`}
              >
                <span className="h-[26px] w-[26px] rounded-full bg-white" />
              </button>
            </Row>
          </div>
          <p className="m-0 mx-1 mt-1.5 text-[11px] text-muted">{t('analytics_hint')}</p>
        </section>

        <section>
          <h2 className="m-0 mx-1 mb-2 text-xs font-extrabold tracking-wide text-muted">{t('about_section')}</h2>
          <div className="overflow-hidden rounded-[20px] border border-line bg-white">
            <LinkRow Icon={Info} label={t('about')} to="/tentang" />
            <LinkRow Icon={Shield} label={t('privacy')} to="/privasi" />
            <button type="button" onClick={onInstall} className="flex min-h-14 w-full cursor-pointer items-center gap-3 border-0 bg-white px-4 text-left">
              <Download aria-hidden size={20} className="shrink-0 text-pine" />
              <span className="flex-1 text-sm font-semibold">{t('install_app')}</span>
              <ChevronRight aria-hidden size={18} className="text-[#8A9A90]" />
            </button>
          </div>
          {installMsg && (
            <p role="status" className="m-0 mt-2 rounded-xl bg-cream px-3 py-2 text-xs font-semibold text-[#3D2A06]">
              {installMsg}
            </p>
          )}
        </section>
        <p className="m-0 text-center text-xs text-muted">{t('version', { v: __APP_VERSION__ })}</p>
      </Page>
    </>
  );
}
