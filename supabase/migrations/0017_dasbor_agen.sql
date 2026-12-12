-- =====================================================================
-- Haramain Life · Dasbor agen roaming
-- - Admin menghubungkan agen dengan akun Haramain Life (lewat email akun).
-- - Agen yang masuk dengan akun itu membuka /dasbor-agen: tautan agennya,
--   transaksi yang lewat tautannya, dan komisinya (sudah/belum dibayar).
-- - Agen hanya melihat data ringkas pembeli (nama depan & 4 digit akhir nomor).
--
-- Jalankan SETELAH 0016_agen_roaming.sql.
-- Cara pakai: SQL Editor → New query → tempel → Run. Aman dijalankan ulang.
-- =====================================================================

-- 1. Akun agen
alter table public.roaming_agents add column if not exists user_id uuid unique references auth.users (id) on delete set null;

-- 2. Admin: hubungkan / lepaskan akun agen berdasarkan email (email kosong = lepaskan)
create or replace function public.admin_set_agent_user(p_agent uuid, p_email text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid;
  mail text := nullif(lower(btrim(coalesce(p_email, ''))), '');
begin
  if not public.admin_can('roaming') then
    raise exception 'Khusus admin Roaming.' using errcode = '42501';
  end if;
  if mail is not null then
    select id into uid from auth.users where lower(email) = mail;
    if uid is null then
      raise exception 'Belum ada akun Haramain Life dengan email %. Minta agen mendaftar dulu.', mail using errcode = 'P0001';
    end if;
    if exists (select 1 from public.roaming_agents where user_id = uid and id <> p_agent) then
      raise exception 'Akun % sudah terhubung ke agen lain.', mail using errcode = 'P0001';
    end if;
  end if;
  update public.roaming_agents set user_id = uid where id = p_agent;
  if not found then
    raise exception 'Agen tidak ditemukan.' using errcode = 'P0001';
  end if;
  return mail;
end;
$$;

-- 3. Rekap admin: ditambah email akun agen
drop function if exists public.admin_roaming_commissions();
create or replace function public.admin_roaming_commissions()
returns table (
  agent_id uuid, code text, name text, phone text, commission int, active boolean, note text, user_email text,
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
  select a.id, a.code, a.name, a.phone, a.commission, a.active, a.note, u.email::text,
         count(o.id) filter (where o.status <> 'dibatalkan'),
         count(o.id) filter (where o.status in ('diproses', 'aktif')),
         coalesce(sum(o.commission) filter (where o.status in ('diproses', 'aktif')), 0),
         coalesce(sum(o.commission) filter (where o.status in ('diproses', 'aktif') and o.commission_paid_at is not null), 0),
         coalesce(sum(o.commission) filter (where o.status in ('diproses', 'aktif') and o.commission_paid_at is null), 0)
    from public.roaming_agents a
    left join auth.users u on u.id = a.user_id
    left join public.roaming_orders o on o.agent_id = a.id
   group by a.id, u.email
   order by a.active desc, a.code;
end;
$$;

-- 4. Agen: data & rekap miliknya sendiri (kosong bila akun ini bukan agen)
create or replace function public.my_roaming_agent()
returns table (
  code text, name text, commission int, active boolean,
  orders_all bigint, orders_waiting bigint, numbers_paid bigint,
  commission_total bigint, commission_paid bigint, commission_unpaid bigint
)
language sql
stable
security definer
set search_path = ''
as $$
  select a.code, a.name, a.commission, a.active,
         count(o.id) filter (where o.status <> 'dibatalkan'),
         count(o.id) filter (where o.status in ('menunggu_bayar', 'menunggu_verifikasi')),
         count(o.id) filter (where o.status in ('diproses', 'aktif')),
         coalesce(sum(o.commission) filter (where o.status in ('diproses', 'aktif')), 0),
         coalesce(sum(o.commission) filter (where o.status in ('diproses', 'aktif') and o.commission_paid_at is not null), 0),
         coalesce(sum(o.commission) filter (where o.status in ('diproses', 'aktif') and o.commission_paid_at is null), 0)
    from public.roaming_agents a
    left join public.roaming_orders o on o.agent_id = a.id
   where a.user_id = (select auth.uid())
   group by a.id;
$$;

-- 5. Agen: transaksi lewat tautannya (data pembeli diringkas)
create or replace function public.my_agent_orders(p_limit int default 200)
returns table (
  id uuid, code text, operator text, quota text, days int, price int, status text,
  buyer text, phone_tail text, created_at timestamptz, verified_at timestamptz,
  commission int, counted boolean, commission_paid_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select o.id, o.code, o.operator, o.quota, o.days, o.price, o.status,
         split_part(btrim(o.customer_name), ' ', 1),
         right(o.phone, 4),
         o.created_at, o.verified_at,
         o.commission, o.status in ('diproses', 'aktif'), o.commission_paid_at
    from public.roaming_orders o
    join public.roaming_agents a on a.id = o.agent_id
   where a.user_id = (select auth.uid())
   order by o.created_at desc
   limit least(greatest(coalesce(p_limit, 200), 1), 500);
$$;

revoke all on function public.admin_set_agent_user(uuid, text) from public, anon;
revoke all on function public.admin_roaming_commissions() from public, anon;
revoke all on function public.my_roaming_agent() from public, anon;
revoke all on function public.my_agent_orders(int) from public, anon;
grant execute on function public.admin_set_agent_user(uuid, text) to authenticated;
grant execute on function public.admin_roaming_commissions() to authenticated;
grant execute on function public.my_roaming_agent() to authenticated;
grant execute on function public.my_agent_orders(int) to authenticated;

notify pgrst, 'reload schema';
