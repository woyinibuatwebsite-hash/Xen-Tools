create table public.xen_apk_backups (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 vault jsonb not null check (jsonb_typeof(vault)='object' and vault ?& array['salt','iv','box'] and octet_length(vault::text)<=5000000),
 saved_at timestamptz not null default now()
);
alter table public.xen_apk_backups enable row level security;
revoke all on table public.xen_apk_backups from public, anon, authenticated;
grant select,insert,update on public.xen_apk_backups to authenticated;
create policy xen_apk_owner on public.xen_apk_backups for all to authenticated
 using ((select auth.uid())=owner_id) with check ((select auth.uid())=owner_id);
