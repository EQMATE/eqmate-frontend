import '@fontsource/ibm-plex-sans-thai/thai-300.css'
import '@fontsource/ibm-plex-sans-thai/latin-300.css'
import {
  Bell,
  Box,
  CalendarDays,
  Check,
  ChevronLeft,
  Clock,
  FileCheck,
  Gift,
  Moon,
  Plus,
  RotateCcw,
  RotateCw,
  Star,
  type LucideIcon,
} from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import NotificationTimeWheel from '../../components/member/NotificationTimeWheel'
import { cn } from '../../utils/cn'
import { useMemberBack } from '../../utils/useMemberBack'

type ReminderMode = 'offset' | 'clock'
type Reminder = { mode: ReminderMode; minutes: number; enabled: boolean }
type OptionalNotice = 'available' | 'newItems' | 'bonus' | 'weekly'
type Settings = {
  mobile: boolean
  reminders: Reminder[]
  optional: Record<OptionalNotice, boolean>
  quiet: { enabled: boolean; start: number; end: number }
}

const storageKey = 'eqmate-member-notification-settings-v1'
const defaults: Settings = {
  mobile: true,
  reminders: [
    { mode: 'offset', minutes: 1440, enabled: true },
    { mode: 'offset', minutes: 60, enabled: true },
    { mode: 'offset', minutes: 15, enabled: false },
    { mode: 'clock', minutes: 915, enabled: false },
  ],
  optional: { available: true, newItems: false, bonus: true, weekly: false },
  quiet: { enabled: true, start: 1320, end: 420 },
}

const alwaysRows = [
  { label: 'คำขอ', detail: 'อนุมัติ · ไม่อนุมัติ · ยกเลิก · ผลเข้าชมรม', Icon: FileCheck, tone: 'accent' },
  { label: 'รับของ', detail: 'ถึงเวลารับ · ใกล้ถูกยกเลิกอัตโนมัติ', Icon: Box, tone: 'green' },
  { label: 'คืนของ', detail: 'ใกล้ถึงเวลา · เกินกำหนด · ใกล้ถูกระงับ', Icon: RotateCcw, tone: 'amber' },
  { label: 'คะแนนและสิทธิ์', detail: 'ผลตรวจ · คะแนนขึ้นลง · ผลขอทบทวน', Icon: Star, tone: 'red' },
] as const
const optionalRows = [
  { id: 'available', label: 'ของที่รอ ว่างแล้ว', Icon: RotateCw },
  { id: 'newItems', label: 'ของใหม่ในชมรม', Icon: Plus },
  { id: 'bonus', label: 'ใกล้ได้โบนัส +0.2', detail: 'ครบ 30 วันไม่มีความผิด', Icon: Gift },
  { id: 'weekly', label: 'สรุปทุกสัปดาห์', detail: 'ของที่ยืมอยู่ · วันคืน', Icon: CalendarDays },
] as const
const tones = {
  accent: 'bg-[#eef2ff] text-accent',
  green: 'bg-[#e2f3e6] text-[#1c6b36]',
  amber: 'bg-[#fff0d4] text-[#8a5300]',
  red: 'bg-[#ffe3e1] text-[#a8231e]',
  neutral: 'bg-[#f2f4fa] text-[#4b5468]',
}

const modes = { offset: 'ก่อนถึงเวลาคืน', clock: 'เวลาในวันคืน' }
const panel = 'rounded-[24px] bg-white px-3.5 py-1'
const heading = 'mx-1.5 mt-3 text-[13px] leading-[21px] font-semibold text-[#7b8499]'

function readSettings(): Settings {
  try {
    const saved = localStorage.getItem(storageKey)
    return saved ? (JSON.parse(saved) ?? defaults) : defaults
  } catch {
    return defaults
  }
}

function clockTime(minutes: number) {
  return [Math.floor(minutes / 60), minutes % 60]
    .map((number) => String(number).padStart(2, '0'))
    .join(':')
}

function duration(minutes: number): [string, string] {
  if (minutes >= 1440 && minutes % 1440 === 0) return [String(minutes / 1440), 'วัน']
  const hours = Math.floor(minutes / 60)
  const remainder = minutes % 60
  if (hours && remainder) return [String(hours), `ชม. ${remainder} นาที`]
  return hours ? [String(hours), 'ชม.'] : [String(minutes), 'นาที']
}

function SettingSwitch({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange?: () => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      disabled={!onChange}
      onClick={onChange}
      className={cn(
        'flex h-8 w-[52px] shrink-0 items-center rounded-full p-[3px]',
        checked ? 'justify-end bg-accent disabled:bg-[#a5b4fc]' : 'justify-start bg-[#d4d9ee]',
      )}
    >
      <span className="size-[26px] rounded-full bg-white shadow-[0_2px_4px_#1e286420]" />
    </button>
  )
}

function SettingRow({
  Icon,
  label,
  detail,
  tone = 'neutral',
  children,
}: {
  Icon: LucideIcon
  label: string
  detail?: string
  tone?: keyof typeof tones
  children: ReactNode
}) {
  return (
    <div className="flex min-h-[64px] items-center gap-3 border-[#e9edf5] py-3 [&+&]:border-t">
      <span className={cn('grid size-10 shrink-0 place-items-center rounded-[13px]', tones[tone])}>
        <Icon aria-hidden size={18} strokeWidth={2.2} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] leading-[22px] font-semibold">{label}</span>
        {detail && <span className="block text-xs leading-5 text-[#8a93a8]">{detail}</span>}
      </span>
      {children}
    </div>
  )
}

export default function NotificationSettingsPage() {
  const back = useMemberBack('/member/notifications', 'ย้อนกลับ')
  const [settings, setSettings] = useState(readSettings)
  const [editingQuiet, setEditingQuiet] = useState<'start' | 'end' | null>(null)
  const [draft, setDraft] = useState({ mode: 'offset' as ReminderMode, minutes: 45 })
  const [undo, setUndo] = useState<{ reminder: Reminder; previous?: Reminder }>()
  const sheet = useRef<HTMLDialogElement>(null)
  const addButton = useRef<HTMLButtonElement>(null)

  function update(next: Settings) {
    setSettings(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      // Settings remain available until this page closes.
    }
  }

  function saveReminder() {
    if (draft.mode === 'offset' && !draft.minutes) return
    const reminder = { ...draft, enabled: true }
    const previous = settings.reminders.find(
      (item) => item.mode === reminder.mode && item.minutes === reminder.minutes,
    )
    if (!previous?.enabled) {
      const reminders = [...settings.reminders.filter((item) => item !== previous), reminder]
      reminders.sort((first, second) =>
        first.mode === second.mode
          ? first.mode === 'offset'
            ? second.minutes - first.minutes
            : first.minutes - second.minutes
          : first.mode === 'offset'
            ? -1
            : 1,
      )
      update({ ...settings, reminders })
      setUndo({ reminder, previous })
    }
    setEditingQuiet(null)
    sheet.current?.close()
  }

  function undoReminder() {
    if (!undo) return
    update({
      ...settings,
      reminders: settings.reminders.flatMap((item) =>
        item === undo.reminder ? (undo.previous ? [undo.previous] : []) : [item],
      ),
    })
    setUndo(undefined)
  }

  const quietTime = editingQuiet ? settings.quiet[editingQuiet] : 0

  return (
    <section className="member-notification-settings text-ink">
      <header className="px-4 pt-[max(16px,env(safe-area-inset-top))]">
        <Link {...back} className="tap grid size-12 place-items-center rounded-full bg-frost">
          <ChevronLeft aria-hidden size={21} />
        </Link>
        <h1 className="mx-1.5 mt-[18px] text-[30px] leading-[38px] font-semibold tracking-[-.02em]">
          การแจ้งเตือน
        </h1>
      </header>
      <div className={cn('flex flex-col gap-2.5 px-4 pt-[18px]', undo ? 'pb-[94px]' : 'pb-10')}>
        <div className={panel}>
          <SettingRow Icon={Bell} label="แจ้งเตือนบนมือถือ" tone="accent">
            <SettingSwitch
              label="แจ้งเตือนบนมือถือ"
              checked={settings.mobile}
              onChange={() => update({ ...settings, mobile: !settings.mobile })}
            />
          </SettingRow>
        </div>
        <div className="mx-1.5 mt-3 flex items-center justify-between">
          <h2 className="text-[13px] font-semibold text-[#7b8499]">เตือนก่อนถึงเวลาคืน</h2>
          <button
            ref={addButton}
            type="button"
            aria-label="เพิ่มเวลาเตือน"
            className="tap grid size-10 place-items-center rounded-full bg-ink text-white"
            onClick={() => {
              setDraft({ mode: 'offset', minutes: 45 })
              sheet.current?.showModal()
            }}
          >
            <Plus aria-hidden size={20} strokeWidth={2.4} />
          </button>
        </div>
        <div className="overflow-hidden rounded-[24px] bg-white py-0.5">
          {settings.reminders.map((item, index) => {
            const [value, unit] =
              item.mode === 'clock' ? [clockTime(item.minutes), ''] : duration(item.minutes)
            const Icon = item.mode === 'clock' ? CalendarDays : Clock
            return (
              <div
                key={`${item.mode}-${item.minutes}`}
                className={cn('px-[18px]', undo?.reminder === item && 'bg-[#eef2ff]')}
              >
                <div
                  className="flex min-h-[98px] items-center justify-between gap-2 border-[#e9edf5] py-3"
                  style={index ? { borderTopWidth: 1 } : undefined}
                >
                  <div
                    className={cn('flex flex-col items-start', !item.enabled && 'text-[#afb6c9]')}
                  >
                    <div className="text-[36px] leading-10 font-light tracking-[-.02em] tabular-nums">
                      {value}
                      {unit && (
                        <span className="ml-1.5 text-lg font-normal tracking-normal">{unit}</span>
                      )}
                    </div>
                    <span
                      className={cn(
                        'mt-1 inline-flex h-6 items-center gap-1 rounded-full px-[9px] text-xs font-semibold',
                        item.mode === 'clock'
                          ? 'bg-[#fff0d4] text-[#8a5300]'
                          : 'bg-[#eef2ff] text-[#3730a3]',
                        !item.enabled && 'opacity-50',
                      )}
                    >
                      <Icon aria-hidden size={12} strokeWidth={2.2} />
                      {modes[item.mode]}
                    </span>
                  </div>
                  <SettingSwitch
                    label={item.mode === 'clock' ? `เตือนเวลา ${value}` : `เตือนก่อน ${value} ${unit}`}
                    checked={item.enabled}
                    onChange={() => {
                      if (undo?.reminder === item) setUndo(undefined)
                      update({
                        ...settings,
                        reminders: settings.reminders.map((entry) =>
                          entry === item ? { ...entry, enabled: !entry.enabled } : entry,
                        ),
                      })
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>
        <h2 className={heading}>แจ้งเสมอ</h2>
        <div className={panel}>
          {alwaysRows.map(({ label, ...row }) => (
            <SettingRow key={label} label={label} {...row}>
              <SettingSwitch label={label} checked />
            </SettingRow>
          ))}
        </div>
        <h2 className={heading}>เลือกได้</h2>
        <div className={panel}>
          {optionalRows.map(({ id, label, ...row }) => (
            <SettingRow key={id} label={label} {...row}>
              <SettingSwitch
                label={label}
                checked={settings.optional[id]}
                onChange={() =>
                  update({
                    ...settings,
                    optional: { ...settings.optional, [id]: !settings.optional[id] },
                  })
                }
              />
            </SettingRow>
          ))}
        </div>
        <h2 className={heading}>ห้ามรบกวน</h2>
        <div className={panel}>
          <SettingRow Icon={Moon} label="กลางคืน" tone="accent">
            <SettingSwitch
              label="ห้ามรบกวนกลางคืน"
              checked={settings.quiet.enabled}
              onChange={() => {
                setEditingQuiet(null)
                update({
                  ...settings,
                  quiet: { ...settings.quiet, enabled: !settings.quiet.enabled },
                })
              }}
            />
          </SettingRow>
          {settings.quiet.enabled && (
            <>
              <div className="mt-1 grid grid-cols-2 gap-2 pb-3.5">
                {(
                  [
                    ['start', 'เริ่ม'],
                    ['end', 'ถึง'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    aria-expanded={editingQuiet === key}
                    className="flex h-16 flex-col items-start justify-center rounded-[18px] bg-[#f2f4fa] px-4 aria-expanded:bg-[#eef2ff] aria-expanded:ring-2 aria-expanded:ring-inset aria-expanded:ring-accent"
                    onClick={() => setEditingQuiet(editingQuiet === key ? null : key)}
                  >
                    <span className="text-xs leading-[18px] text-[#7b8499]">{label}</span>
                    <strong className="text-[23px] leading-7 font-semibold tabular-nums">
                      {clockTime(settings.quiet[key])}
                    </strong>
                  </button>
                ))}
              </div>
              {editingQuiet && (
                <>
                  <NotificationTimeWheel
                    hours={Math.floor(quietTime / 60)}
                    minutes={quietTime % 60}
                    onChange={(hours, minutes) =>
                      update({
                        ...settings,
                        quiet: { ...settings.quiet, [editingQuiet]: hours * 60 + minutes },
                      })
                    }
                    mode="quiet"
                  />
                  <div className="flex justify-end pt-3.5 pb-3">
                    <button
                      type="button"
                      className="tap h-10 rounded-full bg-ink px-[19px] text-sm font-semibold text-white"
                      onClick={() => setEditingQuiet(null)}
                    >
                      เสร็จ
                    </button>
                  </div>
                </>
              )}
            </>
          )}
        </div>
        <p className="mx-1.5 mt-1 text-xs leading-[18px] text-[#7b8499]">
          เรื่องที่แจ้งเสมอปิดไม่ได้ ของเกินกำหนดแจ้งแม้อยู่ในช่วงห้ามรบกวน
        </p>
      </div>
      {undo && (
        <div className="fixed inset-x-4 bottom-[max(28px,env(safe-area-inset-bottom))] z-10 mx-auto flex min-h-14 max-w-[528px] items-center gap-2.5 rounded-[18px] bg-ink pr-2 pl-4 text-[15px] font-semibold text-white shadow-[0_12px_28px_#0f172a40]">
          <span
            aria-hidden
            className="grid size-6 shrink-0 place-items-center rounded-full bg-[#22c55e]"
          >
            <Check size={14} strokeWidth={3} />
          </span>
          <span role="status" className="flex-1">
            เพิ่มเวลาเตือนแล้ว
          </span>
          <button
            type="button"
            className="tap h-10 rounded-full px-3.5 text-[#a5b4fc]"
            onClick={undoReminder}
          >
            เลิกทำ
          </button>
        </div>
      )}
      <dialog
        ref={sheet}
        aria-labelledby="notification-reminder-title"
        className="fixed inset-x-0 top-auto bottom-0 m-0 mx-auto max-h-dvh w-full max-w-[560px] overflow-y-auto rounded-t-[30px] bg-white px-5 pt-2.5 pb-[max(34px,env(safe-area-inset-bottom))] text-ink shadow-[0_-10px_30px_#0f172a1f] backdrop:bg-[#0f172a61]"
        onClose={() => addButton.current?.focus()}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            const bounds = event.currentTarget.getBoundingClientRect()
            if (
              event.clientY < bounds.top ||
              event.clientX < bounds.left ||
              event.clientX > bounds.right
            )
              sheet.current?.close()
          }
        }}
      >
        <div className="flex flex-col gap-3.5">
          <span aria-hidden className="h-[5px] w-10 self-center rounded-full bg-[#d4d9ee]" />
          <div className="grid grid-cols-[70px_1fr_70px] items-center text-[15px] font-semibold">
            <button
              type="button"
              className="text-left text-[#5b6478]"
              onClick={() => sheet.current?.close()}
            >
              ยกเลิก
            </button>
            <h2 id="notification-reminder-title" className="text-center text-[17px] leading-7">
              เตือนก่อนคืน
            </h2>
            <button
              type="button"
              className="text-right text-accent disabled:opacity-50"
              disabled={draft.mode === 'offset' && !draft.minutes}
              onClick={saveReminder}
            >
              บันทึก
            </button>
          </div>
          <div
            role="group"
            aria-label="แบบการเตือน"
            className="grid grid-cols-2 gap-1 rounded-full bg-[#f2f4fa] p-1"
          >
            {(['offset', 'clock'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={mode === draft.mode}
                className="h-10 rounded-full text-sm font-semibold text-[#5b6478] aria-pressed:bg-white aria-pressed:text-ink aria-pressed:shadow-[0_2px_6px_#1e28641a]"
                onClick={() => {
                  if (mode !== draft.mode) setDraft({ mode, minutes: mode === 'offset' ? 45 : 540 })
                }}
              >
                {modes[mode]}
              </button>
            ))}
          </div>
          <p className="-mt-1 text-center text-[13px] leading-5 text-[#5b6478]">
            {draft.mode === 'offset'
              ? `เตือนก่อนคืน ${duration(draft.minutes).join(' ')}`
              : `เตือนตอน ${clockTime(draft.minutes)} น. ของวันที่ต้องคืน`}
          </p>
          <div
            aria-hidden="true"
            className="mt-[3px] grid grid-cols-2 gap-3 text-center text-[13px] leading-5 text-[#7b8499]"
          >
            <span>{draft.mode === 'offset' ? 'ชั่วโมง' : 'โมง'}</span>
            <span>นาที</span>
          </div>
          <div className="-mt-2">
            <NotificationTimeWheel
              hours={Math.floor(draft.minutes / 60)}
              minutes={draft.minutes % 60}
              onChange={(hours, minutes) => setDraft({ ...draft, minutes: hours * 60 + minutes })}
              mode={draft.mode}
            />
          </div>
        </div>
      </dialog>
    </section>
  )
}
