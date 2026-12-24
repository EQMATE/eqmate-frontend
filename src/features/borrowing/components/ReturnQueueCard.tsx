import { Link } from 'react-router-dom'
import Avatar from '../../../components/ui/Avatar'
import { cardClass } from '../../../components/ui/card'
import { returnDetailPath } from '../returns'
import type { ReturnToday } from '../types'

export default function ReturnQueueCard({ item }: { item: ReturnToday }) {
  return (
    <Link
      to={returnDetailPath(item.id)}
      className={cardClass(
        'tinted',
        'flex h-[69px] w-full max-w-content-w items-start pt-4 pl-[14px] focus-visible:outline-2 focus-visible:outline-brand-primary',
      )}
    >
      <Avatar name={item.borrowerName} />
      <p className="mt-[3px] ml-4 min-w-0 flex-1 truncate text-body-strong text-text-primary">
        {item.borrowerName}
      </p>
      <span className="mt-[3px] flex w-[75px] shrink-0 flex-col items-center">
        <span className="text-body-strong text-brand-blue">{item.time} น.</span>
        <span className="mt-2.5 text-meta text-text-primary">จัดการ</span>
      </span>
    </Link>
  )
}
