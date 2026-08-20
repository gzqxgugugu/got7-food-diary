-- GOT7食记 云端同步表结构
-- 在 Supabase 项目的 SQL Editor 中执行本文件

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
  created_at bigint not null,
  updated_at bigint not null,
  sync_status text default 'pending',
  deleted_at bigint default null
);

-- 行级安全：仅登录用户可访问自己的数据（用 user 维度的 user_id 可进一步隔离，
-- 这里用最简单方案：登录即可读写整表；如需多用户隔离可加 user_id 列 + policy）
alter table public.food_records enable row level security;

-- 简单策略：任何已登录用户可读写（个人工具场景；生产多用户请改为按 user_id 隔离）
create policy "authenticated_read" on public.food_records
  for select using (auth.role() = 'authenticated');

create policy "authenticated_write" on public.food_records
  for insert with check (auth.role() = 'authenticated');

create policy "authenticated_update" on public.food_records
  for update using (auth.role() = 'authenticated');

create policy "authenticated_delete" on public.food_records
  for delete using (auth.role() = 'authenticated');

create index if not exists food_records_updated_at_idx on public.food_records (updated_at);
create index if not exists food_records_rating_level_idx on public.food_records (rating_level);
