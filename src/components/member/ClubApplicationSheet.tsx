import { Box, Check, Clock, Lock, Send, Unlock, Users, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import {
  type clubs,
  getClubApplicationDate,
  getClubApplicationReason,
  getClubMembershipDecisions,
  setClubApplication,
} from '../../features/clubs/club-directory'
import { clubArtwork } from '../../features/clubs/club-artwork'
import { cn } from '../../utils/cn'
import MemberOriginLink from './MemberOriginLink'

type Application = { date: Date; reason: string }
type Props = {
  club: (typeof clubs)[number]
  equipmentCount: number
  openLending: boolean
  cartEquipment?: { name: string; image: string }
  /** Display only: shown when there is no real application or decision for this club. */
  preview?: { decision: 'pending' | 'approved'; sentAt: string; decidedAt?: string }
  onClose: () => void
  onChange: () => void
  onCancel?: (application: Application) => void
}

const muted = 'bg-[#f2f4fa] text-[#5b6478]'
const green = 'bg-[#e2f3e6] text-[#1c6b36]'
const amber = 'bg-[#fff0d4] text-[#8a5300]'
const red = 'bg-[#ffe3e1] text-[#a8231e]'
const primary = 'bg-[#4f46e5] text-white'
const pill = 'inline-flex h-[26px] items-center gap-[5px] rounded-full px-2.5 text-xs font-semibold'
const button =
  'tap flex min-h-[52px] items-center justify-center rounded-full px-3 text-[15px] font-semibold'
const dateFormat = new Intl.DateTimeFormat('th-TH', {
  day: 'numeric',
  month: 'short',
  timeZone: 'Asia/Bangkok',
})

function dateLabel(value?: string) {
  const date = value ? new Date(value) : null
  if (!date || Number.isNaN(date.getTime())) return ''
  const label = dateFormat.format(date)
  return label === dateFormat.format(new Date()) ? 'วันนี้' : label
}

export default function ClubApplicationSheet({
  club,
  equipmentCount,
  openLending,
  cartEquipment,
  preview,
  onClose,
  onChange,
  onCancel,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const applied = getClubApplicationDate(club.id)
  const decided = getClubMembershipDecisions(club.id).at(-1)
  const shown = applied || decided ? undefined : preview
  const date = applied ?? (shown?.decision === 'pending' ? new Date(shown.sentAt) : undefined)
  const decision: typeof decided =
    decided ??
    (shown?.decision === 'approved'
      ? { decision: 'approved', applicationId: shown.sentAt, decidedAt: shown.decidedAt }
      : undefined)
  const [view, setView] = useState<'form' | 'pending' | 'cancel' | 'approved' | 'rejected'>(
    date ? 'pending' : (decision?.decision ?? 'form'),
  )
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const form = view === 'form'
  const pending = view === 'pending' || view === 'cancel'
  const approved = view === 'approved'
  const rejected = view === 'rejected'
  const artwork = clubArtwork[club.id]

  useEffect(() => {
    dialog.current?.showModal()
    dialog.current?.querySelector('h2')?.focus()
  }, [])

  function save(submitted: boolean) {
    if (shown && !submitted) {
      dialog.current?.close()
      return
    }
    try {
      const previous = date && { date, reason: getClubApplicationReason(club.id) }
      setClubApplication(club.id, submitted, reason.trim())
      setError('')
      onChange()
      if (submitted) setView('pending')
      else {
        if (previous) onCancel?.(previous)
        dialog.current?.close()
      }
    } catch {
      setError('บันทึกคำขอไม่ได้ กรุณาลองอีกครั้ง')
    }
  }

  const cartPending = Boolean(cartEquipment && view === 'pending')
  const compactSteps = form || cartPending
  const steps = compactSteps
    ? [
        { label: 'ส่งคำขอ', Icon: cartPending ? Check : Send, color: cartPending ? green : primary },
        {
          label: 'รอตอบรับ',
          Icon: Clock,
          color: cartPending ? amber : 'bg-[#f2f4fa] text-[#a9afbf]',
        },
        { label: 'เป็นสมาชิก', Icon: Check, color: 'bg-[#f2f4fa] text-[#a9afbf]' },
      ]
    : [
        {
          label: 'ส่งแล้ว',
          Icon: Check,
          color: green,
          sub: dateLabel(date?.toISOString() ?? decision?.applicationId),
        },
        {
          label: approved ? 'อนุมัติ' : rejected ? 'ไม่อนุมัติ' : 'รอพิจารณา',
          Icon: approved ? Check : rejected ? X : Clock,
          color: approved ? green : rejected ? 'bg-[#a8231e] text-white' : primary,
          sub: 'Group Admin',
        },
        {
          label: 'สมาชิก',
          Icon: Box,
          color: approved ? 'bg-[#1c6b36] text-white' : muted,
          sub: approved ? dateLabel(decision?.decidedAt) : '',
        },
      ]

  return (
    <dialog
      ref={dialog}
      aria-label={`คำขอเข้าร่วม${club.name}`}
      onClose={onClose}
      onClick={(event) => {
        if (
          event.target === event.currentTarget &&
          event.clientY < event.currentTarget.getBoundingClientRect().top
        )
          event.currentTarget.close()
      }}
      className="fixed inset-x-0 top-auto bottom-0 m-0 mx-auto max-h-dvh w-full max-w-[560px] overflow-y-auto rounded-t-[28px] bg-white px-4 pt-2.5 pb-[max(20px,env(safe-area-inset-bottom))] font-thai text-[#1e293b] backdrop:bg-[rgba(20,24,60,.45)]"
    >
      <div className="grid gap-4">
        <span aria-hidden className="mx-auto h-1 w-10 rounded-full bg-[#d5dae8]" />
        <header className="flex items-center gap-3">
          <span className="grid size-[60px] shrink-0 place-items-center rounded-2xl bg-[#f2f4fa]">
            {artwork ? (
              <img src={artwork} alt="" className="size-12" />
            ) : (
              <Users aria-hidden size={26} />
            )}
          </span>
          <div className={cn('grid min-w-0 flex-1', cartEquipment ? 'gap-1.5' : 'gap-1')}>
            <h2 tabIndex={-1} className="text-lg leading-6 font-semibold outline-none">
              {club.name}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {compactSteps && (
                <span className={cn(pill, 'bg-[#eef0f6] text-[#3f4759]')}>
                  <Box aria-hidden size={12} />
                  {equipmentCount} ชิ้น
                </span>
              )}
              {(!cartEquipment || !compactSteps) && (
                <span
                  className={cn(
                    pill,
                    approved || (form && openLending) ? green : rejected ? red : amber,
                  )}
                >
                  {pending && <Clock aria-hidden size={12} />}
                  {form
                    ? openLending
                      ? 'คนนอกยืมได้'
                      : 'เฉพาะสมาชิก'
                    : approved
                      ? 'อนุมัติแล้ว'
                      : rejected
                        ? 'ไม่อนุมัติ'
                        : 'รอตอบรับ'}
                </span>
              )}
            </div>
          </div>
          {compactSteps && (
            <button
              type="button"
              aria-label="ปิด"
              className="tap grid size-11 shrink-0 place-items-center rounded-full bg-[#f2f4fa]"
              onClick={() => dialog.current?.close()}
            >
              <X aria-hidden size={18} />
            </button>
          )}
        </header>

        {view !== 'cancel' && (
          <ol
            aria-label="สถานะการเข้าร่วมชมรม"
            className={cn('relative grid grid-cols-3', compactSteps && 'grid-cols-[72px_1fr_72px]')}
          >
            {steps.map(({ label, Icon, color, ...step }, index) => (
              <li
                key={label}
                aria-current={index === (form ? 0 : approved ? 2 : 1) ? 'step' : undefined}
                className={cn(
                  'flex flex-col items-center gap-1 text-center text-[13px] leading-5 font-semibold',
                  cartEquipment && compactSteps && 'text-xs leading-5',
                  !compactSteps && index === 2 && (approved ? 'text-[#1c6b36]' : 'text-[#5b6478]'),
                  rejected && index === 1 && 'text-[#a8231e]',
                )}
              >
                <span
                  className={cn(
                    'grid place-items-center rounded-full',
                    compactSteps ? 'mb-0.5 size-9' : 'size-10',
                    color,
                  )}
                >
                  <Icon aria-hidden size={17} strokeWidth={2.3} />
                </span>
                {label}
                {!compactSteps && (
                  <span className="h-[18px] text-xs leading-[18px] font-normal text-[#5b6478]">
                    {'sub' in step ? step.sub : ''}
                  </span>
                )}
              </li>
            ))}
            <li
              aria-hidden
              className={cn(
                'absolute rounded-full',
                compactSteps
                  ? 'top-[17px] left-[76px] h-0.5 w-[calc(50%-116px)] bg-[#e3e7f1]'
                  : cn(
                      'top-[19px] left-[calc(16.667%+24px)] h-[3px] w-[calc(33.333%-48px)]',
                      approved ? 'bg-[#1c6b36]' : rejected ? 'bg-[#a8231e]' : 'bg-[#4f46e5]',
                    ),
              )}
            />
            <li
              aria-hidden
              className={cn(
                'absolute rounded-full',
                compactSteps
                  ? 'top-[17px] right-[76px] h-0.5 w-[calc(50%-116px)]'
                  : 'top-[19px] left-[calc(50%+24px)] h-[3px] w-[calc(33.333%-48px)]',
                approved ? 'bg-[#1c6b36]' : 'bg-[#e3e7f1]',
              )}
            />
          </ol>
        )}

        {cartEquipment && compactSteps && (
          <div
            className={cn('flex min-h-[72px] items-center gap-3 rounded-[18px] px-3.5 py-3', amber)}
          >
            <span className="grid size-12 shrink-0 place-items-center rounded-[14px] bg-white">
              <img src={cartEquipment.image} alt="" className="size-8 object-contain" />
            </span>
            <div className="grid min-w-0 gap-0.5 font-semibold">
              <strong className="truncate text-[15px] font-semibold text-[#1e293b]">
                {cartEquipment.name}
              </strong>
              <span className="flex items-center gap-[5px] text-[13px]">
                <Lock aria-hidden size={13} />
                เฉพาะสมาชิกชมรม
              </span>
            </div>
          </div>
        )}

        {form && (
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              if (reason.trim()) save(true)
            }}
          >
            {cartEquipment ? null : openLending ? (
              <div className="grid grid-cols-2 gap-2">
                <div className="grid gap-1 rounded-2xl bg-[#f2f4fa] px-3 py-2.5 text-xs text-[#5b6478]">
                  ตอนนี้
                  <strong className="text-[15px] leading-5 text-[#1e293b]">
                    ยืมได้ตามสิทธิ์ Guest
                  </strong>
                </div>
                <div className="grid gap-1 rounded-2xl bg-[#eef2ff] px-3 py-2.5 text-xs text-[#3730a3]">
                  เป็นสมาชิก<strong className="text-[15px] leading-5">ตามเงื่อนไขอุปกรณ์</strong>
                </div>
              </div>
            ) : (
              <div
                className={cn(
                  'flex min-h-[72px] items-center gap-3 rounded-[18px] px-3.5 py-3',
                  amber,
                )}
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white">
                  <Lock aria-hidden size={20} />
                </span>
                <div className="grid gap-0.5 text-[13px]">
                  <strong className="text-[15px] font-semibold">คนนอกยืมไม่ได้</strong>เป็นสมาชิกแล้วยืมได้{' '}
                  ตามเงื่อนไขอุปกรณ์
                </div>
              </div>
            )}
            <label className="grid gap-2 text-[13px] leading-[22px] font-semibold">
              เหตุผลที่อยากเข้าชมรม
              <textarea
                maxLength={cartEquipment ? 200 : undefined}
                required
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="เช่น อยากฝึกถ่ายภาพงานกิจกรรม"
                className={cn(
                  'w-full resize-none rounded-2xl border border-[#e4e7f0] px-3.5 text-sm leading-5 font-normal placeholder:text-[#757575]',
                  cartEquipment ? 'h-[62px] py-2.5' : 'h-[72px] py-3',
                )}
              />
            </label>
            <button
              className={cn(button, primary, 'disabled:bg-[#eef0f6] disabled:text-[#5b6478]')}
              disabled={!reason.trim()}
            >
              ขอเข้าร่วม
            </button>
          </form>
        )}

        {cartPending && (
          <div className="flex gap-2">
            <button
              type="button"
              className={cn(button, 'bg-[#f2f4fa] px-5')}
              onClick={() => setView('cancel')}
            >
              ยกเลิกคำขอ
            </button>
            <button
              type="button"
              className={cn(button, 'flex-1 bg-[#1e293b] text-white')}
              onClick={() => dialog.current?.close()}
            >
              เรียบร้อย
            </button>
          </div>
        )}

        {view === 'pending' && !cartPending && (
          <>
            <div className="grid gap-1 rounded-[18px] bg-[#f2f4fa] px-3.5 py-3 text-[13px] leading-5">
              <strong className="font-semibold">เหตุผลที่ส่งไป</strong>
              <p className="whitespace-pre-wrap break-words">
                {getClubApplicationReason(club.id) || 'ไม่ได้ระบุเหตุผล'}
              </p>
            </div>
            <div className="grid gap-3.5">
              <button
                type="button"
                className={cn(button, primary)}
                onClick={() => dialog.current?.close()}
              >
                ปิด
              </button>
              <button
                type="button"
                className={cn(button, 'border-[1.5px] border-[#f3c4c1] text-[#a8231e]')}
                onClick={() => setView('cancel')}
              >
                ยกเลิกคำขอ
              </button>
            </div>
          </>
        )}

        {view === 'cancel' && (
          <>
            <div className="grid gap-1 py-2 text-center">
              <h3 className="text-lg leading-[26px] font-semibold">ยกเลิกคำขอนี้?</h3>
              <p className="text-[13px] leading-[20px] text-[#5b6478]">
                ถ้าอยากเข้าชมรม ต้องส่งคำขอใหม่
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                className={cn(button, 'bg-[#f2f4fa]')}
                onClick={() => setView('pending')}
              >
                ไม่ยกเลิก
              </button>
              <button
                type="button"
                className={cn(button, 'bg-[#a8231e] text-white')}
                onClick={() => save(false)}
              >
                ยกเลิกคำขอ
              </button>
            </div>
          </>
        )}

        {approved && (
          <div className="grid gap-2.5">
            <h3 className="text-[15px] font-semibold">สิทธิ์สมาชิก</h3>
            <div className="grid gap-3 rounded-[18px] bg-[#f2f4fa] px-3 py-2.5 text-[13px] font-semibold">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-xl bg-white text-[#3730a3]">
                  <Unlock aria-hidden size={16} />
                </span>
                ยืมของเฉพาะสมาชิกได้
              </div>
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-xl bg-white text-[#3730a3]">
                  <Box aria-hidden size={16} />
                </span>
                จำนวนและระยะเวลายืม
                <span className={cn(pill, 'ml-auto bg-[#eef2ff] text-[#3730a3]')}>
                  ตามเงื่อนไขอุปกรณ์
                </span>
              </div>
            </div>
          </div>
        )}
        {rejected && (
          <section className="grid gap-1 rounded-2xl bg-[#fff4f3] px-4 py-3">
            <h3 className="text-sm font-semibold text-[#a8231e]">เหตุผลที่ไม่อนุมัติ</h3>
            <p className="text-sm leading-6 whitespace-pre-wrap wrap-break-word text-ink">
              {decision?.rejectionReason || 'เจ้าหน้าที่ยังไม่ได้ระบุเหตุผล'}
            </p>
          </section>
        )}
        {(approved || rejected) && (
          <div className="grid grid-cols-[1fr_2fr] gap-2">
            <button
              type="button"
              className={cn(button, 'bg-[#f2f4fa]')}
              onClick={() => dialog.current?.close()}
            >
              ปิด
            </button>
            {approved ? (
              <MemberOriginLink to={`/member/clubs/${club.id}`} className={cn(button, primary)}>
                ดูอุปกรณ์ชมรม
              </MemberOriginLink>
            ) : (
              <button type="button" className={cn(button, primary)} onClick={() => setView('form')}>
                ขอเข้าร่วมอีกครั้ง
              </button>
            )}
          </div>
        )}
        {error && (
          <p role="alert" className="text-sm text-[#a8231e]">
            {error}
          </p>
        )}
      </div>
    </dialog>
  )
}
