-- Run once in the Supabase SQL editor of the wedding project. Safe to run again.
-- Adds a separate "group" for each guest (friend, family, relative, other) next to their side.
begin;

alter table public.guests add column if not exists guest_group text not null default 'other';

-- For a short time "family" and "friend" were saved as the side. Move those to the new column.
update public.guests set guest_group = side, side = 'both' where side in ('family', 'friend');

alter table public.guests drop constraint if exists guests_side_check;
alter table public.guests add constraint guests_side_check
  check (side in ('bride', 'groom', 'both'));

alter table public.guests drop constraint if exists guests_guest_group_check;
alter table public.guests add constraint guests_guest_group_check
  check (guest_group in ('friend', 'family', 'relative', 'other'));

commit;
