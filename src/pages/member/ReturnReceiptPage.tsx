import StaffContactCard from '../../components/member/StaffContactCard'
import { useLocation, useParams } from 'react-router-dom'
import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import receiptCheck from '../../assets/member/transactions/return-check.svg'
import DropoffReceipt from '../../features/returns/components/DropoffReceipt'
import { getReturnReceipt } from '../../features/returns/return-history'

export default function ReturnReceiptPage() {
  const { receiptId } = useParams()
  const { state } = useLocation()
  if (receiptId?.startsWith('drop-')) return <DropoffReceipt key={receiptId} id={receiptId} />
  const result = getReturnReceipt(receiptId)
  const { record, receipt } = result ?? {}

  return (
    <>
      <MemberFlowHeading
        title="หลักฐานการคืนอุปกรณ์"
        subtitle="Equipment Return Receipt"
        backTo={
          record ? `/member/borrowings/${record.requestId}/return` : '/member/history?tab=history'
        }
        backState={state}
        backLabel="กลับไปรายละเอียดการคืน"
      />
      <div className="member-booking-content member-receipt-view">
        {receipt && record ? (
          <>
            <section className="member-booking-panel">
              <div className="member-receipt-title">
                <img src={receiptCheck} alt="" />
                <h2>รับคืนอุปกรณ์แล้ว</h2>
                <p>ใบรับคืนครั้งที่ {receipt.number}</p>
                <strong>{receipt.id}</strong>
              </div>
              <dl className="member-receipt-facts">
                <div>
                  <dt>เลขคำขอยืม</dt>
                  <dd>{record.requestId}</dd>
                </div>
                <div>
                  <dt>ชมรม</dt>
                  <dd>{record.club}</dd>
                </div>
                <div>
                  <dt>วันที่รับคืน</dt>
                  <dd>{receipt.date}</dd>
                </div>
                <div>
                  <dt>เวลารับคืน</dt>
                  <dd>{receipt.time}</dd>
                </div>
                <div>
                  <dt>ผู้ยืม</dt>
                  <dd>สมชาย ใจดี</dd>
                </div>
                <div>
                  <dt>ผู้รับคืน</dt>
                  <dd>Staff · {record.club}</dd>
                </div>
              </dl>
              {receipt.inspection && <p>ผลตรวจจาก Staff · {receipt.inspection}</p>}
              <h2>อุปกรณ์ที่รับคืน</h2>
              {receipt.entries.map((entry) => {
                const item = record.items.find((item) => item.id === entry.itemId)
                return (
                  <div className="member-receipt-item" key={entry.itemId}>
                    <strong>{item?.name ?? entry.itemId}</strong>
                    <p>
                      {entry.quantity} ชิ้น · {entry.itemId}
                      {item?.tracking && ` · ${item.tracking}`}
                    </p>
                    <span data-condition={entry.condition}>สภาพ: {entry.condition}</span>
                    {entry.condition === 'ชำรุด' && (
                      <p className="member-return-issue">
                        พบ{item?.name ?? 'อุปกรณ์'}ชำรุด
                        <br />
                        เจ้าหน้าที่อยู่ระหว่างตรวจสอบ
                      </p>
                    )}
                  </div>
                )
              })}
              <dl className="member-receipt-facts">
                <div>
                  <dt>รับคืนครั้งนี้</dt>
                  <dd>{receipt.quantity} ชิ้น</dd>
                </div>
                <div>
                  <dt>คงเหลือ ณ เวลารับคืน</dt>
                  <dd>{receipt.remaining} ชิ้น</dd>
                </div>
              </dl>
            </section>
            <StaffContactCard club={record.club} />
          </>
        ) : (
          <p className="member-catalog-empty">ไม่พบใบรับคืนอุปกรณ์</p>
        )}
      </div>
    </>
  )
}
