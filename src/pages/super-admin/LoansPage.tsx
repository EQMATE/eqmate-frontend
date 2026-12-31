import { useState } from 'react'
import {
  useClubNames,
  useCorrectLoan,
  useLoans,
  useRules,
  type LoanView,
} from '../../features/super-admin/api'
import DataTable, { type Column } from '../../features/super-admin/components/DataTable'
import DetailDrawer, {
  DrawerAction,
  LinkRow,
  MissingDrawer,
} from '../../features/super-admin/components/DetailDrawer'
import { PhoneDialog } from '../../features/super-admin/components/InfoDialogs'
import LoanEditDialog from '../../features/super-admin/components/LoanEditDialog'
import { PageError, PageLoading } from '../../features/super-admin/components/PageState'
import { DetailRow, StatusTag } from '../../features/super-admin/components/ReviewParts'
import { useAnnounce } from '../../features/super-admin/components/useAnnounce'
import { useOpenItem } from '../../features/super-admin/components/useOpenItem'
import { searchPath } from '../../features/super-admin/navigation'
import {
  formatDay,
  formatDayTime,
  LOAN_STATUS_LABELS,
  toDateInputs,
} from '../../features/super-admin/rules'

const NOT_GIVEN = 'ไม่ได้ระบุ'
const TONES = { returned: 'green', cancelled: 'gray', out: 'violet' } as const

function LoanTag({ loan }: { loan: LoanView }) {
  return (
    <StatusTag tone={loan.overdue ? 'red' : TONES[loan.status]}>
      <span className="whitespace-nowrap">{loan.label}</span>
    </StatusTag>
  )
}

const columns: Column<LoanView>[] = [
  {
    key: 'id',
    header: 'เลขรายการ',
    width: 14,
    sortBy: (loan) => loan.id,
    render: (loan) => <span className="whitespace-nowrap">{loan.id}</span>,
  },
  {
    key: 'equipment',
    header: 'อุปกรณ์',
    width: 24,
    render: (loan) => `${loan.equipmentName} ×${loan.quantity}`,
  },
  {
    key: 'borrower',
    header: 'ผู้ยืม',
    width: 18,
    sortBy: (loan) => loan.borrower?.name ?? null,
    render: (loan) => loan.borrower?.name ?? NOT_GIVEN,
  },
  {
    key: 'club',
    header: 'ชมรม',
    width: 18,
    sortBy: (loan) => loan.club,
    render: (loan) => loan.club,
  },
  {
    key: 'due',
    header: 'กำหนดคืน',
    width: 14,
    sortBy: (loan) => loan.dueAt,
    render: (loan) => <span className="whitespace-nowrap">{formatDayTime(loan.dueAt)}</span>,
  },
  {
    key: 'status',
    header: 'สถานะ',
    width: 12,
    render: (loan) => <LoanTag loan={loan} />,
  },
]

export default function LoansPage() {
  const { data, isError, refetch } = useLoans()
  const { data: ruleBook } = useRules()
  const clubs = useClubNames()
  const { openId, item: loan, close } = useOpenItem(data)
  const correct = useCorrectLoan()
  const announce = useAnnounce()
  const [dialog, setDialog] = useState<'edit' | 'phone' | null>(null)

  if (isError) return <PageError onRetry={() => void refetch()} />
  if (!data || !ruleBook) return <PageLoading />

  const closeDialog = () => {
    setDialog(null)
    correct.reset()
  }

  return (
    <>
      <DataTable
        label="รายการยืม–คืน"
        rows={data}
        columns={columns}
        searchLabel="ค้นหาเลขรายการ ผู้ยืม หรืออุปกรณ์"
        searchText={(row) => `${row.id} ${row.borrower?.name ?? ''} ${row.equipmentName}`}
        filters={[
          {
            value: 'out',
            label: LOAN_STATUS_LABELS.out,
            test: (row) => row.status === 'out' && !row.overdue,
          },
          { value: 'late', label: 'เกินกำหนด', test: (row) => row.overdue },
          {
            value: 'returned',
            label: LOAN_STATUS_LABELS.returned,
            test: (row) => row.status === 'returned',
          },
        ]}
        showCounts
        clubs={clubs}
      />
      {openId && !loan && <MissingDrawer onClose={close} />}
      {loan && (
        <DetailDrawer
          title={`${loan.equipmentName} ×${loan.quantity}`}
          subtitle={loan.id}
          tag={<LoanTag loan={loan} />}
          stats={[
            {
              label: `รับ ${toDateInputs(loan.pickedUpAt).time}`,
              value: formatDay(loan.pickedUpAt),
            },
            { label: `กำหนดคืน ${toDateInputs(loan.dueAt).time}`, value: formatDay(loan.dueAt) },
            loan.returnedAt === null
              ? { label: 'ยังไม่คืน', value: '—' }
              : {
                  label: `คืนจริง ${toDateInputs(loan.returnedAt).time}`,
                  value: formatDay(loan.returnedAt),
                },
          ]}
          rows={
            <>
              {loan.borrower ? (
                <LinkRow label="ผู้ยืม" to={searchPath('users', loan.borrower.id)}>
                  {loan.borrower.name}
                </LinkRow>
              ) : (
                <DetailRow label="ผู้ยืม">{NOT_GIVEN}</DetailRow>
              )}
              {loan.clubId ? (
                <LinkRow label="ชมรม" to={searchPath('clubs', loan.clubId)}>
                  {loan.club}
                </LinkRow>
              ) : (
                <DetailRow label="ชมรม">{loan.club}</DetailRow>
              )}
              <LinkRow label="อุปกรณ์" to={searchPath('equipment', loan.equipmentId)}>
                {loan.equipmentId}
              </LinkRow>
              {loan.correction && <DetailRow label="แก้โดยพี่บี">{loan.correction}</DetailRow>}
            </>
          }
          actions={
            <>
              {loan.borrower && (
                <DrawerAction onClick={() => setDialog('phone')}>โทรหาผู้ยืม</DrawerAction>
              )}
              <DrawerAction tone="primary" onClick={() => setDialog('edit')}>
                แก้สถานะ
              </DrawerAction>
            </>
          }
          covered={dialog !== null}
          onClose={close}
        />
      )}
      {dialog === 'phone' && loan?.borrower && (
        <PhoneDialog person={loan.borrower} onClose={closeDialog} />
      )}
      {dialog === 'edit' && loan && (
        <LoanEditDialog
          loan={loan}
          ruleBook={ruleBook}
          pending={correct.isPending}
          error={correct.error?.message}
          onClose={closeDialog}
          onSave={(correction) =>
            correct.mutate(correction, {
              onSuccess: () => {
                closeDialog()
                announce(`แก้ ${loan.id} เป็น "${LOAN_STATUS_LABELS[correction.status]}" แล้ว`)
              },
            })
          }
        />
      )}
    </>
  )
}
