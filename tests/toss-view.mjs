import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const b = await chromium.launch({
  channel: process.env.CHROME_CHANNEL,
  args: ['--enable-unsafe-webgpu', '--use-angle=metal', '--ignore-gpu-blocklist'],
})
const dir = 'reports/toss'
await fs.mkdir(dir, { recursive: true })
try {
  const p = await b.newPage({ viewport: { width: 1200, height: 760 }, hasTouch: true })
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text().slice(0, 120))
  })
  await p.addInitScript(() => localStorage.setItem('bloomington.solo', 'yes'))
  await p.goto(
    (process.env.BASE_URL || 'http://localhost:5190/') +
      '?study&view=9&time=night&gpu=' +
      (process.argv[2] || 'auto'),
  )
  await p.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, {
    timeout: 90000,
  })
  const snap = async (name) => {
    await p.waitForTimeout(400)
    await p.screenshot({ path: dir + '/' + name + '.jpg', quality: 96 })
  }
  await p.locator('#toss-play').waitFor()
  await snap('arena')
  await p.keyboard.press('c')
  await p.locator('#toss-card').waitFor()
  await snap('ready')
  for (let i = 0; i < 3; i++) {
    if (i) await p.locator('#toss-action').tap()
    await p.keyboard.down('Space')
    await p.waitForTimeout([640, 950, 1170][i])
    await p.keyboard.up('Space')
    await p.waitForFunction(() => walkStudy.hoops().toss.phase === 'result')
    console.log(await p.evaluate(() => walkStudy.hoops().toss))
    await snap('throw' + i)
  }
  await p.keyboard.press('Escape')
  await p.setViewportSize({ width: 390, height: 820 })
  await p.locator('#toss-play').tap()
  await snap('touch')
  await p.locator('#toss-action').tap()
  await p.waitForFunction(() => walkStudy.hoops().toss.phase === 'result')
  await p.locator('#toss-close').tap()
  await p.keyboard.press('b')
  await p.waitForFunction(() => walkStudy.hoops().phase === 'ready')
  await p.setViewportSize({ width: 1200, height: 760 })
  await p.keyboard.press('2')
  await p.waitForFunction(() => !walkStudy.diagnostics().inHall)
  await p.evaluate(() => walkStudy.inspection(-39, 0, 270, 0))
  await p.waitForFunction(() => walkStudy.scene.getObjectByName('Streetlamp halos').count > 0)
  await p.waitForTimeout(2200)
  await snap('night')
  await p.selectOption('#dayTime', 'afternoon', { force: true })
  await p.waitForFunction(() => !walkStudy.scene.getObjectByName('Streetlamp halos').visible)
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
