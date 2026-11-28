create table public.job_applications (
  id uuid primary key,
  role text not null,
  name text not null,
  email text not null,
  experience text not null,
  resume text not null,
  created_at timestamptz not null
);
create index applications_by_date on public.job_applications (created_at, id);
alter table public.job_applications enable row level security;
revoke all on public.job_applications from public, anon, authenticated;
grant select on public.job_applications to authenticated;
grant select, insert, update on public.job_applications to service_role;
create policy applications_admin_read on public.job_applications for select to authenticated
  using ((select public.is_admin()));
