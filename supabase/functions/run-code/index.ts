import { client, cors, json } from '../_shared/http.ts'
const ids: Record<string, number> = { cpp: 54, php: 68 }
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (!(await client(req, 'ours'))) return json({ error: 'Belum masuk' }, 401)
  const { lang, code } = await req.json()
  const url = Deno.env.get('JUDGE0_URL')
  if (!url || !ids[lang] || typeof code !== 'string' || code.length > 20000) return json({ error: 'Compiler belum diatur atau kode tidak valid' }, 400)
  const res = await fetch(`${url}/submissions?base64_encoded=false&wait=true`, {
    method: 'POST', headers: { 'content-type': 'application/json', 'X-Auth-Token': Deno.env.get('JUDGE0_TOKEN') ?? '' },
    body: JSON.stringify({ language_id: ids[lang], source_code: code, cpu_time_limit: 3 }),
  })
  if (!res.ok) return json({ error: 'Server compiler gagal' }, 502)
  const r = await res.json()
  return json({ text: [r.compile_output, r.stdout, r.stderr].filter(Boolean).join('\n') || r.status?.description })
})
