-- =====================================================================
-- Haramain Life · Kelola admin dari Dasbor Admin → Pengguna
-- Admin bisa menjadikan akun lain admin atau mencabutnya, tanpa SQL.
-- Pengaman: hanya admin yang bisa memanggil, dan admin tidak bisa
-- mencabut dirinya sendiri (jadi selalu tersisa minimal satu admin).
--
-- File ini hanya menambah fungsi; tidak mengubah atau menghapus data.
-- Cara pakai: SQL Editor → New query → tempel → Run. Aman dijalankan ulang.
-- =====================================================================

create or replace function public.admin_set_admin(p_user uuid, p_admin boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Khusus admin.' using errcode = '42501';
  end if;
  if p_user is null or not exists (select 1 from auth.users where id = p_user) then
    raise exception 'Akun tidak ditemukan.' using errcode = 'P0001';
  end if;
  if p_admin then
    insert into public.admins (user_id) values (p_user) on conflict (user_id) do nothing;
  else
    if p_user = auth.uid() then
      raise exception 'Anda tidak bisa mencabut status admin akun sendiri.' using errcode = 'P0001';
    end if;
    delete from public.admins where user_id = p_user;
  end if;
  return p_admin;
end;
$$;

revoke all on function public.admin_set_admin(uuid, boolean) from public, anon;
grant execute on function public.admin_set_admin(uuid, boolean) to authenticated;

notify pgrst, 'reload schema';
