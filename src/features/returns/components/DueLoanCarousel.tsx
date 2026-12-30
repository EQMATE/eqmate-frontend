import { awaitingInspection } from '../../borrowing/status-labels'
import MemberOriginLink from '../../../components/member/MemberOriginLink'
import { ArrowRight, ChevronLeft, ChevronRight, Clock, MapPin } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import EquipmentThumb from '../../../components/member/EquipmentThumb'
import StatusBadge from '../../../components/member/StatusBadge'
import type { DueLoan } from '../../borrowing/home-summary'
import { cn } from '../../../utils/cn'
import camera from '../../../assets/member/account/club-camera.svg'

const mapUrl = (place: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`

function LoanSlide({ loan, index, total }: { loan: DueLoan; index: number; total: number }) {
  const dueText = loan.heading.replace('คืน · ', 'ส่ง')
  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={`รายการที่ ${index + 1} จาก ${total}`}
      className="min-w-0 w-full shrink-0 snap-start snap-always bg-white"
    >
      <div className="border-b-2 border-dashed border-[#e3e6ef] px-5 pt-[18px] pb-4">
        <div className="flex items-center justify-between gap-2">
          <span className="min-w-0 truncate text-sm text-ink-muted">
            {loan.club} · {loan.id}
          </span>
          {loan.pendingInspection ||
          loan.countdown.tone === 'danger' ||
          loan.countdown.tone === 'warning' ? (
            <StatusBadge
              {...(loan.pendingInspection
                ? { label: awaitingInspection }
                : loan.countdown)}
              size="md"
            />
          ) : (
            <span className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full bg-accent px-[11px] text-[13px] font-semibold text-white">
              <Clock aria-hidden size={14} />
              {loan.countdown.label.replace(/^เหลืออีก/, 'อีก')}
            </span>
          )}
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-3 text-[27px] leading-10 font-semibold tracking-[-0.02em] min-[375px]:text-[30px]">
          <p>{dueText}</p>
          <p className="whitespace-nowrap">{loan.time} น.</p>
        </div>
      </div>
      <div className="flex flex-col gap-3 px-4 pt-3.5 pb-4">
        {loan.items.map((item) => (
          <div key={item.id} className="flex items-center gap-3.5">
            <EquipmentThumb
              image={item.id === 'EQ-CAM-110' || item.id === 'EQ-CAM-108' ? camera : item.image}
              alt={`ภาพ ${item.name}`}
              className="size-[76px]!"
            />
            <div className="min-w-0 flex-1">
              <p className="text-[17px] leading-[23px] font-semibold">
                {item.name}{' '}
                <span
                  className="whitespace-nowrap text-ink-muted"
                  aria-label={`จำนวน ${item.remaining} ชิ้น`}
                >
                  ×{item.remaining}
                </span>
              </p>
              <a
                href={mapUrl(loan.location)}
                target="_blank"
                rel="noreferrer"
                aria-label={`ดูแผนที่ ${loan.location}`}
                className="tap mt-1 inline-flex min-h-9 max-w-full items-center gap-2 text-sm font-semibold text-accent"
              >
                <MapPin aria-hidden size={16} className="shrink-0" />
                <span className="min-w-0 underline decoration-accent-line underline-offset-4">
                  {loan.location}
                </span>
                <ChevronRight aria-hidden size={15} className="shrink-0" />
              </a>
            </div>
          </div>
        ))}
        <div className="flex items-center gap-2">
          <MemberOriginLink
            to={`/member/borrowings/${loan.id}`}
            state={{ fromHome: true }}
            className="tap grid min-h-[52px] flex-1 place-items-center rounded-full bg-sunken text-center text-sm font-semibold"
          >
            ดูรายละเอียด
          </MemberOriginLink>
          <MemberOriginLink
            to={loan.returnTo}
            state={{ fromHome: true }}
            className="tap flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-full bg-accent px-2 text-center text-sm font-semibold text-white"
          >
            {loan.pendingInspection ? 'ดูใบคืน' : 'คืนของ'}{' '}
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white text-accent">
              <ArrowRight aria-hidden size={15} />
            </span>
          </MemberOriginLink>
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

  useLayoutEffect(() => {
    const element = track.current
    const activeSlide = element?.children[Math.min(current, last)]
    if (!element || !activeSlide || typeof ResizeObserver === 'undefined') return

    const fitSlide = () => {
      element.style.height = `${activeSlide.getBoundingClientRect().height}px`
    }
    fitSlide()
    const observer = new ResizeObserver(fitSlide)
    observer.observe(activeSlide)
    return () => observer.disconnect()
  }, [current, last])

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
      <div className="overflow-hidden rounded-[28px] shadow-[0_14px_34px_#1e286424]">
        <div
          ref={track}
          onScroll={(event) => {
            const { scrollLeft, clientWidth } = event.currentTarget
            if (clientWidth) setCurrent(Math.round(scrollLeft / clientWidth))
          }}
          className="scrollbar-none flex snap-x snap-mandatory items-start overflow-x-auto overflow-y-hidden overscroll-x-contain text-ink"
        >
          {loans.map((loan, index) => (
            <LoanSlide key={loan.id} loan={loan} index={index} total={loans.length} />
          ))}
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
