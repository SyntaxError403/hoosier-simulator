import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL,
  args: ['--enable-unsafe-webgpu', '--use-angle=metal', '--ignore-gpu-blocklist'],
})
try {
  const page = await browser.newPage({ viewport: { width: 980, height: 650 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  // Advance only the game frame timestamp, leaving network and real timers alone.
  await page.addInitScript(() => {
    localStorage.setItem('bloomington.solo', 'yes')
    const next = requestAnimationFrame.bind(window)
    window.offset = 0
    window.requestAnimationFrame = (fn) => next((t) => fn(t + window.offset))
  })
  await page.goto((process.env.BASE_URL || 'http://localhost:5190/') + '?study')
  await page.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, {
    timeout: 90000,
  })
  async function advance(seconds) {
    return page.evaluate(async (seconds) => {
      window.offset += seconds * 1000
      for (let i = 0; i < 6; i++) await new Promise(requestAnimationFrame)
      const d = walkStudy.diagnostics()
      return { time: d.time, sun: d.sun, intensity: walkStudy.scene.environmentIntensity, baked: d.baked }
    }, seconds)
  }
  const launch = page.locator('#launchFirework')
  const bursting = () => page.waitForFunction(() => {
    const lines = walkStudy.scene.getObjectByName('New Year’s Eve · Fireworks')
    return lines?.visible && lines.geometry.drawRange.count >= 128 * 6
  })
  const start = await advance(0)
  assert.ok(await launch.isHidden())
  console.log('Start', start)
  assert.equal(start.time, 'sunset')
  assert.ok(start.intensity > 0.7)
  assert.ok(start.baked)
  await page.evaluate(() => document.querySelector('#settings').showModal())
  await advance(0)
  await advance(200)
  await page.evaluate(() => document.querySelector('#settings').close())
  const paused = await advance(0)
  assert.ok(paused.intensity > 0.7)
  const evening = await advance(105)
  assert.ok(evening.sun[1] < start.sun[1])
  const night = await advance(75)
  console.log('Night', night)
  assert.ok(night.intensity < 0.2)
  assert.deepEqual(await advance(240), night)
  // At Sample Gates only a player launch should produce a burst.
  assert.ok(await launch.isVisible())
  assert.equal(await page.evaluate(() => walkStudy.scene.getObjectByName('New Year’s Eve · Fireworks').visible), false)
  await page.keyboard.press('j')
  await bursting()
  await page.selectOption('#dayTime', 'afternoon', { force: true })
  assert.ok((await advance(200)).intensity > 0.7)
  assert.ok(await launch.isHidden())
  await page.evaluate(() => walkStudy.jump(-650.9, -12, 180, 11))
  await page.selectOption('#dayTime', 'night', { force: true })
  await launch.click()
  await bursting()
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
