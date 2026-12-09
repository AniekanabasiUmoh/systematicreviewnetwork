-- Preserve the entire existing roster by default. Staff can hide profiles
-- reversibly while Fortune confirms current membership.
alter table public.team_members
  add column if not exists is_public boolean not null default true;

drop policy if exists "public reads team members" on public.team_members;
create policy "public reads team members"
  on public.team_members for select to anon, authenticated
  using (is_public = true);

-- Staff must still be able to see and restore hidden profiles.
create policy "staff reads all team members"
  on public.team_members for select to authenticated
  using (public.is_staff());
