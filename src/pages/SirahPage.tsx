import { useParams } from 'react-router';
import { useI18n } from '../i18n';
import { SIRAH, SIRAH_SOURCES } from '../data/sirah';
import { HistoryBookView } from '../components/HistoryBook';

export default function SirahPage() {
  const { bab } = useParams();
  const { t } = useI18n();
  return <HistoryBookView h={SIRAH} babId={bab} basePath="/sirah" backTo="/" label={t('sirah_label')} sources={SIRAH_SOURCES} />;
}
