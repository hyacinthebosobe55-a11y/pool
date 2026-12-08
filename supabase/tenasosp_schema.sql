-- SMART POOL / TENASOSP 2026 — schéma Supabase
-- Exécuter dans Supabase SQL Editor. Les profils sont créés par l'administrateur.
create extension if not exists pgcrypto;

create table if not exists public.schools (
 id uuid primary key default gen_random_uuid(),
 code text unique,
 name text not null unique,
 created_at timestamptz not null default now()
);
create table if not exists public.user_profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 full_name text not null,
 role text not null check (role in ('pool_admin','school_head')),
 school_id uuid references public.schools(id),
 created_at timestamptz not null default now(),
 constraint school_head_requires_school check (role <> 'school_head' or school_id is not null)
);
create table if not exists public.ten_centers (
 id uuid primary key default gen_random_uuid(),
 code text not null unique,
 name text not null,
 location text,
 created_at timestamptz not null default now()
);
create table if not exists public.ten_candidates (
 id uuid primary key default gen_random_uuid(),
 matricule text unique,
 full_name text not null,
 sex text check (sex in ('F','M')),
 birth_date date,
 birth_place text,
 school_id uuid not null references public.schools(id),
 center_id uuid references public.ten_centers(id),
 participation text not null default 'En attente' check (participation in ('En attente','Présent','Absent')),
 result_status text not null default 'En attente' check (result_status in ('En attente','Réussi avant délibération','Réussi après délibération','Échec')),
 percentage numeric(5,2) check (percentage is null or (percentage >= 0 and percentage <= 100)),
 choice1 text, choice2 text, choice3 text,
 created_by uuid references auth.users(id),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.ten_assignments (
 id uuid primary key default gen_random_uuid(),
 center_id uuid not null references public.ten_centers(id) on delete cascade,
 full_name text not null,
 role text not null check (role in ('Chef de centre','Secrétaire de centre','Surveillant')),
 contact text,
 created_at timestamptz not null default now()
);
create table if not exists public.ten_publications (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 published_at timestamptz not null default now(),
 published_by uuid references auth.users(id),
 is_published boolean not null default false
);

create or replace function public.current_pool_role()
returns text language sql stable security definer set search_path=public
as $$ select role from public.user_profiles where user_id=auth.uid() $$;
create or replace function public.is_pool_admin()
returns boolean language sql stable security definer set search_path=public
as $$ select coalesce(public.current_pool_role()='pool_admin',false) $$;
create or replace function public.manages_school(target_school uuid)
returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.user_profiles where user_id=auth.uid() and role='school_head' and school_id=target_school) $$;

alter table public.schools enable row level security;
alter table public.user_profiles enable row level security;
alter table public.ten_centers enable row level security;
alter table public.ten_candidates enable row level security;
alter table public.ten_assignments enable row level security;
alter table public.ten_publications enable row level security;

drop policy if exists "schools_read_authenticated" on public.schools;
create policy "schools_read_authenticated" on public.schools for select to authenticated using (true);
drop policy if exists "schools_admin_manage" on public.schools;
create policy "schools_admin_manage" on public.schools for all to authenticated using (public.is_pool_admin()) with check (public.is_pool_admin());

drop policy if exists "profile_read_self_or_admin" on public.user_profiles;
create policy "profile_read_self_or_admin" on public.user_profiles for select to authenticated using (user_id=auth.uid() or public.is_pool_admin());
drop policy if exists "profile_admin_manage" on public.user_profiles;
create policy "profile_admin_manage" on public.user_profiles for all to authenticated using (public.is_pool_admin()) with check (public.is_pool_admin());

drop policy if exists "centers_read_authenticated" on public.ten_centers;
create policy "centers_read_authenticated" on public.ten_centers for select to authenticated using (true);
drop policy if exists "centers_admin_manage" on public.ten_centers;
create policy "centers_admin_manage" on public.ten_centers for all to authenticated using (public.is_pool_admin()) with check (public.is_pool_admin());

drop policy if exists "candidates_read_authorized" on public.ten_candidates;
create policy "candidates_read_authorized" on public.ten_candidates for select to authenticated using (public.is_pool_admin() or public.manages_school(school_id));
drop policy if exists "candidates_school_insert" on public.ten_candidates;
create policy "candidates_school_insert" on public.ten_candidates for insert to authenticated with check (public.is_pool_admin() or public.manages_school(school_id));
drop policy if exists "candidates_school_update" on public.ten_candidates;
create policy "candidates_school_update" on public.ten_candidates for update to authenticated using (public.is_pool_admin() or public.manages_school(school_id)) with check (public.is_pool_admin() or public.manages_school(school_id));
drop policy if exists "candidates_admin_delete" on public.ten_candidates;
create policy "candidates_admin_delete" on public.ten_candidates for delete to authenticated using (public.is_pool_admin());

drop policy if exists "assignments_read_authenticated" on public.ten_assignments;
create policy "assignments_read_authenticated" on public.ten_assignments for select to authenticated using (true);
drop policy if exists "assignments_admin_manage" on public.ten_assignments;
create policy "assignments_admin_manage" on public.ten_assignments for all to authenticated using (public.is_pool_admin()) with check (public.is_pool_admin());

drop policy if exists "publications_read_published" on public.ten_publications;
create policy "publications_read_published" on public.ten_publications for select to authenticated using (is_published or public.is_pool_admin());
drop policy if exists "publications_admin_manage" on public.ten_publications;
create policy "publications_admin_manage" on public.ten_publications for all to authenticated using (public.is_pool_admin()) with check (public.is_pool_admin());

-- Le total par centre/école est calculé sans saisie manuelle :
create or replace view public.ten_center_school_counts as
select c.id as center_id, c.code as center_code, c.name as center_name,
       s.id as school_id, s.name as school_name,
       count(t.id) as total_candidates,
       count(t.id) filter (where t.sex='F') as girls,
       count(t.id) filter (where t.sex='M') as boys
from public.ten_centers c
cross join public.schools s
left join public.ten_candidates t on t.center_id=c.id and t.school_id=s.id
group by c.id,c.code,c.name,s.id,s.name;
