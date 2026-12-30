import { Link } from 'react-router-dom'
import { Check, Star } from 'lucide-react'
import { isPassed, useApp } from '../../stores'
const shift = ['translate-x-0', 'translate-x-16', 'translate-x-0', '-translate-x-16']
export function Path() {
  const { user, assignments, submissions, quiz } = useApp()
  if (user?.role !== 'student') return null
  const xp = Object.values(submissions).filter(isPassed).reduce((n, s) => n + s.score, 0) + (quiz ?? 0)
  return (<div className="space-y-5 text-center">
    <div className="card flex justify-between font-extrabold"><span>Jalur belajar</span><span className="text-amber-500">⚡ {xp} XP</span></div>
    {assignments.map((a, i) => {
      const passed = isPassed(submissions[a.id])
      return (<Link key={a.id} to={`/tugas/${a.id}`} className={`mx-auto block w-32 ${shift[i % 4]}`}>
        <span className={`mx-auto grid h-20 w-20 place-items-center rounded-full border-b-8 text-white active:translate-y-1 active:border-b-4 ${passed ? 'border-amber-600 bg-accent' : 'border-emerald-800 bg-brand'}`}>
          {passed ? <Check size={36} strokeWidth={4} /> : <Star size={32} fill="currentColor" />}</span>
        <span className="mt-1 block text-xs font-bold">{a.title}</span>
      </Link>)
    })}
  </div>)
}
