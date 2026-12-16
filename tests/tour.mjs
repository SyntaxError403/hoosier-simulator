import { randomBytes } from 'node:crypto'
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { stops, driveCurve, shuttlePaths } from '../src/vehicleRoutes.ts'
const base = process.env.BASE_URL || 'http://127.0.0.1:4190/'
const out = 'reports/tour'
await mkdir(out, { recursive: true })
const gpu = process.argv[2] || 'auto'
const browser = await chromium.launch({
  args: [
    '--use-gl=angle',
    '--use-angle=metal',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--enable-unsafe-webgpu',
  ],
})
const errors = []
try {
  const p = await browser.newPage({ viewport: { width: 1190, height: 720 }, deviceScaleFactor: 1.25 })
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log('error', e.message.slice(0, 150))
  })
  p.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text().slice(0, 175))
      console.log(errors.at(-1))
    }
  })
  await p.goto(base + '?study&studyRealm=' + randomBytes(8).toString('hex') + '&gpu=' + gpu, { timeout: 75000 })
  await p.waitForFunction(() => window.walkStudy && document.getElementById('boot').hidden, null, {
    timeout: 70000,
  })
  const snap = async (name) => {
    await p.waitForTimeout(720)
    await p.screenshot({ path: out + '/' + name + '-' + gpu + '.jpg', quality: 94, scale: 'css' })
  }
  await snap('gates')
  await p.evaluate(() => walkStudy.inspection(-16.5, 0.1, 225, -7))
  await snap('park')
  await p.keyboard.press('e')
  await snap('menu')
  await p.locator('#tourStops button').nth(1).click()
  await p.waitForFunction(() => walkStudy.tour.position > 21)
  await p.click('#tourPlay')
  await snap('ride')
  const position = () => p.evaluate(() => walkStudy.tour.position)
  const at = await position()
  await p.mouse.move(280, 235)
  await p.mouse.down()
  await p.mouse.move(784, 192, { steps: 6 })
  await p.mouse.up()
  await snap('look')
  assert.equal(at, await position())
  await p.click('#tourLook')
  await p.click('#tourPace')
  await p.click('#tourPlay')
  await p.waitForFunction(() => walkStudy.tour.position > 60)
  await p.click('#tourExit')
  assert.ok(!(await p.evaluate(() => walkStudy.tour.active)))
  await p.evaluate(() => walkStudy.shot(2))
  await p.click('#tourEntry')
  await p.locator('#tourStops button').nth(0).click()
  await p.click('#tourPace')
  await p.click('#tourPace')
  await p.waitForFunction(() => !walkStudy.tour.active)
  await snap('vonlee')
  console.log('End of first tour', await p.evaluate(() => walkStudy.diagnostics().position))
  const bus = await p.evaluate(() => {
    const vehicle = walkStudy.scene.children.find((c) => c.name.includes('Campus Bus') && c.visible)
    if (!vehicle) return null
    const { x, z } = vehicle.position
    const h = vehicle.rotation.y
    walkStudy.jump(
      x + 13 * Math.sin(h) + 9 * Math.cos(h),
      z + 13 * Math.cos(h) - 9 * Math.sin(h),
      (Math.atan2(-13 * Math.sin(h) - 9 * Math.cos(h), 13 * Math.cos(h) - 9 * Math.sin(h)) * 180) / Math.PI,
      3,
    )
    return [x, z]
  })
  if (bus) await snap('bus')
  console.log('bus at', bus)
  for (const [i, s] of stops.entries()) {
    const end = await p.evaluate((idx) => {
      walkStudy.shot(2)
      document.getElementById('tourEntry').click()
      document.querySelectorAll('#tourStops button')[idx].click()
      const t = walkStudy.tour
      for (let i = 0; t.active && i < 6500; i++)
        t.update(0.08, { position: { copy() {} }, rotation: { set() {} } }, 0)
      return { position: walkStudy.diagnostics().position, done: !t.active }
    }, i)
    console.log(
      s.name,
      end.position.map((n) => +n.toFixed(1)),
    )
    assert(end.done)
    assert(Math.hypot(end.position[0] - s.exit[0], end.position[2] - s.exit[1]) < 5)
  }
  if (stops.find((t) => t.name.includes('Museum'))) {
    await p.evaluate(() => walkStudy.shot(68))
    await p.waitForTimeout(1700)
    await snap('museum')
    await p.evaluate(() => walkStudy.inspection(581, -232, 327, 14))
    await snap('arc')
  }
  await p.evaluate(() => walkStudy.shot(1))
  await snap('street')
  assert.deepEqual(errors, [])
  console.log('Tours passed')
} finally {
  await browser.close()
}
