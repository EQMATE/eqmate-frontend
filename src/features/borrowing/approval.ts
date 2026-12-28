import type {
  ApprovalRecord,
  ApprovalSnapshotLine,
  BorrowRequest,
  RejectPayload,
  ReviewItem,
} from './types'

/** The most a staff member can approve for one line: never more than requested or available. */
export function maxApprovable(item: ReviewItem): number {
  return Math.max(0, Math.min(item.requestedQuantity, item.availableQuantity))
}

/** Starting quantities: as much of each request as is available (Figma: 2 of 3 → "4 จาก 5 ชิ้น"). */
export function initialApprovals(items: ReviewItem[]): Record<string, number> {
  return Object.fromEntries(items.map((item) => [item.id, maxApprovable(item)]))
}

export type ApprovalTotals = { requested: number; approved: number; full: boolean }

export function approvalTotals(
  items: ReviewItem[],
  quantities: Record<string, number>,
): ApprovalTotals {
  const requested = items.reduce((sum, item) => sum + item.requestedQuantity, 0)
  const approved = items.reduce((sum, item) => sum + (quantities[item.id] ?? 0), 0)
  return { requested, approved, full: requested > 0 && approved === requested }
}

/** Reject-sheet validation (implementation-plan §6): the details text is required (`1:2603` "* จำเป็น"). */
export function validateReject(payload: RejectPayload): { details?: string } {
  return payload.details.trim() ? {} : { details: 'กรุณาระบุรายละเอียดเหตุผลที่ปฏิเสธ' }
}

/** "Other": a free-text reason, so its label is never written into the details. */
export const REJECT_OTHER = 'อื่น ๆ'

/**
 * Suggested reject reasons shown as chips in the reject sheet. Static for now; later these will
 * come from the AI suggestion API (keep callers going through this function).
 */
export function getRejectReasonSuggestions(): readonly string[] {
  return [
    'อุปกรณ์ไม่ว่างในช่วงเวลา',
    'เกินจำนวนที่กำหนด',
    'ไม่มีสิทธิ์ยืมข้ามชมรม',
    'ข้อมูลกิจกรรมไม่ครบ',
    'มีรายการค้างคืน',
    REJECT_OTHER,
  ]
}

export type RejectDraft = { reason: string | null; details: string }

/**
 * Tapping a suggestion chip fills the details text so it need not be typed:
 * - selecting replaces the text when it is empty or still exactly the previous chip's text,
 *   otherwise (the user wrote their own text) appends the suggestion on a new line;
 * - tapping the selected chip deselects it and clears the text only if it is still exactly that chip's text;
 * - `REJECT_OTHER` adds nothing: it only clears an untouched suggestion, and keeps anything the user wrote.
 */
export function toggleRejectSuggestion(draft: RejectDraft, suggestion: string): RejectDraft {
  if (draft.reason === suggestion) {
    const filled = suggestion !== REJECT_OTHER && draft.details === suggestion
    return { reason: null, details: filled ? '' : draft.details }
  }
  const untouched =
    draft.details.trim() === '' || (draft.reason !== REJECT_OTHER && draft.details === draft.reason)
  if (suggestion === REJECT_OTHER)
    return { reason: suggestion, details: untouched ? '' : draft.details }
  return {
    reason: suggestion,
    details: untouched ? suggestion : `${draft.details.trimEnd()}\n${suggestion}`,
  }
}

// ---------------------------------------------------------------------------------------------------
// Approved screen (`1:2992` / `1:3222`, AC-E1): read from the stored snapshot only, never from live stock.

/** Full approval (title "อนุมัติสำเร็จ") when every line got all it asked for; otherwise "อนุมัติบางส่วนสำเร็จ". */
export function isFullApproval(record: ApprovalRecord): boolean {
  return record.lines.every((line) => line.approved === line.requested)
}

export type ApprovalLineTag = 'full' | 'partial' | 'none'

export function approvalLineTag(line: ApprovalSnapshotLine): ApprovalLineTag {
  if (line.approved === 0) return 'none'
  return line.approved >= line.requested ? 'full' : 'partial'
}

export type StockSegmentKind = 'this' | 'other' | 'borrowed' | 'damaged' | 'available'

/**
 * Stacked bar after approval, in Figma order: this request, other reservations, borrowed, ชำรุด, available.
 * Every kind is returned (the legend lists all five); the bar draws only the non-zero ones.
 */
export function stockSegments(
  line: ApprovalSnapshotLine,
): Array<{ kind: StockSegmentKind; count: number }> {
  return [
    { kind: 'this', count: line.approved },
    { kind: 'other', count: line.after.reserved - line.approved },
    { kind: 'borrowed', count: line.borrowed },
    { kind: 'damaged', count: line.damaged },
    { kind: 'available', count: line.after.available },
  ]
}

/** Which page the Approved screen can show for a request (or why it cannot). */
export type ApprovedScreenState = 'not-found' | 'not-approved' | 'no-snapshot' | 'ok'

export function approvedScreenState(
  request: BorrowRequest | null | undefined,
): ApprovedScreenState {
  if (!request) return 'not-found'
  if (request.status !== 'approved') return 'not-approved'
  return request.approval ? 'ok' : 'no-snapshot'
}
