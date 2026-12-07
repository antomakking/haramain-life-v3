import type { ReactNode } from 'react';
import type { ZCity } from '../lib/zcity';
import { useI18n } from '../i18n';
import { useAppState } from '../state/AppState';
import type { City } from '../lib/prayer';

interface SegOption<T extends string> {
  value: T;
  label: ReactNode;
}

/** Pilihan bersegmen di atas latar hijau tua. */
export function DarkSegmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: SegOption<T>[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  // Lima opsi atau lebih: lebar kolom mengikuti teks agar label panjang tidak terpotong
  const many = options.length > 4;
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`grid rounded-[14px] bg-ink-2 p-1 ${many ? 'scroll-row gap-0.5 overflow-x-auto' : 'gap-1.5'}`}
      style={{ gridTemplateColumns: many ? `repeat(${options.length}, auto)` : `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={`h-10 cursor-pointer rounded-[11px] border-0 font-bold whitespace-nowrap transition-colors ${many ? 'px-2 text-[12px]' : 'text-[13px]'} ${
              on ? 'bg-gold text-ink' : 'bg-transparent text-white'
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Pilihan kota Makkah/Madinah. Default memakai kota global aplikasi. */
/** Pilihan kota untuk bagian Ziyarah (Makkah · Madinah · Thaif). */
export function ZCityToggle({ value, onChange }: { value: ZCity; onChange: (c: ZCity) => void }) {
  const { t } = useI18n();
  return (
    <DarkSegmented<ZCity>
      label={t('choose_city')}
      value={value}
      onChange={onChange}
      options={[
        { value: 'makkah', label: t('makkah') },
        { value: 'madinah', label: t('madinah') },
        { value: 'taif', label: t('taif') },
      ]}
    />
  );
}

export function CityToggle({ value, onChange }: { value?: City; onChange?: (c: City) => void }) {
  const { t } = useI18n();
  const app = useAppState();
  return (
    <DarkSegmented<City>
      label={t('choose_city')}
      value={value ?? app.city}
      onChange={onChange ?? app.setCity}
      options={[
        { value: 'makkah', label: t('makkah') },
        { value: 'madinah', label: t('madinah') },
      ]}
    />
  );
}

/** Chip pilihan di latar terang. */
export function Chips<T extends string | number>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={`min-h-10 cursor-pointer rounded-xl border px-3.5 text-[13px] font-bold ${
              on ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink'
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-2.5 flex items-baseline justify-between gap-2">
      <h2 className="m-0 text-[17px] font-extrabold">{children}</h2>
      {right}
    </div>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-[20px] border border-line bg-white ${className}`}>{children}</div>;
}

export function Page({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-[18px] px-5 pt-[18px]">{children}</div>;
}
