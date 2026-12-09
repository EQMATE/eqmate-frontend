import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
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

export default function MemberFlowHeading({ title, subtitle = 'Equipment Lending', backTo, backLabel, backState, onBack, actions }: MemberFlowHeadingProps) {
  return (
    <header className="member-flow-heading">
      <Link to={backTo} state={backState} aria-label={backLabel} onClick={onBack ? (event) => {
        event.preventDefault()
        onBack()
      } : undefined}><img src={backIcon} alt="" /></Link>
      <div><h1>{title}</h1><p>EQMATE · {subtitle}</p></div>
      {actions}
    </header>
  )
}
