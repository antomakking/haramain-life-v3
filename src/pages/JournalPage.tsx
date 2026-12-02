import { BookOpen, CheckCircle2, PenLine, RotateCw } from 'lucide-react';
import { useI18n } from '../i18n';
import { PageHeader } from '../components/PageHeader';
import { LoginGate } from '../components/LoginGate';
import { Page } from '../components/ui';

export default function JournalPage() {
  const { t } = useI18n();
  return (
    <>
      <PageHeader title={t('journal_title')} subtitle={t('journal_sub')} />
      <Page>
        <LoginGate
          title={t('gate_title_journal')}
          desc={t('gate_desc_journal')}
          featuresTitle={t('can_log')}
          features={[
            { Icon: RotateCw, title: t('jf_tawaf'), desc: t('jf_tawaf_d') },
            { Icon: BookOpen, title: t('jf_quran'), desc: t('jf_quran_d') },
            { Icon: CheckCircle2, title: t('jf_jamaah'), desc: t('jf_jamaah_d') },
            { Icon: PenLine, title: t('jf_dua'), desc: t('jf_dua_d') },
          ]}
        />
      </Page>
    </>
  );
}
