import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Button } from '../../components/ui/button'
import { Notice } from '../../components/shared/states'
import { supabase } from '../../services/cloud'
import { useApp } from '../../stores'
interface Att { session_id: number; student_uid: string; student_name: string; status: string; note: string }
async function load() {
  const [p, s, a, c] = await Promise.all([
    supabase.from('posts').select('*').order('created_at', { ascending: false }).limit(20),
    supabase.from('sessions').select('*').order('id', { ascending: false }).limit(10),
    supabase.from('attendance').select('*'),
    supabase.from('session_codes').select('*'),
  ])
  if (p.error || s.error || a.error) throw new Error('load')
  return { posts: p.data, sessions: s.data, att: a.data as Att[], codes: c.data ?? [] }
}
export function Classroom() {
  const user = useApp((s) => s.user)!
  const q = useQuery({ queryKey: ['kelas'], queryFn: load, refetchInterval: 15000 })
  const [post, setPost] = useState(''), [title, setTitle] = useState(''), [minutes, setMinutes] = useState(30)
  const [code, setCode] = useState(''), [note, setNote] = useState(''), [msg, setMsg] = useState('')
  const teacher = user.role === 'teacher'
  async function done(error: { message: string } | null, ok: string) {
    setMsg(error ? error.message : ok)
    await q.refetch()
  }
  async function publish() {
    const { error } = await supabase.from('posts').insert({ body: post.trim() })
    if (!error) setPost('')
    await done(error, 'Pengumuman terkirim.')
  }
  async function open() {
    const closes_at = new Date(Date.now() + minutes * 60000).toISOString()
    const s = await supabase.from('sessions').insert({ title: title.trim(), closes_at }).select().single()
    if (s.error) return done(s.error, '')
    const kode = Math.random().toString(36).slice(2, 8).toUpperCase()
    const { error } = await supabase.from('session_codes').insert({ session_id: s.data.id, code: kode })
    setTitle('')
    await done(error, `Absensi dibuka. Kode: ${kode}`)
  }
  async function checkIn(sid: number, stat: string) {
    const { error } = await supabase.rpc('check_in', { sid, nama: user.name, stat, kode: code, catatan: note })
    await done(error, 'Absensi tercatat.')
  }
  if (q.isPending) return <div className="card h-32 animate-pulse" />
  if (q.isError) return <Notice>Kelas gagal dimuat. Periksa internet.</Notice>
  const { posts, sessions, att, codes } = q.data
  return (<>
    <h1>Kelas</h1>
    {msg && <p role="status" className="card font-bold">{msg}</p>}
    {teacher && <div className="card space-y-2">
      <h2>Buka absensi</h2>
      <input className="field" placeholder="Mis. Basis Data XI RPL, jam 1-3" value={title} onChange={(e) => setTitle(e.target.value)} />
      <label className="block text-sm">Ditutup setelah (menit)<input className="field" type="number" min={5} value={minutes} onChange={(e) => setMinutes(+e.target.value)} /></label>
      <Button disabled={!title.trim() || minutes < 5} onClick={open}>Buka absensi</Button>
    </div>}
    {sessions.map((s) => {
      const rows = att.filter((a) => a.session_id === s.id)
      const mine = rows.find((a) => a.student_uid === user.uid)
      const live = new Date(s.closes_at).getTime() > Date.now()
      return (<div key={s.id} className="card space-y-2">
        <div className="flex justify-between gap-2"><h2>{s.title}</h2><span className="badge">{live ? 'Dibuka' : 'Ditutup'}</span></div>
        {teacher ? <details><summary>Kode {codes.find((c) => c.session_id === s.id)?.code} · {rows.length} siswa absen</summary>
            {rows.map((r) => <p key={r.student_uid} className="text-sm">{r.student_name}: {r.status}{r.note && ` (${r.note})`}</p>)}</details>
          : mine ? <p>Kamu tercatat: <b>{mine.status}</b></p>
          : !live ? <p>Kamu tidak absen.</p>
          : <>
            <input className="field" placeholder="Kode absensi" value={code} onChange={(e) => setCode(e.target.value)} />
            <Button className="w-full" disabled={!code.trim()} onClick={() => checkIn(s.id, 'hadir')}>Hadir</Button>
            <input className="field" placeholder="Alasan izin/sakit" value={note} onChange={(e) => setNote(e.target.value)} />
            <div className="flex gap-2">{['izin', 'sakit'].map((t) => <Button key={t} variant="soft" className="flex-1 capitalize" disabled={!note.trim()} onClick={() => checkIn(s.id, t)}>{t}</Button>)}</div>
          </>}
      </div>)
    })}
    <h2>Pengumuman</h2>
    {teacher && <div className="card space-y-2">
      <textarea className="field" rows={3} placeholder="Mis. Saya berhalangan hadir. Kerjakan tugas Flowchart ya." value={post} onChange={(e) => setPost(e.target.value)} />
      <Button disabled={!post.trim()} onClick={publish}>Kirim</Button>
    </div>}
    {!posts.length && <Notice>Belum ada pengumuman.</Notice>}
    {posts.map((p) => <div key={p.id} className="card"><p className="whitespace-pre-wrap">{p.body}</p><p className="mt-2 text-xs opacity-60">{new Date(p.created_at).toLocaleString('id-ID')}</p></div>)}
  </>)
}
