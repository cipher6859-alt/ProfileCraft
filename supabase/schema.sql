-- ProfileCraft — Reference Database Schema (Phase 3B)
--
-- This file DOCUMENTS the verified structure of `public.published_portfolios`.
-- Do NOT run this file to wipe or recreate an existing production table.
-- To apply the hardened GitHub identity RLS policies to an existing table, use:
--   supabase/migrations/20261225_github_identity_rls.sql

create table if not exists public.published_portfolios (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  slug text not null,
  github_login text not null,
  payload jsonb not null,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint published_portfolios_slug_format
    check (slug ~ '^[a-z0-9]([a-z0-9-]{0,37}[a-z0-9])?$'),
  constraint published_portfolios_payload_size_limit
    check (octet_length(payload::text) <= 65536),
  constraint published_portfolios_payload_object
    check (jsonb_typeof(payload) = 'object')
);

create unique index if not exists published_portfolios_slug_lower_idx
  on public.published_portfolios (lower(slug));

create unique index if not exists published_portfolios_owner_id_idx
  on public.published_portfolios (owner_id);

alter table public.published_portfolios enable row level security;

-- Helper returning the authenticated user's verified GitHub login from
-- `auth.identities` (server-managed OAuth identity, NOT client-editable user_metadata).
-- Reads `user_name` first and `preferred_username` second (never `login`).
-- Note: `i.user_id` is Supabase Auth's system column on `auth.identities`;
-- `public.published_portfolios` uses `owner_id`.
create or replace function public.current_github_login()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select lower(
    nullif(
      coalesce(
        nullif(btrim(i.identity_data->>'user_name'), ''),
        nullif(btrim(i.identity_data->>'preferred_username'), '')
      ),
      ''
    )
  )
  from auth.identities as i
  where i.user_id = auth.uid()
    and i.provider = 'github'
  order by i.updated_at desc nulls last, i.created_at desc nulls last
  limit 1;
$$;

revoke all on function public.current_github_login() from public;
grant execute on function public.current_github_login() to authenticated;

-- RLS Policies:
-- 1. Anyone (anon or authenticated) can read published portfolios.
-- 2. Authenticated owners can read their own unpublished/published portfolio.
-- 3. Authenticated owners can insert/update ONLY if slug, github_login, and
--    payload.identity.username match their verified GitHub OAuth login.
-- 4. Authenticated owners can delete only their own row.

drop policy if exists "Public can read published portfolios" on public.published_portfolios;
create policy "Public can read published portfolios"
  on public.published_portfolios
  for select
  to anon, authenticated
  using (is_published = true);

drop policy if exists "Owners can read own portfolio" on public.published_portfolios;
create policy "Owners can read own portfolio"
  on public.published_portfolios
  for select
  to authenticated
  using (auth.uid() = owner_id);

drop policy if exists "Owners can insert verified GitHub portfolio" on public.published_portfolios;
create policy "Owners can insert verified GitHub portfolio"
  on public.published_portfolios
  for insert
  to authenticated
  with check (
    auth.uid() = owner_id
    and public.current_github_login() is not null
    and lower(slug) = public.current_github_login()
    and lower(coalesce(github_login, '')) = public.current_github_login()
    and lower(coalesce(payload->'identity'->>'username', '')) = public.current_github_login()
  );

drop policy if exists "Owners can update verified GitHub portfolio" on public.published_portfolios;
create policy "Owners can update verified GitHub portfolio"
  on public.published_portfolios
  for update
  to authenticated
  using (auth.uid() = owner_id)
  with check (
    auth.uid() = owner_id
    and public.current_github_login() is not null
    and lower(slug) = public.current_github_login()
    and lower(coalesce(github_login, '')) = public.current_github_login()
    and lower(coalesce(payload->'identity'->>'username', '')) = public.current_github_login()
  );

drop policy if exists "Owners can delete own portfolio" on public.published_portfolios;
create policy "Owners can delete own portfolio"
  on public.published_portfolios
  for delete
  to authenticated
  using (auth.uid() = owner_id);
