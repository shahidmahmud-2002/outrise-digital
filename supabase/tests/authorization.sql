-- Run using psql with an administrative connection against a disposable local database.
begin;

insert into auth.users (id, email)
values ('0cf7e834-1665-42c6-8e97-7e4632bda84e', 'outrise-rls-admin@example.test'),
       ('e210bc32-5061-4b3e-9dcb-da8238fce77b', 'outrise-rls-member@example.test');
insert into public.profiles (id, role)
values ('0cf7e834-1665-42c6-8e97-7e4632bda84e', 'admin'),
       ('e210bc32-5061-4b3e-9dcb-da8238fce77b', 'member');

set local role anon;
do $$
begin
  if exists (select from public.blog_posts where not published) then raise exception 'Anonymous draft access'; end if;
  if not exists (select from public.services where slug = 'meta-ads') then raise exception 'Published service unavailable'; end if;
  begin
    perform id from public.leads limit 1;
    raise exception 'Anonymous lead access';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.capture_lead('{}', gen_random_uuid(), null);
    raise exception 'Anonymous capture RPC access';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;

set local role service_role;
do $$
declare payload jsonb := '{"mode":"consultation","full_name":"Test","business_name":"QA Business","phone":"01555555555","email":"qa@example.test","industry":"Other","services":["meta-ads"],"budget":"Below $500","challenge":"Isolated integration test","source":"/book-consultation"}';
declare key uuid := 'e9b1156a-d129-4f9e-85a6-3a578bbe493b';
declare first_lead uuid;
declare saved uuid;
declare inserted boolean;
begin
  select id, created into first_lead, inserted from public.capture_lead(payload, key, now() + interval '7 days');
  if first_lead is null or inserted is not true then raise exception 'Capture did not create lead'; end if;
  select id, created into saved, inserted from public.capture_lead(payload, key, now() + interval '7 days');
  if saved is distinct from first_lead or inserted is not false then raise exception 'Capture is not idempotent'; end if;
  if not exists (select from public.consultation_requests where lead_id = first_lead and status = 'Requested' and scheduled_at is null)
    then raise exception 'New consultation is not pending'; end if;
  if not public.consume_rate_limit('outrise-rls-test', 1, 300) or public.consume_rate_limit('outrise-rls-test', 1, 300)
    then raise exception 'Rate limit failed'; end if;
end;
$$;
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', 'e210bc32-5061-4b3e-9dcb-da8238fce77b', true);
do $$
begin
  if public.is_admin() then raise exception 'Member elevated to admin'; end if;
  if exists (select from public.leads) then raise exception 'Member lead access'; end if;
  if exists (select from public.blog_posts where not published) then raise exception 'Member draft access'; end if;
  begin
    update public.profiles set role = 'admin' where id = auth.uid();
    raise exception 'Member can edit role';
  exception when insufficient_privilege then null;
  end;
end;
$$;

select set_config('request.jwt.claim.sub', '0cf7e834-1665-42c6-8e97-7e4632bda84e', true);
do $$
declare booking public.consultation_requests;
begin
  if not public.is_admin() then raise exception 'Admin role not recognized'; end if;
  select b.* into strict booking from public.consultation_requests b join public.leads l on b.lead_id = l.id
    where l.request_key = 'e9b1156a-d129-4f9e-85a6-3a578bbe493b';
  if not public.update_consultation(booking.id, 'Approved', booking.preferred_at, 'QA approval', booking.updated_at)
    then raise exception 'Admin approval failed'; end if;
  if not exists (select from public.leads where id = booking.lead_id and status = 'Consultation Scheduled')
    then raise exception 'Approval did not update lead'; end if;
  if not exists (select from public.admin_activity_logs where entity_id = booking.id::text)
    then raise exception 'Approval not audited'; end if;
  if not exists (select from public.blog_posts where not published) then raise exception 'Admin cannot see drafts'; end if;
end;
$$;
reset role;
rollback;
