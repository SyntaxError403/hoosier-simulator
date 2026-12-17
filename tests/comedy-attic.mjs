import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'

// Find the Comedy Attic on the map, check its marquee bill, go upstairs
// and back out to Walnut Street.
const dir = 'reports/comedy-attic'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=metal', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-webgpu'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 760 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => localStorage.setItem('bloomington.solo', 'yes'))
  await page.goto((process.env.BASE_URL || 'http://localhost:5190/') + '?study')
  await page.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, { timeout: 80000 })
  const shot = (name) => page.screenshot({ path: `${dir}/${name}.jpg`, quality: 88 })
  const room = (id) => page.waitForFunction((id) => (walkStudy.diagnostics().roomID ?? null) === id, id)
  await page.click('#map')
  await page.fill('#atlas input', 'Comedy Attic')
  await page.locator('#atlas .places button').first().click()
  await room(null)
  await page.waitForFunction(() => document.getElementById('portal').textContent.startsWith('Enter'))
  await page.waitForTimeout(700)
  await shot('street')
  await page.click('#portal')
  await room('attic')
  await page.waitForFunction(() => walkStudy.venue().name === 'The Comedy Attic')
  await page.waitForTimeout(2500)
  await shot('room')
  assert.equal(await page.evaluate(() => walkStudy.diagnostics().roomID), 'attic')
  await page.click('#portal')
  await room(null)
  assert.deepEqual(errors, [])
  console.log('Comedy Attic · marquee, upstairs room and exit to Walnut')
} finally {
  await browser.close()
}
