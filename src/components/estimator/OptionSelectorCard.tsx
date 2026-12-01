import type { ReactNode } from 'react';

interface Option<Id extends string> {
  id: Id;
  name: string;
  desc: string;
}

interface OptionSelectorCardProps<Id extends string, T extends Option<Id>> {
  icon: ReactNode;
  heading: string;
  subheading: string;
  options: T[];
  selectedId: Id;
  onSelect: (id: Id) => void;
  /** Label kecil di kanan atas tiap opsi (jarak/durasi). */
  renderBadge: (option: T) => ReactNode;
  descClampClass?: string;
  /** Konten tambahan di bawah daftar opsi. */
  footer?: ReactNode;
}

/** Kartu pilihan parameter manasik (lantai Thawaf, moda Sa'i, cara Tahallul). */
export function OptionSelectorCard<Id extends string, T extends Option<Id>>({
  icon,
  heading,
  subheading,
  options,
  selectedId,
  onSelect,
  renderBadge,
  descClampClass = 'line-clamp-1',
  footer,
}: OptionSelectorCardProps<Id, T>) {
  return (
    <div className="p-4 rounded-2xl bg-[#FFFFFF] border border-[#E5DAC8] shadow-2xs flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#244C3B]">
            {icon}
            <span>{heading}</span>
          </div>
          <span className="text-[10px] text-[#2E4338] font-mono">{subheading}</span>
        </div>
        <div className="space-y-2 mt-3">
          {options.map((option) => {
            const isSelected = selectedId === option.id;
            return (
              <button
                key={option.id}
                onClick={() => onSelect(option.id)}
                className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col gap-0.5 ${
                  isSelected
                    ? 'bg-[#E4F4EC] border-[#244C3B] shadow-xs'
                    : 'bg-[#FAF6F0] border-[#E5DAC8] hover:border-[#C5A059]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-bold ${isSelected ? 'text-[#244C3B]' : 'text-[#1C2D24]'}`}>
                    {option.name}
                  </span>
                  <span className="text-[10px] font-mono font-bold text-[#C5A059]">{renderBadge(option)}</span>
                </div>
                <span className={`text-[10px] text-[#2E4338] ${descClampClass}`}>{option.desc}</span>
              </button>
            );
          })}
        </div>
      </div>
      {footer}
    </div>
  );
}
