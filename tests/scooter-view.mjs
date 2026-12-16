import { chromium } from 'playwright'
import { randomBytes } from 'node:crypto'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'

const backend = process.argv[2] || 'auto'
const online = process.argv.includes('--online')
const dir = 'reports/scooters'
await mkdir(dir, { recursive: true })
const url = new URL(process.env.BASE_URL || 'http://127.0.0.1:4190/')
url.search = new URLSearchParams({ study: '', studyRealm: randomBytes(8).toString('hex'), gpu: backend })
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
async function enter() {
  const page = await browser.newPage({ viewport: { width: 1070, height: 680 }, hasTouch: true })
  page.on('pageerror', (e) => errors.push(e.message))
  if (!online) await page.addInitScript(() => localStorage.setItem('bloomington.solo', 'yes'))
  await page.goto(url.href)
  await page.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, {
    timeout: 65000,
  })
  return page
}
try {
  const page = await enter()
  const ride = page.locator('#rideScooter')
  const info = () => page.evaluate(() => walkStudy.diagnostics())
  const shot = (name, p = page) =>
    p.screenshot({ path: dir + '/' + backend + '-' + name + '.jpg', quality: 90 })
  const status = (active) =>
    page.waitForFunction(
      (s) =>
        walkStudy.diagnostics().scooting === s &&
        walkStudy.scene.getObjectByName('Scooter handlebars').visible === s,
      active,
    )
  const map = async (query) => {
    await page.click('#map')
    await page.fill('#atlas input', query)
    return page.locator('#atlas .places button')
  }
  await ride.waitFor({ state: 'visible' })
  assert.ok(await page.isVisible('#tourEntry'))
  const responses = ['car-engine', 'bus-engine', 'car-pass'].map((key) =>
    page.waitForResponse((r) => r.url().endsWith('/life/' + key + '.mp3') && r.ok()),
  )
  await page.click('#audio')
  await Promise.all(responses)
  const observer = online ? await enter() : undefined
  if (observer) {
    await observer.evaluate(() => walkStudy.jump(-10, 0.25, 270, -5))
    await observer.waitForFunction(() => walkStudy.scene.getObjectByName('Group visitor'))
    await page.bringToFront()
  }
  await page.keyboard.press('r')
  await status(true)
  assert.equal(await page.isVisible('#tourEntry'), false)
  if (observer) {
    await observer.bringToFront()
    await observer.waitForFunction(() => walkStudy.scene.getObjectByName('Group rider')?.visible)
    await shot('peer', observer)
    await page.bringToFront()
    console.log('Multiplayer rider visible')
  }
  await page.keyboard.down('w')
  await page.waitForFunction(
    () => walkStudy.diagnostics().speed > 16 && walkStudy.diagnostics().position[0] > 1,
  )
  await shot('cruise')
  await page.keyboard.down('Space')
  await page.waitForFunction(() => walkStudy.diagnostics().speed === 0)
  await page.keyboard.up('w')
  await page.keyboard.up('Space')
  await page.keyboard.down('d')
  await page.waitForFunction(() => walkStudy.diagnostics().heading > 1.85)
  await page.keyboard.up('d')
  await page.keyboard.press('r')
  await status(false)
  await page.waitForFunction(() => document.querySelector('#rideScooter').textContent.includes('Resume'))
  const parked = (await info()).position
  console.log('Cruise, braking, turning and parking', parked)
  if (observer) {
    await observer.bringToFront()
    await observer.waitForFunction(() => !walkStudy.scene.getObjectByName('Group rider')?.visible)
    await observer.close()
    await page.bringToFront()
  }
  await page.keyboard.press('9')
  await page.waitForFunction(() => walkStudy.diagnostics().inHall && document.querySelector('#boot').hidden)
  assert.equal(await ride.isVisible(), false)
  const pins = await map('scooter')
  assert.equal(await pins.count(), 22)
  await pins.first().click()
  await ride.waitFor({ state: 'visible' })
  assert.deepEqual((await info()).position, parked)
  await page.keyboard.press('r')
  await status(true)
  await page.keyboard.press('2')
  await status(false)
  assert.ok(await ride.isVisible())
  console.log('Parked scooter map return and view reset passed')
  await page.setViewportSize({ width: 390, height: 844 })
  await shot('phone')
  await ride.tap()
  await status(true)
  const cdp = await page.context().newCDPSession(page)
  const pad = await page.locator('#pad').boundingBox()
  const point = { x: pad.x + pad.width * 0.5, y: pad.y + pad.height * 0.5 - 38 }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] })
  await page.waitForFunction(() => walkStudy.diagnostics().speed > 8)
  await shot('touch')
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [{ x: point.x + 32, y: point.y + 28 }],
  })
  await page.waitForFunction(() => walkStudy.diagnostics().heading > 1.76)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await ride.tap()
  await status(false)
  console.log('Touch throttle, steering and dismount passed')
  const mill = await map('scooters')
  await mill.filter({ hasText: 'Trades District · The Mill' }).tap()
  await ride.waitFor({ state: 'visible' })
  await shot('mill')
  await ride.tap()
  await status(true)
  await ride.tap()
  await status(false)
  assert.equal(await page.isVisible('#recovery'), false)
  assert.deepEqual(errors, [])
} finally {
  if (errors.length) console.error(errors)
  await browser.close()
}
