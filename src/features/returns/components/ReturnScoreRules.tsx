import { useId, useRef, useState } from 'react'
import { ChevronRight, Info, LockKeyhole, X } from 'lucide-react'

type Tone = 'neutral' | 'positive' | 'negative' | 'info' | 'locked' | 'warning'
type Rule = {
  title: string
  detail?: string
  marker?: string
  tone?: Tone
  badge?: string
}
type RuleGroup = { title?: string; rules: Rule[] }
type RuleTab = { label: string; groups: RuleGroup[]; note?: string }

const tabs: RuleTab[] = [
  {
    label: 'ได้คะแนน',
    groups: [
      {
        rules: [
          { marker: '+0.1', tone: 'positive', title: 'คืนครบ ตรงเวลาหรือก่อน สภาพปกติ' },
          {
            marker: '+0.2',
            tone: 'positive',
            title: 'ครบ 30 วัน ไม่ทำผิดใหม่',
            detail: 'และไม่มีภาระค้าง',
          },
          { tone: 'positive', title: 'อุทธรณ์สำเร็จ', badge: 'คืนแต้มที่หักผิด' },
          { marker: '0', title: 'ชดใช้ค่าเสียหายแล้ว' },
          { marker: '0', title: 'ส่งคำขอ หรือได้รับอนุมัติ' },
        ],
      },
      {
        title: 'เงื่อนไข',
        rules: [
          { tone: 'info', title: '+0.1 ครั้งเดียวต่อกิจกรรม', detail: 'แม้ยืมจากหลายชมรม' },
          { tone: 'info', title: 'เริ่มต้น 5.0 สูงสุด 5.0', detail: 'คะแนนส่วนเกินไม่เก็บไว้' },
        ],
      },
    ],
  },
  {
    label: 'หักคะแนน',
    groups: [
      {
        title: 'คืนช้า',
        rules: [
          { marker: '0', title: 'ตรงเวลา หรือช้าไม่เกิน 15 นาที' },
          { marker: '−0.1', tone: 'negative', title: 'เกิน 15 นาที – 1 ชม.' },
          { marker: '−0.2', tone: 'negative', title: 'เกิน 1 – 24 ชม.' },
          { marker: '−0.5', tone: 'negative', title: 'เกิน 24 – 72 ชม.' },
          { marker: '−1.0', tone: 'negative', title: 'เกิน 72 ชม.' },
        ],
      },
      {
        title: 'ของเสียหาย / สูญหาย',
        rules: [
          { marker: '0', title: 'สภาพปกติ หรือเสื่อมตามการใช้' },
          { marker: '0', title: 'เสียอยู่ก่อน หรือไม่ต้องรับผิด' },
          { marker: '−0.2', tone: 'negative', title: 'เสียหายเล็กน้อยจากประมาท' },
          { marker: '−0.5', tone: 'negative', title: 'เสียหายรุนแรงจากประมาท' },
          { marker: '−1.0', tone: 'negative', title: 'สูญหาย และผู้ยืมยอมรับผิด' },
          {
            tone: 'locked',
            title: 'จงใจทำลาย / ปลอมหลักฐาน',
            detail: 'Super Admin พิจารณา',
            badge: 'ระงับสิทธิ์ยืม',
          },
        ],
      },
      {
        title: 'ยกเลิก / ไม่มารับของ',
        rules: [
          { marker: '0', title: 'ยกเลิกตามเงื่อนไข หรือคำขอถูกปฏิเสธ', detail: 'รวมยกเลิกระหว่างรออนุมัติ' },
          { marker: '0', title: 'Staff หรืออุปกรณ์ไม่พร้อม' },
          { marker: '0', title: 'เหตุฉุกเฉินที่ยืนยันแล้ว' },
          {
            marker: 'เตือน',
            tone: 'warning',
            title: 'ไม่มารับครั้งแรก',
            detail: 'เลยนัด 24 ชม. คำขอถูกยกเลิก',
          },
          { marker: '−0.2', tone: 'negative', title: 'ไม่มารับซ้ำใน 90 วัน' },
        ],
      },
    ],
  },
  {
    label: 'สิทธิ์ยืม',
    groups: [
      {
        title: 'ระดับคะแนน',
        rules: [
          { marker: 'ปกติ', tone: 'positive', title: '3.0 – 5.0' },
          { marker: 'เฝ้าระวัง', tone: 'warning', title: '2.0 – 2.9', detail: 'ยังยืมได้ มีแจ้งเตือน' },
          { marker: 'จำกัดสิทธิ์', tone: 'negative', title: '0.0 – 1.9', detail: 'ส่งคำขอยืมใหม่ไม่ได้' },
        ],
      },
      {
        title: 'ระงับสิทธิ์ · คืนสิทธิ์เมื่อ',
        rules: [
          { tone: 'locked', title: 'คะแนนต่ำกว่า 2.0', detail: 'คะแนนกลับมาถึง 2.0' },
          { tone: 'locked', title: 'เลยกำหนดคืนเกิน 24 ชม.', detail: 'คืนอุปกรณ์ครบ' },
          { tone: 'locked', title: 'เสียหายรุนแรง ยังแก้ไขไม่เสร็จ', detail: 'จัดการความเสียหายเรียบร้อย' },
          { tone: 'locked', title: 'สูญหาย ยังไม่ชดใช้', detail: 'ชดใช้เรียบร้อย' },
          { tone: 'locked', title: 'กระทำผิดร้ายแรง', detail: 'ตามผลพิจารณาของ Super Admin' },
          { tone: 'locked', title: 'ระงับแบบมีกำหนดเวลา', detail: 'ครบกำหนด' },
        ],
      },
    ],
    note: 'รายงานปัญหาที่ยังไม่ยืนยันไม่ทำให้ถูกระงับ ต้องปลดข้อจำกัดครบทุกข้อจึงยืมใหม่ได้',
  },
  {
    label: 'กรณีพิเศษ',
    groups: [
      {
        rules: [
          { tone: 'info', title: 'คืนช้าหลายชิ้น', detail: 'นับจากชิ้นที่ช้าที่สุด', badge: 'หักครั้งเดียว' },
          { tone: 'info', title: 'ทยอยคืนหลายครั้ง', detail: 'คำนวณเมื่อปิดรายการคืน' },
          {
            tone: 'info',
            title: 'สูญหายและคืนช้าจากเหตุเดียวกัน',
            detail: 'หักแค่ข้อที่แต้มมากกว่า',
            badge: 'หักครั้งเดียว',
          },
        ],
      },
      {
        title: 'โต้แย้ง / อุทธรณ์',
        rules: [
          {
            tone: 'info',
            title: 'ส่ง Group Admin พิจารณา',
            detail: 'เมื่อโต้แย้ง หลักฐานไม่พอ ขอยกเว้น อุทธรณ์ หรือเกินอำนาจ Staff',
          },
        ],
      },
    ],
  },
]

const tones: Record<Tone, string> = {
  neutral: 'bg-sunken text-ink',
  positive: 'bg-tone-success-bg text-tone-success',
  negative: 'bg-tone-danger-bg text-tone-danger',
  info: 'bg-accent-soft text-accent',
  locked: 'bg-tone-danger-bg text-tone-danger',
  warning: 'bg-tone-warning-bg text-tone-warning',
}

export default function ReturnScoreRules() {
  const dialog = useRef<HTMLDialogElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const [selected, setSelected] = useState(0)
  const tab = tabs[selected]

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        className="tap flex min-h-11 shrink-0 items-center gap-1 text-sm font-semibold text-accent-strong"
        onClick={() => {
          setSelected(0)
          dialog.current?.showModal()
          if (content.current) content.current.scrollTop = 0
        }}
      >
        ดูเกณฑ์ <ChevronRight aria-hidden size={15} />
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="fixed inset-x-0 top-auto bottom-0 mx-auto max-h-[92dvh] w-full max-w-[560px] overflow-hidden rounded-t-[28px] bg-sunken p-0 text-ink backdrop:bg-[#152339]/60"
      >
        <div className="flex max-h-[92dvh] flex-col">
          <header className="shrink-0 px-4 pt-2.5 pb-3">
            <div aria-hidden className="mx-auto mb-1.5 h-[5px] w-10 rounded-full bg-[#c5c9ff]" />
            <div className="mb-1.5 flex items-center justify-between gap-2 pl-1">
              <h2 id={titleId} className="text-xl font-bold">
                เกณฑ์คะแนน
              </h2>
              <form method="dialog">
                <button
                  type="submit"
                  aria-label="ปิดเกณฑ์คะแนน"
                  className="tap grid size-11 place-items-center rounded-full bg-white text-ink-muted"
                >
                  <X aria-hidden size={18} />
                </button>
              </form>
            </div>
            <div
              role="group"
              aria-label="หมวดเกณฑ์คะแนน"
              className="grid grid-cols-4 gap-0.5 rounded-full bg-[#e1e5ef] p-1"
            >
              {tabs.map(({ label }, index) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={selected === index}
                  onClick={() => {
                    setSelected(index)
                    if (content.current) content.current.scrollTop = 0
                  }}
                  className="min-h-9 rounded-full px-0.5 text-xs font-bold text-ink-muted aria-pressed:bg-white aria-pressed:text-accent-strong aria-pressed:shadow-sm"
                >
                  {label}
                </button>
              ))}
            </div>
          </header>
          <div
            ref={content}
            aria-label={tab.label}
            role="region"
            tabIndex={0}
            className="grid min-h-0 gap-3 overflow-y-auto overscroll-contain px-4"
          >
            {tab.groups.map(({ title, rules }) => (
              <section key={title ?? 'rules'}>
                {title && <h3 className="mb-2 px-1 text-xs font-bold text-ink-muted">{title}</h3>}
                <ul className="divide-y divide-sunken rounded-[18px] bg-white px-3.5 py-0.5">
                  {rules.map((rule) => {
                    const tone = rule.tone ?? 'neutral'
                    return (
                      <li key={rule.title} className="flex items-center gap-3.5 py-2.5">
                        <span
                          className={`grid min-h-[26px] min-w-[46px] shrink-0 place-items-center rounded-lg px-2 text-center whitespace-nowrap text-[11px] font-bold ${tones[tone]}`}
                        >
                          {rule.marker ??
                            (tone === 'locked' ? (
                              <LockKeyhole aria-hidden size={13} />
                            ) : (
                              <Info aria-hidden size={13} />
                            ))}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm leading-5 font-semibold">{rule.title}</p>
                          {rule.detail && (
                            <p className="text-xs leading-[18px] text-ink-muted">{rule.detail}</p>
                          )}
                        </div>
                        {rule.badge && (
                          <span
                            className={`max-w-[90px] shrink-0 rounded-full px-2 py-1 text-center text-[10px] leading-3 font-bold ${tones[tone]}`}
                          >
                            {rule.badge}
                          </span>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}
            {tab.note && <p className="px-1 pb-1 text-xs text-ink-muted">{tab.note}</p>}
          </div>
          <form
            method="dialog"
            className="shrink-0 px-4 pt-2.5 pb-[max(12px,env(safe-area-inset-bottom))]"
          >
            <button
              type="submit"
              className="tap h-12 w-full rounded-full bg-accent text-sm font-bold text-white"
            >
              เข้าใจแล้ว
            </button>
          </form>
        </div>
      </dialog>
    </>
  )
}
