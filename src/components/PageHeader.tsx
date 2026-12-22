import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { useI18n } from '../i18n';

interface Props {
  title: string;
  subtitle?: string;
  /** Tampilkan tombol kembali (default: ya). */
  back?: boolean;
  right?: ReactNode;
  children?: ReactNode;
}

/** Header hijau tua berujung membulat, dipakai di semua halaman selain beranda. */
export function PageHeader({ title, subtitle, back = true, right, children }: Props) {
  const navigate = useNavigate();
  const { t } = useI18n();
  const goBack = () => {
    // Kembali ke halaman sebelumnya jika ada, jika dibuka langsung kembali ke beranda
    if (window.history.state && window.history.state.idx > 0) navigate(-1);
    else navigate('/');
  };
  return (
    <header className="flex flex-col gap-4 rounded-b-[28px] bg-ink px-5 pt-5 pb-[22px]">
      <div className="flex items-center gap-3">
        {back && (
          <button
            type="button"
            onClick={goBack}
            aria-label={t('back')}
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-ink-edge text-white"
          >
            <ArrowLeft aria-hidden size={22} />
          </button>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="m-0 text-xl font-extrabold text-white">{title}</h1>
          {subtitle && <p className="m-0 mt-0.5 text-xs text-sub">{subtitle}</p>}
        </div>
        {right ?? <img src="/logo-96.webp" alt="" width={36} height={36} className="h-9 w-9 rounded-full" />}
      </div>
      {children}
    </header>
  );
}
