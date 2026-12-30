import { Credit } from '../../components/shared/Credit'
import { Link } from 'react-router-dom'
import { BarChart3, BookOpen, ClipboardCheck, ClipboardList, Code2, LogOut, Moon } from 'lucide-react'
import { logout } from '../../services/cloud'
import { isPassed, useApp } from '../../stores'
const menu = [
  ['/tugas', 'Tugas', ClipboardList], ['/pustaka', 'Pustaka', BookOpen], ['/editor', 'Editor kode', Code2],
  ['/asesmen', 'Asesmen', ClipboardCheck], ['/progres', 'Progres', BarChart3],
] as const
export function Dashboard() {
  const { user, dark, set, assignments, submissions } = useApp()
  const list = Object.values(submissions)
  const stats = [
    ['Tugas', assignments.length],
    user?.role === 'teacher' ? ['Perlu dinilai', list.filter((s) => s.status === 'submitted').length] : ['Terkirim', list.length],
    ['Lulus', list.filter(isPassed).length],
  ]
  return (<>
    <div className="hero">
      <h1>Halo, {user?.name}</h1>
      <p>{user?.role === 'teacher' ? 'Pantau dan nilai karya siswamu.' : 'Selesaikan tugas untuk membuka materi baru.'}</p>
    </div>
    <div className="grid grid-cols-3 gap-2">
      {stats.map(([label, n]) => <div key={label} className="card text-center"><b className="text-2xl">{n}</b><p className="text-xs">{label}</p></div>)}
    </div>
    <div className="grid grid-cols-2 gap-3">
      {menu.map(([to, label, Icon]) => (
        <Link key={to} to={to} className="card flex flex-col gap-2 font-semibold active:scale-95"><Icon className="text-brand dark:text-accent" />{label}</Link>))}
    </div>
    <div className="flex justify-between text-sm">
      <button type="button" className="flex gap-2 p-3" onClick={() => set({ dark: !dark })}><Moon size={18} />{dark ? 'Mode terang' : 'Mode gelap'}</button>
      <button type="button" className="flex gap-2 p-3" onClick={() => void logout()}><LogOut size={18} />Keluar</button>
    </div>
      <Credit />
  </>)
}
