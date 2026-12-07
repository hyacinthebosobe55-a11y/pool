-- SMART POOL MALUKU 4 — Schéma Supabase / PostgreSQL
create extension if not exists pgcrypto;
create table if not exists public.profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 full_name text not null default '',
 role text not null default 'consultation' check (role in ('administrateur','chef_pool','secretariat','personnel','pedagogique','statistiques','inspecteur')),
 active boolean not null default true, created_at timestamptz not null default now()
);
create table if not exists public.schools (id uuid primary key default gen_random_uuid(), code text unique not null, name text not null, regime text, location text, created_at timestamptz not null default now());
create table if not exists public.students (id uuid primary key default gen_random_uuid(), matricule text unique, full_name text not null, sex text check (sex in ('F','M')), school_id uuid references public.schools(id) on delete set null, school_label text, class_name text, option_name text, created_at timestamptz not null default now());
create table if not exists public.staff (id uuid primary key default gen_random_uuid(), matricule text, full_name text not null, sex text check (sex in ('F','M')), role text not null, school_id uuid references public.schools(id) on delete set null, school_label text, service_name text, created_at timestamptz not null default now());
create table if not exists public.exam_centers (id uuid primary key default gen_random_uuid(), code text unique not null, name text not null, address text, exam_session text, created_at timestamptz not null default now());
create table if not exists public.exam_assignments (id uuid primary key default gen_random_uuid(), center_id uuid references public.exam_centers(id) on delete cascade, center_code text, center_name text, person_name text not null, role text not null check (role in ('Surveillant','Conseiller COSP','Chef de centre','Secrétaire de centre')), sex text check (sex in ('F','M')), origin text, created_at timestamptz not null default now());
create index if not exists students_school_idx on public.students(school_id);
create index if not exists staff_school_idx on public.staff(school_id);
create index if not exists exam_assignments_center_idx on public.exam_assignments(center_id);
create or replace function public.current_pool_role() returns text language sql stable security definer set search_path=public as $$ select role from public.profiles where user_id=auth.uid() and active=true limit 1 $$;
create or replace function public.is_pool_admin() returns boolean language sql stable security definer set search_path=public as $$ select coalesce(public.current_pool_role() in ('administrateur','chef_pool'),false) $$;
alter table public.profiles enable row level security;
alter table public.schools enable row level security;
alter table public.students enable row level security;
alter table public.staff enable row level security;
alter table public.exam_centers enable row level security;
alter table public.exam_assignments enable row level security;
drop policy if exists "profile_read_self_or_admin" on public.profiles;
create policy "profile_read_self_or_admin" on public.profiles for select to authenticated using (user_id=auth.uid() or public.is_pool_admin());
drop policy if exists "profile_admin_manage" on public.profiles;
create policy "profile_admin_manage" on public.profiles for all to authenticated using (public.is_pool_admin()) with check (public.is_pool_admin());
do $$ declare t text; begin foreach t in array array['schools','students','staff','exam_centers','exam_assignments'] loop
 execute format('drop policy if exists "pool_read_active" on public.%I',t);
 execute format('create policy "pool_read_active" on public.%I for select to authenticated using (public.current_pool_role() is not null)',t);
 execute format('drop policy if exists "pool_admin_write" on public.%I',t);
 execute format('create policy "pool_admin_write" on public.%I for all to authenticated using (public.is_pool_admin()) with check (public.is_pool_admin())',t);
end loop; end $$;
-- Après création du premier utilisateur dans Authentication > Users :
-- insert into public.profiles(user_id,full_name,role) values ('UUID_AUTH_USER','Administrateur général','administrateur');
-- Ne jamais mettre la clé service_role dans le navigateur.
