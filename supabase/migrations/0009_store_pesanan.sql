-- =====================================================================
-- Haramain Life · Store: e-book & oleh-oleh, dari pesanan sampai diterima
--
-- Alur oleh-oleh : pesan + alamat → admin isi ongkir → transfer & unggah
--                  bukti → admin verifikasi → dikemas → dikirim (kurir + resi)
--                  → pengguna konfirmasi diterima (atau admin tandai selesai).
-- Alur e-book    : pesan → transfer & unggah bukti → admin verifikasi →
--                  selesai, PDF bisa diunduh di halaman pesanan.
--
-- Produk, harga, stok, foto & PDF dikelola admin dari Dasbor Admin → Store.
-- Cara pakai: SQL Editor → New query → tempel → Run. Aman dijalankan ulang.
-- =====================================================================

-- 1. Katalog produk
create table if not exists public.store_products (
  id          text primary key,
  category    text not null check (category in ('ebook', 'gift')),
  name_id     text not null check (char_length(btrim(name_id)) between 2 and 120),
  name_en     text not null default '',
  meta_id     text not null default '',
  meta_en     text not null default '',
  desc_id     text not null default '',
  desc_en     text not null default '',
  price       int  not null default 0 check (price between 0 and 50000000),
  stock       int  check (stock is null or stock >= 0),          -- null = tidak dibatasi
  image_path  text,                                              -- bucket publik "produk"
  file_path   text,                                              -- bucket privat "ebook" (khusus e-book)
  tone        text not null default 'mint' check (tone in ('dark', 'gold', 'mint')),
  active      boolean not null default false,
  sort        int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  -- Produk hanya bisa diaktifkan bila harganya sudah diisi (dan e-book sudah ada PDF-nya)
  constraint store_products_siap check (
    not active or (price >= 1000 and (category = 'gift' or file_path is not null))
  )
);

drop trigger if exists store_products_touch on public.store_products;
create trigger store_products_touch before update on public.store_products
  for each row execute function public.touch_updated_at();

-- Katalog awal (nonaktif). Admin melengkapi harga/foto/PDF lalu mengaktifkan.
insert into public.store_products (id, category, name_id, name_en, meta_id, meta_en, tone, sort) values
  ('ebook-manasik', 'ebook', 'Panduan Manasik Umroh', 'Umrah Rites Guide', 'PDF · Bahasa Indonesia', 'PDF · Indonesian', 'dark', 10),
  ('gift-ajwa', 'gift', 'Kurma Ajwa Madinah', 'Madinah Ajwa Dates', 'Dikirim dari Indonesia', 'Ships from Indonesia', 'gold', 20),
  ('ebook-doa', 'ebook', 'Doa-doa di Tanah Suci', 'Duas in the Holy Land', 'PDF · Arab & latin', 'PDF · Arabic & transliteration', 'mint', 30),
  ('gift-sajadah', 'gift', 'Sajadah Haramain', 'Haramain Prayer Mat', 'Dikirim dari Indonesia', 'Ships from Indonesia', 'mint', 40),
  ('ebook-sejarah', 'ebook', 'Sejarah Dua Masjid Suci', 'History of the Two Holy Mosques', 'PDF · Bergambar', 'PDF · Illustrated', 'gold', 50)
on conflict (id) do nothing;

alter table public.store_products enable row level security;

drop policy if exists "store_products: baca" on public.store_products;
create policy "store_products: baca" on public.store_products
  for select to anon, authenticated using (active or (select public.is_admin()));

drop policy if exists "store_products: admin kelola" on public.store_products;
create policy "store_products: admin kelola" on public.store_products
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

grant select on public.store_products to anon, authenticated;
grant insert, update, delete on public.store_products to authenticated;

-- 2. Pesanan
create table if not exists public.store_orders (
  id              uuid primary key default gen_random_uuid(),
  code            text not null unique,
  user_id         uuid not null references auth.users (id) on delete cascade,
  items           jsonb not null,            -- [{product_id, category, name, price, qty}]
  subtotal        int  not null,
  has_physical    boolean not null,
  shipping_cost   int  check (shipping_cost is null or shipping_cost between 0 and 5000000),
  unique_code     int  not null check (unique_code between 1 and 999),
  amount          int,                       -- terisi saat siap dibayar
  customer_name   text not null check (char_length(btrim(customer_name)) between 2 and 100),
  phone           text not null check (phone ~ '^628[1-9][0-9]{7,11}$'),
  address         text,
  city            text,
  province        text,
  postal_code     text,
  note            text check (note is null or char_length(note) <= 300),
  bank            text not null check (bank in ('bsi', 'mandiri', 'bni')),
  proof_path      text,
  status          text not null
                  check (status in ('menunggu_ongkir', 'menunggu_bayar', 'menunggu_verifikasi',
                                    'diproses', 'dikirim', 'selesai', 'dibatalkan')),
  courier         text check (courier is null or char_length(courier) <= 60),
  tracking_no     text check (tracking_no is null or char_length(tracking_no) <= 60),
  admin_note      text check (admin_note is null or char_length(admin_note) <= 500),
  created_at      timestamptz not null default now(),
  shipping_set_at timestamptz,
  paid_at         timestamptz,
  verified_at     timestamptz,
  shipped_at      timestamptz,
  completed_at    timestamptz,
  cancelled_at    timestamptz,
  updated_at      timestamptz not null default now()
);
create index if not exists store_orders_user_idx on public.store_orders (user_id, created_at desc);
create index if not exists store_orders_status_idx on public.store_orders (status, created_at desc);

drop trigger if exists store_orders_touch on public.store_orders;
create trigger store_orders_touch before update on public.store_orders
  for each row execute function public.touch_updated_at();

alter table public.store_orders enable row level security;

drop policy if exists "store_orders: baca" on public.store_orders;
create policy "store_orders: baca" on public.store_orders
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

grant select on public.store_orders to authenticated;

-- 3. Fungsi pengguna
-- p_items: [{"id": "<product_id>", "qty": 1}, …]
create or replace function public.create_store_order(
  p_items jsonb, p_name text, p_phone text, p_address text, p_city text,
  p_province text, p_postal text, p_note text, p_bank text
) returns public.store_orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  it jsonb;
  prod public.store_products;
  q int;
  lines jsonb := '[]'::jsonb;
  sub int := 0;
  physical boolean := false;
  phone text;
  ucode int;
  row public.store_orders;
begin
  if uid is null then
    raise exception 'Silakan masuk terlebih dahulu.' using errcode = 'P0001';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 20 then
    raise exception 'Keranjang kosong atau tidak valid.' using errcode = 'P0001';
  end if;

  for it in select * from jsonb_array_elements(p_items) loop
    select * into prod from public.store_products where id = it->>'id' and active;
    if not found then
      raise exception 'Ada produk yang sudah tidak tersedia. Muat ulang halaman Store.' using errcode = 'P0001';
    end if;
    q := coalesce((it->>'qty')::int, 1);
    if prod.category = 'ebook' then q := 1; end if;
    if q < 1 or q > 20 then
      raise exception 'Jumlah produk tidak valid.' using errcode = 'P0001';
    end if;
    if prod.stock is not null and q > prod.stock then
      raise exception 'Stok % tinggal %.', prod.name_id, prod.stock using errcode = 'P0001';
    end if;
    if lines @> jsonb_build_array(jsonb_build_object('product_id', prod.id)) then
      raise exception 'Produk ganda di keranjang.' using errcode = 'P0001';
    end if;
    lines := lines || jsonb_build_array(jsonb_build_object(
      'product_id', prod.id, 'category', prod.category, 'name', prod.name_id,
      'name_en', prod.name_en, 'price', prod.price, 'qty', q));
    sub := sub + prod.price * q;
    if prod.category = 'gift' then physical := true; end if;
  end loop;

  phone := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  if phone like '0%' then phone := '62' || substr(phone, 2); end if;
  if phone !~ '^628[1-9][0-9]{7,11}$' then
    raise exception 'Nomor HP tidak valid. Gunakan nomor Indonesia, mis. 0812xxxx.' using errcode = 'P0001';
  end if;
  if physical and (
       char_length(btrim(coalesce(p_address, ''))) < 10
    or char_length(btrim(coalesce(p_city, ''))) < 3
    or char_length(btrim(coalesce(p_province, ''))) < 3
    or coalesce(p_postal, '') !~ '^[0-9]{5}$') then
    raise exception 'Lengkapi alamat pengiriman (alamat, kota, provinsi, kode pos 5 angka).' using errcode = 'P0001';
  end if;
  if char_length(coalesce(p_address, '')) > 500 then
    raise exception 'Alamat terlalu panjang.' using errcode = 'P0001';
  end if;
  if (select count(*) from public.store_orders
      where user_id = uid and status in ('menunggu_ongkir', 'menunggu_bayar', 'menunggu_verifikasi')) >= 5 then
    raise exception 'Masih ada 5 pesanan yang belum dibayar. Selesaikan atau batalkan dulu.' using errcode = 'P0001';
  end if;

  ucode := 1 + floor(random() * 999)::int;
  insert into public.store_orders (
    code, user_id, items, subtotal, has_physical, unique_code, amount,
    customer_name, phone, address, city, province, postal_code, note, bank, status
  ) values (
    'HL' || to_char(now() at time zone 'Asia/Jakarta', 'YYMMDD') || upper(substr(md5(random()::text), 1, 4)),
    uid, lines, sub, physical, ucode,
    case when physical then null else sub + ucode end,
    btrim(p_name), phone,
    case when physical then btrim(p_address) end,
    case when physical then btrim(p_city) end,
    case when physical then btrim(p_province) end,
    case when physical then p_postal end,
    nullif(btrim(coalesce(p_note, '')), ''),
    p_bank,
    case when physical then 'menunggu_ongkir' else 'menunggu_bayar' end
  ) returning * into row;
  return row;
end;
$$;

create or replace function public.submit_store_proof(p_order uuid, p_path text)
returns public.store_orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  row public.store_orders;
begin
  if p_path is null or p_path not like (auth.uid()::text || '/%') then
    raise exception 'Berkas bukti tidak valid.' using errcode = 'P0001';
  end if;
  update public.store_orders
     set proof_path = p_path, status = 'menunggu_verifikasi', paid_at = now(), admin_note = null
   where id = p_order and user_id = auth.uid()
     and status in ('menunggu_bayar', 'menunggu_verifikasi')
  returning * into row;
  if not found then
    raise exception 'Pesanan belum bisa dibayar atau sudah diproses.' using errcode = 'P0001';
  end if;
  return row;
end;
$$;

create or replace function public.cancel_store_order(p_order uuid)
returns public.store_orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  row public.store_orders;
begin
  update public.store_orders
     set status = 'dibatalkan', cancelled_at = now()
   where id = p_order and user_id = auth.uid() and status in ('menunggu_ongkir', 'menunggu_bayar')
  returning * into row;
  if not found then
    raise exception 'Pesanan tidak bisa dibatalkan.' using errcode = 'P0001';
  end if;
  return row;
end;
$$;

create or replace function public.confirm_store_received(p_order uuid)
returns public.store_orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  row public.store_orders;
begin
  update public.store_orders
     set status = 'selesai', completed_at = now()
   where id = p_order and user_id = auth.uid() and status = 'dikirim'
  returning * into row;
  if not found then
    raise exception 'Pesanan belum dikirim.' using errcode = 'P0001';
  end if;
  return row;
end;
$$;

-- 4. Fungsi admin
create or replace function public.admin_set_store_shipping(p_order uuid, p_cost int, p_note text default null)
returns public.store_orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  row public.store_orders;
begin
  if not public.is_admin() then
    raise exception 'Khusus admin.' using errcode = '42501';
  end if;
  if p_cost is null or p_cost < 0 or p_cost > 5000000 then
    raise exception 'Ongkir tidak valid.' using errcode = 'P0001';
  end if;
  update public.store_orders set
    shipping_cost   = p_cost,
    amount          = subtotal + p_cost + unique_code,
    status          = 'menunggu_bayar',
    shipping_set_at = now(),
    admin_note      = nullif(btrim(coalesce(p_note, '')), '')
  where id = p_order and has_physical and status in ('menunggu_ongkir', 'menunggu_bayar')
  returning * into row;
  if not found then
    raise exception 'Ongkir hanya bisa diisi sebelum pembayaran.' using errcode = 'P0001';
  end if;
  return row;
end;
$$;

-- Status: menunggu_bayar (tolak bukti) · diproses (verifikasi, barang dikemas) ·
-- dikirim (wajib kurir + resi) · selesai · dibatalkan.
-- Stok berkurang sekali saat pembayaran diverifikasi; kembali bila dibatalkan setelahnya.
create or replace function public.admin_set_store_status(
  p_order uuid, p_status text, p_note text default null,
  p_courier text default null, p_tracking text default null
) returns public.store_orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  cur public.store_orders;
  row public.store_orders;
  it jsonb;
  verifying boolean;
begin
  if not public.is_admin() then
    raise exception 'Khusus admin.' using errcode = '42501';
  end if;
  if p_status not in ('menunggu_bayar', 'diproses', 'dikirim', 'selesai', 'dibatalkan') then
    raise exception 'Status tidak dikenal.' using errcode = 'P0001';
  end if;
  select * into cur from public.store_orders where id = p_order for update;
  if not found then
    raise exception 'Pesanan tidak ditemukan.' using errcode = 'P0001';
  end if;
  if cur.status = 'dibatalkan' then
    raise exception 'Pesanan sudah dibatalkan.' using errcode = 'P0001';
  end if;
  if p_status in ('diproses', 'dikirim', 'selesai') and cur.amount is null then
    raise exception 'Isi ongkir dulu.' using errcode = 'P0001';
  end if;
  if p_status = 'dikirim' and (not cur.has_physical
     or btrim(coalesce(p_courier, '')) = '' or btrim(coalesce(p_tracking, '')) = '') then
    raise exception 'Isi nama kurir dan nomor resi.' using errcode = 'P0001';
  end if;

  verifying := p_status in ('diproses', 'dikirim', 'selesai') and cur.verified_at is null;
  if verifying then
    for it in select * from jsonb_array_elements(cur.items) loop
      update public.store_products
         set stock = greatest(stock - (it->>'qty')::int, 0)
       where id = it->>'product_id' and stock is not null;
    end loop;
  elsif p_status = 'dibatalkan' and cur.verified_at is not null then
    for it in select * from jsonb_array_elements(cur.items) loop
      update public.store_products
         set stock = stock + (it->>'qty')::int
       where id = it->>'product_id' and stock is not null;
    end loop;
  end if;

  update public.store_orders set
    status       = p_status,
    admin_note   = nullif(btrim(coalesce(p_note, '')), ''),
    verified_at  = case when p_status in ('diproses', 'dikirim', 'selesai') then coalesce(verified_at, now()) else verified_at end,
    courier      = case when p_status = 'dikirim' then btrim(p_courier) else courier end,
    tracking_no  = case when p_status = 'dikirim' then btrim(p_tracking) else tracking_no end,
    shipped_at   = case when p_status = 'dikirim' then now() else shipped_at end,
    completed_at = case when p_status = 'selesai' then now() else completed_at end,
    cancelled_at = case when p_status = 'dibatalkan' then now() else cancelled_at end
  where id = p_order
  returning * into row;
  return row;
end;
$$;

revoke all on function public.create_store_order(jsonb, text, text, text, text, text, text, text, text) from public, anon;
revoke all on function public.submit_store_proof(uuid, text) from public, anon;
revoke all on function public.cancel_store_order(uuid) from public, anon;
revoke all on function public.confirm_store_received(uuid) from public, anon;
revoke all on function public.admin_set_store_shipping(uuid, int, text) from public, anon;
revoke all on function public.admin_set_store_status(uuid, text, text, text, text) from public, anon;
grant execute on function public.create_store_order(jsonb, text, text, text, text, text, text, text, text) to authenticated;
grant execute on function public.submit_store_proof(uuid, text) to authenticated;
grant execute on function public.cancel_store_order(uuid) to authenticated;
grant execute on function public.confirm_store_received(uuid) to authenticated;
grant execute on function public.admin_set_store_shipping(uuid, int, text) to authenticated;
grant execute on function public.admin_set_store_status(uuid, text, text, text, text) to authenticated;

-- 5. Storage
--    "produk"      : publik, foto produk (maks. 5 MB), hanya admin yang mengunggah.
--    "ebook"       : privat, PDF (maks. 50 MB); pembeli yang sudah diverifikasi bisa mengunduh.
--    "store-bukti" : privat, bukti transfer (maks. 5 MB), folder <user_id>/….
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('produk', 'produk', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('ebook', 'ebook', false, 52428800, array['application/pdf']),
  ('store-bukti', 'store-bukti', false, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "produk & ebook: admin kelola" on storage.objects;
create policy "produk & ebook: admin kelola" on storage.objects
  for all to authenticated
  using (bucket_id in ('produk', 'ebook') and (select public.is_admin()))
  with check (bucket_id in ('produk', 'ebook') and (select public.is_admin()));

drop policy if exists "ebook: pembeli unduh" on storage.objects;
create policy "ebook: pembeli unduh" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'ebook'
    and exists (
      select 1
        from public.store_orders o
        cross join lateral jsonb_array_elements(o.items) as it
        join public.store_products p on p.id = it->>'product_id'
       where o.user_id = (select auth.uid())
         and o.status in ('diproses', 'dikirim', 'selesai')
         and p.file_path = storage.objects.name
    )
  );

drop policy if exists "store-bukti: pemilik unggah" on storage.objects;
create policy "store-bukti: pemilik unggah" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'store-bukti' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "store-bukti: pemilik & admin baca" on storage.objects;
create policy "store-bukti: pemilik & admin baca" on storage.objects
  for select to authenticated
  using (bucket_id = 'store-bukti'
         and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_admin())));

drop policy if exists "store-bukti: admin hapus" on storage.objects;
create policy "store-bukti: admin hapus" on storage.objects
  for delete to authenticated using (bucket_id = 'store-bukti' and (select public.is_admin()));

notify pgrst, 'reload schema';
