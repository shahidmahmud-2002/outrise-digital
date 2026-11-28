alter table public.job_applications
  add column phone text, add column role_level text, add column experience_level text,
  add column expected_salary text, add column notice_period text, add column source text,
  add column cv_key text;
insert into storage.buckets (id, name, public, file_size_limit)
values ('hiring-cvs', 'hiring-cvs', false, 3145728)
on conflict (id) do nothing;
