import StatusBadge from '../../../components/member/StatusBadge'
import { awaitingInspection } from '../../borrowing/status-labels'
import RequestCancelDialog from '../../borrowing/components/RequestCancelDialog'
import { multiClubDropoffKey, pendingDropoffReceipt } from '../dropoff'
import { useRef, useState } from 'react'
import {
  ArrowRight,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileCheck,
  Ellipsis,
  Scan,
  Search,
  TriangleAlert,
  Info,
  Hourglass,
  ClipboardList,
  MapPin,
  Phone,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import cameraArtwork from '../../../assets/member/account/club-camera.svg'
import { getEquipment } from '../../equipment/catalog'
import {
  demoNow,
  getRequestLocation,
  pickupSummary,
  type TrackedRequest,
} from '../../borrowing/tracking'
import { getReturnHistory } from '../return-history'
import { dueSummary } from '../../borrowing/home-summary'
import StaffCallDialog from '../../../components/member/StaffCallDialog'
import { useMemberBack } from '../../../utils/useMemberBack'
import { cn } from '../../../utils/cn'
import { getMultiClubDemo } from '../multi-club-demo'
import { Photo } from './ReturnEvidencePhotos'
import { readPickupPhoto } from '../../borrowing/pickup'

const { clubs: demoClubs } = getMultiClubDemo('empty')
const pickupTimeFormat = new Intl.DateTimeFormat('th-TH', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Bangkok',
})
const card = 'rounded-[28px] bg-white px-5'
const icon = 'tap grid size-11 shrink-0 place-items-center rounded-full'
const kinds = [
  { label: 'ชำรุด', Icon: TriangleAlert },
  { label: 'สูญหาย', Icon: Search },
  { label: 'ชิ้นส่วนไม่ครบ', Icon: Scan },
  { label: 'อื่น ๆ', Icon: Ellipsis },
]
type Issue = { kind: string; note: string; photos: File[] }

function storeIssueReport(
  requestId: string,
  entries: {
    code: string
    name: string
    club: string
    kind: string
    note: string
    photos: string[]
  }[],
) {
  const key = 'eqmate-multi-club-loan-reports'
  const previous = JSON.parse(sessionStorage.getItem(key) ?? '[]')
  sessionStorage.setItem(key, JSON.stringify([...previous, { id: Date.now(), requestId, entries }]))
}

export default function LoanDetail({
  request,
  title = 'ค่ายอาสาดอยสุเทพ',
  backTo = '/member/borrowings',
  cancel = false,
  cancelDemo,
  exampleCase,
}: {
  request?: TrackedRequest
  title?: string
  backTo?: string
  cancel?: boolean
  cancelDemo?: 'cancel-retry' | 'cancel-review'
  /** Demo `?case=` this request comes from; its links keep showing the same example. */
  exampleCase?: string
}) {
  const caseQuery = exampleCase ? `?case=${exampleCase}` : ''
  const requestId = request?.id ?? 'TX-HK-002'
  const base = `/member/borrowings/${requestId}`
  const history =
    request && !exampleCase
      ? getReturnHistory().find((record) => record.requestId === request.id)
      : undefined
  const clubs = request
    ? [
        {
          name: request.club,
          place: getRequestLocation(request),
          units: request.items.flatMap((item) => {
            const quantity =
              request.pickup?.quantities[item.equipmentId] ??
              history?.items.find((row) => row.id === item.equipmentId)?.received ??
              0
            if (!quantity) return []
            const equipment = getEquipment(item.equipmentId)
            return [
              {
                name: equipment?.name ?? item.equipmentId,
                code: request.pickupAssetCodes?.[item.equipmentId] ?? item.equipmentId,
                image: item.equipmentId === 'EQ-CAM-110' ? cameraArtwork : equipment?.image,
                quantity,
              },
            ]
          }),
        },
      ]
    : demoClubs.map((club) => ({
        ...club,
        name: `ชมรม${club.name}`,
        units: club.units.map((unit) => ({ ...unit, quantity: 1 })),
      }))
  const receipts = new Map(
    clubs.flatMap(({ name }) => {
      const receipt = pendingDropoffReceipt(request ? request.id : multiClubDropoffKey(name))
      return receipt ? [[name, receipt] as const] : []
    }),
  )
  const allPending = receipts.size === clubs.length
  const returned = request?.status === 'คืนแล้ว'
  const summary = request ? pickupSummary(request) : undefined
  const reserved = summary?.reserved ?? 0
  const remainderCancellation = request?.pickupRemainderCancellation
  const canCancelRemainder = reserved > 0 && !remainderCancellation
  const itemCount = clubs.reduce(
    (sum, club) => sum + club.units.reduce((total, unit) => total + unit.quantity, 0),
    0,
  )
  const first = request?.items[0]
  const dueDay = request?.returnDay ?? first?.returnDay ?? first?.day ?? 26
  const dueTime = first?.end ?? '15:00'
  const countdown = request ? dueSummary(dueDay, dueTime, demoNow).countdown.label : 'เหลือ 2 ชม.'
  const pickedUp = request
    ? request.pickup?.confirmedAt
      ? pickupTimeFormat.format(request.pickup.confirmedAt) + ' น.'
      : 'รับอุปกรณ์แล้ว'
    : '24 พ.ย. · 09:00'
  const back = useMemberBack(backTo, 'กลับไปรายการยืม')
  const [closed, setClosed] = useState<string[]>([])
  const [clubName, setClubName] = useState('')
  const [openIssueMenu, setOpenIssueMenu] = useState<string>()
  const [issues, setIssues] = useState<Record<string, Issue>>({})
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const call = useRef<HTMLDialogElement>(null)
  const report = useRef<HTMLDialogElement>(null)
  const receipt = useRef<HTMLDialogElement>(null)
  const reportClubs = clubs.map((club) => ({
    ...club,
    units: club.units.flatMap((unit) => {
      if (unit.quantity === 1) return [unit]
      const codes = unit.code.split(',').map((code) => code.trim())
      return Array.from({ length: unit.quantity }, (_, index) => ({
        ...unit,
        quantity: 1,
        code: codes.length === unit.quantity ? codes[index] : `${unit.code} · ชิ้นที่ ${index + 1}`,
      }))
    }),
  }))
  const selected = reportClubs.flatMap((club) =>
    club.units
      .filter((unit) => issues[unit.code])
      .map((unit) => ({ ...unit, club: club.name, ...issues[unit.code] })),
  )
  const recipients = [...new Set(selected.map((item) => item.club))]
  const ready =
    selected.length > 0 && selected.every((item) => item.kind && [...item.note.trim()].length >= 50)
  const sendLabel =
    'ส่งให้ Staff' +
    (recipients.length === 1
      ? ' ' + recipients[0]
      : recipients.length
        ? ` ${recipients.length} ชมรม`
        : '')

  function updateIssue(code: string, patch: Partial<Issue>) {
    setIssues((current) => {
      if (!current[code]) return current
      return { ...current, [code]: { ...current[code], ...patch } }
    })
  }

  async function sendReport() {
    if (!ready || busy) return
    setBusy(true)
    setError('')
    try {
      const entries = await Promise.all(
        selected.map(async ({ code, name, club, kind, note, photos }) => ({
          code,
          name,
          club,
          kind,
          note: note.trim(),
          photos: await Promise.all(photos.map(readPickupPhoto)),
        })),
      )
      storeIssueReport(requestId, entries)
      report.current?.close()
      setMessage('ส่งรายงานให้ Staff แล้ว')
    } catch {
      setError('บันทึกรายงานไม่ได้ กรุณาลองอีกครั้ง')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-[560px] gap-2.5 px-4 pt-[max(16px,env(safe-area-inset-top))] pb-4 font-thai text-ink">
      <header className="mb-0.5 grid grid-cols-[48px_1fr_48px] items-center">
        <Link {...back} className={cn(icon, 'size-12 bg-frost')}>
          <ChevronLeft size={21} aria-hidden />
        </Link>
        <h1 className="text-center text-member-title">รายละเอียดการยืม</h1>
      </header>
      <section className={cn(card, 'pt-4 pb-[22px] shadow-[0_8px_24px_#1e286414]')}>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] text-ink-muted">{requestId}</span>
          <StatusBadge
            size="md"
            label={
              allPending
                ? awaitingInspection
                : receipts.size
                  ? 'รอตรวจรับบางชมรม'
                  : request?.status === 'กำลังยืม' && canCancelRemainder
                    ? 'กำลังยืม · รับบางส่วน'
                    : (request?.status ?? 'กำลังยืม')
            }
          />
        </div>
        <h2 className="mt-1.5 text-xl font-bold">{title}</h2>
        <p className="text-sm text-ink-muted">
          {clubs.length} ชมรม · {itemCount} ชิ้น
        </p>
      </section>
      <dl className={cn(card, 'divide-y divide-[#edf0f7] py-1.5')}>
        {[
          ['ผู้รับอุปกรณ์', 'สมชาย ใจดี'],
          [request && !request.pickup?.confirmedAt ? 'สถานะการรับ' : 'รับเมื่อ', pickedUp],
          ['กำหนดคืน', `${dueDay} พ.ย. · ${dueTime}`],
        ].map(([label, value]) => (
          <div key={label} className="flex min-h-[39px] items-center justify-between gap-2">
            <dt className="flex flex-wrap items-center gap-2 text-[13px] text-ink-muted">
              {label}
              {label === 'กำหนดคืน' && !allPending && !returned && (
                <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-bold text-accent-strong">
                  {countdown}
                </span>
              )}
            </dt>
            <dd className="text-[15px] font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      {clubs.map((club) => {
        const expanded = !closed.includes(club.name)
        const receiptId = receipts.get(club.name)
        return (
          <section className={cn(card, 'pt-3 pb-[14px]')} key={club.name}>
            <button
              type="button"
              className="tap flex min-h-9 w-full items-center gap-2 text-left"
              aria-expanded={expanded}
              onClick={() =>
                setClosed((current) =>
                  expanded ? [...current, club.name] : current.filter((name) => name !== club.name),
                )
              }
            >
              <strong className="flex-1">{club.name}</strong>
              {receiptId ? (
                <StatusBadge size="md" label={awaitingInspection} />
              ) : (
                <span className="text-[13px] text-ink-muted">
                  {club.units.reduce((sum, unit) => sum + unit.quantity, 0)} ชิ้น
                </span>
              )}
              <ChevronDown size={16} className={cn(expanded && 'rotate-180')} aria-hidden />
            </button>
            {expanded && (
              <>
                {club.units.map((unit) => (
                  <div key={unit.code} className="flex min-h-[64px] items-center gap-3">
                    <span className="grid size-12 shrink-0 place-items-center rounded-[14px] bg-sunken p-1.5">
                      {unit.image ? (
                        <img src={unit.image} alt="" className="size-full object-contain" />
                      ) : (
                        <Camera size={20} aria-hidden />
                      )}
                    </span>
                    <div className="flex-1">
                      <strong className="text-sm">{unit.name}</strong>
                      <p className="text-[13px] text-ink-muted">{unit.code}</p>
                    </div>
                    <strong className="text-sm">×{unit.quantity}</strong>
                  </div>
                ))}
                {receiptId ? (
                  <Link
                    to={`/member/returns/${receiptId}`}
                    className="tap flex min-h-11 items-center gap-2 border-t border-dashed border-[#dce1ef] pt-2 text-sm font-semibold text-accent-strong"
                  >
                    <ClipboardList size={17} aria-hidden /> ดูใบคืน{club.name}
                    <ChevronRight size={16} className="ml-auto" aria-hidden />
                  </Link>
                ) : (
                  <div className="flex items-center gap-2 border-t border-dashed border-[#dce1ef] pt-2">
                    <div className="min-w-0 flex-1 text-xs text-ink-muted">
                      <p>จุดคืน</p>
                      <strong className="block text-sm text-ink">ห้อง{club.name}</strong>
                      <p>{club.place}</p>
                    </div>
                    <a
                      className={cn(icon, 'bg-accent-soft text-accent')}
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(club.place)}`}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`นำทางไป${club.name}`}
                    >
                      <MapPin size={18} aria-hidden />
                    </a>
                    <button
                      type="button"
                      className={cn(icon, 'bg-accent-soft text-accent')}
                      aria-haspopup="dialog"
                      aria-label={`โทรหา Staff ${club.name}`}
                      onClick={() => {
                        setClubName(club.name)
                        call.current?.showModal()
                      }}
                    >
                      <Phone size={17} aria-hidden />
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        )
      })}
      <div className={cn(card, 'divide-y divide-[#edf0f7] py-[5px]')}>
        {request?.pickup ? (
          <Link
            to={`${base}/pickup/receipt${caseQuery}`}
            className="tap flex min-h-11 items-center gap-3 text-[15px] font-semibold"
          >
            <FileCheck size={18} className="text-accent" aria-hidden />
            <span className="flex-1">หลักฐานการรับ</span>
            <ChevronRight size={17} className="text-ink-muted" aria-hidden />
          </Link>
        ) : !request ? (
          <button
            type="button"
            onClick={() => receipt.current?.showModal()}
            className="tap flex min-h-11 w-full items-center gap-3 text-left text-[15px] font-semibold"
          >
            <FileCheck size={18} className="text-accent" aria-hidden />
            <span className="flex-1">หลักฐานการรับ</span>
            <ChevronRight size={17} className="text-ink-muted" aria-hidden />
          </button>
        ) : null}
        {request?.returns?.length || history?.receipts?.length ? (
          <Link
            to={`${base}/return?view=history`}
            state={{ historySearch: '?tab=history' }}
            className="tap flex min-h-11 items-center gap-3 text-[15px] font-semibold"
          >
            <ClipboardList size={18} className="text-accent" aria-hidden />
            <span className="flex-1">ประวัติการคืน</span>
            <ChevronRight size={17} className="text-ink-muted" aria-hidden />
          </Link>
        ) : null}
        {canCancelRemainder && (
          <Link
            to={`${base}/cancel${caseQuery}`}
            className="tap flex min-h-11 items-center gap-3 text-[15px] font-semibold"
          >
            <Hourglass size={18} className="text-accent" aria-hidden />
            จัดการอุปกรณ์ที่ยังไม่ได้รับ · {reserved} ชิ้น
          </Link>
        )}
        {request?.damageReport && (
          <Link
            to={`${base}/issue/status`}
            className="tap flex min-h-11 items-center gap-3 text-[15px] font-semibold"
          >
            <Info size={18} className="text-accent" aria-hidden />
            ติดตามผลตรวจสอบ
          </Link>
        )}
        <button
          type="button"
          onClick={() => {
            setMessage('')
            setError('')
            report.current?.showModal()
          }}
          className="tap flex min-h-11 w-full items-center gap-3 text-left text-[15px] font-semibold"
        >
          <Info size={18} className="text-accent" aria-hidden />
          <span className="flex-1">แจ้งปัญหาอุปกรณ์</span>
          <ChevronRight size={17} className="text-ink-muted" aria-hidden />
        </button>
      </div>
      {remainderCancellation && (
        <p className="px-2 text-sm text-ink-muted" role="status">
          ส่งคำขอยกเลิกส่วนที่ยังไม่ได้รับแล้ว · {remainderCancellation.reason}
        </p>
      )}
      {Boolean(summary?.released) && (
        <p className="px-2 text-sm text-ink-muted">คืนยอดสำรอง {summary?.released} ชิ้นแล้ว</p>
      )}
      {cancel && canCancelRemainder && request && (
        <RequestCancelDialog request={request} remainder={reserved} demoCase={cancelDemo} exampleCase={exampleCase} />
      )}
      {message && !busy && (
        <p role="status" className="text-center text-sm">
          {message}
        </p>
      )}
      {allPending ? (
        <p
          role="status"
          className="rounded-[20px] bg-accent-soft p-3 text-center text-sm text-accent-strong"
        >
          {request ? 'วางคืนอุปกรณ์แล้ว กำลังรอ Staff ตรวจรับ' : 'วางคืนครบทุกชมรมแล้ว กำลังรอ Staff ตรวจรับ'}
        </p>
      ) : !returned ? (
        <Link
          to={request ? `${base}/return${caseQuery}` : `${base}/return?demo=empty`}
          className="tap flex h-[54px] items-center justify-center gap-2 rounded-full bg-accent text-[15px] font-bold text-white"
        >
          คืนอุปกรณ์ <ArrowRight size={16} aria-hidden />
        </Link>
      ) : null}
      <StaffCallDialog
        dialogRef={call}
        club={clubName}
        staffName={clubName === 'ชมรมเดินป่า' ? 'พี่ต้น' : undefined}
      />
      <dialog ref={receipt} className="member-request-dialog" aria-label="หลักฐานการรับ">
        <h2>หลักฐานการรับ</h2>
        <p>สมชาย ใจดี · 24 พ.ย. 09:00 น.</p>
        <ul>
          {clubs.flatMap((club) =>
            club.units.map((unit) => (
              <li key={unit.code}>
                {unit.name} · {unit.code}
              </li>
            )),
          )}
        </ul>
        <form method="dialog" className="member-flow-actions">
          <button>ปิด</button>
        </form>
      </dialog>
      <dialog
        ref={report}
        aria-labelledby="multi-loan-report-title"
        onClose={() => {
          setIssues({})
          setOpenIssueMenu(undefined)
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget && !busy) report.current?.close()
        }}
        onCancel={(event) => {
          if (busy) event.preventDefault()
        }}
        className="fixed inset-x-0 top-auto bottom-0 mx-auto max-h-[85dvh] w-full max-w-[560px] overflow-hidden rounded-t-[28px] bg-white p-0 text-ink backdrop:bg-[#1e293b]/50"
      >
        <div className="flex max-h-[85dvh] flex-col gap-3.5 px-4 pt-2.5 pb-[max(20px,env(safe-area-inset-bottom))]">
          <div aria-hidden className="mx-auto h-1 w-10 shrink-0 rounded-full bg-[#d3d8e7]" />
          <header className="flex items-center justify-between gap-2">
            <h2 id="multi-loan-report-title" className="text-lg font-bold">
              {receipts.size > 0 || returned ? 'แจ้งปัญหาอุปกรณ์' : 'แจ้งปัญหาก่อนคืน'}
            </h2>
            <button
              type="button"
              aria-label="ปิด"
              disabled={busy}
              className={cn(icon, 'bg-sunken')}
              onClick={() => report.current?.close()}
            >
              <X size={18} aria-hidden />
            </button>
          </header>
          <div className="grid min-h-0 gap-3.5 overflow-y-auto overscroll-contain">
            <p className="text-[13px] font-semibold text-ink-muted">เลือกชิ้นที่มีปัญหา</p>
            {reportClubs.map((club) => (
              <section key={club.name} className="grid gap-2">
                <h3 className="text-sm font-bold text-accent-strong">{club.name}</h3>
                {club.units.map((unit) => {
                  const issue = issues[unit.code]
                  const menuOpen = openIssueMenu === unit.code
                  const menuId = `issue-options-${encodeURIComponent(unit.code)}`
                  const name = unit.code === 'EQ-CAM-004' ? 'Canon EOS 5D' : unit.name
                  return (
                    <div
                      key={unit.code}
                      className={cn(
                        'rounded-2xl border px-3',
                        issue ? 'border-accent bg-[#eef2ff] pb-3' : 'border-transparent bg-sunken',
                      )}
                    >
                      <button
                        type="button"
                        aria-pressed={Boolean(issue)}
                        className="tap flex min-h-[49px] w-full items-center gap-2.5 text-left"
                        onClick={() => {
                          setOpenIssueMenu(undefined)
                          setIssues((current) => {
                            const next = { ...current }
                            if (next[unit.code]) delete next[unit.code]
                            else next[unit.code] = { kind: '', note: '', photos: [] }
                            return next
                          })
                        }}
                      >
                        <span
                          className={cn(
                            'grid size-5 shrink-0 place-items-center rounded-full border',
                            issue
                              ? 'border-accent bg-accent text-white'
                              : 'border-[#c5cadb] bg-white',
                          )}
                        >
                          {issue && <Check size={13} aria-hidden />}
                        </span>
                        <strong className="flex-1 text-sm">{name}</strong>
                        <span className="text-[11px] text-ink-muted">{unit.code}</span>
                      </button>
                      {issue && (
                        <div
                          className="grid gap-2"
                          data-issue-editor
                          onKeyDown={(event) => {
                            if (event.key !== 'Escape' || !menuOpen) return
                            event.preventDefault()
                            event.currentTarget
                              .querySelector<HTMLButtonElement>('[data-issue-trigger]')
                              ?.focus()
                            setOpenIssueMenu(undefined)
                          }}
                        >
                          <div className="flex gap-2">
                            <button
                              type="button"
                              data-issue-trigger
                              aria-label={`เลือกปัญหา ${name}${issue.kind ? ` · ${issue.kind}` : ''}`}
                              aria-expanded={menuOpen}
                              aria-controls={menuOpen ? menuId : undefined}
                              onClick={() => setOpenIssueMenu(menuOpen ? undefined : unit.code)}
                              className={cn(
                                'tap flex h-11 min-w-0 flex-1 items-center justify-between gap-2 rounded-[14px] border-[1.5px] bg-white px-3.5 text-left text-sm font-semibold',
                                menuOpen ? 'border-accent' : 'border-[#c7ccff]',
                                issue.kind ? 'text-ink' : 'text-accent-strong',
                              )}
                            >
                              {issue.kind || 'เลือกปัญหา'}
                              <ChevronDown
                                size={16}
                                aria-hidden
                                className={cn(
                                  'shrink-0 text-accent-strong',
                                  menuOpen && 'rotate-180',
                                )}
                              />
                            </button>
                            <label
                              className={cn(
                                'relative flex h-11 w-[52px] items-center justify-center gap-1 rounded-[14px] border text-xs font-bold',
                                issue.photos.length
                                  ? 'border-accent bg-accent text-white'
                                  : 'border-[#c7ccff] bg-white text-accent-strong',
                              )}
                            >
                              <Camera size={17} aria-hidden />
                              {issue.photos.length || ''}
                              <input
                                type="file"
                                multiple
                                accept="image/png,image/jpeg,image/webp"
                                aria-label={`แนบรูปปัญหา ${name}`}
                                disabled={issue.photos.length >= 8}
                                className="absolute inset-0 size-full opacity-0"
                                onChange={(event) => {
                                  const files = Array.from(event.target.files ?? []).filter(
                                    (file) => /^image\/(png|jpeg|webp)$/.test(file.type),
                                  )
                                  updateIssue(unit.code, {
                                    photos: [...issue.photos, ...files].slice(0, 8),
                                  })
                                  event.target.value = ''
                                }}
                              />
                            </label>
                          </div>
                          {menuOpen && (
                            <div
                              id={menuId}
                              role="group"
                              aria-label={`ประเภทปัญหา ${name}`}
                              className="grid rounded-2xl border border-[#e3e7f1] bg-white p-1.5 shadow-[0_6px_18px_#1e286414]"
                            >
                              {kinds.map(({ label, Icon }) => {
                                const selected = issue.kind === label
                                return (
                                  <button
                                    type="button"
                                    key={label}
                                    aria-pressed={selected}
                                    className={cn(
                                      'tap flex min-h-11 items-center gap-2.5 rounded-xl px-1.5 text-left text-sm font-semibold',
                                      selected && 'bg-[#eef2ff] text-accent-strong',
                                    )}
                                    onClick={(event) => {
                                      event.currentTarget
                                        .closest('[data-issue-editor]')
                                        ?.querySelector<HTMLButtonElement>('[data-issue-trigger]')
                                        ?.focus()
                                      updateIssue(unit.code, { kind: label })
                                      setOpenIssueMenu(undefined)
                                    }}
                                  >
                                    <span
                                      className={cn(
                                        'grid size-8 shrink-0 place-items-center rounded-[10px]',
                                        selected
                                          ? 'bg-accent text-white'
                                          : 'bg-sunken text-ink-muted',
                                      )}
                                    >
                                      <Icon size={16} aria-hidden />
                                    </span>
                                    {label}
                                  </button>
                                )
                              })}
                            </div>
                          )}
                          {issue.photos.length > 0 && (
                            <div className="grid grid-cols-4 gap-2">
                              {issue.photos.map((file, index) => (
                                <div className="relative aspect-square" key={index}>
                                  <Photo
                                    file={file}
                                    className="size-full rounded-[14px] object-cover"
                                  />
                                  <button
                                    type="button"
                                    aria-label={`ลบรูปที่ ${index + 1} ของ ${name}`}
                                    className="absolute top-1 right-1 grid size-5 place-items-center rounded-full bg-ink/75 text-white"
                                    onClick={() =>
                                      updateIssue(unit.code, {
                                        photos: issue.photos.filter((_, i) => i !== index),
                                      })
                                    }
                                  >
                                    <X size={12} aria-hidden />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                          <textarea
                            aria-label={`รายละเอียดปัญหา ${name}`}
                            placeholder="เขียนโน้ต อย่างน้อย 50 ตัวอักษร"
                            value={issue.note}
                            onChange={(event) =>
                              updateIssue(unit.code, { note: event.target.value })
                            }
                            className="min-h-[82px] resize-none rounded-[14px] border border-[#e3e7f1] bg-white px-3.5 py-2.5 text-[13px]"
                          />
                          <p className="-mt-1 text-right text-xs font-bold text-ink-muted">
                            {[...issue.note.trim()].length}/50
                          </p>
                        </div>
                      )}
                    </div>
                  )
                })}
              </section>
            ))}
          </div>
          {error && (
            <p role="status" className="text-center text-sm">
              {error}
            </p>
          )}
          <button
            type="button"
            className="tap min-h-[52px] shrink-0 rounded-full bg-accent text-[15px] font-bold text-white disabled:bg-[#e8ebf2] disabled:text-[#4b5468]"
            disabled={!ready || busy}
            onClick={sendReport}
          >
            {busy ? 'กำลังส่ง…' : sendLabel}
          </button>
        </div>
      </dialog>
    </div>
  )
}
