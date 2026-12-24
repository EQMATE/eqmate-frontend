import { lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { ErrorState } from '../../../components/common/States'
import Icon from '../../../components/ui/Icon'
import { cardClass } from '../../../components/ui/card'
import { DEFAULT_CENTER, OSM_ATTRIBUTION_URL, RETURN_POINT_PATH, useReturnPoint } from '../returnPoint'

const ReturnPointPreviewMap = lazy(() => import('./ReturnPointPreviewMap'))

const MAP_HEIGHT = 'h-[316px]'
const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary'

/**
 * Dashboard map card "จุดรับคืนอุปกรณ์" (`122:778`, HB-Q1..Q3): the club's one return point on a read-only
 * map, with a pencil-plus button to the add / edit form. No point: the map without a pin (HB-Q2).
 */
export default function ReturnPointPreview({ clubName }: { clubName?: string }) {
  const query = useReturnPoint()

  if (query.isPending) {
    return (
      <div role="status" aria-label="กำลังโหลดจุดรับคืน" className={cardClass('glass', `${MAP_HEIGHT} w-full animate-pulse`)} />
    )
  }
  if (query.isError) return <ErrorState onRetry={() => query.refetch()} />

  const point = query.data
  const subtitle = point ? (point.hours ? `${point.name} · ${point.hours}` : point.name) : 'ยังไม่ได้ตั้งจุดรับคืน'

  return (
    <section aria-labelledby="return-point-preview-title" className={`relative w-full ${MAP_HEIGHT}`}>
      {/* The map bleeds into the page gutter; its faded edges blend into the page. */}
      <div className="absolute inset-y-0 -inset-x-page">
        <Suspense fallback={null}>
          <ReturnPointPreviewMap lat={point?.lat ?? DEFAULT_CENTER.lat} lng={point?.lng ?? DEFAULT_CENTER.lng} />
        </Suspense>
      </div>

      <div className="relative flex items-start gap-3">
        {/* A white halo keeps the text legible where it overlaps busy tiles. */}
        <div className="flex min-w-0 flex-1 flex-col gap-[3px] pt-1.5 [text-shadow:0_0_6px_#fff,0_0_2px_#fff]">
          <h2 id="return-point-preview-title" className="text-[16px] leading-5 font-bold text-text-primary">
            จุดรับคืนอุปกรณ์
          </h2>
          <p className="line-clamp-2 text-meta font-medium break-words text-text-map-subtitle">{subtitle}</p>
        </div>
        <Link
          to={RETURN_POINT_PATH}
          aria-label={point ? 'แก้ไขจุดรับคืน' : 'เพิ่มจุดรับคืน'}
          className={`mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-full bg-white shadow-map-button ${focusRing}`}
        >
          <Icon name="pencilPlus" className="size-[18px] text-brand-blue" />
        </Link>
      </div>

      {/* Pin (`122:814`): the tile's centre sits on the saved point, which is the map's centre. */}
      {point && (
        <div className="pointer-events-none absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-[26px] flex-col items-center gap-1.5">
          <span className="rounded-[17px] bg-white p-1 drop-shadow-map-pin">
            <span className="flex size-11 items-center justify-center rounded-[13px] bg-map-pin-well">
              <Icon name="camera" className="size-6 text-text-primary/60" />
            </span>
          </span>
          {clubName && (
            <span className="max-w-[200px] truncate rounded-[11px] bg-surface-card-near px-[9px] py-1 text-meta text-text-primary drop-shadow-map-label">
              {clubName}
            </span>
          )}
        </div>
      )}

      <a
        href={OSM_ATTRIBUTION_URL}
        target="_blank"
        rel="noreferrer"
        className={`hit-area absolute! right-0 bottom-0 rounded-sm text-micro-xs font-medium text-text-muted ${focusRing}`}
      >
        © OpenStreetMap
      </a>
    </section>
  )
}
