const dropoffKeyPrefix = 'eqmate-dropoff:'

export type UnitEvidence = {
  equipmentId?: string
  name: string
  code: string
  photos: File[]
  issue?: { note: string; photo?: File; additionalPhotos?: File[] }
}

export type Dropoff = {
  id: string
  requestId: string
  title: string
  location: string
  club: string
  submittedAt: number
  dueAt: number
  units: UnitEvidence[]
  placement: File
  additionalPlacementPhotos?: File[]
}

async function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('eqmate-member-returns', 1)
    open.onupgradeneeded = () => open.result.createObjectStore('dropoffs', { keyPath: 'id' })
    open.onsuccess = () => resolve(open.result)
    open.onerror = () => reject(open.error)
  })
}

export async function findDropoff(id: string): Promise<Dropoff | undefined> {
  const db = await database()
  try {
    return await new Promise<Dropoff | undefined>((resolve, reject) => {
      const read = db.transaction('dropoffs').objectStore('dropoffs').get(id)
      read.onsuccess = () => resolve(read.result)
      read.onerror = () => reject(read.error)
    })
  } finally {
    db.close()
  }
}

export const multiClubDropoffKey = (club: string) => `TX-HK-002:${club}`

export async function submitDropoff(dropoff: Dropoff, receiptKey = dropoff.requestId) {
  const db = await database()
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('dropoffs', 'readwrite')
      const store = tx.objectStore('dropoffs')
      const existing = store.getKey(dropoff.id)
      existing.onsuccess = () => {
        if (existing.result === undefined) store.add(dropoff)
      }
      tx.oncomplete = () => resolve()
      tx.onabort = () => reject(tx.error)
    })
    try {
      localStorage.setItem(dropoffKeyPrefix + receiptKey, dropoff.id)
    } catch {
      // The proof and receipt remain available in IndexedDB.
    }
  } finally {
    db.close()
  }
}

export function pendingDropoffReceipt(requestId: string) {
  try {
    return localStorage.getItem(dropoffKeyPrefix + requestId) ?? undefined
  } catch {
    return undefined
  }
}

export function clearMissingDropoffReceipt(id: string) {
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(dropoffKeyPrefix) && localStorage.getItem(key) === id)
        localStorage.removeItem(key)
    }
  } catch {
    // The storage index may be unavailable.
  }
}
