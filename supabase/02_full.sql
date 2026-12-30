-- Jalankan setelah schema.sql.
create table results (student_uid text primary key, student_name text not null, score int not null check (score between 0 and 100));
alter table results enable row level security;
create policy p on results as restrictive to authenticated using (ours());
create policy r on results for select to authenticated using (teacher() or student_uid = uid());
create policy i on results for insert to authenticated with check (student_uid = uid());
create policy u on results for update to authenticated using (student_uid = uid()) with check (student_uid = uid());
grant select, insert, update on results to authenticated;
grant execute on function public.ours(), public.teacher() to authenticated;
alter publication supabase_realtime add table assignments, materials, submissions;
