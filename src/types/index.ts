export type Role = 'teacher' | 'student'
export interface User { uid: string; name: string; role: Role }
export interface Assignment { id: string; title: string; description: string; due: string }
export interface Page { id: string; path: string }
export interface Submission { status: 'submitted' | 'reviewed'; score: number; feedback: string; assignment_id: string; student_uid: string; student_name: string; paths: string[] }
