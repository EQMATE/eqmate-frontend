import type { ComponentProps } from 'react'
import { Check } from 'lucide-react'

export default function CartCheckbox(props: ComponentProps<'input'>) {
  return (
    <span className="relative grid size-6 shrink-0 place-items-center">
      <input
        {...props}
        type="checkbox"
        className="peer absolute inset-0 size-6 cursor-pointer opacity-0"
      />
      <span
        aria-hidden
        className="pointer-events-none grid size-6 place-items-center rounded-[8px] border-2 border-[#e3e7f1] bg-white text-transparent peer-checked:border-accent peer-checked:bg-accent peer-checked:text-white peer-indeterminate:border-accent peer-indeterminate:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent"
      >
        <Check size={14} strokeWidth={3.2} />
      </span>
      <span
        aria-hidden
        className="pointer-events-none absolute hidden h-0.5 w-2 rounded bg-white peer-indeterminate:block"
      />
    </span>
  )
}
