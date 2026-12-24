import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useMemberBack } from '../../utils/useMemberBack'
import backIcon from '../../assets/member/detail/Svg.svg'

type MemberFlowHeadingProps = {
  title: string
  subtitle?: string
  backTo: string
  backLabel: string
  backState?: unknown
  onBack?: () => void
  actions?: ReactNode
}

export default function MemberFlowHeading({
  title,
  subtitle = 'Equipment Lending',
  backTo,
  backLabel,
  backState,
  onBack,
  actions,
}: MemberFlowHeadingProps) {
  const back = useMemberBack(backTo, backLabel, backState)
  return (
    <header className="member-flow-heading">
      <Link
        {...(onBack ? { to: backTo, state: backState, 'aria-label': backLabel } : back)}
        onClick={
          onBack
            ? (event) => {
                event.preventDefault()
                onBack()
              }
            : back.onClick
        }
      >
        <img src={backIcon} alt="" />
      </Link>
      <div>
        <h1>{title}</h1>
        <p>EQMATE · {subtitle}</p>
      </div>
      {actions}
    </header>
  )
}
