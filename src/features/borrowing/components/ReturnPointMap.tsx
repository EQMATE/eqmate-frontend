import L from 'leaflet'
import { useEffect, useRef } from 'react'
import 'leaflet/dist/leaflet.css'
import pinUrl from '../../../assets/staff-icons/map-pin.svg'
import Icon from '../../../components/ui/Icon'

export type LatLng = { lat: number; lng: number }

/** The frame's sample coordinates (`80:585`); only the first view of an empty form. */
const DEFAULT_CENTER: LatLng = { lat: 18.7961, lng: 98.9525 }

const pinIcon = L.icon({ iconUrl: pinUrl, iconSize: [28, 36], iconAnchor: [14, 36] })

type ReturnPointMapProps = { value: LatLng | null; onChange: (value: LatLng) => void }

/** Tap or drag to set the pin (`80:557`). Tiles come from OpenStreetMap, so they need a connection. */
export default function ReturnPointMap({ value, onChange }: ReturnPointMapProps) {
  const holder = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map>(null)
  const marker = useRef<L.Marker>(null)
  const initial = useRef(value)
  const change = useRef(onChange)

  useEffect(() => {
    change.current = onChange
  })

  useEffect(() => {
    const created = L.map(holder.current!, { zoomControl: false }).setView(
      initial.current ?? DEFAULT_CENTER,
      16,
    )
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(created)
    created.on('click', (event) => change.current(event.latlng.wrap()))
    map.current = created
    return () => {
      created.remove()
      map.current = null
      marker.current = null
    }
  }, [])

  useEffect(() => {
    if (!map.current || !value) return
    if (!marker.current) {
      marker.current = L.marker(value, { icon: pinIcon, draggable: true, alt: 'หมุดจุดรับคืน' }).addTo(
        map.current,
      )
      marker.current.on('dragend', () => change.current(marker.current!.getLatLng().wrap()))
    } else {
      marker.current.setLatLng(value)
    }
    if (!map.current.getBounds().contains(value)) map.current.panTo(value)
  }, [value])

  return (
    <div className="relative size-full">
      {/* `isolate` keeps Leaflet's high z-indexes below dialogs, the toast and the page chrome. */}
      <div ref={holder} role="application" aria-label="แผนที่จุดรับคืน" className="isolate size-full" />
      {/* Own buttons (`80:571`, `80:574`): 30 px circles with 44 px touch targets. */}
      <div className="absolute right-[3px] bottom-4 z-10 flex flex-col">
        <ZoomButton label="ซูมเข้า" icon="plus" onClick={() => map.current?.zoomIn()} />
        <ZoomButton label="ซูมออก" icon="minus" onClick={() => map.current?.zoomOut()} />
      </div>
    </div>
  )
}

function ZoomButton({
  label,
  icon,
  onClick,
}: {
  label: string
  icon: 'plus' | 'minus'
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="group flex size-11 items-center justify-center outline-none"
    >
      <span className="flex size-[30px] items-center justify-center rounded-full bg-white text-brand-primary shadow-card-soft group-focus-visible:outline-2 group-focus-visible:outline-brand-primary">
        <Icon name={icon} className="size-3.5" />
      </span>
    </button>
  )
}
