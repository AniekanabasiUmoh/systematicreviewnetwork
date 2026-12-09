-- Existing articles remain news until an editor chooses another category.
alter table public.news
  add column if not exists category text not null default 'news'
  check (category in ('news', 'call', 'blog'));
