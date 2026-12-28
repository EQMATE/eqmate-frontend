import AlertBanner from '../../components/common/AlertBanner'
import ModeToggle from '../../components/common/ModeToggle'
import StaffHeader from '../../components/common/StaffHeader'
import { OverviewStatCard } from '../../components/common/StatCard'
import { EmptyState, ErrorState, LoadingState } from '../../components/common/States'
import { useCurrentStaff } from '../../features/auth/api'
import { useDashboardSummary } from '../../features/borrowing/api'
import QueueRow from '../../features/borrowing/components/QueueRow'
import ReturnPointPreview from '../../features/borrowing/components/ReturnPointPreview'
import SectionHeader from '../../features/borrowing/components/SectionHeader'
import { HANDOVER_LIST } from '../../features/borrowing/handover'
import { RETURNS_LIST, returnDetailPath } from '../../features/borrowing/returns'

/**
 * Staff Dashboard, borrow mode (`122:576` "STAFF-Homepage Borrow [NEW]", implementation-plan §2.12).
 * Every block spans the page content (one left edge, HB-8); 22 px between blocks, 12 px from a section
 * title to its rows and between the compact queue rows.
 */
export default function LandingPage() {
  const { data: staff } = useCurrentStaff()
  const dashboard = useDashboardSummary()

  return (
    <>
      <StaffHeader
        subtitle="ยินดีต้องรับเข้าสู่หน้าคำขอการยืม-คืน"
        user={staff && { name: staff.name, role: staff.roleLabel, club: staff.clubName }}
        hasUnreadNotifications={staff?.hasUnreadNotifications}
      />
      <main className="page-box flex flex-col gap-[22px] pb-6">
        <h1 className="sr-only">แดชบอร์ดเจ้าหน้าที่</h1>
        <ModeToggle mode="borrow" />

        {dashboard.isPending ? (
          <LoadingState count={3} itemClassName="h-[96px] w-full" className="w-full" />
        ) : dashboard.isError ? (
          <ErrorState onRetry={() => dashboard.refetch()} />
        ) : (
          <>
            {/* Always shown, including at 0 (U-2); the subtitle only when cross-club requests wait. */}
            <AlertBanner
              tone="info"
              className="max-w-none"
              title={`รออนุมัติ ${dashboard.data.pendingApprovalCount} รายการ`}
              subtitle={
                dashboard.data.crossClubPendingCount > 0
                  ? `มี ${dashboard.data.crossClubPendingCount} รายการ cross club รออยู่`
                  : undefined
              }
              action={{ label: 'ดูทั้งหมด', to: '/staff/requests' }}
            />

            <ReturnPointPreview clubName={staff?.clubName} />

            <div className="relative flex w-full flex-col gap-[22px]">
              {/* Faint panel behind the lower content (`1:237`). */}
              <span
                aria-hidden="true"
                className="absolute -inset-x-[50px] top-[37px] -bottom-6 -z-10 rounded-lg bg-surface-panel"
              />
              <h2 className="text-caption leading-[15px] font-bold text-text-label">
                ภาพรวมของวันนี้
              </h2>
              <section
                aria-label="ภาพรวมวันนี้"
                className="-mx-page -my-5 flex w-[calc(100%+2*var(--spacing-page))] snap-x snap-mandatory scroll-px-page gap-2 overflow-x-auto px-page py-5 scrollbar-none"
              >
                <OverviewStatCard
                  value={dashboard.data.overview.inProgress}
                  label="อยู่ระหว่างดำเนินการ"
                  tone="warning"
                />
                <OverviewStatCard
                  value={dashboard.data.overview.pickedUp}
                  label="มารับแล้ว"
                  tone="success"
                />
                <OverviewStatCard
                  value={dashboard.data.overview.returned}
                  label="คืนแล้ว"
                  tone="neutral"
                />
              </section>

              <div className="flex flex-col gap-3">
                <SectionHeader title="รายการรอรับวันนี้" to={HANDOVER_LIST} />
                {dashboard.data.pickupsToday.length === 0 && (
                  <EmptyState message="ไม่มีรายการรอรับของวันนี้" />
                )}
                {dashboard.data.pickupsToday.map((pickup) => (
                  <QueueRow
                    key={pickup.id}
                    variant="pickup"
                    to={`${HANDOVER_LIST}/${pickup.id}`}
                    time={pickup.time}
                    meta={pickup.confirmed ? 'นัดแล้ว' : 'รอยืนยัน'}
                    borrowerName={pickup.borrowerName}
                    items={pickup.items}
                  />
                ))}
              </div>

              <div className="flex flex-col gap-3">
                <SectionHeader title="คิวรอคืนวันนี้" to={RETURNS_LIST} />
                {/* PROPOSAL (new UI text), in the style of the pickup empty state. */}
                {dashboard.data.returnsToday.length === 0 && (
                  <EmptyState message="ไม่มีรายการรอคืนวันนี้" />
                )}
                {dashboard.data.returnsToday.map((item) => (
                  <QueueRow
                    key={item.id}
                    variant="return"
                    to={returnDetailPath(item.id)}
                    time={item.time}
                    meta="กำหนดคืน"
                    borrowerName={item.borrowerName}
                    items={item.items}
                  />
                ))}
              </div>
            </div>
          </>
        )}
      </main>
    </>
  )
}
