alter table public.exam_accounts
  add column if not exists session_generation uuid not null default gen_random_uuid();

grant delete on public.exam_results, public.exam_accounts to service_role;

create or replace function public.exam_delete_account(p_sub text, p_generation uuid)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
begin
  perform 1 from public.exam_accounts
   where user_sub = p_sub and session_generation = p_generation for update;
  if not found then return false; end if;

  delete from public.exam_results where user_sub = p_sub;
  delete from public.exam_accounts where user_sub = p_sub;
  return true;
end;
$$;

create or replace function public.exam_save_result(p_sub text, p_generation uuid, p_attempt uuid, p_bank text, p_score smallint, p_total smallint)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
begin
  perform 1 from public.exam_accounts
   where user_sub = p_sub and session_generation = p_generation for update;
  if not found then return false; end if;

  insert into public.exam_results (user_sub, attempt_id, bank, score, total)
  values (p_sub, p_attempt, p_bank, p_score, p_total)
  on conflict (user_sub, attempt_id) do nothing;
  return true;
end;
$$;

revoke execute on function public.exam_delete_account(text, uuid) from public, anon, authenticated;
revoke execute on function public.exam_save_result(text, uuid, uuid, text, smallint, smallint) from public, anon, authenticated;
grant execute on function public.exam_delete_account(text, uuid) to service_role;
grant execute on function public.exam_save_result(text, uuid, uuid, text, smallint, smallint) to service_role;
