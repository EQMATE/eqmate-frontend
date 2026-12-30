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

const maxEvidencePhotoBytes = 120_000
const maxEvidencePhotoDimension = 1600

export async function readPickupPhoto(file: File): Promise<string> {
  if (!/^image\/(png|jpeg|webp)$/i.test(file.type)) {
    throw new Error('Unsupported evidence format')
  }

  const evidence = file.size > maxEvidencePhotoBytes ? await compressEvidencePhoto(file) : file
  return readEvidenceDataUrl(evidence)
}

async function compressEvidencePhoto(file: File): Promise<Blob> {
  const image = await createImageBitmap(file)
  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d', { alpha: false })
    if (!context) throw new Error('Image compression unavailable')

    let scale = Math.min(1, maxEvidencePhotoDimension / Math.max(image.width, image.height))
    for (;;) {
      canvas.width = Math.max(1, Math.round(image.width * scale))
      canvas.height = Math.max(1, Math.round(image.height * scale))
      context.fillStyle = '#fff'
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.drawImage(image, 0, 0, canvas.width, canvas.height)

      const photo = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (blob) => (blob ? resolve(blob) : reject(new Error('Image compression failed'))),
          'image/jpeg',
          0.82,
        )
      })
      if (photo.size <= maxEvidencePhotoBytes) return photo
      scale *= 0.75
    }
  } finally {
    image.close()
  }
}

function readEvidenceDataUrl(file: Blob): Promise<string> {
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
