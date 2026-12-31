import { useClubNames, useEquipmentList, type EquipmentView } from '../../features/super-admin/api'
import DataTable, { NameCell, type Column } from '../../features/super-admin/components/DataTable'
import DetailDrawer, {
  DrawerAction,
  LinkRow,
  MissingDrawer,
} from '../../features/super-admin/components/DetailDrawer'
import { PageError, PageLoading } from '../../features/super-admin/components/PageState'
import { DetailRow, StatusTag } from '../../features/super-admin/components/ReviewParts'
import { useOpenItem } from '../../features/super-admin/components/useOpenItem'
import { HOME, searchPath } from '../../features/super-admin/navigation'
import { formatDate, formatDay } from '../../features/super-admin/rules'

const count = (key: 'total' | 'ready' | 'borrowed' | 'broken', header: string, width: number) => ({
  key,
  header,
  width,
  align: 'right' as const,
  sortBy: (item: EquipmentView) => item[key],
  render: (item: EquipmentView) => item[key],
})

const columns: Column<EquipmentView>[] = [
  {
    key: 'name',
    header: 'อุปกรณ์',
    width: 30,
    sortBy: (item) => item.name,
    render: (item) => <NameCell name={item.name} code={item.id} />,
  },
  {
    key: 'club',
    header: 'ชมรม',
    width: 20,
    sortBy: (item) => item.club,
    render: (item) => item.club,
  },
  count('total', 'ทั้งหมด', 10),
  count('ready', 'พร้อมใช้', 10),
  count('borrowed', 'ถูกยืม', 10),
  count('broken', 'ชำรุด', 8),
  {
    key: 'added',
    header: 'เพิ่มเมื่อ',
    width: 12,
    align: 'right',
    sortBy: (item) => item.addedAt,
    render: (item) => <span className="whitespace-nowrap">{formatDay(item.addedAt)}</span>,
  },
]

export default function EquipmentPage() {
  const { data, isError, refetch } = useEquipmentList()
  const clubs = useClubNames()
  const { openId, item, close } = useOpenItem(data)

  if (isError) return <PageError onRetry={() => void refetch()} />
  if (!data) return <PageLoading />

  return (
    <>
      <DataTable
        label="อุปกรณ์"
        rows={data}
        columns={columns}
        searchLabel="ค้นหาชื่อหรือรหัส"
        searchText={(row) => `${row.name} ${row.id}`}
        filters={[
          { value: 'ready', label: 'พร้อมใช้', test: (row) => row.ready > 0 },
          { value: 'borrowed', label: 'ถูกยืม', test: (row) => row.borrowed > 0 },
          { value: 'broken', label: 'ชำรุด', test: (row) => row.broken > 0 },
        ]}
        clubs={clubs}
        defaultSort={{ key: 'added', descending: true }}
      />
      {openId && !item && <MissingDrawer onClose={close} />}
      {item && (
        <DetailDrawer
          title={item.name}
          subtitle={`${item.id} · ${item.category}`}
          tag={
            <StatusTag tone={item.ready ? 'green' : 'amber'}>
              {item.ready ? `พร้อมใช้ ${item.ready}` : 'ไม่ว่าง'}
            </StatusTag>
          }
          stats={[
            { label: 'ทั้งหมด', value: item.total },
            { label: 'ถูกยืม', value: item.borrowed },
            { label: 'ชำรุด', value: item.broken },
          ]}
          rows={
            <>
              {item.clubId ? (
                <LinkRow label="เจ้าของ" to={searchPath('clubs', item.clubId)}>
                  {item.club}
                </LinkRow>
              ) : (
                <DetailRow label="เจ้าของ">{item.club}</DetailRow>
              )}
              <DetailRow label="เพิ่มเมื่อ">{formatDate(item.addedAt)}</DetailRow>
            </>
          }
          loans={{ title: 'ใครยืมอยู่', items: item.openLoans }}
          actions={
            <DrawerAction to={`${HOME}/loans?club=${encodeURIComponent(item.club)}`}>
              ดูยืม–คืนของชมรมนี้
            </DrawerAction>
          }
          covered={false}
          onClose={close}
        />
      )}
    </>
  )
}
