import { isPassed, useApp } from '../../stores'
const items = [
  { title: 'Dasar algoritma', body: 'Algoritma adalah urutan langkah logis untuk menyelesaikan masalah.', gated: false },
  { title: 'Percabangan', body: 'Percabangan memilih langkah berdasarkan suatu kondisi.', gated: true },
]
export function Library() {
  const open = useApp((s) => isPassed(s.submissions.a1))
  return (<>
    <h1 className="text-2xl font-bold">Pustaka</h1>
    {items.map((m) => (
      <details key={m.title} className="rounded-xl border p-4">
        <summary className="font-semibold">{m.title}</summary>
        <p>{m.gated && !open ? 'Terkunci. Lulus tugas Flowchart login (nilai 75) dulu.' : m.body}</p>
      </details>))}
  </>)
}
