import { useEffect, useState } from 'react'
import { Button } from '../../components/ui/button'
import { supabase, sync } from '../../services/cloud'
import { useApp } from '../../stores'
import type { Submission } from '../../types'
const rubric = ['Ketepatan', 'Kelengkapan', 'Kerapian', 'Penjelasan']
function Card({ sub }: { sub: Submission }) {
  const [urls, setUrls] = useState<string[]>([])
  const [marks, setMarks] = useState([0, 0, 0, 0])
  const [feedback, setFeedback] = useState(sub.feedback)
  const [msg, setMsg] = useState('')
  const [ai, setAi] = useState('')
  async function verify() {
    setAi('Memeriksa…')
    const { data, error } = await supabase.functions.invoke('ai-verify', { body: { assignment_id: sub.assignment_id, student_uid: sub.student_uid } })
    setAi(error ? 'AI belum bisa dipakai. Cek deploy dan API key.' : data.text)
  }
  const score = marks.reduce((a, b) => a + b, 0)
  useEffect(() => {
    void supabase.storage.from('tugas').createSignedUrls(sub.paths, 3600).then((r) => setUrls(r.data?.flatMap((x) => (x.signedUrl ? [x.signedUrl] : [])) ?? []))
  }, [sub.paths])
  async function save() {
    const { error } = await supabase.from('submissions').update({ status: 'reviewed', score, feedback })
      .match({ assignment_id: sub.assignment_id, student_uid: sub.student_uid })
    setMsg(error ? 'Gagal menyimpan.' : 'Nilai tersimpan.')
    if (!error) await sync()
  }
  return (<details className="card space-y-2">
    <summary className="font-semibold">{sub.student_name} · {sub.status === 'reviewed' ? sub.score : 'belum dinilai'}</summary>
    {urls.map((u) => <img key={u} src={u} alt="Kiriman siswa" className="rounded-lg" />)}
    <Button onClick={verify}>Periksa dengan AI</Button>
    {ai && <p className="whitespace-pre-wrap text-sm">{ai}<br /><i>Saran AI, nilai tetap keputusan guru.</i></p>}
    {rubric.map((r, i) => (
      <label key={r} className="block">{r}: {marks[i]}/25
        <input type="range" max={25} className="w-full" value={marks[i]} onChange={(e) => setMarks(marks.map((m, j) => (j === i ? +e.target.value : m)))} />
      </label>))}
    <textarea className="field" placeholder="Umpan balik" value={feedback} onChange={(e) => setFeedback(e.target.value)} />
    <Button onClick={save}>Simpan nilai {score}</Button>
    <p>{msg}</p>
  </details>)
}
export function Review({ id }: { id: string }) {
  const submissions = useApp((s) => s.submissions)
  const list = Object.values(submissions).filter((s) => s.assignment_id === id)
  if (!list.length) return <p>Belum ada kiriman.</p>
  return <>{list.map((s) => <Card key={s.student_uid} sub={s} />)}</>
}
