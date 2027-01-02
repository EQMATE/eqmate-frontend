import LoanDetail from '../../features/returns/components/LoanDetail'
import { pendingDropoffReceipt } from '../../features/returns/dropoff'
import { Navigate, Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import BookingSchedule from '../../features/borrowing/components/BookingSchedule'
import PickupEquipmentCard from '../../features/borrowing/components/PickupEquipmentCard'
import RequestCard, { RequestLocation } from '../../features/borrowing/components/RequestCard'
import batteryIcon from '../../assets/member/transactions/return-battery.svg'
import memoryIcon from '../../assets/member/transactions/return-memory.svg'
import receiptIcon from '../../assets/member/transactions/return-receipt.svg'
import chevronIcon from '../../assets/member/transactions/return-chevron.svg'
import overdueIcon from '../../assets/member/transactions/return-clock.svg'
import documentIcon from '../../assets/member/transactions/return-document.svg'
import overdueBatteryIcon from '../../assets/member/transactions/return-overdueBattery.svg'
import overdueMemoryIcon from '../../assets/member/transactions/return-overdueMemory.svg'
import MultiClubDropoffDemo from '../../features/returns/components/MultiClubDropoffDemo'
import { demoScenarios } from '../../features/returns/multi-club-demo'
import MemberDropoff from '../../features/returns/components/MemberDropoff'
import {
  currentLoans,
  getReturnHistory,
  returnSummary,
} from '../../features/returns/return-history'
import { getEquipment } from '../../features/equipment/catalog'
import { getRequestLocation, getActivities, getRequestExample, getReturnExample, pickupSummary } from '../../features/borrowing/tracking'
import { getScoreCase, scoreCaseQuery } from '../../features/reliability-score/score-data'

export default function ReturnDetailPage() {
  const { requestId } = useParams()
  const [params] = useSearchParams()
  const demo = requestId === 'TX-HK-002'
    ? demoScenarios.find(({ id }) => id === params.get('demo'))
    : undefined
  if (demo) return <MultiClubDropoffDemo key={demo.id} scenario={demo.id} />
  if (requestId === 'TX-HK-002' && !params.has('state')) return <LoanDetail />
  if (requestId && params.get('view') === 'details')
    return <Navigate replace to={`/member/borrowings/${requestId}${scoreCaseQuery(params.get('case'))}`} />
  return <ReturnDetail />
}

function ReturnDetail() {
  const { requestId } = useParams()
  const { state } = useLocation()
  const [params] = useSearchParams()
  const record = getReturnHistory().find((entry) => entry.requestId === requestId)
  const activity = getRequestExample(requestId, params.get('case')) ?? getReturnExample(requestId) ?? getActivities(true).find((entry) =>
    entry.requests.some((request) => request.id === requestId),
  )
  const tracked = activity?.requests.find((request) => request.id === requestId)
  const scoreScenario = params.get('case')
  const overdueRequested = !tracked?.returns && params.get('state') === 'overdue'
  const scoreOverdue =
    overdueRequested &&
    getScoreCase(scoreScenario).actions.find(
      (action) => action.kind === 'overdue' && action.requestId === requestId,
    )
  const overdue = overdueRequested && (requestId === 'TX-PH-003' || Boolean(scoreOverdue))
  const early = !tracked?.returns && params.get('state') === 'early'
  const loan =
    activity &&
    currentLoans([activity]).find(
      (entry) => entry.request.id === requestId && entry.outstanding.length,
    )
  if (
    loan &&
    !scoreOverdue &&
    state?.historySearch === undefined &&
    params.get('view') !== 'details'
  ) {
    const receipt = pendingDropoffReceipt(loan.request.id)
    if (receipt)
      return (
        <Navigate
          replace
          state={state}
          to={'/member/returns/' + receipt + scoreCaseQuery(scoreScenario)}
        />
      )
    return (
      <MemberDropoff
        key={loan.request.id}
        loan={loan}
        location={getRequestLocation(loan.request)}
        backTo={state?.fromHome ? '/member' : '/member/borrowings'}
      />
    )
  }
  if (early && tracked?.pickup && activity) {
    const base = `/member/borrowings/${tracked.id}`
    const pickup = tracked.pickup
    const { received } = pickupSummary(tracked)
    const receivedItems = tracked.items.filter((item) => pickup.quantities[item.equipmentId] > 0)
    const music = tracked.id === 'TX-MU-002'
    return (
      <>
        <MemberFlowHeading title="คืนอุปกรณ์ก่อนกำหนด" backTo={base} backLabel="กลับรายละเอียดการยืม" />
        <div
          className="member-booking-content member-pickup-content member-active-pickup member-partial-approval-detail member-early-return"
          data-music={music}
        >
          <RequestCard
            request={tracked}
            overview={{
              activityTitle: activity.title,
              static: true,
              summary: `รับจริง ${received} ชิ้น`,
            }}
          />
          <h2>{music ? 'อุปกรณ์ที่กำลังยืม' : 'อุปกรณ์ที่รับจริง'}</h2>
          {receivedItems.map((item) => {
            const approved = tracked.approved?.[item.equipmentId] ?? 0
            const count = pickup.quantities[item.equipmentId]
            return (
              <PickupEquipmentCard
                key={item.equipmentId}
                equipmentId={item.equipmentId}
                equipmentCode={music ? item.equipmentId : `#${item.equipmentId}`}
                assetCode={music ? tracked.pickupAssetCodes?.[item.equipmentId] : undefined}
                requested={item.quantity}
                approved={approved}
                badgeLabel={
                  count < approved
                    ? 'รับบางส่วน'
                    : approved < item.quantity
                      ? 'รับตามที่อนุมัติ'
                      : 'ครบจำนวน'
                }
                summary={music ? `อนุมัติ ${approved} · รับจริง ${count} ชิ้น` : `รับจริง ${count} ชิ้น`}
              />
            )
          })}
          <section className="member-booking-panel member-pickup-reminder">
            <h2>คืนอุปกรณ์ก่อนกำหนด</h2>
            <p>
              {music ? (
                'นำไมค์ไปคืนที่ห้องชมรมดนตรี · อัปเดตเมื่อ Staff ตรวจรับ'
              ) : (
                <>
                  นำอุปกรณ์ที่ไม่ต้องการใช้ไปคืนให้ Staff ·<br />
                  คืนบางส่วนหรือทั้งหมดได้
                  <br />
                  อัปเดตยอดเมื่อ Staff ตรวจรับสำเร็จ
                </>
              )}
            </p>
          </section>
          <BookingSchedule
            items={receivedItems}
            actualPickup={pickup}
            returnDay={tracked.returnDay}
          />
          <div className="member-flow-actions member-stacked-actions">
            <Link
              className="member-flow-primary"
              to={`${base}/issue${tracked.damageReport ? '/status' : ''}`}
            >
              {tracked.damageReport ? 'ติดตามผลตรวจสอบ' : 'แจ้งปัญหาอุปกรณ์'}
            </Link>
            <Link to={base}>กลับรายละเอียดการยืม</Link>
          </div>
        </div>
      </>
    )
  }
  const current =
    !tracked?.returns && (early || params.get('state') === 'current' || Boolean(tracked?.pickup))
  const showRecordedReturn = !overdue && !current
  const currentItems = tracked?.pickup
    ? tracked.items
        .filter((item) => (tracked.pickup?.quantities[item.equipmentId] ?? 0) > 0)
        .map((item) => ({
          id: item.equipmentId,
          name: getEquipment(item.equipmentId)?.name ?? item.equipmentId,
          tracking: tracked.pickupAssetCodes?.[item.equipmentId],
          received: tracked.pickup?.quantities[item.equipmentId] ?? 0,
          returned: 0,
          condition: 'ปกติ' as const,
        }))
    : []
  const items = current ? currentItems : (record?.items ?? [])
  const summary = record && !current ? returnSummary(record) : null
  const received = items.reduce((sum, item) => sum + item.received, 0)
  const returned = showRecordedReturn ? (summary?.returned ?? 0) : 0
  const receipts = showRecordedReturn ? (record?.receipts ?? []) : []
  const detailed = receipts.length > 0
  const location = showRecordedReturn
    ? record?.location
    : tracked
      ? getRequestLocation(tracked)
      : record?.location
  const historySearch =
    typeof state?.historySearch === 'string' && state.historySearch.startsWith('?')
      ? state.historySearch
      : ''
  const backTo = scoreOverdue
    ? `/member/reliability-score${scoreCaseQuery(scoreScenario)}`
    : showRecordedReturn
      ? `/member/history${historySearch || '?tab=history' + scoreCaseQuery(scoreScenario).replace(/^\?/, '&')}`
      : '/member/borrowings'
  const itemHeading = showRecordedReturn ? (detailed ? 'รายการอุปกรณ์' : 'อุปกรณ์ที่รับคืน') : 'อุปกรณ์ที่ต้องคืน'
  const visibleItems =
    showRecordedReturn && !tracked?.returns ? items.filter((item) => item.returned > 0) : items

  return (
    <>
      <MemberFlowHeading
        title={early ? 'คืนอุปกรณ์ก่อนกำหนด' : showRecordedReturn ? 'ประวัติการคืน' : 'รายละเอียดการคืน'}
        backTo={state?.fromHome ? '/member' : backTo}
        backLabel={state?.fromHome ? 'กลับหน้าแรก' : 'กลับไปรายการยืม'}
      />
      <div
        className="member-booking-content member-return-view"
        data-return-detailed={detailed || overdue}
        data-return-overdue={overdue}
      >
        {items.length ? (
          <>
            {overdue && (
              <section className="member-booking-panel member-overdue">
                <h2>
                  <img src={overdueIcon} alt="" />
                  เกินกำหนดคืนอุปกรณ์
                </h2>
                <strong>เกินกำหนด 1 วัน</strong>
                <p>กำหนดคืน {record?.due}</p>
                <p>กรุณานำอุปกรณ์ที่ค้างคืนไปคืนให้ชมรมโดยเร็วที่สุด</p>
              </section>
            )}
            <section className="member-booking-panel member-return-summary">
              <div className="member-detail-name">
                <strong>{requestId}</strong>
                {overdue && <img src={documentIcon} alt="" />}
                {showRecordedReturn && (
                  <div className="member-return-badges">
                    {detailed && record?.late && <span data-late>คืนล่าช้า</span>}
                    <span data-complete={summary?.complete}>
                      {summary?.complete ? 'คืนครบแล้ว' : 'คืนบางส่วน'}
                    </span>
                  </div>
                )}
              </div>
              {overdue ? (
                <>
                  <strong>{record?.club}</strong>
                  <p>{record?.title}</p>
                </>
              ) : (
                <>
                  {current ? <h2>{activity?.title}</h2> : record && <h2>{record.title}</h2>}
                  <p>{record?.club ?? tracked?.club}</p>
                </>
              )}
              <dl className="member-return-totals">
                <div>
                  <dt>รับจริง</dt>
                  <dd>{received} ชิ้น</dd>
                </div>
                <div>
                  <dt>คืนแล้ว</dt>
                  <dd>{returned} ชิ้น</dd>
                </div>
                <div>
                  <dt>{overdue || (showRecordedReturn && !detailed) ? 'ค้างคืน' : 'ยังต้องคืน'}</dt>
                  <dd>{received - returned} ชิ้น</dd>
                </div>
              </dl>
            </section>
            {tracked?.pickup && (
              <section className="member-booking-panel">
                <h2>{tracked.status}</h2>
                {tracked.inspection && <p>ผลตรวจล่าสุด · {tracked.inspection}</p>}
                <Link to={`/member/borrowings/${tracked.id}/pickup/receipt`}>ดูหลักฐานการรับ</Link>
              </section>
            )}
            {detailed && <h2>{itemHeading}</h2>}
            {overdue && (
              <div className="member-detail-name member-return-item-heading">
                <h2>{itemHeading}</h2>
                <p>{items.length} รายการ</p>
              </div>
            )}
            <section className="member-booking-panel member-return-items">
              {!detailed && !overdue && <h2>{itemHeading}</h2>}
              {visibleItems.map((item) => {
                const icon =
                  item.id === 'EQ-CAM-442'
                    ? overdue
                      ? overdueBatteryIcon
                      : batteryIcon
                    : item.id === 'EQ-SD-005'
                      ? overdue
                        ? overdueMemoryIcon
                        : memoryIcon
                      : undefined
                return (
                  <div className="member-return-item" key={item.id}>
                    {icon && (detailed || overdue) && (
                      <span className="member-return-item-icon">
                        <img src={icon} alt="" />
                      </span>
                    )}
                    <div>
                      <h3>
                        {item.name}
                        {showRecordedReturn &&
                          !detailed &&
                          item.returned > 1 &&
                          ` · ${item.returned} ตัว`}
                      </h3>
                      <p>
                        {item.id}
                        {!overdue && item.tracking && ` · ${item.tracking}`}
                      </p>
                      {(detailed || !showRecordedReturn) && (
                        <div className="member-detail-name">
                          <b>
                            {showRecordedReturn
                              ? `คืนแล้ว ${item.returned}/${item.received} ชิ้น`
                              : `ค้างคืน ${item.received} ชิ้น`}
                          </b>
                          {showRecordedReturn && (
                            <span data-condition={item.condition}>{item.condition}</span>
                          )}
                        </div>
                      )}
                      {showRecordedReturn && item.condition === 'ชำรุด' && (
                        <Link
                          className="member-return-issue"
                          to={`/member/borrowings/${requestId}/issue/status?case=return-investigation`}
                          state={state}
                        >
                          <strong>รอตรวจสอบความเสียหาย</strong>
                          <br />
                          เจ้าหน้าที่อยู่ระหว่างตรวจสอบรายละเอียดเพิ่มเติม
                        </Link>
                      )}
                    </div>
                  </div>
                )
              })}
              {showRecordedReturn &&
                items
                  .filter((item) => item.returned < item.received)
                  .map((item) => (
                    <strong className="member-return-outstanding" key={item.id}>
                      ยังค้างคืน: {item.name} · {item.tracking ?? item.id} ·{' '}
                      {item.received - item.returned} ชิ้น
                    </strong>
                  ))}
            </section>
            <section className="member-booking-panel">
              <h2>{showRecordedReturn ? 'ข้อมูลการคืน' : 'การคืนอุปกรณ์'}</h2>
              <dl className="member-receipt-facts">
                {!overdue && (record?.due || tracked?.items[0]) && (
                  <div>
                    <dt>กำหนดคืน</dt>
                    <dd>
                      {current
                        ? `${tracked?.returnDay ?? tracked?.items[0].day} พ.ย. 2569 · ${tracked?.items[0].end} น.`
                        : record?.due}
                    </dd>
                  </div>
                )}
                {showRecordedReturn && (
                  <div>
                    <dt>คืนล่าสุด</dt>
                    <dd>{record?.returnedAt}</dd>
                  </div>
                )}
                {showRecordedReturn && detailed && (
                  <div>
                    <dt>จุดคืน</dt>
                    <dd>{location}</dd>
                  </div>
                )}
              </dl>
              {location &&
                (showRecordedReturn ? (
                  !detailed && <p>{location}</p>
                ) : (
                  <RequestLocation location={location} />
                ))}
              {!showRecordedReturn && (
                <p className="member-return-help">
                  นำอุปกรณ์ไปคืนและแจ้งเจ้าหน้าที่หากพบการชำรุดหรือสูญหาย สถานะจะอัปเดตเมื่อเจ้าหน้าที่บันทึกการรับคืน
                </p>
              )}
              {overdue && (
                <p className="member-return-extension-note">ไม่สามารถขยายเวลายืมได้ตามเงื่อนไขของชมรม</p>
              )}
            </section>
            {!!receipts.length && (
              <section className="member-booking-panel">
                <div className="member-detail-name">
                  <h2>ใบรับคืนอุปกรณ์</h2>
                  <p>{receipts.length} ครั้ง</p>
                </div>
                {receipts.map((receipt) => (
                  <Link
                    className="member-return-receipt-link"
                    key={receipt.id}
                    to={`/member/returns/${receipt.id}`}
                    state={state}
                  >
                    <span>
                      <img src={receiptIcon} alt="" />
                    </span>
                    <div>
                      <strong>ใบรับคืนครั้งที่ {receipt.number}</strong>
                      <small>
                        {receipt.date} · {receipt.time} · {receipt.quantity} ชิ้น
                      </small>
                    </div>
                    <img src={chevronIcon} alt="" />
                  </Link>
                ))}
              </section>
            )}

            {overdue && (
              <div className="member-flow-actions">
                <Link to={backTo}>{scoreOverdue ? 'กลับหน้าคะแนน' : 'รายการของฉัน'}</Link>
              </div>
            )}
          </>
        ) : scoreOverdue && scoreOverdue.kind === 'overdue' ? (
          <>
            <section className="member-booking-panel member-overdue">
              <h2>
                <img src={overdueIcon} alt="" />
                {scoreOverdue.title}
              </h2>
              <strong>{scoreOverdue.requestId}</strong>
              <p>
                {scoreOverdue.club} · {scoreOverdue.detail}
              </p>
              <p>{scoreOverdue.action}</p>
            </section>
            <p className="member-booking-panel">ข้อมูลตัวอย่างยังไม่มีรายการอุปกรณ์สำหรับคำขอนี้</p>
            <div className="member-flow-actions">
              <Link to={backTo}>กลับหน้าคะแนน</Link>
            </div>
          </>
        ) : (
          <p className="member-catalog-empty">ไม่พบรายละเอียดการคืน</p>
        )}
      </div>
    </>
  )
}
