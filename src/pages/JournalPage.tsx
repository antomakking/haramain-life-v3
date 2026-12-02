import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { BookOpen, CheckCircle2, Loader2, PenLine, Plus, RotateCw, Trash2 } from 'lucide-react';
import { useI18n, type TKey } from '../i18n';
import { useAuth } from '../state/Auth';
import { useAppState } from '../state/AppState';
import { trackEvent } from '../lib/analytics';
import { addJournal, deleteJournal, listJournal, DEFAULT_AMOUNT, KINDS, MAKKAH_ONLY, type JournalEntry, type JournalKind, type JournalPlace } from '../lib/journal';
import { KIND_ICON, UNIT, entryLabel, entryTime } from '../components/journalFormat';
import { PageHeader } from '../components/PageHeader';
import { LoginGate } from '../components/LoginGate';
import { Card, Chips, Page, SectionTitle } from '../components/ui';

function AddForm({ onAdded }: { onAdded: (e: JournalEntry) => void }) {
  const { t } = useI18n();
  const { city } = useAppState();
  const [kind, setKind] = useState<JournalKind>('tawaf');
  const [amount, setAmount] = useState<string>(String(DEFAULT_AMOUNT.tawaf));
  // Bawaan thawaf → tempat Makkah
  const [place, setPlace] = useState<JournalPlace>('makkah');
  const [freePlace, setFreePlace] = useState<JournalPlace>(city);
  const makkahOnly = MAKKAH_ONLY.has(kind);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const hasAmount = UNIT[kind] !== undefined;

  const pickKind = (k: JournalKind) => {
    setKind(k);
    // Thawaf & sa'i hanya di Masjidil Haram; jenis lain kembali ke pilihan sebelumnya
    setPlace(MAKKAH_ONLY.has(k) ? 'makkah' : freePlace);
    setAmount(DEFAULT_AMOUNT[k] != null ? String(DEFAULT_AMOUNT[k]) : '');
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(false);
    try {
      const n = hasAmount && amount !== '' ? Math.max(0, Math.min(10000, Math.round(Number(amount)))) : null;
      const saved = await addJournal({ kind, amount: Number.isFinite(n) ? n : null, place: makkahOnly ? 'makkah' : place, note: note.trim() || null });
      trackEvent('journal_add', { kind });
      onAdded(saved);
      setNote('');
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3.5 rounded-[22px] border border-line bg-white p-4">
      <h2 className="m-0 flex items-center gap-2 text-base font-extrabold">
        <PenLine aria-hidden size={18} className="text-pine" /> {t('journal_add')}
      </h2>
      <Chips<JournalKind> label={t('journal_kind')} value={kind} onChange={pickKind} options={KINDS.map((k) => ({ value: k, label: t(`jk_${k}` as TKey) }))} />
      <div className="grid grid-cols-2 gap-3">
        {hasAmount && (
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold text-muted">
              {t('journal_amount')} ({t(UNIT[kind]!)})
            </span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={10000}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="h-11 rounded-xl border border-[#D8CFBD] bg-white px-3 text-[15px] outline-none focus:border-ink"
            />
          </label>
        )}
        <label className={`flex flex-col gap-1.5 ${hasAmount ? '' : 'col-span-2'}`}>
          <span className="text-xs font-bold text-muted">{t('journal_place')}</span>
          {makkahOnly ? (
            <span className="flex h-11 items-center rounded-xl border border-[#D8CFBD] bg-sand px-3 text-[15px] font-semibold" title={t('journal_makkah_only')}>
              {t('haram')}
            </span>
          ) : (
            <select
              value={place}
              onChange={(e) => {
                setPlace(e.target.value as JournalPlace);
                setFreePlace(e.target.value as JournalPlace);
              }}
              className="h-11 rounded-xl border border-[#D8CFBD] bg-white px-3 text-[15px] outline-none focus:border-ink"
            >
              <option value="makkah">{t('makkah')}</option>
              <option value="madinah">{t('madinah')}</option>
              <option value="other">{t('place_other')}</option>
            </select>
          )}
        </label>
      </div>
      {makkahOnly && <p className="m-0 -mt-1.5 text-[11px] text-muted">{t('journal_makkah_only')}</p>}
      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-bold text-muted">{t('journal_note')}</span>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={1000}
          rows={kind === 'dua' ? 4 : 2}
          placeholder={t('journal_note_ph')}
          className="rounded-xl border border-[#D8CFBD] bg-white px-3 py-2.5 text-[15px] outline-none focus:border-ink"
        />
      </label>
      {error && (
        <p role="alert" className="m-0 rounded-xl bg-[#FDE2E0] px-3 py-2 text-xs font-semibold text-[#9B1C14]">
          {t('err_generic')}
        </p>
      )}
      <button type="submit" disabled={busy} className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-ink text-sm font-extrabold text-white disabled:opacity-70">
        {busy ? <Loader2 aria-hidden size={18} className="animate-spin" /> : <Plus aria-hidden size={18} />}
        {t('save')}
      </button>
    </form>
  );
}

function Journal() {
  const { t, lang } = useI18n();
  const [items, setItems] = useState<JournalEntry[] | null>(null);
  const [error, setError] = useState(false);

  const load = useCallback(() => {
    setError(false);
    listJournal()
      .then(setItems)
      .catch(() => setError(true));
  }, []);
  useEffect(load, [load]);

  const remove = async (id: string) => {
    if (!window.confirm(t('delete_confirm'))) return;
    try {
      await deleteJournal(id);
      setItems((xs) => xs?.filter((x) => x.id !== id) ?? null);
    } catch {
      setError(true);
    }
  };

  const total = (k: JournalKind) => (items ?? []).filter((x) => x.kind === k).reduce((s, x) => s + (x.amount ?? 1), 0);

  return (
    <>
      <AddForm onAdded={(e) => setItems((xs) => [e, ...(xs ?? [])])} />

      {items && items.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {(['tawaf', 'sai', 'quran'] as const).map((k) => (
            <Card key={k} className="p-3 text-center">
              <p className="m-0 text-lg font-extrabold tabular-nums">{total(k)}</p>
              <p className="m-0 text-[11px] text-muted">
                {t(`jk_${k}` as TKey)} ({t(UNIT[k]!)})
              </p>
            </Card>
          ))}
        </div>
      )}

      <section>
        <SectionTitle>{t('journal_title')}</SectionTitle>
        {error && (
          <Card className="flex items-center justify-between gap-3 p-4">
            <p className="m-0 text-sm text-muted">{t('load_error')}</p>
            <button type="button" onClick={load} className="h-10 cursor-pointer rounded-full border-0 bg-ink px-4 text-xs font-bold text-white">
              {t('retry')}
            </button>
          </Card>
        )}
        {!items && !error && <div className="h-24 animate-pulse rounded-[20px] bg-line" role="status" aria-label={t('loading')} />}
        {items && items.length === 0 && <p className="m-0 px-1 text-sm text-muted">{t('journal_empty')}</p>}
        {items && items.length > 0 && (
          <Card className="overflow-hidden">
            <ul className="m-0 list-none p-0">
              {items.map((e) => {
                const Icon = KIND_ICON[e.kind];
                return (
                  <li key={e.id} className="flex items-start gap-3 border-b border-line-soft px-4 py-3 last:border-b-0">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mint">
                      <Icon aria-hidden size={18} className="text-pine" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="m-0 text-sm font-bold">{entryLabel(e, t)}</p>
                      <p className="m-0 text-xs text-muted">
                        {entryTime(e.done_at, lang)} AST
                        {e.place && e.place !== 'other' && ` · ${t(e.place)}`}
                      </p>
                      {e.note && <p className="m-0 mt-1 text-[13px] leading-snug whitespace-pre-line">{e.note}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(e.id)}
                      aria-label={t('delete')}
                      className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border-0 bg-transparent text-muted"
                    >
                      <Trash2 aria-hidden size={18} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>
        )}
      </section>
    </>
  );
}

export default function JournalPage() {
  const { t } = useI18n();
  const { user, loading } = useAuth();
  return (
    <>
      <PageHeader title={t('journal_title')} subtitle={t('journal_sub')} />
      <Page>
        {loading ? (
          <div className="h-40 animate-pulse rounded-[20px] bg-line" role="status" aria-label={t('loading')} />
        ) : user ? (
          <Journal />
        ) : (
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
        )}
      </Page>
    </>
  );
}
