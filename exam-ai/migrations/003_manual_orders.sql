create table if not exists public.exam_orders (
  id uuid primary key default gen_random_uuid(),
  user_sub text not null references public.exam_accounts(user_sub) on delete cascade,
  plan text not null check (plan in ('go','premium')),
  amount_uzs integer not null check (amount_uzs > 0),
  recipient_key text not null,
  state text not null default 'draft' check (state in ('draft','pending','approved','rejected','cancelled')),
  receipt text,
  created_at timestamptz not null default now(),
  approved_until timestamptz
);
create unique index if not exists exam_orders_open on public.exam_orders(user_sub) where state in ('draft','pending');
create unique index if not exists exam_orders_receipt on public.exam_orders(receipt) where state in ('pending','approved');
create index if not exists exam_orders_user on public.exam_orders(user_sub,created_at desc);
create index if not exists exam_orders_pending on public.exam_orders(created_at) where state='pending';

alter table public.exam_orders enable row level security;
revoke all on public.exam_orders from public, anon, authenticated;
grant select, insert, update on public.exam_orders to service_role;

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
