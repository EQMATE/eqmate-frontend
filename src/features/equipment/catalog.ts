import drill from '../../assets/member/cordless-drill.svg'
import { creativeMediaClub, filmClub } from '../clubs/club-directory'
import filmCamera from '../../assets/member/account/club-camera.svg'
import microphone from '../../assets/member/transactions/microphone.jpg'
import projector from '../../assets/member/detail/projector.png'
import printer from '../../assets/member/detail/printer.png'
import gopro from '../../assets/member/detail/gopro.png'
import battery from '../../assets/member/catalog/BackgroundBorder.png'
import lens from '../../assets/member/catalog/BackgroundBorder1.png'
import camera from '../../assets/member/catalog/BackgroundBorder2.png'
import tripod from '../../assets/member/catalog/BackgroundBorder3.png'
import reflector from '../../assets/member/catalog/EquipmentGlyphPanel.png'
import memory from '../../assets/member/catalog/EquipmentGlyphPanel1.png'
import arduino from '../../assets/member/account/clubs-arduino.jpg'
import speaker from '../../assets/member/catalog/speaker.svg'

export const cameraSubcategories = ['กล้อง', 'เลนส์', 'ขาตั้ง', 'อุปกรณ์เสริม'] as const
export type CameraSubcategory = (typeof cameraSubcategories)[number]

export type Equipment = {
  id: string
  name: string
  image: string
  available: number
  total: number
  status: string
  category: string
  /** Only camera gear is split further; see `cameraSubcategories`. */
  subcategory?: CameraSubcategory
  detailCategory?: string
  searchTerms?: string[]
  permission?: 'special' | 'members-only'
  club?: string
  maxPerRequest?: number
  maxDuration?: string
  description?: string
  included?: string
  /** Staff's "เปิดให้ยืม" switch (DB `equipment.lending_enabled`); undefined means open. */
  lendingEnabled?: boolean
}

export const photographyClub = 'ชมรมถ่ายภาพ'

/**
 * MOCK: each club's one pickup/return point (DB `return_points`, one row per club), set by Staff
 * on ReturnPointPage. Every item of a club is picked up and returned here.
 * TODO(backend): read the club's point from the return-points API (see CLAUDE.md).
 */
const clubReturnPoints: Record<string, string> = {
  [photographyClub]: 'ห้องชมรมถ่ายภาพ อาคารกิจกรรม',
  ชมรมดนตรี: 'ห้องชมรมดนตรี อาคารกิจกรรม',
  ชมรมวิชาการ: 'ห้องชมรมวิชาการ อาคารกิจกรรมนักศึกษา',
  ชมรมคอมพิวเตอร์: 'จุดรับ–คืนชมรมคอมพิวเตอร์',
}

export const unsetReturnPoint = 'ยังไม่ระบุจุดรับ–คืน (ข้อมูลจำลอง)'

export function getClubReturnPoint(club: string = photographyClub) {
  return clubReturnPoints[club] ?? unsetReturnPoint
}

const baseEquipment: Equipment[] = [
  {
    id: 'EQ-TRI-102',
    name: 'ขาตั้งกล้อง',
    image: tripod,
    available: 0,
    total: 15,
    status: 'ไม่พร้อมให้ยืม',
    category: 'อุปกรณ์เสริม',
    subcategory: 'ขาตั้ง',
  },
  {
    id: 'EQ-REF-201',
    name: 'แผ่นสะท้อนแสงสำหรับถ่ายภาพ',
    image: reflector,
    available: 0,
    total: 5,
    status: 'อยู่ระหว่างซ่อม',
    category: 'อุปกรณ์เสริม',
    subcategory: 'อุปกรณ์เสริม',
  },
  {
    id: 'EQ-SD-005',
    name: 'การ์ดหน่วยความจำ',
    image: memory,
    available: 8,
    total: 8,
    status: 'พร้อมให้ยืม',
    category: 'อุปกรณ์เสริม',
    subcategory: 'อุปกรณ์เสริม',
    maxPerRequest: 4,
  },
  {
    id: 'EQ-CAM-442',
    name: 'แบตเตอรี่สำรองกล้อง',
    image: battery,
    available: 3,
    total: 5,
    status: 'พร้อมให้ยืม',
    category: 'กล้องและถ่ายภาพ',
    subcategory: 'อุปกรณ์เสริม',
    maxPerRequest: 2,
    maxDuration: '7 วัน',
    description:
      'แบตเตอรี่สำรองสำหรับกล้อง DSLR ใช้สำหรับงานถ่ายภาพและกิจกรรมของนักศึกษา ตรวจสอบรุ่นกล้องที่รองรับก่อนยืม',
    included: 'แบตเตอรี่ 1 ชิ้น พร้อมกล่องเก็บ',
  },
]

const lensItem: Equipment = {
  id: 'EQ-LEN-205',
  name: 'เลนส์กล้อง 50mm f/1.8',
  image: lens,
  available: 4,
  total: 4,
  status: 'พร้อมให้ยืม',
  category: 'กล้องและถ่ายภาพ',
  subcategory: 'เลนส์',
  club: 'ชมรมดนตรี',
  permission: 'special',
  maxPerRequest: 1,
}

const cameraItem: Equipment = {
  id: 'EQ-CAM-108',
  name: 'กล้อง Canon EOS 5D Mark IV',
  image: camera,
  available: 2,
  total: 2,
  searchTerms: ['กล้อง DSLR Canon EOS 5D'],
  status: 'พร้อมให้ยืม',
  category: 'กล้องและถ่ายภาพ',
  subcategory: 'กล้อง',
  club: 'ชมรมนักประดิษฐ์',
  permission: 'members-only',
}

export const creativeMediaTripodId = 'EQ-TRI-320'
export const filmClubCameraId = 'EQ-CAM-250'

const equipmentVariants: Equipment[] = [
  {
    id: 'EQ-TOL-101',
    name: 'สว่านไร้สาย',
    image: drill,
    available: 2,
    total: 2,
    status: 'พร้อมให้ยืม',
    category: 'งานประดิษฐ์',
    club: 'ชมรมนักประดิษฐ์',
    permission: 'special',
    maxPerRequest: 1,
  },
  {
    id: creativeMediaTripodId,
    name: 'ขาตั้งกล้อง Manfrotto Befree',
    image: tripod,
    available: 3,
    total: 3,
    status: 'พร้อมให้ยืม',
    category: 'อุปกรณ์เสริม',
    subcategory: 'ขาตั้ง',
    club: creativeMediaClub.name,
    permission: 'members-only',
  },
  {
    id: filmClubCameraId,
    name: 'กล้อง DSLR Canon EOS 80D',
    image: filmCamera,
    available: 2,
    total: 2,
    status: 'พร้อมให้ยืม',
    category: 'กล้องและถ่ายภาพ',
    subcategory: 'กล้อง',
    club: filmClub.name,
    permission: 'members-only',
  },
  {
    id: 'EQ-AUD-122',
    name: 'ไมโครโฟนไร้สาย',
    image: microphone,
    available: 2,
    total: 2,
    status: 'พร้อมให้ยืม',
    category: 'เครื่องเสียง',
    club: 'ชมรมดนตรี',
    maxPerRequest: 2,
  },
  lensItem,
  {
    id: 'EQ-ROB-204',
    name: 'ชุดแขนกลหุ่นยนต์ Arduino',
    image: arduino,
    available: 5,
    total: 5,
    status: 'พร้อมให้ยืม',
    category: 'หุ่นยนต์',
    club: 'ชมรมนักประดิษฐ์',
    permission: 'members-only',
  },
  cameraItem,
  {
    id: 'EQ-AV-305',
    name: 'เครื่องฉายโปรเจกเตอร์',
    image: projector,
    available: 0,
    total: 8,
    status: 'ไม่มีอุปกรณ์ว่าง',
    category: 'โสตทัศนูปกรณ์',
    detailCategory: 'อุปกรณ์มัลติมีเดียและภาพและเสียง',
    club: 'ชมรมวิชาการ',
    maxPerRequest: 1,
    maxDuration: '6 ชั่วโมง',
    description: 'เครื่องฉายสำหรับนำเสนอภาพและสไลด์ในกิจกรรมของชมรม',
    included: 'ตัวเครื่องโปรเจกเตอร์, สายชาร์จ Adapter, สาย HDMI และกระเป๋าเก็บกันกระแทก',
  },
  {
    id: 'EQ-FAB-301',
    name: 'เครื่องพิมพ์ 3D Prusa i3',
    image: printer,
    available: 2,
    total: 4,
    status: 'พร้อมให้ยืม',
    category: 'งานประดิษฐ์',
    detailCategory: 'เครื่องมือช่างและนวัตกรรม',
    club: 'ชมรมคอมพิวเตอร์',
    permission: 'special',
    maxPerRequest: 1,
    maxDuration: '6 ชั่วโมง',
    description: 'เครื่องพิมพ์ 3D สำหรับทำชิ้นงานต้นแบบโครงงานของชมรม กรุณาตรวจสอบวัสดุและวิธีใช้กับผู้ดูแลก่อนยืม',
    included:
      'ตัวเครื่องพิมพ์ 3D, สายไฟและ Adapter, หัวฉีดสำรอง (Nozzle Kit), เกรียงและคีมแกะชิ้นงาน, คู่มือความปลอดภัย',
  },
  {
    id: 'EQ-LEN-002',
    name: 'เลนส์ EF 24–70mm',
    image: lens,
    available: 2,
    total: 3,
    status: 'พร้อมให้ยืม',
    category: 'กล้องและถ่ายภาพ',
    subcategory: 'เลนส์',
    club: photographyClub,
  },
  {
    id: 'EQ-TRI-003',
    name: 'ขาตั้งกล้อง',
    image: tripod,
    available: 2,
    total: 3,
    status: 'พร้อมให้ยืม',
    category: 'อุปกรณ์เสริม',
    subcategory: 'ขาตั้ง',
    club: photographyClub,
  },
  {
    id: 'EQ-CAM-110',
    name: 'Canon EOS 5D Mark IV',
    image: camera,
    available: 1,
    total: 3,
    searchTerms: ['กล้อง DSLR Canon EOS 5D'],
    status: 'พร้อมให้ยืม',
    category: 'กล้องและถ่ายภาพ',
    subcategory: 'กล้อง',
    club: photographyClub,
    maxPerRequest: 2,
  },
  {
    id: 'EQ-SPK-012',
    name: 'ลำโพงพกพา + ขาตั้ง',
    image: speaker,
    available: 1,
    total: 2,
    status: 'พร้อมให้ยืม',
    category: 'เครื่องเสียง',
    club: 'ชมรมดนตรี',
    maxPerRequest: 1,
  },
  {
    id: 'EQ-CAM-301',
    name: 'กล้อง Action GoPro',
    image: gopro,
    available: 1,
    total: 3,
    status: 'พร้อมให้ยืม',
    category: 'กล้องและถ่ายภาพ',
    subcategory: 'กล้อง',
    club: 'ชมรมอาสาพัฒนาและบำเพ็ญประโยชน์',
    // MOCK: Staff turned "เปิดให้ยืม" off for this item.
    lendingEnabled: false,
  },
  {
    id: 'EQ-TRI-210',
    name: 'Manfrotto Compact',
    image: tripod,
    available: 2,
    total: 4,
    status: 'พร้อมให้ยืม',
    category: 'อุปกรณ์เสริม',
    subcategory: 'ขาตั้ง',
    club: 'ชมรมดนตรี',
    searchTerms: ['ขาตั้งกล้อง'],
  },
  {
    id: 'EQ-TRI-310',
    name: 'Benro T880',
    image: tripod,
    available: 1,
    total: 3,
    status: 'พร้อมให้ยืม',
    category: 'อุปกรณ์เสริม',
    subcategory: 'ขาตั้ง',
    club: 'ชมรมวรรณศิลป์',
    searchTerms: ['ขาตั้งกล้อง'],
  },
]

export const lendingClosedStatus = 'ปิดให้ยืมชั่วคราว'

/**
 * Staff closed lending: shown with no free units, so every Member page (catalog, detail, availability,
 * cart, booking capacity) treats it as not borrowable without its own check.
 * TODO(backend): read `lending_enabled` from the equipment API instead of the mock field (see CLAUDE.md).
 */
function applyLendingSwitch(item: Equipment): Equipment {
  return item.lendingEnabled === false
    ? { ...item, available: 0, status: lendingClosedStatus }
    : item
}

export const equipment = baseEquipment.map(applyLendingSwitch)

export const searchableEquipment = [...equipment, ...equipmentVariants.map(applyLendingSwitch)]

export const popular = ['EQ-CAM-110', 'EQ-AUD-122', 'EQ-SPK-012'].flatMap((id) =>
  searchableEquipment.filter((item) => item.id === id),
)

export function getEquipment(id?: string) {
  return searchableEquipment.find((item) => item.id === id)
}
