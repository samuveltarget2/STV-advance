create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  full_name text not null check (char_length(full_name) <= 100),
  business text check (char_length(business) <= 100),
  email text not null check (char_length(email) <= 200),
  service text not null check (char_length(service) <= 60),
  description text not null check (char_length(description) <= 3000),
  budget text check (char_length(budget) <= 50),
  file_path text,
  status text not null default 'Submitted',
  created_at timestamptz not null default now()
);
alter table public.projects enable row level security;
create policy "read own" on public.projects for select to authenticated using (user_id = auth.uid());
create policy "add own" on public.projects for insert to authenticated with check (user_id = auth.uid() and status = 'Submitted');

create function public.limit_projects() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.projects where user_id = new.user_id and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'rate limit';
  end if;
  new.created_at := now();
  return new;
end $$;
create trigger limit_projects before insert on public.projects for each row execute function public.limit_projects();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('references', 'references', false, 4000000, array['image/png','image/jpeg','application/pdf']);
create policy "upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'references' and (storage.foldername(name))[1] = auth.uid()::text);
