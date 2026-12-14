/**
 * MOCK-BACKED calendar model (implementation-plan §2.8). Derives staff-calendar events from handover
 * records. It lives outside `features/` because features must not import each other: the page passes the
 * handover records in (structurally typed below), so this file imports nothing from a feature.
 */
import { MOCK_TODAY } from './mockToday'

/** The fields of a handover record the calendar reads (structurally satisfied by `Handover`). */
export type CalendarHandover = {
  id: string
  code: string
  status: 'waiting' | 'no-show' | 'completed' | 'cancelled' | 'returned'
  borrower: { name: string }
  /** Thai calendar "d/m/yyyy". */
  borrowDateLabel: string
  returnDateLabel: string
  /** "09:00" */
  pickupTime: string
  items: Array<{ code: string; name: string; approvedQuantity: number }>
  noShow?: { flaggedAtLabel: string; overdueLabel: string }
}

export type CalendarEventKind = 'pickup' | 'return' | 'overdue' | 'busy'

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
const OVERDUE_MINUTES = 40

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
 * Explicit mapping: handover equipment code → inventory item id. Codes differ between the two mock
 * sets (`CH-010` is stock `FN-002`). Only mappings with evidence are listed: shared asset IDs
 * (CAM-001…, MIC-001…) or the same name. Unmapped codes (DC-002, LT-001) never match an item filter.
 */
export const HANDOVER_CODE_TO_INVENTORY_ID: Record<string, string> = {
  'DC-003': 'trk-dc-001',
  'AU-003': 'trk-act-261127-02',
  'CH-010': 'pool-fn-002',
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

function quantity(handover: CalendarHandover): number {
  return handover.items.reduce((sum, item) => sum + item.approvedQuantity, 0)
}

export function buildCalendarEvents(handovers: CalendarHandover[]): CalendarEvent[] {
  const events: CalendarEvent[] = [BUSY_EVENT]
  for (const handover of handovers) {
    const itemCodes = handover.items.map((item) => item.code)
    const to = `/staff/handovers/${handover.id}`
    const who = handover.borrower.name
    if (handover.status === 'no-show' && handover.noShow) {
      const flagged = parseThaiLabel(handover.noShow.flaggedAtLabel)
      events.push({
        id: `${handover.id}-overdue`,
        kind: 'overdue',
        date: flagged.date,
        startMinutes: flagged.minutes ?? toMinutes(handover.pickupTime),
        durationMinutes: OVERDUE_MINUTES,
        title: `ไม่มารับ · ${who}`,
        detail: `#${handover.code} · เกิน ${handover.noShow.overdueLabel}`,
        itemCodes,
        to,
      })
      continue
    }
    // Cancelled records are resolved: nothing is scheduled any more.
    if (handover.status === 'cancelled') continue
    events.push({
      id: `${handover.id}-pickup`,
      kind: 'pickup',
      date: parseThaiLabel(handover.borrowDateLabel).date,
      startMinutes: toMinutes(handover.pickupTime),
      durationMinutes: PICKUP_MINUTES,
      title: `รับ · ${who}`,
      detail: `#${handover.code} · ${handover.items.map((item) => `${item.name} ×${item.approvedQuantity}`).join(' · ')}`,
      itemCodes,
      to,
    })
    events.push({
      id: `${handover.id}-return`,
      kind: 'return',
      date: parseThaiLabel(handover.returnDateLabel).date,
      startMinutes: MOCK_RETURN_MINUTES,
      durationMinutes: RETURN_MINUTES,
      title: `คืน · ${who}`,
      detail: `#${handover.code} · ${quantity(handover)} ชิ้น`,
      itemCodes,
      // The staff return detail page does not exist yet (stub): return cards stay non-interactive.
    })
  }
  return events.sort((a, b) => a.date.localeCompare(b.date) || a.startMinutes - b.startMinutes || a.id.localeCompare(b.id))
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

/** Monday-to-Sunday ISO dates of the week containing `date`. */
export function weekOf(date: string): string[] {
  const base = new Date(`${date}T00:00:00Z`)
  const offset = (base.getUTCDay() + 6) % 7
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(base)
    day.setUTCDate(base.getUTCDate() - offset + index)
    return day.toISOString().slice(0, 10)
  })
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
  return Math.min(Math.max(event.startMinutes, DAY_START_MINUTES), DAY_END_MINUTES - event.durationMinutes)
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
  if (date !== MOCK_TODAY || nowMinutes < DAY_START_MINUTES || nowMinutes > DAY_END_MINUTES) return null
  return ((nowMinutes - DAY_START_MINUTES) / 60) * HOUR_PX
}

export function minutesOf(time: string): number {
  return toMinutes(time)
}
