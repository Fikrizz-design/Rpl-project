import { useState } from 'react'
import { Button } from '../../components/ui/button'
import { supabase, sync } from '../../services/cloud'
import { isPassed, useApp } from '../../stores'
export function Library() {
  const open = useApp((s) => isPassed(s.submissions.a1))
  const { user, materials, record } = useApp()
  const [title, setTitle] = useState(''), [body, setBody] = useState(''), [file, setFile] = useState<File>()
  const [msg, setMsg] = useState(''), [busy, setBusy] = useState(false)
  async function add() {
    if (file && file.size > 10_000_000) return setMsg('Ukuran file maksimal 10 MB.')
    setBusy(true); setMsg('')
    try {
      const file_path = file ? `${Date.now()}-${file.name.replace(/[^\w.-]/g, '_')}` : null
      if (file && file_path) {
        const up = await supabase.storage.from('materi').upload(file_path, file)
        if (up.error) throw up.error
      }
      const { error } = await supabase.from('materials').insert({ title, body, file_path })
      if (error) throw error
      record(`Materi baru: ${title}`, true); setTitle(''); setBody(''); setMsg('Materi terbit.')
      await sync()
    } catch { setMsg('Gagal menerbitkan materi.') } finally { setBusy(false) }
  }
  return (<>
    <h1>Pustaka</h1>
    {user?.role === 'teacher' && <div className="card space-y-2">
      <input className="field" placeholder="Judul materi" value={title} onChange={(e) => setTitle(e.target.value)} />
      <textarea className="field" rows={4} placeholder="Isi materi" value={body} onChange={(e) => setBody(e.target.value)} />
      <input className="field" type="file" onChange={(e) => setFile(e.target.files?.[0])} />
      <Button disabled={busy || !title.trim()} onClick={add}>{busy ? 'Mengunggah…' : 'Terbitkan materi'}</Button>
      <p>{msg}</p>
    </div>}
    {!materials.length && <p>Belum ada materi.</p>}
    {materials.map((m, i) => (
      <details key={i} className="card">
        <summary className="font-semibold">{m.title}</summary>
        {i > 0 && !open && user?.role === 'student' ? <p>Terkunci. Lulus tugas pertama (nilai 75) dulu.</p> : <>
          <p className="whitespace-pre-wrap">{m.body}</p>
          {m.url && <a href={m.url} target="_blank" rel="noreferrer" className="underline">Buka lampiran</a>}</>}
      </details>))}
  </>)
}
