import speaker from '../../assets/member/catalog/speaker.svg'
import placement from '../../assets/member/transactions/demo-placement.svg'
import type { Dropoff } from './dropoff'

async function asset(url: string, name: string) {
  return new File([await (await fetch(url)).blob()], name, { type: 'image/svg+xml' })
}

/** The return behind the demo notice "บันทึกการคืนแล้ว รอ Staff ตรวจรับ". Nothing is stored. */
export async function findDemoDropoff(id: string): Promise<Dropoff | undefined> {
  if (id !== 'drop-demo-TX-MU-003') return
  return {
    id,
    requestId: 'TX-MU-003',
    title: 'ซ้อมดนตรีกลางแจ้ง',
    club: 'ชมรมดนตรี',
    location: 'ห้องชมรมดนตรี อาคาร 30',
    submittedAt: Date.parse('2026-11-25T16:48:00+07:00'),
    dueAt: Date.parse('2026-11-25T17:00:00+07:00'),
    units: [
      {
        equipmentId: 'EQ-SPK-012',
        name: 'ลำโพงพกพา + ขาตั้ง',
        code: 'EQ-SPK-012',
        photos: [await asset(speaker, 'speaker.svg')],
      },
    ],
    placement: await asset(placement, 'placement.svg'),
  }
}
