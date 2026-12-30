import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'
import { Directory, Filesystem } from '@capacitor/filesystem'
import { Button } from '../../components/ui/button'
import { Notice } from '../../components/shared/states'
import { useApp } from '../../stores'
import { submit } from '../../services/cloud'
import { Review } from '../teacher/Review'
import { isPassed } from '../../stores'
import type { Page } from '../../types'

function Preview({ path }: { path: string }) {
  const [src, setSrc] = useState('')
  useEffect(() => {
    Filesystem.readFile({ path, directory: Directory.Data })
      .then((f) => setSrc(`data:image/jpeg;base64,${f.data}`)).catch(() => setSrc(''))
  }, [path])
  return src ? <img src={src} alt="Halaman catatan" className="w-full rounded-lg" /> : <Notice>Foto tidak dapat dibaca.</Notice>
}

export function CameraSubmission() {
  const { id = '' } = useParams()
  const pages = useApp((s) => s.pages[id]) ?? []
  const setPages = useApp((s) => s.setPages)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { user, submissions, record } = useApp()
  const sub = submissions[id]
  const locked = !!sub && (sub.status === 'submitted' || isPassed(sub))
  async function upload(file?: File) {
    if (!file) return
    if (file.type !== 'image/jpeg' && file.type !== 'image/png') return setError('Pilih foto JPG atau PNG.')
    if (file.size > 5_000_000) return setError('Ukuran maksimal 5 MB.')
    setError('')
    const reader = new FileReader()
    reader.onload = async () => {
      const page = { id: String(Date.now()), path: `page-${Date.now()}.jpg` }
      await Filesystem.writeFile({ path: page.path, data: String(reader.result).split(',')[1], directory: Directory.Data })
      setPages(id, [...(useApp.getState().pages[id] ?? []), page])
    }
    reader.readAsDataURL(file)
  }
  async function send() {
    if (!user) return
    setBusy(true); setError('')
    try {
      await submit(user, id, pages)
      record('Tugas dikirim', true)
    } catch { setError('Gagal mengirim. Periksa internet, lalu coba lagi.') } finally { setBusy(false) }
  }
  async function rotate(page: Page) {
    setBusy(true); setError('')
    try {
      const file = await Filesystem.readFile({ path: page.path, directory: Directory.Data })
      const img = new Image()
      img.src = `data:image/jpeg;base64,${file.data}`
      await img.decode()
      const c = document.createElement('canvas')
      c.width = img.height; c.height = img.width
      const g = c.getContext('2d')!
      g.translate(c.width, 0); g.rotate(Math.PI / 2); g.drawImage(img, 0, 0)
      const next = { id: page.id, path: `page-${Date.now()}.jpg` }
      await Filesystem.writeFile({ path: next.path, data: c.toDataURL('image/jpeg', 0.85).split(',')[1], directory: Directory.Data })
      setPages(id, (useApp.getState().pages[id] ?? []).map((p) => (p.id === page.id ? next : p)))
    } catch { setError('Foto gagal diputar.') } finally { setBusy(false) }
  }
  async function capture(replace?: Page) {
    setBusy(true); setError('')
    try {
      const photo = await Camera.getPhoto({ source: CameraSource.Camera, resultType: CameraResultType.Base64, quality: 75, width: 1600 })
      if (!photo.base64String) throw new Error('empty')
      const page = { id: replace?.id ?? String(Date.now()), path: `page-${Date.now()}.jpg` }
      await Filesystem.writeFile({ path: page.path, data: photo.base64String, directory: Directory.Data })
      const current = useApp.getState().pages[id] ?? []
      setPages(id, replace ? current.map((p) => (p.id === replace.id ? page : p)) : [...current, page])
    } catch {
      setError('Foto belum tersimpan. Periksa izin kamera, lalu coba lagi.')
    } finally { setBusy(false) }
  }
  return (<>
    <h1 className="text-2xl font-bold">Foto catatan</h1>
    {user?.role === 'student' && !pages.length && <Notice>Belum ada halaman.</Notice>}
    {pages.map((p) => (
      <div key={p.id} className="space-y-2">
        <Preview path={p.path} />
        {user?.role === 'student' && !locked && <>
          <Button variant="soft" disabled={busy} onClick={() => capture(p)}>Foto ulang</Button>{' '}
          <Button variant="soft" disabled={busy} onClick={() => rotate(p)}>Putar</Button>{' '}
          <Button variant="soft" disabled={busy} onClick={() => setPages(id, pages.filter((x) => x.id !== p.id))}>Hapus</Button></>}
      </div>))}
    {error && <Notice>{error}</Notice>}
    {user?.role === 'teacher' ? <Review id={id} /> : <>
      {sub && <p>{sub.status === 'submitted' ? 'Menunggu penilaian guru.' : `Nilai ${sub.score}. ${sub.feedback}`}</p>}
      {!locked && <>
        <Button className="w-full" disabled={busy} onClick={() => capture()}>{busy ? 'Memproses…' : 'Ambil foto'}</Button>
        <label className="block text-sm">Atau unggah foto<input className="field" type="file" accept="image/jpeg,image/png" onChange={(e) => upload(e.target.files?.[0])} /></label>
        <Button className="w-full" disabled={!pages.length || busy} onClick={send}>Kirim tugas</Button>
      </>}
    </>}
  </>)
}
