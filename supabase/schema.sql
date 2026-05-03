-- Run this in Supabase → SQL Editor (once per project).
-- Storage bucket id: MYBUCKET (must match your dashboard bucket name).
-- Admin uses Supabase Auth + publishable/anon key — authenticated RLS policies allow writes.

-- Products ------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  affiliate_link text not null,
  image_path text,
  price_label text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_created_at_idx on public.products (created_at desc);

alter table public.products enable row level security;

drop policy if exists "products_select_public" on public.products;
create policy "products_select_public"
  on public.products
  for select
  to anon, authenticated
  using (true);

drop policy if exists "products_insert_authenticated" on public.products;
create policy "products_insert_authenticated"
  on public.products
  for insert
  to authenticated
  with check (true);

drop policy if exists "products_update_authenticated" on public.products;
create policy "products_update_authenticated"
  on public.products
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "products_delete_authenticated" on public.products;
create policy "products_delete_authenticated"
  on public.products
  for delete
  to authenticated
  using (true);

-- updated_at ---------------------------------------------------------------
create or replace function public.products_set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row
  execute procedure public.products_set_updated_at();

-- Storage bucket + policies (MYBUCKET) -------------------------------------
insert into storage.buckets (id, name, public)
values ('MYBUCKET', 'MYBUCKET', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "product_images_public_read" on storage.objects;
drop policy if exists "mybucket_public_read" on storage.objects;
create policy "mybucket_public_read"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'MYBUCKET');

drop policy if exists "product_images_authenticated_insert" on storage.objects;
drop policy if exists "mybucket_authenticated_insert" on storage.objects;
create policy "mybucket_authenticated_insert"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'MYBUCKET');

drop policy if exists "product_images_authenticated_update" on storage.objects;
drop policy if exists "mybucket_authenticated_update" on storage.objects;
create policy "mybucket_authenticated_update"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'MYBUCKET');

drop policy if exists "product_images_authenticated_delete" on storage.objects;
drop policy if exists "mybucket_authenticated_delete" on storage.objects;
create policy "mybucket_authenticated_delete"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'MYBUCKET');
