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
async function order(selector, name) {
  const label = () => page.locator(selector).innerText({ timeout: 5000 })
  await page.waitForSelector(selector, { timeout: 6000 })
  assert.equal(await label(), 'Order ' + name + ' · O')
  await page.waitForSelector('#orderVegas', { timeout: 14000 })
  if (mobile) await press('#orderVegas')
  else await page.keyboard.press('Shift+o')
  for (const prefix of ['Pick up', 'Put away']) {
    await page.waitForFunction(
      ([s, p]) => document.querySelector(s)?.textContent === p + ' Vegas Bomb · O',
      [selector, prefix],
      { timeout: 14000 },
    )
    assert.equal(await page.isVisible('#orderVegas'), false)
    if (prefix === 'Put away' && name === 'Long Island') await snap('vegas-' + (await state()).roomID)
    await press(selector)
  }
  await page.waitForSelector('#orderVegas', { timeout: 14000 })
  assert.equal(await label(), 'Order ' + name + ' · O')
  for (const prefix of ['Pick up', 'Put away', 'Order']) {
    if (mobile) await press(selector)
    else await page.keyboard.press('o')
    await page.waitForFunction(
      ([s, p]) => document.querySelector(s)?.textContent.startsWith(p),
      [selector, prefix],
      { timeout: 14000 },
    )
    if (prefix === 'Put away') await snap('carrying-' + name + '-' + (await state()).roomID)
  }
}
try {
  await page.addInitScript(() => localStorage.setItem('bloomington.solo', 'yes'))
  await page.goto(base + '?study&place=kok&gpu=' + (mobile ? 'gl' : 'auto'))
  await page.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, {
    timeout: 75000,
  })
  await room('kok')
  await walk(4.8, 0)
  await walk(4.8, -5)
  await order('#orderDrink', 'Long Island')
  await press('#portal')
  await room(null)
  await page.evaluate(() => walkStudy.inspection(-119.7, 45, 90, 10))
  await order('#orderDrink', 'Long Island')
  for (const n of [74, 75, 76]) {
    await page.evaluate((n) => walkStudy.shot(n), n)
    await order('#orderAMF', 'blue AMF')
  }
  await page.evaluate(() => walkStudy.shot(2))
  await page.waitForSelector('#orderAMF', { state: 'hidden' })
  await page.goto(base + '?study&place=cade&gpu=' + (mobile ? 'gl' : 'auto'))
  await page.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, {
    timeout: 75000,
  })
  await room('cade')
  await walk(0, -3)
  await order('#orderDrink', 'cherry limeade')
  assert.deepEqual(errors, [])
} finally {
  console.log(errors)
  await browser.close()
}
