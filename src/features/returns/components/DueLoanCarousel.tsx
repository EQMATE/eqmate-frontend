import { ArrowRight, ChevronLeft, ChevronRight, Map as MapIcon } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import EquipmentThumb from '../../../components/member/EquipmentThumb'
import StatusBadge from '../../../components/member/StatusBadge'
import type { DueLoan } from '../../borrowing/home-summary'
import { cn } from '../../../utils/cn'

const mapUrl = (place: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`

function LoanSlide({ loan, index, total }: { loan: DueLoan; index: number; total: number }) {
  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={`รายการที่ ${index + 1} จาก ${total}`}
      className="w-full shrink-0 snap-start snap-always bg-white"
    >
      <div className="px-5 pt-[18px] pb-[22px] shadow-[0_8px_24px_#1e286414]">
        <div className="flex items-center justify-between gap-2">
          <span className="min-w-0 truncate text-sm text-ink-muted">{loan.title}</span>
          <StatusBadge {...(loan.pendingInspection ? { label: 'รอ Staff ตรวจรับ', tone: 'neutral', icon: 'hourglass' } : loan.countdown)} size="md" />
        </div>
        <div className="mt-3.5 flex items-baseline justify-between gap-3 text-[26px] leading-[1.31] font-medium tracking-[-0.02em]">
          <p>{loan.heading}</p>
          <p className="whitespace-nowrap">{loan.time} น.</p>
        </div>
      </div>
      <div className="flex flex-col gap-3 px-4 pt-3.5 pb-4">
        {loan.items.map((item) => (
          <div key={item.id} className="flex items-center gap-3.5">
            <EquipmentThumb image={item.image} alt={`ภาพ ${item.name}`} />
            <div className="min-w-0 flex-1">
              <p className="text-[17px] leading-[23px] font-semibold">{item.name}</p>
              <p className="mt-1 font-code text-xs leading-[17px] tracking-[0.02em] text-ink-muted">
                {item.codes.map((code) => <span key={code} className="block">{code}</span>)}
              </p>
            </div>
            <span
              aria-label={`จำนวน ${item.remaining} ชิ้น`}
              className="flex h-9 min-w-11 shrink-0 items-center justify-center rounded-full bg-sunken px-2.5 text-lg font-bold"
            >
              ×{item.remaining}
            </span>
          </div>
        ))}
        <div className="flex items-center gap-2">
          <a
            href={mapUrl(loan.location)}
            target="_blank"
            rel="noreferrer"
            aria-label={`ดูแผนที่ ${loan.location}`}
            className="tap flex min-h-11 min-w-0 flex-1 items-center gap-2 text-[13px] leading-[18px] text-ink"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent-strong">
              <MapIcon aria-hidden className="size-4" />
            </span>
            <span className="underline decoration-accent-line underline-offset-[3px]">{loan.location}</span>
          </a>
          <Link
            to={loan.returnTo}
            state={{ fromHome: true }}
            className="tap flex h-12 shrink-0 items-center gap-1.5 rounded-full bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-strong"
          >
            {loan.pendingInspection ? 'รอตรวจรับ · ใบคืน' : 'ใบคืน'} <ArrowRight aria-hidden className="size-[15px]" strokeWidth={2.2} />
          </Link>
        </div>
      </div>
    </div>
  )
}

/** Swipeable "อุปกรณ์ที่ยืม" cards, most urgent first (R3Main carousel). */
export default function DueLoanCarousel({ loans }: { loans: DueLoan[] }) {
  const track = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState(0)
  const last = loans.length - 1

  function go(index: number) {
    const element = track.current
    if (!element) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    element.scrollTo?.({ left: index * element.clientWidth, behavior: reduce ? 'auto' : 'smooth' })
    setCurrent(index)
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="อุปกรณ์ที่ต้องคืน เรียงจากเร่งด่วนที่สุด"
      className="flex flex-col gap-1.5 motion-safe:animate-rise"
    >
      <div className="overflow-hidden rounded-hero shadow-hero">
        <div
          ref={track}
          onScroll={(event) => {
            const { scrollLeft, clientWidth } = event.currentTarget
            if (clientWidth) setCurrent(Math.round(scrollLeft / clientWidth))
          }}
          className="scrollbar-none flex snap-x snap-mandatory items-stretch overflow-x-auto overscroll-x-contain text-ink"
        >
          {loans.map((loan, index) => <LoanSlide key={loan.id} loan={loan} index={index} total={loans.length} />)}
        </div>
      </div>
      {loans.length > 1 && (
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center">
            {loans.map((loan, index) => (
              <button
                key={loan.id}
                type="button"
                aria-label={`ไปที่รายการที่ ${index + 1}`}
                aria-current={index === current ? 'true' : undefined}
                onClick={() => go(index)}
                className="flex h-11 w-9 items-center justify-center"
              >
                <span
                  className={cn(
                    'block h-2 rounded-full bg-accent transition-[width,opacity] motion-reduce:transition-none',
                    index === current ? 'w-6' : 'w-2 opacity-25',
                  )}
                />
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="รายการก่อนหน้า"
              disabled={current === 0}
              onClick={() => go(current - 1)}
              className="tap flex size-12 items-center justify-center rounded-full bg-frost text-ink disabled:cursor-default disabled:opacity-45"
            >
              <ChevronLeft aria-hidden className="size-[18px]" strokeWidth={2.2} />
            </button>
            <button
              type="button"
              aria-label="รายการถัดไป"
              disabled={current === last}
              onClick={() => go(current + 1)}
              className="tap flex size-12 items-center justify-center rounded-full bg-accent text-white disabled:cursor-default disabled:opacity-45"
            >
              <ChevronRight aria-hidden className="size-[18px]" strokeWidth={2.2} />
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
