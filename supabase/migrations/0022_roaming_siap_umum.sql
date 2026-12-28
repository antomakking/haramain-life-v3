-- 0022: Persiapan toko roaming dibuka untuk umum.
--
-- 1. Tamu (belum masuk) bisa membaca daftar paket roaming, produk Store, dan konten
--    yang sudah terbit. Sejak 0013 aturan bacanya memanggil admin_can(), yang tidak
--    boleh dipanggil tamu, sehingga tamu mendapat galat "permission denied".
--    Sekarang tamu punya aturan sendiri (hanya yang aktif/terbit), admin tetap seperti dulu.
-- 2. Pesanan roaming yang belum mengirim bukti bayar dibatalkan otomatis setelah 24 jam
--    (dihitung dari pesanan dibuat, atau dari bukti terakhir ditolak admin).
--    Jadwal pg_cron tiap 15 menit; pesanan lama milik pembeli juga dibersihkan saat ia
--    membuat pesanan baru, jadi batas 5 pesanan tidak tersumbat walau pg_cron belum aktif.
--
-- Aman dijalankan ulang. Tidak menghapus data apa pun.

begin;

-- ---------------------------------------------------------------------
-- 1. Aturan baca untuk tamu
-- ---------------------------------------------------------------------
drop policy if exists "roaming_packages: baca" on public.roaming_packages;
drop policy if exists "roaming_packages: baca tamu" on public.roaming_packages;
create policy "roaming_packages: baca tamu" on public.roaming_packages
  for select to anon using (active);
create policy "roaming_packages: baca" on public.roaming_packages
  for select to authenticated using (active or (select public.admin_can('roaming')));

drop policy if exists "store_products: baca" on public.store_products;
drop policy if exists "store_products: baca tamu" on public.store_products;
create policy "store_products: baca tamu" on public.store_products
  for select to anon using (active);
create policy "store_products: baca" on public.store_products
  for select to authenticated using (active or (select public.admin_can('store')));

drop policy if exists "konten: baca yang terbit" on public.content_items;
drop policy if exists "konten: baca tamu" on public.content_items;
create policy "konten: baca tamu" on public.content_items
  for select to anon using (published);
create policy "konten: baca yang terbit" on public.content_items
  for select to authenticated using (published or (select public.admin_can('konten')));

-- ---------------------------------------------------------------------
-- 2. Batal otomatis pesanan roaming yang tidak dibayar 24 jam
-- ---------------------------------------------------------------------
create or replace function public.expire_roaming_orders()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  n integer;
begin
  update public.roaming_orders
     set status = 'dibatalkan',
         cancelled_at = now(),
         admin_note = 'Dibatalkan otomatis karena belum ada bukti bayar dalam 24 jam. Sudah terlanjur bayar? Hubungi admin lewat WhatsApp.'
   where status = 'menunggu_bayar'
     and updated_at < now() - interval '24 hours';
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke all on function public.expire_roaming_orders() from public, anon, authenticated;

do $$
begin
  create extension if not exists pg_cron;
  perform cron.schedule('haramain-batal-roaming-24jam', '*/15 * * * *', 'select public.expire_roaming_orders()');
exception when others then
  raise notice 'pg_cron belum aktif (%). Pesanan tetap dibersihkan saat pembeli memesan lagi. Aktifkan pg_cron lalu jalankan ulang file ini.', sqlerrm;
end;
$$;

-- Buat pesanan: sama seperti 0016, ditambah pembersihan pesanan lama milik pembeli.
create or replace function public.create_roaming_order(
  p_package text, p_name text, p_phone text, p_active_date date, p_bank text, p_agent text default null
)
returns public.roaming_orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  pkg public.roaming_packages;
  agent public.roaming_agents;
  acode text := nullif(upper(btrim(coalesce(p_agent, ''))), '');
  phone text;
  ucode int;
  row public.roaming_orders;
begin
  if uid is null then
    raise exception 'Silakan masuk terlebih dahulu.' using errcode = 'P0001';
  end if;
  select * into pkg from public.roaming_packages where id = p_package and active;
  if not found then
    raise exception 'Paket tidak tersedia.' using errcode = 'P0001';
  end if;
  if acode is not null then
    select * into agent from public.roaming_agents where code = acode and active;
    if not found then
      raise exception 'Kode agen tidak dikenal. Periksa lagi atau kosongkan.' using errcode = 'P0001';
    end if;
  end if;
  phone := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  if phone like '0%' then phone := '62' || substr(phone, 2); end if;
  if phone !~ '^628[1-9][0-9]{7,11}$' then
    raise exception 'Nomor HP tidak valid. Gunakan nomor Indonesia, mis. 0812xxxx.' using errcode = 'P0001';
  end if;
  if p_active_date is null or p_active_date < (now() at time zone 'Asia/Jakarta')::date
     or p_active_date > (now() at time zone 'Asia/Jakarta')::date + 180 then
    raise exception 'Tanggal aktif tidak valid.' using errcode = 'P0001';
  end if;
  -- Pesanan lama pembeli ini yang lewat 24 jam tanpa bukti bayar: batalkan dulu.
  update public.roaming_orders
     set status = 'dibatalkan',
         cancelled_at = now(),
         admin_note = 'Dibatalkan otomatis karena belum ada bukti bayar dalam 24 jam. Sudah terlanjur bayar? Hubungi admin lewat WhatsApp.'
   where user_id = uid and status = 'menunggu_bayar'
     and updated_at < now() - interval '24 hours';
  if (select count(*) from public.roaming_orders
      where user_id = uid and status in ('menunggu_bayar', 'menunggu_verifikasi')) >= 5 then
    raise exception 'Masih ada 5 pesanan yang belum selesai. Selesaikan atau batalkan dulu.' using errcode = 'P0001';
  end if;
  ucode := 1 + floor(random() * 999)::int;
  insert into public.roaming_orders (
    code, user_id, package_id, operator, quota, days, price, unique_code, amount,
    customer_name, phone, active_date, bank, agent_id, agent_code, commission
  ) values (
    'RM' || to_char(now() at time zone 'Asia/Jakarta', 'YYMMDD') || upper(substr(md5(random()::text), 1, 4)),
    uid, pkg.id, pkg.operator, pkg.quota, pkg.days, pkg.price, ucode, pkg.price + ucode,
    btrim(p_name), phone, p_active_date, p_bank,
    agent.id, agent.code, coalesce(agent.commission, 0)
  ) returning * into row;
  return row;
end;
$$;
revoke all on function public.create_roaming_order(text, text, text, date, text, text) from public, anon;
grant execute on function public.create_roaming_order(text, text, text, date, text, text) to authenticated;

commit;

notify pgrst, 'reload schema';
