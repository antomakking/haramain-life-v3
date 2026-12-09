import { Navigate, useParams } from 'react-router';
import { useI18n } from '../i18n';
import { CITY_HISTORY, HISTORY_SOURCES } from '../data/sejarahKota';
import type { ZCity } from '../lib/zcity';
import { HistoryBookView } from '../components/HistoryBook';

export default function SejarahKotaPage() {
  const { city: cityParam, bab } = useParams();
  const { t } = useI18n();
  const city: ZCity | null = cityParam === 'makkah' || cityParam === 'madinah' || cityParam === 'taif' ? cityParam : null;
  if (!city) return <Navigate to="/ziyarah" replace />;
  return (
    <HistoryBookView
      h={CITY_HISTORY[city]}
      babId={bab}
      basePath={`/ziyarah/sejarah/${city}`}
      backTo={`/ziyarah?kota=${city}`}
      label={t('city_history_label')}
      sources={HISTORY_SOURCES}
    />
  );
}
