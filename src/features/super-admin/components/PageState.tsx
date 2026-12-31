const cardClass = 'rounded-[14px] border border-sa-line bg-white'

export function PageLoading() {
  return (
    <div role="status" className="grid gap-4">
      <span className="sr-only">กำลังโหลด…</span>
      {[0, 1].map((key) => (
        <div
          key={key}
          aria-hidden="true"
          className={`${cardClass} h-[274px] motion-safe:animate-pulse`}
        />
      ))}
    </div>
  )
}

export function PageError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className={`${cardClass} flex flex-col items-center gap-4 px-6 py-12`}>
      <p className="text-[15px]">โหลดข้อมูลไม่สำเร็จ</p>
      <button
        type="button"
        onClick={onRetry}
        className="h-11 rounded-[10px] bg-sa-primary px-5 text-[15px] font-semibold text-white hover:brightness-92"
      >
        ลองอีกครั้ง
      </button>
    </div>
  )
}
