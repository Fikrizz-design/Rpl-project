import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { CalendarDays, ChevronRight } from 'lucide-react'
import { Notice } from '../../components/shared/states'
import { assignments } from '../../repositories/assignments'
import { isPassed, useApp } from '../../stores'
import { NewAssignment } from '../teacher/NewAssignment'
export function Assignments() {
  const q = useQuery({ queryKey: ['assignments'], queryFn: () => assignments.list() })
  const { user, submissions } = useApp()
  const teacher = user?.role === 'teacher'
  function status(id: string) {
    if (teacher) return `${Object.values(submissions).filter((s) => s.assignment_id === id).length} kiriman`
    const s = submissions[id]
    if (!s) return 'Belum dikirim'
    if (s.status === 'submitted') return 'Menunggu nilai'
    return isPassed(s) ? `Lulus ${s.score}` : `Revisi ${s.score}`
  }
  if (q.isPending) return <>{[1, 2, 3].map((i) => <div key={i} className="card h-24 animate-pulse" />)}</>
  if (q.isError) return <Notice>Tugas gagal dimuat. Buka ulang halaman ini.</Notice>
  return (<>
    <h1>Tugas</h1>
    {teacher && <NewAssignment />}
    {!q.data.length && <Notice>Belum ada tugas.</Notice>}
    {q.data.map((a) => (
      <Link key={a.id} to={`/tugas/${a.id}`} className="card block space-y-2 transition active:scale-[.98]">
        <div className="flex items-start justify-between gap-2"><h2>{a.title}</h2><span className="badge">{status(a.id)}</span></div>
        <p className="line-clamp-2 text-sm opacity-70">{a.description}</p>
        <p className="flex items-center gap-2 text-xs font-semibold"><CalendarDays size={14} />{new Date(`${a.due}T00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}<ChevronRight size={16} className="ml-auto" /></p>
      </Link>))}
  </>)
}
