-- =====================================================================
-- Haramain Life · Pembayaran roaming lewat QRIS
-- Menambah 'qris' sebagai cara bayar pesanan roaming (kolom roaming_orders.bank).
-- QRIS-nya statis (HARAMAIN CELLULER): pembeli memindai, membayar sesuai nominal
-- (harga + kode unik), lalu mengunggah bukti; admin memverifikasi seperti transfer.
-- Tidak mengubah data pesanan yang sudah ada.
--
-- Cara pakai: SQL Editor → New query → tempel → Run. Aman dijalankan ulang.
-- =====================================================================

do $$
declare
  c record;
begin
  -- Hapus batasan lama ('bsi', 'mandiri', 'bni') apa pun namanya.
  for c in
    select con.conname
      from pg_constraint con
     where con.conrelid = 'public.roaming_orders'::regclass
       and con.contype = 'c'
       and pg_get_constraintdef(con.oid) ilike '%bank%'
  loop
    execute format('alter table public.roaming_orders drop constraint %I', c.conname);
  end loop;
end;
$$;

alter table public.roaming_orders
  add constraint roaming_orders_bank_check
  check (bank in ('qris', 'bsi', 'mandiri', 'bni'));

notify pgrst, 'reload schema';
