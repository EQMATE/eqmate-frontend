import type { StatusLabel } from './home-summary'

const waiting = { tone: 'warning', icon: 'hourglass' } as const
const ready = { tone: 'success', icon: 'check' } as const

const presentations = new Map<string, Pick<StatusLabel, 'tone' | 'icon'>>([
  ['รอ Staff ตรวจรับ', waiting],
  ['รอตรวจรับบางชมรม', waiting],
  ['รอ Staff ตรวจ', waiting],
  ['รออนุมัติ', waiting],
  ['รอตรวจสอบ', waiting],
  ['รอตรวจสอบปัญหา', waiting],
  ['รอตรวจสอบการยกเลิก', waiting],
  ['รอพิจารณาการแก้ไข', waiting],
  ['รอจัดรับ', waiting],
  ['รอจัดของ', waiting],
  ['รอส่งมอบ', waiting],
  ['รอยืนยันรับ', waiting],
  ['ยังไม่คืน', waiting],
  ['รอรับ', ready],
  ['รอรับอุปกรณ์', ready],
  ['พร้อมรับ', ready],
  ['พร้อมรับอุปกรณ์', ready],
  ['ไปรับได้', ready],
  ['อนุมัติแล้ว', ready],
  ['ตรวจรับแล้ว', ready],
  ['คืนแล้ว', ready],
  ['รับด้วยตนเองแล้ว', ready],
  ['เสร็จสิ้น', ready],
  ['Active · กำลังยืม', { tone: 'accent', icon: 'package' }],
  ['กำลังยืม', { tone: 'accent', icon: 'package' }],
  ['รับบางส่วน', { tone: 'warning', icon: 'package' }],
  ['กำลังยืม · รับบางส่วน', { tone: 'warning', icon: 'package' }],
  ['คืนบางส่วน', { tone: 'warning', icon: 'package' }],
  ['อนุมัติบางส่วน', { tone: 'warning', icon: 'alert' }],
  ['แจ้งปัญหา · ยังไม่รับ', { tone: 'warning', icon: 'alert' }],
  ['เกินกำหนด', { tone: 'danger', icon: 'alert' }],
  ['ปฏิเสธ', { tone: 'danger', icon: 'x' }],
  ['ปฏิเสธแล้ว', { tone: 'danger', icon: 'x' }],
  ['ถูกปฏิเสธ', { tone: 'danger', icon: 'x' }],
  ['ไม่มารับ', { tone: 'danger', icon: 'x' }],
  ['ยกเลิก', { tone: 'neutral', icon: 'x' }],
  ['ยกเลิกแล้ว', { tone: 'neutral', icon: 'x' }],
])

export function statusPresentation(label: string) {
  return presentations.get(label)
}

export const awaitingInspection = 'รอ Staff ตรวจรับ'
