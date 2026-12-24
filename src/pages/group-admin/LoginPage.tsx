import { useState } from 'react'
import { School } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-x-hidden bg-[radial-gradient(ellipse_at_top_left,rgba(129,140,248,.2),transparent_35%),radial-gradient(ellipse_at_top_right,rgba(56,189,248,.12),transparent_32%),linear-gradient(135deg,#F5F7FF,#EBF0FF)] p-4 pt-[calc(env(safe-area-inset-top)+1rem)] pb-[calc(env(safe-area-inset-bottom)+1rem)]">
      <section className="w-full max-w-md rounded-3xl border border-white/80 bg-white/90 p-6 shadow-[0_8px_30px_rgba(91,106,240,.12)]">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#5B6AF0] to-[#7C6EF7] text-white shadow-[0_6px_20px_rgba(91,106,240,.2)]">
          <School className="h-8 w-8" strokeWidth={1.75} aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-center text-2xl font-bold tracking-tight">เข้าสู่ระบบผู้ดูแลชมรม</h1>
        <div className="mt-6 space-y-3">
          <label className="block text-sm font-medium">
            อีเมล
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              type="email"
              placeholder="admin@eqmate.ac.th"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </label>
          <label className="block text-sm font-medium">
            รหัสผ่าน
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              placeholder="••••••••"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </label>
          <button
            type="button"
            onClick={() => navigate('/group-admin')}
            className="mt-2 min-h-12 w-full rounded-2xl bg-gradient-to-r from-[#5B6AF0] to-[#7C6EF7] py-3.5 font-bold text-white shadow-[0_8px_24px_rgba(91,106,240,.2)] transition active:scale-[0.98]"
          >
            เข้าสู่ระบบ
          </button>
        </div>
      </section>
    </main>
  )
}
