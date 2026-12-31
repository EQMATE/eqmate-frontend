import { useArchive, useRestoreEquipment } from '../../features/super-admin/api'
import ConfirmDialog from '../../features/super-admin/components/ConfirmDialog'
import DataTable, { NameCell, type Column } from '../../features/super-admin/components/DataTable'
import { MissingDrawer } from '../../features/super-admin/components/DetailDrawer'
import { PageError, PageLoading } from '../../features/super-admin/components/PageState'
import { DetailRow } from '../../features/super-admin/components/ReviewParts'
import { useAnnounce } from '../../features/super-admin/components/useAnnounce'
import { useOpenItem } from '../../features/super-admin/components/useOpenItem'
import { formatDay } from '../../features/super-admin/rules'
import type { ArchivedEquipment } from '../../features/super-admin/types'

const columns: Column<ArchivedEquipment>[] = [
  {
    key: 'name',
    header: 'อุปกรณ์',
    width: 28,
    render: (item) => <NameCell name={item.name} code={item.id} />,
  },
  { key: 'club', header: 'ชมรม', width: 20, render: (item) => item.club },
  { key: 'total', header: 'จำนวน', width: 10, align: 'right', render: (item) => item.total },
  { key: 'reason', header: 'เหตุผล', width: 18, render: (item) => item.reason },
  { key: 'at', header: 'จัดเก็บเมื่อ', width: 12, render: (item) => formatDay(item.archivedAt) },
  { key: 'by', header: 'โดย', width: 12, render: (item) => item.archivedBy },
]

export default function ArchivePage() {
  const { data, isError, refetch } = useArchive()
  const { openId, item, close } = useOpenItem(data)
  const restore = useRestoreEquipment()
  const announce = useAnnounce()

  if (isError) return <PageError onRetry={() => void refetch()} />
  if (!data) return <PageLoading />

  const closeDialog = () => {
    close()
    restore.reset()
  }

  return (
    <>
      <DataTable
        label="รายการที่จัดเก็บ"
        rows={data}
        columns={columns}
        searchLabel="ค้นหาอุปกรณ์"
        searchText={(row) => `${row.name} ${row.id}`}
      />
      {openId && !item && !restore.isSuccess && <MissingDrawer onClose={close} />}
      {item && (
        <ConfirmDialog
          open
          title={`กู้คืน${item.name}?`}
          confirmLabel="กู้คืน"
          pending={restore.isPending}
          error={restore.error?.message}
          onClose={closeDialog}
          onConfirm={() =>
            restore.mutate(item.id, {
              // Not `closeDialog`: a reset would show "not found" until the URL has changed.
              onSuccess: () => {
                close()
                announce(`กู้คืน${item.name}แล้ว`)
              },
            })
          }
        >
          <dl>
            <DetailRow label="ชมรม">{item.club}</DetailRow>
            <DetailRow label="จำนวน">{item.total} ชิ้น</DetailRow>
            <DetailRow label="จัดเก็บเพราะ">{item.reason}</DetailRow>
          </dl>
        </ConfirmDialog>
      )}
    </>
  )
}
