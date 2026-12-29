import type { ButtonHTMLAttributes } from 'react'
export function Button({ className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={`min-h-12 rounded-lg bg-brand px-4 font-semibold text-white disabled:opacity-50 ${className}`} {...p} />
}
