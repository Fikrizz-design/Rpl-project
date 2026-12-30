import { Credit } from '../../components/shared/Credit'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Navigate } from 'react-router-dom'
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from 'firebase/auth'
import { Button } from '../../components/ui/button'
import { auth } from '../../services/cloud'
import { useApp } from '../../stores'
export function Login() {
  const { user, notice } = useApp()
  const [isNew, setNew] = useState(false), [error, setError] = useState('')
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<{ name: string; email: string; password: string }>()
  if (user) return <Navigate to="/" replace />
  const onSubmit = handleSubmit(async (v) => {
    setError('')
    try {
      if (isNew) {
        const c = await createUserWithEmailAndPassword(auth, v.email, v.password)
        await updateProfile(c.user, { displayName: v.name.trim() })
      } else await signInWithEmailAndPassword(auth, v.email, v.password)
    } catch { setError(isNew ? 'Pendaftaran gagal. Cek email, dan pakai sandi minimal 6 karakter.' : 'Email atau kata sandi salah.') }
  })
  return (
    <form className="mx-auto max-w-sm space-y-4 p-6 pt-12" onSubmit={onSubmit}>
      <div className="hero space-y-2 py-10"><p className="text-4xl font-black text-accent">&lt;/&gt;</p><h1>RPL Mentor</h1><p className="text-sm">Belajar, praktik, dan tumbuh bersama.</p></div>
      <h2 className="text-xl">{isNew ? 'Buat akun baru' : 'Masuk ke akunmu'}</h2>
      {isNew && <input {...register('name', { required: isNew, shouldUnregister: true })} placeholder="Nama lengkap" className="field" />}
      <input {...register('email', { required: true })} type="email" placeholder="Email" className="field" />
      <input {...register('password', { required: true })} type="password" placeholder="Kata sandi" className="field" />
      {(error || notice) && <p role="alert" className="text-sm text-red-700">{error || notice}</p>}
      <Button type="submit" className="w-full" disabled={isSubmitting}>{isNew ? 'Daftar' : 'Masuk'}</Button>
      <button type="button" className="w-full p-2 text-sm underline" onClick={() => setNew(!isNew)}>{isNew ? 'Sudah punya akun' : 'Buat akun'}</button>
      <Credit />
    </form>)
}
