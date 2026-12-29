-- ============================================================================
-- ASHUGANJ eFOOTBALL COMMUNITY — ULTRA-MAX SECURITY SUPABASE SCHEMA
-- Run this entire script inside Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. PROFILES TABLE
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  player_name text not null check (char_length(player_name) between 2 and 50),
  efootball_user_id text not null unique check (char_length(efootball_user_id) between 4 and 30),
  device_name text not null check (char_length(device_name) between 2 and 60),
  email text not null unique,
  avatar_url text,
  title_badge text not null default 'Club Player' check (char_length(title_badge) <= 30),
  role text not null default 'member' check (role in ('member', 'captain', 'admin')),
  created_at timestamptz not null default now()
);

-- 2. TOURNAMENTS TABLE (Solo, UCL, Knockout, BID)
create table if not exists public.tournaments (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 3 and 80),
  format text not null check (format in ('solo', 'ucl', 'knockout', 'bid')),
  status text not null default 'upcoming' check (status in ('upcoming', 'live', 'completed')),
  max_players int not null default 16 check (max_players between 2 and 128),
  rules_summary text not null default '' check (char_length(rules_summary) <= 500),
  budget_or_prize text not null default '' check (char_length(budget_or_prize) <= 100),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 3. MATCHES TABLE (With Admin Approval Workflow & 5-Match Pair Cap)
create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  home_player_id uuid not null references public.profiles(id) on delete cascade,
  away_player_id uuid not null references public.profiles(id) on delete cascade,
  home_goals int not null check (home_goals between 0 and 30),
  away_goals int not null check (away_goals between 0 and 30),
  competition text not null default 'Club League' check (char_length(competition) between 2 and 60),
  tournament_id uuid references public.tournaments(id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  submitted_by uuid not null references public.profiles(id) on delete cascade,
  approved_by uuid references public.profiles(id) on delete set null,
  played_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint different_players check (home_player_id <> away_player_id)
);

-- 4. UID CHANGE REQUESTS (Requires Admin Approval)
create table if not exists public.uid_change_requests (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.profiles(id) on delete cascade,
  current_uid text not null,
  requested_uid text not null check (char_length(requested_uid) between 4 and 30),
  reason text not null default '' check (char_length(reason) <= 200),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 5. CLUB ANNOUNCEMENTS
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 100),
  body text not null check (char_length(body) between 5 and 600),
  badge text not null default 'OFFICIAL NOTICE' check (char_length(badge) <= 30),
  is_pinned boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 6. IMMUTABLE SECURITY AUDIT LOGS
create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  target_table text not null,
  target_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- SECURITY HELPER FUNCTIONS & TRIGGERS
-- ============================================================================

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Auto-create profile on signup; role is ALWAYS forced to 'member'
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, player_name, efootball_user_id, device_name, email, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'player_name'), ''), 'Player'),
    coalesce(nullif(trim(new.raw_user_meta_data->>'efootball_user_id'), ''), 'EFC-' || substr(new.id::text, 1, 8)),
    coalesce(nullif(trim(new.raw_user_meta_data->>'device_name'), ''), 'Mobile Device'),
    new.email,
    'member'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Block non-admins from changing role, efootball_user_id, email, or title_badge
create or replace function public.guard_profile_sensitive_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    if new.role is distinct from old.role then
      raise exception 'Unauthorized role escalation blocked';
    end if;
    if new.efootball_user_id is distinct from old.efootball_user_id then
      raise exception 'eFootball User ID can only be changed after Admin approval';
    end if;
    if new.email is distinct from old.email then
      raise exception 'Email cannot be modified directly';
    end if;
    if new.title_badge is distinct from old.title_badge then
      raise exception 'Title badge is managed by Admin';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_profile on public.profiles;
create trigger trg_guard_profile
before update on public.profiles
for each row execute function public.guard_profile_sensitive_columns();

-- Enforce MAX 5 matches between any two players (unordered pair)
create or replace function public.enforce_max_5_matches_pair()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  pair_count int;
begin
  -- Count non-rejected matches between this exact pair
  select count(*) into pair_count
  from public.matches
  where status in ('pending', 'approved')
    and (
      (home_player_id = new.home_player_id and away_player_id = new.away_player_id)
      or
      (home_player_id = new.away_player_id and away_player_id = new.home_player_id)
    );

  if pair_count >= 5 then
    raise exception 'Maximum 5 matches limit reached between these two players';
  end if;

  -- Non-admins can only submit as 'pending' and must be one of the players
  if not public.is_admin() then
    new.status := 'pending';
    new.approved_by := null;
    if new.submitted_by <> auth.uid() or (new.home_player_id <> auth.uid() and new.away_player_id <> auth.uid()) then
      raise exception 'You can only submit your own matches';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_enforce_max_5_matches on public.matches;
create trigger trg_enforce_max_5_matches
before insert on public.matches
for each row execute function public.enforce_max_5_matches_pair();

-- ============================================================================
-- ENABLE & FORCE ROW LEVEL SECURITY (RLS) ON EVERY TABLE
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.tournaments enable row level security;
alter table public.matches enable row level security;
alter table public.uid_change_requests enable row level security;
alter table public.announcements enable row level security;
alter table public.audit_logs enable row level security;

alter table public.profiles force row level security;
alter table public.tournaments force row level security;
alter table public.matches force row level security;
alter table public.uid_change_requests force row level security;
alter table public.announcements force row level security;
alter table public.audit_logs force row level security;

-- PROFILES POLICIES
-- Authenticated club members can view squad profiles (name, avatar, uid, device)
create policy "profiles_auth_read"
  on public.profiles for select
  using (auth.uid() is not null);

create policy "profiles_update_own_or_admin"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

-- MATCHES POLICIES
create policy "matches_auth_read"
  on public.matches for select
  using (
    auth.uid() is not null and (
      status = 'approved'
      or submitted_by = auth.uid()
      or home_player_id = auth.uid()
      or away_player_id = auth.uid()
      or public.is_admin()
    )
  );

create policy "matches_auth_insert"
  on public.matches for insert
  with check (auth.uid() is not null and submitted_by = auth.uid());

create policy "matches_admin_update"
  on public.matches for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "matches_admin_delete"
  on public.matches for delete
  using (public.is_admin());

-- UID CHANGE REQUESTS POLICIES
create policy "uid_req_read_own_or_admin"
  on public.uid_change_requests for select
  using (player_id = auth.uid() or public.is_admin());

create policy "uid_req_insert_own"
  on public.uid_change_requests for insert
  with check (player_id = auth.uid() and status = 'pending');

create policy "uid_req_admin_update"
  on public.uid_change_requests for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "uid_req_admin_delete"
  on public.uid_change_requests for delete
  using (public.is_admin());

-- ANNOUNCEMENTS POLICIES
create policy "announcements_auth_read"
  on public.announcements for select
  using (auth.uid() is not null);

create policy "announcements_admin_write"
  on public.announcements for all
  using (public.is_admin())
  with check (public.is_admin());

-- TOURNAMENTS POLICIES
create policy "tournaments_auth_read"
  on public.tournaments for select
  using (auth.uid() is not null);

create policy "tournaments_admin_write"
  on public.tournaments for all
  using (public.is_admin())
  with check (public.is_admin());

-- AUDIT LOGS POLICIES (Append-only for Admin)
create policy "audit_admin_read"
  on public.audit_logs for select
  using (public.is_admin());

create policy "audit_admin_insert"
  on public.audit_logs for insert
  with check (public.is_admin() and actor_id = auth.uid());

-- ============================================================================
-- STORAGE BUCKET FOR PLAYER AVATARS (Max 2MB, Images Only)
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

create policy "avatars_public_read"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "avatars_user_upload_own"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "avatars_user_update_own"
  on storage.objects for update
  using (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "avatars_user_delete_own"
  on storage.objects for delete
  using (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
