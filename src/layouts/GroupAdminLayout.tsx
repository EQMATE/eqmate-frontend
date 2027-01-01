import { ArrowLeft, ArrowLeftRight, Bell, Check, ShieldCheck, UserRound } from 'lucide-react'
import { useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import GroupAdminBottomNav from '../features/group-admin/components/GroupAdminBottomNav'
import Modal from '../features/group-admin/components/Modal'

export default function GroupAdminLayout() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [roleOpen, setRoleOpen] = useState(false)
  const flow = pathname.startsWith('/group-admin/club-request')
  const hideBottomNav = flow && ['/submit', '/policy', '/review', '/step-1', '/step-2', '/step-3'].some((path) => pathname.endsWith(path))
  const topLevel = ['/group-admin', '/group-admin/members', '/group-admin/policy', '/group-admin/stats'].includes(pathname)
  const parentRoute = pathname === '/group-admin/join-requests' || pathname === '/group-admin/staff'
    ? '/group-admin/members'
    : pathname === '/group-admin/club-info' || pathname === '/group-admin/leadership'
      ? '/group-admin'
      : '/group-admin'

  return (
    <div className="min-h-screen overflow-x-hidden bg-gradient-to-b from-[#F4F6FF] via-[#EAEEFF] to-[#DDE3FF] text-slate-900">
      <div className="group-admin-shell relative mx-auto min-h-screen w-full max-w-md overflow-x-hidden bg-[radial-gradient(circle_at_50%_20%,rgba(196,181,253,0.35),rgba(255,255,255,0)_70%),linear-gradient(to_bottom,#F4F6FF,#EAEEFF,#DDE3FF)] shadow-xl">
        {!flow && (
          <header className="sticky top-0 z-30 border-b border-white/40 bg-white/30 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
            <div className="flex items-center justify-between px-4 py-3">
              {pathname === '/group-admin' ? (
                <div aria-hidden="true" className="w-10" />
              ) : !topLevel ? (
                <button type="button" onClick={() => navigate(parentRoute)} aria-label="ย้อนกลับ" className="flex h-10 w-10 !min-h-0 items-center justify-center rounded-full bg-white/75 text-slate-700 ring-1 ring-white shadow-[0_4px_14px_rgba(91,106,240,.08)] backdrop-blur-md transition active:scale-95">
                  <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                </button>
              ) : (
                <div>
                  <p className="text-xs tracking-wide text-indigo-500">EQmate</p>
                  <h1 className="font-bold tracking-tight text-[#5B6AF0]">ผู้ดูแลชมรม</h1>
                </div>
              )}
              <div className="flex items-center gap-2">
                {pathname === '/group-admin' && (
                  <button type="button" onClick={() => setRoleOpen(true)} className="flex min-h-10 items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-xs font-semibold text-[#5B6AF0] shadow-sm ring-1 ring-indigo-100 backdrop-blur-md transition active:scale-[0.98]">
                    <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                    สลับบทบาท
                  </button>
                )}
                <button
                  type="button"
                  className="flex h-10 w-10 !min-h-0 min-w-10 items-center justify-center rounded-full bg-white/75 text-indigo-600 ring-1 ring-white shadow-[0_4px_14px_rgba(91,106,240,.08)] backdrop-blur-md transition active:scale-95"
                  aria-label="การแจ้งเตือน"
                >
                  <Bell className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </header>
        )}
        <main className={hideBottomNav
          ? 'relative mx-auto w-full px-4 pt-[calc(env(safe-area-inset-top)+1rem)] pb-4'
          : flow
            ? 'relative mx-auto w-full px-4 pt-[calc(env(safe-area-inset-top)+1rem)] pb-24'
            : 'relative mx-auto w-full px-4 pt-5 pb-24'}
        >
          <Outlet />
        </main>
        {!hideBottomNav && <GroupAdminBottomNav />}
        <Modal open={roleOpen} title="สลับบทบาท" onClose={() => setRoleOpen(false)}>
          <div className="space-y-2">
            <button type="button" onClick={() => { setRoleOpen(false); navigate('/member') }} className="flex min-h-14 w-full items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3 text-left">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-100 text-sky-700"><UserRound className="h-5 w-5" aria-hidden="true" /></span>
              <span className="flex-1 font-semibold text-slate-800">สมาชิกทั่วไป (Member)</span>
            </button>
            <button type="button" onClick={() => setRoleOpen(false)} className="flex min-h-14 w-full items-center gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-3 text-left">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-[#5B6AF0]"><ShieldCheck className="h-5 w-5" aria-hidden="true" /></span>
              <span className="flex-1 font-semibold text-slate-800">ผู้ดูแลชมรม (Group Admin)</span>
              <Check className="h-5 w-5 text-[#5B6AF0]" aria-hidden="true" />
            </button>
            <button type="button" disabled className="flex min-h-14 w-full items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-3 text-left opacity-60">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-700"><ShieldCheck className="h-5 w-5" aria-hidden="true" /></span>
              <span className="flex-1 font-semibold text-slate-600">สตาฟชมรม (Staff)</span>
              <span className="text-[10px] text-slate-400">ไม่มีเส้นทาง</span>
            </button>
          </div>
        </Modal>
      </div>
    </div>
  )
}
