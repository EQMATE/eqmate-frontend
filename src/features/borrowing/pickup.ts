export const pickupIssues = [
  'ไม่พบอุปกรณ์',
  'อุปกรณ์ชำรุด',
  'อุปกรณ์ / Asset ID ไม่ตรง',
  'เข้าถึงจุดรับไม่ได้',
] as const

export function isPickupPhoto(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/i.test(value)
  )
}

export function formatPickupTime(confirmedAt: number, locale = 'th-TH') {
  return new Intl.DateTimeFormat(locale, {
    timeZone: 'Asia/Bangkok',
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(confirmedAt)
}

export function readPickupPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (isPickupPhoto(reader.result)) resolve(reader.result)
      else reject(Error('Unsupported evidence format'))
    }
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}
