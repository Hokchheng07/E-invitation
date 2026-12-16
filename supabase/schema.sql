-- Run once in the Supabase SQL editor.
create table if not exists public.guests (
  id uuid primary key,
  slug text not null unique,
  display_name text not null,
  side text not null default 'both' check (side in ('bride','groom','both')),
  guest_group text not null default 'other' check (guest_group in ('friend','family','relative','other')),
  invite_style text not null default 'A' check (invite_style in ('A','B','C')),
  party_max int not null default 2,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists public.guest_events (
  id uuid primary key,
  guest_id uuid not null references public.guests(id) on delete cascade,
  type text not null check (type in ('viewed','rsvp_yes','rsvp_no','gift_reported')),
  party_size int,
  message text check (char_length(message) <= 500),
  created_at timestamptz not null default now()
);
create index if not exists guest_events_guest_id_idx on public.guest_events(guest_id);

-- The app talks to these tables only from the server with the service-role key.
-- Row Level Security on, with no public policies, so the anon key cannot read guest lists.
alter table public.guests enable row level security;
alter table public.guest_events enable row level security;
revoke all on public.guests, public.guest_events from anon, authenticated;
