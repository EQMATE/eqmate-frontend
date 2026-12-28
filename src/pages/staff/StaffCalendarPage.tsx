import { useMemo } from 'react'
import { useHandovers } from '../../features/borrowing/handoverApi'
import CalendarView from '../../features/calendar/components/CalendarView'
import { useEquipmentList } from '../../features/inventory/api'
import { buildCalendarEvents } from '../../services/calendarEvents'

/**
 * Staff calendar (`1:5800`). Composes the borrowing (handover) and inventory (item names) data here
 * because features must not import each other; the derivation lives in services/calendarEvents.ts.
 */
export default function StaffCalendarPage() {
  const handovers = useHandovers()
  const equipment = useEquipmentList()
  const events = useMemo(
    () => (handovers.data ? buildCalendarEvents(handovers.data) : []),
    [handovers.data],
  )
  const items = useMemo(
    () => (equipment.data ?? []).map(({ id, name }) => ({ id, name })),
    [equipment.data],
  )

  return (
    <CalendarView
      loading={handovers.isPending || equipment.isPending}
      failed={handovers.isError || equipment.isError}
      onRetry={() => {
        if (handovers.isError) void handovers.refetch()
        if (equipment.isError) void equipment.refetch()
      }}
      events={events}
      items={items}
    />
  )
}
