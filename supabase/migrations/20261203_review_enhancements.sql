-- Add optional game/service tag and pinned review flag to public.reviews.
alter table public.reviews
  add column if not exists game_name text;

alter table public.reviews
  add column if not exists is_pinned boolean not null default false;
