/**
 * Integration boundary for the staff push notification sent after an automatic no-show release
 * (E2-Q1). MOCK: there is no push service; the mock only records the notice as `pending`, and no UI
 * says anything was sent. A real notifier is passed to `sweepNoShows` (or replaces the default).
 */
export type NoShowNotice = {
  handoverId: string
  code: string
  borrowerName: string
  releasedAt: string
}

export type StaffNotifier = { noShowReleased: (notice: NoShowNotice) => void | Promise<void> }

/** MOCK outbox: notices waiting for a real push service. */
export const mockNotificationOutbox: Array<NoShowNotice & { status: 'pending' }> = []

export const mockStaffNotifier: StaffNotifier = {
  noShowReleased: (notice) => {
    mockNotificationOutbox.push({ ...notice, status: 'pending' })
  },
}
