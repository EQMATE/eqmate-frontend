import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useOverview } from '../../features/super-admin/api'
import { PageError, PageLoading } from '../../features/super-admin/components/PageState'
import { textLinkClass } from '../../features/super-admin/components/styles'
import { HOME, searchPath } from '../../features/super-admin/navigation'
import { formatDay } from '../../features/super-admin/rules'
import { cn } from '../../utils/cn'

const cardClass = 'sa-glass min-w-0 rounded-[14px] border border-sa-line'
const BAR_HEIGHT = 170

function CardHeading({ children, to, link }: { children: ReactNode; to?: string; link?: string }) {
  return (
    <div className="mb-3.5 flex items-center gap-3">
      <h2 className="flex-1 text-[16px] leading-6 font-semibold">{children}</h2>
      {to && (
        <Link to={to} className={textLinkClass}>
          {link}
          <ChevronRight aria-hidden="true" size={15} />
        </Link>
      )}
    </div>
  )
}

export default function OverviewPage() {
  const { data, isError, refetch } = useOverview()
  if (isError) return <PageError onRetry={() => void refetch()} />
  if (!data) return <PageLoading />

  const { pending, totals, clubs, overdue, latest } = data
  const waiting = [
    { label: 'เคสร้ายแรง', count: pending.cases, to: `${HOME}/cases` },
    { label: 'คำขอเปิดชมรม', count: pending.clubRequests, to: `${HOME}/club-requests` },
    { label: 'โอนประธาน', count: pending.transfers, to: `${HOME}/transfers` },
  ]
  const segments = [
    {
      label: 'พร้อมใช้',
      count: totals.ready,
      color: 'bg-sa-ready',
      to: `${HOME}/equipment?filter=ready`,
    },
    {
      label: 'ถูกยืม',
      count: totals.borrowed,
      color: 'bg-sa-borrowed',
      to: `${HOME}/equipment?filter=borrowed`,
    },
    {
      label: 'ชำรุด',
      count: totals.broken,
      color: 'bg-sa-broken',
      to: `${HOME}/equipment?filter=broken`,
    },
    { label: 'จัดเก็บ', count: totals.archived, color: 'bg-sa-archived', to: `${HOME}/archive` },
  ]
  const tallest = clubs[0]?.total ?? 1
  const barHeight = (count: number) =>
    count ? Math.max(3, Math.round((count / tallest) * BAR_HEIGHT)) : 0

  return (
    <div className="grid grid-cols-12 gap-4">
      <section className="col-span-4 flex flex-col rounded-[14px] bg-sa-primary px-[22px] pt-5 pb-3.5 text-white">
        <h2 className="text-[16px] leading-6 font-semibold">รอพิจารณา</h2>
        <p className="text-[72px] leading-20 font-medium tracking-[-0.03em]">{pending.total}</p>
        <ul className="mt-auto">
          {waiting.map((item) => (
            <li key={item.label}>
              <Link
                to={item.to}
                className="flex min-h-11 items-center gap-2.5 border-t border-white/28 px-2 text-[15px] font-medium outline-white! hover:bg-white/14"
              >
                <span className="flex-1">{item.label}</span>
                <span className="font-bold">{item.count}</span>
                <ChevronRight aria-hidden="true" size={16} />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className={cn(cardClass, 'col-span-8 px-[22px] py-5')}>
        <CardHeading to={`${HOME}/equipment`} link="ดูทั้งหมด">
          อุปกรณ์ทั้งระบบ
        </CardHeading>
        <p className="flex items-baseline gap-2">
          <span className="text-[56px] leading-16 font-medium tracking-[-0.03em]">
            {totals.total}
          </span>
          <span className="text-[15px] text-sa-muted">ชิ้น</span>
        </p>
        {/* The bar repeats the four links below, so only those are read out and focusable. */}
        <div aria-hidden="true" className="mt-3.5 flex gap-[3px]">
          {segments
            .filter((segment) => segment.count > 0)
            .map((segment) => (
              <Link
                key={segment.label}
                to={segment.to}
                tabIndex={-1}
                title={`${segment.label} ${segment.count} ชิ้น`}
                style={{ flex: `${segment.count} 0 6px` }}
                className={cn('h-7 rounded-[4px] hover:brightness-88', segment.color)}
              />
            ))}
        </div>
        <ul className="mt-3 grid grid-cols-4 gap-2">
          {segments.map((segment) => (
            <li key={segment.label}>
              <Link
                to={segment.to}
                className="-ml-2.5 block rounded-[10px] px-2.5 py-2 hover:bg-sa-hover"
              >
                <span className="block text-[26px] leading-8 font-semibold">{segment.count}</span>
                <span className="flex items-center gap-1.5 text-[13px] text-sa-muted">
                  <span
                    aria-hidden="true"
                    className={cn('size-2.5 rounded-[3px]', segment.color)}
                  />
                  {segment.label}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className={cn(cardClass, 'col-span-12 px-[22px] pt-5 pb-3.5 xl:col-span-8')}>
        <div className="mb-3.5 flex items-center gap-3">
          <h2 className="flex-1 text-[16px] leading-6 font-semibold">อุปกรณ์แต่ละชมรม</h2>
          <ul className="flex gap-3 text-[13px] text-sa-muted">
            {segments.slice(0, 3).map((segment) => (
              <li key={segment.label} className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className={cn('size-2.5 rounded-[3px]', segment.color)} />
                {segment.label}
              </li>
            ))}
          </ul>
        </div>
        <ul className="grid auto-cols-fr grid-flow-col gap-1.5">
          {clubs.map((club) => {
            const label = `${club.name} ทั้งหมด ${club.total} พร้อมใช้ ${club.ready} ถูกยืม ${club.borrowed} ชำรุด ${club.broken}`
            return (
              <li key={club.name} className="min-w-0">
                <Link
                  to={`${HOME}/equipment?club=${encodeURIComponent(club.name)}`}
                  aria-label={label}
                  title={label}
                  className="flex h-[254px] flex-col items-center justify-end gap-1.5 rounded-[10px] py-1.5 hover:bg-sa-hover"
                >
                  <span className="text-[14px] font-semibold">{club.total}</span>
                  <span
                    aria-hidden="true"
                    className="flex w-[64%] shrink-0 flex-col gap-0.5 overflow-hidden rounded-t-[5px]"
                  >
                    {(
                      [
                        [club.broken, 'bg-sa-broken'],
                        [club.borrowed, 'bg-sa-borrowed'],
                        [club.ready, 'bg-sa-ready'],
                      ] as const
                    )
                      .filter(([count]) => count > 0)
                      .map(([count, color]) => (
                        <span key={color} style={{ height: barHeight(count) }} className={color} />
                      ))}
                  </span>
                  <span className="h-8 text-center text-[11px] leading-4 text-sa-muted min-[1400px]:text-[12px]">
                    {club.name.replace('ชมรม', '').replace('นักศึกษา', '')}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
        {clubs.length === 0 && <p className="py-6 text-[14px] text-sa-muted">ยังไม่มีอุปกรณ์ในระบบ</p>}
      </section>

      <section className={cn(cardClass, 'col-span-12 px-3.5 pt-5 pb-2.5 xl:col-span-4')}>
        <CardHeading to={`${HOME}/loans?filter=late`} link="ดูทั้งหมด">
          <span className="pl-2">
            เกินกำหนดคืน <span className="text-sa-red">{overdue.length}</span>
          </span>
        </CardHeading>
        {overdue.length === 0 ? (
          <p className="px-2 py-6 text-[14px] text-sa-muted">ไม่มีของเกินกำหนด</p>
        ) : (
          <ul>
            {overdue.map((loan) => (
              <li key={loan.id}>
                <Link
                  to={`${HOME}/loans?filter=late&open=${loan.id}`}
                  className="flex items-center gap-2.5 rounded-[10px] px-2 py-2.5 hover:bg-sa-hover"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] leading-[22px] font-semibold">
                      {loan.equipment} ×{loan.quantity}
                    </span>
                    <span className="block text-[13px] text-sa-muted">
                      {loan.borrower} · {loan.club}
                    </span>
                  </span>
                  <span className="text-[13px] font-semibold whitespace-nowrap text-sa-red">
                    {loan.label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={cn(cardClass, 'col-span-12 pt-5 pb-1.5')}>
        <div className="px-3.5">
          <CardHeading to={`${HOME}/equipment`} link="ดูอุปกรณ์ทั้งหมด">
            10 รายการที่เพิ่มล่าสุด
          </CardHeading>
        </div>
        {latest.length === 0 ? (
          <p className="px-3.5 py-6 text-[14px] text-sa-muted">ยังไม่มีอุปกรณ์ในระบบ</p>
        ) : (
          <table aria-label="อุปกรณ์ที่เพิ่มล่าสุด" className="w-full text-[14px]">
            <thead className="border-b border-sa-line bg-sa-table-head text-[13px] text-sa-muted">
              <tr className="h-11 *:px-3.5 *:font-medium *:whitespace-nowrap">
                <th scope="col" className="w-[36%] text-left">
                  อุปกรณ์
                </th>
                <th scope="col" className="w-[28%] text-left">
                  ชมรม
                </th>
                <th scope="col" className="w-[12%] text-right">
                  ทั้งหมด
                </th>
                <th scope="col" className="w-[12%] text-right">
                  พร้อมใช้
                </th>
                <th scope="col" className="w-[12%] text-right">
                  เพิ่มเมื่อ
                </th>
              </tr>
            </thead>
            <tbody>
              {latest.map((item) => (
                <tr
                  key={item.id}
                  className="group relative h-14 border-b border-sa-row *:px-3.5 last:border-b-0 hover:bg-sa-hover"
                >
                  <th scope="row" className="text-left font-semibold">
                    {/* The link covers the whole row. */}
                    <Link
                      to={searchPath('equipment', item.id)}
                      className="block leading-5 after:absolute after:inset-0"
                    >
                      {item.name}
                      <span className="block text-[12px] leading-4 text-sa-muted">{item.id}</span>
                    </Link>
                  </th>
                  <td>{item.club}</td>
                  <td className="text-right">{item.total}</td>
                  <td className="text-right">{item.ready}</td>
                  <td>
                    <span className="flex items-center justify-end gap-2 whitespace-nowrap">
                      {formatDay(item.addedAt)}
                      <ChevronRight
                        aria-hidden="true"
                        size={16}
                        className="text-sa-chevron group-hover:text-sa-primary"
                      />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}
