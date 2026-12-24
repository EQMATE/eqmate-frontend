import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { OSM_ATTRIBUTION_URL, type LatLng } from './returnPoint'

export { DEFAULT_CENTER, type LatLng } from './returnPoint'

const DEFAULT_ZOOM = 16

/** One Leaflet map with OpenStreetMap tiles (network needed; tiles are not precached). */
export function createOsmMap(
  holder: HTMLElement,
  center: LatLng,
  options: L.MapOptions & { attribution?: boolean } = {},
): L.Map {
  const { attribution = true, ...mapOptions } = options
  const map = L.map(holder, { zoomControl: false, attributionControl: attribution, ...mapOptions }).setView(
    center,
    DEFAULT_ZOOM,
  )
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: `&copy; <a href="${OSM_ATTRIBUTION_URL}">OpenStreetMap</a>`,
  }).addTo(map)
  return map
}
