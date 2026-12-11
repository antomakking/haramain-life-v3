-- =====================================================================
-- Haramain Life · 0012 — Batas penyalahgunaan kuota gratis
--
-- 1. Pencatatan kunjungan & event dibatasi per alamat IP per menit,
--    dengan batas keseluruhan sebagai cadangan.
-- 2. Log kunjungan lebih dari 13 bulan dihapus otomatis tiap malam
--    (pg_cron), begitu juga catatan pembatas yang sudah lewat.
-- 3. Unggah bukti transfer dibatasi 10 berkas per pengguna per hari
--    untuk tiap bucket bukti. Admin mendapat daftar berkas bukti yang
--    tidak dipakai pesanan mana pun (dibersihkan dari Dasbor Admin).
-- 4. Kotak saran tamu dibatasi per alamat IP (3 per hari), bukan lagi
--    60 per jam untuk semua tamu sekaligus.
--
-- Alamat IP tidak pernah disimpan: yang disimpan hanya sidik (hash)
-- harian di tabel pembatas, dan dihapus setelah 2 hari.
--
-- Cara pakai: SQL Editor → New query → tempel → Run. Aman dijalankan ulang.
-- =====================================================================

-- ---------------------------------------------------------------------
-- A. Tabel & fungsi pembatas (hanya dipakai fungsi lain, tidak terbuka)
-- ---------------------------------------------------------------------
create table if not exists public.rate_limits (
  bucket       text        not null,
  window_start timestamptz not null,
  hits         integer     not null default 0,
  primary key (bucket, window_start)
);
create index if not exists rate_limits_window_idx on public.rate_limits (window_start);

alter table public.rate_limits enable row level security;
-- Sengaja tanpa policy & tanpa GRANT: anon/authenticated tidak bisa membaca atau menulis.
revoke all on public.rate_limits from anon, authenticated;

-- Sidik harian alamat IP pemanggil (null bila header tidak tersedia).
create or replace function public.client_key()
returns text
language plpgsql
stable
set search_path = ''
as $$
declare
  h  json := nullif(current_setting('request.headers', true), '')::json;
  ip text;
begin
  if h is null then
    return null;
  end if;
  ip := coalesce(
    nullif(btrim(h ->> 'cf-connecting-ip'), ''),
    nullif(btrim(h ->> 'x-real-ip'), ''),
    nullif(btrim(split_part(coalesce(h ->> 'x-forwarded-for', ''), ',', 1)), '')
  );
  if ip is null then
    return null;
  end if;
  return md5(ip || '|' || to_char(now() at time zone 'UTC', 'YYYY-MM-DD'));
end;
$$;

-- Tambah satu hitungan pada jendela waktu berjalan; true bila masih di bawah batas.
create or replace function public.rate_ok(p_bucket text, p_max integer, p_window_seconds integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_start timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  v_hits  integer;
begin
  insert into public.rate_limits as r (bucket, window_start, hits)
  values (left(p_bucket, 200), v_start, 1)
  on conflict (bucket, window_start) do update set hits = r.hits + 1
  returning r.hits into v_hits;
  return v_hits <= p_max;
end;
$$;

revoke all on function public.client_key() from public, anon, authenticated;
revoke all on function public.rate_ok(text, integer, integer) from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- B. Pencatatan kunjungan & event dengan batas
--    Per IP: 60 halaman/menit dan 120 event/menit.
--    Tanpa IP (cadangan): 600 halaman/menit dan 1.200 event/menit total.
-- ---------------------------------------------------------------------
create or replace function public.track_page_view(
  p_visitor_id uuid,
  p_path       text,
  p_referrer   text default null,
  p_device     text default null,
  p_browser    text default null,
  p_os         text default null,
  p_lang       text default null,
  p_city       text default null,
  p_standalone boolean default false
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_key  text := public.client_key();
begin
  if p_visitor_id is null or p_path is null then
    return;
  end if;
  if not public.rate_ok('pv:' || coalesce(v_key, 'semua'), case when v_key is null then 600 else 60 end, 60) then
    return; -- lewati diam-diam; aplikasi tidak perlu tahu
  end if;

  insert into public.visitors as v (id, user_id, device, browser, os, lang, city, standalone)
  values (p_visitor_id, v_user, left(p_device, 20), left(p_browser, 20), left(p_os, 20), left(p_lang, 5), left(p_city, 20), coalesce(p_standalone, false))
  on conflict (id) do update set
    last_seen   = now(),
    visit_count = v.visit_count + case when v.last_seen < now() - interval '30 minutes' then 1 else 0 end,
    user_id     = coalesce(v_user, v.user_id),
    device      = coalesce(excluded.device, v.device),
    browser     = coalesce(excluded.browser, v.browser),
    os          = coalesce(excluded.os, v.os),
    lang        = coalesce(excluded.lang, v.lang),
    city        = coalesce(excluded.city, v.city),
    standalone  = excluded.standalone or v.standalone;

  insert into public.page_views (visitor_id, user_id, path, referrer_host)
  values (p_visitor_id, v_user, left(p_path, 200), left(p_referrer, 100));
end;
$$;

create or replace function public.track_event(
  p_visitor_id uuid,
  p_name       text,
  p_path       text default null,
  p_props      jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_key text := public.client_key();
begin
  if p_visitor_id is null or p_name is null then
    return;
  end if;
  if not exists (select 1 from public.visitors where id = p_visitor_id) then
    return;
  end if;
  if not public.rate_ok('ev:' || coalesce(v_key, 'semua'), case when v_key is null then 1200 else 120 end, 60) then
    return;
  end if;
  insert into public.events (visitor_id, user_id, name, path, props)
  values (
    p_visitor_id,
    auth.uid(),
    left(p_name, 50),
    left(p_path, 200),
    case when pg_column_size(p_props) <= 2000 then coalesce(p_props, '{}'::jsonb) else '{}'::jsonb end
  );
end;
$$;

revoke all on function public.track_page_view(uuid, text, text, text, text, text, text, text, boolean) from public;
revoke all on function public.track_event(uuid, text, text, jsonb) from public;
grant execute on function public.track_page_view(uuid, text, text, text, text, text, text, text, boolean) to anon, authenticated;
grant execute on function public.track_event(uuid, text, text, jsonb) to anon, authenticated;

-- ---------------------------------------------------------------------
-- C. Hapus log lama otomatis (tiap malam 03:17 UTC)
-- ---------------------------------------------------------------------
create or replace function public.cleanup_old_logs()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.page_views where created_at < now() - interval '13 months';
  delete from public.events     where created_at < now() - interval '13 months';
  delete from public.rate_limits where window_start < now() - interval '2 days';
end;
$$;
revoke all on function public.cleanup_old_logs() from public, anon, authenticated;

do $$
begin
  create extension if not exists pg_cron;
  perform cron.schedule('haramain-hapus-log-lama', '17 3 * * *', 'select public.cleanup_old_logs()');
exception when others then
  raise notice 'pg_cron belum aktif (%). Aktifkan di Database → Extensions → pg_cron, lalu jalankan ulang file ini.', sqlerrm;
end;
$$;

-- ---------------------------------------------------------------------
-- D. Batas unggah bukti transfer: 10 berkas per pengguna per hari per bucket
-- ---------------------------------------------------------------------
create or replace function public.bukti_upload_ok(p_bucket text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    return false;
  end if;
  return public.rate_ok('up:' || p_bucket || ':' || v_uid::text, 10, 86400);
end;
$$;
revoke all on function public.bukti_upload_ok(text) from public, anon;
grant execute on function public.bukti_upload_ok(text) to authenticated;

drop policy if exists "roaming-bukti: pemilik unggah" on storage.objects;
create policy "roaming-bukti: pemilik unggah" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'roaming-bukti'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.bukti_upload_ok('roaming-bukti')
  );

drop policy if exists "store-bukti: pemilik unggah" on storage.objects;
create policy "store-bukti: pemilik unggah" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'store-bukti'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.bukti_upload_ok('store-bukti')
  );

-- Daftar berkas bukti yang tidak dipakai pesanan mana pun (untuk admin).
-- Berjalan dengan hak pemanggil, jadi hanya admin yang melihat semua berkas.
-- Penghapusan dilakukan dari Dasbor Admin lewat Storage API.
create or replace function public.admin_bukti_tak_terpakai(p_days integer default 7)
returns table (bucket text, name text, created_at timestamptz)
language plpgsql
stable
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Khusus admin.' using errcode = '42501';
  end if;
  return query
  select o.bucket_id::text, o.name::text, o.created_at
    from storage.objects o
   where o.bucket_id in ('roaming-bukti', 'store-bukti')
     and o.created_at < now() - make_interval(days => greatest(1, coalesce(p_days, 7)))
     and not exists (select 1 from public.roaming_orders r where r.proof_path = o.name)
     and not exists (select 1 from public.store_orders s where s.proof_path = o.name)
   order by o.created_at
   limit 1000;
end;
$$;
revoke all on function public.admin_bukti_tak_terpakai(integer) from public, anon;
grant execute on function public.admin_bukti_tak_terpakai(integer) to authenticated;

-- ---------------------------------------------------------------------
-- E. Kotak saran: tamu dibatasi 3 saran per hari per alamat IP.
--    Batas keseluruhan 60/jam hanya dipakai bila IP tidak terbaca.
-- ---------------------------------------------------------------------
create or replace function public.saran_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_key text;
begin
  if new.user_id is not null then
    if (select count(*) from public.saran
        where user_id = new.user_id and created_at > now() - interval '1 day') >= 5 then
      raise exception 'Batas saran harian tercapai (5 per hari).' using errcode = 'P0001';
    end if;
    return new;
  end if;

  v_key := public.client_key();
  if v_key is not null then
    if not public.rate_ok('saran:' || v_key, 3, 86400) then
      raise exception 'Batas saran harian tercapai. Coba lagi besok, atau masuk dulu agar bisa mengirim lebih banyak.' using errcode = 'P0001';
    end if;
  elsif (select count(*) from public.saran
         where user_id is null and created_at > now() - interval '1 hour') >= 60 then
    raise exception 'Terlalu banyak saran saat ini, coba lagi nanti.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

notify pgrst, 'reload schema';

-- ---------------------------------------------------------------------
-- Cek setelah dijalankan (opsional):
--   select jobname, schedule from cron.job;            -- jadwal hapus log
--   select bucket, hits from public.rate_limits order by window_start desc limit 10;
-- ---------------------------------------------------------------------
