/**
 * Dasbor Admin → Roaming → Agen & komisi.
 * Kelola kode agen, lihat rekap komisi per agen (dihitung dari pesanan yang pembayarannya
 * sudah diverifikasi), dan catat pencairan komisi beserta rincian bank & bukti transfer.
 * Aplikasi tidak mengirim uang; admin membayar agen sendiri lalu mencatatnya di sini.
 * Lihat migrasi 0016_agen_roaming.sql dan 0025_histori_pencairan.sql.
 */
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Banknote, Check, ChevronDown, ChevronUp, Copy, History, Loader2, MessageCircle, Pencil, Plus, RefreshCw, UserPlus, X } from 'lucide-react';
import { PayoutHistory } from '../../components/PayoutHistory';
import { Card } from '../../components/ui';
import {
  AGENT_BACKGROUNDS,
  DEFAULT_AGENT_COMMISSION,
  adminFetchAgentOrders,
  adminFetchApplications,
  adminReviewApplication,
  adminFetchCommissions,
  adminFetchAgentPayoutAccount,
  adminFetchPayouts,
  adminRecordPayout,
  isoDate,
  adminSaveAgent,
  adminSetAgentUser,
  agentCodeOk,
  agentLink,
  normalizeAgentCode,
  rupiah,
  toIntlPhone,
  waLink,
  type AgentApplication,
  type AgentCommission,
  type CommissionPayout,
  type RoamingOrder,
} from '../../lib/roaming';

const inputCls = 'h-9 rounded-lg border border-line bg-white px-2 text-[12px]';
const btn = 'flex h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-bold disabled:opacity-50';
const when = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: '2-digit', timeZone: 'Asia/Makassar' }).format(new Date(iso)) : '—';

/** Formulir tambah / ubah agen. */
function AgentForm({ edit, onDone, onCancel }: { edit?: AgentCommission; onDone: (msg: string) => void; onCancel?: () => void }) {
  const [code, setCode] = useState(edit?.code ?? '');
  const [name, setName] = useState(edit?.name ?? '');
  const [phone, setPhone] = useState(edit?.phone ? `0${edit.phone.slice(2)}` : '');
  const [commission, setCommission] = useState(String(edit?.commission ?? DEFAULT_AGENT_COMMISSION));
  const [active, setActive] = useState(edit?.active ?? true);
  const [note, setNote] = useState(edit?.note ?? '');
  const [email, setEmail] = useState(edit?.user_email ?? '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const c = normalizeAgentCode(code);
    const cm = Math.round(Number(commission));
    const ph = phone.trim() ? toIntlPhone(phone) : null;
    if (!agentCodeOk(c)) return setErr('Kode agen 5–20 huruf/angka, tanpa spasi. Contoh: ANTO01.');
    if (name.trim().length < 2) return setErr('Isi nama agen.');
    if (phone.trim() && !ph) return setErr('Nomor WA belum valid (awali 08 atau 628).');
    if (email.trim() && !/^\S+@\S+\.\S+$/.test(email.trim())) return setErr('Email akun agen belum valid.');
    setBusy(true);
    setErr(null);
    try {
      const id = await adminSaveAgent({ id: edit?.agent_id, code: c, name, phone: ph, commission: cm, active, note });
      if (email.trim().toLowerCase() !== (edit?.user_email ?? '').toLowerCase()) {
        try {
          await adminSetAgentUser(id, email);
        } catch (x) {
          onDone(`Agen ${c} tersimpan, tetapi akun belum terhubung: ${(x as Error).message}`);
          return;
        }
      }
      onDone(edit ? `Agen ${c} tersimpan.` : `Agen ${c} ditambahkan.`);
      if (!edit) {
        setCode('');
        setName('');
        setPhone('');
        setCommission(String(DEFAULT_AGENT_COMMISSION));
        setNote('');
        setEmail('');
      }
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-2 border-b border-line bg-cream/40 px-3 py-3 text-[12px]">
      <p className="m-0 text-[13px] font-extrabold">{edit ? `Ubah agen ${edit.code}` : 'Tambah agen'}</p>
      <div className="flex flex-wrap items-center gap-2">
        <input
          aria-label="Kode agen"
          placeholder="KODE, mis. ANTO01"
          value={code}
          maxLength={20}
          onChange={(e) => setCode(normalizeAgentCode(e.target.value))}
          className={`${inputCls} w-36 font-mono uppercase`}
        />
        <input aria-label="Nama agen" placeholder="Nama agen" value={name} maxLength={100} onChange={(e) => setName(e.target.value)} className={`${inputCls} w-40`} />
        <input aria-label="Nomor WA agen" placeholder="No. WA (opsional)" value={phone} inputMode="tel" onChange={(e) => setPhone(e.target.value)} className={`${inputCls} w-36`} />
        <label className="flex items-center gap-1 text-[11px]">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} /> Aktif
        </label>
      </div>
      <input
        aria-label="Email akun agen"
        type="email"
        placeholder="Email akun Haramain Life agen (untuk Dasbor Agen)"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className={`${inputCls} w-full`}
      />
      <input aria-label="Catatan" placeholder="Catatan (opsional), mis. rekening agen" value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} className={`${inputCls} w-full`} />
      {err && <p className="m-0 text-[11px] font-semibold text-[#9B1C14]">{err}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={busy} className={`${btn} border-0 bg-ink text-white`}>
          {busy ? <Loader2 aria-hidden size={14} className="animate-spin" /> : edit ? <Check aria-hidden size={14} /> : <Plus aria-hidden size={14} />}
          {edit ? 'Simpan' : 'Tambah agen'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={`${btn} border border-line bg-white`}>
            Batal
          </button>
        )}
      </div>
      {edit && (
        <p className="m-0 text-[11px] text-muted">Mengubah komisi hanya berlaku untuk pesanan baru; pesanan lama tetap memakai komisi saat dipesan.</p>
      )}
    </form>
  );
}

/** Daftar nomor terverifikasi milik agen. */
function AgentOrders({ agentId }: { agentId: string }) {
  const [rows, setRows] = useState<RoamingOrder[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    adminFetchAgentOrders(agentId)
      .then(setRows)
      .catch((e: Error) => setErr(e.message));
  }, [agentId]);
  if (err) return <p className="m-0 px-3 pb-2 text-[11px] font-semibold text-[#9B1C14]">{err}</p>;
  if (!rows) return <p className="m-0 px-3 pb-2 text-[11px] text-muted">Memuat…</p>;
  if (rows.length === 0) return <p className="m-0 px-3 pb-2 text-[11px] text-muted">Belum ada nomor yang pembayarannya terverifikasi.</p>;
  return (
    <div className="mx-3 mb-2 overflow-hidden rounded-lg border border-line-soft">
      {rows.map((o) => (
        <div key={o.id} className="flex items-center justify-between gap-2 border-b border-line-soft px-2.5 py-1.5 text-[11px] last:border-b-0">
          <span className="min-w-0">
            <span className="block font-bold">
              0{o.phone.slice(2)} · {o.operator} {o.quota}
            </span>
            <span className="block font-mono text-muted">
              {o.code} · {when(o.verified_at ?? o.created_at)}
            </span>
          </span>
          <span className="shrink-0 text-right">
            <span className="block font-bold tabular-nums">{rupiah(o.commission ?? 0)}</span>
            <span className={`block ${o.commission_paid_at ? 'text-pine' : 'text-[#8A5A00]'}`}>{o.commission_paid_at ? `Dibayar ${when(o.commission_paid_at)}` : 'Belum dibayar'}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

/** Histori pencairan satu agen. */
function AgentPayouts({ agentId }: { agentId: string }) {
  const [rows, setRows] = useState<CommissionPayout[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    adminFetchPayouts(agentId)
      .then(setRows)
      .catch((e: Error) => setErr(e.message));
  }, [agentId]);
  if (err) return <p className="m-0 px-3 pb-2 text-[11px] font-semibold text-[#9B1C14]">{err}</p>;
  if (!rows) return <p className="m-0 px-3 pb-2 text-[11px] text-muted">Memuat…</p>;
  return (
    <div className="px-3 pb-3">
      <PayoutHistory rows={rows} showAdmin empty="Belum ada pencairan untuk agen ini." />
    </div>
  );
}

/** Formulir pencairan komisi: jumlah dihitung otomatis dari komisi yang belum dibayar. */
function PayoutForm({ a, onDone, onCancel }: { a: AgentCommission; onDone: (msg: string) => void; onCancel: () => void }) {
  const [paidOn, setPaidOn] = useState(isoDate(0));
  const [bank, setBank] = useState('');
  const [account, setAccount] = useState('');
  const [accountName, setAccountName] = useState('');
  const [reference, setReference] = useState('');
  const [note, setNote] = useState('');
  const [proof, setProof] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    adminFetchAgentPayoutAccount(a.agent_id)
      .then((acc) => {
        if (!acc) return;
        setBank((v) => v || acc.bank || '');
        setAccount((v) => v || acc.account || '');
        setAccountName((v) => v || acc.name || '');
      })
      .catch(() => {});
  }, [a.agent_id]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const acc = account.replace(/\D/g, '');
    if (bank.trim().length < 2) return setErr('Isi nama bank atau e-wallet.');
    if (!/^\d{5,25}$/.test(acc)) return setErr('Nomor rekening/e-wallet belum valid (5–25 angka).');
    if (accountName.trim().length < 2) return setErr('Isi nama pemilik rekening.');
    if (!window.confirm(`Catat pencairan komisi ${a.code} sebesar ${rupiah(a.commission_unpaid)} ke ${bank.trim()} ${acc} a.n. ${accountName.trim()}?\n\nAplikasi tidak mengirim uang. Catat setelah Anda mentransfer.`)) return;
    setBusy(true);
    setErr(null);
    try {
      const p = await adminRecordPayout({ agentId: a.agent_id, paidOn, bank, account: acc, accountName, reference, note, proof });
      onDone(`Pencairan ${a.code} sebesar ${rupiah(p.amount)} untuk ${p.order_count} nomor tercatat.`);
    } catch (x) {
      setErr((x as Error).message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-3 mb-3 flex flex-col gap-2 rounded-xl border border-line bg-cream/40 p-3 text-[12px]">
      <p className="m-0 text-[13px] font-extrabold">
        Catat pencairan {a.code} · {rupiah(a.commission_unpaid)}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-1">
          Tanggal transfer
          <input type="date" value={paidOn} max={isoDate(0)} onChange={(e) => setPaidOn(e.target.value)} className={inputCls} required />
        </label>
        <input aria-label="Bank atau e-wallet" placeholder="Bank/e-wallet, mis. BSI, DANA" value={bank} maxLength={60} onChange={(e) => setBank(e.target.value)} className={`${inputCls} w-44`} />
        <input aria-label="Nomor rekening" placeholder="No. rekening/e-wallet" value={account} inputMode="numeric" onChange={(e) => setAccount(e.target.value)} className={`${inputCls} w-44 font-mono`} />
        <input aria-label="Nama pemilik rekening" placeholder="Atas nama" value={accountName} maxLength={100} onChange={(e) => setAccountName(e.target.value)} className={`${inputCls} w-44`} />
        <input aria-label="Nomor referensi" placeholder="No. referensi (opsional)" value={reference} maxLength={100} onChange={(e) => setReference(e.target.value)} className={`${inputCls} w-44 font-mono`} />
      </div>
      <input aria-label="Catatan" placeholder="Catatan (opsional)" value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} className={`${inputCls} w-full`} />
      <label className="flex flex-wrap items-center gap-2 text-[11px]">
        Bukti transfer (opsional, gambar/PDF maks. 5 MB)
        <input type="file" accept="image/*,application/pdf" onChange={(e) => setProof(e.target.files?.[0] ?? null)} />
      </label>
      {err && <p className="m-0 text-[11px] font-semibold text-[#9B1C14]">{err}</p>}
      <div className="flex flex-wrap gap-1.5">
        <button type="submit" disabled={busy} className={`${btn} border-0 bg-pine text-white`}>
          {busy ? <Loader2 aria-hidden size={14} className="animate-spin" /> : <Check aria-hidden size={14} />} Simpan pencairan
        </button>
        <button type="button" onClick={onCancel} disabled={busy} className={`${btn} border border-line bg-white`}>
          <X aria-hidden size={14} /> Batal
        </button>
      </div>
    </form>
  );
}

function AgentRow({ a, onChanged, onEdit }: { a: AgentCommission; onChanged: (msg: string) => void; onEdit: () => void }) {
  const [open, setOpen] = useState(false);
  const [history, setHistory] = useState(false);
  const [paying, setPaying] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(agentLink(a.code));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      window.prompt('Salin tautan agen:', agentLink(a.code));
    }
  };

  const recap =
    `Assalamu'alaikum ${a.name}, rekap komisi agen roaming Haramain Life (kode ${a.code}):\n` +
    `- Nomor terverifikasi: ${a.numbers_paid}\n` +
    `- Total komisi: ${rupiah(a.commission_total)}\n` +
    `- Sudah dibayar: ${rupiah(a.commission_paid)}\n` +
    (a.commission_unpaid < 0
      ? `- Potongan pencairan berikutnya (pesanan batal yang komisinya sudah dibayar): ${rupiah(-a.commission_unpaid)}\n`
      : `- Belum dibayar: ${rupiah(a.commission_unpaid)}\n`) +
    `Tautan pesan untuk pelanggan Anda: ${agentLink(a.code)}`;

  return (
    <div className="border-b border-line-soft last:border-b-0">
      <div className="flex flex-col gap-2 px-3 py-2.5 text-[12px]">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className={`m-0 font-mono text-[13px] font-extrabold ${a.active ? '' : 'text-muted line-through'}`}>{a.code}</p>
            <p className="m-0 font-bold">
              {a.name} {!a.active && <span className="font-semibold text-muted">· nonaktif</span>}
            </p>
            <p className="m-0 text-[11px] text-muted">
              komisi berjenjang{a.phone ? ` · 0${a.phone.slice(2)}` : ''}
              {a.note ? ` · ${a.note}` : ''}
            </p>
            <p className={`m-0 text-[11px] ${a.user_email ? 'text-pine' : 'text-[#8A5A00]'}`}>
              {a.user_email ? `Akun Dasbor Agen: ${a.user_email}` : 'Belum terhubung ke akun (Dasbor Agen belum bisa dibuka)'}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="m-0 text-[11px] text-muted">{a.commission_unpaid < 0 ? 'Potongan berikutnya' : 'Belum dibayar'}</p>
            <p className={`m-0 text-[15px] font-extrabold tabular-nums ${a.commission_unpaid > 0 ? 'text-[#8A5A00]' : a.commission_unpaid < 0 ? 'text-[#9B1C14]' : 'text-muted'}`}>
              {rupiah(Math.abs(a.commission_unpaid))}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-1.5 text-center">
          <span className="rounded-lg bg-sand px-1 py-1.5">
            <b className="block tabular-nums">{a.numbers_paid}</b>
            <span className="text-[10px] text-muted">nomor terverifikasi</span>
          </span>
          <span className="rounded-lg bg-sand px-1 py-1.5">
            <b className="block tabular-nums">{rupiah(a.commission_total)}</b>
            <span className="text-[10px] text-muted">total komisi</span>
          </span>
          <span className="rounded-lg bg-sand px-1 py-1.5">
            <b className="block tabular-nums">{rupiah(a.commission_paid)}</b>
            <span className="text-[10px] text-muted">sudah dibayar</span>
          </span>
        </div>
        {a.orders_all > a.numbers_paid && (
          <p className="m-0 text-[11px] text-muted">{a.orders_all - a.numbers_paid} pesanan lain belum diverifikasi (belum dihitung).</p>
        )}
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => setOpen((v) => !v)} className={`${btn} border border-line bg-white`}>
            {open ? <ChevronUp aria-hidden size={14} /> : <ChevronDown aria-hidden size={14} />} Rincian nomor
          </button>
          <button type="button" onClick={() => setHistory((v) => !v)} className={`${btn} border border-line bg-white`}>
            <History aria-hidden size={14} /> Histori pencairan
          </button>
          <button type="button" onClick={copyLink} className={`${btn} border border-line bg-white`}>
            {copied ? <Check aria-hidden size={14} /> : <Copy aria-hidden size={14} />} {copied ? 'Tersalin' : 'Salin tautan agen'}
          </button>
          {a.phone && (
            <a href={waLink(recap, a.phone)} target="_blank" rel="noopener noreferrer" className={`${btn} border border-line bg-white text-ink no-underline`}>
              <MessageCircle aria-hidden size={14} /> Rekap ke WA agen
            </a>
          )}
          <button type="button" onClick={onEdit} className={`${btn} border border-line bg-white`}>
            <Pencil aria-hidden size={14} /> Ubah
          </button>
          {a.commission_unpaid > 0 && !paying && (
            <button type="button" onClick={() => setPaying(true)} className={`${btn} border-0 bg-pine text-white`}>
              <Banknote aria-hidden size={14} /> Catat pencairan
            </button>
          )}
        </div>
      </div>
      {paying && (
        <PayoutForm
          a={a}
          onCancel={() => setPaying(false)}
          onDone={(msg) => {
            setPaying(false);
            onChanged(msg);
          }}
        />
      )}
      {open && <AgentOrders agentId={a.agent_id} />}
      {history && <AgentPayouts agentId={a.agent_id} />}
    </div>
  );
}

/** Satu pendaftaran agen yang menunggu: setujui (buat kode) atau tolak. */
function ApplicationRow({ p, onDone }: { p: AgentApplication; onDone: (msg: string) => void }) {
  const [code, setCode] = useState(normalizeAgentCode(p.wanted_code || p.name.split(' ')[0] || '').slice(0, 20));
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const bg = AGENT_BACKGROUNDS.find((b) => b.value === p.background)?.id ?? p.background;

  const review = async (approve: boolean) => {
    if (approve && !agentCodeOk(code)) return setErr('Kode agen 5–20 huruf/angka, tanpa spasi.');
    if (!approve && !window.confirm(`Tolak pendaftaran ${p.name}?${note.trim() ? `\n\nCatatan untuk pendaftar: ${note.trim()}` : ''}`)) return;
    setBusy(true);
    setErr(null);
    try {
      const c = await adminReviewApplication({ id: p.id, approve, code, commission: DEFAULT_AGENT_COMMISSION, note });
      onDone(approve ? `${p.name} disetujui sebagai agen ${c}. Dasbor Agen sudah terhubung ke akunnya.` : `Pendaftaran ${p.name} ditolak.`);
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const welcome =
    `Assalamu'alaikum ${p.name}, pendaftaran agen Haramain Life Anda sudah disetujui. ` +
    `Kode agen: ${code}. Tautan agen Anda: ${agentLink(code)}. Pantau transaksi & komisi di menu Profil → Dasbor Agen.`;

  return (
    <div className="flex flex-col gap-2 border-b border-line-soft px-3 py-2.5 text-[12px] last:border-b-0">
      <div>
        <p className="m-0 text-[13px] font-extrabold">{p.name}</p>
        <p className="m-0 text-[11px] text-muted">
          0{p.phone.slice(2)} · {p.city} · {bg} · daftar {when(p.created_at)}
        </p>
        <p className="m-0 text-[11px] text-muted">Akun: {p.user_email ?? '—'}</p>
        {p.plan && <p className="m-0 mt-1 rounded-lg bg-sand px-2 py-1.5 text-[11px]">Rencana promosi: {p.plan}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <input
          aria-label="Kode agen baru"
          value={code}
          maxLength={20}
          onChange={(e) => setCode(normalizeAgentCode(e.target.value))}
          className={`${inputCls} w-32 font-mono uppercase`}
        />
        <span className="text-[11px] text-muted">Komisi berjenjang: Rp 10.000 (paket s.d. Rp 100.000), Rp 20.000 (di atasnya)</span>
      </div>
      <input aria-label="Catatan" placeholder="Catatan (opsional; tampil ke pendaftar bila ditolak)" value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} className={`${inputCls} w-full`} />
      {err && <p className="m-0 text-[11px] font-semibold text-[#9B1C14]">{err}</p>}
      <div className="flex flex-wrap gap-1.5">
        <button type="button" disabled={busy} onClick={() => review(true)} className={`${btn} border-0 bg-pine text-white`}>
          {busy ? <Loader2 aria-hidden size={14} className="animate-spin" /> : <Check aria-hidden size={14} />} Setujui jadi agen
        </button>
        <button type="button" disabled={busy} onClick={() => review(false)} className={`${btn} border border-line bg-white`}>
          <X aria-hidden size={14} /> Tolak
        </button>
        <a href={waLink(welcome, p.phone)} target="_blank" rel="noopener noreferrer" className={`${btn} border border-line bg-white text-ink no-underline`}>
          <MessageCircle aria-hidden size={14} /> WA pendaftar
        </a>
      </div>
    </div>
  );
}

function ApplicationsPanel({ onChanged }: { onChanged: (msg: string) => void }) {
  const [rows, setRows] = useState<AgentApplication[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const load = useCallback(() => {
    setErr(null);
    adminFetchApplications('menunggu')
      .then(setRows)
      .catch((e: Error) => setErr(e.message));
  }, []);
  useEffect(load, [load]);
  const done = (m: string) => {
    load();
    onChanged(m);
  };
  return (
    <div className="border-b border-line">
      <p className="m-0 flex items-center gap-1.5 px-3 pt-2.5 text-[13px] font-extrabold">
        <UserPlus aria-hidden size={15} /> Pendaftaran agen {rows && rows.length > 0 && <span className="rounded-full bg-gold px-2 text-[11px]">{rows.length}</span>}
      </p>
      {err && (
        <p className="m-0 px-3 pt-1 text-[11px] font-semibold text-[#9B1C14]">
          {err}
          {/agent_applications|admin_agent_applications|does not exist|schema cache/i.test(err) && ' — jalankan supabase/migrations/0018_pendaftaran_agen.sql di SQL Editor Supabase.'}
        </p>
      )}
      {!rows && !err && <p className="m-0 px-3 py-2 text-[11px] text-muted">Memuat pendaftaran…</p>}
      {rows && rows.length === 0 && <p className="m-0 px-3 pt-1 pb-2.5 text-[11px] text-muted">Tidak ada pendaftaran yang menunggu. Calon agen mendaftar di /daftar-agen.</p>}
      {rows?.map((p) => (
        <ApplicationRow key={p.id} p={p} onDone={done} />
      ))}
    </div>
  );
}

export default function RoamingAgentAdmin() {
  const [rows, setRows] = useState<AgentCommission[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);

  const load = useCallback(() => {
    setErr(null);
    adminFetchCommissions()
      .then(setRows)
      .catch((e: Error) => setErr(e.message));
  }, []);
  useEffect(load, [load]);

  const done = (m: string) => {
    setMsg(m);
    setEditing(null);
    load();
  };

  const unpaid = (rows ?? []).reduce((s, r) => s + Math.max(0, r.commission_unpaid), 0);
  const editRow = rows?.find((r) => r.agent_id === editing);

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-2.5">
        <div>
          <p className="m-0 text-[13px] font-extrabold">Agen & komisi</p>
          <p className="m-0 text-[11px] text-muted">
            Komisi belum dibayar (semua agen): <b className="text-[#8A5A00]">{rupiah(unpaid)}</b>
          </p>
        </div>
        <button type="button" onClick={load} aria-label="Muat ulang agen" className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-line bg-white">
          <RefreshCw aria-hidden size={14} />
        </button>
      </div>
      <ApplicationsPanel onChanged={done} />
      {editRow ? <AgentForm key={editRow.agent_id} edit={editRow} onDone={done} onCancel={() => setEditing(null)} /> : <AgentForm onDone={done} />}
      {err && (
        <p className="m-0 px-3 pt-2 text-[11px] font-semibold text-[#9B1C14]">
          {err}
          {/roaming_agents|admin_roaming_commissions|admin_set_agent_user|does not exist|schema cache|structure of query/i.test(err) && ' — jalankan supabase/migrations/0016_agen_roaming.sql lalu 0017_dasbor_agen.sql di SQL Editor Supabase.'}
        </p>
      )}
      {msg && !err && <p className="m-0 px-3 pt-2 text-[11px] font-semibold text-pine">{msg}</p>}
      {!rows && !err && <p className="m-0 p-3 text-sm text-muted">Memuat agen…</p>}
      {rows && rows.length === 0 && <p className="m-0 p-3 text-sm text-muted">Belum ada agen. Tambahkan agen di atas.</p>}
      {rows?.map((a) => (
        <AgentRow key={a.agent_id} a={a} onChanged={done} onEdit={() => setEditing(a.agent_id)} />
      ))}
      <p className="m-0 px-3 py-2 text-[11px] leading-snug text-muted">
        Komisi hanya tercatat bila pembeli memesan lewat tautan agen; tanpa tautan, keuntungan penuh untuk aplikasi. Harga pembeli tetap. Komisi dihitung per nomor setelah
        Anda menekan <b>Verifikasi bayar</b>; pesanan batal tidak dihitung. Agen yang akunnya terhubung bisa memantau transaksi & komisinya di <b>/dasbor-agen</b>. Aplikasi hanya
        mencatat komisi: bayar agen di luar aplikasi, lalu tekan <b>Catat pencairan</b> dan isi rincian bank serta bukti transfer.
      </p>
    </Card>
  );
}
