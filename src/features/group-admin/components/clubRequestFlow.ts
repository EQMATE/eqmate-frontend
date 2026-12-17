import { createContext, useContext, type Dispatch, type SetStateAction } from 'react'
import type { ClubRequestForm, DefaultPolicy } from '../../../types/clubRequest'

export const initialPolicy: DefaultPolicy = {
  membersAllowed: true,
  staffAllowed: true,
  externalAllowed: false,
  maxItems: 3,
  maxDurationHours: 72,
  returnBufferHours: 1,
  penaltyRule: 'ปกติ',
}

export const initialForm: ClubRequestForm = {
  applicantName: 'พิมพ์ชนก ใจดี',
  studentId: '65123456',
  applicantRole: 'ผู้ก่อตั้งชมรม',
  clubNameThai: 'ชมรมหุ่นยนต์และนวัตกรรม',
  clubNameEnglish: 'Robotics and Innovation Club',
  description: 'ส่งเสริมการเรียนรู้ด้านหุ่นยนต์และนวัตกรรม ผ่านการลงมือทำ โครงงาน และกิจกรรมร่วมกัน',
  category: 'เทคโนโลยี',
  documents: [{ id: 'doc-1', name: 'แผนการจัดตั้งชมรม.pdf', mimeType: 'application/pdf', size: 1240000, verified: true }],
  policy: initialPolicy,
  reviewerNote: '',
  status: 'pending',
  requestId: 'CR-2569-0142',
}

export interface ClubRequestFlowValue {
  form: ClubRequestForm
  setForm: Dispatch<SetStateAction<ClubRequestForm>>
  next: (path: string) => void
  back: (fallback: string) => void
}

export const ClubRequestFlowContext = createContext<ClubRequestFlowValue | null>(null)

export function useClubRequestFlow() {
  const context = useContext(ClubRequestFlowContext)
  if (!context) throw new Error('useClubRequestFlow must be used within ClubRequestFlowProvider')
  return context
}
