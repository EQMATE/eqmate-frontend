import type L from 'leaflet'
import { useEffect, useRef } from 'react'
import { createOsmMap, type LatLng } from '../osmMap'

/**
 * Soft edges (`122:780` Soft Edge Mask): the tiles fade out towards every side. One radial gradient keeps it
 * simple (no `mask-composite`, whose prefixed and standard values conflict when both are set).
 */
const softEdges = 'radial-gradient(ellipse 52% 54% at 50% 52%, #000 45%, transparent 100%)'

/**
 * Read-only Leaflet preview for the dashboard map card: no drag, zoom, keyboard or tap, so the page
 * scrolls over it (no `leaflet-touch-*` classes, which set `touch-action: none`). Decorative: the card's
 * subtitle carries the information. Loaded lazily so Leaflet is fetched after the dashboard renders.
 */
export default function ReturnPointPreviewMap({ lat, lng }: LatLng) {
  const holder = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map>(null)
  const initial = useRef({ lat, lng })

  useEffect(() => {
    const created = createOsmMap(holder.current!, initial.current, {
      // The card renders its own attribution, outside the faded edges.
      attribution: false,
      dragging: false,
      touchZoom: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      boxZoom: false,
      keyboard: false,
    })
    map.current = created
    return () => {
      created.remove()
      map.current = null
    }
  }, [])

  useEffect(() => {
    map.current?.setView({ lat, lng }, map.current.getZoom(), { animate: false })
  }, [lat, lng])

  return (
    // `isolate` keeps Leaflet's z-indexes below the header, the navbar, dialogs and the toast.
    <div
      aria-hidden="true"
      className="pointer-events-none isolate size-full"
      style={{ maskImage: softEdges, WebkitMaskImage: softEdges }}
    >
      <div ref={holder} className="size-full bg-transparent!" />
    </div>
  )
}
