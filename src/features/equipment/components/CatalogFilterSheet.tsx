import { specialApprovalEnabled } from '../../borrowing/special-approval'
import { useEffect, useRef, useState } from 'react'
import calendar from '../../../assets/member/filters/filter-calendar.svg'
import type { CatalogFilters } from '../catalog-filters'
import { emptyFilters, equipmentCategories, equipmentOwnerClubs } from '../catalog-filters'

const scopes = [
  ['all', 'อุปกรณ์ทั้งหมด'],
  ['eligible', 'อุปกรณ์ที่ฉันมีสิทธิ์ยืม'],
  ['member', 'เฉพาะชมรมที่ฉันเป็นสมาชิก'],
  ['external', 'ชมรมที่อนุญาตให้ยืมจากภายนอก'],
] as const
const stocks = [
  ['all', 'ทุกสถานะ'],
  ['ready', 'มีอุปกรณ์พร้อมให้ยืม'],
  ['unavailable', 'ไม่พร้อมให้ยืม'],
] as const

export default function CatalogFilterSheet({
  initial,
  onApply,
  onClose,
}: {
  initial: CatalogFilters
  onApply: (filters: CatalogFilters) => void
  onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [draft, setDraft] = useState(initial)

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  return (
    <dialog
      ref={dialog}
      className="member-filter-dialog"
      aria-labelledby="equipment-filter-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault()
          onApply(draft)
        }}
      >
        <div className="member-sheet-grip" aria-hidden="true" />
        <div className="member-filter-heading">
          <h2 id="equipment-filter-title">ตัวกรองอุปกรณ์</h2>
          <button type="button" onClick={() => setDraft(emptyFilters)}>
            ล้างตัวกรอง
          </button>
        </div>
        <div className="member-filter-fields">
          <fieldset>
            <legend>สิทธิ์ในการยืม</legend>
            {scopes.map(([value, label]) => (
              <label key={value}>
                <input
                  type="radio"
                  name="permission"
                  checked={draft.scope === value}
                  onChange={() => setDraft({ ...draft, scope: value })}
                />
                {label}
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>สถานะอุปกรณ์</legend>
            {stocks.map(([value, label]) => (
              <label key={value}>
                <input
                  type="radio"
                  name="stock"
                  checked={draft.stock === value}
                  onChange={() => setDraft({ ...draft, stock: value })}
                />
                {label}
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>ชมรมเจ้าของอุปกรณ์</legend>
            {equipmentOwnerClubs.map((club) => (
              <label key={club}>
                <input
                  type="radio"
                  name="club"
                  checked={draft.club === club}
                  onChange={() => setDraft({ ...draft, club })}
                />
                {club}
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>หมวดหมู่อุปกรณ์</legend>
            <div className="member-filter-grid">
              {equipmentCategories.map((category) => (
                <label key={category}>
                  <input
                    type="radio"
                    name="category"
                    checked={draft.category === category}
                    onChange={() => setDraft({ ...draft, category, subcategory: '' })}
                  />
                  {category}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>วันที่ต้องการใช้งาน</legend>
            <label className="member-filter-date">
              <img src={calendar} alt="" />
              <input
                aria-label="วันที่ต้องการใช้งาน"
                type="date"
                min="2026-11-01"
                max="2026-11-30"
                value={draft.date}
                onChange={(event) => setDraft({ ...draft, date: event.target.value })}
              />
            </label>
            <small>เลือกวันรับ วันที่คืน และช่วงเวลาที่ต้องการใช้</small>
          </fieldset>
          <fieldset>
            <legend>เงื่อนไขเพิ่มเติม</legend>
            {specialApprovalEnabled && (
              <label>
                <input
                  type="checkbox"
                  checked={draft.normalOnly}
                  onChange={(event) => setDraft({ ...draft, normalOnly: event.target.checked })}
                />
                เฉพาะรายการที่ไม่ต้องรออนุมัติพิเศษ
              </label>
            )}
            <label>
              <input
                type="checkbox"
                checked={draft.includeBlocked}
                onChange={(event) => setDraft({ ...draft, includeBlocked: event.target.checked })}
              />
              แสดงรายการที่ยืมไม่ได้ด้วย
            </label>
          </fieldset>
        </div>
        <div className="member-flow-actions">
          <button className="member-flow-primary">แสดงผลการค้นหา →</button>
        </div>
      </form>
    </dialog>
  )
}
