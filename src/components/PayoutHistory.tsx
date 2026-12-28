/**
 * Daftar histori pencairan komisi agen (dipakai Dasbor Agen dan Dasbor Admin → Agen & komisi).
 * Lihat supabase/migrations/0025_histori_pencairan.sql.
 */
import { useState } from 'react';
import { FileText } from 'lucide-react';
import { payoutProofUrl, rupiah, type CommissionPayout } from '../lib/roaming';

const tanggal = (d: string) =>
  new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${d}T00:00:00`));

export function PayoutHistory({ rows, showAdmin = false, empty }: { rows: CommissionPayout[]; showAdmin?: boolean; empty: string }) {
  const [err, setErr] = useState<string | null>(null);
  if (rows.length === 0) return <p className="m-0 px-1 py-2 text-[12px] text-muted">{empty}</p>;
  const openProof = async (path: string) => {
    try {
      setErr(null);
      window.open(await payoutProofUrl(path), '_blank', 'noopener');
    } catch (x) {
      setErr((x as Error).message);
    }
  };
  return (
    <div className="flex flex-col gap-2">
      {err && <p className="m-0 text-[11px] font-semibold text-[#9B1C14]">{err}</p>}
      {rows.map((p) => (
        <div key={p.id} className="flex flex-col gap-1 rounded-xl border border-line-soft bg-white px-3 py-2.5 text-[12px]">
          <div className="flex items-start justify-between gap-2">
            <span>
              <span className="block text-[15px] font-extrabold tabular-nums">{rupiah(p.amount)}</span>
              <span className="block text-[11px] text-muted">
                {tanggal(p.paid_on)} · {p.order_count} nomor
              </span>
            </span>
            {p.proof_path && (
              <button
                type="button"
                onClick={() => openProof(p.proof_path as string)}
                className="flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-line bg-white px-2.5 text-[11px] font-bold"
              >
                <FileText aria-hidden size={13} /> Bukti transfer
              </button>
            )}
          </div>
          {p.bank ? (
            <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-[11px]">
              <span className="text-muted">Bank/e-wallet</span>
              <span className="font-bold">{p.bank}</span>
              <span className="text-muted">No. rekening</span>
              <span className="font-mono font-bold">{p.account}</span>
              <span className="text-muted">Atas nama</span>
              <span className="font-bold">{p.account_name}</span>
              {p.reference && (
                <>
                  <span className="text-muted">No. referensi</span>
                  <span className="font-mono">{p.reference}</span>
                </>
              )}
              {showAdmin && p.created_by_email && (
                <>
                  <span className="text-muted">Dicatat oleh</span>
                  <span>{p.created_by_email}</span>
                </>
              )}
            </div>
          ) : (
            <p className="m-0 text-[11px] text-muted">Rincian bank tidak tercatat.</p>
          )}
          {p.note && <p className="m-0 text-[11px] text-muted">Catatan: {p.note}</p>}
        </div>
      ))}
    </div>
  );
}
