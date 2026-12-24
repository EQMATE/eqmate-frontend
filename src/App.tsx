import { BrowserRouter } from 'react-router-dom'
import AppProviders from './app/providers'
import AppRoutes from './routes/AppRoutes'

export default function App() {
  try {
    sessionStorage.getItem('eqmate-role')
  } catch {
    return (
      <main className="mx-auto grid min-h-dvh max-w-md content-center gap-4 p-6">
        <h1 className="text-xl font-semibold" role="alert">
          เบราว์เซอร์ปิดการจัดเก็บข้อมูล
        </h1>
        <p>EQmate ใช้พื้นที่จัดเก็บในแท็บนี้เพื่อจำบัญชีทดสอบและรายการยืม กรุณาอนุญาตให้เว็บไซต์จัดเก็บข้อมูลแล้วลองอีกครั้ง</p>
        <button
          className="rounded-xl bg-brand-indigo p-3 text-white"
          onClick={() => window.location.reload()}
        >
          ลองอีกครั้ง
        </button>
      </main>
    )
  }

  return (
    <AppProviders>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProviders>
  )
}
