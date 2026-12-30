import { useMemberBack } from '../../utils/useMemberBack'
import { Bell, ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { photographyClub } from '../equipment/catalog'
import { currentClub } from '../auth/session'
import {
  operationReadIds,
  saveOperationReadIds,
  type InboxRole,
  type OperationNotice,
} from './operations'

const tags: OperationNotice['tag'][] = ['คำขอ', 'ยืม–คืน', 'ตรวจสอบ', 'ชมรม']
const tagStyles: Record<OperationNotice['tag'], string> = {
  คำขอ: 'bg-emerald-100 text-emerald-800',
  'ยืม–คืน': 'bg-indigo-100 text-indigo-800',
  ตรวจสอบ: 'bg-amber-100 text-amber-900',
  ชมรม: 'bg-violet-100 text-violet-800',
}

const bangkokTime = new Intl.DateTimeFormat('th-TH', {
  timeZone: 'Asia/Bangkok',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})
const shortDate = new Intl.DateTimeFormat('th-TH', {
  timeZone: 'Asia/Bangkok',
  day: 'numeric',
  month: 'short',
})

function noticeDate(date: string) {
  if (date.length === 10) return shortDate.format(new Date(date))
  return bangkokTime.format(new Date(date.length === 16 ? `${date}+07:00` : date))
}

function FilePreview({ file, label }: { file: File; label: string }) {
  return (
    <img
      ref={(element) => {
        if (!element) return
        const url = URL.createObjectURL(file)
        element.src = url
        return () => URL.revokeObjectURL(url)
      }}
      alt={label}
      className="max-h-40 rounded-lg object-contain"
    />
  )
}

export default function OperationsInbox({
  role,
  notices,
}: {
  role: InboxRole
  notices: OperationNotice[]
}) {
  const [tag, setTag] = useState<OperationNotice['tag'] | 'ทั้งหมด'>('ทั้งหมด')
  const back = useMemberBack(
    role === 'staff' && currentClub() !== photographyClub ? '/staff' : `/${role}/dashboard`,
    'ย้อนกลับ',
  )
  const [readIds, setReadIds] = useState(() => operationReadIds(role))
  const [expanded, setExpanded] = useState<string>()
  const unread = notices.filter(({ id }) => !readIds.has(id))
  const visible = notices.filter((notice) => tag === 'ทั้งหมด' || notice.tag === tag)

  function markRead(ids: string[]) {
    const next = new Set([...readIds, ...ids])
    saveOperationReadIds(role, next)
    setReadIds(next)
  }

  return (
    <section className="space-y-4 text-slate-900">
      <header className="relative flex min-h-12 items-center justify-center">
        <Link
          {...back}
          className="absolute left-0 grid size-11 place-items-center rounded-full bg-white/75"
        >
          <ChevronLeft aria-hidden="true" size={20} />
        </Link>
        <h1 className="text-2xl font-bold">แจ้งเตือน</h1>
      </header>
      <div role="group" aria-label="ประเภทการแจ้งเตือน" className="flex gap-1.5 overflow-x-auto pb-1">
        {(
          ['ทั้งหมด', ...tags.filter((item) => notices.some(({ tag }) => item === tag))] as const
        ).map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={tag === item}
            onClick={() => setTag(item)}
            className={`min-h-10 shrink-0 rounded-full px-3 text-sm font-semibold ${tag === item ? 'bg-indigo-600 text-white' : 'bg-white/75'}`}
          >
            {item}{' '}
            <span className="ml-1 text-xs tabular-nums">
              {unread.filter((notice) => item === 'ทั้งหมด' || notice.tag === item).length}
            </span>
          </button>
        ))}
      </div>
      <div className="flex min-h-10 items-center justify-between gap-2 text-sm">
        <p className="text-slate-600" role="status">
          ยังไม่อ่าน {unread.length} รายการ
        </p>
        <button
          type="button"
          className="min-h-10 px-1 font-semibold disabled:text-slate-500"
          onClick={() => markRead(unread.map(({ id }) => id))}
          disabled={!unread.length}
        >
          อ่านทั้งหมด
        </button>
      </div>
      {visible.length === 0 && (
        <p className="rounded-2xl bg-white/80 p-5 text-center text-sm">ไม่มีการแจ้งเตือน</p>
      )}
      <ul className="space-y-2">
        {visible.map((notice) => {
          const isUnread = !readIds.has(notice.id)
          const isExpanded = expanded === notice.id
          const row = (
            <>
              <span
                className={`grid size-11 shrink-0 place-items-center rounded-2xl ${tagStyles[notice.tag]}`}
              >
                <Bell aria-hidden="true" size={18} />
              </span>
              <span className="min-w-0 flex-1 space-y-1">
                <span className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-600">
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-800">
                    {notice.tag}
                  </span>
                  {currentClub()}
                  {notice.date && <time dateTime={notice.date}>{noticeDate(notice.date)}</time>}
                  {isUnread && (
                    <span className="size-2 rounded-full bg-indigo-600" aria-label="ยังไม่อ่าน" />
                  )}
                </span>
                <span className="block font-bold">{notice.title}</span>
                <span className="block text-sm text-slate-600">{notice.description}</span>
              </span>
              <ChevronRight
                aria-hidden="true"
                size={16}
                className={`mt-3 shrink-0 text-slate-500 ${isExpanded ? 'rotate-90' : ''}`}
              />
            </>
          )
          const className =
            'flex w-full items-start gap-3 rounded-[22px] p-3 text-left focus-visible:outline-2 focus-visible:outline-indigo-600'
          return (
            <li
              key={notice.id}
              className={`rounded-[22px] ${isUnread ? 'bg-[#f3f2ff]' : 'bg-white'}`}
            >
              {notice.to ? (
                <Link to={notice.to} onClick={() => markRead([notice.id])} className={className}>
                  {row}
                </Link>
              ) : (
                <button
                  type="button"
                  className={className}
                  aria-expanded={isExpanded}
                  onClick={() => {
                    markRead([notice.id])
                    setExpanded(isExpanded ? undefined : notice.id)
                  }}
                >
                  {row}
                </button>
              )}
              {isExpanded && (
                <div className="space-y-2 px-4 pb-4 text-sm text-slate-600">
                  {notice.detail && <p className="whitespace-pre-line">{notice.detail}</p>}
                  {((notice.photos?.length ?? 0) > 0 || (notice.files?.length ?? 0) > 0) && (
                    <div className="grid grid-cols-2 gap-2">
                      {notice.photos?.filter(Boolean).map((photo, index) => (
                        <img
                          key={index}
                          src={photo}
                          alt={`หลักฐานรูปที่ ${index + 1}`}
                          className="max-h-40 rounded-lg object-contain"
                        />
                      ))}
                      {notice.files?.map((file, index) => (
                        <FilePreview key={index} file={file} label={`หลักฐานรูปที่ ${index + 1}`} />
                      ))}
                    </div>
                  )}
                  {!notice.detail && !notice.photos?.length && !notice.files?.length && (
                    <p>ไม่มีรายละเอียดเพิ่มเติม</p>
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
