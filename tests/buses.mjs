import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { busPins } from '../src/busStops.ts'
const browser = await chromium.launch({
  args: [
    '--use-gl=angle',
    '--use-angle=metal',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--enable-unsafe-webgpu',
  ],
})
const base = process.env.BASE_URL || 'http://127.0.0.1:4190/'
const gpu = process.argv[2] || 'auto'
const dir = 'reports/buses'
await mkdir(dir, { recursive: true })
try {
  const p = await browser.newPage({ viewport: { width: 1072, height: 692 }, hasTouch: true })
  const errors = []
  p.on('pageerror', (e) => {
    console.error(e)
    errors.push(e.message)
  })
  await p.addInitScript(() => localStorage.setItem('bloomington.solo', 'yes'))
  await p.goto(base + '?study&place=BUS&gpu=' + gpu)
  const snap = async (id) => p.screenshot({ path: dir + '/' + gpu + '-' + id + '.jpg', quality: 88 })
  const position = () => p.evaluate(() => window.walkStudy.diagnostics().position)
  const stop = (i) =>
    p.waitForFunction(
      (name) => document.querySelector('#busRide span')?.textContent === 'At ' + name,
      busPins[i].stop,
      { timeout: 6000 },
    )
  await p.waitForFunction(() => window.walkStudy && document.getElementById('boot').hidden, null, {
    timeout: 65000,
  })
  p.setDefaultTimeout(6000)
  const enter = p.locator('#boardBus')
  await enter.waitFor()
  await snap('stop')
  await p.keyboard.press('q')
  await stop(0)
  const start = await position()
  await p.locator('#busSpeed').click()
  await p.locator('#busSpeed').click()
  await p.waitForFunction((z) => window.walkStudy.diagnostics().position[2] < z - 5, start[2], {
    timeout: 14000,
  })
  await snap('ride')
  await p.locator('#busNext').click()
  await stop(1)
  await p.keyboard.press('Escape')
  await enter.waitFor()
  const [x, , z] = await position()
  assert(Math.hypot(x - busPins[1].view[0], z - busPins[1].view[1]) < 0.5)
  await p.locator('#map').click()
  await p.fill('#atlas input', 'Campus bus')
  const results = p.locator('#atlas .places button')
  assert.equal(await results.count(), 12)
  await results.filter({ hasText: 'Cox Arboretum' }).first().click()
  await enter.waitFor()
  await p.setViewportSize({ width: 390, height: 810 })
  await enter.tap()
  await stop(7)
  await snap('portrait')
  assert(await p.locator('#busRide').evaluate((el) => el.scrollWidth <= el.clientWidth))
  await p.locator('#busNext').tap()
  await stop(8)
  await p.locator('#busExit').tap()
  await enter.waitFor()
  assert.equal(await p.locator('#busRide').isVisible(), false)
  assert.deepEqual(errors, [])
  console.log('Campus bus boarding, motion, both routes, map, curb exit and touch passed.')
} finally {
  await browser.close()
}
