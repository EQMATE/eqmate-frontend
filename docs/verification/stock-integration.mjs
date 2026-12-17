import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ baseURL: process.argv[2] ?? 'http://127.0.0.1:5198' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.setDefaultTimeout(10000)
  async function login(club) {
    await page.goto('/member/login')
    await page.getByLabel('บัญชีทดสอบ').selectOption('STAFF')
    await page.locator('select[name=club]').selectOption(club)
    await page.getByRole('button', { name: /CMU Account/ }).click()
    await page.locator('.role-board h1').waitFor()
  }
  await login('ชมรมถ่ายภาพ')
  await page.getByRole('link', { name: /เปิดแดชบอร์ด/ }).click()
  await page.waitForURL('**/staff/dashboard')
  for (const path of ['dashboard', 'requests', 'handovers', 'returns', 'stock', 'calendar', 'stock/statistics', 'stock/movements']) {
    await page.goto('/staff/' + path)
    await page.locator('nav[data-variant] a[aria-current=page]').waitFor()
    assert.equal(new URL(page.url()).pathname, '/staff/' + path)
    for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440]) {
      await page.setViewportSize({width, height: 850})
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path + ' overflow ' + width)
    }
    console.log('PASS', path)
  }
  await page.getByRole('link', { name: /กลับคิวร่วม/ }).click()
  await page.locator('.role-board h1').waitFor()
  await login('ชมรมดนตรี')
  await page.goto('/staff/stock')
  await page.locator('.role-board h1').waitFor()
  assert.equal(new URL(page.url()).pathname, '/staff')
  assert.equal(await page.getByRole('link', { name: /เปิดแดชบอร์ด/ }).count(), 0)
  assert.deepEqual(errors, [])
  console.log('PASS club isolation')
} finally {
  await browser.close()
}
