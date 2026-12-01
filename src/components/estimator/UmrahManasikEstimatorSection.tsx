import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Copy,
  Flame,
  Footprints,
  Info,
  Navigation,
  Sparkles,
} from 'lucide-react';
import { reactTranslations } from '../../translations';
import { useLanguage } from '../../hooks/useLanguage';
import { formatMinutes, getSaudiNowDate, pad2 } from '../../lib/time';
import {
  calculateManasik,
  getComfortStatus,
  type SaiMode,
  type TahallulMode,
  type ThawafFloor,
} from '../../lib/manasik';
import { OptionSelectorCard } from './OptionSelectorCard';
import { TimelineStepCard } from './TimelineStepCard';

/** Kalkulator estimasi waktu manasik umroh berdasarkan jam & kepadatan (AST). */
export function UmrahManasikEstimatorSection() {
  const lang = useLanguage();
  const t = reactTranslations[lang];

  // Jam Arab Saudi real-time
  const [currentSaudiTime, setCurrentSaudiTime] = useState<Date>(() => getSaudiNowDate());
  const currentAstHour = currentSaudiTime.getHours();
  const currentAstMinute = currentSaudiTime.getMinutes();

  // Mode jam: live saat ini atau jam pilihan
  const [useLiveTime, setUseLiveTime] = useState<boolean>(true);
  const [selectedHour, setSelectedHour] = useState<number>(() => currentAstHour);
  const [customStartMinute, setCustomStartMinute] = useState<number>(() => currentAstMinute);

  // Parameter rangkaian manasik
  const [thawafFloor, setThawafFloor] = useState<ThawafFloor>('ground');
  const [saiMode, setSaiMode] = useState<SaiMode>('walk_normal');
  const [tahallulMode, setTahallulMode] = useState<TahallulMode>('self_marwah');
  const [copiedToast, setCopiedToast] = useState<boolean>(false);

  // Perbarui jam AST tiap 30 detik
  useEffect(() => {
    const timer = setInterval(() => {
      const nowAst = getSaudiNowDate();
      setCurrentSaudiTime(nowAst);
      if (useLiveTime) {
        setSelectedHour(nowAst.getHours());
        setCustomStartMinute(nowAst.getMinutes());
      }
    }, 30000);
    return () => clearInterval(timer);
  }, [useLiveTime]);

  const activeHour = useLiveTime ? currentAstHour : selectedHour;
  const activeMinute = useLiveTime ? currentAstMinute : customStartMinute;

  const currentCrowd = useMemo(
    () => t.hourly_crowd.find((item) => item.hour === activeHour) || t.hourly_crowd[0],
    [activeHour, t.hourly_crowd],
  );
  const densityPercent = currentCrowd.density;

  const selectedThawafFloor = useMemo(
    () => t.thawaf_floors.find((f) => f.id === thawafFloor) || t.thawaf_floors[0],
    [thawafFloor, t.thawaf_floors],
  );
  const selectedTahallul = useMemo(
    () => t.tahallul_modes.find((mode) => mode.id === tahallulMode) || t.tahallul_modes[0],
    [tahallulMode, t.tahallul_modes],
  );

  const calculation = useMemo(
    () =>
      calculateManasik({
        densityPercent,
        startHour: activeHour,
        startMinute: activeMinute,
        thawafFloor: selectedThawafFloor,
        saiMode,
        tahallul: selectedTahallul,
      }),
    [densityPercent, activeHour, activeMinute, selectedThawafFloor, saiMode, selectedTahallul],
  );

  const comfortStatus = useMemo(() => getComfortStatus(densityPercent, t), [densityPercent, t]);

  const handleCopyItinerary = () => {
    const text = `${t.copy_header}
━━━━━━━━━━━━━━━━━━━━━━━━━━
⏱️ ${t.copy_total_duration} : ${formatMinutes(calculation.totalMinutes, lang)}
📍 ${t.copy_density_status} : ${densityPercent}% (${currentCrowd.status})
🕒 ${t.copy_start_time}   : ${calculation.times.start}
🏁 ${t.copy_finish_time} : ${calculation.times.finish}
🚶 ${t.copy_total_distance}  : ~${calculation.totalDistanceKm} km (${calculation.caloriesBurned} kcal)

📌 ${t.copy_breakdown_title}
1. ${t.copy_step1} (${selectedThawafFloor.name}) : ~${calculation.thawafDuration} m (${calculation.times.start} - ${calculation.times.afterThawaf})
2. ${t.copy_step2} : ~${calculation.prayerAndZamzamDuration} m (${calculation.times.afterThawaf} - ${calculation.times.afterPrayerZamzam})
3. ${t.copy_step3} : ~${calculation.transitionDuration} m (${calculation.times.afterPrayerZamzam} - ${calculation.times.startSai})
4. ${t.copy_step4} : ~${calculation.saiDuration} m (${calculation.times.startSai} - ${calculation.times.afterSai})
5. ${t.copy_step5} : ~${calculation.tahallulDuration} m (${calculation.times.afterSai} - ${calculation.times.finish})

💡 ${t.copy_note}
${t.copy_source}`;

    navigator.clipboard.writeText(text).then(() => {
      setCopiedToast(true);
      setTimeout(() => setCopiedToast(false), 3000);
    });
  };

  const { times } = calculation;
  const timelineSteps = [
    { minutes: calculation.thawafDuration, from: times.start, to: times.afterThawaf },
    { minutes: calculation.prayerAndZamzamDuration, from: times.afterThawaf, to: times.afterPrayerZamzam },
    { minutes: calculation.transitionDuration, from: times.afterPrayerZamzam, to: times.startSai },
    { minutes: calculation.saiDuration, from: times.startSai, to: times.afterSai },
    { minutes: calculation.tahallulDuration, from: times.afterSai, to: times.finish },
  ];

  const timeToggleClass = (active: boolean) =>
    `px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
      active
        ? 'bg-[#244C3B] text-white shadow-xs'
        : 'bg-[#FAF6F0] text-[#2E4338] hover:text-[#1C2D24] border border-[#E5DAC8]'
    }`;

  return (
    <div id="umrah-estimator" className="p-5 sm:p-8 rounded-3xl bg-[#FFFFFF] border border-[#E5DAC8] shadow-sm text-[#1C2D24] relative overflow-hidden transition-all duration-300">
      {/* Background Subtle Watermark */}
      <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 rounded-full bg-emerald-500/5 pointer-events-none blur-2xl" />

      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-6 pb-6 border-b border-[#E5DAC8]">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#244C3B] uppercase tracking-wider mb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#C5A059] animate-pulse" />
            <span>{t.estimator_badge}</span>
          </div>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-[#1C2D24] tracking-tight">
            {t.estimator_title}
          </h2>
          <p className="text-xs sm:text-sm text-[#2E4338] font-medium mt-1.5 max-w-3xl leading-relaxed">
            {t.estimator_desc_intro} <strong className="text-[#244C3B]">{t.estimator_desc_thawaf}</strong>,{' '}
            <strong className="text-[#244C3B]">{t.estimator_desc_prayer}</strong>,{' '}
            <strong className="text-[#244C3B]">{t.estimator_desc_sai}</strong>, {lang === 'en' ? 'and ' : 'hingga '}
            <strong className="text-[#244C3B]">{t.estimator_desc_tahallul}</strong> {t.estimator_desc_sync}
          </p>
        </div>

        {/* Live Status Badge & Sync Control */}
        <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-2 shrink-0">
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-[#FAF6F0] border border-[#E5DAC8] shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span className="text-[11px] font-bold text-[#2E4338]">
              {t.saudi_time_label} <strong className="text-[#1C2D24] font-mono">{pad2(currentAstHour)}:{pad2(currentAstMinute)} AST</strong>
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <button onClick={() => setUseLiveTime(true)} className={timeToggleClass(useLiveTime)}>
              {t.btn_live_realtime}
            </button>
            <button onClick={() => setUseLiveTime(false)} className={timeToggleClass(!useLiveTime)}>
              {t.btn_pick_hour}
            </button>
          </div>
        </div>
      </div>

      {/* CONTROLS BAR: PILIHAN JAM & KEPADATAN */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF6F0] border border-[#E5DAC8] mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#244C3B] text-white flex items-center justify-center font-bold text-lg shadow-sm shrink-0">
              {currentCrowd.density}%
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#1C2D24]">
                  {t.density_at_label} {pad2(activeHour)}:00 AST:
                </span>
                <span className="text-xs font-extrabold text-[#244C3B] px-2 py-0.5 rounded-lg bg-[#E4F4EC] border border-[#244C3B]/20">
                  {currentCrowd.status}
                </span>
                {currentCrowd.isPrayerTime && (
                  <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md border border-amber-300">
                    {currentCrowd.isPrayerTime}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#2E4338] mt-0.5 font-medium leading-tight">
                💡 {currentCrowd.advice}
              </p>
            </div>
          </div>

          {/* Quick Preset Hours */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-[#2E4338] font-bold mr-1">{t.preset_hour_label}</span>
            {t.preset_hours.map((p) => (
              <button
                key={p.h}
                onClick={() => {
                  setUseLiveTime(false);
                  setSelectedHour(p.h);
                  setCustomStartMinute(0);
                }}
                className={`px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                  !useLiveTime && selectedHour === p.h
                    ? 'bg-[#244C3B] text-white border-[#244C3B] font-bold'
                    : 'bg-white text-[#2E4338] border-[#E5DAC8] hover:border-[#C5A059]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Slider jam (mode manual) */}
        {!useLiveTime && (
          <div className="mt-4 pt-3 border-t border-[#E5DAC8] flex flex-col sm:flex-row sm:items-center gap-3">
            <span className="text-xs font-bold text-[#1C2D24] whitespace-nowrap">
              {t.slide_hour_label}
            </span>
            <input
              type="range"
              min="0"
              max="23"
              value={selectedHour}
              onChange={(e) => setSelectedHour(Number(e.target.value))}
              className="w-full accent-[#244C3B] cursor-pointer"
            />
            <span className="text-xs font-mono font-bold text-[#244C3B] bg-white px-2.5 py-1 rounded-lg border border-[#E5DAC8] shrink-0">
              {pad2(selectedHour)}:00 AST
            </span>
          </div>
        )}
      </div>

      {/* PARAMETER: LANTAI THAWAF, MODA SA'I, TAHALLUL */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <OptionSelectorCard
          icon={<Footprints className="w-4 h-4 text-[#C5A059]" />}
          heading={t.step1_heading}
          subheading={t.step1_sub}
          options={t.thawaf_floors}
          selectedId={thawafFloor}
          onSelect={setThawafFloor}
          renderBadge={(f) => `~${f.distanceKm} km`}
        />

        <OptionSelectorCard
          icon={<Compass className="w-4 h-4 text-[#C5A059]" />}
          heading={t.step2_heading}
          subheading={t.step2_sub}
          options={t.sai_modes}
          selectedId={saiMode}
          onSelect={setSaiMode}
          renderBadge={() => '3.15 km'}
        />

        <OptionSelectorCard
          icon={<Sparkles className="w-4 h-4 text-[#C5A059]" />}
          heading={t.step3_heading}
          subheading={t.step3_sub}
          options={t.tahallul_modes}
          selectedId={tahallulMode}
          onSelect={setTahallulMode}
          renderBadge={(mode) => `~${mode.minutes} m`}
          descClampClass="line-clamp-2"
          footer={
            <div className="mt-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-[#78350F] flex items-start gap-2">
              <Info className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
              <span>{t.tahallul_info_note}</span>
            </div>
          }
        />
      </div>

      {/* HASIL UTAMA: TOTAL WAKTU & JAM SELESAI */}
      <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-[#1E5E3D] via-[#17432F] to-[#0E3521] text-white shadow-lg mb-6 relative overflow-hidden">
        <div className="absolute right-0 bottom-0 translate-x-8 translate-y-8 w-44 h-44 rounded-full border-8 border-white/5 pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#E4CB96] font-bold uppercase tracking-wider mb-1">
              <Clock className="w-4 h-4" />
              <span>{t.summary_total_badge}</span>
            </div>
            <div className="flex items-baseline gap-3">
              <span className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white font-sans">
                {formatMinutes(calculation.totalMinutes, lang)}
              </span>
              <span className="text-xs sm:text-sm text-[#F5DF95] font-semibold">
                {t.summary_density_dependency}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
              <span className="px-3 py-1 rounded-xl bg-white/10 border border-white/15 backdrop-blur-xs font-mono font-bold text-white">
                {t.summary_start}: {times.start}
              </span>
              <ChevronRight className="w-4 h-4 text-[#C5A059]" />
              <span className="px-3 py-1 rounded-xl bg-[#C5A059] font-mono font-black text-[#0E3521] shadow-xs">
                {t.summary_finish}: ~{times.finish}
              </span>
            </div>
          </div>

          {/* Metrik: Jarak, Kalori, Kelancaran */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs shrink-0">
            <div className="p-3 rounded-xl bg-white/10 border border-white/15 backdrop-blur-xs">
              <div className="flex items-center gap-1 text-[11px] text-[#E4CB96] font-medium">
                <Navigation className="w-3.5 h-3.5" />
                <span>{t.metric_total_dist}</span>
              </div>
              <div className="text-lg font-black text-white mt-0.5">
                ~{calculation.totalDistanceKm} <span className="text-xs font-normal">km</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-white/10 border border-white/15 backdrop-blur-xs">
              <div className="flex items-center gap-1 text-[11px] text-[#E4CB96] font-medium">
                <Flame className="w-3.5 h-3.5" />
                <span>{t.metric_calories}</span>
              </div>
              <div className="text-lg font-black text-white mt-0.5">
                ~{calculation.caloriesBurned} <span className="text-xs font-normal">kcal</span>
              </div>
            </div>

            <div className="col-span-2 sm:col-span-1 p-3 rounded-xl bg-white/10 border border-white/15 backdrop-blur-xs flex flex-col justify-center">
              <div className="text-[11px] text-[#E4CB96] font-medium">{t.summary_smoothness}</div>
              <div className="text-sm font-bold text-[#F5DF95] mt-0.5 truncate">
                {currentCrowd.status} ({densityPercent}%)
              </div>
            </div>
          </div>
        </div>

        {/* Status kenyamanan & tombol salin */}
        <div className="mt-4 pt-3 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-base">{comfortStatus.icon}</span>
            <span className="font-extrabold text-[#E4CB96]">{comfortStatus.level}:</span>
            <span className="text-white/90 text-[11px] font-medium leading-tight">{comfortStatus.note}</span>
          </div>

          <button
            onClick={handleCopyItinerary}
            className="self-start sm:self-auto flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#C5A059] hover:bg-[#F5DF95] text-[#0E3521] font-bold text-xs shadow-xs transition-all cursor-pointer shrink-0"
          >
            {copiedToast ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-800" />
                <span>{t.copy_btn_copied}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>{t.copy_btn_text}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* TIMELINE ETAPE */}
      <div className="mb-6">
        <h4 className="text-xs font-extrabold text-[#244C3B] uppercase tracking-wider mb-3 flex items-center gap-2">
          <Activity className="w-4 h-4 text-[#C5A059]" />
          <span>{t.timeline_heading}</span>
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {timelineSteps.map((s, idx) => (
            <TimelineStepCard
              key={idx}
              step={idx + 1}
              durationLabel={`~${s.minutes} ${t.time_min_unit}`}
              title={t.timeline_steps[idx]?.title}
              desc={t.timeline_steps[idx]?.desc}
              from={s.from}
              to={s.to}
            />
          ))}
        </div>
      </div>

      {/* TIPS & WAKTU EMAS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-4 border-t border-[#E5DAC8] text-xs">
        {t.golden_tips.map((tip, idx) => (
          <div key={idx} className="p-3.5 rounded-2xl bg-[#FAF6F0] border border-[#E5DAC8] flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center justify-center shrink-0 font-bold">
              {tip.icon}
            </div>
            <div>
              <h4 className="font-extrabold text-[#1C2D24] text-xs">{tip.title}</h4>
              <p className="text-[11px] text-[#2E4338] font-medium mt-0.5 leading-relaxed">
                {tip.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
