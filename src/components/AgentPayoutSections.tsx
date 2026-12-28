/**
 * Dasbor Agen: rekening tujuan pencairan dan histori pencairan komisi.
 * Lihat supabase/migrations/0025_histori_pencairan.sql.
 */
import { useEffect, useState, type FormEvent } from 'react';
import { Check, Loader2, Pencil } from 'lucide-react';
import { pick } from '../i18n';
import { Card, SectionTitle } from './ui';
import { PayoutHistory } from './PayoutHistory';
import { fetchMyPayoutAccount, fetchMyPayouts, saveMyPayoutAccount, type CommissionPayout, type PayoutAccount } from '../lib/roaming';

const L = {
  accTitle: { id: 'Rekening pencairan', en: 'Payout account' },
  accHelp: {
    id: 'Komisi ditransfer ke rekening atau e-wallet ini atas nama Anda. Admin tetap mengonfirmasi lewat WhatsApp sebelum mengirim.',
    en: 'Commission is sent to this bank or e-wallet account in your name. An admin still confirms on WhatsApp before sending.',
  },
  accEmpty: { id: 'Belum diisi. Isi agar pencairan lebih cepat.', en: 'Not set yet. Add it for faster payouts.' },
  bank: { id: 'Bank / e-wallet', en: 'Bank / e-wallet' },
  account: { id: 'Nomor rekening / e-wallet', en: 'Account / e-wallet number' },
  name: { id: 'Nama pemilik rekening', en: 'Account holder name' },
  edit: { id: 'Ubah', en: 'Edit' },
  save: { id: 'Simpan rekening', en: 'Save account' },
  cancel: { id: 'Batal', en: 'Cancel' },
  saved: { id: 'Rekening tersimpan.', en: 'Account saved.' },
  histTitle: { id: 'Histori pencairan', en: 'Payout history' },
  histEmpty: { id: 'Belum ada pencairan komisi.', en: 'No commission payouts yet.' },
  err: { id: 'Data belum bisa dimuat. Periksa koneksi lalu coba lagi.', en: 'Could not load data. Check your connection and try again.' },
};

const inputCls = 'h-11 w-full rounded-xl border border-line bg-white px-3 text-[14px] outline-none focus:border-ink';

export function AgentPayoutSections({ lang }: { lang: 'id' | 'en' }) {
  const [acc, setAcc] = useState<PayoutAccount | null | undefined>(undefined);
  const [rows, setRows] = useState<CommissionPayout[] | null>(null);
  const [loadErr, setLoadErr] = useState(false);
  const [editing, setEditing] = useState(false);
  const [bank, setBank] = useState('');
  const [account, setAccount] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchMyPayoutAccount()
      .then(setAcc)
      .catch(() => setLoadErr(true));
    fetchMyPayouts()
      .then(setRows)
      .catch(() => setLoadErr(true));
  }, []);

  const startEdit = () => {
    setBank(acc?.bank ?? '');
    setAccount(acc?.account ?? '');
    setName(acc?.name ?? '');
    setErr(null);
    setMsg(null);
    setEditing(true);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      await saveMyPayoutAccount({ bank, account, name });
      setAcc(await fetchMyPayoutAccount());
      setEditing(false);
      setMsg(pick(L.saved, lang));
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const hasAcc = !!acc?.account;
  return (
    <>
      <section>
        <SectionTitle>{pick(L.accTitle, lang)}</SectionTitle>
        <Card className="flex flex-col gap-2.5 p-4 text-[13px]">
          {editing ? (
            <form onSubmit={submit} className="flex flex-col gap-2">
              <label className="flex flex-col gap-1 text-[12px] font-bold">
                {pick(L.bank, lang)}
                <input className={inputCls} value={bank} maxLength={60} placeholder="BSI, Mandiri, DANA, GoPay…" onChange={(e) => setBank(e.target.value)} required />
              </label>
              <label className="flex flex-col gap-1 text-[12px] font-bold">
                {pick(L.account, lang)}
                <input className={`${inputCls} font-mono`} value={account} inputMode="numeric" onChange={(e) => setAccount(e.target.value)} required />
              </label>
              <label className="flex flex-col gap-1 text-[12px] font-bold">
                {pick(L.name, lang)}
                <input className={inputCls} value={name} maxLength={100} onChange={(e) => setName(e.target.value)} required />
              </label>
              {err && <p className="m-0 text-xs font-semibold text-[#9B1C14]">{err}</p>}
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setEditing(false)} disabled={busy} className="h-11 cursor-pointer rounded-xl border border-line bg-white text-[13px] font-bold">
                  {pick(L.cancel, lang)}
                </button>
                <button type="submit" disabled={busy} className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border-0 bg-ink text-[13px] font-extrabold text-white disabled:opacity-60">
                  {busy ? <Loader2 aria-hidden size={16} className="animate-spin" /> : <Check aria-hidden size={16} />} {pick(L.save, lang)}
                </button>
              </div>
            </form>
          ) : (
            <>
              {acc === undefined && !loadErr && <p className="m-0 text-muted">…</p>}
              {acc !== undefined && !hasAcc && <p className="m-0 text-muted">{pick(L.accEmpty, lang)}</p>}
              {hasAcc && (
                <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                  <span className="text-muted">{pick(L.bank, lang)}</span>
                  <span className="font-bold">{acc?.bank}</span>
                  <span className="text-muted">No.</span>
                  <span className="font-mono font-bold">{acc?.account}</span>
                  <span className="text-muted">a.n.</span>
                  <span className="font-bold">{acc?.name}</span>
                </div>
              )}
              {msg && <p className="m-0 text-xs font-semibold text-pine">{msg}</p>}
              <button type="button" onClick={startEdit} className="flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-line bg-white text-[13px] font-bold">
                <Pencil aria-hidden size={15} /> {pick(hasAcc ? L.edit : L.save, lang)}
              </button>
              <p className="m-0 text-[11px] leading-snug text-muted">{pick(L.accHelp, lang)}</p>
            </>
          )}
        </Card>
      </section>

      <section>
        <SectionTitle right={rows ? <span className="text-[11px] font-semibold text-muted">{rows.length}</span> : undefined}>{pick(L.histTitle, lang)}</SectionTitle>
        {loadErr && <p className="m-0 mb-2 text-xs font-semibold text-[#9B1C14]">{pick(L.err, lang)}</p>}
        {!rows && !loadErr && <p className="m-0 p-2 text-sm text-muted">…</p>}
        {rows && <PayoutHistory rows={rows} empty={pick(L.histEmpty, lang)} />}
      </section>
    </>
  );
}
