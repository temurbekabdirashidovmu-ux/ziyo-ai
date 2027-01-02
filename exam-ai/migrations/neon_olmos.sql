-- Standalone Neon database only. No changes to the existing account database.
begin;
create schema olmos;
revoke all on schema olmos from public;
create table olmos.wallet (
 uid text primary key, balance integer not null default 0 check(balance>=0),
 rev int not null default 0, owned text[] not null default '{}',
 outfit jsonb not null default '{}', pending_go jsonb
);
create table olmos.ledger (
 uid text references olmos.wallet on delete cascade, revision int, item text not null,
 change integer not null check(change<>0), source text, created_at timestamptz not null default now(),
 day date generated always as ((created_at at time zone 'Asia/Tashkent')::date) stored,
 primary key(uid,revision)
);
create unique index daily_lessons on olmos.ledger(uid,day,source) where item='lesson';
create unique index credited_once on olmos.ledger(source) where item='pack';
create table olmos.orders (
 id uuid primary key default gen_random_uuid(), uid text not null references olmos.wallet on delete cascade,
 plan text not null, amount_uzs int not null,
 check ((plan='gem100' and amount_uzs=14900) or (plan='gem400' and amount_uzs=54900)
     or (plan='gem900' and amount_uzs=109900) or (plan='gem1500' and amount_uzs=169900)),
 recipient_key text not null, state text not null default 'draft'
 check(state in ('draft','pending','approved','rejected','cancelled')),
 receipt text check(receipt ~ '^[A-Z0-9]{5,64}$'), created_at timestamptz not null default now()
);
create unique index active_order on olmos.orders(uid) where state in ('draft','pending');
create unique index used_receipt on olmos.orders(receipt) where state in ('pending','approved');
create index order_history on olmos.orders(uid,created_at desc);
create table olmos.receipts (receipt text primary key, ref text unique not null);
revoke all on all tables in schema olmos from public;

-- The web service calls one parameterized procedure for each atomic operation.
create function olmos.run(x jsonb) returns jsonb language plpgsql security definer
set search_path=pg_catalog,olmos,pg_temp as $$
declare
 op text:=x->>'op'; k text:=x->>'uid'; w olmos.wallet%rowtype; o olmos.orders%rowtype;
 i text:=x->>'item'; cat text:=x->>'kind'; price int:=(x->>'cost')::int;
 today date:=(now() at time zone 'Asia/Tashkent')::date;
 r jsonb; lesson text; points int; n int; target timestamptz;
begin
 if op='ready' then return to_jsonb(1); end if;
 if op='queue' or op='history' then
   return coalesce((select jsonb_agg(to_jsonb(t)-'uid' order by t.created_at desc)
   from (select * from olmos.orders where case when op='queue' then state='pending' else uid=k end
     order by created_at desc limit case when op='queue' then 100 else 10 end) t),'[]');
 end if;
 if op='reserve' then
   insert into olmos.receipts values (x->>'receipt',x->>'ref') on conflict do nothing;
   return to_jsonb(exists(select 1 from olmos.receipts where receipt=x->>'receipt' and ref=x->>'ref'));
 end if;
 if op='release' then
   delete from olmos.receipts where ref=x->>'ref' and receipt=x->>'receipt';
   return to_jsonb(true);
 end if;
 if op='approve' or op='reject' then
   select uid into k from olmos.orders where id=(x->>'id')::uuid;
   if not found then return to_jsonb(false); end if;
 end if;
 if k is null or k !~ '^[0-9a-f]{64}$' then raise exception 'invalid account'; end if;
 if op='remove' then
   delete from olmos.wallet where uid=k;
   return to_jsonb(true);
 end if;
 if op in ('sync','create') then
   insert into olmos.wallet(uid) values(k) on conflict do nothing;
 end if;
 select * into w from olmos.wallet where uid=k for update;
 if not found then return null; end if;
 if op='sync' then
   select count(*) into n from olmos.ledger where uid=k and day=today and item='lesson';
   for r in select value from jsonb_array_elements(x->'lessons') loop
     exit when n>=3;
     lesson:=r->>'name';
     if (r->>'day')::date is distinct from today or lesson is null or (r->>'score') not in ('5','6')
       or exists(select 1 from olmos.ledger where uid=k and item='lesson' and day=today and source=lesson) then continue; end if;
     points:=case when r->>'score'='6' then 5 else 3 end;
     update olmos.wallet set balance=balance+points,rev=rev+1 where uid=k returning * into w;
     insert into olmos.ledger(uid,revision,item,change,source) values(k,w.rev,'lesson',points,lesson);
     n:=n+1;
   end loop;
   return jsonb_build_object('balance',w.balance,'revision',w.rev,'owned',w.owned,'outfit',w.outfit,'pending',w.pending_go,
    'today',coalesce((select jsonb_agg(jsonb_build_object('lesson',source,'value',change) order by revision) from olmos.ledger where uid=k and item='lesson' and day=today),'[]'),
    'history',coalesce((select jsonb_agg(t order by t.revision desc) from
     (select revision,item,change,created_at from olmos.ledger where uid=k order by revision desc limit 20)t),'[]'));
 end if;
 if op='create' then
   if w.pending_go is not null then return null; end if;
   insert into olmos.orders(uid,plan,amount_uzs,recipient_key) values(k,x->>'plan',price,x->>'recipient')
    on conflict do nothing returning * into o;
   if not found then return null; end if;
   return to_jsonb(o)-'uid'-'recipient_key';
 end if;
 if op in ('submit','cancel') then
   select * into o from olmos.orders where uid=k and id=(x->>'id')::uuid and state='draft' for update;
   if not found then return null; end if;
   if op='submit' then
     if not exists(select 1 from olmos.receipts where receipt=x->>'receipt' and ref='gem-'||o.id::text)
      or o.recipient_key<>x->>'recipient' then return null; end if;
     update olmos.orders set state='pending',receipt=x->>'receipt' where id=o.id;
   else
     update olmos.orders set state='cancelled' where id=o.id;
   end if;
   return to_jsonb(true);
 end if;
 if op in ('approve','reject') then
   select * into o from olmos.orders where uid=k and id=(x->>'id')::uuid and state='pending' for update;
   if not found then return to_jsonb(false); end if;
   if op='reject' then
     update olmos.orders set state='rejected' where id=o.id;
     delete from olmos.receipts where ref='gem-'||o.id::text;
   else
     points:=substring(o.plan from 4)::int;
     update olmos.wallet set balance=balance+points,rev=rev+1 where uid=k returning * into w;
     insert into olmos.ledger(uid,revision,item,change,source) values(k,w.rev,'pack',points,o.id::text);
     update olmos.orders set state='approved' where id=o.id;
   end if;
   return to_jsonb(true);
 end if;
 if op='settle' then
   if w.pending_go is null or w.pending_go->>'token' is distinct from x->>'token' then return to_jsonb(false); end if;
   if x->>'result'='conflict' then
     update olmos.wallet set balance=balance+1500,rev=rev+1 where uid=k returning * into w;
     insert into olmos.ledger(uid,revision,item,change) values(k,w.rev,'refund',1500);
   elsif x->>'result' is distinct from 'applied' then raise exception 'unknown resolution'; end if;
   update olmos.wallet set pending_go=null where uid=k;
   return to_jsonb(true);
 end if;
 if op not in ('buy','wear','off') or cat not in ('go','sky','avatar','title','frame','practice')
   or i is null or price is null or price<=0 then return '"invalid"'; end if;
 if w.rev is distinct from (x->>'revision')::int or w.pending_go is not null then return '"changed"'; end if;
 if op in ('wear','off') then
   if not(i=any(w.owned)) or cat in ('go','practice') then return '"invalid"'; end if;
   update olmos.wallet set rev=rev+1,outfit=case when op='off' then outfit-cat else outfit||jsonb_build_object(cat,i) end where uid=k;
   return '"ok"';
 end if;
 if i=any(w.owned) then return '"owned"'; end if;
 if w.balance<price then return '"low"'; end if;
 if cat='go' then
   if price<>1500 or i<>'go30' then return '"invalid"'; end if;
   if (x->>'until')::timestamptz>now() and coalesce(x->>'plan','premium')<>'go' then return '"premium"'; end if;
   target:=date_trunc('milliseconds',greatest((x->>'until')::timestamptz,now())+interval '720 hours');
   w.pending_go:=jsonb_build_object('token',gen_random_uuid(),'target',target,'previous',x->>'until','plan',x->>'plan');
 else
   w.owned:=array_append(w.owned,i);
   if cat<>'practice' then w.outfit:=w.outfit||jsonb_build_object(cat,i); end if;
 end if;
 update olmos.wallet set balance=balance-price,rev=rev+1,owned=w.owned,outfit=w.outfit,pending_go=w.pending_go where uid=k returning * into w;
 insert into olmos.ledger(uid,revision,item,change) values(k,w.rev,i,-price);
 return coalesce(w.pending_go,'"ok"');
end $$;
revoke all on function olmos.run(jsonb) from public;
commit;
