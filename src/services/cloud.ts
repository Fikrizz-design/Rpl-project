import { initializeApp } from 'firebase/app'
import { initializeAuth, indexedDBLocalPersistence, onAuthStateChanged, signOut } from 'firebase/auth'
import { doc, getFirestore, serverTimestamp, setDoc } from 'firebase/firestore'
import { createClient } from '@supabase/supabase-js'
import { Directory, Filesystem } from '@capacitor/filesystem'
import { useApp } from '../stores'
import type { Page, Submission, User } from '../types'

const env = import.meta.env
const app = initializeApp({ apiKey: env.VITE_FIREBASE_API_KEY, authDomain: env.VITE_FIREBASE_AUTH_DOMAIN, projectId: env.VITE_FIREBASE_PROJECT_ID, appId: env.VITE_FIREBASE_APP_ID })
export const auth = initializeAuth(app, { persistence: indexedDBLocalPersistence })
export const supabase = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, {
  accessToken: async () => (await auth.currentUser?.getIdToken()) ?? null,
})

function listen() {
  void supabase.removeAllChannels()
  const channel = supabase.channel('rpl')
  for (const [table, text] of [['assignments', 'Ada tugas baru'], ['materials', 'Ada materi baru'], ['submissions', 'Ada pembaruan tugas']]) {
    channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => {
      useApp.getState().record(text, true)
      void sync()
    })
  }
  channel.subscribe()
}

export async function sync() {
  const user = useApp.getState().user
  if (!user) return
  const [a, m, s] = await Promise.all([
    supabase.from('assignments').select('*').order('due'),
    supabase.from('materials').select('*').order('created_at'),
    supabase.from('submissions').select('*'),
  ])
  const error = a.error ?? m.error ?? s.error
  if (error) throw error
  const materials = await Promise.all(m.data!.map(async (x) => ({
    title: x.title as string, body: x.body as string,
    url: x.file_path ? (await supabase.storage.from('materi').createSignedUrl(x.file_path, 3600)).data?.signedUrl : undefined,
  })))
  const submissions = Object.fromEntries((s.data as Submission[]).map((x) =>
    [user.role === 'teacher' ? `${x.assignment_id}:${x.student_uid}` : x.assignment_id, x]))
  useApp.getState().set({ assignments: a.data!, materials, submissions, notice: '' })
}

export async function submit(user: User, assignmentId: string, pages: Page[]) {
  const paths: string[] = []
  for (const [i, page] of pages.entries()) {
    const file = await Filesystem.readFile({ path: page.path, directory: Directory.Data })
    const blob = await (await fetch(`data:image/jpeg;base64,${file.data}`)).blob()
    const path = `${user.uid}/${assignmentId}/${Date.now()}-${i}.jpg`
    const { error } = await supabase.storage.from('tugas').upload(path, blob, { contentType: 'image/jpeg' })
    if (error) throw error
    paths.push(path)
  }
  const { error } = await supabase.from('submissions').upsert({ assignment_id: assignmentId, student_uid: user.uid, student_name: user.name, paths, status: 'submitted', score: 0, feedback: '' })
  if (error) throw error
  await sync()
}

const empty = { user: null, submissions: {}, pages: {}, assignments: [], materials: [], quiz: null, log: [] }
export const logout = () => signOut(auth)

onAuthStateChanged(auth, async (u) => {
  if (!u) { void supabase.removeAllChannels(); return useApp.getState().set({ ...empty, notice: '' }) }
  try {
    const { claims } = await u.getIdTokenResult(true)
    if (claims.role !== 'authenticated') {
      useApp.getState().set({ notice: 'Akun terdaftar, tetapi belum diaktifkan admin. Masuk lagi setelah diaktifkan.' })
      return void (await signOut(auth).then(() => useApp.getState().set({ notice: 'Akun belum diaktifkan admin.' })))
    }
    const name = u.displayName ?? u.email ?? 'Pengguna'
    const role = claims.app_role === 'teacher' ? 'teacher' : 'student'
    if (useApp.getState().user?.uid !== u.uid) useApp.getState().set(empty)
    useApp.getState().set({ user: { uid: u.uid, name, role } })
    void setDoc(doc(getFirestore(app), 'users', u.uid), { name, email: u.email, lastLogin: serverTimestamp() }, { merge: true })
    await sync()
    listen()
  } catch {
    useApp.getState().set({ notice: 'Data belum bisa dimuat. Periksa internet dan konfigurasi.' })
  }
})
