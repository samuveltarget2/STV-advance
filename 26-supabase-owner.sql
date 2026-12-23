create table public.site (id int primary key check (id=1), data jsonb not null default '{}');
insert into public.site (id) values (1);
create table public.portfolio (id uuid primary key default gen_random_uuid(), brand text not null, line text not null, type text not null, color text not null default '#1f4fd6');
alter table public.plans add column features text not null default '';
create table public.staff (user_id uuid primary key references auth.users on delete cascade);
alter table public.projects add column assigned_to uuid references public.staff on delete set null;
create table public.audit_log (id bigint generated always as identity primary key, actor uuid, table_name text, action text, row_data jsonb, at timestamptz default now());

alter table public.site enable row level security;
alter table public.portfolio enable row level security;
alter table public.staff enable row level security;
alter table public.audit_log enable row level security;
create policy "read" on public.site for select using (true);
create policy "admin" on public.site for update to authenticated using (public.is_admin());
create policy "read" on public.portfolio for select using (true);
create policy "admin" on public.portfolio for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin edit" on public.plans for update to authenticated using (public.is_admin());
create policy "admin" on public.staff for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin" on public.audit_log for select to authenticated using (public.is_admin());
create policy "assigned or admin" on public.projects for select to authenticated using (assigned_to = auth.uid() or public.is_admin());
create policy "staff files" on storage.objects for select to authenticated using (bucket_id='references' and exists(select 1 from public.projects p where p.file_path = name and p.assigned_to = auth.uid()));

create function public.manage_project(pid uuid, new_status text, assignee uuid) returns void language sql security definer set search_path='' as $$
  update public.projects set status = new_status, assigned_to = case when public.is_admin() then assignee else assigned_to end
  where id = pid and (public.is_admin() or assigned_to = auth.uid()) and new_status in ('Submitted','In progress','In review','Delivered') $$;

create function public.audit() returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.audit_log(actor, table_name, action, row_data) values (auth.uid(), tg_table_name, tg_op, to_jsonb(coalesce(new, old)));
  return coalesce(new, old);
end $$;
do $$ declare t text; begin
  foreach t in array array['site','portfolio','plans','staff','settings','payments','projects'] loop
    execute format('create trigger audit after insert or update or delete on public.%I for each row execute function public.audit()', t);
  end loop;
end $$;

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types) values ('brand','brand',true,4000000,array['image/png','image/jpeg']);
create policy "admin brand" on storage.objects for insert to authenticated with check (bucket_id='brand' and public.is_admin());
create function public.is_staff() returns boolean language sql security definer stable set search_path='' as
$$ select exists(select 1 from public.staff where user_id = auth.uid()) $$;

drop policy "add own" on public.projects;
create policy "add own" on public.projects for insert to authenticated with check (user_id = auth.uid() and status = 'Submitted' and assigned_to is null);
