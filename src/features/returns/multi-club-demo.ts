import camera from '../../assets/member/account/club-camera.svg'
import tent from '../../assets/member/account/club-tent.svg'

export type DemoUnit = { name: string; code: string; image?: string }
export type DemoClub = { name: string; place: string; spot: string; units: DemoUnit[] }
export const demoScenarios = [
  { id: 'single-item', label: '1 ชมรม · 1 รายการ' },
  { id: 'single-club', label: '1 ชมรม · หลายรายการ' },
  { id: 'one-item-per-club', label: 'หลายชมรม · ชมรมละ 1 รายการ' },
  { id: 'multiple-items', label: 'หลายชมรม · หลายรายการต่อชมรม' },
  { id: 'empty', label: '2 ชมรม · ยังไม่ถ่ายรูป' },
  { id: 'in-progress', label: '2 ชมรม · ถ่ายรูปบางส่วน' },
  { id: 'seven', label: '7 ชมรม · กำลังวางของ' },
  { id: 'comparison', label: '7 ชมรม · เทียบรูปจุดวาง' },
  { id: 'gallery', label: 'ดูรูปในป๊อปอัป' },
  { id: 'due-soon', label: '2 ชมรม · เหลือ 45 นาที' },
  { id: 'overdue', label: '2 ชมรม · เลยกำหนด คืนแล้ว 1 ชมรม' },
] as const

export type DemoScenario = (typeof demoScenarios)[number]['id']

const clubs: DemoClub[] = [
  {
    name: 'ถ่ายภาพ',
    place: 'อาคารกิจกรรม ชั้น 2',
    spot: 'โต๊ะคืนของ หน้าห้องชมรม',
    units: [{ name: 'Canon EOS 5D Mark IV', code: 'EQ-CAM-004', image: camera }],
  },
  {
    name: 'เดินป่า',
    place: 'อาคารกิจกรรม ชั้น 1',
    spot: 'ชั้นวาง หน้าห้องชมรม',
    units: [{ name: 'เต็นท์ 4 คน', code: 'EQ-TNT-001', image: tent }],
  },
  {
    name: 'กีฬา',
    place: 'ข้างสนามกีฬา (ไม่มีอาคาร)',
    spot: 'ตู้คืนอุปกรณ์ ข้างลาน',
    units: [{ name: 'ลูกฟุตซอล', code: 'EQ-SPT-001' }],
  },
  {
    name: 'อาสา',
    place: 'ศาลาหน้าหอประชุม',
    spot: 'ชั้นวาง ในห้องชมรม',
    units: [{ name: 'โทรโข่ง', code: 'EQ-VOL-001' }],
  },
  {
    name: 'ดนตรี',
    place: 'ตึกดนตรี ห้องซ้อม',
    spot: 'โต๊ะหน้าห้องซ้อม',
    units: [{ name: 'ลำโพงพกพา', code: 'EQ-MUS-001' }],
  },
  {
    name: 'ละคร',
    place: 'หลังเวทีหอประชุม',
    spot: 'มุมคืนของ หน้าห้อง',
    units: [{ name: 'ไฟสปอต', code: 'EQ-DRM-001' }],
  },
  {
    name: 'วิทยาศาสตร์',
    place: 'ตึกวิทยาศาสตร์ ชั้น 4',
    spot: 'โต๊ะคืนของ หน้าแล็บ',
    units: [{ name: 'กล้องส่องทางไกล', code: 'EQ-SCI-001' }],
  },
]

export function getMultiClubDemo(scenario: DemoScenario) {
  const placementStep = ['seven', 'comparison', 'gallery'].includes(scenario)
  const singleClub = scenario === 'single-item' || scenario === 'single-club'
  const selected = placementStep ? clubs : clubs.slice(0, singleClub ? 1 : 2)
  return {
    placementStep,
    clubs: selected.map((club, index) => {
      const returned =
        (placementStep && (index === 1 || index === 2)) || (scenario === 'overdue' && index === 0)
      return {
        ...club,
        returned,
        placement: returned
          ? [0]
          : index === 0
            ? scenario === 'gallery'
              ? [0, 1, 2]
              : scenario === 'comparison'
                ? [0, 1]
                : []
            : [],
        units: (scenario === 'multiple-items' || scenario === 'single-club'
          ? [
              ...club.units,
              index === 0
                ? { name: 'ขาตั้งกล้อง', code: 'EQ-TRI-003' }
                : { name: 'ถุงนอน', code: 'EQ-SLP-002' },
            ]
          : club.units
        ).map((unit) => ({
          ...unit,
          photos:
            placementStep || returned ? 3 : scenario === 'in-progress' ? (index === 0 ? 3 : 1) : 0,
          issue: false,
          issuePhoto: false,
        })),
      }
    }),
  }
}
