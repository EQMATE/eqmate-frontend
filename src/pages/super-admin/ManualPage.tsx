import { useId } from 'react'
import { useSearchParams } from 'react-router-dom'
import { cardClass, chipClass } from '../../features/super-admin/components/styles'
import { cn } from '../../utils/cn'

const GUIDES = [
  {
    role: 'Member',
    topics: [
      ['ยืมอุปกรณ์', 'เลือกอุปกรณ์ เลือกวัน แล้วส่งคำขอ รอชมรมอนุมัติก่อนไปรับ'],
      ['คืนอุปกรณ์', 'วางที่จุดคืน ถ่ายรูปให้เห็นของครบ แล้วกดส่ง'],
      ['ไม่เห็นด้วยกับผลตรวจ', 'ขอทบทวนได้ 1 ครั้งภายใน 3 วัน ระหว่างนั้นยังไม่หักคะแนน'],
    ],
  },
  {
    role: 'Staff',
    topics: [
      ['อนุมัติคำขอ', 'ตรวจจำนวนว่างและคะแนนผู้ยืม แล้วกดอนุมัติหรือปฏิเสธพร้อมเหตุผล'],
      ['ตรวจรับคืน', 'เทียบรูปก่อนและหลัง บันทึกสภาพ แล้วส่งผลให้ผู้ยืม'],
      ['ส่งเคสร้ายแรง', 'ใช้เมื่อสงสัยว่าจงใจทำลายหรือปลอมหลักฐาน เรื่องจะส่งถึง Super Admin'],
    ],
  },
  {
    role: 'Group Admin',
    topics: [
      ['ตั้งนโยบายชมรม', 'กำหนดจำนวน ระยะเวลา และใครยืมได้ ส่วนเกณฑ์คะแนนใช้ของกลาง'],
      ['แต่งตั้ง Staff', 'เลือกจากสมาชิกในชมรม ต้องมีอย่างน้อย 1 คน'],
      ['โอนประธาน', 'เลือกคนใหม่และแนบเอกสาร ผู้รับต้องยืนยันภายใน 7 วัน'],
    ],
  },
  {
    role: 'Super Admin',
    topics: [
      ['พิจารณาคำขอ', 'เปิดเอกสาร ตรวจผู้ขอ แล้วอนุมัติหรือไม่อนุมัติพร้อมเหตุผล'],
      ['ตัดสินเคสร้ายแรง', 'เทียบรูป อ่านคำชี้แจงสองฝ่าย เลือกผล แล้วเขียนเหตุผลที่ผู้ยืมจะเห็น'],
      ['แก้สถานะยืม–คืน', 'ใช้เฉพาะเมื่อข้อมูลผิด ใส่เวลาคืนจริง ระบบจะคิดคะแนนใหม่ให้'],
    ],
  },
]

/** Screen 16. The role and the open topic are in the URL (`?role=Staff&open=2`, 0: all closed). */
export default function ManualPage() {
  const [params, setParams] = useSearchParams()
  const id = useId()
  const guide = GUIDES.find((entry) => entry.role === params.get('role')) ?? GUIDES[0]
  const openTopic = Number(params.get('open') ?? 1)

  return (
    <div className="flex max-w-[820px] flex-col gap-3.5">
      <div role="group" aria-label="บทบาท" className="flex flex-wrap gap-2">
        {GUIDES.map(({ role }) => (
          <button
            key={role}
            type="button"
            aria-pressed={role === guide.role}
            onClick={() => setParams({ role })}
            className={`${chipClass(role === guide.role)} px-3.5`}
          >
            {role}
          </button>
        ))}
      </div>
      <section aria-label={`คู่มือ ${guide.role}`} className={cn(cardClass, 'overflow-hidden')}>
        {guide.topics.map(([title, text], index) => {
          const open = openTopic === index + 1
          return (
            <div key={title} className="border-b border-sa-row last:border-b-0">
              <h2>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={`${id}-${index}`}
                  onClick={() =>
                    setParams(
                      { role: guide.role, open: String(open ? 0 : index + 1) },
                      { replace: true },
                    )
                  }
                  className="flex min-h-[60px] w-full items-center px-[22px] text-left text-[16px] font-semibold hover:bg-sa-hover"
                >
                  <span className="flex-1">{title}</span>
                  <span aria-hidden="true" className="text-[22px] font-normal">
                    {open ? '−' : '+'}
                  </span>
                </button>
              </h2>
              <p
                id={`${id}-${index}`}
                hidden={!open}
                className="max-w-[640px] px-[22px] pb-5 text-[15px] leading-[25px]"
              >
                {text}
              </p>
            </div>
          )
        })}
      </section>
    </div>
  )
}
