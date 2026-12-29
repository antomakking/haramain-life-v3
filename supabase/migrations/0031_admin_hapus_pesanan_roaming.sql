-- 0031: Admin Roaming bisa menghapus pesanan (mis. pesanan uji coba) dengan verifikasi.
--
-- Aturan:
--   * Hanya admin Roaming (admin_can('roaming')).
--   * Verifikasi: admin wajib mengetik ulang kode pesanan (mis. RM2612292576), dicek di server.
--   * Pesanan yang komisinya sudah dibayar ke agen atau sudah masuk histori pencairan
--     TIDAK bisa dihapus, agar rekap komisi & histori pencairan tetap cocok.
--   * Ikut terhapus: antrean/riwayat kabar WA pesanan itu (yang belum terkirim tidak akan dikirim).
--   * Berkas bukti bayar dihapus dari Storage oleh aplikasi (fungsi mengembalikan daftar berkasnya).
--   * Jejak singkat (kode, nama, paket, nominal, status, siapa & kapan) disimpan di
--     roaming_order_deletions untuk berjaga-jaga.
-- Aman dijalankan ulang.

-- 1. Jejak penghapusan
create table if not exists public.roaming_order_deletions (
  id            bigserial primary key,
  order_id      uuid not null,
  order_code    text not null,
  customer_name text,
  package_label text,
  amount        integer,
  status        text,
  agent_code    text,
  order_created timestamptz,
  deleted_by    uuid references auth.users (id) on delete set null,
  deleted_at    timestamptz not null default now()
);
alter table public.roaming_order_deletions enable row level security;
drop policy if exists "roaming_order_deletions: admin baca" on public.roaming_order_deletions;
create policy "roaming_order_deletions: admin baca" on public.roaming_order_deletions
  for select to authenticated using ((select public.admin_can('roaming')));
revoke all on public.roaming_order_deletions from anon;
grant select on public.roaming_order_deletions to authenticated;

-- 2. Hapus pesanan (admin)
create or replace function public.admin_delete_roaming_order(p_order uuid, p_confirm_code text)
returns text[]
language plpgsql
security definer
set search_path = ''
as $$
declare
  cur   public.roaming_orders;
  files text[];
begin
  if not public.admin_can('roaming') then
    raise exception 'Khusus admin Roaming.' using errcode = '42501';
  end if;
  select * into cur from public.roaming_orders where id = p_order for update;
  if not found then
    raise exception 'Pesanan tidak ditemukan (mungkin sudah dihapus).' using errcode = 'P0001';
  end if;
  if upper(btrim(coalesce(p_confirm_code, ''))) <> upper(cur.code) then
    raise exception 'Kode pesanan yang diketik tidak cocok.' using errcode = 'P0001';
  end if;
  if cur.commission_paid_at is not null or cur.payout_id is not null then
    raise exception 'Komisi pesanan ini sudah dibayar ke agen, jadi tidak bisa dihapus. Batalkan saja pesanannya.'
      using errcode = 'P0001';
  end if;

  -- Berkas bukti bayar milik pesanan ini (nama berkas: <user_id>/<kode>-…).
  select coalesce(array_agg(o.name), '{}') into files
    from storage.objects o
   where o.bucket_id = 'roaming-bukti'
     and (o.name like cur.user_id::text || '/' || cur.code || '-%' or o.name = cur.proof_path);

  insert into public.roaming_order_deletions
    (order_id, order_code, customer_name, package_label, amount, status, agent_code, order_created, deleted_by)
  values
    (cur.id, cur.code, cur.customer_name, cur.operator || ' ' || cur.quota || ' · ' || cur.days || ' hari',
     cur.amount, cur.status, cur.agent_code, cur.created_at, auth.uid());

  delete from public.wa_outbox where order_id = cur.id;
  delete from public.roaming_orders where id = cur.id;

  return files;
end;
$$;
revoke all on function public.admin_delete_roaming_order(uuid, text) from public, anon;
grant execute on function public.admin_delete_roaming_order(uuid, text) to authenticated;

notify pgrst, 'reload schema';
