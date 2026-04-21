-- LaFriends Tiers: Supabase schema
-- Run this in Supabase SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  tiers jsonb not null default '{}'::jsonb,
  peaks jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint players_name_not_empty check (length(trim(name)) > 0)
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_players_updated_at on public.players;
create trigger trg_players_updated_at
before update on public.players
for each row
execute function public.set_updated_at();

alter table public.players enable row level security;

-- RLS policies (safe default: only authenticated users can read/write)
drop policy if exists "players_select_authenticated" on public.players;
create policy "players_select_authenticated"
on public.players
for select
to authenticated
using (true);

drop policy if exists "players_insert_authenticated" on public.players;
create policy "players_insert_authenticated"
on public.players
for insert
to authenticated
with check (true);

drop policy if exists "players_update_authenticated" on public.players;
create policy "players_update_authenticated"
on public.players
for update
to authenticated
using (true)
with check (true);

drop policy if exists "players_delete_authenticated" on public.players;
create policy "players_delete_authenticated"
on public.players
for delete
to authenticated
using (true);

create index if not exists idx_players_updated_at on public.players (updated_at desc);
