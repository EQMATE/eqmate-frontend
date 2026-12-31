import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import {
  useGrantSuperAdmin,
  useLiftSuspension,
  useRevokeSuperAdmin,
  useUsers,
  type UserView,
} from '../../features/super-admin/api'
import ConfirmDialog from '../../features/super-admin/components/ConfirmDialog'
import DataTable, { NameCell, type Column } from '../../features/super-admin/components/DataTable'
import DetailDrawer, {
  DrawerAction,
  LinkRow,
  MissingDrawer,
} from '../../features/super-admin/components/DetailDrawer'
import { PhoneDialog } from '../../features/super-admin/components/InfoDialogs'
import { PageError, PageLoading } from '../../features/super-admin/components/PageState'
import ReasonDialog from '../../features/super-admin/components/ReasonDialog'
import { DetailRow, StatusTag } from '../../features/super-admin/components/ReviewParts'
import { textLinkClass } from '../../features/super-admin/components/styles'
import { useAnnounce } from '../../features/super-admin/components/useAnnounce'
import { useOpenItem } from '../../features/super-admin/components/useOpenItem'
import { searchPath } from '../../features/super-admin/navigation'
import { formatDate, formatDay, initials } from '../../features/super-admin/rules'
import type { ClubRole } from '../../features/super-admin/types'

const NO_CLUB_ROLE = 'ผู้ใช้ CMU'
const ROLES: ClubRole[] = ['Super Admin', 'Group Admin', 'Staff', 'Member']

function SuspensionTag({ user }: { user: UserView }) {
  return (
    <StatusTag tone={user.suspended ? 'red' : 'green'}>
      <span className="whitespace-nowrap">
        {user.suspended && user.suspendedUntil ? `ระงับถึง ${formatDay(user.suspendedUntil)}` : 'ปกติ'}
      </span>
    </StatusTag>
  )
}

const columns: Column<UserView>[] = [
  {
    key: 'name',
    header: 'ชื่อ',
    width: 28,
    sortBy: (user) => user.name,
    render: (user) => (
      <span className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="flex size-[34px] shrink-0 items-center justify-center rounded-[10px] bg-sa-violet-bg text-[12px] text-sa-violet"
        >
          {initials(user.name)}
        </span>
        <NameCell name={user.name} code={user.studentId} />
      </span>
    ),
  },
  {
    key: 'role',
    header: 'บทบาทสูงสุด',
    width: 18,
    render: (user) => (
      <StatusTag
        tone={
          user.topRole === 'Super Admin'
            ? 'violet'
            : user.topRole === 'Group Admin'
              ? 'amber'
              : 'gray'
        }
      >
        {user.topRole ?? NO_CLUB_ROLE}
      </StatusTag>
    ),
  },
  {
    key: 'club',
    header: 'ชมรม',
    width: 24,
    render: (user) => [...new Set(user.roles.map((entry) => entry.club))].join(', ') || '—',
  },
  {
    key: 'score',
    header: 'คะแนน',
    width: 12,
    align: 'right',
    sortBy: (user) => user.score,
    render: (user) => user.score?.toFixed(1) ?? '—',
  },
  {
    key: 'status',
    header: 'สิทธิ์ยืม',
    width: 18,
    render: (user) => <SuspensionTag user={user} />,
  },
]

export default function UsersPage() {
  const { data, isError, refetch } = useUsers()
  const { openId, item: user, close } = useOpenItem(data)
  const grant = useGrantSuperAdmin()
  const revoke = useRevokeSuperAdmin()
  const lift = useLiftSuspension()
  const announce = useAnnounce()
  const [dialog, setDialog] = useState<'role' | 'lift' | 'phone' | null>(null)

  if (isError) return <PageError onRetry={() => void refetch()} />
  if (!data) return <PageLoading />

  const closeDialog = () => {
    setDialog(null)
    grant.reset()
    revoke.reset()
    lift.reset()
  }
  const done = (message: string) => {
    closeDialog()
    announce(message)
  }
  const isSuperAdmin = user?.topRole === 'Super Admin'
  const roleChange = isSuperAdmin ? revoke : grant
  const roleVerb = isSuperAdmin ? 'ถอนสิทธิ์' : 'ให้สิทธิ์'

  return (
    <>
      <DataTable
        label="ผู้ใช้"
        rows={data}
        columns={columns}
        searchLabel="ค้นหาชื่อหรือรหัสนักศึกษา"
        searchText={(row) => `${row.name} ${row.studentId}`}
        filters={[
          ...ROLES.map((role) => ({
            value: role.toLowerCase().replace(' ', '-'),
            label: role,
            test: (row: UserView) => row.roles.some((entry) => entry.role === role),
          })),
          { value: 'suspended', label: 'ถูกระงับ', test: (row) => row.suspended },
        ]}
      />
      {openId && !user && <MissingDrawer onClose={close} />}
      {user && (
        <DetailDrawer
          title={user.name}
          subtitle={user.studentId}
          tag={<SuspensionTag user={user} />}
          stats={[
            { label: 'คะแนน', value: user.score?.toFixed(1) ?? '—' },
            { label: 'ยืมทั้งหมด', value: user.loans.length },
            { label: 'เกินกำหนด', value: user.loans.filter((loan) => loan.overdue).length },
          ]}
          rows={
            <>
              {user.roles.length === 0 && <DetailRow label={NO_CLUB_ROLE}>ยังไม่มีชมรม</DetailRow>}
              {user.roles.map((entry) =>
                entry.clubId ? (
                  <LinkRow
                    key={`${entry.role} ${entry.club}`}
                    label={entry.role}
                    to={searchPath('clubs', entry.clubId)}
                  >
                    {entry.club}
                  </LinkRow>
                ) : (
                  <DetailRow key={`${entry.role} ${entry.club}`} label={entry.role}>
                    {entry.club}
                  </DetailRow>
                ),
              )}
              <DetailRow label="เบอร์โทร">
                {user.isMe ? (
                  'บัญชีของคุณ'
                ) : (
                  <button
                    type="button"
                    onClick={() => setDialog('phone')}
                    className={textLinkClass}
                  >
                    {user.phone}
                    <ChevronRight aria-hidden="true" size={15} />
                  </button>
                )}
              </DetailRow>
            </>
          }
          loans={{ title: 'การยืม', items: user.loans }}
          actions={
            !user.isMe && (
              <>
                {user.suspendedCase && (
                  <DrawerAction tone="primary" onClick={() => setDialog('lift')}>
                    ปลดระงับ
                  </DrawerAction>
                )}
                <DrawerAction
                  tone={isSuperAdmin ? 'danger' : 'plain'}
                  onClick={() => setDialog('role')}
                >
                  {`${roleVerb} Super Admin`}
                </DrawerAction>
              </>
            )
          }
          covered={dialog !== null}
          onClose={close}
        />
      )}
      {dialog === 'phone' && user && <PhoneDialog person={user} onClose={closeDialog} />}
      {dialog === 'role' && user && (
        <ConfirmDialog
          open
          title={`${roleVerb} Super Admin?`}
          confirmLabel={roleVerb}
          danger={isSuperAdmin}
          pending={roleChange.isPending}
          error={roleChange.error?.message}
          onClose={closeDialog}
          onConfirm={() =>
            roleChange.mutate(user.id, {
              onSuccess: () => done(`${roleVerb} ${user.name} แล้ว`),
            })
          }
        >
          <dl>
            <DetailRow label="บัญชี">
              {user.name} · {user.studentId}
            </DetailRow>
            <DetailRow label="ผลที่ตามมา">
              {isSuperAdmin ? 'เข้าหน้านี้ไม่ได้อีก' : 'จัดการได้ทั้งระบบ'}
            </DetailRow>
          </dl>
        </ConfirmDialog>
      )}
      {dialog === 'lift' && user?.suspendedCase && (
        <ReasonDialog
          title={`ปลดระงับ ${user.name}?`}
          confirmLabel="ปลดระงับ"
          reasons={['อุทธรณ์สำเร็จ', 'ชดใช้แล้ว']}
          lines={[
            ['เคส', user.suspendedCase.id],
            ['ระงับถึง', formatDate(user.suspendedCase.suspendedUntil ?? 0)],
          ]}
          pending={lift.isPending}
          error={lift.error?.message}
          onClose={closeDialog}
          onConfirm={(reason) =>
            user.suspendedCase &&
            lift.mutate(
              { id: user.suspendedCase.id, reason },
              { onSuccess: () => done(`ปลดระงับ ${user.name} แล้ว`) },
            )
          }
        />
      )}
    </>
  )
}
