-- Live teacher-support requests submitted from the public landing page.
-- Anyone may submit a request; reads stay restricted to the project owner
-- (dashboard/SQL editor), so visitor contact details are never publicly readable.
create table public.support_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  grade text,
  contact text not null,
  question text not null,
  status text not null default 'new',
  created_at timestamptz not null default now()
);
alter table public.support_requests enable row level security;
create policy "Anyone can submit a support request"
  on public.support_requests for insert to anon, authenticated
  with check (true);
