import { History, Hourglass, Package, ShieldCheck, Undo2 } from 'lucide-react'
import { cancellationHistoryFilter, returnHistory } from '../../returns/return-history'
import { isScoreRestricted, type ScoreCase, type ScoreEvent } from '../score-data'
import {
  EventLead,
  ScoreAction,
  ScoreChip,
  ScoreFacts,
  ScoreHeadline,
  ScoreHero,
  ScoreNote,
  ScorePanel,
  ScoreRowLink,
  ScoreStrip,
  type ScoreFact,
  type StripCell,
} from './ScoreParts'

type Props = { event: ScoreEvent; model: ScoreCase; scenario: string | null; query: string }

/** One score event: a changed score leads with the score, an unchanged one with what happened. */
export default function ScoreEventDetail({ event, model, scenario, query }: Props) {
  const blocked = event.blocked ?? isScoreRestricted(model)
  const permission: StripCell = {
    label: 'สิทธิ์การยืม',
    value: blocked ? 'ระงับสิทธิ์' : 'ใช้งานได้',
    tone: blocked ? 'down' : 'up',
  }
  const permissionText = blocked ? 'ไม่สามารถส่งคำขอยืมใหม่ได้' : 'ส่งคำขอยืมใหม่ได้ตามปกติ'
  const outcome =
    event.outcome === 'confirmed-severe' && scenario === 'compensation-verified'
      ? 'compensation-verified'
      : event.outcome
  const outcomeAction = outcome && (
    <ScoreAction
      to={`/member/borrowings/${event.reference}/issue/status?case=${outcome}`}
      state={{ scoreCase: scenario }}
    >
      ดูผลการตรวจสอบ
    </ScoreAction>
  )

  if (event.before === undefined) {
    const warning = event.pickupWarning
    const warned = event.impact === 'เตือน'
    const unchanged: StripCell = { label: 'คะแนนเท่าเดิม', value: event.after.toFixed(1) }
    const lead = warning
      ? { image: warning.image, title: `คุณไม่ได้มารับ${warning.shortName}` }
      : {
          icon: warned || event.pending ? Package : event.outcome ? ShieldCheck : Undo2,
          title: event.title,
        }
    return (
      <>
        <EventLead
          {...lead}
          chip={
            warned ? (
              <ScoreChip tone="warning">ตักเตือนครั้งแรก</ScoreChip>
            ) : event.pending ? (
              <ScoreChip tone="warning" icon={Hourglass}>
                รอผล
              </ScoreChip>
            ) : (
              <ScoreChip tone="up">ไม่หักคะแนน</ScoreChip>
            )
          }
          lines={
            warned
              ? [blocked ? 'ครั้งนี้ไม่หักคะแนน' : 'ครั้งนี้ไม่หักคะแนน และยังยืมได้ตามปกติ']
              : event.detail.split(' · ')
          }
          cells={[
            unchanged,
            permission,
            warned
              ? { label: 'ถ้าซ้ำใน 90 วัน', value: '−0.2', tone: 'down' }
              : event.pending
                ? { label: 'ครั้งนี้', value: 'ยังไม่หัก', tone: 'warning' }
                : { label: 'ครั้งนี้', value: 'ไม่หัก', tone: 'up' },
          ]}
        />
        <ScorePanel title="รายละเอียด">
          <ScoreFacts
            facts={
              warning
                ? [
                    ['อุปกรณ์', warning.equipment],
                    ['คำขอ', `${event.reference} · ${warning.club}`],
                    ['กำหนดรับ', warning.scheduled],
                  ]
                : [
                    ['เลขคำขอยืม', event.reference],
                    ['วันที่', event.date],
                    ...(event.tag && !event.detail.includes(event.tag)
                      ? [['การทบทวน', event.tag] as const]
                      : []),
                  ]
            }
          />
          {(warning || event.notes) && (
            <div className="border-t border-[#edf0f7] pt-2.5 pb-0.5 text-[13px] leading-5 text-[#5b6478]">
              {warning ? (
                <>
                  <p>{warning.check}</p>
                  <p>{warning.released} · บันทึกเหตุการณ์แล้ว</p>
                </>
              ) : (
                event.notes?.map((note) => <p key={note}>{note}</p>)
              )}
            </div>
          )}
        </ScorePanel>
        {warning && (
          <ScoreAction to={`/member/borrowings/${event.reference}?case=${warning.requestCase}`}>
            ดูคำขอ
          </ScoreAction>
        )}
        {outcomeAction}
      </>
    )
  }

  const up = event.impact.startsWith('+')
  const late =
    event.id === 'late-return'
      ? returnHistory.find((record) => record.requestId === event.reference)
      : undefined
  const [title, rest] = event.headline ?? [event.title, '']
  const facts: ScoreFact[] = [
    ...(event.reference.startsWith('ครบรอบ') ? [] : [['เลขคำขอยืม', event.reference] as const]),
    ...(late
      ? ([
          ['กำหนดคืน', late.due],
          ['คืนชิ้นสุดท้าย', late.returnedAt],
          ['คืนช้า', event.detail.replace('คืนช้า ', '')],
        ] as const)
      : [
          [up ? 'วันที่' : 'วันที่เกิดเหตุ', event.date] as const,
          ...(event.facts ?? [['สาเหตุ', event.detail] as const]),
        ]),
    ['สถานะ', up ? 'บันทึกแล้ว' : 'หักคะแนนแล้ว'],
  ]
  const rule = late
    ? 'เกิน 24 ชม. แต่ไม่เกิน 72 ชม. หัก 0.5 คะแนนต่อรายการยืม โดยใช้เวลาคืนของชิ้นที่ล่าช้าที่สุด'
    : event.rule

  return (
    <>
      <ScoreChangeHero event={event} before={event.before} permission={permission} />
      <ScoreHeadline title={title} rest={rest} detail={permissionText} />
      <ScorePanel>
        <ScoreFacts facts={facts} />
        {rule && (
          <ScoreNote label="เกณฑ์ที่ใช้" tone="down">
            {rule}
          </ScoreNote>
        )}
      </ScorePanel>
      {event.id === 'no-show-repeat' && (
        <>
          <div className="rounded-[26px] bg-white px-[18px] py-1">
            <ScoreRowLink
              icon={History}
              to={`/member/history?${new URLSearchParams({ case: 'repeat-no-show', filter: cancellationHistoryFilter })}`}
            >
              ดูประวัติการยกเลิก
            </ScoreRowLink>
          </div>
          <ScoreAction to={`/member/borrowings/${event.reference}?case=repeat-no-show`}>
            ดูคำขอ
          </ScoreAction>
        </>
      )}
      {late && (
        <ScoreAction to={`/member/borrowings/${late.requestId}${query}`}>
          ดูรายละเอียดการยืม
        </ScoreAction>
      )}
      {outcomeAction}
    </>
  )
}

export function ScoreChangeHero({
  event,
  before,
  permission,
}: {
  event: ScoreEvent
  before: number
  permission: StripCell
}) {
  const tone = event.impact.startsWith('+') ? 'up' : 'down'
  return (
    <ScoreHero
      label="คะแนนหลังปรับ"
      score={event.after}
      chip={
        <ScoreChip tone={tone}>
          {tone === 'up' ? 'เพิ่ม' : 'หัก'} {event.impact.slice(1)} คะแนน
        </ScoreChip>
      }
    >
      <ScoreStrip
        cells={[
          { label: 'ก่อนหน้านี้', value: before.toFixed(1) },
          { label: 'ครั้งนี้', value: event.impact, tone },
          permission,
        ]}
      />
    </ScoreHero>
  )
}
