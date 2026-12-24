import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import BackHeader from '../../../components/common/BackHeader'
import Button from '../../../components/ui/Button'
import { cardClass } from '../../../components/ui/card'
import { EmptyState, ErrorState, LoadingState } from '../../../components/common/States'
import { HANDOVER_LIST } from '../handover'
import { useHandover } from '../handoverApi'
import type { Handover } from '../handoverTypes'

type HandoverScreenProps = {
  id: string
  title: string
  subtitle: (handover: Handover) => string
  fallback?: string
  children: (handover: Handover) => ReactNode
}

/** Shared frame of the single-handover screens: back header + loading / error / not-found states. */
export default function HandoverScreen({
  id,
  title,
  subtitle,
  fallback = HANDOVER_LIST,
  children,
}: HandoverScreenProps) {
  const navigate = useNavigate()
  const query = useHandover(id)
  const handover = query.data

  return (
    <>
      <BackHeader
        title={title}
        fallback={fallback}
        subtitle={handover ? subtitle(handover) : undefined}
      />
      <main className="page-box flex flex-col gap-3.5 pt-4 pb-6">
        {query.isPending ? (
          <LoadingState count={3} itemClassName="h-[140px] w-full" className="gap-3.5" />
        ) : query.isError ? (
          <ErrorState onRetry={() => query.refetch()} />
        ) : handover ? (
          children(handover)
        ) : (
          <EmptyState
            message="ไม่พบรายการส่งมอบนี้"
            action={{ label: 'กลับคิวรอส่งมอบ', onClick: () => navigate(HANDOVER_LIST) }}
          />
        )}
      </main>
    </>
  )
}

/** Shown when a screen does not apply to the record's current status. */
export function StatusNotice({
  message,
  action,
  to,
}: {
  message: string
  action: string
  to: string
}) {
  return (
    <div
      className={cardClass(
        'glass',
        'flex w-full flex-col items-center gap-3 px-5 py-6 text-center',
      )}
    >
      <p role="status" className="text-body text-text-muted">
        {message}
      </p>
      <Button size="sm" to={to}>
        {action}
      </Button>
    </div>
  )
}
