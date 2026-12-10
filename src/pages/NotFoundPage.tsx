import { Link } from 'react-router';
import { useI18n } from '../i18n';

export default function NotFoundPage() {
  const { t } = useI18n();
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-5 text-center">
      <img src="/logo.webp" alt="" className="h-20 w-20 rounded-full" />
      <p className="m-0 text-base font-bold">{t('not_found')}</p>
      <Link to="/" className="flex h-11 items-center rounded-full bg-gold px-5 text-sm font-extrabold text-ink">
        {t('go_home')}
      </Link>
    </div>
  );
}
