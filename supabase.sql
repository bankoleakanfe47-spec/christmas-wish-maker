create table if not exists cards (
  id text primary key,
  data jsonb not null,
  status text not null default 'pending',
  checkout_id text,
  event_id text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
-- Lock the table: only the server (service key) can read or write it.
alter table cards enable row level security;
