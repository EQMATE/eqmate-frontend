type PagePlaceholderProps = {
  title: string
  description: string
}

export default function PagePlaceholder({ title, description }: PagePlaceholderProps) {
  return (
    <>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-2 text-slate-700">{description}</p>
      <p className="mt-4 text-slate-600">หน้านี้อยู่ระหว่างพัฒนา</p>
    </>
  )
}
