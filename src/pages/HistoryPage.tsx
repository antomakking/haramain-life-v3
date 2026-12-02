import { Activity, BookOpen, ShoppingBag } from 'lucide-react';
import { useI18n } from '../i18n';
import { PageHeader } from '../components/PageHeader';
import { LoginGate } from '../components/LoginGate';
import { Page } from '../components/ui';

export default function HistoryPage() {
  const { t } = useI18n();
  return (
    <>
      <PageHeader title={t('nav_history')} back={false} />
      <Page>
        <LoginGate
          title={t('gate_title_history')}
          desc={t('gate_desc_history')}
          featuresTitle={t('history_includes')}
          features={[
            { Icon: ShoppingBag, title: t('hi_orders'), desc: t('hi_orders_d') },
            { Icon: BookOpen, title: t('hi_books'), desc: t('hi_books_d') },
            { Icon: Activity, title: t('hi_activity'), desc: t('hi_activity_d') },
          ]}
        />
      </Page>
    </>
  );
}
