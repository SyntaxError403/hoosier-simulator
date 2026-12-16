import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'

const base = new URL(process.env.BASE_URL || 'http://127.0.0.1:4190/')
base.search = '?view=2&study'
const dir = 'reports/phone'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=metal', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-webgpu'],
})
const portrait = { width: 390, height: 740 }
const page = await browser.newPage({
  viewport: portrait,
  screen: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1',
  deviceScaleFactor: 3,
})
const errors = [],
  materials = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('response', (response) => {
  const url = new URL(response.url())
  if (url.origin !== base.origin) return
  if (response.status() >= 400) errors.push([url.pathname, response.status()])
  if (/-(color|normal|rough)\.webp$/.test(url.pathname)) materials.push(url.pathname)
})
const read = () => page.evaluate(() => walkStudy.diagnostics())
const snap = async (name) => page.screenshot({ path: dir + '/' + name + '.jpg', scale: 'css' })
const cdp = await page.context().newCDPSession(page)
const touch = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
const center = async (selector) => {
  await page.waitForSelector(selector + ':visible')
  const { x, y, width, height } = await page.locator(selector).boundingBox()
  const point = { x: x + width / 2, y: y + height / 2 }
  const hit = await page.evaluate(
    ({ selector, x, y }) => !!document.elementFromPoint(x, y)?.closest(selector),
    { selector, ...point },
  )
  assert.ok(hit, selector + ' is obscured or outside the viewport')
  return point
}
const tap = async (selector) => {
  const { x, y } = await center(selector)
  await page.touchscreen.tap(x, y)
}
try {
  page.setDefaultTimeout(18000)
  await page.addInitScript(() => localStorage.setItem('bloomington.solo', 'yes'))
  await page.goto(base.href)
  await page.waitForFunction(() => window.walkStudy?.diagnostics().fps > 0, null, { timeout: 90000 })
  const start = await read()
  assert.equal(start.backend, 'WebGL 2')
  assert.equal(start.resources.safeStart, false)
  assert(start.resources.tier >= 1)
  assert(start.size[0] * start.size[1] <= 980000)
  assert(materials.length > 0 && materials.every((url) => url.startsWith('/materials/phone/')))
  console.log('Phone start', start.readyMs, start.size, start.resources)
  await snap('gates')
  const pad = { ...(await center('#pad')), id: 1 }
  const forward = { ...pad, y: pad.y - 36 }
  const look = { x: 262, y: 300, id: 2 }
  await touch('touchStart', pad)
  await touch('touchMove', forward)
  await touch('touchStart', forward, look)
  await touch('touchMove', forward, { ...look, x: 302 })
  await page.waitForFunction((before) => {
    const now = walkStudy.diagnostics()
    return (
      Math.abs(now.heading - before.heading) > 0.02 && Math.abs(now.position[0] - before.position[0]) > 0.2
    )
  }, start)
  await touch('touchCancel')
  await page.waitForTimeout(300)
  const stopped = await read()
  await page.waitForTimeout(450)
  assert.equal(stopped.position[0], (await read()).position[0])
  // Move through several tile evictions immediately after first load.
  await page.evaluate(() => walkStudy.shot(2))
  await touch('touchStart', pad)
  await touch('touchMove', forward)
  await page.waitForFunction(() => walkStudy.diagnostics().position[0] > 50, null, { timeout: 45000 })
  await touch('touchEnd')
  const walk = await read()
  assert(walk.stream.evicted > 0)
  assert(walk.stream.resident <= 10 && walk.stream.limit <= 10)
  assert(walk.resources.graphicsMB < 360)
  assert.equal(await page.isVisible('#recovery'), false)
  console.log('After walking', walk.position, walk.resources.graphicsMB, walk.stream.evicted)
  await page.evaluate(() => walkStudy.shot(2))
  await tap('#groupButton')
  await page.waitForSelector('#groupPanel:visible')
  assert.equal(await page.evaluate(() => document.activeElement.tagName === 'INPUT'), false)
  await tap('#closeGroup')
  await page.setViewportSize({ width: 844, height: 390 })
  await page.waitForFunction(() => {
    const [w, h] = walkStudy.diagnostics().size
    return w > h && w * h <= 980000
  })
  await tap('#map')
  await page.waitForSelector('#atlas[open]')
  await snap('landscape-map')
  await tap('#atlas .dismiss')
  await page.evaluate(() => walkStudy.shot(8))
  await page.waitForFunction(() => window.walkStudy.football()?.players.length === 22)
  await snap('sideline')
  await tap('#kickEntry')
  const kicker = await center('#kick-button')
  await touch('touchStart', { ...kicker, id: 3 })
  await page.waitForTimeout(610)
  await touch('touchEnd')
  await page.waitForFunction(() => walkStudy.kicks()?.attempts > 0)
  await snap('kick')
  await tap('#kick-exit')
  await page.waitForSelector('#sideline:visible')
  await page.setViewportSize(portrait)
  await page.waitForFunction(() => {
    const [w, h] = walkStudy.diagnostics().size
    return w < h
  })
  await page.evaluate(() => walkStudy.shot(9))
  await tap('#hoops-play')
  const shoot = await center('#hoops-shoot')
  assert.equal(await page.isVisible('#performance'), false)
  await touch('touchStart', { ...shoot, id: 5 })
  await page.waitForTimeout(675)
  await touch('touchEnd')
  await page.waitForFunction(() => walkStudy.hoops()?.attempts === 1)
  await snap('hoops')
  await tap('#hoops-end')
  await page.evaluate(() => walkStudy.shot(13))
  await page.waitForFunction(() => document.getElementById('portal').textContent.includes('Race Little'))
  await tap('#portal')
  const pedal = await center('[data-drive="KeyW"]')
  await touch('touchStart', { ...pedal, id: 6 })
  await page.waitForFunction(() => walkStudy.sprint.game?.rider.speed > 0.1)
  await touch('touchEnd')
  await snap('race')
  await tap('#racePause')
  await tap('#raceResume')
  await tap('#raceExit')
  await tap('#map')
  await page.fill('#atlas input', 'beer pong')
  await page.locator('#atlas .places button').first().tap()
  await page.waitForSelector('#beerPong:visible')
  await tap('#pongRanks')
  await page.waitForSelector('#pongBoard[open]')
  await tap('#pongBoard .pong-head button')
  const cup = await center('#beerPong')
  await touch('touchStart', { ...cup, id: 4 })
  await page.waitForTimeout(640)
  await touch('touchEnd')
  await page.waitForFunction(() => document.querySelector('#beerPong').textContent.includes('1/10'))
  await snap('pong')
  assert.equal(await page.isVisible('#recovery'), false)
  // Mimic WebKit restoring an abruptly terminated tab without wasDiscarded.
  await page.addInitScript(() => sessionStorage.setItem('bloomington.starting', String(Date.now())))
  await page.goto(base.href)
  await page.waitForFunction(() => window.walkStudy?.diagnostics().fps > 0, null, { timeout: 60000 })
  assert.equal((await read()).resources.safeStart, true)
  assert.equal(await page.evaluate(() => sessionStorage.getItem('bloomington.starting')), null)
  assert.deepEqual(errors, [])
  console.log(
    'Phone passed two-finger movement, cancellation, chat, rotation, map, kicking, basketball, racing, pong and leaderboard.',
  )
} catch (e) {
  await snap('failure').catch(() => {})
  console.log(errors)
  throw e
} finally {
  await browser.close()
}
