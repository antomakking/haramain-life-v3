import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { ArrowLeft, Info } from 'lucide-react';
import { useI18n } from '../i18n';
import { Frame } from '../components/AppShell';

function Field({ label, type, placeholder, autoComplete, name }: { label: string; type: string; placeholder: string; autoComplete: string; name: string }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[13px] font-bold">{label}</span>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="h-12 rounded-[14px] border border-[#D8CFBD] bg-white px-3.5 text-[15px] text-ink outline-none focus:border-ink"
      />
    </label>
  );
}

export default function LoginPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const isRegister = params.get('tab') === 'daftar';
  const [notice, setNotice] = useState(false);

  const setTab = (reg: boolean) => {
    setNotice(false);
    setParams(reg ? { tab: 'daftar' } : {}, { replace: true });
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    // Autentikasi disambungkan ke Supabase pada tahap 2
    setNotice(true);
  };

  const goBack = () => {
    if (window.history.state && window.history.state.idx > 0) navigate(-1);
    else navigate('/');
  };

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
          <img src="/logo.png" alt="Haramain Life" className="h-[84px] w-[84px] rounded-full" />
          <h1 className="m-0 text-[22px] font-extrabold text-white">{isRegister ? t('register_title') : t('login_title')}</h1>
          <p className="m-0 max-w-[280px] text-[13px] leading-normal text-sub">{isRegister ? t('register_sub') : t('login_sub')}</p>
        </div>
      </div>

      <form
        onSubmit={submit}
        className="relative mx-5 -mt-[22px] flex flex-col gap-3.5 rounded-3xl border border-line bg-white p-[18px] shadow-[0_8px_24px_rgba(19,38,29,0.10)]"
      >
        <div role="tablist" className="grid grid-cols-2 gap-1.5 rounded-[14px] bg-sand p-1">
          {[false, true].map((reg) => (
            <button
              key={String(reg)}
              type="button"
              role="tab"
              aria-selected={isRegister === reg}
              onClick={() => setTab(reg)}
              className={`h-10 cursor-pointer rounded-[11px] border-0 text-sm font-bold ${isRegister === reg ? 'bg-ink text-white' : 'bg-transparent text-ink'}`}
            >
              {reg ? t('register') : t('login')}
            </button>
          ))}
        </div>

        {isRegister && <Field name="name" label={t('full_name')} type="text" placeholder={t('full_name_ph')} autoComplete="name" />}
        <Field name="username" label={t('email_phone')} type="text" placeholder="nama@email.com / 08xx" autoComplete="username" />
        <Field
          name="password"
          label={t('password')}
          type="password"
          placeholder={t('password_ph')}
          autoComplete={isRegister ? 'new-password' : 'current-password'}
        />
        {!isRegister && (
          <button type="button" onClick={() => setNotice(true)} className="min-h-8 cursor-pointer self-end border-0 bg-transparent p-0 text-[13px] font-bold text-leaf">
            {t('forgot')}
          </button>
        )}

        {notice && (
          <p role="status" className="m-0 flex items-start gap-2 rounded-xl bg-cream px-3 py-2.5 text-xs leading-snug font-semibold text-[#3D2A06]">
            <Info aria-hidden size={16} className="mt-px shrink-0" />
            {t('auth_soon')}
          </p>
        )}

        <button type="submit" className="h-[50px] cursor-pointer rounded-2xl border-0 bg-ink text-[15px] font-extrabold text-white">
          {isRegister ? t('register_now') : t('login')}
        </button>
        <div className="flex items-center gap-2.5 text-xs text-muted">
          <span className="h-px flex-1 bg-line" />
          {t('or')}
          <span className="h-px flex-1 bg-line" />
        </div>
        <button
          type="button"
          onClick={() => setNotice(true)}
          className="h-[50px] cursor-pointer rounded-2xl border border-[#D8CFBD] bg-white text-sm font-bold text-ink"
        >
          {t('google')}
        </button>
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
