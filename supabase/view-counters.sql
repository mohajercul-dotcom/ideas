-- Run once in Supabase SQL Editor.
-- One shared table is used for all pages, categories and languages.

create table if not exists public.page_views (
  page_key text primary key,
  content_type text not null default 'page',
  slug text,
  lang text,
  category_slug text,
  view_count bigint not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.page_views add column if not exists category_slug text;
alter table public.page_views add column if not exists updated_at timestamptz not null default now();

create index if not exists page_views_idea_lookup_idx
  on public.page_views (content_type, lang, category_slug, slug);

alter table public.page_views enable row level security;

drop policy if exists "Anyone can read page view counters" on public.page_views;
create policy "Anyone can read page view counters"
  on public.page_views for select
  to anon, authenticated
  using (true);

create or replace function public.increment_view(
  p_page_key text,
  p_content_type text default 'page',
  p_slug text default null,
  p_lang text default null,
  p_category text default null
)
returns table (page_views bigint, total_site_views bigint)
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.page_views (
    page_key, content_type, slug, lang, category_slug, view_count, updated_at
  )
  values (
    p_page_key, p_content_type, p_slug, p_lang, p_category, 1, now()
  )
  on conflict (page_key) do update
    set view_count = page_views.view_count + 1,
        content_type = excluded.content_type,
        slug = excluded.slug,
        lang = excluded.lang,
        category_slug = excluded.category_slug,
        updated_at = now();

  return query
    select
      pv.view_count,
      coalesce((select sum(view_count) from public.page_views where content_type = 'idea'), 0)::bigint
    from public.page_views pv
    where pv.page_key = p_page_key;
end;
$$;

-- These are dynamic reports. New articles/categories/languages appear automatically.
create or replace view public.article_view_counts as
select lang, category_slug, slug, page_key, view_count
from public.page_views
where content_type = 'idea';

create or replace view public.category_view_counts as
select lang, category_slug, sum(view_count)::bigint as view_count
from public.page_views
where content_type = 'idea'
group by lang, category_slug;

create or replace view public.language_view_counts as
select lang, sum(view_count)::bigint as view_count
from public.page_views
where content_type = 'idea'
group by lang;

create or replace view public.site_view_counts as
select coalesce(sum(view_count), 0)::bigint as view_count
from public.page_views
where content_type = 'idea';

grant select on public.article_view_counts to anon, authenticated;
grant select on public.category_view_counts to anon, authenticated;
grant select on public.language_view_counts to anon, authenticated;
grant select on public.site_view_counts to anon, authenticated;
grant execute on function public.increment_view(text, text, text, text, text) to anon, authenticated;
