import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Button } from '../../components/ui/button'
import { assignments } from '../../repositories/assignments'
export function NewAssignment() {
  const [title, setTitle] = useState(''), [description, setDesc] = useState(''), [due, setDue] = useState('')
  const client = useQueryClient()
  async function save() {
    await assignments.create({ title: title.trim(), description, due })
    await client.invalidateQueries({ queryKey: ['assignments'] })
    setTitle(''); setDesc(''); setDue('')
  }
  return (<div className="space-y-2 rounded-xl border p-3">
    <input className="field" placeholder="Judul tugas" value={title} onChange={(e) => setTitle(e.target.value)} />
    <textarea className="field" placeholder="Petunjuk" value={description} onChange={(e) => setDesc(e.target.value)} />
    <input className="field" type="date" value={due} onChange={(e) => setDue(e.target.value)} />
    <Button disabled={!title.trim() || !due} onClick={save}>Buat tugas</Button>
  </div>)
}
