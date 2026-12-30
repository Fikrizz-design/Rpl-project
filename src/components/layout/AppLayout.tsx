import { useEffect } from 'react'
import { NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { App } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import { StatusBar, Style } from '@capacitor/status-bar'
import { BookOpen, ClipboardList, Code2, Home, Users } from 'lucide-react'
import { useApp } from '../../stores'
const nav = [['/', 'Beranda', Home], ['/kelas', 'Kelas', Users], ['/tugas', 'Tugas', ClipboardList], ['/pustaka', 'Pustaka', BookOpen], ['/editor', 'Editor', Code2]] as const
export function AppLayout() {
  const user = useApp((s) => s.user)
  const navigate = useNavigate()
  const notice = useApp((s) => s.notice)
  const dark = useApp((s) => s.dark)
  useEffect(() => { document.documentElement.classList.toggle('dark', dark) }, [dark])
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return
    void StatusBar.setStyle({ style: Style.Light })
    const handle = App.addListener('backButton', () => {
      if (window.history.state?.idx > 0) navigate(-1)
      else void App.exitApp()
    })
    return () => { void handle.then((h) => h.remove()) }
  }, [navigate])
  if (!user) return <Navigate to="/masuk" replace />
  return (
    <div className="min-h-screen pb-28">
      <header className="sticky top-0 z-10 flex items-center gap-3 bg-paper/85 px-4 pb-3 pt-[calc(env(safe-area-inset-top)+.75rem)] backdrop-blur dark:bg-ink/85">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand text-lg font-extrabold text-white">{user.name.charAt(0).toUpperCase()}</span>
        <div className="min-w-0 flex-1"><p className="truncate font-bold">{user.name}</p><p className="text-xs opacity-60">RPL Mentor</p></div>
        <span className="badge">{user.role === 'teacher' ? 'Guru' : 'Siswa'}</span>
      </header>
      <main className="mx-auto max-w-xl space-y-4 p-4">{notice && <p role="alert" className="card">{notice}</p>}<Outlet /></main>
      <nav className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+.75rem)] mx-auto grid max-w-xl grid-cols-5 gap-1 rounded-3xl bg-ink p-2 text-white shadow-2xl dark:bg-black">
        {nav.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex flex-col items-center rounded-2xl py-2 text-[11px] font-semibold transition ${isActive ? 'bg-accent text-ink' : 'opacity-70'}`}>
            <Icon size={21} />{label}
          </NavLink>))}
      </nav>
    </div>)
}
