create table if not exists public.exam_results (
  user_sub text not null,
  attempt_id uuid not null,
  bank text not null,
  score smallint not null check (score >= 0 and score <= total),
  total smallint not null check (total between 1 and 20),
  created_at timestamptz not null default now(),
  primary key (user_sub, attempt_id)
);
create index if not exists exam_results_history on public.exam_results(user_sub, created_at desc);
alter table public.exam_results enable row level security;
revoke all on public.exam_results from anon, authenticated;
grant select, insert on public.exam_results to service_role;