import { useState, type ReactNode } from 'react'
import { useCancelNextRules, useRules, useSaveRules } from '../../features/super-admin/api'
import ConfirmDialog from '../../features/super-admin/components/ConfirmDialog'
import { PageError, PageLoading } from '../../features/super-admin/components/PageState'
import { DetailRow } from '../../features/super-admin/components/ReviewParts'
import {
  cardClass,
  outlineButtonClass,
  primaryButtonClass,
} from '../../features/super-admin/components/styles'
import { useAnnounce } from '../../features/super-admin/components/useAnnounce'
import {
  bangkok,
  BORROW_FIELDS,
  BORROW_SWITCHES,
  DEFAULT_RULES_START,
  formatDate,
  formatRule,
  ruleChanges,
  SCORE_FIELDS,
  startOfToday,
  SUPER_ADMIN_NOW,
  toDateInputs,
} from '../../features/super-admin/rules'
import type { CentralRules } from '../../features/super-admin/types'

const stepButtonClass =
  'size-10 shrink-0 rounded-[10px] border border-sa-control bg-white text-[20px] leading-none font-medium hover:bg-sa-hover disabled:pointer-events-none disabled:opacity-45'

function RuleCard({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <section aria-label={title} className={`${cardClass} px-[22px] py-5`}>
      <div className="mb-3.5 flex items-center gap-3">
        <h2 className="flex-1 text-[16px] leading-6 font-semibold">{title}</h2>
        <p className="text-[13px] text-sa-muted">{note}</p>
      </div>
      {children}
    </section>
  )
}

function RuleRow({
  label,
  changed,
  children,
}: {
  label: string
  changed: boolean
  children: ReactNode
}) {
  return (
    <div className="flex min-h-[60px] items-center gap-3 border-t border-sa-row">
      <p className="flex-1 text-[15px]">
        {label}
        {changed && (
          <span className="ml-2 text-[12px] font-semibold whitespace-nowrap text-sa-amber">
            แก้แล้ว
          </span>
        )}
      </p>
      {children}
    </div>
  )
}

export default function RulesPage() {
  const { data, isError, refetch } = useRules()
  const save = useSaveRules()
  const cancelNext = useCancelNextRules()
  const announce = useAnnounce()
  // Only what was touched, so the rest follows the saved rules.
  const [edits, setEdits] = useState<Partial<CentralRules>>({})
  const [date, setDate] = useState(DEFAULT_RULES_START)
  const [dialog, setDialog] = useState<'save' | 'cancel' | null>(null)

  if (isError) return <PageError onRetry={() => void refetch()} />
  if (!data) return <PageLoading />

  const { rules, nextRules } = data
  const values = { ...rules, ...edits }
  const changes = ruleChanges(rules, values)
  const from = date ? bangkok(`${date}T00:00`) : null
  const today = startOfToday()
  const tooEarly = from !== null && from < today
  const atOnce = from !== null && from <= SUPER_ADMIN_NOW

  const edit = (patch: Partial<CentralRules>) => setEdits({ ...edits, ...patch })
  const isChanged = (key: keyof CentralRules) => values[key] !== rules[key]
  const closeDialog = () => {
    setDialog(null)
    save.reset()
    cancelNext.reset()
  }

  const steppers = (fields: typeof SCORE_FIELDS) =>
    fields.map(({ key, label, unit, step, min, max }) => {
      const move = (by: number) =>
        edit({ [key]: Math.min(max, Math.max(min, Math.round((values[key] + by) * 10) / 10)) })
      // A penalty is shown as "−0.2", so "+" makes it larger, not the score.
      return (
        <RuleRow key={key} label={label} changed={isChanged(key)}>
          <button
            type="button"
            aria-label={`ลด ${label}`}
            disabled={values[key] <= min}
            onClick={() => move(-step)}
            className={stepButtonClass}
          >
            −
          </button>
          <output
            aria-label={label}
            className="min-w-[92px] text-center text-[17px] font-semibold whitespace-nowrap"
          >
            {formatRule(key, values)}{' '}
            <span className="text-[13px] font-normal text-sa-muted">{unit}</span>
          </output>
          <button
            type="button"
            aria-label={`เพิ่ม ${label}`}
            disabled={values[key] >= max}
            onClick={() => move(step)}
            className={stepButtonClass}
          >
            +
          </button>
        </RuleRow>
      )
    })

  return (
    <div className="flex flex-col gap-4">
      {nextRules && (
        <section
          aria-label="กติกาที่ตั้งไว้"
          className="flex items-center gap-3 rounded-[12px] bg-sa-amber-bg py-2.5 pr-2.5 pl-[18px] text-sa-amber"
        >
          <div className="flex-1">
            <p className="text-[15px] font-semibold">กติกาใหม่เริ่มใช้ {formatDate(nextRules.from)}</p>
            <p className="text-[13px]">
              {ruleChanges(rules, nextRules.values)
                .map(({ label, before, after }) => `${label} ${before} → ${after}`)
                .join(' · ')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDialog('cancel')}
            className={`${outlineButtonClass} text-sa-ink`}
          >
            ยกเลิก
          </button>
        </section>
      )}

      <div className="grid grid-cols-2 items-start gap-4">
        <RuleCard title="ค่าเริ่มต้นการยืม" note="ชมรมปรับเองได้">
          {steppers(BORROW_FIELDS)}
          {BORROW_SWITCHES.map(({ key, label }) => (
            <RuleRow key={key} label={label} changed={isChanged(key)}>
              <button
                type="button"
                role="switch"
                aria-checked={values[key]}
                aria-label={label}
                onClick={() => edit({ [key]: !values[key] })}
                className={`flex h-7 w-12 shrink-0 items-center rounded-full p-[3px] ${
                  values[key] ? 'justify-end bg-sa-primary' : 'justify-start bg-sa-chevron'
                }`}
              >
                <span aria-hidden="true" className="size-[22px] rounded-full bg-white" />
              </button>
            </RuleRow>
          ))}
        </RuleCard>
        <RuleCard title="เกณฑ์คะแนนคืนช้า" note="ใช้เหมือนกันทุกชมรม">
          {steppers(SCORE_FIELDS)}
        </RuleCard>
      </div>

      <section
        aria-label="บันทึก"
        className={`${cardClass} flex flex-wrap items-center gap-3 px-[22px] py-3.5`}
      >
        <label className="flex items-center gap-2.5 text-[15px] font-semibold">
          เริ่มใช้
          <input
            type="date"
            required
            min={toDateInputs(today).date}
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="h-11 rounded-[10px] border border-sa-field bg-white px-3 text-[15px] font-normal"
          />
        </label>
        {tooEarly && (
          <p role="alert" className="text-[14px] font-semibold text-sa-red">
            ต้องเป็นวันนี้หรือหลังจากนี้
          </p>
        )}
        <div className="ml-auto flex gap-3">
          {changes.length > 0 && (
            <button type="button" onClick={() => setEdits({})} className={outlineButtonClass}>
              ยกเลิกที่แก้
            </button>
          )}
          <button
            type="button"
            disabled={!changes.length || from === null || tooEarly}
            onClick={() => setDialog('save')}
            className={primaryButtonClass}
          >
            บันทึกกติกา
          </button>
        </div>
      </section>

      {from !== null && (
        <ConfirmDialog
          open={dialog === 'save'}
          title="บันทึกกติกาใหม่?"
          confirmLabel="บันทึก"
          pending={save.isPending}
          error={save.error?.message}
          onClose={closeDialog}
          onConfirm={() =>
            save.mutate(
              { values, from },
              {
                onSuccess: () => {
                  closeDialog()
                  setEdits({})
                  announce(atOnce ? 'ใช้กติกาใหม่แล้ว' : `ตั้งกติกาใหม่แล้ว เริ่ม ${formatDate(from)}`)
                },
              },
            )
          }
        >
          <dl>
            {changes.map(({ key, label, before, after }) => (
              <DetailRow key={key} label={label}>
                {before} → {after}
              </DetailRow>
            ))}
            <DetailRow label="เริ่มใช้">{atOnce ? 'ทันที' : formatDate(from)}</DetailRow>
          </dl>
          {nextRules && (
            <p className="rounded-[10px] bg-sa-amber-bg px-3.5 py-2.5 text-[14px] text-sa-amber">
              ใช้แทนกติกาที่ตั้งไว้ว่าจะเริ่ม {formatDate(nextRules.from)}
            </p>
          )}
        </ConfirmDialog>
      )}
      {nextRules && (
        <ConfirmDialog
          open={dialog === 'cancel'}
          title="ยกเลิกกติกาที่ตั้งไว้?"
          confirmLabel="ยกเลิกกติกาใหม่"
          danger
          pending={cancelNext.isPending}
          error={cancelNext.error?.message}
          onClose={closeDialog}
          onConfirm={() =>
            cancelNext.mutate(undefined, {
              onSuccess: () => {
                closeDialog()
                announce('ยกเลิกแล้ว ใช้กติกาเดิมต่อ')
              },
            })
          }
        >
          <dl>
            <DetailRow label="เริ่มใช้">{formatDate(nextRules.from)}</DetailRow>
          </dl>
        </ConfirmDialog>
      )}
    </div>
  )
}
