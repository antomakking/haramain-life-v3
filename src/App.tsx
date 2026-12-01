import { useState } from 'react';
import { Activity, Clock } from 'lucide-react';
import { reactTranslations } from './translations';
import { useLanguage } from './hooks/useLanguage';
import { UmrahManasikEstimatorSection } from './components/estimator/UmrahManasikEstimatorSection';
import { WeeklyCrowdTrendSection } from './components/trend/WeeklyCrowdTrendSection';

// Re-export agar import lama dari './App' tetap berfungsi
export { useLanguage } from './hooks/useLanguage';
export { UmrahManasikEstimatorSection } from './components/estimator/UmrahManasikEstimatorSection';
export { WeeklyCrowdTrendSection } from './components/trend/WeeklyCrowdTrendSection';

type AppViewTab = 'all' | 'estimator' | 'weekly_trend';

const tabClass = (active: boolean, extra = '') =>
  `w-full sm:w-auto px-3.5 py-2 sm:py-1.5 rounded-xl transition-all duration-200 cursor-pointer ${extra}text-center ${
    active
      ? 'bg-gradient-to-r from-[#244C3B] to-[#1E4333] text-white shadow-xs font-extrabold'
      : 'text-[#2E4338] hover:text-[#1C2D24] hover:bg-white/60'
  }`;

/** Widget React yang ditanam di portal (kalkulator manasik + tren mingguan). */
export default function App() {
  const lang = useLanguage();
  const t = reactTranslations[lang];
  const [activeTab, setActiveTab] = useState<AppViewTab>('all');

  return (
    <div className="space-y-6">
      {/* Tab tampilan */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-1.5 sm:p-2 rounded-2xl bg-[#FAF6F0] border border-[#E5DAC8] shadow-2xs">
        <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-1.5 text-xs font-bold w-full sm:w-auto">
          <button onClick={() => setActiveTab('all')} className={tabClass(activeTab === 'all')}>
            {t.app_tab_both}
          </button>
          <button
            onClick={() => setActiveTab('estimator')}
            className={tabClass(activeTab === 'estimator', 'flex items-center justify-center gap-1.5 ')}
          >
            <Clock className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>{t.app_tab_estimator}</span>
          </button>
          <button
            onClick={() => setActiveTab('weekly_trend')}
            className={tabClass(activeTab === 'weekly_trend', 'flex items-center justify-center gap-1.5 ')}
          >
            <Activity className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>{t.app_tab_weekly}</span>
          </button>
        </div>

        <div className="hidden lg:flex items-center gap-1.5 text-[11px] text-[#2E4338] font-medium pr-2 shrink-0">
          <span>{t.app_sync_portal}</span>
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        </div>
      </div>

      {(activeTab === 'all' || activeTab === 'estimator') && <UmrahManasikEstimatorSection />}
      {(activeTab === 'all' || activeTab === 'weekly_trend') && <WeeklyCrowdTrendSection />}
    </div>
  );
}
