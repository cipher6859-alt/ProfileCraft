-- ProfileCraft — Phase 3B Final Security Migration
-- File: supabase/migrations/20261225_github_identity_rls.sql
--
-- PURPOSE:
--   Enforce GitHub identity ownership on the existing `public.published_portfolios`
--   table at the database (RLS) layer using `auth.identities` rather than
--   client-editable `user_metadata`.
--
-- VERIFIED DATABASE COLUMNS:
--   - owner_id       (ownership column referencing auth.users.id)
--   - github_login   (verified GitHub username)
--   - slug
--   - payload
--   - is_published
--   - updated_at     (maintained by the existing timestamp trigger/function)
--
-- VERIFIED GITHUB OAUTH IDENTITY (`auth.identities.identity_data`):
--   - user_name            (checked first)
--   - preferred_username   (checked second)
--   - Does not depend on `login` (confirmed NULL for GitHub OAuth rows)
--
-- SAFETY:
--   - Preserves all existing records.
--   - Does NOT drop, truncate, or recreate `public.published_portfolios`.
--   - Does NOT add or remove columns.
--   - Does NOT create duplicate timestamp functions or triggers.
--   - Idempotent and safe to rerun inside a single transaction.

begin;

-- 1. Ensure RLS is enabled on the existing table (safe if already enabled).
alter table public.published_portfolios enable row level security;

-- 2. Ensure case-insensitive uniqueness on slug (preserves existing rows).
create unique index if not exists published_portfolios_slug_lower_idx
  on public.published_portfolios (lower(slug));

-- 3. Additive validation constraints (only added if missing; NOT VALID avoids
--    failing on any legacy rows while still enforcing on every new INSERT/UPDATE).
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'published_portfolios_slug_format'
      and conrelid = 'public.published_portfolios'::regclass
  ) then
    alter table public.published_portfolios
      add constraint published_portfolios_slug_format
      check (slug ~ '^[a-z0-9]([a-z0-9-]{0,37}[a-z0-9])?$') not valid;
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'published_portfolios_payload_size_limit'
      and conrelid = 'public.published_portfolios'::regclass
  ) then
    alter table public.published_portfolios
      add constraint published_portfolios_payload_size_limit
      check (octet_length(payload::text) <= 65536) not valid;
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'published_portfolios_payload_object'
      and conrelid = 'public.published_portfolios'::regclass
  ) then
    alter table public.published_portfolios
      add constraint published_portfolios_payload_object
      check (jsonb_typeof(payload) = 'object') not valid;
  end if;
end
$$;

-- 4. Server-side verified GitHub login helper.
--    Reads `auth.identities.identity_data` (`user_name` first, then
--    `preferred_username`). Does not read `login` or `user_metadata`.
--    Note: `i.user_id` is Supabase Auth's system column on `auth.identities`;
--    `public.published_portfolios` uses `owner_id`.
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

-- 5. Remove the original permissive policies before creating hardened replacements.
drop policy if exists "Read published portfolios" on public.published_portfolios;
drop policy if exists "Owners can insert portfolios" on public.published_portfolios;
drop policy if exists "Owners can update portfolios" on public.published_portfolios;
drop policy if exists "Owners can delete portfolios" on public.published_portfolios;

-- Also drop the replacement policy names so this migration is safe to rerun.
drop policy if exists "Public can read published portfolios" on public.published_portfolios;
drop policy if exists "Owners can read own portfolio" on public.published_portfolios;
drop policy if exists "Owners can insert verified GitHub portfolio" on public.published_portfolios;
drop policy if exists "Owners can update verified GitHub portfolio" on public.published_portfolios;
drop policy if exists "Owners can delete own portfolio" on public.published_portfolios;

-- 6. Hardened replacement RLS policies.

-- Public visitors (and signed-in users) can only read published portfolios.
create policy "Public can read published portfolios"
  on public.published_portfolios
  for select
  to anon, authenticated
  using (is_published = true);

-- Authenticated owners can read their own portfolios, including unpublished ones.
create policy "Owners can read own portfolio"
  on public.published_portfolios
  for select
  to authenticated
  using (auth.uid() = owner_id);

-- Only authenticated owners with a verified GitHub identity can insert.
-- slug, github_login, and payload.identity.username must all match the verified login.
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

-- Only authenticated owners with a verified GitHub identity can update.
-- Ownership and verified login match are enforced on the updated row as well.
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

-- Only authenticated owners can delete their own portfolios.
create policy "Owners can delete own portfolio"
  on public.published_portfolios
  for delete
  to authenticated
  using (auth.uid() = owner_id);

commit;
