-- Run once in the Supabase SQL editor of the wedding project. Safe to run again. Deletes nothing.
begin;

-- Deleting a guest in the dashboard now only marks the row, so it can be restored with its replies.
alter table public.guests add column if not exists deleted_at timestamptz;

-- Second lock on top of Row Level Security: the public API roles get no access to these tables at all.
alter table public.guests enable row level security;
alter table public.guest_events enable row level security;
revoke all on public.guests, public.guest_events from anon, authenticated;

commit;
