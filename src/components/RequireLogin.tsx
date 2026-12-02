import { Outlet } from 'react-router';
import { BookOpenText, GraduationCap, MapPinned, NotebookPen, PlayCircle } from 'lucide-react';
import { useI18n } from '../i18n';
import { useAuth } from '../state/Auth';
import { LoginGate } from './LoginGate';
import { PageHeader } from './PageHeader';
import { Page } from './ui';

/**
 * Rute yang wajib login. Fitur gratis (beranda, live, jadwal shalat, berita, cuaca)
 * tidak dibungkus komponen ini.
 */
export function RequireLogin() {
  const { user, loading } = useAuth();
  const { t } = useI18n();

  if (loading)
    return (
      <div className="flex min-h-[60vh] items-center justify-center" role="status" aria-label={t('loading')}>
        <span className="h-8 w-8 animate-spin rounded-full border-4 border-line border-t-ink" />
      </div>
    );
  if (user) return <Outlet />;

  return (
    <div>
      <PageHeader title={t('members_title')} subtitle={t('members_sub')} />
      <Page>
        <LoginGate
          title={t('members_gate_title')}
          desc={t('members_gate_desc')}
          featuresTitle={t('members_features')}
          features={[
            { Icon: BookOpenText, title: t('members_f_quran'), desc: t('members_f_quran_d') },
            { Icon: GraduationCap, title: t('members_f_learn'), desc: t('members_f_learn_d') },
            { Icon: PlayCircle, title: t('members_f_kajian'), desc: t('members_f_kajian_d') },
            { Icon: MapPinned, title: t('members_f_map'), desc: t('members_f_map_d') },
            { Icon: NotebookPen, title: t('members_f_journal'), desc: t('members_f_journal_d') },
          ]}
        />
        <div className="h-2" />
      </Page>
    </div>
  );
}
