interface PolicyToggleRowProps {
  label: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
}

export default function PolicyToggleRow({
  label,
  description,
  checked,
  onChange,
  disabled = false,
}: PolicyToggleRowProps) {
  return (
    <div className="flex min-h-[68px] items-center justify-between gap-3 border-b border-slate-100 py-3 last:border-0">
      <div>
        <p className="font-semibold text-slate-800">{label}</p>
        <p className="mt-0.5 text-xs text-slate-500">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-label={label}
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative flex h-11 w-14 shrink-0 items-center rounded-full px-1 transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-70 ${checked ? 'bg-gradient-to-r from-[#5B6AF0] to-[#7C6EF7]' : 'bg-slate-300'}`}
      >
        <span
          className={`h-6 w-6 rounded-full bg-white shadow-sm transition-transform ${checked ? 'translate-x-6' : 'translate-x-0'}`}
        />
      </button>
    </div>
  )
}
