export type Role = 'teacher' | 'student'
export interface User { name: string; role: Role }
export interface Assignment { id: string; title: string; description: string; due: string }
export interface Page { id: string; path: string }
export interface Submission { status: 'submitted' | 'reviewed'; score: number; feedback: string }
