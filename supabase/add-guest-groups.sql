-- Run once in the Supabase SQL editor: allows "family" and "friend" as a guest's side.
-- Existing guests are not changed.
begin;
alter table public.guests drop constraint if exists guests_side_check;
alter table public.guests add constraint guests_side_check
  check (side in ('bride','groom','both','family','friend'));
commit;
