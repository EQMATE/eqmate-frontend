import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  ClipboardList,
  FileCheck2,
  List,
  PackageMinus,
  RotateCcw,
  type LucideIcon,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import cameraArtwork from '../../../assets/member/account/club-camera.svg'
import StatusBadge from '../../../components/member/StatusBadge'
import EquipmentThumb from '../../../components/member/EquipmentThumb'
import { useMemberBack } from '../../../utils/useMemberBack'
import { getEquipment } from '../../equipment/catalog'
import { card, frame } from '../../returns/components/ReturnDropoffLayout'
import { dropoffStatus } from '../home-summary'
import { pickupSummary, type TrackedActivity, type TrackedRequest } from '../tracking'
import BookingSchedule from './BookingSchedule'
import RequestCancelDialog from './RequestCancelDialog'

type ActiveRequest = TrackedRequest & { pickup: NonNullable<TrackedRequest['pickup']> }

function LoanLink({
  to,
  icon: Icon,
  children,
}: {
  to: string
  icon: LucideIcon
  children: string
}) {
  return (
    <Link to={to} className="tap flex min-h-14 items-center gap-3 py-3 text-sm font-semibold">
      <Icon aria-hidden size={19} className="shrink-0 text-ink-muted" />
      <span className="flex-1">{children}</span>
      <ChevronRight aria-hidden size={18} className="shrink-0 text-ink-muted" />
    </Link>
  )
}

export default function ActivePickupLoan({
  activity,
  request,
  cancel,
  cancelDemo,
}: {
  activity: TrackedActivity
  request: ActiveRequest
  cancel: boolean
  cancelDemo?: 'cancel-retry' | 'cancel-review'
}) {
  const base = `/member/borrowings/${request.id}`
  const activityPath = `/member/activities/${activity.id}?tab=approved`
  const back = useMemberBack(activityPath, 'กลับกิจกรรม')
  const { pendingInspection, returnTo } = dropoffStatus(request.id, `${base}/return?state=current`)
  const { received, released, reserved } = pickupSummary(request)
  const approvedItems = request.items.filter(
    ({ equipmentId }) => (request.approved?.[equipmentId] ?? 0) > 0,
  )
  const reduced = Boolean(request.reduction && !reserved && !released)
  const requestedCancellation = request.pickupRemainderCancellation
  const canCancelRemainder = reserved > 0 && !requestedCancellation

  return (
    <>
      <header className="mx-auto grid w-full max-w-[560px] grid-cols-[48px_1fr_48px] items-center px-4 pt-[max(16px,env(safe-area-inset-top))] pb-1">
        <Link {...back} className="tap grid size-12 place-items-center rounded-full bg-frost">
          <ChevronLeft aria-hidden size={21} />
        </Link>
        <h1 className="text-center text-[22px] leading-9 font-bold min-[370px]:text-[26px]">
          รายละเอียดการยืม
        </h1>
      </header>
      <div className={`member-loan-detail ${frame} pb-[max(24px,env(safe-area-inset-bottom))]!`}>
        <section className={`${card} min-w-0 p-[18px] wrap-anywhere`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[13px] font-medium text-ink-muted">{request.id}</span>
            <StatusBadge
              label={pendingInspection ? 'รอ Staff ตรวจรับ' : reserved ? 'รับบางส่วน' : request.status}
              tone={pendingInspection ? 'neutral' : 'warning'}
              icon={pendingInspection ? 'hourglass' : 'package'}
            />
          </div>
          <h2 className="mt-2 text-xl font-bold">{activity.title}</h2>
          <p className="mt-1 text-sm text-ink-muted">{request.club}</p>
          <div className="mt-4 border-t border-dashed border-[#d6dce8] pt-4">
            <h3 className="text-sm font-semibold">อุปกรณ์ที่รับ · {received} ชิ้น</h3>
            <ul className="divide-y divide-sunken">
              {approvedItems.map(({ equipmentId, quantity }) => {
                const equipment = getEquipment(equipmentId)
                const count = request.pickup.quantities[equipmentId] ?? 0
                const approved = request.approved?.[equipmentId] ?? 0
                const codes = request.pickupAssetCodes?.[equipmentId]
                return (
                  <li key={equipmentId} className="flex items-center gap-3 py-3">
                    <EquipmentThumb
                      image={equipmentId === 'EQ-CAM-110' ? cameraArtwork : equipment?.image}
                      alt=""
                      className="size-14!"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2 text-sm font-semibold">
                        <span>{equipment?.name ?? equipmentId}</span>
                        <span className="shrink-0">×{count}</span>
                      </div>
                      <p className="mt-1 text-xs leading-5 text-ink-muted">
                        {equipmentId}
                        {codes && codes !== equipmentId && (
                          <>
                            {' '}
                            ·{' '}
                            {codes.split(',').map((code, index, all) => (
                              <span key={index} className="mr-1 inline-block">
                                {code.trim()}
                                {index < all.length - 1 && ','}
                              </span>
                            ))}
                          </>
                        )}
                      </p>
                      {(approved !== quantity || count !== approved) && (
                        <p className="text-xs text-tone-warning">
                          {released && count === 0
                            ? 'สมัครใจไม่รับ · คืนยอดสำรองแล้ว'
                            : `อนุมัติ ${approved} ชิ้น · รับจริง ${count} ชิ้น`}
                        </p>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
          <div className="flex flex-wrap justify-between gap-1 border-t border-sunken pt-3 text-[13px]">
            <span className="text-ink-muted">ผู้รับอุปกรณ์</span>
            <span className="font-medium">สมชาย ใจดี · 660610999</span>
          </div>
          {reserved > 0 && (
            <p className="mt-2 text-sm text-tone-warning">อีก {reserved} ชิ้นรอตรวจสอบ</p>
          )}
          {released > 0 && (
            <p className="mt-2 text-sm text-ink-muted">
              คืนยอดสำรอง {released} ชิ้นแล้ว · ไม่ถือเป็น No-show
            </p>
          )}
          {requestedCancellation && (
            <p role="status" className="mt-2 text-sm text-ink-muted">
              ส่งคำขอยกเลิกส่วนที่ยังไม่ได้รับแล้ว · {requestedCancellation.reason}
            </p>
          )}
          <Link
            className="tap mt-4 flex min-h-12 items-center justify-center gap-2 rounded-full bg-accent text-sm font-semibold text-white"
            to={`${base}/pickup/receipt`}
          >
            <FileCheck2 aria-hidden size={18} />
            ดูหลักฐานการรับ
          </Link>
        </section>
        <BookingSchedule
          pickupLocation={request.location}
          items={approvedItems}
          returnDay={request.returnDay}
          actualPickup={request.pickup}
        />
        <nav aria-label="จัดการการยืม" className={`${card} divide-y divide-sunken px-[18px]`}>
          {pendingInspection ? (
            <LoanLink to={returnTo} icon={ClipboardList}>
              ดูใบคืน
            </LoanLink>
          ) : (
            <>
              {!reduced && (
                <LoanLink to={returnTo} icon={ClipboardList}>
                  รายละเอียดการคืน
                </LoanLink>
              )}
              <LoanLink to={`${base}/return?state=early`} icon={RotateCcw}>
                {reduced ? 'แจ้งปัญหา / คืนก่อนกำหนด' : 'คืนอุปกรณ์ก่อนกำหนด'}
              </LoanLink>
            </>
          )}
          {!reduced && (
            <LoanLink
              to={`${base}/issue${request.damageReport ? '/status' : ''}`}
              icon={CircleAlert}
            >
              {request.damageReport ? 'ติดตามผลตรวจสอบ' : 'แจ้งปัญหาอุปกรณ์'}
            </LoanLink>
          )}
          {canCancelRemainder && (
            <LoanLink to={`${base}/cancel`} icon={PackageMinus}>
              ขอยกเลิกส่วนที่ยังไม่ได้รับ
            </LoanLink>
          )}
          {reduced ? (
            <LoanLink to="/member/borrowings" icon={List}>
              กลับรายการของฉัน
            </LoanLink>
          ) : (
            <LoanLink to={activityPath} icon={CalendarDays}>
              ดูกิจกรรม
            </LoanLink>
          )}
        </nav>
        {cancel && canCancelRemainder && (
          <RequestCancelDialog
            key={request.id}
            request={request}
            remainder={reserved}
            demoCase={cancelDemo}
          />
        )}
      </div>
    </>
  )
}
