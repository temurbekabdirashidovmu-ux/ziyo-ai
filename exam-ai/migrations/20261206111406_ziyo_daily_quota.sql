create table public.exam_ziyo_usage (
  user_sub text primary key references public.exam_accounts(user_sub) on delete cascade,
  usage_day date not null,
  used integer not null check (used between 0 and 30)
);

alter table public.exam_ziyo_usage enable row level security;
revoke all on public.exam_ziyo_usage from public, anon, authenticated;
grant select, insert, update on public.exam_ziyo_usage to service_role;

create function public.exam_ziyo_quota(
  p_sub text, p_generation uuid, p_action text, p_reserved_day date default null
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  tariff text;
  paid_until timestamptz;
  today date := (now() at time zone 'Asia/Tashkent')::date;
  used_count integer := 0;
  daily_limit integer;
begin
  select subscription_plan, premium_until into tariff, paid_until
  from public.exam_accounts where user_sub = p_sub and session_generation = p_generation for update;
  if not found then return jsonb_build_object('state','auth'); end if;

  if p_action = 'refund' then
    update public.exam_ziyo_usage set used = greatest(0, used-1)
    where user_sub = p_sub and usage_day = p_reserved_day;
    return jsonb_build_object('state','refunded');
  end if;

  if paid_until is null or paid_until <= now() then return jsonb_build_object('state','paid'); end if;
  tariff := coalesce(tariff,'premium');
  daily_limit := case when tariff = 'go' then 10 else 30 end;
  select coalesce((select used from public.exam_ziyo_usage where user_sub = p_sub and usage_day = today),0) into used_count;

  if p_action = 'reserve' then
    if used_count >= daily_limit then
      return jsonb_build_object('state','limit','remaining',0,'limit',daily_limit,'day',today,'plan',tariff);
    end if;
    used_count := used_count + 1;
    insert into public.exam_ziyo_usage (user_sub, usage_day, used) values (p_sub,today,used_count)
      on conflict (user_sub) do update set usage_day = excluded.usage_day, used = excluded.used;
  end if;

  return jsonb_build_object('state','ok','remaining',greatest(0,daily_limit-used_count),'limit',daily_limit,'day',today,'plan',tariff);
end;
$$;

revoke execute on function public.exam_ziyo_quota(text,uuid,text,date) from public, anon, authenticated;
grant execute on function public.exam_ziyo_quota(text,uuid,text,date) to service_role;
