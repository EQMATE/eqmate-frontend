import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const routes = [
  ['', '.member-home'], ['login', '.member-demo-login'], ['equipment', '.member-catalog'],
  ['equipment/EQ-CAM-442', '.member-detail-photo'], ['equipment/EQ-CAM-442/availability', '.member-booking-calendar'],
  ['cart', '.member-booking-content'], ['borrow/form', '.member-catalog-empty'],
  ['borrow/review', '.member-booking-content'], ['borrow/success', '.member-borrow-success'],
  ['borrowings', '.member-current-loans article'], ['activities/ACT-261126-01', '.member-activity-summary'],
  ['borrowings/TX-PH-003', '.member-partial-approval-detail'], ['borrowings/TX-MU-001/edit', '.member-booking-fields'],
  ['borrowings/TX-PH-003/reduce', '[data-reduce]'], ['borrowings/TX-MU-001/cancel', 'dialog[open]'],
  ['borrowings/TX-PH-003/pickup', '.member-pickup-photos'], ['borrowings/TX-PH-003/pickup/receipt', '[data-pickup-receipt]'],
  ['borrowings/TX-PH-003/issue', 'textarea'], ['borrowings/TX-PH-003/issue/status', '.member-score-impact'],
  ['borrowings/TX-PH-003/issue/clarification', 'textarea'], ['borrowings/TX-PH-003/return', '.member-return-totals'],
  ['history', '.member-history-card'], ['returns/RT-PH-003-01', '.member-receipt-title'],
  ['reliability-score', '.member-score-summary'], ['reliability-score/rules', '.member-receipt-facts'],
  ['reliability-score/events/late-return', '.member-score-impact'], ['clubs', '.member-club-card'],
  ['clubs/new', '.member-booking-form'], ['clubs/CL-03', '.member-booking-item'],
  ['notifications', '.member-flow-heading'], ['profile', '.member-profile'],
]

const source = await readFile(new URL('../../src/routes/AppRoutes.tsx', import.meta.url), 'utf8')
const memberRoutes = source.split('path="/member"')[1].split('</Route>')[0]
const patterns = ['', 'login', ...Array.from(memberRoutes.matchAll(/<Route path="([^"]+)"/g), match => match[1])]
const matches = (pattern, path) => pattern.split('/').length === path.split('/').length
  && pattern.split('/').every((part, index) => part.startsWith(':') || part === path.split('/')[index])
const coveredPatterns = routes.map(([path]) => patterns.includes(path) ? path : patterns.find(pattern => matches(pattern, path)))
assert.deepEqual(coveredPatterns.sort(), patterns.sort())

const origin = process.argv[2] ?? 'http://127.0.0.1:5178'
const offline = process.argv.includes('--offline')
const browser = await chromium.launch({ channel: 'chrome' })
const context = await browser.newContext({ baseURL: origin })
const page = await context.newPage()
page.setDefaultTimeout(8000)
const errors = []
page.on('pageerror', error => errors.push(error.message))
page.on('console', message => {
  if (message.type() === 'error') errors.push(message.text())
})
const widths = [320, 390, 429, 768, 1280]
try {
  await page.goto('/member/login')
  await page.getByRole('button', { name: /CMU Account/ }).click()
  await page.locator('.member-home').waitFor()
  if (offline) {
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
    const session = await context.newCDPSession(page)
    await session.send('Network.enable')
    await session.send('Network.setCacheDisabled', { cacheDisabled: true })
    await context.setOffline(true)
  }
  const pickup = { kind: 'pickup', quantities: { 'EQ-CAM-442': 1, 'EQ-SD-005': 1 }, photos: ['data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+X2MsAAAAASUVORK5CYII='] }
  for (const [path, selector] of routes) {
    const changes = path.endsWith('/pickup/receipt') || path.endsWith('/issue') ? [pickup]
        : path.includes('/issue/') ? [pickup, { kind: 'damage-report', equipmentId: 'EQ-CAM-442', note: 'ทดสอบพบอุปกรณ์ชำรุด', photos: [] }]
          : []
    await page.evaluate(entries => {
      sessionStorage.setItem('eqmate-member-request-changes', JSON.stringify({ 'TX-PH-003': entries }))
    }, changes)
    const url = '/member' + (path ? '/' + path : '')
    await page.goto(url)
    await page.locator(selector).first().waitFor({ state: 'attached' })
    assert.equal(page.url(), origin + url)
    await page.evaluate(() => Promise.all([document.fonts.ready, ...Array.from(document.images, image => image.decode())]).then(() => true))
    for (const width of widths) {
      await page.setViewportSize({ width, height: 929 })
      const content = await page.evaluate(() => document.documentElement.scrollWidth)
      assert.ok(content <= width, url + ' overflows at ' + width + 'px, content ' + content)
    }
    console.log('PASS', url)
  }
  assert.deepEqual(errors, [])
  console.log({ offline, routes: routes.length, widths })
} finally {
  await browser.close()
}
