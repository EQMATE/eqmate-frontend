import { useState } from 'react'
import {
  useClubs,
  useReopenClub,
  useSuspendClub,
  type ClubView,
} from '../../features/super-admin/api'
import ConfirmDialog from '../../features/super-admin/components/ConfirmDialog'
import DataTable, { NameCell, type Column } from '../../features/super-admin/components/DataTable'
import DetailDrawer, {
  DrawerAction,
  LinkRow,
  MissingDrawer,
} from '../../features/super-admin/components/DetailDrawer'
import { PageError, PageLoading } from '../../features/super-admin/components/PageState'
import ReasonDialog from '../../features/super-admin/components/ReasonDialog'
import { DetailRow, StatusTag } from '../../features/super-admin/components/ReviewParts'
import { useAnnounce } from '../../features/super-admin/components/useAnnounce'
import { useOpenItem } from '../../features/super-admin/components/useOpenItem'
import { HOME, searchPath } from '../../features/super-admin/navigation'

const NO_PRESIDENT = 'ไม่มีประธาน'
const LATEST_LOANS = 5

function ClubTag({ active }: { active: boolean }) {
  return <StatusTag tone={active ? 'green' : 'red'}>{active ? 'เปิดใช้' : 'ระงับอยู่'}</StatusTag>
}

const columns: Column<ClubView>[] = [
  {
    key: 'name',
    header: 'ชมรม',
    width: 26,
    sortBy: (club) => club.name,
    render: (club) => <NameCell name={club.name} code={club.id} />,
  },
  {
    key: 'type',
    header: 'ประเภท',
    width: 16,
    sortBy: (club) => club.type,
    render: (club) => club.type,
  },
  {
    key: 'admin',
    header: 'Group Admin',
    width: 22,
    render: (club) =>
      club.admin?.name ?? <span className="font-semibold text-sa-red">{NO_PRESIDENT}</span>,
  },
  {
    key: 'members',
    header: 'สมาชิก',
    width: 12,
    align: 'right',
    sortBy: (club) => club.members,
    render: (club) => club.members,
  },
  {
    key: 'equipment',
    header: 'อุปกรณ์',
    width: 12,
    align: 'right',
    sortBy: (club) => club.equipmentCount,
    render: (club) => club.equipmentCount,
  },
  {
    key: 'status',
    header: 'สถานะ',
    width: 12,
    render: (club) => <ClubTag active={club.active} />,
  },
]

export default function ClubsPage() {
  const { data, isError, refetch } = useClubs()
  const { openId, item: club, close } = useOpenItem(data)
  const suspend = useSuspendClub()
  const reopen = useReopenClub()
  const announce = useAnnounce()
  const [confirming, setConfirming] = useState(false)

  if (isError) return <PageError onRetry={() => void refetch()} />
  if (!data) return <PageLoading />

  const closeDialog = () => {
    setConfirming(false)
    suspend.reset()
    reopen.reset()
  }
  const done = (message: string) => {
    closeDialog()
    announce(message)
  }
  const inClub = (page: string, name: string) => `${HOME}/${page}?club=${encodeURIComponent(name)}`

  return (
    <>
      <DataTable
        label="ชมรม"
        rows={data}
        columns={columns}
        searchLabel="ค้นหาชมรม"
        searchText={(row) => `${row.name} ${row.id}`}
        filters={[
          { value: 'active', label: 'เปิดใช้', test: (row) => row.active },
          { value: 'suspended', label: 'ระงับอยู่', test: (row) => !row.active },
          { value: 'no-president', label: NO_PRESIDENT, test: (row) => !row.adminId },
        ]}
      />
      {openId && !club && <MissingDrawer onClose={close} />}
      {club && (
        <DetailDrawer
          title={club.name}
          subtitle={`${club.type} · ${club.id}`}
          tag={<ClubTag active={club.active} />}
          stats={[
            { label: 'สมาชิก', value: club.members },
            { label: 'อุปกรณ์', value: club.equipmentCount },
            { label: 'กำลังยืม', value: club.openLoans },
          ]}
          rows={
            <>
              {club.admin ? (
                <LinkRow label="Group Admin" to={searchPath('users', club.admin.id)}>
                  {club.admin.name}
                </LinkRow>
              ) : (
                <DetailRow label="Group Admin">{NO_PRESIDENT}</DetailRow>
              )}
              {club.staff.map((user) => (
                <LinkRow key={user.id} label="Staff" to={searchPath('users', user.id)}>
                  {user.name}
                </LinkRow>
              ))}
              {!club.active && <DetailRow label="เหตุผลที่ระงับ">{club.suspendedReason}</DetailRow>}
            </>
          }
          loans={{ title: 'การยืมล่าสุด', items: club.loans.slice(0, LATEST_LOANS) }}
          actions={
            <>
              <DrawerAction to={inClub('equipment', club.name)}>ดูอุปกรณ์</DrawerAction>
              <DrawerAction to={inClub('loans', club.name)}>ดูยืม–คืน</DrawerAction>
              {club.active ? (
                <DrawerAction tone="danger" onClick={() => setConfirming(true)}>
                  ระงับชมรม
                </DrawerAction>
              ) : (
                <DrawerAction tone="primary" onClick={() => setConfirming(true)}>
                  เปิดใช้อีกครั้ง
                </DrawerAction>
              )}
            </>
          }
          covered={confirming}
          onClose={close}
        />
      )}
      {club && confirming && club.active && (
        <ReasonDialog
          title={`ระงับ${club.name}?`}
          confirmLabel="ระงับชมรม"
          reasons={['ไม่มีกิจกรรม', 'ทำผิดกติกา']}
          lines={[
            ['คำขอยืมใหม่', 'ปิดรับ'],
            ['รายการที่ยืมอยู่', `${club.openLoans} รายการ ยังคืนได้`],
          ]}
          danger
          pending={suspend.isPending}
          error={suspend.error?.message}
          onClose={closeDialog}
          onConfirm={(reason) =>
            suspend.mutate(
              { id: club.id, reason },
              { onSuccess: () => done(`ระงับ${club.name}แล้ว`) },
            )
          }
        />
      )}
      {club && confirming && !club.active && (
        <ConfirmDialog
          open
          title={`เปิดใช้${club.name}อีกครั้ง?`}
          confirmLabel="เปิดใช้"
          pending={reopen.isPending}
          error={reopen.error?.message}
          onClose={closeDialog}
          onConfirm={() =>
            reopen.mutate(club.id, { onSuccess: () => done(`เปิดใช้${club.name}แล้ว`) })
          }
        >
          <dl>
            <DetailRow label="คำขอยืมใหม่">เปิดรับทันที</DetailRow>
          </dl>
        </ConfirmDialog>
      )}
    </>
  )
}
