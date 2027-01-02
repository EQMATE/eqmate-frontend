import { useId, useState } from 'react'
import { ChevronDown, FileText, Hourglass, Package } from 'lucide-react'
import { cn } from '../../../utils/cn'
import type { TrackedRequest } from '../../borrowing/tracking'
import { getEquipment } from '../../equipment/catalog'
import {
  EventLead,
  ScoreAction,
  ScoreChip,
  ScoreFacts,
  ScoreNote,
  ScorePage,
  ScorePanel,
  ScoreRowLink,
  ScoreSteps,
  type ScoreStep,
} from './ScoreParts'

/** A damage report that Staff have not settled yet, before or after the borrower's explanation. */
export default function DamageReview({
  request,
  loanTo,
  clarifyTo,
  score,
}: {
  request: TrackedRequest
  loanTo: string
  clarifyTo: string
  score: number
}) {
  const [open, setOpen] = useState(false)
  const reportId = useId()
  const { damageReport: report, clarification } = request
  const equipment = getEquipment(report?.equipmentId)
  const steps: ScoreStep[] = [
    { state: 'done', text: 'บันทึกรายงานและหลักฐานแล้ว' },
    ...(clarification ? [{ state: 'done', text: 'ส่งคำชี้แจงแล้ว' } as const] : []),
    { state: 'waiting', text: 'Staff ตรวจสภาพก่อนรับและผลตรวจคืน' },
    { state: 'waiting', text: 'ยังไม่สรุปความรับผิด · แจ้งผลเมื่อพิจารณาเสร็จ' },
  ]

  return (
    <ScorePage title="ติดตามผลตรวจสอบ" backTo={loanTo} backLabel="กลับไปที่คำขอ">
      <EventLead
        image={equipment?.image}
        icon={Package}
        chip={
          <ScoreChip tone="warning" icon={Hourglass}>
            {clarification ? 'รอ Staff ตรวจ' : 'รอ Staff ตรวจสอบ'}
          </ScoreChip>
        }
        title={clarification ? 'ส่งคำขอทบทวนแล้ว' : `แจ้ง${equipment?.subcategory ?? 'อุปกรณ์'}ชำรุดแล้ว`}
        lines={['ตอนนี้ยังไม่หักคะแนน และยังไม่ยืนยันความรับผิด']}
        cells={[
          { label: 'คะแนนเท่าเดิม', value: score.toFixed(1) },
          { label: 'สิทธิ์การยืม', value: 'ยังไม่จำกัด', tone: 'up' },
          { label: 'คืนของ', value: 'ตามกำหนด' },
        ]}
      />
      <ScorePanel title="ความคืบหน้า">
        <ScoreFacts
          facts={[['เลขที่รายงาน', `${request.id} · ISS-${request.id.replace(/^TX-/, '')}`]]}
        />
        <ScoreSteps steps={steps} />
        {clarification && (
          <ScoreNote label="คำชี้แจงของคุณ">
            <p className="whitespace-pre-wrap">{clarification.note}</p>
            <Photos photos={clarification.photos} label="หลักฐานคำชี้แจง" />
          </ScoreNote>
        )}
        {report && (
          <>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={reportId}
              onClick={() => setOpen((value) => !value)}
              className="tap mt-2 flex min-h-12 w-full items-center gap-3 border-t border-[#edf0f7] text-left text-[15px] font-semibold"
            >
              <FileText size={18} className="shrink-0 text-accent" aria-hidden />
              <span className="flex-1">ดูรายงานและหลักฐาน</span>
              <ChevronDown
                size={17}
                className={cn('shrink-0 text-[#5b6478]', open && 'rotate-180')}
                aria-hidden
              />
            </button>
            <div
              id={reportId}
              hidden={!open}
              className="-mx-1 mb-1.5 rounded-[18px] bg-[#f2f4fa] px-3.5 py-3 text-sm leading-5 [overflow-wrap:anywhere]"
            >
              <p>
                {equipment?.name} · {report.note}
              </p>
              <Photos photos={report.photos} label="หลักฐาน" />
            </div>
          </>
        )}
        <div className="border-t border-[#edf0f7]">
          <ScoreRowLink icon={Package} to={loanTo}>
            กลับรายละเอียดการยืม
          </ScoreRowLink>
        </div>
      </ScorePanel>
      <p className="mt-1 text-center text-[13px] leading-5 text-[#5b6478]">
        ไม่เห็นด้วยกับผลตรวจ ขอให้ Staff คนเดิมทบทวนได้
      </p>
      {!clarification && <ScoreAction to={clarifyTo}>ส่งคำชี้แจงเพิ่มเติม</ScoreAction>}
    </ScorePage>
  )
}

function Photos({ photos, label }: { photos: string[]; label: string }) {
  if (!photos.length) return null
  return (
    <div className="mt-2.5 flex flex-wrap gap-2">
      {photos.map((photo, index) => (
        <img
          key={index}
          src={photo}
          alt={`${label} ${index + 1}`}
          className="size-[72px] rounded-[14px] object-cover"
        />
      ))}
    </div>
  )
}
