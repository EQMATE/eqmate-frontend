import { Link } from 'react-router-dom'
import Avatar from '../../../components/ui/Avatar'
import Badge from '../../../components/ui/Badge'
import { cardClass } from '../../../components/ui/card'
import Icon from '../../../components/ui/Icon'
import { specialApprovalEnabled } from '../special-approval'
import type { BorrowRequest } from '../types'

const cardBody = 'flex w-full flex-col gap-2.5 p-3.5'
const divider = <span aria-hidden="true" className="h-px w-full shrink-0 bg-border-chip" />

/** Borrower + dates card (`1:2345`). */
export function BorrowerCard({ request }: { request: BorrowRequest }) {
  const rows: Array<[string, string]> = [
    ['วันที่ยืม', request.borrowDateLabel],
    ['วันที่คืน', request.returnDateLabel],
    ['ระยะเวลา', `${request.durationDays} วัน`],
    ['กิจกรรม', request.activityName],
  ]
  return (
    <section aria-label="ข้อมูลผู้ยืม" className={cardClass('frosted', cardBody)}>
      <div className="flex items-center gap-2.5">
        <Avatar name={request.borrower.name} tone="brand" />
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="truncate text-body text-text-card-title">{request.borrower.name}</p>
          <p className="truncate text-meta font-normal text-text-muted">
            {request.borrower.studentId} · {request.borrower.clubName}
          </p>
        </div>
      </div>
      {divider}
      <dl className="flex flex-col gap-2.5 text-meta leading-[14px]">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-3">
            <dt className="shrink-0 font-normal text-text-muted">{label}</dt>
            <dd className="min-w-0 truncate text-text-card-title">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

/** Policy, endorser and borrower score card (`1:2366`). */
export function PolicyCard({ request }: { request: BorrowRequest }) {
  const { policy, borrower } = request
  return (
    <section
      aria-label={specialApprovalEnabled ? 'สิทธิ์และผู้รับรอง' : 'สิทธิ์การยืม'}
      className={cardClass('frosted', cardBody)}
    >
      <p className="flex items-center gap-1.5 text-caption text-text-card-title">
        <Icon name="shield" className="size-4 text-brand-primary" />
        {policy.title}
      </p>
      <ul className="flex flex-col gap-2.5">
        {policy.rules
          .filter((rule) => specialApprovalEnabled || !rule.specialApproval)
          .map((rule) => (
            <li
              key={rule.label}
              className="flex items-center justify-between gap-3 text-meta leading-[14px]"
            >
              <span className="flex min-w-0 items-center gap-1.5 font-medium text-text-card-title">
                <Icon name="checkBold" className="size-3.5 text-status-success-deep" />
                <span className="truncate">{rule.label}</span>
              </span>
              <span className="shrink-0 text-text-muted">{rule.limit}</span>
            </li>
          ))}
      </ul>
      {divider}
      {specialApprovalEnabled && policy.endorser && (
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <Avatar name={policy.endorser.name} size="xs" tone="success" />
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="truncate text-caption text-text-card-title">{policy.endorser.name}</p>
              <p className="truncate text-micro font-normal text-text-muted">
                {policy.endorser.roleLabel}
              </p>
            </div>
          </div>
          <Badge tone="success">{policy.endorser.statusLabel}</Badge>
        </div>
      )}
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-meta font-medium text-text-muted">
          คะแนนผู้ยืม
          <Badge tone="success">
            {borrower.score.value} · {borrower.score.label}
          </Badge>
        </p>
        <Link
          to={`/staff/borrowers/${borrower.id}`}
          className="hit-area rounded-sm text-meta whitespace-nowrap text-brand-primary focus-visible:outline-2 focus-visible:outline-brand-primary"
        >
          ดูประวัติผู้ยืม &gt;
        </Link>
      </div>
    </section>
  )
}
