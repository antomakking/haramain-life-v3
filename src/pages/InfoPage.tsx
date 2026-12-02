import { useI18n } from '../i18n';
import { PageHeader } from '../components/PageHeader';
import { Card, Page } from '../components/ui';

export default function InfoPage({ kind }: { kind: 'about' | 'privacy' }) {
  const { t } = useI18n();
  return (
    <>
      <PageHeader title={kind === 'about' ? t('about') : t('privacy')} />
      <Page>
        <Card className="p-4">
          <p className="m-0 text-sm leading-relaxed whitespace-pre-line">{kind === 'about' ? t('about_body') : t('privacy_body')}</p>
        </Card>
        {kind === 'about' && <p className="m-0 text-center text-xs text-muted">{t('version', { v: __APP_VERSION__ })}</p>}
      </Page>
    </>
  );
}
