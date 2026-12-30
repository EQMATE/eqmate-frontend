import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const origin = process.argv[2] ?? 'http://127.0.0.1:5197'
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ baseURL: origin })
page.setDefaultTimeout(5000)
const errors = []
page.on('pageerror', error => errors.push(error.message))
const see = text => page.getByText(text).first().waitFor()
const button = name => page.getByRole('button', { name }).first()
const goto = path => page.goto(path)
async function responsive() {
  for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 850 })
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), page.url() + ' overflows at ' + width)
  }
}
async function login(role, club) {
  await goto('/member/login?demo=1')
  await page.getByLabel('บัญชีทดสอบ').selectOption(role)
  if (club) await page.locator('select[name=club]').selectOption(club)
  await responsive()
  await button(/CMU Account/).click()
  if (role === 'STAFF' && club === 'ชมรมถ่ายภาพ') await page.getByRole('link', { name: /กลับคิวร่วม/ }).click()
  await page.locator(role === 'MEMBER' ? '.member-home' : '.role-board h1').waitFor()
  await responsive()
}
try {
  const blocked = await browser.newPage({ baseURL: origin, viewport: { width: 320, height: 640 } })
  blocked.setDefaultTimeout(5000)
  blocked.on('pageerror', error => errors.push(error.message))
  await blocked.addInitScript(() => {
    if (!window.name) {
      Object.defineProperty(window, 'sessionStorage', {
        get() { throw new DOMException('Storage access denied', 'SecurityError') },
      })
    }
  })
  for (const path of ['/', '/member/login', '/staff']) {
    await blocked.goto(path)
    await blocked.getByText('เบราว์เซอร์ปิดการจัดเก็บข้อมูล').waitFor()
    assert.equal(await blocked.locator('.role-board').count(), 0)
  }
  await blocked.evaluate(() => { window.name = 'storage-allowed' })
  await blocked.getByRole('button', { name: 'ลองอีกครั้ง' }).click()
  await blocked.getByRole('button', { name: /CMU Account/ }).waitFor()
  await blocked.close()
  console.log('PASS blocked storage, retry and protected route')

  await goto('/member/profile')
  await button(/CMU Account/).click()
  await page.locator('.member-profile').waitFor()
  await page.reload()
  await page.locator('.member-profile').waitFor()
  await goto('/staff')
  await page.locator('.member-home').waitFor()
  await goto('/no-such-page')
  await see('ไม่พบหน้าที่ต้องการ')
  await goto('/member/profile')
  await page.getByLabel('ออกจากบัญชีตัวอย่าง').click()
  await goto('/member/borrowings')
  await button(/CMU Account/).waitFor()
  await button(/CMU Account/).click()
  await page.waitForURL("**/member/borrowings")
  await goto('/member/reliability-score?case=overdue')
  await see('4.8')
  await see('ค้างคืนเกิน 24 ชั่วโมง')
  await see('ไม่สามารถส่งคำขอยืมใหม่ได้')
  console.log('PASS deep links, refresh, role guard, logout, 404, score restriction')

  const club = 'ชมรมดนตรี'
  await goto('/member/clubs/CL-04')
  await button('สมัครเข้าร่วมชมรม').click()
  await button('ยกเลิกคำขอ').click()
  await button('ยืนยันการยกเลิก').click()
  for (const decision of ['ปฏิเสธคำขอ', 'อนุมัติสมาชิก']) {
    await button('สมัครเข้าร่วมชมรม').click()
    const id = await page.getByText(/^CL-04-/).innerText()
    await login('GROUP_ADMIN', club)
    await see(id)
    await button(decision).click()
    await login('MEMBER')
    await goto('/member/clubs/CL-04')
    await see(decision === 'ปฏิเสธคำขอ' ? 'ถูกปฏิเสธ' : 'ชมรมดนตรี · สมาชิก')
  }
  await goto('/member/clubs?mine=1')
  await see(club)
  await goto('/member/clubs/new')
  await page.getByLabel('ชื่อคลับ / องค์กร').fill('ชมรมทดสอบ')
  await page.getByLabel('คำอธิบายคลับ').fill('กิจกรรมของนักศึกษา')
  await button(/ขั้นตอนถัดไป/).click()
  await button('เสร็จสิ้น').click()
  await see('คำขอกำลังรอการอนุมัติ')
  await login('SUPER_ADMIN')
  await button('อนุมัติเปิดชมรม').click()
  await login('GROUP_ADMIN', 'ชมรมทดสอบ')
  await see('สมชาย ใจดี · Group Admin')
  console.log('PASS cancel, reject, reapply, approve, create club, grant Group Admin')

  await login('MEMBER')
  await goto('/member/equipment/EQ-CAM-442/availability')
  await button(/^28 พฤศจิกายน/).click()
  await page.getByLabel(/จำนวนที่ต้องการยืม/).selectOption('2')
  await page.getByLabel(/ชื่อกิจกรรมที่นำ/).fill('บันทึกภาพกิจกรรมทดสอบ')
  await page.getByLabel(/เหตุผลและวัตถุประสงค์/).fill('ใช้งานในกิจกรรมรับน้องของมหาวิทยาลัย')
  await page.locator('.member-booking-terms input').check()
  await button('ส่งคำขอยืม').click()
  await button('ยืนยันส่งคำขอ').click()
  await page.locator('.member-borrow-success').waitFor()
  const id = (await page.locator('body').innerText()).match(/TX-PH-\d+/)?.[0]
  assert.ok(id)
  await login('STAFF', 'ชมรมถ่ายภาพ')
  const card = page.locator('article').filter({ hasText: id })
  await card.getByRole('textbox').fill('อาคารกิจกรรม ชั้น 1')
  await card.getByRole('button', { name: 'อนุมัติ' }).click()
  await card.locator('input[type=file]').setInputFiles('public/icons/icon-192.png')
  await card.getByRole('button', { name: 'ยืนยันส่งมอบ' }).click()
  await card.getByText(/กำลังยืม/).waitFor()
  for (const count of [1, 0]) {
    await card.getByRole('spinbutton').fill('1')
    await card.getByRole('textbox').fill('สภาพปกติ')
    await card.getByRole('button', { name: 'บันทึกรับคืน' }).click()
    await card.getByText('ค้าง ' + count + ' ชิ้น').first().waitFor()
    await login('MEMBER')
    await goto('/member/borrowings/' + id + '/return')
    await see('สภาพปกติ')
    await responsive()
    if (count) await login('STAFF', 'ชมรมถ่ายภาพ')
  }
  assert.deepEqual(errors, [])
  console.log('PASS', id, 'member submission, staff approval, handover, partial return, final return and member inspection')
} catch (error) {
  console.error(page.url(), (await page.locator('body').innerText()).slice(0, 900))
  throw error
} finally {
  await browser.close()
}
