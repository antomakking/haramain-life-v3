import { pick, useI18n } from '../i18n';
import type { Bacaan } from '../data/belajar';

export function BacaanBox({ b }: { b: Bacaan }) {
  const { t, lang } = useI18n();
  return (
    <div className="flex flex-col gap-1.5 rounded-xl bg-sand p-3">
      <p dir="rtl" lang="ar" className="m-0 font-arabic text-[21px] leading-[2]">
        {b.arabic}
      </p>
      <p className="m-0 text-xs leading-snug font-semibold text-gold-deep italic">{b.latin}</p>
      <p className="m-0 text-xs leading-snug">
        <b>{t('meaning')}:</b> {pick(b.meaning, lang)}
      </p>
    </div>
  );
}
