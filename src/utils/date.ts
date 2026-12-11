export const THAI_MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']

/** "2026-03-13" → "13 มี.ค. 2569" (Buddhist year). */
export function formatThaiDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  return `${day} ${THAI_MONTHS[month - 1]} ${year + 543}`
}

/** "2026-03-13" → "13/3/2569" (Buddhist year). */
export function formatNumericDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  return `${day}/${month}/${year + 543}`
}
