import { useNavigate, useSearchParams } from 'react-router-dom'
import BackHeader from '../../../components/common/BackHeader'
import { EmptyState, ErrorState, LoadingState } from '../../../components/common/States'
import SegmentedTabs from '../../../components/ui/SegmentedTabs'
import { MOCK_NOW } from '../../../services/mockToday'
import { useBorrower, useRequestList } from '../api'
import {
  BORROWER_TABS,
  borrowerProfilePath,
  buildBorrowerProfile,
  parseBorrowerTab,
  type BorrowerProfile,
} from '../borrowerProfile'
import { REQUEST_LIST } from '../requestFilters'
import type { BorrowRequest } from '../types'
import BorrowerIdentityCard from './BorrowerIdentityCard'
import { RecordSection } from './BorrowerRecords'
import { ScoreTab } from './BorrowerScore'

type BorrowerProfileViewProps = {
  id: string
  /** Club of the signed-in staff, once loaded. */
  club: { name?: string; isError: boolean; refetch: () => void }
}

/**
 * Borrower profile (`1:3770`, `1:3903`, `1:3987`; plan §2.16 wins over the frames). The tab lives in the
 * URL and replaces the history entry, so ย้อนกลับ leaves in one tap and returning from a record restores it.
 */
export default function BorrowerProfileView({ id, club }: BorrowerProfileViewProps) {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const tab = parseBorrowerTab(params.get('tab'))
  const identity = useBorrower(id)
  const list = useRequestList()
  const borrower = identity.data

  const retry = () => {
    if (identity.isError) identity.refetch()
    if (list.isError) list.refetch()
    if (club.isError) club.refetch()
  }

  return (
    <>
      <BackHeader
        title="ข้อมูลผู้ยืม"
        fallback={REQUEST_LIST}
        // The score tab has no identity card (BP-11), so the header names the borrower, as in `1:3996`.
        subtitle={tab === 'score' && borrower ? `${borrower.name} · ${borrower.studentId}` : undefined}
      />
      <main className="page-box flex flex-col gap-3.5 pt-4 pb-6">
        {borrower === null ? (
          <EmptyState
            message="ไม่พบผู้ยืมนี้"
            action={{ label: 'กลับไปหน้าคำขอ', onClick: () => navigate(REQUEST_LIST) }}
          />
        ) : identity.isError || list.isError || club.isError ? (
          <ErrorState onRetry={retry} />
        ) : !borrower || !list.data || !club.name ? (
          // Identity block, then three rows.
          <LoadingState count={4} itemClassName="h-[61px] w-full first-of-type:h-[160px]" className="gap-3.5" />
        ) : (
          <ProfileContent
            borrower={borrower}
            clubName={club.name}
            profile={buildBorrowerProfile(list.data, id, MOCK_NOW)}
            tab={tab}
          />
        )}
      </main>
    </>
  )
}

type ProfileContentProps = {
  borrower: BorrowRequest['borrower']
  clubName: string
  profile: BorrowerProfile
  tab: ReturnType<typeof parseBorrowerTab>
}

function ProfileContent({ borrower, clubName, profile, tab }: ProfileContentProps) {
  return (
    <>
      {tab !== 'score' && (
        <BorrowerIdentityCard borrower={borrower} counters={profile.counters} clubName={clubName} />
      )}
      <SegmentedTabs
        label="ข้อมูลผู้ยืม"
        variant="soft"
        value={tab}
        tabs={BORROWER_TABS.map(({ value, label }) => ({ value, label, to: borrowerProfilePath(borrower.id, value) }))}
      />
      {tab === 'history' && <HistoryTab profile={profile} />}
      {tab === 'issues' && <IssuesTab profile={profile} />}
      {tab === 'score' && <ScoreTab score={borrower.score} />}
    </>
  )
}

function HistoryTab({ profile }: { profile: BorrowerProfile }) {
  return (
    <>
      <RecordSection title="กำลังยืม" records={profile.loans} empty="ไม่มีรายการที่กำลังยืม" />
      {profile.upcoming.length > 0 && <RecordSection title="คำขอและนัดรับ" records={profile.upcoming} />}
      <RecordSection title="ประวัติการยืม-คืน" records={profile.history} empty="ยังไม่มีประวัติการยืม-คืน" />
    </>
  )
}

function IssuesTab({ profile }: { profile: BorrowerProfile }) {
  return (
    <>
      <p className="text-caption text-text-card-title">
        {profile.closed > 0 ? (
          <>
            คืนตรงเวลา{' '}
            <strong className="font-bold text-brand-primary">
              {profile.onTime} จาก {profile.closed}
            </strong>{' '}
            รายการที่ปิดแล้ว
          </>
        ) : (
          'ยังไม่มีรายการที่ปิดแล้ว'
        )}
      </p>
      <RecordSection title="คืนช้า" records={profile.late} />
      <RecordSection title="ชำรุด / สูญหาย" records={profile.damaged} />
      <RecordSection title="ไม่มารับ" records={profile.noShows} />
    </>
  )
}
