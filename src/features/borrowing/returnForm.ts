/**
 * Return detail form state (round E3, `1:1611` / `1:1472` trackable, `1:1365` pool with the approved
 * per-condition steppers, design-specification §8.1). Pure: the screen keeps a draft, this file turns it
 * into the service input and says what blocks it. The service re-validates everything (staffWorkflow.ts).
 */
import type { ReturnInput } from '../../services/staffWorkflow'
import type { Handover, ReturnCondition } from './handoverTypes'
import { CONDITION_LABEL, lotKey, outstandingOf, POOL_CONDITIONS } from './returns'

export type ReturnDraft = {
  /** Unit id → condition chosen this visit; absent = not returned this visit. */
  units: Record<string, ReturnCondition>
  /** `code|lotId` → quantity per condition this visit (each starts at 0). */
  lots: Record<string, Partial<Record<ReturnCondition, number>>>
}

export const EMPTY_DRAFT: ReturnDraft = { units: {}, lots: {} }

export const RETURN_FORM_ERRORS = {
  empty: 'เลือกสภาพหรือจำนวนที่รับคืนอย่างน้อย 1 ชิ้น',
  over: (name: string, lot: string, outstanding: number) =>
    `${name} ${lot} ค้างคืน ${outstanding} ชิ้น บันทึกเกินไม่ได้`,
} as const

const sum = (values: Array<number | undefined>) =>
  values.reduce<number>((total, value) => total + (value ?? 0), 0)

export function lotRowTotal(draft: ReturnDraft, code: string, lotId: string): number {
  return sum(Object.values(draft.lots[lotKey(code, lotId)] ?? {}))
}

/** Pieces recorded by this draft. */
export function draftCount(draft: ReturnDraft): number {
  return (
    Object.keys(draft.units).length +
    sum(Object.values(draft.lots).map((row) => sum(Object.values(row))))
  )
}

/** Pieces of one line this draft records. */
export function draftCountOfLine(handover: Handover, draft: ReturnDraft, code: string): number {
  const line = handover.items.find((item) => item.code === code)
  if (!line) return 0
  return line.trackingType === 'trackable'
    ? line.units.filter((unit) => draft.units[unit.id]).length
    : sum(line.lots.map((lot) => lotRowTotal(draft, code, lot.id)))
}

/** The first thing that blocks submit, or `null` (every row ≤ its outstanding, something recorded). */
export function validateReturnDraft(handover: Handover, draft: ReturnDraft): string | null {
  const open = outstandingOf(handover)
  for (const line of handover.items) {
    if (line.trackingType !== 'pool') continue
    for (const lot of line.lots) {
      const outstanding = open.lots[line.code]?.[lot.id] ?? 0
      if (lotRowTotal(draft, line.code, lot.id) > outstanding) {
        return RETURN_FORM_ERRORS.over(line.name, lot.name, outstanding)
      }
    }
  }
  return draftCount(draft) === 0 ? RETURN_FORM_ERRORS.empty : null
}

/** The service input for this visit (only rows with something recorded). */
export function buildReturnInput(
  handover: Handover,
  draft: ReturnDraft,
  extras: { note?: string; photos?: string[] } = {},
): ReturnInput {
  const units: ReturnInput['units'] = []
  const lots: ReturnInput['lots'] = []
  for (const line of handover.items) {
    if (line.trackingType === 'trackable') {
      for (const unit of line.units) {
        const condition = draft.units[unit.id]
        if (condition) units.push({ code: line.code, unitId: unit.id, condition })
      }
    } else {
      for (const lot of line.lots) {
        const row = draft.lots[lotKey(line.code, lot.id)] ?? {}
        if (sum(Object.values(row)) === 0) continue
        const quantities = Object.fromEntries(
          POOL_CONDITIONS.filter((c) => (row[c] ?? 0) > 0).map((c) => [c, row[c]]),
        )
        lots.push({ code: line.code, lotId: lot.id, quantities })
      }
    }
  }
  return { seenBatches: handover.returns?.length ?? 0, units, lots, ...extras }
}

/** สูญหาย lines of this draft, for the confirm step (AC-E3): "<name> · <unit or lot>" × quantity. */
export function lostLines(
  handover: Handover,
  draft: ReturnDraft,
): Array<{ label: string; quantity: number }> {
  const result: Array<{ label: string; quantity: number }> = []
  for (const line of handover.items) {
    if (line.trackingType === 'trackable') {
      for (const unit of line.units) {
        if (draft.units[unit.id] === 'lost')
          result.push({ label: `${line.name} · ${unit.id}`, quantity: 1 })
      }
    } else {
      for (const lot of line.lots) {
        const lost = draft.lots[lotKey(line.code, lot.id)]?.lost ?? 0
        if (lost > 0) result.push({ label: `${line.name} · ${lot.name}`, quantity: lost })
      }
    }
  }
  return result
}

/** "ปกติ 2 · ชำรุด 1" from a per-condition tally (0s left out). */
export function tallyText(tally: Partial<Record<ReturnCondition, number>>): string {
  return POOL_CONDITIONS.filter((condition) => (tally[condition] ?? 0) > 0)
    .map((condition) => `${CONDITION_LABEL[condition]} ${tally[condition]}`)
    .join(' · ')
}
