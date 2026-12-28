import { Link } from 'react-router-dom'
import type { IconName } from '../../../assets/staff-icons'
import Badge, { type BadgeTone } from '../../../components/ui/Badge'
import Icon from '../../../components/ui/Icon'
import { cn } from '../../../utils/cn'
import type { AssetUnit, UnitStatus } from '../types'
import { StubShell } from './LotStub'

type StatusStyle = {
  /** Word under the stub icon. */
  stubLabel: string
  /** Chip text when the unit has no return / availability note. */
  chip: string
  icon: IconName
  color: string
  tone: BadgeTone
}

const STATUS: Record<UnitStatus, StatusStyle> = {
  available: {
    stubLabel: 'ว่าง',
    chip: 'พร้อมใช้',
    icon: 'shareExport',
    color: 'text-brand-primary',
    tone: 'brand',
  },
  reserved: {
    stubLabel: 'จอง',
    chip: 'จองไว้',
    icon: 'unavailable',
    color: 'text-status-warning-deep',
    tone: 'warning',
  },
  borrowed: {
    stubLabel: 'ยืม',
    chip: 'ถูกยืม',
    icon: 'unavailable',
    color: 'text-status-warning-deep',
    tone: 'warning',
  },
  damaged: {
    stubLabel: 'ชำรุด',
    chip: 'ชำรุด',
    icon: 'alert',
    color: 'text-status-danger-text',
    tone: 'danger',
  },
  repair: {
    stubLabel: 'ส่งซ่อม',
    chip: 'ส่งซ่อม',
    icon: 'clock',
    color: 'text-status-warning-deep',
    tone: 'warning',
  },
}

/** One asset ID of a trackable item (`1:5603`); tapping it edits that unit. */
export default function AssetStub({
  unit,
  to,
  state,
}: {
  unit: AssetUnit
  to: string
  state?: unknown
}) {
  const status = STATUS[unit.status]
  return (
    <li className="w-full rounded-[16px] shadow-neu-card">
      <Link
        to={to}
        state={state}
        aria-label={`แก้ไข ${unit.id} (${status.chip})`}
        className="block rounded-[16px] focus-visible:outline-2 focus-visible:outline-brand-primary"
      >
        <StubShell
          stub={
            <>
              <Icon name={status.icon} className={cn('mt-1 size-[25px]', status.color)} />
              <span className={cn('text-card-title', status.color)}>{status.stubLabel}</span>
            </>
          }
          title={unit.id}
          meta={unit.receivedLabel}
          badge={<Badge tone={status.tone}>{unit.note ?? status.chip}</Badge>}
        />
      </Link>
    </li>
  )
}
