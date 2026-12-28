-- 0023: Rekap komisi agen yang tetap benar saat pesanan dibatalkan, dan tanggal aktif
-- yang ramah pembeli di Arab Saudi.
--
-- 1. Komisi yang sudah ditandai dibayar tetap terhitung "sudah dibayar" walau pesanannya
--    kemudian dibatalkan. Selisihnya menjadi potongan: "belum dibayar" bisa minus, dan
--    potongan itu diperhitungkan saat admin menandai pembayaran berikutnya
--    (kolom baru commission_clawed_at).
--    Rumus rekap:
--      total komisi  = komisi pesanan diproses/aktif
--      sudah dibayar = komisi diproses/aktif yang sudah dibayar
--                      + komisi pesanan batal yang sudah dibayar dan belum dipotong
--      belum dibayar = total komisi - sudah dibayar (minus = potongan)
-- 2. Tanggal aktif boleh "kemarin" menurut WIB. Pukul 20.00 di Makkah sudah 00.00 WIB,
--    jadi pembeli di Arab Saudi yang memilih "hari ini" tidak lagi ditolak.
--
-- Komisi dari pembelian agen lewat kodenya sendiri tetap dihitung (keputusan Anto, 28 Des 2026).
-- Aman dijalankan ulang. Tidak menghapus data apa pun.

begin;

alter table public.roaming_orders add column if not exists commission_clawed_at timestamptz;

-- ---------------------------------------------------------------------
-- 1. Rekap komisi
-- ---------------------------------------------------------------------
create or replace function public.admin_roaming_commissions()
returns table (
  agent_id uuid, code text, name text, phone text, commission integer, active boolean, note text,
  user_email text, orders_all bigint, numbers_paid bigint,
  commission_total bigint, commission_paid bigint, commission_unpaid bigint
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
  with s as (
    select a.id, a.code, a.name, a.phone, a.commission, a.active, a.note, u.email::text as email,
           count(o.id) filter (where o.status <> 'dibatalkan') as orders_all,
           count(o.id) filter (where o.status in ('diproses', 'aktif')) as numbers_paid,
           coalesce(sum(o.commission) filter (where o.status in ('diproses', 'aktif')), 0) as total,
           coalesce(sum(o.commission) filter (where o.commission_paid_at is not null and (
             o.status in ('diproses', 'aktif')
             or (o.status = 'dibatalkan' and o.commission_clawed_at is null))), 0) as paid
      from public.roaming_agents a
      left join auth.users u on u.id = a.user_id
      left join public.roaming_orders o on o.agent_id = a.id
     group by a.id, u.email
  )
  select s.id, s.code, s.name, s.phone, s.commission, s.active, s.note, s.email,
         s.orders_all, s.numbers_paid, s.total, s.paid, s.total - s.paid
    from s
   order by s.active desc, s.code;
end;
$$;

create or replace function public.my_roaming_agent()
returns table (
  code text, name text, commission integer, active boolean, orders_all bigint, orders_waiting bigint,
  numbers_paid bigint, commission_total bigint, commission_paid bigint, commission_unpaid bigint
)
language sql
stable
security definer
set search_path = ''
as $$
  with s as (
    select a.code, a.name, a.commission, a.active,
           count(o.id) filter (where o.status <> 'dibatalkan') as orders_all,
           count(o.id) filter (where o.status in ('menunggu_bayar', 'menunggu_verifikasi')) as orders_waiting,
           count(o.id) filter (where o.status in ('diproses', 'aktif')) as numbers_paid,
           coalesce(sum(o.commission) filter (where o.status in ('diproses', 'aktif')), 0) as total,
           coalesce(sum(o.commission) filter (where o.commission_paid_at is not null and (
             o.status in ('diproses', 'aktif')
             or (o.status = 'dibatalkan' and o.commission_clawed_at is null))), 0) as paid
      from public.roaming_agents a
      left join public.roaming_orders o on o.agent_id = a.id
     where a.user_id = (select auth.uid())
     group by a.id
  )
  select s.code, s.name, s.commission, s.active, s.orders_all, s.orders_waiting, s.numbers_paid,
         s.total, s.paid, s.total - s.paid
    from s;
$$;

-- Tandai komisi dibayar: hanya bila ada yang perlu dibayar (setelah potongan).
-- Pesanan batal yang sudah dibayar ikut ditandai "sudah dipotong".
create or replace function public.admin_mark_commission_paid(p_agent uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  n integer;
  due bigint;
begin
  if not public.admin_can('roaming') then
    raise exception 'Khusus admin Roaming.' using errcode = '42501';
  end if;
  select coalesce(sum(o.commission) filter (where o.status in ('diproses', 'aktif') and o.commission_paid_at is null), 0)
       - coalesce(sum(o.commission) filter (where o.status = 'dibatalkan' and o.commission_paid_at is not null
                                              and o.commission_clawed_at is null), 0)
    into due
    from public.roaming_orders o
   where o.agent_id = p_agent and o.commission > 0;
  if due <= 0 then
    raise exception 'Belum ada komisi yang perlu dibayar (setelah potongan pesanan batal).' using errcode = 'P0001';
  end if;
  update public.roaming_orders
     set commission_paid_at = now()
   where agent_id = p_agent
     and status in ('diproses', 'aktif')
     and commission > 0
     and commission_paid_at is null;
  get diagnostics n = row_count;
  update public.roaming_orders
     set commission_clawed_at = now()
   where agent_id = p_agent
     and status = 'dibatalkan'
     and commission_paid_at is not null
     and commission_clawed_at is null;
  return n;
end;
$$;

revoke all on function public.admin_roaming_commissions() from public, anon;
revoke all on function public.my_roaming_agent() from public, anon;
revoke all on function public.admin_mark_commission_paid(uuid) from public, anon;
grant execute on function public.admin_roaming_commissions() to authenticated;
grant execute on function public.my_roaming_agent() to authenticated;
grant execute on function public.admin_mark_commission_paid(uuid) to authenticated;

-- ---------------------------------------------------------------------
-- 2. Tanggal aktif: sama seperti 0022, batas bawah dilonggarkan satu hari
-- ---------------------------------------------------------------------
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
  -- Batas bawah = kemarin (WIB), agar "hari ini" bagi pembeli di Arab Saudi (WIB-4) tetap diterima.
  if p_active_date is null or p_active_date < (now() at time zone 'Asia/Jakarta')::date - 1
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
