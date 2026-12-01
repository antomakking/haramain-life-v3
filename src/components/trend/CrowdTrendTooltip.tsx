import type { AppTranslations, Language } from '../../translations';
import { WEEKLY_TREND_DATA } from '../../data/weeklyTrend';

interface CrowdTrendTooltipProps {
  lang: Language;
  t: AppTranslations;
  // Diisi otomatis oleh Recharts
  active?: boolean;
  payload?: Array<{ dataKey: string; color: string; value: number }>;
  label?: string;
}

/** Tooltip grafik tren mingguan: persentase tiap masjid + catatan hari. */
export function CrowdTrendTooltip({ lang, t, active, payload, label }: CrowdTrendTooltipProps) {
  if (!active || !payload || !payload.length) return null;

  const dayData = WEEKLY_TREND_DATA.find((d) => (d.dayShort[lang] || d.dayShort.id) === label);
  return (
    <div className="p-3.5 bg-white border border-[#E5DAC8] rounded-2xl shadow-xl text-xs max-w-xs text-[#1C2D24]">
      <div className="font-extrabold text-sm border-b border-[#E5DAC8] pb-1.5 mb-2 text-[#244C3B]">
        {dayData ? (dayData.dayFull[lang] || dayData.dayFull.id) : label}
      </div>
      <div className="space-y-1.5">
        {payload.map((entry, index) => {
          const name = entry.dataKey === 'makkah' ? t.tooltip_makkah : t.tooltip_madinah;
          return (
            <div key={`item-${index}`} className="flex items-center justify-between gap-3">
              <span className="font-bold flex items-center gap-1.5" style={{ color: entry.color }}>
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                {name}:
              </span>
              <span className="font-mono font-black text-sm">{entry.value}%</span>
            </div>
          );
        })}
      </div>
      {dayData && (
        <div className="mt-2.5 pt-2 border-t border-[#E5DAC8]/60 text-[11px] text-[#2E4338] font-medium leading-relaxed bg-[#FAF6F0] p-2 rounded-xl">
          💡 {dayData.note[lang] || dayData.note.id}
        </div>
      )}
    </div>
  );
}
