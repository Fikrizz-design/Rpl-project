import { useState } from 'react'
import { Button } from '../../components/ui/button'
import { PASS, useApp } from '../../stores'
const rubric = ['Ketepatan', 'Kelengkapan', 'Kerapian', 'Penjelasan']
export function Review({ id }: { id: string }) {
  const { submissions, set, record } = useApp()
  const sub = submissions[id]
  const [marks, setMarks] = useState([0, 0, 0, 0])
  const [feedback, setFeedback] = useState(sub?.feedback ?? '')
  if (!sub) return <p>Belum ada kiriman.</p>
  const score = marks.reduce((a, b) => a + b, 0)
  function save() {
    set({ submissions: { ...submissions, [id]: { status: 'reviewed', score, feedback } } })
    record(`Tugas dinilai: ${score} (${score >= PASS ? 'lulus' : 'revisi'})`, true)
  }
  return (<div className="space-y-2">
    <p>Verifikasi AI belum terhubung. Penilaian dilakukan guru.</p>
    {sub.status === 'reviewed' && <p>Nilai tersimpan: {sub.score}</p>}
    {rubric.map((r, i) => (
      <label key={r} className="block">{r}: {marks[i]}/25
        <input type="range" max={25} className="w-full" value={marks[i]} onChange={(e) => setMarks(marks.map((m, j) => (j === i ? +e.target.value : m)))} />
      </label>))}
    <textarea className="field" placeholder="Umpan balik" value={feedback} onChange={(e) => setFeedback(e.target.value)} />
    <Button onClick={save}>Simpan nilai {score}</Button>
  </div>)
}
