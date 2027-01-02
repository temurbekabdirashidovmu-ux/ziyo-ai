-- Apply once after 001-003. Keep the existing order flow for both subscriptions.
begin;
set local lock_timeout = '4s';
create table public.exam_diamonds (
 user_sub text primary key references public.exam_accounts(user_sub) on delete cascade,
 balance integer not null default 0 check(balance>=0),
 revision integer not null default 0,
 owned text[] not null default '{}',
 outfit jsonb not null default '{}'
);
create table public.exam_diamond_log (
 user_sub text not null references public.exam_diamonds(user_sub) on delete cascade,
 revision integer not null, item text not null, change integer not null check(change<>0),
 source text, created_at timestamptz not null default now(),
 local_day date generated always as ((created_at at time zone 'Asia/Tashkent')::date) stored,
 primary key(user_sub,revision)
);
create unique index exam_diamond_lessons on public.exam_diamond_log(user_sub,local_day,source) where item='lesson';
create unique index exam_diamond_orders on public.exam_diamond_log(source) where item='pack';
alter table public.exam_diamonds enable row level security;
alter table public.exam_diamond_log enable row level security;
revoke all on public.exam_diamonds, public.exam_diamond_log from public,anon,authenticated;
grant select,insert,update on public.exam_diamonds to service_role;
grant select,insert on public.exam_diamond_log to service_role;
-- All writers lock the account before updating the wallet.
create function public.exam_diamond_award() returns trigger language plpgsql security invoker set search_path='' as $$
declare
 lesson text; award int; rev int; d date := (new.created_at at time zone 'Asia/Tashkent')::date;
begin
 lesson:=regexp_replace(new.bank,'^Fox [0-9]+ · ','');
 perform 1 from public.exam_accounts where user_sub=new.user_sub for update;
 if not found then return new; end if;
 if (select count(*) from public.exam_diamond_log where user_sub=new.user_sub and item='lesson' and local_day=d)>=3
    or exists(select 1 from public.exam_diamond_log where user_sub=new.user_sub and item='lesson' and local_day=d and source=lesson) then return new; end if;
 award:=case when new.score=6 then 5 else 3 end;
 insert into public.exam_diamonds as w(user_sub,balance,revision) values(new.user_sub,award,1)
 on conflict(user_sub) do update set balance=w.balance+award,revision=w.revision+1 returning revision into rev;
 insert into public.exam_diamond_log(user_sub,revision,item,change,source,created_at)
 values(new.user_sub,rev,'lesson',award,lesson,new.created_at);
 return new;
end $$;
revoke execute on function public.exam_diamond_award() from public,anon,authenticated;
grant execute on function public.exam_diamond_award() to service_role;
create trigger exam_diamond_result after insert on public.exam_results for each row
 when (new.total=6 and new.score in (5,6) and new.bank ~ '^Fox ([1-9]|10) · [^·]+ · ([1-9]|10)$')
 execute function public.exam_diamond_award();

-- One committed snapshot contains the balance, owned goods and day counters.
create function public.exam_diamond_wallet(p_sub text,p_generation uuid) returns jsonb
language sql stable security invoker set search_path='' as $$
 select jsonb_build_object(
 'balance',coalesce(w.balance,0),'revision',coalesce(w.revision,0),'owned',coalesce(w.owned,'{}'),
 'outfit',coalesce(w.outfit,'{}'),'until',a.premium_until,'plan',a.subscription_plan,
 'today',coalesce((select jsonb_agg(jsonb_build_object('lesson',source,'value',change)) from public.exam_diamond_log
    where user_sub=a.user_sub and item='lesson' and local_day=(now() at time zone 'Asia/Tashkent')::date),'[]'),
 'history',coalesce((select jsonb_agg(row_to_json(t) order by revision desc) from
  (select revision,item,change,created_at from public.exam_diamond_log where user_sub=a.user_sub order by revision desc limit 20)t),'[]'))
 from public.exam_accounts a left join public.exam_diamonds w using(user_sub)
 where a.user_sub=p_sub and a.session_generation=p_generation
$$;

-- Only the server role supplies catalog entries. Require the quoted revision on every action.
create function public.exam_diamond_use(p_sub text,p_generation uuid,p_revision int,p_action text,p_item text,p_kind text,p_cost int)
returns text language plpgsql security invoker set search_path='' as $$
declare
 a public.exam_accounts%rowtype; w public.exam_diamonds%rowtype; rev int; expires timestamptz;
begin
 select * into a from public.exam_accounts where user_sub=p_sub and session_generation=p_generation for update;
 if not found then return 'account'; end if;
 insert into public.exam_diamonds(user_sub) values(p_sub) on conflict do nothing;
 select * into w from public.exam_diamonds where user_sub=p_sub for update;
 if w.revision is distinct from p_revision then return 'changed'; end if;
 if p_kind not in ('go','sky','avatar','title','frame','practice') or p_item is null or p_cost is null or p_cost<1 then return 'invalid'; end if;
 if p_action in ('wear','off') then
   if not(p_item=any(w.owned)) or p_kind in ('go','practice') then return 'invalid'; end if;
   update public.exam_diamonds set revision=revision+1,outfit=case when p_action='off' then outfit-p_kind else outfit||jsonb_build_object(p_kind,p_item) end where user_sub=p_sub;
   return 'ok';
 end if;
 if p_action is distinct from 'buy' then return 'invalid'; end if;
 if p_item=any(w.owned) then return 'owned'; end if;
 if w.balance<p_cost then return 'low'; end if;
 if p_kind='go' then
   if p_item<>'go30' or p_cost<>1500 then return 'invalid'; end if;
   if a.premium_until>now() and coalesce(a.subscription_plan,'premium')<>'go' then return 'premium'; end if;
   if exists(select 1 from public.exam_orders where user_sub=p_sub and state in ('draft','pending') and plan in ('go','premium')) then return 'pending'; end if;
   expires:=greatest(a.premium_until,now())+interval '30 days';
   update public.exam_accounts set premium_until=expires,subscription_plan='go' where user_sub=p_sub;
 else
   w.owned:=array_append(w.owned,p_item);
   if p_kind<>'practice' then w.outfit:=w.outfit||jsonb_build_object(p_kind,p_item); end if;
 end if;
 update public.exam_diamonds set balance=balance-p_cost,revision=revision+1,owned=w.owned,outfit=w.outfit where user_sub=p_sub returning revision into rev;
 insert into public.exam_diamond_log(user_sub,revision,item,change) values(p_sub,rev,p_item,-p_cost);
 return 'ok';
end $$;
revoke execute on function public.exam_diamond_wallet(text,uuid),public.exam_diamond_use(text,uuid,int,text,text,text,int) from public,anon,authenticated;
grant execute on function public.exam_diamond_wallet(text,uuid),public.exam_diamond_use(text,uuid,int,text,text,text,int) to service_role;

alter table public.exam_orders drop constraint exam_orders_plan_check;
alter table public.exam_orders add constraint exam_orders_plan_check check (
 plan in ('go','premium') or
 (plan='gem100' and amount_uzs=14900) or (plan='gem400' and amount_uzs=54900) or
 (plan='gem900' and amount_uzs=109900) or (plan='gem1500' and amount_uzs=169900));
create or replace function public.exam_review_order(p_id uuid, p_approve boolean)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  purchase public.exam_orders%rowtype;
  customer public.exam_accounts%rowtype;
  expires timestamptz;
  gems int; rev int;
begin
  select * into purchase from public.exam_orders where id=p_id;
  if not found then return false; end if;

  select * into customer from public.exam_accounts where user_sub=purchase.user_sub for update;
  if not found then return false; end if;

  select * into purchase from public.exam_orders where id=p_id and state='pending' for update;
  if not found then return false; end if;

  if not p_approve then
    update public.exam_orders set state='rejected' where id=p_id;
    return true;
  end if;

  if purchase.plan not in ('go','premium') then
    gems:=case purchase.plan when 'gem100' then 100 when 'gem400' then 400 when 'gem900' then 900 when 'gem1500' then 1500 end;
    if gems is null then return false; end if;
    insert into public.exam_diamonds as w(user_sub,balance,revision) values(purchase.user_sub,gems,1)
      on conflict(user_sub) do update set balance=w.balance+gems,revision=w.revision+1 returning revision into rev;
    insert into public.exam_diamond_log(user_sub,revision,item,change,source) values(purchase.user_sub,rev,'pack',gems,purchase.id::text);
    update public.exam_orders set state='approved' where id=p_id;
    return true;
  end if;

  if purchase.plan='go' and customer.premium_until>now() and coalesce(customer.subscription_plan,'premium')='premium' then
    return false;
  end if;

  expires := now() + interval '30 days';
  if customer.premium_until>now() and coalesce(customer.subscription_plan,'premium')=purchase.plan then
    expires := customer.premium_until + interval '30 days';
  end if;
  update public.exam_accounts set subscription_plan=purchase.plan,premium_until=expires where user_sub=purchase.user_sub;
  update public.exam_orders set state='approved',approved_until=expires where id=p_id;
  return true;
end;
$$;
revoke execute on function public.exam_review_order(uuid,boolean) from public, anon, authenticated;
grant execute on function public.exam_review_order(uuid,boolean) to service_role;


notify pgrst, 'reload schema';
commit;
