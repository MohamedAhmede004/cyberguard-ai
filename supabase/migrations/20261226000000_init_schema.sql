-- =============================================================================
-- CyberGuard AI - initial schema (Stage 3)
-- Profiles and analyses, both protected by Postgres Row Level Security.
-- Safe to run more than once: every object is created with IF NOT EXISTS or a
-- guarded DO block.
-- Run it in Supabase -> SQL Editor -> New query -> paste -> Run.
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. profiles ---------------------------------------------------------------
-- One row per auth user, created automatically on sign-up.
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null default '',
  avatar_url  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint profiles_full_name_length check (char_length(full_name) <= 80)
);

alter table public.profiles enable row level security;
alter table public.profiles force row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- No delete policy on purpose: the row is removed with the auth user
-- (on delete cascade). Users cannot delete a profile without deleting the account.

-- 2. updated_at helper -------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- 3. create the profile row when an auth user is created ---------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 80))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

revoke all on function public.handle_new_user() from public;

-- 4. enums ------------------------------------------------------------------
do $$
begin
  create type public.analysis_type as enum ('url', 'email', 'call', 'assistant');
exception
  when duplicate_object then null;
end;
$$;

do $$
begin
  create type public.risk_level as enum ('safe', 'suspicious', 'high_risk');
exception
  when duplicate_object then null;
end;
$$;

-- 5. analyses ---------------------------------------------------------------
-- One row per saved check. Audio is never stored: `content` is text only.
create table if not exists public.analyses (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users (id) on delete cascade,
  type             public.analysis_type not null,
  subject          text,
  content          text,
  score            smallint not null check (score between 0 and 100),
  verdict          public.risk_level not null,
  reasons          jsonb not null default '[]'::jsonb check (jsonb_typeof(reasons) = 'array'),
  recommendations  jsonb not null default '[]'::jsonb check (jsonb_typeof(recommendations) = 'array'),
  model            text,
  created_at       timestamptz not null default now(),
  constraint analyses_subject_length check (char_length(coalesce(subject, '')) <= 2048),
  constraint analyses_content_length check (char_length(coalesce(content, '')) <= 20000)
);

alter table public.analyses enable row level security;
alter table public.analyses force row level security;

drop policy if exists "analyses_select_own" on public.analyses;
create policy "analyses_select_own" on public.analyses
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "analyses_insert_own" on public.analyses;
create policy "analyses_insert_own" on public.analyses
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "analyses_delete_own" on public.analyses;
create policy "analyses_delete_own" on public.analyses
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- No update policy: a saved result is immutable. Re-run the check instead.

create index if not exists analyses_user_created_idx on public.analyses (user_id, created_at desc);
create index if not exists analyses_user_type_idx    on public.analyses (user_id, type);
create index if not exists analyses_user_verdict_idx on public.analyses (user_id, verdict);

-- 6. dashboard summary view -------------------------------------------------
-- security_invoker makes the view run with the caller's rights, so the RLS
-- policies above still apply.
create or replace view public.analysis_summary
with (security_invoker = true) as
select
  user_id,
  type,
  verdict,
  count(*)::int as total,
  max(created_at) as last_at
from public.analyses
group by user_id, type, verdict;

-- 7. grants -----------------------------------------------------------------
grant select, insert, update on public.profiles to authenticated;
grant select, insert, delete on public.analyses to authenticated;
grant select on public.analysis_summary to authenticated;
revoke all on public.profiles from anon;
revoke all on public.analyses from anon;
revoke all on public.analysis_summary from anon;

-- 8. sanity checks (run these after the migration) --------------------------
-- expect rowsecurity = true for both tables
-- select tablename, rowsecurity from pg_tables where schemaname = 'public';
-- expect 3 policies on analyses and 3 on profiles
-- select tablename, policyname, cmd from pg_policies where schemaname = 'public' order by tablename;
