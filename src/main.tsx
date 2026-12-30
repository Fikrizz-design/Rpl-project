import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import '@fontsource-variable/plus-jakarta-sans'
import './index.css'

const root = createRoot(document.getElementById('root')!)
const show = (title: string, detail: string) => root.render(
  <div className="p-6 pt-20"><div className="card space-y-2"><h1>{title}</h1><p className="whitespace-pre-wrap break-words">{detail}</p></div></div>)

const env = import.meta.env
const missing = Object.entries({
  VITE_FIREBASE_API_KEY: env.VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN: env.VITE_FIREBASE_AUTH_DOMAIN,
  VITE_FIREBASE_PROJECT_ID: env.VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_APP_ID: env.VITE_FIREBASE_APP_ID,
  VITE_SUPABASE_URL: env.VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY: env.VITE_SUPABASE_ANON_KEY,
}).filter(([, v]) => !v).map(([k]) => k)

async function start() {
  // Impor dinamis supaya error konfigurasi bisa ditampilkan, bukan layar putih.
  await import('./services/cloud')
  const { AppRouter } = await import('./app/router')
  root.render(<QueryClientProvider client={new QueryClient()}><AppRouter /></QueryClientProvider>)
}

if (missing.length) show('Konfigurasi belum lengkap', `Isi variabel ini lalu build ulang:\n${missing.join('\n')}`)
else start().catch((e: unknown) => show('Aplikasi gagal dibuka', e instanceof Error ? e.message : String(e)))
