import { useState } from 'react'
import { Button } from '../../components/ui/button'
import { isPassed, useApp } from '../../stores'
const items = [
  { title: 'Dasar algoritma', body: 'Algoritma adalah urutan langkah logis untuk menyelesaikan masalah.', gated: false },
  { title: 'Percabangan', body: 'Percabangan memilih langkah berdasarkan suatu kondisi.', gated: true },
]
export function Library() {
  const open = useApp((s) => isPassed(s.submissions.a1))
  const { user, materials, set, record } = useApp()
  const [title, setTitle] = useState(''), [body, setBody] = useState('')
  function add() {
    set({ materials: [...materials, { title: title.trim(), body: body.trim() }] })
    record(`Materi baru: ${title.trim()}`, true); setTitle(''); setBody('')
  }
  const all = [...items, ...materials.map((m) => ({ ...m, gated: false }))]
  return (<>
    <h1 className="text-2xl font-bold">Pustaka</h1>
    {user?.role === 'teacher' && <div className="card space-y-2">
      <input className="field" placeholder="Judul materi" value={title} onChange={(e) => setTitle(e.target.value)} />
      <textarea className="field" rows={4} placeholder="Isi materi" value={body} onChange={(e) => setBody(e.target.value)} />
      <Button disabled={!title.trim() || !body.trim()} onClick={add}>Terbitkan materi</Button>
    </div>}
    {all.map((m, i) => (
      <details key={i} className="card">
        <summary className="font-semibold">{m.title}</summary>
        <p>{m.gated && !open ? 'Terkunci. Lulus tugas Flowchart login (nilai 75) dulu.' : m.body}</p>
      </details>))}
  </>)
}
