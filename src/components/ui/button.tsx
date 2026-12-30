import type { ButtonHTMLAttributes } from 'react'
const styles = { main: 'border-b-4 border-emerald-800 bg-brand text-white', soft: 'bg-brand/10 text-brand dark:bg-white/10 dark:text-paper' }
export function Button({ className = '', variant = 'main', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof styles }) {
  return <button type="button" className={`min-h-12 rounded-2xl px-5 font-bold transition active:scale-95 disabled:opacity-40 disabled:shadow-none ${styles[variant]} ${className}`} {...p} />
}
