create table if not exists public.lol_app_state (
  id text primary key,
  matches jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.lol_app_state enable row level security;

drop policy if exists "lol_app_state_public_read" on public.lol_app_state;
create policy "lol_app_state_public_read"
on public.lol_app_state
for select
to anon
using (true);

drop policy if exists "lol_app_state_public_write" on public.lol_app_state;
create policy "lol_app_state_public_write"
on public.lol_app_state
for insert
to anon
with check (true);

drop policy if exists "lol_app_state_public_update" on public.lol_app_state;
create policy "lol_app_state_public_update"
on public.lol_app_state
for update
to anon
using (true)
with check (true);
