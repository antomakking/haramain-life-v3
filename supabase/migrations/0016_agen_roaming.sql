-- =====================================================================
-- Haramain Life · Kode agen & komisi penjualan roaming
-- - Admin (menu Roaming) mengelola agen: kode, nama, nomor WA, komisi per nomor.
-- - Pembeli boleh mengisi kode agen saat memesan (opsional). Harga pembeli tetap.
-- - Setiap pesanan = satu nomor HP. Komisi agen (bawaan Rp 20.000 per nomor) dicatat
--   di pesanan saat dibuat, dan baru dihitung setelah pembayarannya diverifikasi
--   (status "diproses" atau "aktif"). Pesanan batal tidak dihitung.
-- - Sistem hanya MENCATAT komisi. Pembayaran ke agen dilakukan admin di luar aplikasi,
--   lalu ditandai "sudah dibayar" di Dasbor Admin.
--
-- Cara pakai: SQL Editor → New query → tempel → Run. Aman dijalankan ulang.
-- Aman dijalankan sebelum PR digabung: aplikasi lama tetap bisa membuat pesanan.
-- =====================================================================

-- 1. Daftar agen (hanya admin Roaming yang bisa melihat & mengubah)
create table if not exists public.roaming_agents (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique check (code ~ '^[A-Z0-9]{3,20}$'),
  name        text not null check (char_length(btrim(name)) between 2 and 100),
  phone       text check (phone is null or phone ~ '^628[1-9][0-9]{7,11}$'),
  commission  int  not null default 20000 check (commission between 0 and 10000000),
  active      boolean not null default true,
  note        text check (note is null or char_length(note) <= 300),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

drop trigger if exists roaming_agents_touch on public.roaming_agents;
create trigger roaming_agents_touch before update on public.roaming_agents
  for each row execute function public.touch_updated_at();

alter table public.roaming_agents enable row level security;

drop policy if exists "roaming_agents: admin kelola" on public.roaming_agents;
create policy "roaming_agents: admin kelola" on public.roaming_agents
  for all to authenticated
  using ((select public.admin_can('roaming'))) with check ((select public.admin_can('roaming')));

grant select, insert, update on public.roaming_agents to authenticated;

-- 2. Kolom agen & komisi di pesanan (pesanan lama: tanpa agen, komisi 0)
alter table public.roaming_orders add column if not exists agent_id uuid references public.roaming_agents (id) on delete set null;
alter table public.roaming_orders add column if not exists agent_code text;
alter table public.roaming_orders add column if not exists commission int not null default 0;
alter table public.roaming_orders add column if not exists commission_paid_at timestamptz;
create index if not exists roaming_orders_agent_idx on public.roaming_orders (agent_id, created_at desc) where agent_id is not null;

-- 3. Cek kode agen dari formulir pesanan (hanya mengembalikan kode & nama agen aktif)
create or replace function public.check_roaming_agent(p_code text)
returns table (code text, name text)
language sql
stable
security definer
set search_path = ''
as $$
  select a.code, a.name
    from public.roaming_agents a
   where a.active and a.code = upper(btrim(coalesce(p_code, '')));
$$;

revoke all on function public.check_roaming_agent(text) from public, anon;
grant execute on function public.check_roaming_agent(text) to authenticated;

-- 4. Buat pesanan: sama seperti sebelumnya, ditambah kode agen (opsional)
drop function if exists public.create_roaming_order(text, text, text, date, text);
create or replace function public.create_roaming_order(
  p_package text, p_name text, p_phone text, p_active_date date, p_bank text, p_agent text default null
) returns public.roaming_orders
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

-- 5. Rekap komisi per agen (admin Roaming)
--    Dihitung: pesanan berstatus "diproses" atau "aktif" (pembayaran sudah diverifikasi).
create or replace function public.admin_roaming_commissions()
returns table (
  agent_id uuid, code text, name text, phone text, commission int, active boolean, note text,
  orders_all bigint, numbers_paid bigint, commission_total bigint, commission_paid bigint, commission_unpaid bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.admin_can('roaming') then
    raise exception 'Khusus admin Roaming.' using errcode = '42501';
  end if;
  return query
  select a.id, a.code, a.name, a.phone, a.commission, a.active, a.note,
         count(o.id) filter (where o.status <> 'dibatalkan'),
         count(o.id) filter (where o.status in ('diproses', 'aktif')),
         coalesce(sum(o.commission) filter (where o.status in ('diproses', 'aktif')), 0),
         coalesce(sum(o.commission) filter (where o.status in ('diproses', 'aktif') and o.commission_paid_at is not null), 0),
         coalesce(sum(o.commission) filter (where o.status in ('diproses', 'aktif') and o.commission_paid_at is null), 0)
    from public.roaming_agents a
    left join public.roaming_orders o on o.agent_id = a.id
   group by a.id
   order by a.active desc, a.code;
end;
$$;

-- 6. Tandai komisi agen sudah dibayar (semua pesanan terverifikasi yang belum ditandai).
--    Hanya pencatatan; uang dikirim admin sendiri di luar aplikasi.
create or replace function public.admin_mark_commission_paid(p_agent uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  n integer;
begin
  if not public.admin_can('roaming') then
    raise exception 'Khusus admin Roaming.' using errcode = '42501';
  end if;
  update public.roaming_orders
     set commission_paid_at = now()
   where agent_id = p_agent
     and status in ('diproses', 'aktif')
     and commission > 0
     and commission_paid_at is null;
  get diagnostics n = row_count;
  return n;
end;
$$;

revoke all on function public.admin_roaming_commissions() from public, anon;
revoke all on function public.admin_mark_commission_paid(uuid) from public, anon;
grant execute on function public.admin_roaming_commissions() to authenticated;
grant execute on function public.admin_mark_commission_paid(uuid) to authenticated;

notify pgrst, 'reload schema';
