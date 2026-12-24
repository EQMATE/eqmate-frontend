import { Link } from 'react-router-dom'
import Icon from '../../../components/ui/Icon'
import { cardClass } from '../../../components/ui/card'
import { RETURN_POINT_PATH, useReturnPoint } from '../returnPoint'

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary'

/** Entry to the return point form, on the return list (not in Figma, implementation-plan §2.11). */
export default function ReturnPointCard() {
  const { data: point } = useReturnPoint()
  if (point === undefined) return null

  if (point === null) {
    return (
      <Link
        to={RETURN_POINT_PATH}
        className={`flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg border-[1.5px] border-dashed border-brand-primary bg-surface-card-strong text-caption text-brand-primary ${focusRing}`}
      >
        <Icon name="plus" className="size-3.5" />
        เพิ่มจุดรับคืน
      </Link>
    )
  }

  return (
    <section
      aria-label="จุดรับคืน"
      className={cardClass('frosted', 'flex w-full items-center gap-3 px-4 py-3')}
    >
      <Icon name="mapPin" className="h-6 w-[19px] text-brand-primary" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-micro text-text-muted">จุดรับคืน</p>
        <p className="text-caption break-words text-text-card-title">{point.name}</p>
        {point.note && (
          <p className="text-meta font-normal break-words text-text-muted">{point.note}</p>
        )}
      </div>
      <Link
        to={RETURN_POINT_PATH}
        aria-label="แก้ไขจุดรับคืน"
        className={`hit-area shrink-0 rounded-pill bg-brand-tint px-3 py-1.5 text-meta text-brand-primary ${focusRing}`}
      >
        แก้ไข
      </Link>
    </section>
  )
}
