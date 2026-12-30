import { useState } from 'react'
import { supabase } from '../../services/cloud'
import { Button } from '../../components/ui/button'
import { Notice } from '../../components/shared/states'
import { isPassed, useApp } from '../../stores'
const questions = [
  { q: 'Simbol keputusan pada flowchart?', o: ['Persegi', 'Belah ketupat', 'Oval'], a: 1 },
  { q: 'Simbol awal dan akhir?', o: ['Oval', 'Jajar genjang', 'Persegi'], a: 0 },
]
export function Assessment() {
  const { submissions, quiz, set, record } = useApp()
  const [ans, setAns] = useState<number[]>([])
  if (!isPassed(submissions.a1)) return <Notice>Terkunci. Lulus tugas Flowchart login dulu.</Notice>
  function finish() {
    const score = Math.round((questions.filter((x, i) => ans[i] === x.a).length / questions.length) * 100)
    set({ quiz: score })
    const me = useApp.getState().user
    if (me) void supabase.from('results').upsert({ student_uid: me.uid, student_name: me.name, score }).then((r) => { if (r.error) set({ notice: 'Nilai asesmen belum tersimpan.' }) })
    record(`Asesmen selesai: ${score}`)
  }
  return (<>
    {quiz !== null && <p>Nilai terakhir: {quiz}</p>}
    {questions.map((x, i) => (
      <fieldset key={x.q}><legend className="font-semibold">{x.q}</legend>
        {x.o.map((o, j) => <label key={o} className="block p-2"><input type="radio" name={x.q} onChange={() => { const n = [...ans]; n[i] = j; setAns(n) }} /> {o}</label>)}
      </fieldset>))}
    <Button disabled={questions.some((_, i) => ans[i] === undefined)} onClick={finish}>Kumpulkan</Button>
  </>)
}
