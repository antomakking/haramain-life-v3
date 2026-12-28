import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router';
import { BarChart3, Bell, LayoutDashboard, Wallet, Pencil, Phone as PhoneIcon, ChevronRight, Download, Info, Languages, LogOut, MapPin, Shield, User, type LucideIcon } from 'lucide-react';
import { useI18n } from '../i18n';
import { useAppState } from '../state/AppState';
import { usePwaInstall } from '../lib/pwa';
import { useAuth } from '../state/Auth';
import { analyticsEnabled, setAnalyticsEnabled, trackEvent } from '../lib/analytics';
import { isValidPhone, normalizePhone } from '../lib/phone';
import { PageHeader } from '../components/PageHeader';
import { Page } from '../components/ui';
import { LocationPicker } from '../components/LocationPicker';
import { SaranForm } from '../components/SaranForm';
import { fetchMyAgent, rupiah, type MyAgent } from '../lib/roaming';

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

function AccountDetails() {
  const { t } = useI18n();
  const auth = useAuth();
  const p = auth.profile;
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [place, setPlace] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const missing = !p?.phone || !p?.location;

  const start = () => {
    setName(p?.full_name ?? auth.displayName ?? '');
    setPhone(p?.phone ?? '');
    setPlace(p?.location ?? '');
    setMsg(null);
    setEditing(true);
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (phone.trim() && !isValidPhone(phone)) return setMsg({ ok: false, text: t('err_phone') });
    setBusy(true);
    const err = await auth.updateProfile({
      full_name: name.trim() || null,
      phone: phone.trim() ? normalizePhone(phone) : null,
      location: place.trim() || null,
    });
    setBusy(false);
    if (err) setMsg({ ok: false, text: t('err_generic') });
    else {
      setEditing(false);
      setMsg({ ok: true, text: t('saved') });
    }
  };

  const input = 'h-11 rounded-xl border border-[#D8CFBD] bg-white px-3 text-[15px] outline-none focus:border-ink';

  return (
    <section>
      <div className="mx-1 mb-2 flex items-center justify-between">
        <h2 className="m-0 text-xs font-extrabold tracking-wide text-muted">{t('account_data')}</h2>
        {!editing && (
          <button type="button" onClick={start} className="flex min-h-8 cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-xs font-bold text-leaf">
            <Pencil aria-hidden size={14} /> {t('edit')}
          </button>
        )}
      </div>
      {!editing && missing && (
        <button type="button" onClick={start} className="mb-2 w-full cursor-pointer rounded-xl border-0 bg-cream px-3 py-2.5 text-left text-xs font-semibold text-[#3D2A06]">
          {t('complete_profile')}
        </button>
      )}
      {editing ? (
        <form onSubmit={save} className="flex flex-col gap-3 rounded-[20px] border border-line bg-white p-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold text-muted">{t('full_name')}</span>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} autoComplete="name" className={input} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold text-muted">{t('phone')}</span>
            <input type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} placeholder="0812xxxxxxxx" autoComplete="tel" className={input} />
          </label>
          <LocationPicker value={place} onChange={setPlace} />
          {msg && !msg.ok && (
            <p role="alert" className="m-0 rounded-xl bg-[#FDE2E0] px-3 py-2 text-xs font-semibold text-[#9B1C14]">
              {msg.text}
            </p>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setEditing(false)} className="h-11 cursor-pointer rounded-xl border border-line bg-white text-sm font-bold">
              {t('cancel')}
            </button>
            <button type="submit" disabled={busy} className="h-11 cursor-pointer rounded-xl border-0 bg-ink text-sm font-extrabold text-white disabled:opacity-70">
              {t('save')}
            </button>
          </div>
        </form>
      ) : (
        <div className="overflow-hidden rounded-[20px] border border-line bg-white">
          <Row Icon={PhoneIcon} label={t('phone')}>
            <span className={`text-sm ${p?.phone ? 'font-bold' : 'text-muted'}`}>{p?.phone ?? t('not_filled')}</span>
          </Row>
          <Row Icon={MapPin} label={t('location').split(' (')[0]}>
            <span className={`max-w-[50%] truncate text-sm ${p?.location ? 'font-bold' : 'text-muted'}`}>{p?.location ?? t('not_filled')}</span>
          </Row>
        </div>
      )}
      {msg?.ok && (
        <p role="status" className="m-0 mx-1 mt-1.5 text-xs font-semibold text-pine">
          {msg.text}
        </p>
      )}
    </section>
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
        {auth.user && <AccountDetails />}
        {auth.user && <AgentCard />}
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

        <SaranForm />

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

/** Pintasan ke Dasbor Agen, hanya untuk akun yang terdaftar sebagai agen roaming. */
function AgentCard() {
  const { adminCan } = useAuth();
  const [agent, setAgent] = useState<MyAgent | null | undefined>(undefined);
  useEffect(() => {
    fetchMyAgent()
      .then(setAgent)
      .catch(() => setAgent(undefined));
  }, []);
  if (agent === undefined) return null;
  if (agent === null && !adminCan('roaming')) return null;
  if (agent === null)
    return (
      <Link to="/daftar-agen" className="flex min-h-14 items-center gap-3 rounded-[20px] bg-cream px-4 font-extrabold">
        <Wallet aria-hidden size={20} className="text-pine" />
        <span className="flex flex-1 flex-col text-sm">
          Jadi Agen Haramain Life
          <span className="text-[11px] font-semibold text-muted">Bagikan tautan, dapatkan komisi</span>
        </span>
        <ChevronRight aria-hidden size={18} />
      </Link>
    );
  return (
    <Link to="/dasbor-agen" className="flex min-h-14 items-center gap-3 rounded-[20px] bg-cream px-4 font-extrabold">
      <Wallet aria-hidden size={20} className="text-pine" />
      <span className="flex flex-1 flex-col text-sm">
        Dasbor Agen
        <span className="text-[11px] font-semibold text-muted">{agent.commission_unpaid < 0 ? 'Potongan berikutnya' : 'Komisi belum dibayar'} {rupiah(Math.abs(agent.commission_unpaid))}</span>
      </span>
      <ChevronRight aria-hidden size={18} />
    </Link>
  );
}
