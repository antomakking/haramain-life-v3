/**
 * Pemesanan paket roaming di dalam aplikasi (Supabase: roaming_packages, roaming_orders,
 * bucket privat "roaming-bukti"). Lihat supabase/migrations/0008_roaming_pesanan.sql.
 */
import { supabase } from './supabase';

export type Operator = 'Telkomsel' | 'Indosat' | 'Tri' | 'XL' | 'by.U';
export type BankKey = 'bsi' | 'mandiri' | 'bni';
/** Cara bayar pesanan roaming: QRIS statis Haramain Celluler atau transfer bank. */
export type PayMethod = 'qris' | BankKey;
export type OrderStatus = 'menunggu_bayar' | 'menunggu_verifikasi' | 'diproses' | 'aktif' | 'dibatalkan';

export interface RoamingPackage {
  id: string;
  operator: Operator;
  quota: string;
  days: number;
  price: number;
  best_value: boolean;
  active: boolean;
  sort: number;
}

export interface RoamingOrder {
  id: string;
  code: string;
  user_id: string;
  package_id: string;
  operator: Operator;
  quota: string;
  days: number;
  price: number;
  unique_code: number;
  amount: number;
  customer_name: string;
  phone: string;
  active_date: string;
  bank: PayMethod;
  proof_path: string | null;
  status: OrderStatus;
  admin_note: string | null;
  created_at: string;
  paid_at: string | null;
  verified_at: string | null;
  activated_at: string | null;
  cancelled_at: string | null;
  /** Terakhir diubah (patokan batas bayar 24 jam, lihat 0022_roaming_siap_umum.sql). */
  updated_at?: string;
  /** Kode agen yang dipakai pembeli (null = tanpa agen). Lihat migrasi 0016_agen_roaming.sql. */
  agent_code?: string | null;
  /** Komisi agen untuk pesanan ini (Rp; 0 = tanpa agen). Dihitung setelah bayar diverifikasi. */
  commission?: number;
  commission_paid_at?: string | null;
  /** Komisi pesanan batal yang sudah dibayar lalu dipotong dari pembayaran berikutnya (0023). */
  commission_clawed_at?: string | null;
  /** Bukti bayar terakhir diunggah/diganti admin (0026_admin_ganti_bukti_roaming.sql). */
  proof_by_admin?: string | null;
  proof_by_admin_at?: string | null;
  /** Token gambar struk (0029_struk_roaming_wa.sql); struk hanya tersedia saat status aktif. */
  receipt_token?: string | null;
}

/** Alamat gambar struk pembelian (hanya untuk pesanan aktif), mis. /api/struk/abc….png. */
export function receiptUrl(o: RoamingOrder): string | null {
  return o.status === 'aktif' && o.receipt_token ? `/api/struk/${o.receipt_token}.png` : null;
}

/** Bukti bayar yang berlaku saat ini diunggah admin (bukan pembeli). */
export function proofFromAdmin(o: RoamingOrder): boolean {
  return !!o.proof_by_admin_at && (!o.paid_at || o.proof_by_admin_at >= o.paid_at);
}

/** Agen penjualan roaming (dikelola admin Roaming). */
export interface RoamingAgent {
  id: string;
  code: string;
  name: string;
  phone: string | null;
  commission: number;
  active: boolean;
  note: string | null;
}

/** Baris rekap komisi per agen (fungsi admin_roaming_commissions). */
export interface AgentCommission {
  agent_id: string;
  code: string;
  name: string;
  phone: string | null;
  commission: number;
  active: boolean;
  note: string | null;
  /** Email akun Haramain Life agen (untuk Dasbor Agen); null = belum dihubungkan. */
  user_email: string | null;
  orders_all: number;
  numbers_paid: number;
  commission_total: number;
  commission_paid: number;
  /** Belum dibayar; minus = potongan pada pencairan berikutnya (migrasi 0023). */
  commission_unpaid: number;
}

/** Komisi bawaan agen per nomor (kolom lama roaming_agents.commission; tidak lagi dipakai menghitung). */
export const DEFAULT_AGENT_COMMISSION = 20000;

/**
 * Komisi agen berjenjang menurut harga paket (migrasi 0024_komisi_berjenjang.sql):
 * harga sampai Rp 100.000 → Rp 10.000, di atas Rp 100.000 → Rp 20.000 per nomor.
 */
export const COMMISSION_TIER_LIMIT = 100_000;
export const COMMISSION_LOW = 10_000;
export const COMMISSION_HIGH = 20_000;
export const commissionFor = (price: number) => (price <= COMMISSION_TIER_LIMIT ? COMMISSION_LOW : COMMISSION_HIGH);
export const commissionRuleText = (lang: 'id' | 'en') =>
  lang === 'id'
    ? `${rupiah(COMMISSION_LOW)} per nomor untuk paket sampai ${rupiah(COMMISSION_TIER_LIMIT)}, dan ${rupiah(COMMISSION_HIGH)} per nomor untuk paket di atas ${rupiah(COMMISSION_TIER_LIMIT)}`
    : `${rupiah(COMMISSION_LOW)} per number for packages up to ${rupiah(COMMISSION_TIER_LIMIT)}, and ${rupiah(COMMISSION_HIGH)} per number above ${rupiah(COMMISSION_TIER_LIMIT)}`;

/** Kode agen: huruf besar & angka, 5–20 karakter. */
export const normalizeAgentCode = (v: string) => v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20);
export const agentCodeOk = (v: string) => /^[A-Z0-9]{5,20}$/.test(v);

/**
 * Kode agen yang diingat di perangkat. Dari tautan agen (/agen/KODE atau /roaming?agen=KODE)
 * kodenya dikunci: pembeli tidak perlu mengetik, dan pesanannya otomatis tercatat ke agen itu.
 * Berlaku 30 hari sejak tautan terakhir dibuka.
 */
const AGENT_KEY = 'hl-agen';
const AGENT_TTL = 30 * 24 * 60 * 60 * 1000;
export interface SavedAgent {
  code: string;
  fromLink: boolean;
}
export function rememberAgentCode(code: string, fromLink = false) {
  try {
    if (!code) return localStorage.removeItem(AGENT_KEY);
    // Kode dari tautan tidak ditimpa ketikan manual.
    const cur = savedAgent();
    if (!fromLink && cur.fromLink) return;
    localStorage.setItem(AGENT_KEY, JSON.stringify({ code, fromLink, at: Date.now() }));
  } catch {
    /* penyimpanan tidak tersedia */
  }
}
export function forgetAgentCode() {
  try {
    localStorage.removeItem(AGENT_KEY);
  } catch {
    /* penyimpanan tidak tersedia */
  }
}
export function savedAgent(): SavedAgent {
  try {
    const raw = localStorage.getItem(AGENT_KEY) ?? '';
    if (!raw.startsWith('{')) return { code: normalizeAgentCode(raw), fromLink: false };
    const v = JSON.parse(raw) as { code?: string; fromLink?: boolean; at?: number };
    if (!v.at || Date.now() - v.at > AGENT_TTL) return { code: '', fromLink: false };
    return { code: normalizeAgentCode(v.code ?? ''), fromLink: !!v.fromLink };
  } catch {
    return { code: '', fromLink: false };
  }
}

/** Tautan agen: siapa pun yang memesan lewat tautan ini otomatis tercatat ke agen tersebut. */
export const agentLink = (code: string) => `${typeof window !== 'undefined' ? window.location.origin : ''}/agen/${encodeURIComponent(code)}`;

/** Rekening resmi Haramain Connect (sama dengan portal pulsa.haramainlife.com). */
export const BANKS: Record<BankKey, { name: string; acc: string; owner: string }> = {
  bsi: { name: 'Bank Syariah Indonesia (BSI)', acc: '7283288573', owner: 'Amalia Paramitha' },
  mandiri: { name: 'Bank Mandiri', acc: '1520013627977', owner: 'Amalia Paramitha' },
  bni: { name: 'Bank BNI', acc: '0313492033', owner: 'Amalia Paramitha' },
};

/** QRIS statis (GoPay Merchant). Pembeli memindai lalu mengisi nominal sendiri. */
export const QRIS = {
  name: 'QRIS',
  merchant: 'HARAMAIN CELLULER',
  nmid: 'ID1026658011659',
  image: '/qris-haramain-celluler.jpg',
} as const;

/** Bank yang bisa dipilih pembeli roaming. Kosong = transfer bank disembunyikan (hanya QRIS).
 *  Untuk menyalakan lagi: ganti dengan (Object.keys(BANKS) as BankKey[]). */
export const ROAMING_BANKS: BankKey[] = [];

export const PAY_METHODS: PayMethod[] = ['qris', ...ROAMING_BANKS];

export const payMethodName = (m: PayMethod) => (m === 'qris' ? `QRIS · ${QRIS.merchant}` : BANKS[m].name);

export const OPERATORS: Operator[] = ['Telkomsel', 'Indosat', 'Tri', 'XL', 'by.U'];

/** Admin / CS Haramain Connect untuk bantuan. */
export const CS_WHATSAPP = '62811277271';

export const rupiah = (n: number) => `Rp ${new Intl.NumberFormat('id-ID').format(n)}`;

/** Pesanan tanpa bukti bayar dibatalkan otomatis setelah sekian jam (migrasi 0022). */
export const PAY_WINDOW_HOURS = 24;

/** Batas waktu kirim bukti bayar untuk pesanan yang menunggu pembayaran. */
export function payDeadline(o: Pick<RoamingOrder, 'created_at' | 'updated_at'>): Date {
  const base = new Date(o.updated_at ?? o.created_at).getTime();
  return new Date(base + PAY_WINDOW_HOURS * 60 * 60 * 1000);
}

export const OPEN_STATUSES: OrderStatus[] = ['menunggu_bayar', 'menunggu_verifikasi', 'diproses'];

export const STATUS_LABEL: Record<OrderStatus, { id: string; en: string; tone: string }> = {
  menunggu_bayar: { id: 'Menunggu pembayaran', en: 'Awaiting payment', tone: 'bg-[#FFF1D6] text-[#8A5A00]' },
  menunggu_verifikasi: { id: 'Bukti dikirim · dicek admin', en: 'Proof sent · being checked', tone: 'bg-[#E3EEFF] text-[#1D4F91]' },
  diproses: { id: 'Pembayaran diterima · paket disiapkan', en: 'Paid · preparing package', tone: 'bg-mint text-pine' },
  aktif: { id: 'Paket aktif', en: 'Package active', tone: 'bg-pine text-white' },
  dibatalkan: { id: 'Dibatalkan', en: 'Cancelled', tone: 'bg-line text-muted' },
};

function rpcError(e: { message?: string } | null): Error {
  return new Error(e?.message || 'Terjadi kesalahan. Coba lagi.');
}

export async function fetchPackages(includeInactive = false): Promise<RoamingPackage[]> {
  let q = supabase.from('roaming_packages').select('*').order('sort');
  if (!includeInactive) q = q.eq('active', true);
  const { data, error } = await q;
  if (error) throw rpcError(error);
  return (data ?? []) as RoamingPackage[];
}

export async function createOrder(input: {
  packageId: string;
  name: string;
  phone: string;
  activeDate: string;
  bank: PayMethod;
  agentCode?: string;
}): Promise<RoamingOrder> {
  const args: Record<string, string> = {
    p_package: input.packageId,
    p_name: input.name,
    p_phone: input.phone,
    p_active_date: input.activeDate,
    p_bank: input.bank,
  };
  // Hanya dikirim bila diisi, agar tetap jalan di database yang belum menjalankan 0016.
  if (input.agentCode) args.p_agent = input.agentCode;
  const { data, error } = await supabase.rpc('create_roaming_order', args);
  if (error) throw rpcError(error);
  return data as RoamingOrder;
}

export async function fetchMyOrders(): Promise<RoamingOrder[]> {
  const { data, error } = await supabase.from('roaming_orders').select('*').order('created_at', { ascending: false }).limit(50);
  if (error) throw rpcError(error);
  return (data ?? []) as RoamingOrder[];
}

export async function fetchOrder(id: string): Promise<RoamingOrder | null> {
  const { data, error } = await supabase.from('roaming_orders').select('*').eq('id', id).maybeSingle();
  if (error) throw rpcError(error);
  return (data as RoamingOrder) ?? null;
}

export async function uploadProof(order: RoamingOrder, file: File): Promise<RoamingOrder> {
  if (file.size > 5 * 1024 * 1024) throw new Error('Ukuran berkas maksimal 5 MB.');
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'jpg';
  const path = `${order.user_id}/${order.code}-${Date.now()}.${ext}`;
  const up = await supabase.storage.from('roaming-bukti').upload(path, file, { contentType: file.type || undefined, upsert: false });
  if (up.error) throw /row-level security|violates|unauthorized|403/i.test(up.error.message ?? '')
    ? new Error('Batas unggah bukti hari ini tercapai (10 berkas). Coba lagi besok, atau hubungi admin.')
    : rpcError(up.error);
  const { data, error } = await supabase.rpc('submit_roaming_proof', { p_order: order.id, p_path: path });
  if (error) throw rpcError(error);
  return data as RoamingOrder;
}

/** Admin mengunggah atau mengganti bukti bayar pembeli (disimpan di folder pembeli). */
export async function adminReplaceProof(order: RoamingOrder, file: File): Promise<RoamingOrder> {
  if (file.size > 5 * 1024 * 1024) throw new Error('Ukuran berkas maksimal 5 MB.');
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'jpg';
  const path = `${order.user_id}/${order.code}-admin-${Date.now()}.${ext}`;
  const up = await supabase.storage.from('roaming-bukti').upload(path, file, { contentType: file.type || undefined, upsert: false });
  if (up.error) throw rpcError(up.error);
  const { data, error } = await supabase.rpc('admin_set_roaming_proof', { p_order: order.id, p_path: path });
  if (error) throw rpcError(error);
  return data as RoamingOrder;
}

/**
 * Admin menghapus pesanan (mis. uji coba) setelah mengetik ulang kode pesanan
 * (0031_admin_hapus_pesanan_roaming.sql). Berkas bukti bayarnya ikut dihapus dari Storage.
 */
export async function adminDeleteOrder(order: RoamingOrder, confirmCode: string): Promise<void> {
  const { data, error } = await supabase.rpc('admin_delete_roaming_order', { p_order: order.id, p_confirm_code: confirmCode.trim() });
  if (error) {
    if (/admin_delete_roaming_order|schema cache|does not exist/i.test(error.message ?? ''))
      throw new Error('Fitur hapus belum aktif: jalankan supabase/migrations/0031_admin_hapus_pesanan_roaming.sql di SQL Editor Supabase.');
    throw rpcError(error);
  }
  const files = ((data as string[] | null) ?? []).filter(Boolean);
  // Pesanan sudah terhapus; gagal menghapus berkas tidak membatalkannya.
  if (files.length) await supabase.storage.from('roaming-bukti').remove(files).catch(() => undefined);
}

export async function cancelOrder(id: string): Promise<RoamingOrder> {
  const { data, error } = await supabase.rpc('cancel_roaming_order', { p_order: id });
  if (error) throw rpcError(error);
  return data as RoamingOrder;
}

export async function proofUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage.from('roaming-bukti').createSignedUrl(path, 60 * 10);
  if (error) throw rpcError(error);
  return data.signedUrl;
}

/* ---------- Admin ---------- */
export interface OrderQuery {
  status: OrderStatus | 'semua' | 'perlu_tindakan';
  /** Nama, nomor HP (0…/62…/potongan angka), kode pesanan, atau kode agen. */
  search?: string;
  operator?: Operator | null;
  /** Kolom yang dipakai rentang tanggal: tanggal dipesan atau tanggal paket diaktifkan. */
  dateBy?: 'dipesan' | 'aktif';
  /** YYYY-MM-DD, termasuk hari itu sendiri. */
  from?: string | null;
  to?: string | null;
  limit?: number;
}

/** Zona waktu tampilan "Dipesan" di dasbor (Asia/Makassar, WITA). */
const ADMIN_TZ = '+08:00';

/** Syarat `or` PostgREST untuk kotak pencarian; null bila tidak ada yang dicari. */
export function orderSearchFilter(input: string): string | null {
  const text = input.trim().replace(/\s+/g, ' ');
  if (!text) return null;
  // Karakter khusus pola/kutipan diganti "_" (cocok dengan satu karakter apa pun).
  const like = `"%${text.replace(/[%*\\"]/g, '_')}%"`;
  const parts = [`customer_name.ilike.${like}`, `code.ilike.${like}`, `agent_code.ilike.${like}`];
  // Nomor tersimpan sebagai 628…; terima 08…, +62 8…, dan nomor berspasi/bertanda hubung.
  if (/^[\d\s+().-]+$/.test(text)) {
    const digits = text.replace(/\D/g, '').replace(/^0+/, '');
    if (digits) parts.push(`phone.like."%${digits}%"`);
  }
  return parts.join(',');
}

/** Daftar pesanan sesuai filter (disaring di database), beserta jumlah seluruh yang cocok. */
export async function adminFetchOrders(f: OrderQuery): Promise<{ orders: RoamingOrder[]; total: number }> {
  let q = supabase.from('roaming_orders').select('*', { count: 'exact' });
  if (f.status === 'perlu_tindakan') q = q.in('status', ['menunggu_verifikasi', 'diproses']);
  else if (f.status !== 'semua') q = q.eq('status', f.status);
  if (f.operator) q = q.eq('operator', f.operator);
  const search = orderSearchFilter(f.search ?? '');
  if (search) q = q.or(search);
  const byActive = f.dateBy === 'aktif';
  if (byActive) {
    if (f.from) q = q.gte('active_date', f.from);
    if (f.to) q = q.lte('active_date', f.to);
  } else {
    if (f.from) q = q.gte('created_at', `${f.from}T00:00:00${ADMIN_TZ}`);
    if (f.to) q = q.lte('created_at', `${f.to}T23:59:59.999${ADMIN_TZ}`);
  }
  // Rentang tanggal aktif: yang paling dekat jadwalnya di atas. Selain itu: pesanan terbaru.
  if (byActive && (f.from || f.to)) q = q.order('active_date', { ascending: true });
  const { data, error, count } = await q.order('created_at', { ascending: false }).limit(f.limit ?? 50);
  if (error) throw rpcError(error);
  const orders = (data ?? []) as RoamingOrder[];
  return { orders, total: count ?? orders.length };
}

export async function adminCountPending(): Promise<number> {
  const { count, error } = await supabase
    .from('roaming_orders')
    .select('id', { count: 'exact', head: true })
    .in('status', ['menunggu_verifikasi', 'diproses']);
  if (error) return 0;
  return count ?? 0;
}

export async function adminSetStatus(id: string, status: OrderStatus, note?: string): Promise<RoamingOrder> {
  const { data, error } = await supabase.rpc('admin_set_roaming_status', { p_order: id, p_status: status, p_note: note ?? null });
  if (error) throw rpcError(error);
  return data as RoamingOrder;
}

export async function adminUpdatePackage(
  id: string,
  patch: Partial<Pick<RoamingPackage, 'quota' | 'days' | 'price' | 'active' | 'best_value'>>,
): Promise<void> {
  const { error } = await supabase.from('roaming_packages').update(patch).eq('id', id);
  if (error) throw rpcError(error);
}

const OPERATOR_PREFIX: Record<Operator, string> = { Telkomsel: 'tsel', Indosat: 'isat', Tri: 'tri', XL: 'xl', 'by.U': 'byu' };
const OPERATOR_SORT: Record<Operator, number> = { Telkomsel: 100, Indosat: 200, Tri: 300, XL: 400, 'by.U': 500 };

/** Tambah paket baru (admin). Urutan: di akhir daftar operator yang sama. */
export async function adminCreatePackage(
  input: Pick<RoamingPackage, 'operator' | 'quota' | 'days' | 'price' | 'best_value' | 'active'>,
  existing: RoamingPackage[],
): Promise<RoamingPackage> {
  const base = OPERATOR_SORT[input.operator];
  const sameOp = existing.filter((p) => p.operator === input.operator).map((p) => p.sort);
  const sort = (sameOp.length ? Math.max(...sameOp) : base) + 1;
  const id = `${OPERATOR_PREFIX[input.operator]}-${Date.now().toString(36)}`;
  const { data, error } = await supabase
    .from('roaming_packages')
    .insert({ ...input, quota: input.quota.trim(), id, sort })
    .select('*')
    .single();
  if (error) throw rpcError(error);
  return data as RoamingPackage;
}

/** Cek kode agen (aktif). Mengembalikan nama agen, atau null bila tidak dikenal. */
export async function checkAgentCode(code: string): Promise<string | null> {
  const { data, error } = await supabase.rpc('check_roaming_agent', { p_code: code });
  if (error) throw rpcError(error);
  const row = (data as { code: string; name: string }[] | null)?.[0];
  return row ? row.name : null;
}

/* ---------- Admin: agen & komisi ---------- */
export async function adminFetchCommissions(): Promise<AgentCommission[]> {
  const { data, error } = await supabase.rpc('admin_roaming_commissions');
  if (error) throw rpcError(error);
  return ((data ?? []) as AgentCommission[]).map((r) => ({
    ...r,
    orders_all: Number(r.orders_all),
    numbers_paid: Number(r.numbers_paid),
    commission_total: Number(r.commission_total),
    commission_paid: Number(r.commission_paid),
    commission_unpaid: Number(r.commission_unpaid),
  }));
}

export async function adminSaveAgent(
  input: Pick<RoamingAgent, 'code' | 'name' | 'phone' | 'commission' | 'active' | 'note'> & { id?: string },
): Promise<string> {
  const row = {
    code: normalizeAgentCode(input.code),
    name: input.name.trim(),
    phone: input.phone || null,
    commission: input.commission,
    active: input.active,
    note: input.note?.trim() || null,
  };
  const { data, error } = input.id
    ? await supabase.from('roaming_agents').update(row).eq('id', input.id).select('id').single()
    : await supabase.from('roaming_agents').insert(row).select('id').single();
  if (error) throw /duplicate|unique/i.test(error.message ?? '') ? new Error(`Kode ${row.code} sudah dipakai agen lain.`) : rpcError(error);
  return (data as { id: string }).id;
}

/** Hubungkan agen dengan akun Haramain Life lewat email (kosong = lepaskan). */
export async function adminSetAgentUser(agentId: string, email: string): Promise<void> {
  const { error } = await supabase.rpc('admin_set_agent_user', { p_agent: agentId, p_email: email.trim() });
  if (error) throw rpcError(error);
}

/* ---------- Dasbor Agen (migrasi 0017_dasbor_agen.sql) ---------- */
export interface MyAgent {
  code: string;
  name: string;
  commission: number;
  active: boolean;
  orders_all: number;
  orders_waiting: number;
  numbers_paid: number;
  commission_total: number;
  commission_paid: number;
  commission_unpaid: number;
}

export interface AgentOrder {
  id: string;
  code: string;
  operator: Operator;
  quota: string;
  days: number;
  price: number;
  status: OrderStatus;
  /** Nama depan pembeli saja. */
  buyer: string;
  /** 4 digit akhir nomor HP. */
  phone_tail: string;
  created_at: string;
  verified_at: string | null;
  commission: number;
  /** true = pembayaran terverifikasi, komisi dihitung. */
  counted: boolean;
  commission_paid_at: string | null;
}

/** Data agen milik akun yang sedang masuk (null = akun ini bukan agen). */
export async function fetchMyAgent(): Promise<MyAgent | null> {
  const { data, error } = await supabase.rpc('my_roaming_agent');
  if (error) throw rpcError(error);
  const r = (data as MyAgent[] | null)?.[0];
  if (!r) return null;
  return {
    ...r,
    orders_all: Number(r.orders_all),
    orders_waiting: Number(r.orders_waiting),
    numbers_paid: Number(r.numbers_paid),
    commission_total: Number(r.commission_total),
    commission_paid: Number(r.commission_paid),
    commission_unpaid: Number(r.commission_unpaid),
  };
}

export async function fetchMyAgentOrders(): Promise<AgentOrder[]> {
  const { data, error } = await supabase.rpc('my_agent_orders', { p_limit: 200 });
  if (error) throw rpcError(error);
  return (data ?? []) as AgentOrder[];
}

/** Tandai komisi agen yang belum dibayar sebagai sudah dibayar (hanya pencatatan). */
export async function adminMarkCommissionPaid(agentId: string): Promise<number> {
  const { data, error } = await supabase.rpc('admin_mark_commission_paid', { p_agent: agentId });
  if (error) throw rpcError(error);
  return Number(data ?? 0);
}

/** Pesanan terverifikasi milik satu agen (untuk rincian rekap). */
export async function adminFetchAgentOrders(agentId: string): Promise<RoamingOrder[]> {
  const { data, error } = await supabase
    .from('roaming_orders')
    .select('*')
    .eq('agent_id', agentId)
    .in('status', ['diproses', 'aktif'])
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) throw rpcError(error);
  return (data ?? []) as RoamingOrder[];
}

/** Nomor HP ke format 628… (null bila kosong/tidak valid). */
export function toIntlPhone(v: string): string | null {
  let d = v.replace(/\D/g, '');
  if (d.startsWith('0')) d = `62${d.slice(1)}`;
  return /^628[1-9]\d{7,11}$/.test(d) ? d : null;
}

/** Tanggal lokal YYYY-MM-DD + n hari. */
export function isoDate(addDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + addDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function waLink(text: string, to = CS_WHATSAPP) {
  return `https://wa.me/${to}?text=${encodeURIComponent(text)}`;
}

/* ---------- Pendaftaran agen (migrasi 0018_pendaftaran_agen.sql) ---------- */

export type AgentBackground = 'jamaah' | 'pembimbing' | 'travel' | 'konter' | 'lainnya';
export type ApplicationStatus = 'menunggu' | 'disetujui' | 'ditolak';

export const AGENT_BACKGROUNDS: { value: AgentBackground; id: string; en: string }[] = [
  { value: 'jamaah', id: 'Jamaah / alumni', en: 'Pilgrim / alumni' },
  { value: 'pembimbing', id: 'Pembimbing / ustadz', en: 'Guide / teacher' },
  { value: 'travel', id: 'Travel / biro', en: 'Travel agency' },
  { value: 'konter', id: 'Toko / konter HP', en: 'Phone shop' },
  { value: 'lainnya', id: 'Lainnya', en: 'Other' },
];

export interface AgentApplication {
  id: string;
  user_id: string;
  user_email?: string | null;
  name: string;
  phone: string;
  city: string;
  background: AgentBackground;
  plan: string | null;
  wanted_code: string | null;
  status: ApplicationStatus;
  admin_note: string | null;
  agent_id: string | null;
  reviewed_at: string | null;
  created_at: string;
}

/** Pendaftaran terbaru milik akun yang sedang masuk (null = belum pernah mendaftar). */
export async function fetchMyApplication(): Promise<AgentApplication | null> {
  const { data, error } = await supabase.from('agent_applications').select('*').order('created_at', { ascending: false }).limit(1);
  if (error) throw rpcError(error);
  return ((data ?? []) as AgentApplication[])[0] ?? null;
}

export async function submitAgentApplication(input: {
  name: string;
  phone: string;
  city: string;
  background: AgentBackground;
  plan?: string;
  wantedCode?: string;
}): Promise<void> {
  const { error } = await supabase.rpc('submit_agent_application', {
    p_name: input.name.trim(),
    p_phone: input.phone,
    p_city: input.city.trim(),
    p_background: input.background,
    p_plan: input.plan?.trim() || null,
    p_wanted_code: input.wantedCode ? normalizeAgentCode(input.wantedCode) : null,
  });
  if (error) throw rpcError(error);
}

export async function adminFetchApplications(status: ApplicationStatus | 'semua' = 'menunggu'): Promise<AgentApplication[]> {
  const { data, error } = await supabase.rpc('admin_agent_applications', { p_status: status });
  if (error) throw rpcError(error);
  return (data ?? []) as AgentApplication[];
}

/** Setujui (buat kode agen & hubungkan akun) atau tolak pendaftaran. */
export async function adminReviewApplication(input: { id: string; approve: boolean; code?: string; commission?: number; note?: string }): Promise<string | null> {
  const { data, error } = await supabase.rpc('admin_review_agent_application', {
    p_id: input.id,
    p_approve: input.approve,
    p_code: input.code ? normalizeAgentCode(input.code) : null,
    p_commission: input.commission ?? DEFAULT_AGENT_COMMISSION,
    p_note: input.note?.trim() || null,
  });
  if (error) throw rpcError(error);
  return (data as string | null) ?? null;
}

/* ---------- Pencairan komisi & rekening agen (migrasi 0025_histori_pencairan.sql) ---------- */

export interface PayoutAccount {
  bank: string | null;
  account: string | null;
  name: string | null;
}

export interface CommissionPayout {
  id: string;
  amount: number;
  order_count: number;
  /** Tanggal transfer (YYYY-MM-DD). */
  paid_on: string;
  bank: string | null;
  account: string | null;
  account_name: string | null;
  reference: string | null;
  proof_path: string | null;
  note: string | null;
  /** true = dicatat sebelum histori rinci ada; rincian bank kosong. */
  legacy: boolean;
  created_by_email?: string | null;
  created_at: string;
}

const PAYOUT_BUCKET = 'komisi-bukti';

/** Rekening pencairan milik agen yang sedang masuk. */
export async function fetchMyPayoutAccount(): Promise<PayoutAccount | null> {
  const { data, error } = await supabase.rpc('my_payout_account');
  if (error) throw rpcError(error);
  return ((data ?? []) as PayoutAccount[])[0] ?? null;
}

export async function saveMyPayoutAccount(input: { bank: string; account: string; name: string }): Promise<void> {
  const { error } = await supabase.rpc('set_my_payout_account', { p_bank: input.bank.trim(), p_account: input.account, p_name: input.name.trim() });
  if (error) throw rpcError(error);
}

export async function fetchMyPayouts(): Promise<CommissionPayout[]> {
  const { data, error } = await supabase.rpc('my_commission_payouts');
  if (error) throw rpcError(error);
  return (data ?? []) as CommissionPayout[];
}

export async function adminFetchPayouts(agentId: string): Promise<CommissionPayout[]> {
  const { data, error } = await supabase.rpc('admin_commission_payouts', { p_agent: agentId });
  if (error) throw rpcError(error);
  return (data ?? []) as CommissionPayout[];
}

export async function adminFetchAgentPayoutAccount(agentId: string): Promise<PayoutAccount | null> {
  const { data, error } = await supabase.rpc('admin_agent_payout_account', { p_agent: agentId });
  if (error) throw rpcError(error);
  return ((data ?? []) as PayoutAccount[])[0] ?? null;
}

/** Catat pencairan komisi agen (jumlah dihitung database dari komisi yang belum dibayar). */
export async function adminRecordPayout(input: {
  agentId: string;
  paidOn: string;
  bank: string;
  account: string;
  accountName: string;
  reference?: string;
  note?: string;
  proof?: File | null;
}): Promise<CommissionPayout> {
  let proofPath: string | null = null;
  if (input.proof) {
    if (input.proof.size > 5 * 1024 * 1024) throw new Error('Ukuran bukti transfer maksimal 5 MB.');
    const ext = (input.proof.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'jpg';
    proofPath = `${input.agentId}/${input.paidOn}-${Date.now()}.${ext}`;
    const up = await supabase.storage.from(PAYOUT_BUCKET).upload(proofPath, input.proof, { contentType: input.proof.type || undefined, upsert: false });
    if (up.error) throw rpcError(up.error);
  }
  const { data, error } = await supabase.rpc('admin_record_commission_payout', {
    p_agent: input.agentId,
    p_paid_on: input.paidOn,
    p_bank: input.bank.trim(),
    p_account: input.account,
    p_account_name: input.accountName.trim(),
    p_reference: input.reference?.trim() || null,
    p_note: input.note?.trim() || null,
    p_proof_path: proofPath,
  });
  if (error) throw rpcError(error);
  return data as CommissionPayout;
}

export async function payoutProofUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage.from(PAYOUT_BUCKET).createSignedUrl(path, 60 * 10);
  if (error) throw rpcError(error);
  return data.signedUrl;
}

/* ---------- Kabar WhatsApp otomatis (migrasi 0027_kabar_wa_otomatis.sql) ---------- */

export interface WaSettings {
  enabled: boolean;
  admin_phone: string | null;
  base_url: string;
  /** Jenis kabar yang dikirim ke pembeli (0028). Bawaan: hanya 'aktif'. */
  buyer_kinds?: string[];
}

/** Jenis kabar ke pembeli yang bisa dipilih admin, urut sesuai alur pesanan. */
export const WA_BUYER_KINDS = ['dibuat', 'bukti_diterima', 'bukti_ditolak', 'bayar_diterima', 'aktif', 'dibatalkan'] as const;

export interface WaOutboxItem {
  id: number;
  code: string | null;
  kind: string;
  target: string;
  status: 'menunggu' | 'mengirim' | 'terkirim' | 'gagal' | 'kedaluwarsa';
  attempts: number;
  last_error: string | null;
  created_at: string;
  sent_at: string | null;
}

export const WA_KIND_LABEL: Record<string, string> = {
  dibuat: 'Pesanan dibuat',
  bukti_diterima: 'Bukti diterima',
  bukti_ditolak: 'Bukti ditolak',
  bayar_diterima: 'Bayar diterima',
  aktif: 'Paket aktif',
  dibatalkan: 'Dibatalkan',
  admin_bukti_masuk: 'Ke admin: bukti masuk',
};

export async function adminFetchWaSettings(): Promise<WaSettings> {
  const { data, error } = await supabase.rpc('admin_wa_settings');
  if (error) throw rpcError(error);
  return (data as WaSettings[])[0];
}

export async function adminSaveWaSettings(enabled: boolean, adminPhone: string, buyerKinds?: string[]): Promise<WaSettings> {
  const { data, error } = await supabase.rpc('admin_set_wa_settings', {
    p_enabled: enabled,
    p_admin_phone: adminPhone || null,
    p_buyer_kinds: buyerKinds ?? null,
  });
  if (error) throw rpcError(error);
  return (data as WaSettings[])[0];
}

export async function adminFetchWaOutbox(limit = 20): Promise<WaOutboxItem[]> {
  const { data, error } = await supabase.rpc('admin_wa_outbox', { p_limit: limit });
  if (error) throw rpcError(error);
  return (data as WaOutboxItem[]) ?? [];
}
