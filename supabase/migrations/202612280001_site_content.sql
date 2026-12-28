begin;

create schema if not exists site_private;
revoke all on schema site_private from public;

create table if not exists site_private.site_content (
  section text primary key check (section in (
    'home', 'about', 'images', 'contact', 'teams', 'cslClasses',
    'upcomingEvents', 'pastEvents', 'resources', 'footer'
  )),
  value jsonb not null check (jsonb_typeof(value) in ('object', 'array')),
  version integer not null default 1 check (version > 0),
  updated_at timestamptz not null default now()
);

revoke all on table site_private.site_content from public;
alter table site_private.site_content enable row level security;

commit;
