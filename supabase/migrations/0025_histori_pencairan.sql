-- 0025: Histori pencairan komisi agen roaming yang rinci (permintaan Anto, 28 Des 2026).
--
-- 1. Rekening tujuan pencairan disimpan per agen (bank/e-wallet, nomor, nama pemilik).
--    Agen mengisinya sendiri di Dasbor Agen; admin Roaming juga bisa melihat & mengubah.
-- 2. Tabel roaming_agent_payouts: satu baris per pencairan, berisi tanggal transfer, jumlah,
--    bank/e-wallet, nomor & nama rekening, nomor referensi, bukti transfer (opsional),
--    catatan, jumlah nomor yang tercakup, dan admin yang mencatat.
-- 3. admin_record_commission_payout(): pengganti "Tandai sudah dibayar". Jumlah dihitung
--    sendiri dari komisi yang belum dibayar (setelah potongan pesanan batal, lihat 0023).
-- 4. Pencairan lama (sudah ditandai dibayar sebelum file ini) dibuatkan baris histori
--    dengan rincian bank kosong.
-- 5. Bucket privat "komisi-bukti" untuk bukti transfer: admin Roaming unggah & baca,
--    agen hanya bisa membaca bukti pencairannya sendiri.
--
-- Aman dijalankan ulang. Tidak menghapus data apa pun.

begin;

-- ---------------------------------------------------------------------
-- 1. Rekening tujuan pencairan
-- ---------------------------------------------------------------------
alter table public.roaming_agents add column if not exists payout_bank text;
alter table public.roaming_agents add column if not exists payout_account text;
alter table public.roaming_agents add column if not exists payout_name text;

alter table public.roaming_agents drop constraint if exists roaming_agents_payout_check;
alter table public.roaming_agents add constraint roaming_agents_payout_check check (
  (payout_bank is null or char_length(payout_bank) between 2 and 60)
  and (payout_account is null or payout_account ~ '^[0-9]{5,25}$')
  and (payout_name is null or char_length(payout_name) between 2 and 100)
);

-- Agen: baca rekening sendiri
create or replace function public.my_payout_account()
returns table (bank text, account text, name text)
language sql
stable
security definer
set search_path = ''
as $$
  select a.payout_bank, a.payout_account, a.payout_name
    from public.roaming_agents a
   where a.user_id = (select auth.uid())
   limit 1;
$$;

-- Agen: simpan rekening sendiri
create or replace function public.set_my_payout_account(p_bank text, p_account text, p_name text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  acc text := regexp_replace(coalesce(p_account, ''), '[^0-9]', '', 'g');
begin
  if auth.uid() is null then
    raise exception 'Silakan masuk terlebih dahulu.' using errcode = 'P0001';
  end if;
  if char_length(btrim(coalesce(p_bank, ''))) < 2 then
    raise exception 'Isi nama bank atau e-wallet.' using errcode = 'P0001';
  end if;
  if acc !~ '^[0-9]{5,25}$' then
    raise exception 'Nomor rekening/e-wallet belum valid (5–25 angka).' using errcode = 'P0001';
  end if;
  if char_length(btrim(coalesce(p_name, ''))) < 2 then
    raise exception 'Isi nama pemilik rekening.' using errcode = 'P0001';
  end if;
  update public.roaming_agents
     set payout_bank = btrim(p_bank), payout_account = acc, payout_name = btrim(p_name)
   where user_id = auth.uid();
  if not found then
    raise exception 'Akun ini belum terdaftar sebagai agen.' using errcode = 'P0001';
  end if;
end;
$$;

-- ---------------------------------------------------------------------
-- 2. Tabel histori pencairan
-- ---------------------------------------------------------------------
create table if not exists public.roaming_agent_payouts (
  id           uuid primary key default gen_random_uuid(),
  agent_id     uuid not null references public.roaming_agents (id) on delete cascade,
  amount       integer not null check (amount >= 0),
  order_count  integer not null default 0,
  paid_on      date not null default (now() at time zone 'Asia/Jakarta')::date,
  bank         text check (bank is null or char_length(bank) <= 60),
  account      text check (account is null or char_length(account) <= 25),
  account_name text check (account_name is null or char_length(account_name) <= 100),
  reference    text check (reference is null or char_length(reference) <= 100),
  proof_path   text,
  note         text check (note is null or char_length(note) <= 300),
  legacy       boolean not null default false,
  created_by   uuid references auth.users (id) on delete set null,
  created_at   timestamptz not null default now()
);
create index if not exists roaming_agent_payouts_agent_idx on public.roaming_agent_payouts (agent_id, paid_on desc, created_at desc);

alter table public.roaming_orders add column if not exists payout_id uuid references public.roaming_agent_payouts (id) on delete set null;

alter table public.roaming_agent_payouts enable row level security;
drop policy if exists "roaming_agent_payouts: admin baca" on public.roaming_agent_payouts;
create policy "roaming_agent_payouts: admin baca" on public.roaming_agent_payouts
  for select to authenticated using ((select public.admin_can('roaming')));
revoke all on public.roaming_agent_payouts from anon;
grant select on public.roaming_agent_payouts to authenticated;

-- ---------------------------------------------------------------------
-- 3. Catat pencairan (admin)
-- ---------------------------------------------------------------------
create or replace function public.admin_record_commission_payout(
  p_agent uuid, p_paid_on date, p_bank text, p_account text, p_account_name text,
  p_reference text default null, p_note text default null, p_proof_path text default null
)
returns public.roaming_agent_payouts
language plpgsql
security definer
set search_path = ''
as $$
declare
  due bigint;
  n integer;
  row public.roaming_agent_payouts;
  acc text := nullif(regexp_replace(coalesce(p_account, ''), '[^0-9]', '', 'g'), '');
begin
  if not public.admin_can('roaming') then
    raise exception 'Khusus admin Roaming.' using errcode = '42501';
  end if;
  if p_paid_on is null or p_paid_on > (now() at time zone 'Asia/Jakarta')::date then
    raise exception 'Tanggal transfer tidak valid.' using errcode = 'P0001';
  end if;
  if char_length(btrim(coalesce(p_bank, ''))) < 2 or acc is null or char_length(btrim(coalesce(p_account_name, ''))) < 2 then
    raise exception 'Isi bank/e-wallet, nomor rekening, dan nama pemilik rekening.' using errcode = 'P0001';
  end if;
  if p_proof_path is not null and p_proof_path not like (p_agent::text || '/%') then
    raise exception 'Berkas bukti tidak valid.' using errcode = 'P0001';
  end if;
  select coalesce(sum(o.commission) filter (where o.status in ('diproses', 'aktif') and o.commission_paid_at is null), 0)
       - coalesce(sum(o.commission) filter (where o.status = 'dibatalkan' and o.commission_paid_at is not null
                                              and o.commission_clawed_at is null), 0),
         count(*) filter (where o.status in ('diproses', 'aktif') and o.commission_paid_at is null)
    into due, n
    from public.roaming_orders o
   where o.agent_id = p_agent and o.commission > 0;
  if due <= 0 then
    raise exception 'Belum ada komisi yang perlu dibayar (setelah potongan pesanan batal).' using errcode = 'P0001';
  end if;

  insert into public.roaming_agent_payouts (agent_id, amount, order_count, paid_on, bank, account, account_name,
                                            reference, proof_path, note, created_by)
  values (p_agent, due, n, p_paid_on, btrim(p_bank), acc, btrim(p_account_name),
          nullif(btrim(coalesce(p_reference, '')), ''), p_proof_path, nullif(btrim(coalesce(p_note, '')), ''), auth.uid())
  returning * into row;

  update public.roaming_orders
     set commission_paid_at = now(), payout_id = row.id
   where agent_id = p_agent and status in ('diproses', 'aktif') and commission > 0 and commission_paid_at is null;
  update public.roaming_orders
     set commission_clawed_at = now()
   where agent_id = p_agent and status = 'dibatalkan' and commission_paid_at is not null and commission_clawed_at is null;

  -- Simpan rekening ini sebagai rekening agen bila agen belum mengisinya.
  update public.roaming_agents
     set payout_bank = btrim(p_bank), payout_account = acc, payout_name = btrim(p_account_name)
   where id = p_agent and payout_account is null;
  return row;
end;
$$;

-- Pencatatan lama tetap bisa dipanggil, tetapi kini juga membuat baris histori (tanpa rincian bank).
create or replace function public.admin_mark_commission_paid(p_agent uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  n integer;
  due bigint;
  pid uuid;
begin
  if not public.admin_can('roaming') then
    raise exception 'Khusus admin Roaming.' using errcode = '42501';
  end if;
  select coalesce(sum(o.commission) filter (where o.status in ('diproses', 'aktif') and o.commission_paid_at is null), 0)
       - coalesce(sum(o.commission) filter (where o.status = 'dibatalkan' and o.commission_paid_at is not null
                                              and o.commission_clawed_at is null), 0),
         count(*) filter (where o.status in ('diproses', 'aktif') and o.commission_paid_at is null)
    into due, n
    from public.roaming_orders o
   where o.agent_id = p_agent and o.commission > 0;
  if due <= 0 then
    raise exception 'Belum ada komisi yang perlu dibayar (setelah potongan pesanan batal).' using errcode = 'P0001';
  end if;
  insert into public.roaming_agent_payouts (agent_id, amount, order_count, created_by)
  values (p_agent, due, n, auth.uid()) returning id into pid;
  update public.roaming_orders
     set commission_paid_at = now(), payout_id = pid
   where agent_id = p_agent and status in ('diproses', 'aktif') and commission > 0 and commission_paid_at is null;
  update public.roaming_orders
     set commission_clawed_at = now()
   where agent_id = p_agent and status = 'dibatalkan' and commission_paid_at is not null and commission_clawed_at is null;
  return n;
end;
$$;

-- Histori untuk admin (satu agen) dan untuk agen (miliknya sendiri)
create or replace function public.admin_commission_payouts(p_agent uuid)
returns table (
  id uuid, amount integer, order_count integer, paid_on date, bank text, account text, account_name text,
  reference text, proof_path text, note text, legacy boolean, created_by_email text, created_at timestamptz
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
  select p.id, p.amount, p.order_count, p.paid_on, p.bank, p.account, p.account_name, p.reference,
         p.proof_path, p.note, p.legacy, u.email::text, p.created_at
    from public.roaming_agent_payouts p
    left join auth.users u on u.id = p.created_by
   where p.agent_id = p_agent
   order by p.paid_on desc, p.created_at desc;
end;
$$;

create or replace function public.my_commission_payouts()
returns table (
  id uuid, amount integer, order_count integer, paid_on date, bank text, account text, account_name text,
  reference text, proof_path text, note text, legacy boolean, created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.amount, p.order_count, p.paid_on, p.bank, p.account, p.account_name, p.reference,
         p.proof_path, p.note, p.legacy, p.created_at
    from public.roaming_agent_payouts p
    join public.roaming_agents a on a.id = p.agent_id
   where a.user_id = (select auth.uid())
   order by p.paid_on desc, p.created_at desc;
$$;

-- Admin: lihat & ubah rekening agen
create or replace function public.admin_agent_payout_account(p_agent uuid)
returns table (bank text, account text, name text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.admin_can('roaming') then
    raise exception 'Khusus admin Roaming.' using errcode = '42501';
  end if;
  return query select a.payout_bank, a.payout_account, a.payout_name from public.roaming_agents a where a.id = p_agent;
end;
$$;

-- ---------------------------------------------------------------------
-- 4. Pencairan lama → baris histori (rincian bank kosong)
-- ---------------------------------------------------------------------
with batches as (
  select o.agent_id, o.commission_paid_at as paid_at,
         sum(o.commission) as amount, count(*) as n
    from public.roaming_orders o
   where o.commission_paid_at is not null and o.payout_id is null and o.commission > 0
   group by o.agent_id, o.commission_paid_at
), ins as (
  insert into public.roaming_agent_payouts (agent_id, amount, order_count, paid_on, legacy, note, created_at)
  select b.agent_id, b.amount, b.n, (b.paid_at at time zone 'Asia/Jakarta')::date, true,
         'Dicatat sebelum histori pencairan tersedia; rincian bank belum diisi.', b.paid_at
    from batches b
  returning id, agent_id, created_at
)
update public.roaming_orders o
   set payout_id = ins.id
  from ins
 where o.agent_id = ins.agent_id and o.commission_paid_at = ins.created_at and o.payout_id is null;

-- ---------------------------------------------------------------------
-- 5. Bukti transfer
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('komisi-bukti', 'komisi-bukti', false, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'application/pdf'])
on conflict (id) do update
  set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.is_my_agent(p_agent text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.roaming_agents a where a.id::text = p_agent and a.user_id = (select auth.uid()));
$$;

drop policy if exists "komisi-bukti: admin unggah" on storage.objects;
create policy "komisi-bukti: admin unggah" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'komisi-bukti' and (select public.admin_can('roaming')));

drop policy if exists "komisi-bukti: admin & agen baca" on storage.objects;
create policy "komisi-bukti: admin & agen baca" on storage.objects
  for select to authenticated
  using (bucket_id = 'komisi-bukti'
         and ((select public.admin_can('roaming')) or public.is_my_agent((storage.foldername(name))[1])));

-- Hak akses fungsi
revoke all on function public.my_payout_account() from public, anon;
revoke all on function public.set_my_payout_account(text, text, text) from public, anon;
revoke all on function public.admin_record_commission_payout(uuid, date, text, text, text, text, text, text) from public, anon;
revoke all on function public.admin_mark_commission_paid(uuid) from public, anon;
revoke all on function public.admin_commission_payouts(uuid) from public, anon;
revoke all on function public.my_commission_payouts() from public, anon;
revoke all on function public.admin_agent_payout_account(uuid) from public, anon;
revoke all on function public.is_my_agent(text) from public, anon;
grant execute on function public.my_payout_account() to authenticated;
grant execute on function public.set_my_payout_account(text, text, text) to authenticated;
grant execute on function public.admin_record_commission_payout(uuid, date, text, text, text, text, text, text) to authenticated;
grant execute on function public.admin_mark_commission_paid(uuid) to authenticated;
grant execute on function public.admin_commission_payouts(uuid) to authenticated;
grant execute on function public.my_commission_payouts() to authenticated;
grant execute on function public.admin_agent_payout_account(uuid) to authenticated;
grant execute on function public.is_my_agent(text) to authenticated;

commit;

notify pgrst, 'reload schema';
