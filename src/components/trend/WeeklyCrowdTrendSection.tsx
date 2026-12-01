import { useMemo, useState } from 'react';
import { Activity, Calendar, Clock, MapPin, Sparkles } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { reactTranslations } from '../../translations';
import { useLanguage } from '../../hooks/useLanguage';
import { WEEKLY_TREND_DATA } from '../../data/weeklyTrend';
import { CrowdTrendTooltip } from './CrowdTrendTooltip';

type CityFilter = 'both' | 'makkah' | 'madinah';
type PrayerFilter = 'avg' | 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
type ViewMode = 'trend' | 'prayers';

/** Grafik pola historis keramaian mingguan Makkah & Madinah. */
export function WeeklyCrowdTrendSection() {
  const lang = useLanguage();
  const t = reactTranslations[lang];

  const [cityFilter, setCityFilter] = useState<CityFilter>('both');
  const [prayerFilter, setPrayerFilter] = useState<PrayerFilter>('avg');
  const [viewMode, setViewMode] = useState<ViewMode>('trend');
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(5);

  const chartData = useMemo(() => {
    return WEEKLY_TREND_DATA.map((d) => {
      let makkahVal = d.makkahAvg;
      let madinahVal = d.madinahAvg;

      if (prayerFilter !== 'avg') {
        makkahVal = d.makkahPrayers[prayerFilter];
        madinahVal = d.madinahPrayers[prayerFilter];
      }

      return {
        name: d.dayShort[lang] || d.dayShort.id,
        dayFull: d.dayFull[lang] || d.dayFull.id,
        makkah: makkahVal,
        madinah: madinahVal,
        note: d.note[lang] || d.note.id,
      };
    });
  }, [prayerFilter, lang]);

  const selectedDay = WEEKLY_TREND_DATA[selectedDayIndex];
  const prayerBreakdownData = useMemo(() => {
    const isFri = selectedDay.dayKey === 'fri';
    return [
      {
        prayer: t.prayer_fajr,
        makkah: selectedDay.makkahPrayers.fajr,
        madinah: selectedDay.madinahPrayers.fajr,
      },
      {
        prayer: isFri ? (lang === 'en' ? 'Jumu\'ah' : 'Jumat') : t.prayer_dhuhr,
        makkah: selectedDay.makkahPrayers.dhuhr,
        madinah: selectedDay.madinahPrayers.dhuhr,
      },
      {
        prayer: t.prayer_asr,
        makkah: selectedDay.makkahPrayers.asr,
        madinah: selectedDay.madinahPrayers.asr,
      },
      {
        prayer: t.prayer_maghrib,
        makkah: selectedDay.makkahPrayers.maghrib,
        madinah: selectedDay.madinahPrayers.maghrib,
      },
      {
        prayer: t.prayer_isha,
        makkah: selectedDay.makkahPrayers.isha,
        madinah: selectedDay.madinahPrayers.isha,
      },
    ];
  }, [selectedDay, t, lang]);

  return (
    <div id="weekly-trend-chart" className="hidden p-3.5 sm:p-6 lg:p-7 rounded-3xl bg-[#FFFFFF] border border-[#E5DAC8] shadow-sm text-[#1C2D24] relative overflow-x-hidden" style={{ display: 'none' }}>
      {/* Top Header & Filter Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5 sm:mb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF6F0] border border-[#E5DAC8] text-[#244C3B] text-[10px] sm:text-[11px] font-extrabold tracking-wider uppercase mb-2">
            <Activity className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>{t.trend_badge}</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-[#1C2D24]">
            {t.trend_heading}
          </h3>
          <p className="text-xs sm:text-sm text-[#2E4338] font-medium mt-0.5">
            {t.trend_subheading}
          </p>
        </div>

        {/* View Mode Switcher */}
        <div className="w-full sm:w-auto grid grid-cols-2 sm:flex items-center p-1 rounded-2xl bg-[#FAF6F0] border border-[#E5DAC8] shadow-2xs shrink-0 text-xs font-bold">
          <button
            onClick={() => setViewMode('trend')}
            className={`w-full sm:w-auto px-3.5 py-2 sm:py-1.5 rounded-xl transition-all duration-200 cursor-pointer text-center ${
              viewMode === 'trend'
                ? 'bg-gradient-to-r from-[#244C3B] to-[#1E4333] text-white shadow-xs font-extrabold'
                : 'text-[#2E4338] hover:text-[#1C2D24] hover:bg-white/50'
            }`}
          >
            {t.trend_view_area}
          </button>
          <button
            onClick={() => setViewMode('prayers')}
            className={`w-full sm:w-auto px-3.5 py-2 sm:py-1.5 rounded-xl transition-all duration-200 cursor-pointer text-center ${
              viewMode === 'prayers'
                ? 'bg-gradient-to-r from-[#244C3B] to-[#1E4333] text-white shadow-xs font-extrabold'
                : 'text-[#2E4338] hover:text-[#1C2D24] hover:bg-white/50'
            }`}
          >
            {t.trend_view_bar}
          </button>
        </div>
      </div>

      {/* Secondary Filter Row */}
      <div className="mb-6 p-3 sm:p-4 rounded-2xl bg-[#FAF6F0] border border-[#E5DAC8] shadow-2xs space-y-3.5">
        {/* Row 1: Pilihan Masjid */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center justify-between sm:justify-start gap-2">
            <span className="flex items-center gap-1.5 font-extrabold text-[#2E4338] text-xs uppercase tracking-wider">
              <MapPin className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>{t.filter_mosque_label}</span>
            </span>
            <span className="text-[10px] text-[#694F12] font-bold sm:hidden">
              {cityFilter === 'both' ? t.mosque_status_both : cityFilter === 'makkah' ? t.mosque_status_makkah : t.mosque_status_madinah}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-white border border-[#E5DAC8] shadow-2xs w-full sm:w-auto sm:min-w-[320px]">
            {([
              { id: 'both', label: t.filter_both, icon: <Sparkles className="w-3.5 h-3.5 text-[#C5A059] shrink-0" /> },
              { id: 'makkah', label: t.filter_makkah, icon: <span className="text-xs shrink-0">🕋</span> },
              { id: 'madinah', label: t.filter_madinah, icon: <span className="text-xs shrink-0">🕌</span> },
            ] as const).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCityFilter(c.id)}
                className={`py-2 px-2 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5 text-center ${
                  cityFilter === c.id
                    ? 'bg-gradient-to-r from-[#244C3B] to-[#1E4333] text-white shadow-xs font-extrabold ring-1 ring-[#244C3B]'
                    : 'text-[#2E4338] hover:text-[#1C2D24] hover:bg-[#FAF6F0]'
                }`}
              >
                {c.icon}
                <span>{c.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Divider Line */}
        <div className="border-t border-[#E5DAC8]/70" />

        {/* Row 2: Filter Waktu Shalat / Hari Observasi */}
        {viewMode === 'trend' ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center justify-between sm:justify-start gap-2">
              <span className="flex items-center gap-1.5 font-extrabold text-[#2E4338] text-xs uppercase tracking-wider">
                <Clock className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>{t.filter_time_label}</span>
              </span>
              <span className="text-[10px] text-[#694F12] font-bold sm:hidden">
                {prayerFilter === 'avg' ? t.prayer_daily_avg_label : `${t.prayer_specific_label} ${prayerFilter.toUpperCase()}`}
              </span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 w-full sm:w-auto">
              {(['avg', 'fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as PrayerFilter[]).map((pf) => {
                const labelMap: Record<PrayerFilter, { name: string; icon: string }> = {
                  avg: { name: t.prayer_avg, icon: '📊' },
                  fajr: { name: t.prayer_fajr, icon: '🌙' },
                  dhuhr: { name: t.prayer_dhuhr, icon: '☀️' },
                  asr: { name: t.prayer_asr, icon: '🌤️' },
                  maghrib: { name: t.prayer_maghrib, icon: '🌅' },
                  isha: { name: t.prayer_isha, icon: '🌌' },
                };
                const isSelected = prayerFilter === pf;
                return (
                  <button
                    key={pf}
                    type="button"
                    onClick={() => setPrayerFilter(pf)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer flex items-center justify-center gap-1 shadow-2xs text-center ${
                      isSelected
                        ? 'bg-gradient-to-r from-[#C5A059] to-[#B08A45] text-[#1C2D24] shadow-xs font-black ring-1 ring-[#C5A059]/60 scale-[1.02]'
                        : 'bg-white text-[#2E4338] border border-[#E5DAC8] hover:border-[#C5A059] hover:bg-white/90'
                    }`}
                  >
                    <span className="text-[11px] shrink-0">{labelMap[pf].icon}</span>
                    <span className="truncate">{labelMap[pf].name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center justify-between sm:justify-start gap-2">
              <span className="flex items-center gap-1.5 font-extrabold text-[#2E4338] text-xs uppercase tracking-wider">
                <Calendar className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>{t.filter_day_label}</span>
              </span>
              <span className="text-[10px] text-[#694F12] font-bold">
                {WEEKLY_TREND_DATA[selectedDayIndex]?.dayFull[lang] || WEEKLY_TREND_DATA[selectedDayIndex]?.dayFull.id}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1 sm:gap-1.5 w-full sm:w-auto">
              {WEEKLY_TREND_DATA.map((d, idx) => {
                const isSelected = selectedDayIndex === idx;
                const isJumat = d.dayKey === 'fri';
                const dayLabel = d.dayShort[lang] || d.dayShort.id;
                const dayTitle = d.dayFull[lang] || d.dayFull.id;
                return (
                  <button
                    key={d.dayKey}
                    type="button"
                    onClick={() => setSelectedDayIndex(idx)}
                    className={`py-2 px-1 sm:px-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer flex flex-col items-center justify-center shadow-2xs text-center ${
                      isSelected
                        ? 'bg-gradient-to-r from-[#C5A059] to-[#B08A45] text-[#1C2D24] shadow-xs font-black ring-1 ring-[#C5A059]/60 scale-[1.02]'
                        : 'bg-white text-[#2E4338] border border-[#E5DAC8] hover:border-[#C5A059] hover:bg-white/90'
                    }`}
                    title={dayTitle}
                  >
                    <span className="text-[11px] sm:text-xs font-extrabold truncate">{dayLabel}</span>
                    {isJumat ? (
                      <span className="text-[9px] text-[#244C3B] font-black leading-none mt-0.5">
                        ⭐
                      </span>
                    ) : (
                      <span className="text-[8px] opacity-0 leading-none mt-0.5">•</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Chart Visualizer */}
      <div className="w-full h-80 pt-2 pb-4">
        <ResponsiveContainer width="100%" height="100%">
          {viewMode === 'trend' ? (
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorMakkah" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#244C3B" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#244C3B" stopOpacity={0.05} />
                </linearGradient>
                <linearGradient id="colorMadinah" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#C5A059" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#C5A059" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5DAC8" vertical={false} />
              <XAxis dataKey="name" stroke="#3B5145" tick={{ fontSize: 11, fontWeight: 700 }} />
              <YAxis domain={[40, 100]} stroke="#3B5145" tick={{ fontSize: 11 }} unit="%" />
              <Tooltip content={<CrowdTrendTooltip lang={lang} t={t} />} />
              <Legend
                verticalAlign="top"
                align="right"
                wrapperStyle={{ paddingBottom: '10px', fontSize: '11px', fontWeight: 700 }}
              />
              {(cityFilter === 'both' || cityFilter === 'makkah') && (
                <Area
                  type="monotone"
                  dataKey="makkah"
                  name={t.legend_makkah}
                  stroke="#244C3B"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorMakkah)"
                />
              )}
              {(cityFilter === 'both' || cityFilter === 'madinah') && (
                <Area
                  type="monotone"
                  dataKey="madinah"
                  name={t.legend_madinah}
                  stroke="#C5A059"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorMadinah)"
                />
              )}
            </AreaChart>
          ) : (
            <BarChart data={prayerBreakdownData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5DAC8" vertical={false} />
              <XAxis dataKey="prayer" stroke="#3B5145" tick={{ fontSize: 11, fontWeight: 700 }} />
              <YAxis domain={[40, 100]} stroke="#3B5145" tick={{ fontSize: 11 }} unit="%" />
              <Tooltip
                contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E5DAC8', borderRadius: '1rem', fontSize: '12px', fontWeight: 700 }}
              />
              <Legend
                verticalAlign="top"
                align="right"
                wrapperStyle={{ paddingBottom: '10px', fontSize: '11px', fontWeight: 700 }}
              />
              {(cityFilter === 'both' || cityFilter === 'makkah') && (
                <Bar dataKey="makkah" name={t.legend_makkah} fill="#244C3B" radius={[8, 8, 0, 0]} />
              )}
              {(cityFilter === 'both' || cityFilter === 'madinah') && (
                <Bar dataKey="madinah" name={t.legend_madinah} fill="#C5A059" radius={[8, 8, 0, 0]} />
              )}
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* 3 Key Pattern Insights Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-4 border-t border-[#E5DAC8] text-xs">
        {[
          { icon: '🕌', iconClass: 'bg-red-100 text-red-800 border border-red-200', title: t.insight1_title, desc: t.insight1_desc },
          { icon: '🌿', iconClass: 'bg-emerald-100 text-emerald-800 border border-emerald-200', title: t.insight2_title, desc: t.insight2_desc },
          { icon: '🌙', iconClass: 'bg-amber-100 text-amber-800 border border-amber-200', title: t.insight3_title, desc: t.insight3_desc },
        ].map((insight) => (
          <div key={insight.icon} className="p-3.5 rounded-2xl bg-[#FAF6F0] border border-[#E5DAC8] flex items-start gap-2.5">
            <div className={`w-8 h-8 rounded-xl ${insight.iconClass} flex items-center justify-center shrink-0 font-bold`}>
              {insight.icon}
            </div>
            <div>
              <h4 className="font-extrabold text-[#1C2D24] text-xs">{insight.title}</h4>
              <p className="text-[11px] text-[#2E4338] font-medium mt-0.5 leading-relaxed">
                {insight.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
