import { FileText, Phone } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '../../../utils/cn'
import { searchPath } from '../navigation'
import { initials } from '../rules'
import type { User } from '../types'
import { dangerOutlineButtonClass, primaryButtonClass, smallHeadingClass } from './styles'

const TONES = {
  green: 'bg-sa-green-bg text-sa-green',
  amber: 'bg-sa-amber-bg text-sa-amber',
  red: 'bg-sa-red-bg text-sa-red',
  gray: 'bg-sa-gray-bg text-sa-gray',
  violet: 'bg-sa-violet-bg text-sa-violet',
}
export type Tone = keyof typeof TONES

export function StatusTag({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span
      className={cn(
        'inline-flex min-h-6 items-center rounded-[6px] px-2 py-0.5 text-[12px] font-semibold',
        TONES[tone],
      )}
    >
      {children}
    </span>
  )
}

/** One label and value of a `<dl>`. */
export function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-h-11 items-center gap-3 border-t border-sa-row py-1">
      <dt className="flex-1 text-[14px] text-sa-muted">{label}</dt>
      <dd className="text-right text-[15px] font-semibold">{children}</dd>
    </div>
  )
}

export function PersonAvatar({ name, muted = false }: { name: string | null; muted?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-11 shrink-0 items-center justify-center rounded-[10px] text-[16px] font-semibold',
        muted ? 'bg-sa-gray-bg text-sa-gray' : 'bg-sa-violet-bg text-sa-violet',
      )}
    >
      {name ? initials(name) : '–'}
    </span>
  )
}

/** Name, phone button and link to the history. `null`: the request does not say who it is. */
export function PersonRow({ person, onCall }: { person: User | null; onCall: () => void }) {
  return (
    <div className="mb-3.5 flex flex-wrap items-center gap-x-3 gap-y-2.5">
      <div className="flex min-w-0 flex-[1_1_150px] items-center gap-3">
        <PersonAvatar name={person?.name ?? null} />
        <div className="min-w-0">
          <p className="text-[16px] leading-6 font-semibold">{person?.name ?? 'ไม่ได้ระบุ'}</p>
          {person && <p className="text-[13px] text-sa-muted">{person.studentId}</p>}
        </div>
      </div>
      {person && (
        <div className="flex gap-3">
          <button
            type="button"
            aria-label={`โทรหา ${person.name}`}
            title="โทร"
            onClick={onCall}
            className="flex size-10 shrink-0 items-center justify-center rounded-[10px] border border-sa-control hover:bg-sa-hover"
          >
            <Phone aria-hidden="true" size={18} />
          </button>
          <Link
            to={searchPath('users', person.id)}
            className="inline-flex h-10 items-center rounded-[10px] border border-sa-control px-[18px] text-[14px] font-semibold whitespace-nowrap hover:bg-sa-hover"
          >
            ดูประวัติ
          </Link>
        </div>
      )}
    </div>
  )
}

export function DocumentRow({ name, onOpen }: { name: string | null; onOpen: () => void }) {
  return (
    <>
      <h3 className={smallHeadingClass}>เอกสาร</h3>
      {name ? (
        <button
          type="button"
          onClick={onOpen}
          className="flex w-full items-center gap-3 rounded-[10px] border border-sa-control px-3.5 py-3 text-left text-[15px] font-semibold hover:bg-sa-hover"
        >
          <FileText aria-hidden="true" size={20} className="shrink-0 text-sa-primary" />
          <span className="min-w-0 flex-1 break-words">{name}</span>
          <span className="text-[14px] text-sa-link">เปิดดู</span>
        </button>
      ) : (
        <p className="text-[15px] font-semibold">ไม่ได้ระบุ</p>
      )}
    </>
  )
}

/** The two halves of a detail card. */
export function Columns({ left, right }: { left: ReactNode; right: ReactNode }) {
  return (
    <div className="grid grid-cols-2">
      <div className="min-w-0 border-r border-sa-row px-6 py-5">{left}</div>
      <div className="min-w-0 px-6 py-5">{right}</div>
    </div>
  )
}

export function DecisionBar({
  onReject,
  onApprove,
  blocked,
}: {
  onReject: () => void
  onApprove: () => void
  /** Why it cannot be approved. */
  blocked?: string
}) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-sa-line px-6 py-3.5">
      {blocked && <p className="flex-1 text-[14px] font-medium text-sa-red">{blocked}</p>}
      <button type="button" onClick={onReject} className={dangerOutlineButtonClass}>
        ไม่อนุมัติ
      </button>
      <button
        type="button"
        disabled={Boolean(blocked)}
        onClick={onApprove}
        className={cn(primaryButtonClass, 'min-w-[140px]')}
      >
        อนุมัติ
      </button>
    </div>
  )
}
