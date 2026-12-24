import MemberOriginLink from '../../components/member/MemberOriginLink'
import MemberFlowHeading from '../../components/common/MemberFlowHeading'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import {
  borrowingCaseQuery,
  readBorrowingCase,
  scoreBlocked,
} from '../../features/borrowing/booking-policy'
import battery from '../../assets/member/detail/Canon.png'
import clubIcon from '../../assets/member/detail/Svg1.svg'
import stockIcon from '../../assets/member/detail/Svg2.svg'
import eligibleIcon from '../../assets/member/detail/Svg3.svg'
import processIcon from '../../assets/member/detail/Svg4.svg'
import limitsIcon from '../../assets/member/detail/Group1.svg'
import locationIcon from '../../assets/member/detail/Svg5.svg'
import externalIcon from '../../assets/member/detail/CiExternalLink.svg'
import specialReviewIcon from '../../assets/member/detail/special-review.svg'
import warningIcon from '../../assets/member/cart/warning.svg'
import { getEquipment, photographyClub } from '../../features/equipment/catalog'
import { catalogAvailableStock, readCatalogFilters } from '../../features/equipment/catalog-filters'
import { borrowingAccess, guestDailyLimit } from '../../features/borrowing/guest-policy'
import { clubs } from '../../features/clubs/club-directory'

export default function EquipmentDetailPage() {
  const { equipmentId } = useParams()
  const { state } = useLocation()
  const item = getEquipment(equipmentId)
  const [params] = useSearchParams()
  const scenario = readBorrowingCase(params.get('case'))
  const caseQuery = borrowingCaseQuery(scenario)
  const sourceSearch: unknown = state?.catalogSearch
  const catalogSearch =
    typeof sourceSearch === 'string' && sourceSearch.startsWith('?') ? sourceSearch : caseQuery
  const catalogPath = `/member/equipment${catalogSearch}`
  const { date } = readCatalogFilters(new URLSearchParams(catalogSearch))
  const selectedDay = date ? Number(date.slice(-2)) : undefined
  const bookingState = { catalogSearch, selectedDay }
  const restricted = scoreBlocked(scenario)

  if (!item) {
    return (
      <section className="member-booking-content">
        <h1>ไม่พบอุปกรณ์</h1>
        <Link to={catalogPath}>กลับไปหน้ารายการอุปกรณ์</Link>
      </section>
    )
  }

  const club = item.club ?? photographyClub
  const access = borrowingAccess(item.id)
  const membersOnly = access === 'blocked'
  const owningClub = membersOnly ? clubs.find((entry) => entry.name === club) : undefined
  const special = item.permission === 'special'
  const canBook = !restricted && !membersOnly && item.available > 0
  const available = catalogAvailableStock(item, date)
  const status = !available && item.available ? 'ไม่ว่างในวันที่เลือก' : item.status
  const location = item.location ?? 'ห้องชมรมถ่ายภาพ อาคารกิจกรรม'
  const category =
    item.detailCategory ?? (item.category === 'อุปกรณ์เสริม' ? 'กล้องและถ่ายภาพ' : item.category)
  const specialPrinter = item.id === 'EQ-FAB-301'
  const permissionTitle = restricted
    ? 'ไม่สามารถส่งคำขอยืมใหม่ได้'
    : membersOnly
      ? 'เฉพาะสมาชิกชมรม'
      : special && !specialPrinter
        ? 'ต้องรออนุมัติพิเศษ'
        : 'คุณมีสิทธิ์ส่งคำขอยืม'
  const permissionCopy = restricted
    ? 'ตรวจสอบเหตุผลและวิธีปลดข้อจำกัดจากหน้าคะแนน'
    : membersOnly
      ? 'ต้องได้รับอนุมัติเป็นสมาชิกชมรมก่อน'
      : special && !specialPrinter
        ? 'ผู้ดูแลชมรมต้องพิจารณาคำขอเป็นกรณีพิเศษ'
        : `คุณผ่านเงื่อนไขการเป็นผู้ยืมของ ${club}`

  return (
    <>
      <MemberFlowHeading
        title="รายละเอียดอุปกรณ์"
        backTo={catalogPath}
        backLabel="กลับไปหน้ารายการอุปกรณ์"
        subtitle="Equipment Details"
      />
      <div className="member-booking-content member-equipment-detail">
        {specialPrinter && (
          <section className="member-booking-panel member-cart-warning member-detail-special">
            <span>
              <img src={warningIcon} alt="" />
            </span>
            <div>
              <h2>คำขอยืมแบบอนุมัติพิเศษ</h2>
              <p>อุปกรณ์นี้ต้องได้รับอนุมัติจากชมรมเจ้าของ กรุณาอธิบายรายละเอียดกิจกรรมเพื่อให้ผู้ดูแลพิจารณาคำขอ</p>
            </div>
          </section>
        )}
        <section className="member-booking-panel">
          <div className="member-detail-photo">
            <img src={item.id === 'EQ-CAM-442' ? battery : item.image} alt={item.name} />
          </div>
          <div className="member-detail-name">
            <h2>{item.name}</h2>
            <span data-available={available > 0} data-empty={item.available === 0}>
              {status}
            </span>
          </div>
          <p className="member-detail-caption">รหัสอุปกรณ์: #{item.id}</p>
          <div className="member-detail-stock">
            <div className="member-detail-club">
              <span className="member-detail-glyph">
                <img src={clubIcon} alt="" />
              </span>
              <div>
                <small>ชมรมเจ้าของอุปกรณ์</small>
                <strong>{club}</strong>
              </div>
              <span>{category}</span>
            </div>
            <div>
              <strong>
                <img src={stockIcon} alt="" />
                คงเหลือพร้อมใช้
              </strong>
              <b>
                {available}/{item.total} ชิ้น
              </b>
            </div>
            <progress aria-label="คงเหลือพร้อมใช้" value={available} max={item.total} />
            <small>ข้อมูลตัวอย่างวันที่ {selectedDay ?? 26} พ.ย. 2569 จำนวนว่างอ้างอิงเวลา 09:00–15:00</small>
          </div>
        </section>
        <section className="member-booking-panel">
          <h2>สถานะสิทธิ์การยืมของคุณ</h2>
          <div
            className="member-detail-callout member-permission"
            data-permission={
              restricted
                ? 'members-only'
                : specialPrinter
                  ? 'normal'
                  : (item.permission ?? 'normal')
            }
          >
            <span className="member-detail-glyph">
              {!restricted && (!item.permission || specialPrinter) ? (
                <img src={eligibleIcon} alt="" />
              ) : (
                <img src={processIcon} alt="" />
              )}
            </span>
            <div>
              <strong>{permissionTitle}</strong>
              <p>{permissionCopy}</p>
              {restricted && (
                <MemberOriginLink to={`/member/reliability-score${caseQuery}`}>
                  ดูคะแนนและข้อจำกัด
                </MemberOriginLink>
              )}
            </div>
          </div>
          <div className="member-detail-callout member-permission-note" data-special={special}>
            <span className="member-detail-glyph">
              <img src={special ? specialReviewIcon : processIcon} alt="" />
            </span>
            <div>
              <strong>
                {membersOnly
                  ? 'ยังส่งคำขอไม่ได้'
                  : !item.available
                    ? item.status
                    : specialPrinter
                      ? 'ต้องรออนุมัติพิเศษ'
                      : special
                        ? 'การอนุมัติพิเศษ'
                        : 'กระบวนการอนุมัติปกติ'}
              </strong>
              <p>
                {membersOnly ? (
                  'เฉพาะสมาชิกชมรมเจ้าของอุปกรณ์'
                ) : !item.available ? (
                  'ขณะนี้ไม่มีอุปกรณ์พร้อมให้ยืม'
                ) : specialPrinter ? (
                  'หลังส่งคำขอ ผู้ดูแลจะตรวจสอบเหตุผลและรายละเอียดกิจกรรมก่อนตัดสินใจ การส่งคำขอไม่รับประกันว่าจะได้รับอุปกรณ์'
                ) : special ? (
                  'ผู้ดูแลชมรมจะพิจารณาเหตุผลและรายละเอียดกิจกรรม'
                ) : (
                  <>
                    การส่งคำขอไม่ได้หมายความว่าได้รับอุปกรณ์ทันที
                    <br />
                    Staff จะตรวจสอบคำขอก่อน
                  </>
                )}
              </p>
              {owningClub && (
                <MemberOriginLink to={`/member/clubs/${owningClub.id}${caseQuery}`}>
                  ดูข้อมูลชมรม
                </MemberOriginLink>
              )}
            </div>
          </div>
        </section>
        <section className="member-booking-panel">
          <h2>รายละเอียดอุปกรณ์</h2>
          <p>{item.description ?? `${item.name} · ข้อมูลตัวอย่างสำหรับทดสอบการใช้งาน`}</p>
          <div className="member-detail-callout member-detail-fact">
            <img src={stockIcon} alt="" />
            <div>
              <strong>อุปกรณ์ที่ได้รับ</strong>
              <p>{item.included ?? item.name}</p>
            </div>
          </div>
          <div className="member-detail-callout member-booking-location member-detail-fact">
            <img src={locationIcon} alt="" />
            <div>
              <strong>จุดรับ–คืน</strong>
              <p>{location}</p>
            </div>
            {!location.startsWith('ยังไม่ระบุ') && (
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`}
                target="_blank"
                rel="noreferrer"
                aria-label="เปิดจุดรับ–คืนในแผนที่"
              >
                <img src={externalIcon} alt="" />
              </a>
            )}
          </div>
        </section>
        <section className="member-booking-panel">
          <h2>
            <img src={limitsIcon} alt="" />
            เงื่อนไขการยืม
          </h2>
          {access !== 'member' && !membersOnly && (
            <p>
              Guest ของ{club} · ยืมได้สูงสุด {guestDailyLimit} ชิ้นต่อคนต่อวัน · คืนภายในวันเดียวกัน
              {access === 'guarantor' && ' · ต้องระบุอีเมล CMU ของผู้รับรอง'}
            </p>
          )}
          <dl className="member-booking-facts">
            <div>
              <dt>สูงสุดต่อคำขอ</dt>
              <dd>{item.maxPerRequest ? `${item.maxPerRequest} ชิ้น` : 'ตามกติกาชมรม'}</dd>
            </div>
            <div>
              <dt>ระยะเวลายืมสูงสุด</dt>
              <dd>
                {item.maxDuration ??
                  (membersOnly
                    ? 'ให้ยืมเฉพาะสมาชิกชมรมเจ้าของ'
                    : special
                      ? 'ต้องได้รับการอนุมัติพิเศษจากผู้ดูแลชมรม'
                      : 'ยืมได้ตามเงื่อนไขของชมรมเจ้าของ')}
              </dd>
            </div>
          </dl>
          <p>ตรวจสอบสภาพอุปกรณ์ก่อนรับและเมื่อคืน ต้องคืนภายในกำหนด และปฏิบัติตามนโยบายของชมรมเจ้าของ</p>
        </section>
        <div className="member-flow-actions member-equipment-detail-actions">
          <Link to={catalogPath}>กลับไปหน้ารายการอุปกรณ์</Link>
          {canBook ? (
            <>
              <Link
                className="member-flow-primary"
                to={`availability${caseQuery}`}
                state={bookingState}
              >
                {special ? 'ส่งคำขออนุมัติพิเศษ' : 'ส่งคำขอยืม'}
              </Link>
              <Link
                to={`availability${borrowingCaseQuery(scenario, { intent: 'cart' })}`}
                state={bookingState}
              >
                เพิ่มลงตะกร้า
              </Link>
            </>
          ) : (
            <button disabled>
              {restricted ? 'ไม่สามารถส่งคำขอยืมใหม่ได้' : membersOnly ? 'เฉพาะสมาชิก' : 'ไม่พร้อมให้ยืม'}
            </button>
          )}
        </div>
      </div>
    </>
  )
}
