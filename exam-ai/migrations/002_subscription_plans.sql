alter table public.exam_accounts
  add column if not exists subscription_plan text
    check (subscription_plan in ('go', 'premium'));
