begin;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('member', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin')
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

create table public.services (
  slug text primary key check (length(slug) <= 100 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index services_public_order_idx on public.services(sort_order) where published;

create table public.blog_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (length(slug) <= 100 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(name) between 1 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (length(slug) <= 100 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category_id uuid references public.blog_categories(id) on delete set null,
  title text not null,
  excerpt text not null,
  body text not null,
  cover_url text not null default '',
  cover_alt text not null default '',
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (not published or published_at is not null)
);
create index blog_posts_public_date_idx on public.blog_posts(published_at desc) where published;
create index blog_posts_category_idx on public.blog_posts(category_id);

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index faqs_public_order_idx on public.faqs(sort_order) where published;

create table public.site_settings (
  id text primary key default 'site' check (id = 'site'),
  data jsonb not null default '{}' check (jsonb_typeof(data) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.seo_metadata (
  path text primary key check (path ~ '^/[a-z0-9/-]*$' and length(path) <= 200),
  title text not null default '',
  description text not null default '',
  social_image text not null default '',
  no_index boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null unique,
  label text not null,
  alt text not null default '',
  mime_type text not null check (mime_type in ('image/png', 'image/jpeg', 'image/webp', 'image/avif')),
  bytes integer not null check (bytes between 1 and 5242880),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  request_key uuid not null unique,
  full_name text not null,
  business_name text not null,
  phone text not null,
  email text not null,
  website_url text not null default '',
  facebook_url text not null default '',
  industry text not null,
  services text[] not null check (cardinality(services) between 1 and 20),
  budget text not null,
  challenge text not null,
  message text not null default '',
  consent_at timestamptz not null default now(),
  source text not null,
  kind text not null check (kind in ('audit', 'contact', 'service', 'consultation')),
  status text not null default 'New' check (status in ('New', 'Contacted', 'Qualified', 'Consultation Scheduled', 'Proposal Sent', 'Converted', 'Closed')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index leads_recent_idx on public.leads(created_at desc);
create index leads_status_recent_idx on public.leads(status, created_at desc);
create index leads_email_idx on public.leads(lower(email));

create table public.consultation_requests (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null unique references public.leads(id) on delete cascade,
  preferred_at timestamptz not null,
  scheduled_at timestamptz,
  time_zone text not null default 'Asia/Dhaka',
  status text not null default 'Requested' check (status in ('Requested', 'Approved', 'Rescheduled', 'Completed', 'Cancelled')),
  notes text not null default '',
  calendar_provider text,
  calendar_event_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status not in ('Approved', 'Rescheduled', 'Completed') or scheduled_at is not null)
);
create index consultation_status_recent_idx on public.consultation_requests(status, created_at desc);
create unique index consultation_scheduled_slot_idx on public.consultation_requests(scheduled_at) where status in ('Approved', 'Rescheduled');

create table public.admin_activity_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  entity text not null,
  entity_id text not null,
  action text not null check (action in ('INSERT', 'UPDATE', 'DELETE')),
  created_at timestamptz not null default now()
);
create index admin_logs_recent_idx on public.admin_activity_logs(created_at desc);

create table public.rate_limit_buckets (
  bucket_key text primary key check (length(bucket_key) between 16 and 128),
  window_started timestamptz not null,
  hits integer not null check (hits > 0)
);
create index rate_limit_age_idx on public.rate_limit_buckets(window_started);

create function public.touch_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create function public.log_admin_activity() returns trigger language plpgsql security definer set search_path = '' as $$
declare entity jsonb;
begin
  if auth.uid() is null then return null; end if;
  if TG_OP = 'DELETE' then entity := to_jsonb(old); else entity := to_jsonb(new); end if;
  insert into public.admin_activity_logs(actor_id, entity, entity_id, action)
    values (auth.uid(), TG_TABLE_NAME, coalesce(entity->>'id', entity->>'slug', entity->>'path'), TG_OP);
  return null;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['profiles','leads','consultation_requests','services','blog_posts','blog_categories','faqs','media_assets','site_settings','seo_metadata'] loop
    execute format('create trigger touch_updated_at before update on public.%I for each row execute function public.touch_updated_at()', t);
  end loop;
  foreach t in array array['leads','consultation_requests','services','blog_posts','blog_categories','faqs','media_assets','site_settings','seo_metadata'] loop
    execute format('create trigger audit_admin after insert or update or delete on public.%I for each row execute function public.log_admin_activity()', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy admins_manage on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', t);
    execute format('revoke all on table public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on table public.%I to authenticated', t);
  end loop;
end;
$$;

alter table public.profiles enable row level security;
alter table public.admin_activity_logs enable row level security;
alter table public.rate_limit_buckets enable row level security;
revoke all on public.profiles, public.admin_activity_logs, public.rate_limit_buckets from anon, authenticated;
grant select on public.profiles, public.admin_activity_logs to authenticated;
create policy profiles_own on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy logs_admin on public.admin_activity_logs for select to authenticated using ((select public.is_admin()));
grant select on public.services, public.blog_posts, public.blog_categories, public.faqs, public.site_settings, public.seo_metadata to anon;
create policy public_services on public.services for select to anon, authenticated using (published);
create policy public_posts on public.blog_posts for select to anon, authenticated using (published and published_at <= now());
create policy public_categories on public.blog_categories for select to anon, authenticated using (
  exists (select 1 from public.blog_posts as post where post.category_id = blog_categories.id and post.published and post.published_at <= now())
);
create policy public_faqs on public.faqs for select to anon, authenticated using (published);
create policy public_settings on public.site_settings for select to anon, authenticated using (true);
create policy public_seo on public.seo_metadata for select to anon, authenticated using (true);

create function public.consume_rate_limit(p_key text, p_max integer, p_window_seconds integer)
returns boolean language plpgsql security definer set search_path = '' as $$
declare total integer;
declare expiration timestamptz := clock_timestamp() - make_interval(secs => p_window_seconds);
begin
  insert into public.rate_limit_buckets as bucket(bucket_key, window_started, hits)
  values (p_key, clock_timestamp(), 1)
  on conflict (bucket_key) do update set
    window_started = case when bucket.window_started <= expiration then clock_timestamp() else bucket.window_started end,
    hits = case when bucket.window_started <= expiration then 1 else least(bucket.hits, p_max) + 1 end
  returning hits into total;
  return total <= p_max;
end;
$$;
revoke all on function public.consume_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_rate_limit(text, integer, integer) to service_role;

create function public.capture_lead(p_input jsonb, p_request_key uuid, p_preferred_at timestamptz)
returns table(id uuid, created boolean) language plpgsql security definer set search_path = '' as $$
declare lead_id uuid;
declare selected_slugs text[] := array(select jsonb_array_elements_text(p_input->'services'));
begin
  if p_input->>'mode' = 'consultation' and (p_preferred_at is null or p_preferred_at <= now()) then
    raise exception 'A future preferred time is required';
  end if;
  if exists (select 1 from unnest(selected_slugs) as input(slug)
             where not exists (select 1 from public.services as service where service.slug = input.slug and service.published)) then
    raise exception using errcode = '22023', message = 'Selected service unavailable';
  end if;

  insert into public.leads as lead (request_key, full_name, business_name, phone, email, website_url, facebook_url, industry, services, budget, challenge, message, source, kind)
  values (p_request_key, p_input->>'full_name', p_input->>'business_name', p_input->>'phone', p_input->>'email',
    coalesce(p_input->>'website_url',''), coalesce(p_input->>'facebook_url',''), p_input->>'industry', selected_slugs,
    p_input->>'budget', p_input->>'challenge', coalesce(p_input->>'message',''), p_input->>'source', p_input->>'mode')
  on conflict (request_key) do nothing
  returning lead.id into lead_id;

  if lead_id is null then
    return query select lead.id, false from public.leads as lead where lead.request_key = p_request_key;
  else
    if p_input->>'mode' = 'consultation' then
      insert into public.consultation_requests(lead_id, preferred_at) values (lead_id, p_preferred_at);
    end if;
    return query select lead_id, true;
  end if;
end;
$$;

revoke all on function public.capture_lead(jsonb, uuid, timestamptz) from public, anon, authenticated;
grant execute on function public.capture_lead(jsonb, uuid, timestamptz) to service_role;

create function public.update_consultation(p_id uuid, p_status text, p_scheduled_at timestamptz, p_notes text, p_expected timestamptz)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare request public.consultation_requests;
begin
  if not (select public.is_admin()) then raise insufficient_privilege; end if;
  select * into request from public.consultation_requests where id = p_id for update;
  if not found or request.updated_at is distinct from p_expected then return false; end if;
  if p_status in ('Approved', 'Rescheduled') and
     (p_scheduled_at is null or (p_scheduled_at <= now() and (p_scheduled_at is distinct from request.scheduled_at or p_status is distinct from request.status))) then
    raise exception using errcode = '22023', message = 'A future scheduled time is required';
  end if;
  update public.consultation_requests set status = p_status, scheduled_at = p_scheduled_at, notes = p_notes where id = p_id;
  if p_status in ('Approved', 'Rescheduled') then
    update public.leads set status = 'Consultation Scheduled' where id = request.lead_id and status in ('New','Contacted','Qualified');
  elsif p_status in ('Requested', 'Cancelled') then
    update public.leads set status = 'Contacted' where id = request.lead_id and status = 'Consultation Scheduled';
  end if;
  return true;
end;
$$;
revoke all on function public.update_consultation(uuid, text, timestamptz, text, timestamptz) from public, anon;
grant execute on function public.update_consultation(uuid, text, timestamptz, text, timestamptz) to authenticated;

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
  values ('site-media', 'site-media', true, 5242880, array['image/png','image/jpeg','image/webp','image/avif'])
  on conflict (id) do nothing;
create policy admin_site_media on storage.objects for all to authenticated
  using (bucket_id = 'site-media' and (select public.is_admin()))
  with check (bucket_id = 'site-media' and (select public.is_admin()));

commit;
