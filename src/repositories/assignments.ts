import type { Assignment } from '../types'
import { supabase, sync } from '../services/cloud'
import { useApp } from '../stores'
export interface AssignmentRepository { list(): Promise<Assignment[]>; create(a: Omit<Assignment, 'id'>): Promise<void> }
export const assignments: AssignmentRepository = {
  async list() { await sync(); return useApp.getState().assignments },
  async create(a) {
    const { error } = await supabase.from('assignments').insert(a)
    if (error) { useApp.getState().set({ notice: 'Tugas gagal disimpan.' }); throw error }
    useApp.getState().record(`Tugas baru: ${a.title}`, true)
    await sync()
  },
}
