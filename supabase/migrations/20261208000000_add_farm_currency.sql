alter table public.farms
  add column if not exists currency text not null default 'ZAR';