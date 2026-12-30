-- Jalankan setelah 02_full.sql.
create table posts (id bigint generated always as identity primary key, body text not null, created_at timestamptz default now());
create table sessions (id bigint generated always as identity primary key, title text not null, closes_at timestamptz not null);
create table session_codes (session_id bigint primary key references sessions(id), code text not null);
create table attendance (session_id bigint references sessions(id), student_uid text, student_name text not null,
  status text not null check (status in ('hadir','izin','sakit')), note text not null default '', at timestamptz default now(), primary key (session_id, student_uid));
alter table posts enable row level security;
alter table sessions enable row level security;
alter table session_codes enable row level security;
alter table attendance enable row level security;
create policy p on posts as restrictive to authenticated using (ours());
create policy p on sessions as restrictive to authenticated using (ours());
create policy p on session_codes as restrictive to authenticated using (ours());
create policy p on attendance as restrictive to authenticated using (ours());
create policy r on posts for select to authenticated using (true);
create policy w on posts for insert to authenticated with check (teacher());
create policy r on sessions for select to authenticated using (true);
create policy w on sessions for insert to authenticated with check (teacher());
create policy t on session_codes to authenticated using (teacher()) with check (teacher());
create policy r on attendance for select to authenticated using (teacher() or student_uid = uid());
grant select, insert on posts, sessions, session_codes to authenticated;
grant select on attendance to authenticated;

-- Siswa hanya bisa absen lewat fungsi ini; kode diperiksa di server.
create function public.check_in(sid bigint, nama text, stat text, kode text, catatan text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not ours() or teacher() then raise exception 'Khusus siswa'; end if;
  if not exists (select 1 from sessions where id = sid and closes_at > now()) then raise exception 'Absensi sudah ditutup'; end if;
  if stat = 'hadir' and not exists (select 1 from session_codes where session_id = sid and code = upper(trim(kode))) then raise exception 'Kode salah'; end if;
  if stat <> 'hadir' and trim(catatan) = '' then raise exception 'Isi alasan'; end if;
  insert into attendance values (sid, uid(), nama, stat, catatan) on conflict do nothing;
end $$;
revoke execute on function public.check_in from public, anon;
grant execute on function public.check_in to authenticated;
