import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'

const gpu = process.argv[2] || 'auto'
const base = process.env.BASE_URL || 'http://127.0.0.1:4190/'
const dir = 'reports/rooms/' + gpu
await fs.mkdir(dir, { recursive: true })
const b = await chromium.launch({
  args: [
    '--use-gl=angle',
    '--use-angle=metal',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--enable-unsafe-webgpu',
  ],
})
const p = await b.newPage({ viewport: { width: 1230, height: 753 } })
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
  if (['error', 'warning'].includes(m.type())) console.log(m.text().slice(0, 180))
})
await p.addInitScript(() => localStorage.setItem('bloomington.solo', 'yes'))
const walk = async (f, r, t) =>
  p.evaluate(
    ([f, r, t]) => {
      walkStudy.walk(f, r, t)
      walkStudy.pose()
    },
    [f, r, t],
  )
const state = () => p.evaluate(() => walkStudy.diagnostics())
const snap = async (name) => {
  await p.waitForTimeout(350)
  const d = await state()
  console.log(name, d.backend, d.position, d.roomID, d.triangles)
  await p.screenshot({ path: dir + '/' + name + '.jpg', quality: 90 })
}
try {
  await p.goto(base + '?study&view=21&gpu=' + gpu)
  await p.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, {
    timeout: 60000,
  })
  await p.keyboard.press('e')
  await p.waitForFunction(() => walkStudy.diagnostics().roomID === 'union')
  // The IMU opens at the north doors; Bowling & Billiards sits west of the food court.
  await p.evaluate(() => walkStudy.indoor(-77.3, 0, -13.6, 0))
  await p.locator('#bowling').waitFor({ state: 'visible', timeout: 5000 })
  await snap('lanes')
  assert.equal((await state()).roomID, 'union')
  await p.keyboard.down('Space')
  await p.waitForTimeout(549)
  await p.keyboard.up('Space')
  assert.match(await p.textContent('#bowling'), /Ball in play/)
  await p.waitForFunction(
    () => !document.querySelector('#bowling')?.textContent.includes('Ball in play'),
    null,
    { timeout: 10000 },
  )
  await snap('score')
  await walk(1, 0, 4)
  assert((await state()).position[2] > -17.93)
  await walk(-1, 0, 5)
  assert((await state()).position[2] > -8.6)
  await p.waitForSelector('#bowling', { state: 'hidden' })
  await walk(-1, 0, 9)
  await snap('pool')
  await p.click('#portal')
  assert.equal((await state()).roomID, undefined)
  await p.click('#menu')
  await p.click('#settings button[data-place="BL439"]')
  await p.waitForFunction(() => document.querySelector('#portal').textContent.includes('McNutt'))
  await p.keyboard.press('e')
  await snap('atrium')
  assert.equal((await state()).roomID, 'dorm')
  await walk(0, 1, 0.916)
  await walk(1, 0, 6.15)
  await snap('fireplace')
  assert((await state()).position[2] < -12)
  await walk(-1, 0, 6.15)
  await walk(0, -1, 0.916)
  await walk(-1, 0, 2.17)
  await p.keyboard.down('ArrowLeft')
  await p.waitForFunction(() => walkStudy.diagnostics().heading < -3.087)
  await p.keyboard.up('ArrowLeft')
  await snap('double')
  assert((await state()).position[2] > 4)
  await p.keyboard.press('e')
  await p.evaluate(() => walkStudy.shot(21))
  await p.waitForFunction(() => document.querySelector('#portal').textContent.includes('IMU'))
  await p.keyboard.press('e')
  await p.waitForFunction(() => walkStudy.diagnostics().roomID === 'union')
  // The IMU opens at the north doors; Bowling & Billiards sits west of the food court.
  await p.evaluate(() => walkStudy.indoor(-77.3, 0, -13.6, 0))
  await p.locator('#bowling').waitFor({ state: 'visible', timeout: 5000 })
  await p.setViewportSize({ width: 390, height: 820 })
  await snap('mobile')
  const a = await p.locator('#bowling').boundingBox()
  assert(a.x >= 0 && a.x + a.width <= 390)
  await p.mouse.move(a.x + 20, a.y + 10)
  await p.mouse.down()
  await p.waitForTimeout(280)
  await p.mouse.up()
  assert.match(await p.textContent('#bowling'), /Ball in play/)
  await p.click('#portal')
  assert(await p.locator('#bowling').isHidden())
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
