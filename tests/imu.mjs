// Indiana Memorial Union interior: entrances, levels, escalators, the bookstore
// route to the South Lounge, bowling and exits. Screenshots go to reports/imu.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'

const base = process.env.BASE_URL || 'http://localhost:5190/'
const dir = 'reports/imu'
await fs.mkdir(dir, { recursive: true })
const b = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=metal', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-webgpu'],
})
const p = await b.newPage({ viewport: { width: 1230, height: 753 } })
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
await p.addInitScript(() => localStorage.setItem('bloomington.solo', 'yes'))
const W = (x, z) => [x - 262, z + 120]
const state = () => p.evaluate(() => walkStudy.diagnostics())
const sub = async () => (await p.waitForTimeout(450), p.textContent('#subtitle'))
const walk = (f, r, t) => p.evaluate(([f, r, t]) => (walkStudy.walk(f, r, t), walkStudy.pose()), [f, r, t])
const at = async (x, y, z, h) => {
  const [u, w] = W(x, z)
  assert(await p.evaluate(([u, y, w, h]) => walkStudy.indoor(u, y, w, h), [u, y, w, h]))
  await p.waitForTimeout(120)
}
const snap = async (name) => {
  await p.waitForTimeout(700)
  const d = await state()
  console.log(name.padEnd(12), d.position.map((v) => +v.toFixed(1)), (await sub()).trim())
  await p.screenshot({ path: `${dir}/${name}.jpg`, quality: 85 })
}
const N = 0,
  E = Math.PI / 2,
  S = Math.PI,
  Wst = -Math.PI / 2
try {
  await p.goto(base + '?study&view=21')
  await p.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, { timeout: 90000 })
  await p.waitForFunction(() => document.querySelector('#portal').textContent.includes('North doors'))
  await p.keyboard.press('e')
  await p.waitForFunction(() => walkStudy.diagnostics().roomID === 'union')
  await snap('north-doors')
  assert.match(await sub(), /North Doors · Main level/)
  // Walk south into the food court.
  await walk(1, 0, 6)
  assert.match(await sub(), /Food Court/)
  await at(232, 0, -126, -2.4)
  await snap('food-court')
  await at(255, 0, -128, N)
  await snap('servery')

  // Through the doorway into Bowling & Billiards and roll on lane 6.
  await at(201.5, 0, -133.6, Wst)
  await walk(1, 0, 4)
  assert.match(await sub(), /Bowling & Billiards/)
  await at(184.7, 0, -133.6, N)
  await p.locator('#bowling').waitFor({ state: 'visible', timeout: 5000 })
  await snap('bowling')
  await p.keyboard.down('Space')
  await p.waitForTimeout(549)
  await p.keyboard.up('Space')
  assert.match(await p.textContent('#bowling'), /Ball in play/)
  await at(184.7, 0, -118, S)
  await snap('billiards')

  // Main bookstore, stair to the upper level, then the corridor to the South Lounge.
  await at(245, 0, -116, 2.4)
  await snap('bookstore')
  await at(258, 0, -104.6, N)
  await walk(1, 0, 7)
  let d = await state()
  assert(Math.abs(d.position[1] - 1.65 - 3.6) < 0.2, 'bookstore stair reaches the first floor ' + d.position)
  assert.match(await sub(), /IU Bookstore · Upper Level · First floor/)
  await at(262, 3.6, -118, 2.6)
  await snap('bookstore-up')
  // walk() runs for seconds at 2.1 m/s.
  await at(250, 3.6, -122, N)
  await walk(1, 0, 2)
  assert.match(await sub(), /First Floor Corridor/)
  await at(228.5, 3.6, -127, S)
  await walk(1, 0, 2)
  d = await state()
  assert.match(await sub(), /South Lounge/, 'through the lounge door ' + d.position)
  await at(234, 3.6, -118, S)
  await snap('south-lounge')
  await at(220, 3.6, -123.5, S)
  await snap('starbucks')
  await at(220, 3.6, -114.5, S)
  await snap('memorial')
  await at(260, 3.6, -131, N)
  await snap('tudor')
  await at(196, 3.6, -127, Wst)
  await snap('alumni-hall')
  await at(312, 3.6, -122, N)
  await snap('whittenberger')

  // Escalators: main to first, lobby to main.
  await at(270.5, 0, -104.5, E)
  await walk(1, 0, 10)
  d = await state()
  assert(Math.abs(d.position[1] - 1.65 - 3.6) < 0.2, 'escalator reaches the first floor ' + d.position)
  await at(300, -3.6, -133.3, Wst)
  await walk(1, 0, 7.5)
  d = await state()
  assert(Math.abs(d.position[1] - 1.65) < 0.2, 'escalator reaches the main level ' + d.position)
  assert.match(await sub(), /Escalator from the Lobby|Sugar & Spice/)
  await at(336.5, 0, -120.5, -1.05)
  await snap('east-lounge')
  await at(293, 0, -119, -0.35)
  await snap('sugar-spice')
  await at(304.2, 0, -110.5, 2.6)
  await snap('union-market')

  // Leave by the nearest door from the court: the north doors.
  await at(207.5, 0, -150, N)
  assert.match(await p.textContent('#portal'), /Exit · North doors/)
  await p.click('#portal')
  d = await state()
  assert.equal(d.roomID, undefined)
  assert(Math.hypot(d.position[0] - 206.84, d.position[2] + 161) < 1.5, 'back on the 7th Street walk ' + d.position)

  // Biddle Hotel entrance from the porte-cochère.
  await p.evaluate(() => walkStudy.jump(331, -150, 180, 8))
  await p.waitForFunction(() => document.querySelector('#portal').textContent.includes('Biddle Hotel'))
  await p.keyboard.press('e')
  await p.waitForFunction(() => walkStudy.diagnostics().roomID === 'union')
  assert.match(await sub(), /Biddle Hotel Lobby · Lobby level/)
  await p.waitForTimeout(2500)
  await snap('biddle-lobby')
  assert((await state()).fps > 20, 'Biddle lobby frame rate')
  await p.click('#portal')
  d = await state()
  assert(Math.hypot(d.position[0] - 331, d.position[2] + 148.6) < 1.5, 'back at the porte-cochère ' + d.position)

  // Every outdoor entrance opens the IMU at its own door.
  for (const [x, z, label, area] of [
    [160.6, -107.2, 'West doors', /West Hall/],
    [205.4, -101.6, 'Student Involvement Tower', /Food Court/],
    [211.8, -100.6, 'South doors · First floor', /South Stair · First floor/],
    [302.8, -100.3, 'Whittenberger', /East Hall · First floor/],
    [335.4, -100.3, 'IMU Garden', /Tree Suites Lounge/],
  ]) {
    await p.evaluate(([x, z]) => walkStudy.jump(x, z, 0, 8), [x, z])
    await p.waitForFunction((l) => document.querySelector('#portal').textContent.includes(l), label, { timeout: 5000 })
    await p.keyboard.press('e')
    await p.waitForFunction(() => walkStudy.diagnostics().roomID === 'union')
    assert.match(await sub(), area)
    await p.click('#portal')
    assert.equal((await state()).roomID, undefined)
  }
  assert.deepEqual(errors, [])
  console.log('IMU · 7 entrances, three levels, escalators, bookstore stair to the South Lounge, bowling')
} finally {
  await b.close()
}
