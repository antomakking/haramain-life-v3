import { Link, useLocation } from 'react-router';
import { Lock } from 'lucide-react';
import { useI18n } from '../i18n';
import { useAuth } from '../state/Auth';

/**
 * Pengunjung tanpa akun melihat pratinjau konten (bisa diindeks Google),
 * pengguna yang sudah masuk melihat isi lengkap.
 */
export function useIsMember(): boolean {
  return !!useAuth().user;
}

/** Ajakan masuk/daftar di akhir pratinjau konten. */
export function MemberMore() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const next = encodeURIComponent(pathname);
  return (
    <div className="flex flex-col items-center gap-2.5 rounded-[22px] border border-gold/50 bg-cream/60 px-5 py-5 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-ink">
        <Lock aria-hidden size={22} className="text-gold" />
      </span>
      <h2 className="m-0 text-base font-extrabold">{t('preview_more_title')}</h2>
      <p className="m-0 max-w-[300px] text-[13px] leading-normal text-muted">{t('preview_more_desc')}</p>
      <div className="mt-1 grid w-full grid-cols-2 gap-2">
        <Link
          to={`/masuk?tab=daftar&next=${next}`}
          className="flex h-12 items-center justify-center rounded-2xl bg-gold text-sm font-extrabold text-ink"
        >
          {t('preview_signup')}
        </Link>
        <Link
          to={`/masuk?next=${next}`}
          className="flex h-12 items-center justify-center rounded-2xl border border-line bg-white text-sm font-extrabold text-ink"
        >
          {t('login')}
        </Link>
      </div>
    </div>
  );
}
