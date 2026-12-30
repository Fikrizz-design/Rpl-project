import { useEffect } from 'react'
import { NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { App } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import { StatusBar, Style } from '@capacitor/status-bar'
import { BookOpen, ClipboardList, Code2, Home } from 'lucide-react'
import { useApp } from '../../stores'
const nav = [['/', 'Beranda', Home], ['/tugas', 'Tugas', ClipboardList], ['/pustaka', 'Pustaka', BookOpen], ['/editor', 'Editor', Code2]] as const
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
    <div className="min-h-screen pb-24 pt-[env(safe-area-inset-top)]">
      <header className="sticky top-0 z-10 flex justify-between bg-brand px-4 py-3 font-bold text-white"><span>RPL Mentor</span><span className="rounded-full bg-accent px-3 text-sm text-ink">{user.role === 'teacher' ? 'Guru' : 'Siswa'}</span></header>
      <main className="mx-auto max-w-xl space-y-4 p-4">{notice && <p role="alert" className="card">{notice}</p>}<Outlet /></main>
      <nav className="fixed inset-x-0 bottom-0 grid grid-cols-4 border-t bg-white dark:bg-ink pb-[env(safe-area-inset-bottom)]">
        {nav.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex flex-col items-center py-2 text-xs ${isActive ? 'font-bold text-brand dark:text-accent' : ''}`}>
            <Icon size={22} />{label}
          </NavLink>))}
      </nav>
    </div>)
}
