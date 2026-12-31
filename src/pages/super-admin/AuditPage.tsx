import { useAudit, type AuditView } from '../../features/super-admin/api'
import DataTable, { type Column } from '../../features/super-admin/components/DataTable'
import { PageError, PageLoading } from '../../features/super-admin/components/PageState'
import { StatusTag } from '../../features/super-admin/components/ReviewParts'
import { formatDayTime } from '../../features/super-admin/rules'
import type { AuditEntry } from '../../features/super-admin/types'

const columns: Column<AuditView>[] = [
  {
    key: 'at',
    header: 'เวลา',
    width: 16,
    render: (entry) => <span className="whitespace-nowrap">{formatDayTime(entry.at)}</span>,
  },
  { key: 'who', header: 'ใคร', width: 18, render: (entry) => entry.who },
  { key: 'action', header: 'ทำอะไร', width: 22, render: (entry) => entry.action },
  { key: 'target', header: 'กับ', width: 30, render: (entry) => entry.target },
  {
    key: 'type',
    header: 'ประเภท',
    width: 14,
    render: (entry) => (
      <StatusTag tone="gray">
        <span className="whitespace-nowrap">{entry.type}</span>
      </StatusTag>
    ),
  },
]

const TYPES: AuditEntry['type'][] = ['ชมรม', 'โอนประธาน', 'เคส', 'ยืม–คืน', 'อุปกรณ์', 'สิทธิ์', 'กติกา']

export default function AuditPage() {
  const { data, isError, refetch } = useAudit()

  if (isError) return <PageError onRetry={() => void refetch()} />
  if (!data) return <PageLoading />
  return (
    <DataTable
      label="ประวัติการทำงาน"
      rows={data}
      columns={columns}
      searchLabel="ค้นหาชื่อหรือรายการ"
      searchText={(entry) => `${entry.who} ${entry.action} ${entry.target}`}
      filters={TYPES.map((type) => ({
        value: type,
        label: type,
        test: (entry: AuditView) => entry.type === type,
      }))}
      openable={false}
    />
  )
}
