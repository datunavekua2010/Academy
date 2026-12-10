create or replace function public.child_account_reserve(p_request uuid, p_parent uuid, p_username text, p_name text, p_relationship text, p_notice_version text, p_declared boolean, p_consented boolean)
returns table(child_id uuid, internal_email text, state text)
language plpgsql
security definer
set search_path to ''
as $function$
declare prior academy_private.managed_child_accounts%rowtype; new_id uuid; new_email text;
begin
  if p_request is null or p_username is null or p_username !~ '^[a-z0-9_]{4,24}$' or p_name is null or p_name<>btrim(p_name) or length(p_name) not between 1 and 100 or p_relationship is null or p_relationship not in ('parent','legal_guardian') or p_declared is distinct from true or p_consented is distinct from true or p_notice_version is null then raise exception 'Unavailable'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('child-account:'||p_request::text,0));
  perform academy_private.child_lock_parent(p_parent);
  perform 1 from academy_private.child_account_settings where singleton and enabled and current_notice=p_notice_version for share;
  if not found then raise exception 'Unavailable'; end if;
  select * into prior from academy_private.managed_child_accounts where request_id=p_request;
  if found then
   if prior.parent_id<>p_parent or prior.username<>p_username or prior.display_name<>p_name or prior.relationship<>p_relationship or prior.notice_version<>p_notice_version then raise exception 'Unavailable'; end if;
   return query select prior.child_id,prior.internal_email,prior.state;return;
  end if;
  if (select count(*) from academy_private.managed_child_accounts m where m.parent_id = p_parent and m.state in ('reserved','claimed','ready','active')) >= 4 then
   raise exception 'Unavailable';
  end if;
  new_id:=gen_random_uuid();
  new_email:='child:'||new_id::text;
  insert into academy_private.managed_child_accounts(request_id,parent_id,child_id,username,internal_email,display_name,relationship,notice_version,state) values(p_request,p_parent,new_id,p_username,new_email,p_name,p_relationship,p_notice_version,'reserved');
  return query select new_id,new_email,'reserved'::text;
end; $function$;

comment on column academy_private.managed_child_accounts.internal_email is 'Stable non-deliverable identifier for a managed child account (child:<uuid>). Not an email address; no mailbox exists.';

revoke all on function public.child_account_reserve(uuid, uuid, text, text, text, text, boolean, boolean) from public;
revoke execute on function public.child_account_reserve(uuid, uuid, text, text, text, text, boolean, boolean) from anon;
grant execute on function public.child_account_reserve(uuid, uuid, text, text, text, text, boolean, boolean) to service_role;
