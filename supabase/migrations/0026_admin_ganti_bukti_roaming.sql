-- 0026: Admin Roaming bisa mengunggah atau mengganti bukti bayar pembeli
-- (misalnya bukti yang dikirim pembeli lewat WhatsApp).
-- Berkas disimpan di folder pembeli (<user_id>/…) agar pembeli tetap bisa membukanya.
-- Berkas lama tidak dihapus, untuk jejak. Aman dijalankan ulang.

-- 1. Jejak penggantian bukti oleh admin
alter table public.roaming_orders add column if not exists proof_by_admin uuid;
alter table public.roaming_orders add column if not exists proof_by_admin_at timestamptz;

-- 2. Admin Roaming boleh mengunggah ke bucket bukti (folder mana pun)
drop policy if exists "roaming-bukti: admin unggah" on storage.objects;
create policy "roaming-bukti: admin unggah" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'roaming-bukti' and (select public.admin_can('roaming')));

-- 3. Pasang bukti baru pada pesanan
create or replace function public.admin_set_roaming_proof(p_order uuid, p_path text)
returns public.roaming_orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  cur public.roaming_orders;
  row public.roaming_orders;
begin
  if not public.admin_can('roaming') then
    raise exception 'Khusus admin Roaming.' using errcode = '42501';
  end if;
  select * into cur from public.roaming_orders where id = p_order for update;
  if not found then
    raise exception 'Pesanan tidak ditemukan.' using errcode = 'P0001';
  end if;
  if cur.status = 'dibatalkan' then
    raise exception 'Pesanan sudah dibatalkan, bukti tidak bisa diganti.' using errcode = 'P0001';
  end if;
  if p_path is null or p_path not like (cur.user_id::text || '/%') then
    raise exception 'Berkas bukti tidak valid.' using errcode = 'P0001';
  end if;
  if not exists (select 1 from storage.objects o where o.bucket_id = 'roaming-bukti' and o.name = p_path) then
    raise exception 'Berkas bukti belum terunggah.' using errcode = 'P0001';
  end if;

  update public.roaming_orders set
    proof_path        = p_path,
    proof_by_admin    = auth.uid(),
    proof_by_admin_at = now(),
    paid_at           = coalesce(paid_at, now()),
    -- Pesanan yang belum ada bukti (atau buktinya ditolak) naik ke "menunggu verifikasi";
    -- catatan penolakan lama dihapus karena buktinya sudah diganti.
    status            = case when status = 'menunggu_bayar' then 'menunggu_verifikasi' else status end,
    admin_note        = case when status = 'menunggu_bayar' then null else admin_note end
  where id = p_order
  returning * into row;
  return row;
end;
$$;
revoke all on function public.admin_set_roaming_proof(uuid, text) from public, anon;
grant execute on function public.admin_set_roaming_proof(uuid, text) to authenticated;

notify pgrst, 'reload schema';
