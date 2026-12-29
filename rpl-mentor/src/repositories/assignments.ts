import type { Assignment } from '../types'
import { useApp } from '../stores'
export interface AssignmentRepository { list(): Promise<Assignment[]>; create(a: Omit<Assignment, 'id'>): Promise<void> }
// Implementasi lokal. Ganti dengan API saat backend siap.
export const assignments: AssignmentRepository = {
  async list() { return useApp.getState().assignments },
  async create(a) {
    const s = useApp.getState()
    s.set({ assignments: [...s.assignments, { ...a, id: `a${Date.now()}` }] })
    s.record(`Tugas baru: ${a.title}`, true)
  },
}
