create table public.exam_weekly_progress (
  user_sub text not null references public.exam_accounts(user_sub) on delete cascade,
  pack_id text not null check (pack_id in ('mixed','english','german','uzbek','math')),
  progress jsonb not null,
  primary key (user_sub, pack_id)
);

alter table public.exam_weekly_progress enable row level security;
revoke all on public.exam_weekly_progress from public, anon, authenticated;
grant select, insert, update on public.exam_weekly_progress to service_role;

create function public.exam_save_weekly_progress(
  p_sub text, p_generation uuid, p_pack text, p_previous integer, p_progress jsonb
)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  saved jsonb;
begin
  perform 1 from public.exam_accounts
  where user_sub = p_sub and session_generation = p_generation for update;
  if not found then return false; end if;

  select progress into saved from public.exam_weekly_progress
  where user_sub = p_sub and pack_id = p_pack;

  if p_previous not between 0 and 6
    or coalesce(jsonb_array_length(saved->'days'), 0) <> p_previous
    or jsonb_array_length(p_progress->'days') is distinct from p_previous + 1
  then return false; end if;

  insert into public.exam_weekly_progress (user_sub, pack_id, progress)
  values (p_sub, p_pack, p_progress)
  on conflict (user_sub, pack_id) do update set progress = excluded.progress;
  return true;
end;
$$;

revoke execute on function public.exam_save_weekly_progress(text, uuid, text, integer, jsonb) from public, anon, authenticated;
grant execute on function public.exam_save_weekly_progress(text, uuid, text, integer, jsonb) to service_role;
