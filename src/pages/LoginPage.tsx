import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { ArrowLeft, CheckCircle2, Info, Loader2 } from 'lucide-react';
import { useI18n, type TKey } from '../i18n';
import { authErrorKey, useAuth } from '../state/Auth';
import { trackEvent } from '../lib/analytics';
import { isValidPhone, normalizePhone } from '../lib/phone';
import { LocationPicker } from '../components/LocationPicker';
import { Frame } from '../components/AppShell';

type Mode = 'masuk' | 'daftar' | 'lupa' | 'sandi-baru';

function Field(props: { label: string; type: string; name: string; placeholder: string; autoComplete: string; value: string; onChange: (v: string) => void; minLength?: number; inputMode?: 'tel' | 'text'; maxLength?: number }) {
  const { label, onChange, ...rest } = props;
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[13px] font-bold">{label}</span>
      <input
        {...rest}
        required
        onChange={(e) => onChange(e.target.value)}
        className="h-12 rounded-[14px] border border-[#D8CFBD] bg-white px-3.5 text-[15px] text-ink outline-none focus:border-ink"
      />
    </label>
  );
}

/**
 * Login Google dinonaktifkan sampai provider Google diaktifkan di Supabase
 * (Authentication → Sign In / Providers → Google). Aktifkan lagi dengan VITE_GOOGLE_LOGIN="true" di Vercel.
 */
const GOOGLE_LOGIN = import.meta.env.VITE_GOOGLE_LOGIN === 'true';

/**
 * Tujuan setelah berhasil masuk: beranda, kecuali halaman yang meminta login mengirim ?next=
 * (misalnya /admin, /daftar-agen, materi Fusha) agar pengguna kembali ke halaman itu.
 * Hanya izinkan tujuan internal agar tidak bisa dipakai untuk mengalihkan ke situs lain.
 */
function safeNext(next: string | null): string {
  return next && next.startsWith('/') && !next.startsWith('//') ? next : '/';
}

export default function LoginPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const auth = useAuth();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab');
  const mode: Mode = auth.recovering ? 'sandi-baru' : tab === 'daftar' || tab === 'lupa' || tab === 'sandi-baru' ? tab : 'masuk';
  const next = safeNext(params.get('next'));

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [place, setPlace] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<TKey | null>(null);
  const [success, setSuccess] = useState<TKey | null>(null);

  // Sudah masuk (dan bukan sedang atur ulang sandi) → langsung ke tujuan
  useEffect(() => {
    if (!auth.loading && auth.user && mode !== 'sandi-baru' && !success) navigate(next, { replace: true });
  }, [auth.loading, auth.user, mode, next, navigate, success]);

  const setMode = (m: Mode) => {
    setError(null);
    setSuccess(null);
    const p: Record<string, string> = {};
    if (m !== 'masuk') p.tab = m;
    if (params.get('next')) p.next = params.get('next')!;
    setParams(p, { replace: true });
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      if (mode === 'masuk') {
        const err = await auth.signIn(email.trim(), password);
        if (err) setError(authErrorKey(err));
      } else if (mode === 'daftar') {
        if (!isValidPhone(phone)) {
          setError('err_phone');
          return;
        }
        if (!place.trim()) {
          setError('err_location');
          return;
        }
        const { error: err, needsConfirm } = await auth.signUp({
          name: name.trim(),
          email: email.trim(),
          password,
          phone: normalizePhone(phone),
          location: place.trim(),
        });
        if (err) setError(authErrorKey(err));
        else {
          trackEvent('sign_up', { method: 'email' });
          if (needsConfirm) setSuccess('ok_check_email');
        }
      } else if (mode === 'lupa') {
        const err = await auth.sendReset(email.trim());
        if (err) setError(authErrorKey(err));
        else setSuccess('ok_reset_sent');
      } else {
        const err = await auth.updatePassword(password);
        if (err) setError(authErrorKey(err));
        else {
          setSuccess('ok_password_changed');
          setTimeout(() => navigate('/', { replace: true }), 1200);
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    setError(null);
    const err = await auth.signInWithGoogle();
    if (err) setError(err.toLowerCase().includes('provider') ? 'err_google_off' : authErrorKey(err));
  };

  const goBack = () => {
    if (window.history.state && window.history.state.idx > 0) navigate(-1);
    else navigate('/');
  };

  const titles: Record<Mode, [TKey, TKey]> = {
    masuk: ['login_title', 'login_sub'],
    daftar: ['register_title', 'register_sub'],
    lupa: ['forgot_title', 'forgot_sub'],
    'sandi-baru': ['newpass_title', 'newpass_sub'],
  };
  const cta: Record<Mode, TKey> = { masuk: 'login', daftar: 'register_now', lupa: 'send_reset', 'sandi-baru': 'save_password' };

  return (
    <Frame>
      <div className="flex flex-col gap-5 rounded-b-[32px] bg-ink px-5 pt-5 pb-10">
        <button
          type="button"
          onClick={goBack}
          aria-label={t('back')}
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-ink-edge bg-transparent text-white"
        >
          <ArrowLeft aria-hidden size={22} />
        </button>
        <div className="flex flex-col items-center gap-3 text-center">
          <img src="/logo.webp" alt="Haramain Life" className="h-[84px] w-[84px] rounded-full" />
          <h1 className="m-0 text-[22px] font-extrabold text-white">{t(titles[mode][0])}</h1>
          <p className="m-0 max-w-[280px] text-[13px] leading-normal text-sub">{t(titles[mode][1])}</p>
        </div>
      </div>

      <form
        onSubmit={submit}
        className="relative mx-5 -mt-[22px] flex flex-col gap-3.5 rounded-3xl border border-line bg-white p-[18px] shadow-[0_8px_24px_rgba(19,38,29,0.10)]"
      >
        {(mode === 'masuk' || mode === 'daftar') && (
          <div role="tablist" className="grid grid-cols-2 gap-1.5 rounded-[14px] bg-sand p-1">
            {(['masuk', 'daftar'] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => setMode(m)}
                className={`h-10 cursor-pointer rounded-[11px] border-0 text-sm font-bold ${mode === m ? 'bg-ink text-white' : 'bg-transparent text-ink'}`}
              >
                {m === 'daftar' ? t('register') : t('login')}
              </button>
            ))}
          </div>
        )}

        {mode === 'daftar' && <Field name="name" label={t('full_name')} type="text" placeholder={t('full_name_ph')} autoComplete="name" value={name} onChange={setName} />}
        {mode === 'daftar' && (
          <>
            <Field name="phone" label={t('phone')} type="tel" inputMode="tel" placeholder="0812xxxxxxxx" autoComplete="tel" value={phone} onChange={setPhone} maxLength={20} />
            <LocationPicker value={place} onChange={setPlace} />
          </>
        )}
        {mode !== 'sandi-baru' && <Field name="email" label={t('email')} type="email" placeholder="nama@email.com" autoComplete="email" value={email} onChange={setEmail} />}
        {mode !== 'lupa' && (
          <Field
            name="password"
            label={mode === 'sandi-baru' ? t('new_password') : t('password')}
            type="password"
            placeholder={t('password_ph')}
            autoComplete={mode === 'masuk' ? 'current-password' : 'new-password'}
            minLength={mode === 'masuk' ? undefined : 8}
            value={password}
            onChange={setPassword}
          />
        )}
        {mode === 'masuk' && (
          <button type="button" onClick={() => setMode('lupa')} className="min-h-8 cursor-pointer self-end border-0 bg-transparent p-0 text-[13px] font-bold text-leaf">
            {t('forgot')}
          </button>
        )}

        {error && (
          <p role="alert" className="m-0 flex items-start gap-2 rounded-xl bg-[#FDE2E0] px-3 py-2.5 text-xs leading-snug font-semibold text-[#9B1C14]">
            <Info aria-hidden size={16} className="mt-px shrink-0" />
            {t(error)}
          </p>
        )}
        {success && (
          <p role="status" className="m-0 flex items-start gap-2 rounded-xl bg-mint px-3 py-2.5 text-xs leading-snug font-semibold text-pine">
            <CheckCircle2 aria-hidden size={16} className="mt-px shrink-0" />
            {t(success)}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="flex h-[50px] cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-ink text-[15px] font-extrabold text-white disabled:opacity-70"
        >
          {busy && <Loader2 aria-hidden size={18} className="animate-spin" />}
          {t(cta[mode])}
        </button>

        {GOOGLE_LOGIN && (mode === 'masuk' || mode === 'daftar') && (
          <>
            <div className="flex items-center gap-2.5 text-xs text-muted">
              <span className="h-px flex-1 bg-line" />
              {t('or')}
              <span className="h-px flex-1 bg-line" />
            </div>
            <button type="button" onClick={google} className="h-[50px] cursor-pointer rounded-2xl border border-[#D8CFBD] bg-white text-sm font-bold text-ink">
              {t('google')}
            </button>
          </>
        )}
        {mode === 'lupa' && (
          <button type="button" onClick={() => setMode('masuk')} className="min-h-10 cursor-pointer border-0 bg-transparent text-[13px] font-bold text-leaf">
            {t('back_to_login')}
          </button>
        )}
      </form>

      <p className="mx-5 mt-4 pb-10 text-center text-xs leading-normal text-muted">
        {t('login_note')}{' '}
        <Link to="/privasi" className="font-bold text-leaf">
          {t('privacy')}
        </Link>
      </p>
    </Frame>
  );
}
