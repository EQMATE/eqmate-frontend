import { createContext, useContext, type Dispatch, type SetStateAction } from 'react'
import type { ClubRequestForm, DefaultPolicy } from '../../../types/clubRequest'

export const initialPolicy: DefaultPolicy = {
  membersAllowed: true,
  staffAllowed: true,
  externalAllowed: true,
  maxItems: 3,
  maxDurationHours: 72,
  returnBufferHours: 1,
  penaltyRule: 'บังคับเมื่อยืมเกิน 24 ชม.',
}

export const initialForm: ClubRequestForm = {
  applicantName: 'กนกวรรณ สุขใจ',
  studentId: '65010123 · คณะวิศวกรรมศาสตร์',
  applicantRole: 'ผู้ก่อตั้งชมรม',
  clubNameThai: 'ชมรมถ่ายภาพ',
  clubNameEnglish: 'Entaneer Photo Club',
  description: 'ส่งเสริมการเรียนรู้และการสร้างสรรค์ภาพถ่าย ผ่านการฝึกปฏิบัติ เวิร์กช็อป และกิจกรรมร่วมกัน',
  category: 'ได้ตึก',
  documents: [
    {
      id: 'doc-1',
      name: 'คำสั่งแต่งตั้งกรรมการชมรม.pdf',
      mimeType: 'application/pdf',
      size: 1800000,
      verified: true,
    },
  ],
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
