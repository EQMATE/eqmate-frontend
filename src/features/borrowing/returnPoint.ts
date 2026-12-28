import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

/** The club's one place for returning equipment (`80:538`). */
export type ReturnPoint = {
  name: string
  note: string
  hours: string
  lat: number
  lng: number
  /** Local object URLs; the first one is the cover. */
  photos: string[]
}

export const RETURN_POINT_PATH = '/staff/returns/point'

export type LatLng = { lat: number; lng: number }

/** The frame's sample coordinates (`80:585`): the first map view when no return point is saved. */
export const DEFAULT_CENTER: LatLng = { lat: 18.7961, lng: 98.9525 }

/** OpenStreetMap tiles need this credit wherever a map is shown (kept free of Leaflet so pages can import it). */
export const OSM_ATTRIBUTION_URL = 'https://www.openstreetmap.org/copyright'
export const MAX_RETURN_POINT_PHOTOS = 5

const KEY = ['borrowing', 'return-point'] as const

/** MOCK: held in memory like the other staff records, so a reload clears it. No backend yet. */
let stored: ReturnPoint | null = null

export function resetReturnPoint(): void {
  stored = null
}

export function useReturnPoint() {
  return useQuery({ queryKey: KEY, queryFn: async () => stored })
}

export function useSaveReturnPoint() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (point: ReturnPoint) => {
      // A removed photo is released only now, so discarding the form never breaks the saved one.
      stored?.photos
        .filter((photo) => !point.photos.includes(photo))
        .forEach((photo) => URL.revokeObjectURL(photo))
      stored = point
      return point
    },
    onSuccess: (point) => client.setQueryData(KEY, point),
  })
}
