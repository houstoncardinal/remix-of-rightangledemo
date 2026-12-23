-- =============================================================================
-- Right Angle Solutions website: database schema (Supabase / Postgres)
--
-- Apply once, either:
--   • Supabase dashboard › SQL Editor › New query › paste this file › Run, or
--   • give this file to Lovable and ask it to apply the schema.
-- Safe to run again: everything is "if not exists" / "on conflict do nothing".
--
-- Security: Row Level Security is ON for every table, with NO policies for
-- the public roles (anon, authenticated). The browser's publishable key can't
-- read or write anything here. Only the website's server, using the secret
-- (service-role) key, can, and every write goes through its validation,
-- rate limits and upload scanning first.
--
-- Each table keeps the full record in `data` (jsonb), so the site's code and
-- this schema can't drift apart, plus readable generated columns for
-- browsing, filtering and exporting in the Supabase table editor.
-- =============================================================================

-- Keeps updated_at current on every change.
create or replace function public.ras_touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- -----------------------------------------------------------------------------
-- Settings, counters and single records (site settings, review decisions…)
-- -----------------------------------------------------------------------------
create table if not exists public.app_state (
  key        text primary key,
  value      jsonb not null,
  version    text not null default gen_random_uuid()::text,
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Website review: edits marked on the site (/site-review and review mode)
-- -----------------------------------------------------------------------------
create table if not exists public.review_edits (
  id           text primary key,
  data         jsonb not null,
  version      text not null default gen_random_uuid()::text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  number       text generated always as (data->>'number') stored,
  status       text generated always as (data->>'status') stored,
  kind         text generated always as (data->>'kind') stored,
  page_path    text generated always as (data->>'path') stored,
  page_title   text generated always as (data->'context'->>'pageTitle') stored,
  page_url     text generated always as (data->'context'->>'url') stored,
  section      text generated always as (data->'context'->>'section') stored,
  element      text generated always as (data->'context'->>'element') stored,
  marked_text  text generated always as (data->'context'->>'text') stored,
  summary      text generated always as (data->'context'->>'summary') stored,
  note         text generated always as (data->>'body') stored,
  author       text generated always as (data->>'by') stored,
  source       text generated always as (coalesce(data->>'source', 'review')) stored,
  device       text generated always as (data->'spot'->>'device') stored,
  screenshot   text generated always as (data->>'shot') stored,
  submitted_at text generated always as (data->>'at') stored
);
create index if not exists review_edits_page_idx on public.review_edits (page_path);
create index if not exists review_edits_status_idx on public.review_edits (status);

-- -----------------------------------------------------------------------------
-- Forms and support
-- -----------------------------------------------------------------------------
create table if not exists public.form_submissions (
  id           text primary key,
  data         jsonb not null,
  version      text not null default gen_random_uuid()::text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  number       text generated always as (data->>'number') stored,
  form         text generated always as (data->>'form') stored,
  status       text generated always as (data->>'status') stored,
  email        text generated always as (data->'fields'->>'email') stored,
  page         text generated always as (data->>'page') stored,
  submitted_at text generated always as (data->>'createdAt') stored
);
create index if not exists form_submissions_form_idx on public.form_submissions (form);

create table if not exists public.support_tickets (
  id           text primary key,
  data         jsonb not null,
  version      text not null default gen_random_uuid()::text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  number       text generated always as (data->>'number') stored,
  subject      text generated always as (data->>'subject') stored,
  status       text generated always as (data->>'status') stored,
  priority     text generated always as (data->>'priority') stored,
  email        text generated always as (data->>'email') stored,
  submitted_at text generated always as (data->>'createdAt') stored
);

-- -----------------------------------------------------------------------------
-- Careers
-- -----------------------------------------------------------------------------
create table if not exists public.jobs (
  id         text primary key,
  data       jsonb not null,
  version    text not null default gen_random_uuid()::text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  slug       text generated always as (data->>'slug') stored,
  title      text generated always as (data->>'title') stored,
  status     text generated always as (data->>'status') stored,
  division   text generated always as (data->>'division') stored,
  city       text generated always as (data->>'city') stored,
  state      text generated always as (data->>'state') stored
);

create table if not exists public.job_applications (
  id           text primary key,
  data         jsonb not null,
  version      text not null default gen_random_uuid()::text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  number       text generated always as (data->>'number') stored,
  job_title    text generated always as (data->>'jobTitle') stored,
  first_name   text generated always as (data->>'firstName') stored,
  last_name    text generated always as (data->>'lastName') stored,
  email        text generated always as (data->>'email') stored,
  stage        text generated always as (data->>'stage') stored,
  submitted_at text generated always as (data->>'createdAt') stored
);
create index if not exists job_applications_job_idx on public.job_applications ((data->>'jobId'));

-- -----------------------------------------------------------------------------
-- Blog
-- -----------------------------------------------------------------------------
create table if not exists public.blog_posts (
  id         text primary key,
  data       jsonb not null,
  version    text not null default gen_random_uuid()::text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  slug       text generated always as (data->>'slug') stored,
  title      text generated always as (data->>'title') stored,
  status     text generated always as (data->>'status') stored,
  category   text generated always as (data->>'category') stored,
  publish_at text generated always as (data->>'publishAt') stored
);

create table if not exists public.blog_media (
  id         text primary key,
  data       jsonb not null,
  version    text not null default gen_random_uuid()::text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  name       text generated always as (data->>'name') stored,
  type       text generated always as (data->>'type') stored
);

-- -----------------------------------------------------------------------------
-- Analytics (one row per day) and form rate limits
-- -----------------------------------------------------------------------------
create table if not exists public.analytics_days (
  id         text primary key,
  data       jsonb not null,
  version    text not null default gen_random_uuid()::text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  views      text generated always as (data->>'views') stored,
  visitors   text generated always as (data->>'visitors') stored
);

create table if not exists public.rate_limits (
  id         text primary key,
  data       jsonb not null,
  version    text not null default gen_random_uuid()::text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Uploaded files (résumés, blog images, review screenshots): the bytes live
-- in the private "private-files" Storage bucket, the details here.
-- -----------------------------------------------------------------------------
create table if not exists public.stored_files (
  key          text primary key,
  meta         jsonb not null default '{}'::jsonb,
  size         bigint not null default 0,
  content_type text,
  created_at   timestamptz not null default now()
);

insert into storage.buckets (id, name, public, file_size_limit)
values ('private-files', 'private-files', false, 15728640)
on conflict (id) do nothing;

-- -----------------------------------------------------------------------------
-- Triggers + Row Level Security on everything
-- -----------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array[
    'review_edits', 'form_submissions', 'support_tickets', 'jobs',
    'job_applications', 'blog_posts', 'blog_media', 'analytics_days', 'rate_limits'
  ] loop
    execute format('drop trigger if exists %I_touch on public.%I', t, t);
    execute format(
      'create trigger %I_touch before update on public.%I
         for each row execute function public.ras_touch_updated_at()', t, t);
  end loop;

  foreach t in array array[
    'app_state', 'review_edits', 'form_submissions', 'support_tickets', 'jobs',
    'job_applications', 'blog_posts', 'blog_media', 'analytics_days', 'rate_limits',
    'stored_files'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('alter table public.%I force row level security', t);
    execute format('revoke all on table public.%I from anon, authenticated', t);
  end loop;
end $$;

drop trigger if exists app_state_touch on public.app_state;
create trigger app_state_touch before update on public.app_state
  for each row execute function public.ras_touch_updated_at();

-- storage.objects already has Row Level Security on; with no policies for
-- anon/authenticated, files in "private-files" are reachable only through
-- the website's own server routes.
