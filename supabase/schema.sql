-- Ganti GANTI_PROJECT_ID dengan Project ID Firebase, lalu jalankan sekali di SQL Editor.
create table assignments (id text primary key default gen_random_uuid()::text, title text not null, description text not null default '', due date not null);
create table materials (id bigint generated always as identity primary key, title text not null, body text not null default '', file_path text, created_at timestamptz default now());
create table submissions (assignment_id text references assignments(id), student_uid text, student_name text not null, paths text[] not null,
  status text not null check (status in ('submitted','reviewed')), score int not null check (score between 0 and 100), feedback text not null default '',
  primary key (assignment_id, student_uid));
insert into assignments values ('a1','Flowchart login','Gambar di buku, lalu foto.','2027-01-11');
insert into storage.buckets (id, name, public) values ('tugas','tugas',false), ('materi','materi',false);

create function public.ours() returns boolean language sql stable as $$
  select coalesce(auth.jwt()->>'iss' = 'https://securetoken.google.com/GANTI_PROJECT_ID' and auth.jwt()->>'aud' = 'GANTI_PROJECT_ID', false) $$;
create function public.uid() returns text language sql stable as $$ select auth.jwt()->>'sub' $$;
create function public.teacher() returns boolean language sql stable as $$ select coalesce(auth.jwt()->>'app_role' = 'teacher', false) $$;

alter table assignments enable row level security;
alter table materials enable row level security;
alter table submissions enable row level security;
create policy p on assignments as restrictive to authenticated using (ours());
create policy p on materials as restrictive to authenticated using (ours());
create policy p on submissions as restrictive to authenticated using (ours());
create policy project_only on storage.objects as restrictive to authenticated using (public.ours());

create policy r on assignments for select to authenticated using (true);
create policy w on assignments for insert to authenticated with check (teacher());
create policy r on materials for select to authenticated using (true);
create policy w on materials for insert to authenticated with check (teacher());

create policy r on submissions for select to authenticated using (teacher() or student_uid = uid());
create policy i on submissions for insert to authenticated with check (student_uid = uid() and status = 'submitted' and score = 0 and feedback = '');
create policy u on submissions for update to authenticated using (student_uid = uid() and not (status = 'reviewed' and score >= 75))
  with check (student_uid = uid() and status = 'submitted' and score = 0 and feedback = '');
create policy g on submissions for update to authenticated using (teacher()) with check (teacher());

create policy tugas_up on storage.objects for insert to authenticated with check (bucket_id = 'tugas' and (storage.foldername(name))[1] = public.uid());
create policy tugas_read on storage.objects for select to authenticated using (bucket_id = 'tugas' and (public.teacher() or (storage.foldername(name))[1] = public.uid()));
create policy materi_up on storage.objects for insert to authenticated with check (bucket_id = 'materi' and public.teacher());
create policy materi_read on storage.objects for select to authenticated using (bucket_id = 'materi');

grant select, insert on assignments, materials to authenticated;
grant select, insert, update on submissions to authenticated;
