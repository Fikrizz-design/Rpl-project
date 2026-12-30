import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Capacitor } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
import type { Assignment, Page, Submission, User } from '../types'

async function notify(body: string) {
  if (!Capacitor.isNativePlatform()) return
  const p = await LocalNotifications.requestPermissions()
  if (p.display === 'granted') await LocalNotifications.schedule({ notifications: [{ id: Date.now() % 2147483647, title: 'RPL Mentor', body }] })
}
interface State {
  user: User | null; dark: boolean
  assignments: Assignment[]
  pages: Record<string, Page[]>
  submissions: Record<string, Submission>
  quiz: number | null
  materials: { title: string; body: string }[]
  files: Record<string, string>
  log: { at: string; text: string }[]
  set: (p: Partial<State>) => void
  setPages: (assignmentId: string, p: Page[]) => void
  record: (text: string, alert?: boolean) => void
}
export const useApp = create<State>()(persist((set) => ({
  user: null, dark: false, pages: {}, submissions: {}, quiz: null, materials: [],
  assignments: [{ id: 'a1', title: 'Flowchart login', description: 'Gambar di buku, lalu foto.', due: '2027-01-11' }],
  files: { 'index.html': '<h1>Halo</h1>\n<script>console.log("jalan")</script>', 'main.js': 'console.log(1 + 1)' },
  log: [],
  set: (p) => set(p),
  setPages: (id, p) => set((s) => ({ pages: { ...s.pages, [id]: p } })),
  record: (text, alert) => {
    set((s) => ({ log: [{ at: new Date().toLocaleString('id-ID'), text }, ...s.log].slice(0, 100) }))
    if (alert) void notify(text)
  },
}), { name: 'rpl-mentor' }))
export const PASS = 75
export const isPassed = (s?: Submission) => s?.status === 'reviewed' && s.score >= PASS
