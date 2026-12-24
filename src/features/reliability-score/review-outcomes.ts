export const reviewOutcomes = {
  'return-investigation': {
    heading: 'ติดตามผลตรวจสอบ',
    label: 'รอตรวจสอบ',
    title: 'รอตรวจสอบความเสียหาย',
    impact: 'ยังไม่หักคะแนน',
    summary: 'ยังไม่ยืนยันความรับผิด',
    detail: ['พบการ์ดหน่วยความจำชำรุดเมื่อรับคืน', 'Staff ตรวจสภาพก่อนรับและผลตรวจคืน', 'แจ้งผลเมื่อพิจารณาเสร็จ'],
    permission: 'ใช้งานได้',
    permissionDetail: 'ยังไม่มีข้อจำกัดจากเหตุการณ์นี้',
  },
  'no-liability': {
    heading: 'ผลการตรวจสอบ',
    label: 'ตรวจสอบแล้ว',
    title: 'ไม่พบความรับผิดของผู้ยืม',
    impact: '0.0 คะแนน',
    summary: 'ไม่หักคะแนนจากความเสียหาย',
    detail: [
      'ตรวจสอบหลักฐานแล้ว',
      'ไม่พบความรับผิดของผู้ยืม',
      'ปิดการตรวจสอบแล้ว',
      'หากมีการหักคะแนนผิด ให้แก้รายการคะแนนเดิม',
    ],
    permission: 'ใช้งานได้',
    permissionDetail: 'ไม่มีข้อจำกัดจากเหตุการณ์นี้ · ข้อจำกัดอื่นยังมีผล',
  },
  'confirmed-severe': {
    heading: 'ผลการตรวจสอบ',
    label: 'หักคะแนน',
    title: 'ชำรุดรุนแรงจากความประมาท',
    impact: '−0.5 คะแนน',
    summary: 'คะแนนก่อนปรับ 4.5 → หลังปรับ 4.0',
    detail: [
      'Staff / Group Admin ยืนยันผล',
      'ตรวจสอบหลักฐานแล้ว',
      'ยังจัดการค่าเสียหายไม่ครบ',
      'ชำรุดรุนแรงหัก 0.5 · ระงับสิทธิ์เมื่อภาระยังไม่ปิด',
    ],
    permission: 'ระงับสิทธิ์',
    permissionDetail: 'ติดต่อชมรมเพื่อชดใช้ · รอ Staff ยืนยันหลักฐานและปลดข้อจำกัดครบทุกข้อ',
  },
  'compensation-verified': {
    heading: 'ผลการชดใช้',
    label: 'เรียบร้อย',
    title: 'ชดใช้ความเสียหายเรียบร้อย',
    impact: 'ปิดภาระแล้ว',
    summary: 'ไม่คืนคะแนนโดยอัตโนมัติ',
    detail: [
      'Staff ยืนยันหลักฐานแล้ว',
      'บันทึกการชดใช้สำเร็จ',
      'ปลดข้อจำกัดจากภาระนี้',
      'คะแนนจะเปลี่ยนตามเกณฑ์ฟื้นฟูหรือผลอุทธรณ์เท่านั้น',
    ],
    permission: 'ตรวจสิทธิ์ล่าสุด',
    permissionDetail: 'ยืมใหม่ได้เมื่อคะแนนอย่างน้อย 2 และข้อจำกัดอื่นหมดแล้ว',
  },
} as const

export function getReviewOutcome(key: string | null) {
  return key && Object.hasOwn(reviewOutcomes, key)
    ? reviewOutcomes[key as keyof typeof reviewOutcomes]
    : undefined
}

export function getNoShowCase(key: string | null) {
  if (key === 'no-show-first')
    return {
      title: 'ไม่มารับอุปกรณ์ · ตักเตือน',
      detail: 'คืนยอดสำรอง 2 ชิ้น · ไม่หักคะแนนครั้งแรก',
      scoreCase: 'no-show-first',
      event: 'no-show-first',
    }
  if (key === 'repeat-no-show')
    return {
      title: 'ไม่มารับซ้ำภายใน 90 วัน',
      detail: 'คืนยอดสำรอง 2 ชิ้น · หัก 0.2 คะแนน',
      scoreCase: 'repeat-no-show',
      event: 'no-show-repeat',
    }
}
