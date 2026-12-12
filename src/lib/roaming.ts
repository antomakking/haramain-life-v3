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
}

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
}): Promise<RoamingOrder> {
  const { data, error } = await supabase.rpc('create_roaming_order', {
    p_package: input.packageId,
    p_name: input.name,
    p_phone: input.phone,
    p_active_date: input.activeDate,
    p_bank: input.bank,
  });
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
export async function adminFetchOrders(status: OrderStatus | 'semua' | 'perlu_tindakan'): Promise<RoamingOrder[]> {
  let q = supabase.from('roaming_orders').select('*').order('created_at', { ascending: false }).limit(200);
  if (status === 'perlu_tindakan') q = q.in('status', ['menunggu_verifikasi', 'diproses']);
  else if (status !== 'semua') q = q.eq('status', status);
  const { data, error } = await q;
  if (error) throw rpcError(error);
  return (data ?? []) as RoamingOrder[];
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

/** Tanggal lokal YYYY-MM-DD + n hari. */
export function isoDate(addDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + addDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function waLink(text: string, to = CS_WHATSAPP) {
  return `https://wa.me/${to}?text=${encodeURIComponent(text)}`;
}
