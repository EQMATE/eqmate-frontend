import StatusBadge from '../../../components/member/StatusBadge'
import { statusPresentation } from '../status-labels'
import { Link } from 'react-router-dom'
import schedule from '../../../assets/member/home/Schedule.svg'
import chevron from '../../../assets/member/home/SvgChevronAffordance.svg'
import locationIcon from '../../../assets/member/detail/booking-location.svg'
import externalIcon from '../../../assets/member/detail/booking-external.svg'
import { getEquipment } from '../../equipment/catalog'
import { getRequestLocation } from '../tracking'
import type { TrackedRequest } from '../tracking'

type CurrentLoan = { title: string; due: string; to: string }

export function RequestLocation({ location }: { location: string }) {
  return (
    <a
      className="member-request-location"
      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`}
      target="_blank"
      rel="noreferrer"
    >
      <img src={locationIcon} alt="" />
      <span>
        <strong>จุดรับ–คืน</strong>
        <br />
        {location}
      </span>
      <img src={externalIcon} alt="" />
    </a>
  )
}

export default function RequestCard({
  request,
  loan,
  linkLabel,
  statusLabel,
  summary,
  overview,
  thumbnail,
  clubChoice,
}: {
  request: TrackedRequest
  loan?: CurrentLoan
  linkLabel?: string
  statusLabel?: string
  summary?: string
  overview?: { activityTitle: string; summary: string; static?: boolean }
  thumbnail?: string
  clubChoice?: boolean
}) {
  const first = request.items[0]
  const image = thumbnail ?? getEquipment(first?.equipmentId)?.image
  const status = statusLabel ?? request.status
  const content = (
    <>
      <div className="member-detail-name">
        <strong>{request.id}</strong>
        {statusPresentation(status) ? (
          <StatusBadge label={status} />
        ) : (
          <span className={overview ? 'member-request-status' : undefined} data-status={status}>
            {status}
          </span>
        )}
      </div>
      <p>{request.club}</p>
      <strong>
        {summary ??
          overview?.summary ??
          request.detail ??
          `${request.items.length} รายการ · ขอ ${request.items.reduce((sum, item) => sum + item.quantity, 0)} ชิ้น`}
      </strong>
      {overview && <p className="member-request-activity">{overview.activityTitle}</p>}
      {loan && <p className="member-request-activity">{loan.title}</p>}
      {first && !overview && !clubChoice && (
        <p className="member-request-card-timing">
          {loan && <img src={schedule} alt="" />}
          {loan
            ? `กำหนดคืน ${loan.due}`
            : (linkLabel ?? `${first.day}/11/26 · ${first.start}–${first.end} น.`)}
          <img src={chevron} alt="" />
        </p>
      )}
    </>
  )
  return (
    <article className="member-booking-panel member-request-card">
      {image && <img src={image} alt="" />}
      <div>
        {overview?.static ? (
          <div className="member-request-card-link">{content}</div>
        ) : (
          <Link
            className="member-request-card-link"
            state={clubChoice ? { fromActivity: request.activityId } : undefined}
            to={loan?.to ?? `/member/borrowings/${request.id}`}
          >
            {content}
          </Link>
        )}
        {loan && <RequestLocation location={getRequestLocation(request)} />}
      </div>
    </article>
  )
}
