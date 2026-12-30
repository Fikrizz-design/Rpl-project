import { Inbox } from 'lucide-react'
export const Notice = ({ children }: { children: string }) => (
  <div className="card flex flex-col items-center gap-2 py-8 text-center text-sm"><Inbox className="text-brand dark:text-accent" size={32} /><p>{children}</p></div>)
