drop table if exists public.simulated_posts;

create table public.platform_posts (
  telly_post_id text not null,
  platform text not null check (platform in ('Instagram', 'Facebook')),
  platform_post_id text not null,
  permalink text,
  published_at timestamptz not null default now(),
  edited_at timestamptz,
  removed_at timestamptz,
  primary key (telly_post_id, platform)
);

alter table public.platform_posts enable row level security;
