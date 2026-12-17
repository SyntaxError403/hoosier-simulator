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
const room = (id) => page.waitForFunction((id) => (walkStudy.diagnostics().roomID ?? null) === id, id)
async function snap(name) {
  await page.waitForTimeout(530)
  const d = await state()
  console.log(
    name,
    d.roomID,
    d.position.map((n) => n.toFixed(2)),
    d.resources.graphicsMB,
    d.backend,
  )
  assert.equal(await page.isVisible('#recovery'), false)
  await page.screenshot({ path: dir + '/' + name + '.jpg', scale: 'css', quality: 90 })
}
async function walk(x, z, y = 0) {
  const pos = await page.evaluate(
    ([x, z]) => {
      walkStudy.pose()
      const {
        position: [u, , v],
        heading: a,
      } = walkStudy.diagnostics()
      const dx = x - u,
        dz = z - v
      walkStudy.walk(
        dx * Math.sin(a) - dz * Math.cos(a),
        dx * Math.cos(a) + dz * Math.sin(a),
        Math.max(1, Math.hypot(dx, dz)) / 2.1,
      )
      walkStudy.pose()
      return walkStudy.diagnostics().position
    },
    [x, z],
  )
  assert(
    Math.hypot(pos[0] - x, pos[1] - 1.65 - y, pos[2] - z) < 0.06,
    'Expected ' + [x, y, z] + ' reached ' + pos,
  )
}
async function map(query, label) {
  await press('#map')
  await page.fill('#atlas input', query)
  await page.locator('#atlas .places button').filter({ hasText: label }).first().click()
  await room(null)
  await page.waitForFunction(
    (label) => document.getElementById('portal').textContent.includes(label),
    label.split(' ')[0],
  )
  await press('#portal')
}
try {
  await page.addInitScript(() => localStorage.setItem('bloomington.solo', 'yes'))
  await page.goto(base + '?study&place=READ&gpu=' + (mobile ? 'gl' : 'auto'), { timeout: 75000 })
  await page.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, {
    timeout: 75000,
  })
  await room('read')
  await page.waitForFunction(
    () => walkStudy.venue().getObjectByName('Read Hall · Dance floor').children.length >= 6,
  )
  await snap('party')
  const music = page.waitForResponse((r) => r.url().endsWith('/life/campus-beat.mp3'))
  await press('#audio')
  assert.ok((await music).ok())
  await walk(0, -2)
  await press('#joinDance')
  await page.waitForSelector('#photoTools:visible')
  assert.equal(await page.textContent('#photoDance'), 'Stand still')
  await page.waitForTimeout(700)
  await snap('dance')
  const download = page.waitForEvent('download')
  await press('#savePhoto')
  assert.match((await download).suggestedFilename(), /\.jpg$/)
  await press('#photoClose')
  await walk(0, -6.8)
  await walk(0, 5.5)
  await snap('double')
  await press('#audio')
  await press('#portal')
  await room(null)
  assert.equal(await page.isVisible('#joinDance'), false)
  await map('wright dining', 'Wright Quadrangle')
  await room('wright')
  await snap('wright')
  for (const z of [-6.32, -12.64, -18.96]) {
    await walk(0, z)
    await walk(-10, z)
    if (z === -6.32) await snap('servery')
    await walk(10.9, z)
    await walk(0, z)
  }
  await walk(0, -22.6)
  await snap('gallery')
  await press('#portal')
  await room(null)
  await press('#menu')
  await press('[data-shot="21"]')
  await page.waitForFunction(() => document.getElementById('portal').textContent.includes('Enter IMU'))
  await press('#portal')
  await room('union')
  // IMU local metres are campus minus (262, -120). From the north doors, down
  // an aisle of the food court, east into the bookstore, up its stair, along
  // the first-floor corridor and through the South Lounge door.
  await walk(-55.45, -35.4)
  await walk(-55.45, 3.2)
  await walk(-21, 3.2)
  await walk(-21, 5)
  await walk(-12, 5)
  await walk(-12, 15)
  await walk(-4, 15)
  await walk(-4, 1, 3.6)
  await walk(-12, 1, 3.6)
  await walk(-12, -7, 3.6)
  await walk(-33.5, -7, 3.6)
  await walk(-33.5, -1.4, 3.6)
  await page.keyboard.down('ArrowRight')
  await page.waitForFunction(() => walkStudy.diagnostics().heading >= 3.07)
  await page.keyboard.up('ArrowRight')
  await snap('lounge')
  assert.match(await page.textContent('#subtitle'), /South Lounge/)
  await walk(-33.5, -7, 3.6)
  await page.evaluate(() => walkStudy.indoor(-77.3, 0, -13.6, 0))
  await snap('bowling')
  await map('dorm party', 'Read Hall')
  await room('read')
  await snap('revisit')
  await press('#menu')
  await press('[data-place="WRIGHT"]')
  await room('wright')
  await press('#menu')
  await press('[data-place="READ"]')
  await room('read')
  assert.deepEqual(errors, [])
} finally {
  if (errors.length) console.error(errors.slice(0, 3))
  await browser.close()
}
