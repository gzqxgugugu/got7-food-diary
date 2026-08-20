-- GOT7食记 云端同步表结构（公共共享版）
-- 在 Supabase 项目的 SQL Editor 中执行本文件
-- 设计：所有美食记录对全员可见，登录只用于标注记录人（created_by），不做账号隔离。

create table if not exists public.food_records (
  id text primary key,
  name text not null,
  stars integer not null,
  rating_level text not null,
  categories text not null default '[]',
  images text not null default '[]',
  shop_name text default '',
  shop_address text default '',
  product text default '',
  review text default '',
  note text default '',
  eaten_at text default '',
  created_by text default '',
  created_at bigint not null,
  updated_at bigint not null,
  sync_status text default 'pending',
  deleted_at bigint default null
);

-- 公共共享：开启 RLS，并允许匿名（anon）用户全表读写。
-- 因为本 App 用 Supabase anon key 访问，且需求是「所有人可见、全员可写」。
alter table public.food_records enable row level security;

create policy "public_read" on public.food_records
  for select using (true);

create policy "public_insert" on public.food_records
  for insert with check (true);

create policy "public_update" on public.food_records
  for update using (true);

create policy "public_delete" on public.food_records
  for delete using (true);

create index if not exists food_records_updated_at_idx on public.food_records (updated_at);
create index if not exists food_records_rating_level_idx on public.food_records (rating_level);
create index if not exists food_records_created_by_idx on public.food_records (created_by);
