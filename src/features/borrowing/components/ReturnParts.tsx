import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import BackHeader from '../../../components/common/BackHeader'
import { EmptyState, ErrorState, LoadingState } from '../../../components/common/States'
import Icon from '../../../components/ui/Icon'
import { cn } from '../../../utils/cn'
import { useHandover } from '../handoverApi'
import type { Handover } from '../handoverTypes'
import { dueText } from '../returnDisplay'
import {
  CONDITION_LABEL,
  POOL_CONDITIONS,
  RETURNS_LIST,
  type LineProgress,
  type Tally,
} from '../returns'
import BorrowerSummaryCard from './BorrowerSummaryCard'

export const sectionTitle = 'text-caption font-bold text-text-label'
/** Item card of the return screens (`1:1639`, `1:1765`): white 75 %, neumorphic shadow, radius 15. */
export const itemCard =
  'flex w-full flex-col gap-2.5 rounded-lg bg-surface-card-strong px-[17px] py-3.5 shadow-neu-card'

/** ข้อมูลผู้ยืม card of the return screens (`1:1617`): borrower, กำหนดคืน, วัตถุประสงค์. */
export function ReturnBorrowerCard({ handover }: { handover: Handover }) {
  return (
    <BorrowerSummaryCard
      borrower={handover.borrower}
      rows={[
        ['กำหนดคืน', dueText(handover.returnDate)],
        ['วัตถุประสงค์', handover.activityName],
      ]}
    />
  )
}

type ReturnScreenProps = {
  id: string
  subtitle: string
  children: (handover: Handover) => ReactNode
}

/** Frame of the return detail and done screens: "รายการคืน" header + loading / error / not-found states. */
export function ReturnScreen({ id, subtitle, children }: ReturnScreenProps) {
  const navigate = useNavigate()
  const query = useHandover(id)
  const handover = query.data

  return (
    <>
      <BackHeader title="รายการคืน" fallback={RETURNS_LIST} subtitle={subtitle} />
      <main className="page-box flex flex-col gap-4 pt-4 pb-6">
        {query.isPending ? (
          <LoadingState count={3} itemClassName="h-[127px] w-full" className="gap-4" />
        ) : query.isError ? (
          <ErrorState onRetry={() => query.refetch()} />
        ) : handover ? (
          children(handover)
        ) : (
          // PROPOSAL (new UI text): unknown return id.
          <EmptyState
            message="ไม่พบรายการคืนนี้"
            action={{ label: 'กลับรายการคืน', onClick: () => navigate(RETURNS_LIST) }}
          />
        )}
      </main>
    </>
  )
}

/** ยืมไป / รับคืนแล้ว / คงเหลือ (`1:1784`): 11/700 labels over 20/700 figures. */
export function ProgressFigures({ progress }: { progress: LineProgress }) {
  const figures: Array<[string, number, string]> = [
    ['ยืมไป', progress.borrowed, 'text-text-card-title'],
    ['รับคืนแล้ว', progress.recorded, 'text-brand-indigo'],
    ['คงเหลือ', progress.outstanding, 'text-status-danger'],
  ]
  return (
    <dl className="grid grid-cols-3 px-1.5 text-center font-bold">
      {figures.map(([label, value, tone]) => (
        <div key={label} className="flex flex-col items-center gap-1">
          <dt className="text-meta text-text-card-title">{label}</dt>
          <dd className={cn('text-[20px] leading-6', tone)}>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** "• ปกติ x1" lines (`1:1556`, `1:1924`): what earlier visits recorded, per condition. */
export function TallyLines({ tally, label }: { tally: Tally; label: string }) {
  const conditions = POOL_CONDITIONS.filter((condition) => tally[condition] > 0)
  if (conditions.length === 0) return null
  return (
    <ul aria-label={label} className="flex flex-col gap-1 pl-2">
      {conditions.map((condition) => (
        <li
          key={condition}
          className="flex items-center gap-[3px] text-meta font-semibold text-brand-indigo"
        >
          <span aria-hidden="true" className="size-[5px] rounded-full bg-brand-indigo" />
          <span className="ml-0.5 min-w-[34px]">{CONDITION_LABEL[condition]}</span>
          <span>x{tally[condition]}</span>
        </li>
      ))}
    </ul>
  )
}

/** "อุปกรณ์ชิ้นนี้ได้รับคืนครบแล้ว" with the check (`1:1829`). */
export function FullyReturned() {
  return (
    <p className="flex items-center gap-[7px] text-meta font-normal text-brand-indigo">
      <Icon name="circleCheck" className="size-[15px]" />
      อุปกรณ์ชิ้นนี้ได้รับคืนครบแล้ว
    </p>
  )
}

/** Condition chip box (`1:1650`): 35 px, radius 10, 1.5 px #4A4878 at 60 %, white 75 %, 14/400. */
export const conditionChip =
  'flex h-[35px] w-full items-center justify-center rounded-[10px] border-[1.5px] text-body font-normal whitespace-nowrap'
export const conditionIdle = 'border-text-card-title/60 bg-white/75 text-text-card-title'
