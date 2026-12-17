import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const mobile = process.argv[2] === 'mobile'
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL,
  args: ['--enable-webgl', '--ignore-gpu-blocklist'],
})
try {
  const page = await browser.newPage(
    mobile
      ? { isMobile: true, hasTouch: true, viewport: { width: 402, height: 840 } }
      : { viewport: { width: 1080, height: 672 } },
  )
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => localStorage.setItem('bloomington.solo', 'yes'))
  const base = process.env.BASE_URL || 'http://127.0.0.1:4190/'
  await page.goto(base + '?study&place=LSD&gpu=gl', { timeout: 90000 })
  await page.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, {
    timeout: 90000,
  })
  const portal = page.locator('#portal')
  const waitForRoom = async (inside) => {
    await page.waitForFunction(
      (inside) => (walkStudy.diagnostics().roomID ?? null) === (inside ? 'lsd' : null),
      inside,
    )
    await portal.filter({ hasText: inside ? 'Go outside' : 'Enter LSD' }).waitFor()
    assert.equal(await page.textContent('#place'), 'LSD')
    assert.equal(await page.textContent('#subtitle'), inside ? 'Basement' : '124 S Clark Street')
  }
  const enterOrExit = () => (mobile ? portal.tap() : page.keyboard.press('e'))
  const move = (dx, dz) =>
    page.evaluate(
      ([dx, dz]) => {
        const { heading: a, roomID } = walkStudy.diagnostics()
        walkStudy.walk(
          dx * Math.sin(a) - dz * Math.cos(a),
          dx * Math.cos(a) + dz * Math.sin(a),
          Math.max(1, Math.hypot(dx, dz)) / (roomID ? 2.1 : 6.48),
        )
        walkStudy.pose()
        const {
          position: [x, , z],
        } = walkStudy.diagnostics()
        return [x, z]
      },
      [dx, dz],
    )
  const near = ([x, z], u, v) => assert(Math.hypot(x - u, z - v) < 0.09, 'Unexpected position ' + [x, z])
  await waitForRoom(true)
  near(await move(0, -3), 0, -0.95) // table blocks a direct walk through the middle
  near(await move(1.55, 0), 1.55, -0.95)
  near(await move(0, -3.7), 1.55, -4.65)
  near(await move(-2.68, 0), -1.13, -4.65)
  near(await move(0, 4.65), -1.13, 0)
  near(await move(-1.37, 0), -2.5, 0)
  near(await move(0, 5.38), -2.5, 5.38)
  const height = () => page.evaluate(() => walkStudy.diagnostics().position[1])
  assert(Math.abs((await height()) - 4.27) < 0.03)
  near(await move(2, 0), -2.1, 5.38) // stair wall blocks a sideways fall
  near(await move(0, -5.38), -2.1, 0)
  assert(Math.abs((await height()) - 1.65) < 0.03)
  near(await move(2.1, 0), 0, 0)
  near(await move(0, 4), 0, 2.4) // DJ desk
  await enterOrExit()
  await waitForRoom(false)
  for (const query of ['LSD', '124 S Clark St, Bloomington, IN 47408']) {
    await page.click('#map')
    await page.fill('#atlas input', query)
    const result = page.locator('#atlas .places button').filter({ hasText: /^LSD/ })
    await result.click()
    await waitForRoom(false)
    near(await move(0, 0), 1867, 48.6)
    near(await move(-4.5, 0), 1862.5, 48.6)
    near(await move(-1.8, -2.6), 1860.7, 46)
    await enterOrExit()
    await waitForRoom(true)
    near(await move(0, 0), 0, 0)
    await enterOrExit()
    await waitForRoom(false)
    near(await move(0, 0), 1860.7, 46)
  }
  // Walk through the open garage, crossing both empty bays. Check the
  // rear and side walls, the tool rack and the route back to Clark Street.
  near(await move(0, -3.6), 1860.7, 42.4)
  near(await move(-24.7, 0), 1836, 42.4)
  near(await move(0, 1.8), 1836, 44.2)
  near(await move(-8, 0), 1828, 44.2)
  near(await move(0, 3), 1828, 47.2)
  near(await move(6, 0), 1834, 47.2)
  near(await move(-6, 0), 1828, 47.2)
  near(await move(0, -6), 1828, 42.64)
  near(await move(-7, 0), 1824.29, 42.64)
  near(await move(0, 4), 1824.29, 45.48) // tool rack
  near(await move(0, -4), 1824.29, 42.64)
  near(await move(0, 1.5), 1824.29, 44.14)
  near(await move(11.71, 0), 1836, 44.14)
  near(await move(0, -1.74), 1836, 42.4)
  near(await move(31, 0), 1867, 42.4)
  assert.deepEqual(errors, [])
  console.log(
    'Clark Street passed direct entry, table, stairs, map, front walk, exit, re-entry and garage',
    mobile ? 'mobile' : 'desktop',
  )
} finally {
  await browser.close()
}
