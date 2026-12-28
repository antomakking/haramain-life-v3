-- 0024: Komisi agen roaming berjenjang menurut harga paket (keputusan Anto, 28 Des 2026).
--   Harga paket sampai Rp 100.000  -> komisi Rp 10.000 per nomor
--   Harga paket di atas Rp 100.000 -> komisi Rp 20.000 per nomor
-- Dipakai harga paket, bukan total bayar dengan kode unik QRIS.
-- Berlaku untuk pesanan baru. Komisi pesanan yang sudah tercatat tidak diubah.
-- Kolom roaming_agents.commission (komisi tetap per agen) tidak lagi dipakai untuk menghitung.
--
-- Aman dijalankan ulang. Tidak menghapus data apa pun.

begin;

create or replace function public.roaming_commission_for(p_price integer)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case when coalesce(p_price, 0) <= 100000 then 10000 else 20000 end;
$$;
grant execute on function public.roaming_commission_for(integer) to anon, authenticated;

-- Buat pesanan: sama seperti 0023, komisi dihitung dari harga paket.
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
    agent.id, agent.code,
    case when agent.id is null then 0 else public.roaming_commission_for(pkg.price) end
  ) returning * into row;
  return row;
end;
$$;
revoke all on function public.create_roaming_order(text, text, text, date, text, text) from public, anon;
grant execute on function public.create_roaming_order(text, text, text, date, text, text) to authenticated;

commit;

notify pgrst, 'reload schema';
