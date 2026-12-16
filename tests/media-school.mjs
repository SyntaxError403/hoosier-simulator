import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'

const base = process.env.BASE_URL || 'http://127.0.0.1:4190/'
const gpu = process.argv[2] || 'auto',
  mobile = gpu === 'mobile'
const dir = 'reports/media/' + gpu + '/'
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
        viewport: { width: 402, height: 874 },
        deviceScaleFactor: 2,
        userAgent:
          'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1',
      }
    : { viewport: { width: 1370, height: 820 } },
)
const errors = [],
  loads = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('response', (r) => {
  if (r.url().includes('commons.')) loads.push([r.url(), r.status()])
})
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 160))
})
const state = () => page.evaluate(() => walkStudy.diagnostics())
const snap = async (name) => {
  await page.waitForTimeout(375)
  const d = await state()
  console.log(
    name,
    d.backend,
    d.position.map((v) => v.toFixed(2)),
    d.roomID,
    d.draws,
    d.triangles,
    d.fps,
    d.resources.graphicsMB,
  )
  await page.screenshot({ path: dir + name + '.jpg', quality: 94 })
}
const walk = (x, z) =>
  page.evaluate(
    ([dx, dz]) => {
      walkStudy.walk(-Math.sign(dz), Math.sign(dx), Math.hypot(dx, dz) / 2.1)
      walkStudy.pose()
    },
    [x, z],
  )
const pixels = () =>
  page.evaluate(() => {
    const m = walkStudy.venue().children.find((o) => o.material?.map?.name === 'Franklin Hall multiview')
      ?.material.map
    return m?.version
  })
try {
  await page.addInitScript(() => localStorage.setItem('bloomington.solo', 'yes'))
  await page.goto(base + '?study&place=MEDIA&gpu=' + gpu)
  await page.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, {
    timeout: 65000,
  })
  await snap('atrium')
  assert.equal((await state()).roomID, 'media')
  await page.waitForFunction(
    () =>
      walkStudy
        .venue()
        .children.some((o) => o.material?.map?.name === 'Franklin Hall multiview' && o.material.map.version > 4),
    null,
    { timeout: 12000 },
  )
  const before = await pixels()
  await page.waitForTimeout(570)
  assert((await pixels()) > before)
  await walk(0, -3.58)
  await snap('aisle')
  await walk(5.1, 0)
  await walk(0, 8.44)
  await snap('landing')
  assert(Math.abs((await state()).position[1] - 4.05) < 0.04)
  await walk(-5.1, 0)
  await walk(0, -3)
  await snap('overlook')
  assert((await state()).position[2] > 4.4)
  await walk(-5.1, 0)
  await walk(0, -9)
  await snap('gallery')
  const top = (await state()).position
  assert(Math.abs(top[1] - 6.45) < 0.04)
  await walk(5, 0)
  assert((await state()).position[0] < -4.3)
  await walk(-0.72, 0)
  // Follow the upper gallery behind the screen and return over the study bridge.
  await walk(-2.35, 0)
  await walk(0, -8.4)
  await walk(14.8, 0)
  await walk(0, 17.85)
  await walk(-14.8, 0)
  const bridge = (await state()).position
  assert(bridge[0] < -7 && bridge[1] > 6.4 && bridge[2] > 4.8)
  await walk(0, -9.45)
  await walk(2.35, 0)
  await walk(0, 9.4)
  await walk(10.2, 0)
  await walk(0, -8.5)
  await snap('downstairs')
  assert(Math.abs((await state()).position[1] - 1.65) < 0.04)
  await page.click('#portal')
  await page.waitForFunction(() => !walkStudy.diagnostics().roomID)
  await snap('door')
  assert.match(await page.innerText('#portal'), /Enter Media School/)
  await page.click('#map')
  await page.locator('#atlas input').fill('media school')
  await page.locator('#atlas .places button').filter({ hasText: 'Franklin Hall' }).click()
  await page.locator('#portal').filter({ hasText: 'Enter Media School' }).waitFor()
  if (mobile) await page.tap('#portal')
  else await page.keyboard.press('e')
  await snap('reentry')
  assert.equal((await state()).roomID, 'media')
  assert.equal((await state()).position[0], 0)
  await page.evaluate(() => {
    document.querySelector('#motion').checked = true
  })
  await page.waitForTimeout(280)
  const paused = await pixels()
  await page.waitForTimeout(500)
  assert.equal(await pixels(), paused)
  assert(loads.every(([, status]) => status < 400))
  assert.deepEqual(errors, [])
} finally {
  console.log(errors, loads.slice(0, 5))
  await browser.close()
}
