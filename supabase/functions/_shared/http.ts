import { createClient } from 'npm:@supabase/supabase-js@2'
export const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info' }
export const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
// PostgREST memverifikasi tanda tangan token; rpc memeriksa proyek dan peran.
export async function client(req: Request, rpc: 'ours' | 'teacher') {
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } } })
  const [a, b] = await Promise.all([db.rpc('ours'), db.rpc(rpc)])
  return a.data === true && b.data === true ? db : null
}
