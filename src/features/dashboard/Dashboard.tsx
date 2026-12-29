import { Link } from 'react-router-dom'
import { Button } from '../../components/ui/button'
import { useApp } from '../../stores'
export function Dashboard() {
  const { user, dark, set } = useApp()
  return (<>
    <h1 className="text-2xl font-bold">Halo, {user?.name}</h1>
    <Link to="/tugas" className="block rounded-xl bg-ink p-5 text-white">
      {user?.role === 'teacher' ? 'Lihat daftar tugas' : 'Kerjakan tugasmu'}
    </Link>
    <Link to="/asesmen" className="block rounded-xl border p-4">Asesmen</Link>
    <Link to="/progres" className="block rounded-xl border p-4">Progres, notifikasi, dan riwayat</Link>
    <Button onClick={() => set({ dark: !dark })}>{dark ? 'Mode terang' : 'Mode gelap'}</Button>{' '}
    <Button onClick={() => set({ user: null })}>Keluar</Button>
  </>)
}
