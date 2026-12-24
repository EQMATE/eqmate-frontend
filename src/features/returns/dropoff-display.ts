export const receiptPath = (id: string) => '/member/returns/' + encodeURIComponent(id)
const timeFormat = new Intl.DateTimeFormat('th-TH', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'Asia/Bangkok',
})
export const time = (stamp: number) => timeFormat.format(stamp)

export function timeSpan(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return hours ? `${hours} ชม.${rest ? ` ${rest} นาที` : ''}` : `${rest} นาที`
}
