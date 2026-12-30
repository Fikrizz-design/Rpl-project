import { useEffect, useState } from 'react'
import { supabase } from '../../services/cloud'
import { isPassed, useApp } from '../../stores'
export function Progress() {
  const { assignments, submissions, quiz, log } = useApp()
  const passed = Object.values(submissions).filter(isPassed)
  const points = passed.reduce((n, s) => n + s.score, 0) + (quiz ?? 0)
  const [results, setResults] = useState<{ student_uid: string; student_name: string; score: number }[]>([])
  useEffect(() => { void supabase.from('results').select('*').then((r) => setResults(r.data ?? [])) }, [])
  return (<>
    <h1 className="text-2xl font-bold">Progres</h1>
    <p>{passed.length} dari {assignments.length} tugas lulus. {points} poin.</p>
    <progress className="w-full" value={passed.length} max={assignments.length} />
    {results.map((r) => <p key={r.student_uid} className="card">Asesmen {r.student_name}: {r.score}</p>)}
    <h2 className="font-semibold">Notifikasi dan riwayat</h2>
    {!log.length && <p>Belum ada aktivitas.</p>}
    {log.map((l, i) => <p key={i} className="border-b pb-2 text-sm">{l.text}<br />{l.at}</p>)}
  </>)
}
