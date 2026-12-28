import { useState } from 'react'
import { useLocation, useParams, useSearchParams } from 'react-router-dom'
import MemberOriginLink from '../../components/member/MemberOriginLink'
import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import ClubApplicationSheet from '../../components/member/ClubApplicationSheet'
import { clubs, membershipStatus } from '../../features/clubs/club-directory'
import { photographyClub, searchableEquipment } from '../../features/equipment/catalog'
import { borrowingCaseQuery, readBorrowingCase } from '../../features/borrowing/booking-policy'

export default function ClubDetailPage() {
  const { clubId } = useParams()
  const club = clubs.find((entry) => entry.id === clubId)
  const { search } = useLocation()
  return club ? (
    <ClubEquipment key={club.id} club={club} />
  ) : (
    <MemberFlowHeading
      title="ไม่พบชมรม"
      backTo={`/member/clubs${search}`}
      backLabel="กลับไปรายชื่อชมรม"
    />
  )
}

function ClubEquipment({ club }: { club: (typeof clubs)[number] }) {
  const [open, setOpen] = useState(false)
  const [, refresh] = useState(0)
  const status = membershipStatus(club)
  const { search } = useLocation()
  const [params] = useSearchParams()
  const caseQuery = borrowingCaseQuery(readBorrowingCase(params.get('case')))
  const items = searchableEquipment.filter((entry) => (entry.club ?? photographyClub) === club.name)

  return (
    <>
      <MemberFlowHeading
        title={club.name}
        backTo={`/member/clubs${search}`}
        backLabel="กลับไปรายชื่อชมรม"
      />
      <div className="member-booking-content">
        <p role="status">
          {club.name} · {status}
        </p>
        {status !== 'สมาชิก' && status !== 'รอเปิดใช้' && (
          <div className="member-flow-actions">
            <button
              type="button"
              className="member-flow-primary"
              aria-haspopup="dialog"
              onClick={() => setOpen(true)}
            >
              {status === 'รออนุมัติ' ? 'รอตอบรับ' : status === 'ถูกปฏิเสธ' ? 'ไม่อนุมัติ' : 'ขอเข้าร่วม'}
            </button>
          </div>
        )}
        <h2>รายการอุปกรณ์</h2>
        {items.map((item) => (
          <MemberOriginLink
            key={item.id}
            className="member-booking-panel"
            to={`/member/equipment/${item.id}${caseQuery}`}
          >
            <div className="member-booking-item">
              <img src={item.image} alt="" />
              <div>
                <h3>{item.name}</h3>
                <p>#{item.id}</p>
                <p>
                  {item.available}/{item.total} ชิ้น
                </p>
              </div>
            </div>
          </MemberOriginLink>
        ))}
        {!items.length && <p className="member-catalog-empty">ยังไม่มีรายการอุปกรณ์</p>}
      </div>
      {open && (
        <ClubApplicationSheet
          club={club}
          equipmentCount={items.reduce((count, item) => count + item.total, 0)}
          openLending={items.some((item) => item.permission !== 'members-only')}
          onChange={() => refresh((revision) => revision + 1)}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}
