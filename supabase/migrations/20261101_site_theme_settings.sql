-- Store configurable visual theme values in site settings.
alter table public.site_settings
  add column if not exists theme jsonb not null default '{"background":"#fff9fe","primary":"#d98fc7","accent":"#9d8bd2","text":"#554a69","surface":"#ffffff","font":"Manrope","radius":"24","decorations":true}'::jsonb;
