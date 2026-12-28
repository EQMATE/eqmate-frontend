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

export type Equipment = {
  id: string
  name: string
  image: string
  available: number
  total: number
  status: string
  category: string
  detailCategory?: string
  searchTerms?: string[]
  permission?: 'special' | 'members-only'
  club?: string
  maxPerRequest?: number
  maxDuration?: string
  description?: string
  included?: string
  location?: string
}

export const photographyClub = 'ชมรมถ่ายภาพ'

export const equipment: Equipment[] = [
  {
    id: 'EQ-TRI-102',
    name: 'ขาตั้งกล้อง',
    image: tripod,
    available: 0,
    total: 15,
    status: 'ไม่พร้อมให้ยืม',
    category: 'อุปกรณ์เสริม',
  },
  {
    id: 'EQ-REF-201',
    name: 'แผ่นสะท้อนแสงสำหรับถ่ายภาพ',
    image: reflector,
    available: 0,
    total: 5,
    status: 'อยู่ระหว่างซ่อม',
    category: 'อุปกรณ์เสริม',
  },
  {
    id: 'EQ-SD-005',
    name: 'การ์ดหน่วยความจำ',
    image: memory,
    available: 8,
    total: 8,
    status: 'พร้อมให้ยืม',
    category: 'อุปกรณ์เสริม',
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
  club: 'ชมรมดนตรี',
  permission: 'special',
  maxPerRequest: 1,
  location: 'ห้องชมรมดนตรี อาคารกิจกรรม',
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
  club: 'ชมรมนักประดิษฐ์',
  permission: 'members-only',
  location: 'ยังไม่ระบุจุดรับ–คืน (ข้อมูลจำลอง)',
}

export const creativeMediaTripodId = 'EQ-TRI-320'
export const filmClubCameraId = 'EQ-CAM-250'

const equipmentVariants: Equipment[] = [
  {
    id: creativeMediaTripodId,
    name: 'ขาตั้งกล้อง Manfrotto Befree',
    image: tripod,
    available: 3,
    total: 3,
    status: 'พร้อมให้ยืม',
    category: 'อุปกรณ์เสริม',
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
    location: 'ห้องชมรมดนตรี อาคารกิจกรรม',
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
    location: 'ยังไม่ระบุจุดรับ–คืน (ข้อมูลจำลอง)',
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
    location: 'ห้องชมรมวิชาการ อาคารกิจกรรมนักศึกษา',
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
    location: 'จุดรับ–คืนชมรมคอมพิวเตอร์',
    description: 'เครื่องพิมพ์ 3D สำหรับทำชิ้นงานต้นแบบโครงงานของชมรม กรุณาตรวจสอบวัสดุและวิธีใช้กับผู้ดูแลก่อนยืม',
    included:
      'ตัวเครื่องพิมพ์ 3D, สายไฟและ Adapter, หัวฉีดสำรอง (Nozzle Kit), เกรียงและคีมแกะชิ้นงาน, คู่มือความปลอดภัย',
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
    club: photographyClub,
    maxPerRequest: 2,
    location: 'ห้องชมรมถ่ายภาพ อาคารกิจกรรม',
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
    location: 'ห้องชมรมดนตรี อาคาร 30',
  },
  {
    id: 'EQ-CAM-301',
    name: 'กล้อง Action GoPro',
    image: gopro,
    available: 1,
    total: 3,
    status: 'พร้อมให้ยืม',
    category: 'กล้องและถ่ายภาพ',
    club: 'ชมรมอาสาพัฒนาและบำเพ็ญประโยชน์',
    location: 'ยังไม่ระบุจุดรับ–คืน (ข้อมูลจำลอง)',
  },
  {
    id: 'EQ-TRI-210',
    name: 'Manfrotto Compact',
    image: tripod,
    available: 2,
    total: 4,
    status: 'พร้อมให้ยืม',
    category: 'อุปกรณ์เสริม',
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
    club: 'ชมรมวรรณศิลป์',
    searchTerms: ['ขาตั้งกล้อง'],
  },
]

export const searchableEquipment = [...equipment, ...equipmentVariants]

export const popular = ['EQ-CAM-110', 'EQ-AUD-122', 'EQ-SPK-012'].flatMap((id) =>
  searchableEquipment.filter((item) => item.id === id),
)

export function getEquipment(id?: string) {
  return searchableEquipment.find((item) => item.id === id)
}
