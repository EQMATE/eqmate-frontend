const weekdays = ['จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส', 'อา']

export default function BookingCalendarGrid({
  day,
  capacity,
  onSelect,
  showAvailabilityFor,
}: {
  day: number | undefined
  capacity: (date: number) => number | boolean
  onSelect: (date: number) => void
  showAvailabilityFor?: readonly number[]
}) {
  return (
    <div className="member-booking-calendar" aria-label="ปฏิทินพฤศจิกายน 2026">
      {weekdays.map((name) => (
        <span key={name}>{name}</span>
      ))}
      {Array.from({ length: 30 }, (_, index) => {
        const date = index + 1
        const available = capacity(date)
        const label = available === true ? 'ว่าง' : available ? `ว่าง ${available}` : 'เต็ม'
        return (
          <button
            key={date}
            type="button"
            className={date === 1 ? 'member-booking-first-day' : undefined}
            aria-label={`${date} พฤศจิกายน 2569 ${label}`}
            aria-pressed={day === date}
            onClick={() => onSelect(date)}
          >
            {date}
            <small data-sold-out={!available}>
              {available &&
              showAvailabilityFor &&
              date !== day &&
              !showAvailabilityFor.includes(date)
                ? '–'
                : label}
            </small>
          </button>
        )
      })}
    </div>
  )
}
