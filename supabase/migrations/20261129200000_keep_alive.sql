create table public.keep_alive_pings (
  id smallint primary key default 1 check (id = 1),
  last_ping_at timestamptz not null default now()
);

alter table public.keep_alive_pings enable row level security;

create function public.keep_alive() returns timestamptz
language sql
security definer
set search_path = public
as $$
  insert into public.keep_alive_pings (id, last_ping_at) values (1, now())
  on conflict (id) do update set last_ping_at = excluded.last_ping_at
  returning last_ping_at;
$$;

revoke execute on function public.keep_alive() from public;
grant execute on function public.keep_alive() to anon;
