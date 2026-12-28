import { Check } from 'lucide-react'
import { cn } from '../../../utils/cn'
import type { Booking } from '../../../features/borrowing/booking'
import { muted, soft } from './shared'

export default function ClubWindowControls({
  groups,
  shared,
  onToggleShared,
  club,
  onSelectClub,
  isClubReady,
}: {
  groups: Map<string, Booking[]>
  shared: boolean
  onToggleShared: () => void
  club: string
  onSelectClub: (name: string) => void
  isClubReady: (entries: Booking[]) => boolean
}) {
  return (
    <>
      <button
        type="button"
        role="switch"
        aria-checked={shared}
        aria-label="ใช้วันเดียวกันทุกชมรม"
        onClick={onToggleShared}
        className={cn(
          'tap flex min-h-[59px] items-center justify-between gap-2 rounded-2xl px-3 py-2 text-left',
          soft,
        )}
      >
        <span>
          <strong className="block text-sm">ใช้วันเดียวกันทุกชมรม</strong>
          <small className={cn('text-xs', muted)}>
            {shared ? 'เปิดอยู่ · ใช้ช่วงเดียวกันทุกชมรม' : 'ปิดอยู่ · ตั้งวันคืนแยกตามชมรมได้'}
          </small>
        </span>
        <span
          aria-hidden
          className={cn(
            'flex h-[26px] w-11 shrink-0 items-center rounded-full p-[3px]',
            shared ? 'justify-end bg-accent' : 'bg-[#c8cfdf]',
          )}
        >
          <span className="size-5 rounded-full bg-white shadow-sm" />
        </span>
      </button>
      {!shared && (
        <div
          role="group"
          aria-label="ตั้งวันของชมรม"
          className={cn('flex gap-1 overflow-x-auto rounded-full p-1', soft)}
        >
          {Array.from(groups, ([name, entries]) => (
            <button
              type="button"
              key={name}
              aria-label={name}
              aria-pressed={club === name}
              onClick={() => onSelectClub(name)}
              className={cn(
                'tap flex min-h-10 flex-1 items-center justify-center gap-1 rounded-full px-2 text-[13px] font-semibold whitespace-nowrap',
                club === name ? 'bg-white shadow-[0_2px_8px_#14183c1a]' : muted,
              )}
            >
              {isClubReady(entries) && <Check size={13} aria-hidden />}
              {name}
            </button>
          ))}
        </div>
      )}
    </>
  )
}
