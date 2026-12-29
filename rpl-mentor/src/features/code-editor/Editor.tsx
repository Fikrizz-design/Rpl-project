import { useEffect, useRef, useState } from 'react'
import { EditorView, basicSetup } from 'codemirror'
import { javascript } from '@codemirror/lang-javascript'
import { html } from '@codemirror/lang-html'
import { cpp } from '@codemirror/lang-cpp'
import { python } from '@codemirror/lang-python'
import { sql } from '@codemirror/lang-sql'
import { php } from '@codemirror/lang-php'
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
  function execute() {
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
    <Button onClick={execute}>Jalankan</Button>
    <iframe key={run.n} ref={frame} title="Hasil" sandbox="allow-scripts" srcDoc={run.doc} className="h-40 w-full rounded-lg border bg-white" />
    <pre className="whitespace-pre-wrap text-sm">{out.join('\n')}</pre>
  </>)
}
