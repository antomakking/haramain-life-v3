/**
 * Store Haramain Life: e-book & oleh-oleh (Supabase: store_products, store_orders,
 * bucket "produk" publik, "ebook" & "store-bukti" privat).
 * Lihat supabase/migrations/0009_store_pesanan.sql.
 */
import { supabase } from './supabase';
import type { BankKey } from './roaming';

export type Category = 'ebook' | 'gift';
export type StoreStatus =
  | 'menunggu_ongkir'
  | 'menunggu_bayar'
  | 'menunggu_verifikasi'
  | 'diproses'
  | 'dikirim'
  | 'selesai'
  | 'dibatalkan';

export interface StoreProduct {
  id: string;
  category: Category;
  name_id: string;
  name_en: string;
  meta_id: string;
  meta_en: string;
  desc_id: string;
  desc_en: string;
  price: number;
  stock: number | null;
  image_path: string | null;
  file_path: string | null;
  tone: 'dark' | 'gold' | 'mint';
  active: boolean;
  sort: number;
}

export interface OrderItem {
  product_id: string;
  category: Category;
  name: string;
  name_en?: string;
  price: number;
  qty: number;
}

export interface StoreOrder {
  id: string;
  code: string;
  user_id: string;
  items: OrderItem[];
  subtotal: number;
  has_physical: boolean;
  shipping_cost: number | null;
  unique_code: number;
  amount: number | null;
  customer_name: string;
  phone: string;
  address: string | null;
  city: string | null;
  province: string | null;
  postal_code: string | null;
  note: string | null;
  bank: BankKey;
  proof_path: string | null;
  status: StoreStatus;
  courier: string | null;
  tracking_no: string | null;
  admin_note: string | null;
  created_at: string;
  shipping_set_at: string | null;
  paid_at: string | null;
  verified_at: string | null;
  shipped_at: string | null;
  completed_at: string | null;
  cancelled_at: string | null;
}

export const STORE_STATUS: Record<StoreStatus, { id: string; en: string; tone: string }> = {
  menunggu_ongkir: { id: 'Menunggu ongkir dari admin', en: 'Awaiting shipping cost', tone: 'bg-[#F3E3F7] text-[#7B2A8C]' },
  menunggu_bayar: { id: 'Menunggu pembayaran', en: 'Awaiting payment', tone: 'bg-[#FFF1D6] text-[#8A5A00]' },
  menunggu_verifikasi: { id: 'Bukti dikirim · dicek admin', en: 'Proof sent · being checked', tone: 'bg-[#E3EEFF] text-[#1D4F91]' },
  diproses: { id: 'Dibayar · sedang dikemas', en: 'Paid · being packed', tone: 'bg-mint text-pine' },
  dikirim: { id: 'Dalam pengiriman', en: 'Shipped', tone: 'bg-[#DDF4F0] text-[#0E6B5C]' },
  selesai: { id: 'Selesai', en: 'Completed', tone: 'bg-pine text-white' },
  dibatalkan: { id: 'Dibatalkan', en: 'Cancelled', tone: 'bg-line text-muted' },
};

export const ADMIN_ACTION_STATUSES: StoreStatus[] = ['menunggu_ongkir', 'menunggu_verifikasi', 'diproses', 'dikirim'];

function err(e: { message?: string } | null): Error {
  return new Error(e?.message || 'Terjadi kesalahan. Coba lagi.');
}

export const productName = (p: Pick<StoreProduct, 'name_id' | 'name_en'>, lang: 'id' | 'en') =>
  lang === 'en' && p.name_en ? p.name_en : p.name_id;
export const productMeta = (p: Pick<StoreProduct, 'meta_id' | 'meta_en'>, lang: 'id' | 'en') =>
  lang === 'en' && p.meta_en ? p.meta_en : p.meta_id;
export const itemName = (it: OrderItem, lang: 'id' | 'en') => (lang === 'en' && it.name_en ? it.name_en : it.name);

export function imageUrl(path: string | null): string | null {
  if (!path) return null;
  return supabase.storage.from('produk').getPublicUrl(path).data.publicUrl;
}

export async function fetchProducts(includeInactive = false): Promise<StoreProduct[]> {
  let q = supabase.from('store_products').select('*').order('sort').order('created_at');
  if (!includeInactive) q = q.eq('active', true);
  const { data, error } = await q;
  if (error) throw err(error);
  return (data ?? []) as StoreProduct[];
}

export async function createStoreOrder(input: {
  items: { id: string; qty: number }[];
  name: string;
  phone: string;
  address?: string;
  city?: string;
  province?: string;
  postal?: string;
  note?: string;
  bank: BankKey;
}): Promise<StoreOrder> {
  const { data, error } = await supabase.rpc('create_store_order', {
    p_items: input.items,
    p_name: input.name,
    p_phone: input.phone,
    p_address: input.address ?? null,
    p_city: input.city ?? null,
    p_province: input.province ?? null,
    p_postal: input.postal ?? null,
    p_note: input.note ?? null,
    p_bank: input.bank,
  });
  if (error) throw err(error);
  return data as StoreOrder;
}

export async function fetchMyStoreOrders(): Promise<StoreOrder[]> {
  const { data, error } = await supabase.from('store_orders').select('*').order('created_at', { ascending: false }).limit(50);
  if (error) throw err(error);
  return (data ?? []) as StoreOrder[];
}

export async function fetchStoreOrder(id: string): Promise<StoreOrder | null> {
  const { data, error } = await supabase.from('store_orders').select('*').eq('id', id).maybeSingle();
  if (error) throw err(error);
  return (data as StoreOrder) ?? null;
}

export async function uploadStoreProof(order: StoreOrder, file: File): Promise<StoreOrder> {
  if (file.size > 5 * 1024 * 1024) throw new Error('Ukuran berkas maksimal 5 MB.');
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'jpg';
  const path = `${order.user_id}/${order.code}-${Date.now()}.${ext}`;
  const up = await supabase.storage.from('store-bukti').upload(path, file, { contentType: file.type || undefined, upsert: false });
  if (up.error) throw /row-level security|violates|unauthorized|403/i.test(up.error.message ?? '')
    ? new Error('Batas unggah bukti hari ini tercapai (10 berkas). Coba lagi besok, atau hubungi admin.')
    : err(up.error);
  const { data, error } = await supabase.rpc('submit_store_proof', { p_order: order.id, p_path: path });
  if (error) throw err(error);
  return data as StoreOrder;
}

export async function cancelStoreOrder(id: string): Promise<StoreOrder> {
  const { data, error } = await supabase.rpc('cancel_store_order', { p_order: id });
  if (error) throw err(error);
  return data as StoreOrder;
}

export async function confirmReceived(id: string): Promise<StoreOrder> {
  const { data, error } = await supabase.rpc('confirm_store_received', { p_order: id });
  if (error) throw err(error);
  return data as StoreOrder;
}

export async function storeProofUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage.from('store-bukti').createSignedUrl(path, 60 * 10);
  if (error) throw err(error);
  return data.signedUrl;
}

/** Tautan unduh e-book (berlaku 10 menit). Hanya berhasil bila pembayaran sudah diverifikasi. */
export async function ebookDownloadUrls(productIds: string[]): Promise<Record<string, string>> {
  if (productIds.length === 0) return {};
  const { data: prods } = await supabase.from('store_products').select('id, file_path, name_id').in('id', productIds);
  const out: Record<string, string> = {};
  for (const p of (prods ?? []) as { id: string; file_path: string | null; name_id: string }[]) {
    if (!p.file_path) continue;
    const { data } = await supabase.storage
      .from('ebook')
      .createSignedUrl(p.file_path, 60 * 10, { download: `${p.name_id.replace(/[^\w\s-]/g, '').trim() || 'ebook'}.pdf` });
    if (data?.signedUrl) out[p.id] = data.signedUrl;
  }
  return out;
}

/* ---------- Admin ---------- */
export type AdminFilter = 'perlu_tindakan' | 'menunggu_bayar' | 'dikirim' | 'selesai' | 'dibatalkan' | 'semua';

export async function adminFetchStoreOrders(filter: AdminFilter): Promise<StoreOrder[]> {
  let q = supabase.from('store_orders').select('*').order('created_at', { ascending: false }).limit(200);
  if (filter === 'perlu_tindakan') q = q.in('status', ['menunggu_ongkir', 'menunggu_verifikasi', 'diproses']);
  else if (filter !== 'semua') q = q.eq('status', filter);
  const { data, error } = await q;
  if (error) throw err(error);
  return (data ?? []) as StoreOrder[];
}

export async function adminCountStorePending(): Promise<number> {
  const { count, error } = await supabase
    .from('store_orders')
    .select('id', { count: 'exact', head: true })
    .in('status', ['menunggu_ongkir', 'menunggu_verifikasi', 'diproses']);
  if (error) return 0;
  return count ?? 0;
}

export async function adminSetShipping(id: string, cost: number, note?: string): Promise<StoreOrder> {
  const { data, error } = await supabase.rpc('admin_set_store_shipping', { p_order: id, p_cost: cost, p_note: note ?? null });
  if (error) throw err(error);
  return data as StoreOrder;
}

export async function adminSetStoreStatus(
  id: string,
  status: Exclude<StoreStatus, 'menunggu_ongkir' | 'menunggu_verifikasi'>,
  opts: { note?: string; courier?: string; tracking?: string } = {},
): Promise<StoreOrder> {
  const { data, error } = await supabase.rpc('admin_set_store_status', {
    p_order: id,
    p_status: status,
    p_note: opts.note ?? null,
    p_courier: opts.courier ?? null,
    p_tracking: opts.tracking ?? null,
  });
  if (error) throw err(error);
  return data as StoreOrder;
}

export async function adminSaveProduct(p: Partial<StoreProduct> & { id: string }, isNew: boolean): Promise<StoreProduct> {
  const q = isNew ? supabase.from('store_products').insert(p).select().single() : supabase.from('store_products').update(p).eq('id', p.id).select().single();
  const { data, error } = await q;
  if (error) {
    if (error.message?.includes('store_products_siap'))
      throw new Error('Produk belum bisa diaktifkan: isi harga (min. Rp1.000) dan, untuk e-book, unggah PDF-nya dulu.');
    throw err(error);
  }
  return data as StoreProduct;
}

export async function adminUploadProductFile(kind: 'image' | 'pdf', productId: string, file: File): Promise<string> {
  const bucket = kind === 'image' ? 'produk' : 'ebook';
  const limit = kind === 'image' ? 5 : 50;
  if (file.size > limit * 1024 * 1024) throw new Error(`Ukuran berkas maksimal ${limit} MB.`);
  const ext = kind === 'pdf' ? 'pdf' : (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'jpg';
  const path = `${productId}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type || undefined, upsert: false });
  if (error) throw err(error);
  return path;
}
