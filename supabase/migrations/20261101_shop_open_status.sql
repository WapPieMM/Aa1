-- Add persistent shop availability status for the public site.
alter table public.site_settings
  add column if not exists is_open boolean not null default true;

update public.site_settings
set is_open = true
where is_open is null;
