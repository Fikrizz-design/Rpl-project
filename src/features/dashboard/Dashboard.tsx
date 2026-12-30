import { Path } from './Path'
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
  const done = list.filter(isPassed).length
  return (<>
    <div className="hero space-y-2">
      <p className="text-sm opacity-80">{new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      <h1>Halo, {user?.name.split(' ')[0]}!</h1>
      <p className="max-w-[75%] text-sm">{user?.role === 'teacher' ? 'Pantau dan nilai karya siswamu.' : `${done} dari ${assignments.length} tugas sudah lulus.`}</p>
      <Link to="/tugas" className="inline-block rounded-2xl bg-accent px-5 py-3 text-sm font-bold text-ink">{user?.role === 'teacher' ? 'Nilai tugas' : 'Lanjut belajar'}</Link>
    </div>
    <div className="grid grid-cols-3 gap-2">
      {stats.map(([label, n]) => <div key={label} className="card text-center"><b className="text-3xl text-brand dark:text-accent">{n}</b><p className="text-xs">{label}</p></div>)}
    </div>
    <Path />
    <h2>Menu belajar</h2>
    <div className="grid grid-cols-2 gap-3">
      {menu.map(([to, label, Icon]) => (
        <Link key={to} to={to} className="card flex items-center gap-3 text-sm font-bold transition active:scale-95">
          <span className="rounded-2xl bg-brand/10 p-3 text-brand dark:bg-accent/20 dark:text-accent"><Icon size={22} /></span>{label}
        </Link>))}
    </div>
    <div className="flex justify-between text-sm font-semibold">
      <button type="button" className="flex gap-2 p-3" onClick={() => set({ dark: !dark })}><Moon size={18} />{dark ? 'Mode terang' : 'Mode gelap'}</button>
      <button type="button" className="flex gap-2 p-3" onClick={() => void logout()}><LogOut size={18} />Keluar</button>
    </div>
    <Credit />
  </>)
}
