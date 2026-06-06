-- Configuração do Supabase para a landing Dani Planos de Saúde.
-- Execute este arquivo no SQL Editor do Supabase.
-- Nunca coloque SERVICE_ROLE_KEY no frontend. O site usa apenas VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.

create table if not exists public.site_content (
  id text primary key,
  content jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;

drop policy if exists "site_content_public_read" on public.site_content;
create policy "site_content_public_read"
on public.site_content
for select
to anon, authenticated
using (id = 'main');

drop policy if exists "site_content_authenticated_insert" on public.site_content;
create policy "site_content_authenticated_insert"
on public.site_content
for insert
to authenticated
with check (id = 'main');

drop policy if exists "site_content_authenticated_update" on public.site_content;
create policy "site_content_authenticated_update"
on public.site_content
for update
to authenticated
using (id = 'main')
with check (id = 'main');

insert into public.site_content (id, content)
values ('main', '{}'::jsonb)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('site-assets', 'site-assets', true)
on conflict (id) do update set public = true;

drop policy if exists "site_assets_public_read" on storage.objects;
create policy "site_assets_public_read"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'site-assets');

drop policy if exists "site_assets_authenticated_upload" on storage.objects;
create policy "site_assets_authenticated_upload"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'site-assets');

drop policy if exists "site_assets_authenticated_update" on storage.objects;
create policy "site_assets_authenticated_update"
on storage.objects
for update
to authenticated
using (bucket_id = 'site-assets')
with check (bucket_id = 'site-assets');

drop policy if exists "site_assets_authenticated_delete" on storage.objects;
create policy "site_assets_authenticated_delete"
on storage.objects
for delete
to authenticated
using (bucket_id = 'site-assets');
