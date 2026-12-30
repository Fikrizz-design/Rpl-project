import { useEffect, useRef, useState } from 'react'
import { EditorView, basicSetup } from 'codemirror'
import { javascript } from '@codemirror/lang-javascript'
import { html } from '@codemirror/lang-html'
import { cpp } from '@codemirror/lang-cpp'
import { python } from '@codemirror/lang-python'
import { sql } from '@codemirror/lang-sql'
import { php } from '@codemirror/lang-php'
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url'
import { supabase } from '../../services/cloud'
import { Button } from '../../components/ui/button'
import { useApp } from '../../stores'
const langs = { html, js: javascript, cpp, py: python, sql, php }
const hook = `<script>const L=(...a)=>parent.postMessage({rpl:a.join(' ')},'*');console.log=L;console.error=L;onerror=m=>L(m)</script>`

export function Editor() {
  const { files, set } = useApp()
  const [name, setName] = useState(Object.keys(files)[0])
  const [newName, setNewName] = useState('')
  const [run, setRun] = useState({ n: 0, doc: '' })
  const [out, setOut] = useState<string[]>([])
  const host = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const ext = name.split('.').pop() as keyof typeof langs
  useEffect(() => {
    const view = new EditorView({
      parent: host.current!, doc: useApp.getState().files[name],
      extensions: [basicSetup, (langs[ext] ?? javascript)(), EditorView.updateListener.of((u) => {
        if (u.docChanged) set({ files: { ...useApp.getState().files, [name]: u.state.doc.toString() } })
      })],
    })
    return () => view.destroy()
  }, [name, ext, set])
  useEffect(() => {
    const on = (e: MessageEvent) => { if (e.source === frame.current?.contentWindow && e.data?.rpl !== undefined) setOut((o) => [...o, e.data.rpl]) }
    window.addEventListener('message', on)
    return () => window.removeEventListener('message', on)
  }, [])
  async function runSql() {
    setOut(['Menjalankan…'])
    try {
      const { default: initSqlJs } = await import('sql.js')
      const SQL = await initSqlJs({ locateFile: () => wasmUrl })
      const db = new SQL.Database()
      try {
        const res = db.exec(files[name])
        setOut(res.length ? res.flatMap((r) => [r.columns.join(' | '), ...r.values.map((v) => v.join(' | '))]) : ['Berhasil, tanpa baris hasil.'])
      } finally { db.close() }
    } catch (e) { setOut([e instanceof Error ? e.message : String(e)]) }
  }
  function remove() {
    const rest = { ...files }; delete rest[name]
    set({ files: rest }); setName(Object.keys(rest)[0]); setOut([])
  }
  async function runRemote() {
    setOut(['Mengompilasi…'])
    const { data, error } = await supabase.functions.invoke('run-code', { body: { lang: ext, code: files[name] } })
    setOut([error ? 'Compiler belum bisa dipakai. Cek deploy dan JUDGE0_URL.' : data.text])
  }
  function runPython() {
    const code = JSON.stringify(files[name]).replace(/</g, '\\u003c')
    setOut(['Memuat Python (butuh internet)…'])
    setRun({ n: run.n + 1, doc: hook + `<script src="https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js"></script><script>loadPyodide().then(p=>{p.setStdout({batched:console.log});p.setStderr({batched:console.log});return p.runPythonAsync(${code})}).then(()=>console.log('Selesai')).catch(e=>console.log(e.message))</script>` })
  }
  function execute() {
    if (ext === 'py') return runPython()
    if (ext === 'cpp' || ext === 'php') return void runRemote()
    if (ext === 'sql') return void runSql()
    if (ext !== 'html' && ext !== 'js') return setOut([`Runtime .${ext} belum diintegrasikan.`])
    setOut([])
    setRun({ n: run.n + 1, doc: hook + (ext === 'js' ? `<script>${files[name]}</script>` : files[name]) })
  }
  function add() {
    const n = newName.trim()
    if (!n || files[n] !== undefined) return
    set({ files: { ...files, [n]: '' } }); setName(n); setNewName('')
  }
  return (<>
    <select className="field" value={name} onChange={(e) => setName(e.target.value)}>{Object.keys(files).map((f) => <option key={f}>{f}</option>)}</select>
    <div className="flex gap-2"><input className="field" placeholder="file baru, mis. app.py" value={newName} onChange={(e) => setNewName(e.target.value)} /><Button onClick={add}>Tambah</Button></div>
    <div ref={host} className="overflow-auto rounded-lg border bg-white text-ink" />
    <div className="flex gap-2"><Button className="flex-1" onClick={execute}>Jalankan</Button>
      <Button disabled={Object.keys(files).length < 2} onClick={remove}>Hapus file</Button></div>
    <iframe key={run.n} ref={frame} title="Hasil" sandbox="allow-scripts" srcDoc={run.doc} className="h-40 w-full rounded-lg border bg-white" />
    <pre className="whitespace-pre-wrap text-sm">{out.join('\n')}</pre>
  </>)
}
