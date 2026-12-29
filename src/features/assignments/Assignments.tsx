import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Notice } from '../../components/shared/states'
import { NewAssignment } from '../teacher/NewAssignment'
import { useApp } from '../../stores'
import { assignments } from '../../repositories/assignments'
export function Assignments() {
  const q = useQuery({ queryKey: ['assignments'], queryFn: () => assignments.list() })
  const role = useApp((s) => s.user?.role)
  if (q.isPending) return <Notice>Memuat tugas…</Notice>
  if (q.isError) return <Notice>Tugas gagal dimuat. Buka ulang halaman ini.</Notice>
  if (!q.data.length) return <Notice>Belum ada tugas.</Notice>
  return (<>
    <h1 className="text-2xl font-bold">Tugas</h1>
    {role === 'teacher' && <NewAssignment />}
    {q.data.map((a) => (
      <Link key={a.id} to={`/tugas/${a.id}`} className="block rounded-xl border p-4">
        <h2 className="font-semibold">{a.title}</h2>
        <p className="text-sm">{a.description} Tenggat {a.due}.</p>
      </Link>))}
  </>)
}
