-- =====================================================================
-- Haramain Life · Tahap 3
-- Ringkasan statistik untuk halaman admin.
--
-- Cara pakai: Supabase Dashboard → SQL Editor → New query →
-- tempel seluruh isi file ini → Run. Aman dijalankan ulang.
-- =====================================================================

create or replace function public.admin_dashboard(p_days integer default 30)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_days  integer := greatest(1, least(coalesce(p_days, 30), 365));
  v_tz    text := 'Asia/Riyadh';
  v_from  timestamptz;
  v_out   jsonb;
begin
  if not public.is_admin() then
    raise exception 'Akses ditolak: hanya admin' using errcode = '42501';
  end if;

  -- awal hari (AST) v_days-1 hari lalu
  v_from := (date_trunc('day', now() at time zone v_tz) - make_interval(days => v_days - 1)) at time zone v_tz;

  with pv as (
    select * from public.page_views where created_at >= v_from
  ),
  days as (
    select generate_series(
      (now() at time zone v_tz)::date - (v_days - 1),
      (now() at time zone v_tz)::date,
      interval '1 day'
    )::date as day
  ),
  daily as (
    select d.day,
           count(pv.id)                  as views,
           count(distinct pv.visitor_id) as visitors
    from days d
    left join pv on (pv.created_at at time zone v_tz)::date = d.day
    group by d.day
    order by d.day
  ),
  active_visitors as (
    select v.* from public.visitors v
    where exists (select 1 from pv where pv.visitor_id = v.id)
  )
  select jsonb_build_object(
    'days', v_days,
    'generated_at', now(),
    'totals', jsonb_build_object(
      'views',            (select count(*) from pv),
      'visitors',         (select count(distinct visitor_id) from pv),
      'new_visitors',     (select count(*) from public.visitors where first_seen >= v_from),
      'all_visitors',     (select count(*) from public.visitors),
      'users',            (select count(*) from auth.users),
      'new_users',        (select count(*) from auth.users where created_at >= v_from),
      'standalone',       (select count(*) from active_visitors where standalone),
      'today_views',      (select count(*) from pv where (created_at at time zone v_tz)::date = (now() at time zone v_tz)::date),
      'today_visitors',   (select count(distinct visitor_id) from pv where (created_at at time zone v_tz)::date = (now() at time zone v_tz)::date),
      'journal_entries',  (select count(*) from public.journal_entries where created_at >= v_from)
    ),
    'daily', (select coalesce(jsonb_agg(jsonb_build_object('day', day, 'views', views, 'visitors', visitors) order by day), '[]'::jsonb) from daily),
    'pages', (select coalesce(jsonb_agg(x order by (x->>'views')::int desc), '[]'::jsonb) from (
                select jsonb_build_object('path', path, 'views', count(*), 'visitors', count(distinct visitor_id)) as x
                from pv group by path order by count(*) desc limit 15) s),
    'devices',  (select coalesce(jsonb_agg(jsonb_build_object('key', coalesce(device, '-'), 'n', n) order by n desc), '[]'::jsonb)
                 from (select device, count(*) n from active_visitors group by device) s),
    'os',       (select coalesce(jsonb_agg(jsonb_build_object('key', coalesce(os, '-'), 'n', n) order by n desc), '[]'::jsonb)
                 from (select os, count(*) n from active_visitors group by os) s),
    'browsers', (select coalesce(jsonb_agg(jsonb_build_object('key', coalesce(browser, '-'), 'n', n) order by n desc), '[]'::jsonb)
                 from (select browser, count(*) n from active_visitors group by browser) s),
    'langs',    (select coalesce(jsonb_agg(jsonb_build_object('key', coalesce(lang, '-'), 'n', n) order by n desc), '[]'::jsonb)
                 from (select lang, count(*) n from active_visitors group by lang) s),
    'cities',   (select coalesce(jsonb_agg(jsonb_build_object('key', coalesce(city, '-'), 'n', n) order by n desc), '[]'::jsonb)
                 from (select city, count(*) n from active_visitors group by city) s),
    'referrers',(select coalesce(jsonb_agg(jsonb_build_object('key', referrer_host, 'n', n) order by n desc), '[]'::jsonb)
                 from (select referrer_host, count(*) n from pv where referrer_host is not null group by referrer_host order by n desc limit 10) s),
    'events',   (select coalesce(jsonb_agg(jsonb_build_object('key', name, 'n', n) order by n desc), '[]'::jsonb)
                 from (select name, count(*) n from public.events where created_at >= v_from group by name) s),
    'hours',    (select coalesce(jsonb_agg(jsonb_build_object('hour', h, 'n', n) order by h), '[]'::jsonb)
                 from (select extract(hour from created_at at time zone v_tz)::int h, count(*) n from pv group by 1) s)
  ) into v_out;

  return v_out;
end;
$$;

revoke all on function public.admin_dashboard(integer) from public;
grant execute on function public.admin_dashboard(integer) to authenticated;
