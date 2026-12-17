import { useState } from 'react'
import { School } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F0F4FF] p-4">
      <section className="w-full max-w-md rounded-3xl bg-white p-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 text-[#4F46E5]"><School className="h-8 w-8" strokeWidth={1.75} aria-hidden="true" /></div>
        <h1 className="mt-4 text-center text-2xl font-bold">เข้าสู่ระบบผู้ดูแลชมรม</h1>
        <div className="mt-6 space-y-3">
          <label className="block text-sm font-medium">อีเมล<input value={email} onChange={(event) => setEmail(event.target.value)} type="email" placeholder="admin@eqmate.ac.th" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3" /></label>
          <label className="block text-sm font-medium">รหัสผ่าน<input value={password} onChange={(event) => setPassword(event.target.value)} type="password" placeholder="••••••••" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3" /></label>
          <button type="button" onClick={() => navigate('/group-admin')} className="w-full rounded-2xl bg-[#4F46E5] py-4 font-bold text-white">เข้าสู่ระบบ</button>
        </div>
      </section>
    </main>
  )
}
