import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'

const mobile = process.argv[2] === 'mobile'
const base = process.env.BASE_URL || 'http://127.0.0.1:4190/'
const dir = 'reports/interiors/' + (mobile ? 'phone' : 'desktop')
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({
  args: [
    '--use-gl=angle',
    '--use-angle=metal',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--enable-unsafe-webgpu',
  ],
})
const page = await browser.newPage(
  mobile
    ? {
        isMobile: true,
        hasTouch: true,
        viewport: { width: 402, height: 840 },
        screen: { width: 402, height: 874 },
        deviceScaleFactor: 3,
      }
    : { viewport: { width: 1280, height: 780 } },
)
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 240))
})
const press = (selector) => (mobile ? page.tap(selector) : page.click(selector))
const state = () => page.evaluate(() => walkStudy.diagnostics())
import { fourthPins } from '../src/fourthSites.ts'
try {
  await page.addInitScript(() => localStorage.setItem('bloomington.solo', 'yes'))
  await page.goto(base + '?study&place=FOURTH&gpu=' + (mobile ? 'gl' : 'auto'))
  await page.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, {
    timeout: 70000,
  })
  await page.waitForTimeout(1800)
  for (const p of fourthPins.slice().reverse()) {
    if (p.id !== 'FOURTH') await page.evaluate((view) => walkStudy.inspection(...view), p.view)
    await page.waitForTimeout(480)
    await page.waitForFunction((name) => document.querySelector('#place')?.textContent === name, p.name, {
      timeout: 5000,
    })
    const d = await state()
    console.log(
      p.id,
      d.position,
      d.backend,
      d.resources.graphicsMB,
      await page.locator('#place').textContent(),
    )
    await page.screenshot({ path: dir + '/fourth-' + p.id + '.jpg', scale: 'css', quality: 90 })
  }
  await press('#map')
  await page.fill('#atlas input', 'fourth street')
  const places = await page.locator('#atlas .places button').allTextContents()
  for (const p of fourthPins)
    assert.ok(
      places.some((l) => l.includes(p.name)),
      p.name,
    )
  await page.locator('#atlas .places button').filter({ hasText: 'Siam House' }).first().click()
  await page.waitForSelector('#atlas', { state: 'hidden' })
  await page.waitForFunction(() => document.querySelector('#place')?.textContent === 'Siam House')
  await page.evaluate(() => walkStudy.shot(14))
  await page.waitForTimeout(1500)
  for (const [x, z, a] of [
    [35.2, -1.13, 82],
    [120, 0, 90],
    [151, 30, 232],
  ]) {
    await page.evaluate((p) => walkStudy.inspection(...p), [x, z, a, 3])
    await page.waitForTimeout(680)
    await page.screenshot({ path: dir + '/woods-' + x + '.jpg', scale: 'css', quality: 90 })
  }
  assert.deepEqual(errors, [])
} finally {
  console.log(errors)
  await browser.close()
}
