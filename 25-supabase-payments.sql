create table public.admins (user_id uuid primary key references auth.users on delete cascade);
create function public.is_admin() returns boolean language sql security definer stable set search_path = '' as
$$ select exists(select 1 from public.admins where user_id = auth.uid()) $$;
create table public.plans (id text primary key, name text not null, price int not null, days int);
insert into public.plans values ('trial','Free Trial',0,null), ('monthly','Monthly',199,30), ('yearly','Yearly',2999,365);
create table public.settings (id int primary key check (id = 1), payment_id text not null default '', instructions text not null default '');
insert into public.settings (id) values (1);
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  plan_id text not null references public.plans,
  amount int not null default 0,
  txn_ref text unique check (char_length(txn_ref) between 6 and 50),
  proof_path text,
  status text not null default 'Pending' check (status in ('Pending','Approved','Rejected','Cancelled')),
  starts_at timestamptz, ends_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index one_pending on public.payments (user_id) where status = 'Pending';
create unique index one_trial on public.payments (user_id) where plan_id = 'trial';

create function public.prepare_payment() returns trigger language plpgsql security definer set search_path = '' as $$
declare d int; from_date timestamptz;
begin
  if tg_op = 'INSERT' then
    select price into new.amount from public.plans where id = new.plan_id;
    if new.amount > 0 and (new.txn_ref is null or new.proof_path is null) then raise exception 'proof required'; end if;
    new.status := 'Pending'; new.starts_at := null; new.ends_at := null; new.created_at := now();
  elsif old.status = 'Pending' and new.status = 'Approved' then
    select days into d from public.plans where id = new.plan_id;
    select greatest(now(), max(ends_at)) into from_date from public.payments where user_id = new.user_id and status = 'Approved';
    new.starts_at := coalesce(from_date, now());
    new.ends_at := new.starts_at + make_interval(days => d);
  end if;
  return new;
end $$;
create trigger prepare_payment before insert or update on public.payments for each row execute function public.prepare_payment();

create function public.cancel_payment(pid uuid) returns void language sql security definer set search_path = '' as
$$ update public.payments set status = 'Cancelled' where id = pid and user_id = auth.uid() and status in ('Pending','Approved') and plan_id <> 'trial' $$;

alter table public.admins enable row level security;
alter table public.plans enable row level security;
alter table public.settings enable row level security;
alter table public.payments enable row level security;
create policy "read" on public.plans for select using (true);
create policy "read" on public.settings for select to authenticated using (true);
create policy "admin edit" on public.settings for update to authenticated using (public.is_admin());
create policy "read own or admin" on public.payments for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "add own" on public.payments for insert to authenticated with check (user_id = auth.uid());
create policy "admin review" on public.payments for update to authenticated using (public.is_admin() and status = 'Pending') with check (public.is_admin());
create policy "admin read files" on storage.objects for select to authenticated using (bucket_id = 'references' and public.is_admin());
