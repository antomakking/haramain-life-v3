import { Link, useLocation } from 'react-router';
import { Lock, type LucideIcon } from 'lucide-react';
import { useI18n } from '../i18n';
import { Card, SectionTitle } from './ui';

export interface GateFeature {
  Icon: LucideIcon;
  title: string;
  desc: string;
}

/** Tampilan untuk menu yang wajib login: ajakan masuk + daftar fitur. */
export function LoginGate({
  title,
  desc,
  featuresTitle,
  features,
}: {
  title: string;
  desc: string;
  featuresTitle: string;
  features: GateFeature[];
}) {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const next = encodeURIComponent(pathname);
  return (
    <>
      <Card className="flex flex-col items-center gap-2.5 px-5 py-6 text-center">
        <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-ink">
          <Lock aria-hidden size={32} className="text-gold" />
        </span>
        <h2 className="m-0 text-lg font-extrabold">{title}</h2>
        <p className="m-0 max-w-[290px] text-[13px] leading-normal text-muted">{desc}</p>
        <Link
          to={`/masuk?next=${next}`}
          className="mt-1.5 flex h-12 w-full items-center justify-center rounded-2xl bg-gold text-[15px] font-extrabold text-ink"
        >
          {t('login')}
        </Link>
        <Link to={`/masuk?tab=daftar&next=${next}`} className="flex min-h-10 items-center text-[13px] font-bold text-leaf">
          {t('no_account')}
        </Link>
      </Card>
      <section>
        <SectionTitle>{featuresTitle}</SectionTitle>
        <Card className="px-4 py-1">
          {features.map(({ Icon, title: ft, desc: fd }) => (
            <div key={ft} className="flex items-start gap-3 border-b border-line-soft py-3 last:border-b-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mint">
                <Icon aria-hidden size={18} className="text-pine" />
              </span>
              <span>
                <span className="block text-sm font-bold">{ft}</span>
                <span className="mt-0.5 block text-xs text-muted">{fd}</span>
              </span>
            </div>
          ))}
        </Card>
      </section>
    </>
  );
}
