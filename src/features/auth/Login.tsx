import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '../../components/ui/button'
import { useApp } from '../../stores'
const schema = z.object({ name: z.string().trim().min(2, 'Isi nama minimal 2 huruf'), role: z.enum(['student', 'teacher']) })
export function Login() {
  const set = useApp((s) => s.set)
  const navigate = useNavigate()
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { name: '', role: 'student' } })
  return (
    <form className="mx-auto max-w-sm space-y-4 p-6 pt-20" onSubmit={handleSubmit((v) => { set({ user: { name: v.name, role: v.role } }); navigate('/') })}>
      <div className="hero text-center"><p className="text-4xl">&lt;/&gt;</p><h1>RPL Mentor</h1><p>Belajar, praktik, dan tumbuh bersama.</p></div>
      <p className="text-sm">Mode demo, tanpa kata sandi.</p>
      <input {...register('name')} placeholder="Nama" className="w-full rounded-lg border p-3" />
      {errors.name && <p className="text-sm text-red-700">{errors.name.message}</p>}
      <select {...register('role')} className="w-full rounded-lg border p-3"><option value="student">Siswa</option><option value="teacher">Guru</option></select>
      <Button type="submit" className="w-full">Masuk</Button>
    </form>)
}
