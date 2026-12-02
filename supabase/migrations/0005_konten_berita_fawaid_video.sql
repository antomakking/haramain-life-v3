-- =====================================================================
-- Haramain Life · Konten: Berita, Fawaid (poster), dan Video kajian
-- Diisi admin dari dasbor (tab Konten). Pengunjung hanya bisa membaca
-- yang sudah diterbitkan. Poster disimpan di Storage bucket "konten".
--
-- Cara pakai: SQL Editor → New query → tempel → Run. Aman dijalankan ulang.
-- =====================================================================

-- 1. Tabel konten
create table if not exists public.content_items (
  id           uuid primary key default gen_random_uuid(),
  kind         text not null check (kind in ('berita', 'fawaid', 'video')),
  title        text not null check (char_length(title) between 1 and 200),
  summary      text check (summary is null or char_length(summary) <= 600),
  body         text check (body is null or char_length(body) <= 20000),
  image_url    text check (image_url is null or (image_url ~ '^https://' and char_length(image_url) <= 1000)),
  image_path   text check (image_path is null or char_length(image_path) <= 300),
  link_url     text check (link_url is null or (link_url ~ '^https://' and char_length(link_url) <= 1000)),
  youtube_id   text check (youtube_id is null or youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  scholar      text check (scholar is null or char_length(scholar) <= 150),
  city         text check (city is null or city in ('makkah', 'madinah')),
  source_name  text check (source_name is null or char_length(source_name) <= 120),
  published    boolean not null default true,
  published_at timestamptz not null default now(),
  created_by   uuid default auth.uid() references auth.users (id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint content_video_has_id check (kind <> 'video' or youtube_id is not null),
  constraint content_fawaid_has_image check (kind <> 'fawaid' or image_url is not null)
);

create index if not exists content_items_kind_pub_idx on public.content_items (kind, published, published_at desc);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists content_items_touch on public.content_items;
create trigger content_items_touch before update on public.content_items
  for each row execute function public.touch_updated_at();

-- 2. RLS: semua orang baca yang terbit, admin kelola semuanya
alter table public.content_items enable row level security;

drop policy if exists "konten: baca yang terbit" on public.content_items;
create policy "konten: baca yang terbit" on public.content_items
  for select to anon, authenticated
  using (published or public.is_admin());

drop policy if exists "konten: admin tambah" on public.content_items;
create policy "konten: admin tambah" on public.content_items
  for insert to authenticated with check (public.is_admin());

drop policy if exists "konten: admin ubah" on public.content_items;
create policy "konten: admin ubah" on public.content_items
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "konten: admin hapus" on public.content_items;
create policy "konten: admin hapus" on public.content_items
  for delete to authenticated using (public.is_admin());

-- 3. Hak akses Data API (wajib sejak Supabase tidak lagi mengekspos tabel otomatis)
grant select on public.content_items to anon, authenticated;
grant insert, update, delete on public.content_items to authenticated;

-- 4. Storage: bucket publik "konten" untuk poster fawaid & gambar berita (maks. 5 MB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('konten', 'konten', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "konten: admin unggah" on storage.objects;
create policy "konten: admin unggah" on storage.objects
  for insert to authenticated with check (bucket_id = 'konten' and public.is_admin());

drop policy if exists "konten: admin ubah berkas" on storage.objects;
create policy "konten: admin ubah berkas" on storage.objects
  for update to authenticated using (bucket_id = 'konten' and public.is_admin());

drop policy if exists "konten: admin hapus berkas" on storage.objects;
create policy "konten: admin hapus berkas" on storage.objects
  for delete to authenticated using (bucket_id = 'konten' and public.is_admin());

notify pgrst, 'reload schema';
