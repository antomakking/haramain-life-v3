import { useEffect, useState } from 'react';
import { Activity, BookOpen, ShoppingBag } from 'lucide-react';
import { useI18n, type TKey } from '../i18n';
import { useAuth } from '../state/Auth';
import { listJournal, type JournalEntry } from '../lib/journal';
import { KIND_ICON, entryLabel, entryTime } from '../components/journalFormat';
import { PageHeader } from '../components/PageHeader';
import { LoginGate } from '../components/LoginGate';
import { Card, DarkSegmented, Page } from '../components/ui';

type Tab = 'orders' | 'books' | 'activity';

function Empty({ text }: { text: TKey }) {
  const { t } = useI18n();
  return <p className="m-0 rounded-[20px] border border-dashed border-[#C9BFA8] bg-white px-4 py-6 text-center text-sm text-muted">{t(text)}</p>;
}

function ActivityList() {
  const { t, lang } = useI18n();
  const [items, setItems] = useState<JournalEntry[] | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    listJournal(50)
      .then(setItems)
      .catch(() => setError(true));
  }, []);
  if (error) return <Empty text="load_error" />;
  if (!items) return <div className="h-24 animate-pulse rounded-[20px] bg-line" role="status" aria-label={t('loading')} />;
  if (items.length === 0) return <Empty text="history_activity_empty" />;
  return (
    <Card className="overflow-hidden">
      {items.map((e) => {
        const Icon = KIND_ICON[e.kind];
        return (
          <div key={e.id} className="flex items-center gap-3 border-b border-line-soft px-4 py-3 last:border-b-0">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint">
              <Icon aria-hidden size={18} className="text-pine" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="m-0 text-sm font-bold">{entryLabel(e, t)}</p>
              <p className="m-0 text-xs text-muted">
                {t('journal_title')} · {entryTime(e.done_at, lang)} AST
              </p>
            </div>
          </div>
        );
      })}
    </Card>
  );
}

export default function HistoryPage() {
  const { t } = useI18n();
  const { user, loading } = useAuth();
  const [tab, setTab] = useState<Tab>('orders');

  return (
    <>
      <PageHeader title={t('nav_history')} back={false}>
        {user && (
          <DarkSegmented<Tab>
            label={t('nav_history')}
            value={tab}
            onChange={setTab}
            options={[
              { value: 'orders', label: t('tab_orders') },
              { value: 'books', label: t('hi_books') },
              { value: 'activity', label: t('hi_activity') },
            ]}
          />
        )}
      </PageHeader>
      <Page>
        {loading ? (
          <div className="h-40 animate-pulse rounded-[20px] bg-line" role="status" aria-label={t('loading')} />
        ) : !user ? (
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
        ) : tab === 'orders' ? (
          <Empty text="history_orders_empty" />
        ) : tab === 'books' ? (
          <Empty text="history_books_empty" />
        ) : (
          <ActivityList />
        )}
      </Page>
    </>
  );
}
