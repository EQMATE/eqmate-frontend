/**
 * MOCK-BACKED calendar model (implementation-plan §2.8). Derives staff-calendar events from handover
 * records. It lives outside `features/` because features must not import each other: the page passes the
 * handover records in (structurally typed below), so this file imports nothing from a feature.
 */
import { daysBetween } from '../utils/date'
import { MOCK_NOW, MOCK_TODAY } from './mockToday'
import { overdueText, pickupPhase, releaseDeadline } from './pickupRule'

/** The fields of a handover record the calendar reads (structurally satisfied by `Handover`). */
export type CalendarHandover = {
  id: string
  code: string
  status: 'waiting' | 'completed' | 'cancelled' | 'returned'
  borrower: { name: string }
  /** Thai calendar "d/m/yyyy". */
  borrowDateLabel: string
  returnDateLabel: string
  /** "09:00" */
  pickupTime: string
  items: Array<{ code: string; name: string; approvedQuantity: number }>
  /** Recorded return visits of a loan. */
  returns?: Array<{
    units: unknown[]
    lots: Array<{ quantities: Partial<Record<string, number>> }>
  }>
}

/**
 * R3-8: `no-show` = ไม่มารับ (a waiting record in its grace period, yellow); `overdue` = เลยกำหนด (a handed-over
 * loan not fully returned and past its due date, red, pinned to today until it is returned).
 */
export type CalendarEventKind = 'pickup' | 'return' | 'no-show' | 'overdue' | 'busy'

export type CalendarEvent = {
  id: string
  kind: CalendarEventKind
  /** ISO date. */
  date: string
  startMinutes: number
  durationMinutes: number
  title: string
  detail?: string
  /** Handover item codes (not inventory ids, see HANDOVER_CODE_TO_INVENTORY_ID). */
  itemCodes: string[]
  /** Route the card opens; absent = non-interactive. */
  to?: string
}

export const DAY_START_MINUTES = 8 * 60
export const DAY_END_MINUTES = 18 * 60
/** Figma hour grid `1:5843`: 46 px per hour, cards inset 2 px from the line. */
export const HOUR_PX = 46

/** MOCK: the handover records carry no return time; the Figma sample returns at 14:00 and 16:00. */
export const MOCK_RETURN_MINUTES = 16 * 60

const PICKUP_MINUTES = 60
const RETURN_MINUTES = 60
/** Figma `1:5871`: 30.5 px = 40 minutes. */
const NO_SHOW_MINUTES = 40
/**
 * R3-O6: a เลยกำหนด loan sits on today at its original return time (the mock 16:00 return slot), next to
 * today's returns; overlapping cards share the width (layoutDay). One hour tall, so "เลย N วัน" stays visible.
 */
const OVERDUE_START_MINUTES = MOCK_RETURN_MINUTES
const OVERDUE_MINUTES = RETURN_MINUTES

/** MOCK: the fixed "ติดภารกิจ" block (Figma `1:5874`), placed on mock today. */
const BUSY_EVENT: CalendarEvent = {
  id: 'busy-club-meeting',
  kind: 'busy',
  date: MOCK_TODAY,
  startMinutes: 12 * 60,
  durationMinutes: 60,
  title: 'ประชุมสโมสร',
  detail: 'ติดภารกิจ',
  itemCodes: [],
}

/**
 * Explicit mapping: handover equipment code → inventory item id. Since round E0 every borrowing code
 * is a real inventory item with the same code (features/inventory/mocks.ts); only `CH-010` differs
 * (stock `FN-002`, user decision). `services/itemIdentity.test.ts` checks every code resolves to
 * exactly one item. The earlier `DC-003` → Sony and `AU-003` → ACT-261127-02 stand-ins are retired.
 */
export const HANDOVER_CODE_TO_INVENTORY_ID: Record<string, string> = {
  'ACT-261127-02': 'trk-act-261127-02',
  'AU-003': 'trk-au-003',
  'CH-010': 'pool-fn-002',
  'DC-001': 'trk-dc-001',
  'DC-002': 'pool-dc-002',
  'DC-003': 'trk-dc-003',
  'LT-001': 'pool-lt-001',
  'MEM-010': 'pool-mem-010',
  'OF-001': 'pool-of-001',
  'OF-002': 'pool-of-002',
}

/** "d/m/yyyy" (Buddhist year) → ISO date; "d/m/yyyy HH:mm" → also the minutes. */
export function parseThaiLabel(label: string): { date: string; minutes: number | null } {
  const [datePart, timePart] = label.split(' ')
  const [day, month, thaiYear] = datePart.split('/').map(Number)
  const date = `${thaiYear - 543}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  return { date, minutes: timePart ? toMinutes(timePart) : null }
}

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(/[:.]/).map(Number)
  return hours * 60 + minutes
}

/** Pieces on the return card: what is still out on an active loan, else everything on the record. */
function quantity(handover: CalendarHandover): number {
  const total = handover.items.reduce((sum, item) => sum + item.approvedQuantity, 0)
  if (handover.status !== 'completed') return total
  const recorded = (handover.returns ?? []).flatMap((batch) => [
    batch.units.length,
    ...batch.lots.flatMap((lot) => Object.values(lot.quantities).map((value) => value ?? 0)),
  ])
  return total - recorded.reduce((sum, value) => sum + value, 0)
}

export function buildCalendarEvents(
  handovers: CalendarHandover[],
  now: string = MOCK_NOW,
): CalendarEvent[] {
  const today = now.slice(0, 10)
  const events: CalendarEvent[] = [BUSY_EVENT]
  for (const handover of handovers) {
    const itemCodes = handover.items.map((item) => item.code)
    const to = `/staff/handovers/${handover.id}`
    const who = handover.borrower.name
    // Cancelled records are resolved: nothing is scheduled any more.
    if (handover.status === 'cancelled') continue
    const borrowDate = parseThaiLabel(handover.borrowDateLabel).date
    const phase = handover.status === 'waiting' ? pickupPhase(borrowDate, now) : 'open'
    // Past the deadline = released (the sweep runs before the records are read).
    if (phase === 'expired') continue
    if (phase === 'grace') {
      // A no-show sits at its release deadline.
      const [date, time] = releaseDeadline(borrowDate).split('T')
      events.push({
        id: `${handover.id}-no-show`,
        kind: 'no-show',
        date,
        startMinutes: toMinutes(time),
        durationMinutes: NO_SHOW_MINUTES,
        title: `ไม่มารับ · ${who}`,
        detail: `#${handover.code} · เกิน ${overdueText(borrowDate, now)}`,
        itemCodes,
        to,
      })
      continue
    }
    events.push({
      id: `${handover.id}-pickup`,
      kind: 'pickup',
      date: borrowDate,
      startMinutes: toMinutes(handover.pickupTime),
      durationMinutes: PICKUP_MINUTES,
      title: `รับ · ${who}`,
      detail: `#${handover.code} · ${handover.items.map((item) => `${item.name} ×${item.approvedQuantity}`).join(' · ')}`,
      itemCodes,
      to,
    })
    const dueDate = parseThaiLabel(handover.returnDateLabel).date
    const daysLate = daysBetween(dueDate, today)
    if (handover.status === 'completed' && daysLate > 0) {
      // R3-O6: an outstanding loan past its due date is pinned to today (not its past due date) until returned.
      events.push({
        id: `${handover.id}-overdue`,
        kind: 'overdue',
        date: today,
        startMinutes: OVERDUE_START_MINUTES,
        durationMinutes: OVERDUE_MINUTES,
        title: `เลยกำหนด · ${who}`,
        // PROPOSAL (new UI text, R3-AC12).
        detail: `#${handover.code} · เลย ${daysLate} วัน`,
        itemCodes,
        to: `/staff/returns/${handover.id}`,
      })
      continue
    }
    events.push({
      id: `${handover.id}-return`,
      kind: 'return',
      date: dueDate,
      startMinutes: MOCK_RETURN_MINUTES,
      durationMinutes: RETURN_MINUTES,
      title: `คืน · ${who}`,
      detail: `#${handover.code} · ${quantity(handover)} ชิ้น`,
      itemCodes,
      // Round E3: a handed-over loan (active or closed) opens its return detail; a waiting one has
      // nothing to return yet, so its card stays non-interactive.
      ...(handover.status === 'completed' || handover.status === 'returned'
        ? { to: `/staff/returns/${handover.id}` }
        : {}),
    })
  }
  return events.sort(
    (a, b) =>
      a.date.localeCompare(b.date) || a.startMinutes - b.startMinutes || a.id.localeCompare(b.id),
  )
}

/** Events of one inventory item (matched through the mapping table). */
export function eventsForItem(events: CalendarEvent[], inventoryItemId: string): CalendarEvent[] {
  return events.filter((event) =>
    event.itemCodes.some((code) => HANDOVER_CODE_TO_INVENTORY_ID[code] === inventoryItemId),
  )
}

export function eventsOnDay(events: CalendarEvent[], date: string): CalendarEvent[] {
  return events.filter((event) => event.date === date)
}

export type PositionedEvent = {
  event: CalendarEvent
  /** px from the top of the hour grid. */
  top: number
  height: number
  column: number
  columns: number
}

/** Keeps an event inside 08:00–18:00 by moving its start. */
export function clampStart(event: Pick<CalendarEvent, 'startMinutes' | 'durationMinutes'>): number {
  return Math.min(
    Math.max(event.startMinutes, DAY_START_MINUTES),
    DAY_END_MINUTES - event.durationMinutes,
  )
}

/** Places one day's events: clamped to the grid, overlapping events share the width equally. */
export function layoutDay(events: CalendarEvent[]): PositionedEvent[] {
  const items = events
    .map((event) => ({ event, start: clampStart(event) }))
    .sort((a, b) => a.start - b.start || a.event.id.localeCompare(b.event.id))
  const placed: PositionedEvent[] = []
  let cluster: PositionedEvent[] = []
  let clusterEnd = -1
  const closeCluster = () => {
    const columns = cluster.reduce((max, entry) => Math.max(max, entry.column + 1), 1)
    for (const entry of cluster) entry.columns = columns
    placed.push(...cluster)
    cluster = []
    clusterEnd = -1
  }
  for (const { event, start } of items) {
    if (cluster.length > 0 && start >= clusterEnd) closeCluster()
    // First column whose last event has already ended.
    const column = Array.from({ length: cluster.length + 1 }, (_, index) => index).find((index) =>
      cluster
        .filter((entry) => entry.column === index)
        .every((entry) => clampStart(entry.event) + entry.event.durationMinutes <= start),
    )!
    cluster.push({
      event,
      top: ((start - DAY_START_MINUTES) / 60) * HOUR_PX + 2,
      height: (event.durationMinutes / 60) * HOUR_PX - 4,
      column,
      columns: 1,
    })
    clusterEnd = Math.max(clusterEnd, start + event.durationMinutes)
  }
  if (cluster.length > 0) closeCluster()
  return placed
}

/** px of the red "now" line, or null outside the grid or when `date` is not mock today. */
export function nowLineTop(date: string, nowMinutes: number): number | null {
  if (date !== MOCK_TODAY || nowMinutes < DAY_START_MINUTES || nowMinutes > DAY_END_MINUTES)
    return null
  return ((nowMinutes - DAY_START_MINUTES) / 60) * HOUR_PX
}

export function minutesOf(time: string): number {
  return toMinutes(time)
}
