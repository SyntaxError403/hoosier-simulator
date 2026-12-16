import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'

const gpu = process.argv[2] || 'auto'
const dir = 'reports/game-day/' + gpu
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
const page = await b.newPage({ viewport: { width: 1376, height: 840 } })
const errors = []
page.on('pageerror', (e) => {
  console.log(e.message)
  errors.push(e.message)
})
page.on('console', (m) => {
  if (['error', 'warning'].includes(m.type())) console.log(m.text().slice(0, 280))
  if (m.type() === 'error') errors.push(m.text().slice(0, 400))
})
const key = (k) => page.keyboard.press(k)
const snap = async (name, delay = 320) => {
  await page.waitForTimeout(delay)
  const state = await page.evaluate(() => window.walkStudy.diagnostics())
  console.log(name, state.backend, state.resources.graphicsMB, state.fps)
  await page.screenshot({ path: dir + '/' + name + '.jpg', quality: 93 })
}
const aim = () => page.evaluate(() => window.walkStudy.kicks())
const phase = (v) => page.waitForFunction((t) => window.walkStudy.kicks()?.phase === t, v, { timeout: 12000 })
try {
  await page.goto((process.env.BASE_URL || 'http://127.0.0.1:4190/') + '?study&view=8&gpu=' + gpu)
  await page.waitForFunction(() => window.walkStudy?.kicks()?.phase === 'idle', null, { timeout: 45000 })
  await page.locator('#kickEntry').waitFor()
  await key('f')
  await phase('ready')
  await snap('field', 1600)
  await page.keyboard.down('Space')
  await page.waitForTimeout(920)
  await page.keyboard.up('Space')
  await snap('kick', 470)
  await phase('result')
  console.log(await aim())
  await snap('score')
  assert.equal((await aim()).points, 3)
  await key('Enter')
  await phase('ready')
  await page.keyboard.down('d')
  await page.waitForTimeout(430)
  await page.keyboard.up('d')
  assert.ok((await aim()).aim > -6.4)
  await key('p')
  await phase('paused')
  await key('p')
  await key('r')
  await page.setViewportSize({ width: 390, height: 844 })
  await snap('field-mobile')
  await page.locator('#kick-button').click({ delay: 910 })
  await phase('result')
  assert.equal((await aim()).points, 3)
  await key('Escape')
  await phase('idle')
  await page.setViewportSize({ width: 1376, height: 840 })
  await key('7')
  await page.waitForFunction(() => document.querySelector('#kickEntry').textContent.includes('tailgate'))
  await page.locator('#kickEntry').click()
  await page.waitForSelector('#cornhole:visible')
  await snap('lot', 2100)
  await page.keyboard.down('c')
  await page.waitForTimeout(795)
  await page.keyboard.up('c')
  await snap('throw', 600)
  await page.waitForFunction(() => document.querySelector('#bagScore').textContent.includes('1/4'))
  console.log(await page.locator('#bagScore').innerText())
  await snap('cornhole')
  await page.evaluate(() => window.walkStudy.inspection(76.45, -1364.8, 285, -2))
  await snap('west')
  await page.evaluate(() => window.walkStudy.inspection(76.45, -1364.8, 90, -2))
  await snap('east')
  await key('l')
  await page.waitForFunction(() => document.querySelector('#portal').textContent.includes('Race Little'))
  assert.equal(await page.locator('#cornhole').isVisible(), false)
  await key('e')
  await page.waitForSelector('#sprint:visible')
  await snap('lineup', 480)
  await page.keyboard.down('w')
  await page.waitForFunction(() => window.walkStudy.sprint.game?.rider.speed > 6)
  await snap('pack')
  await page.keyboard.down('a')
  await page.keyboard.down('Shift')
  await page.waitForTimeout(970)
  await page.keyboard.up('a')
  await page.keyboard.up('Shift')
  await page.keyboard.up('w')
  const stats = () =>
    page.evaluate(() => {
      const { game: g, paused } = window.walkStudy.sprint
      return {
        elapsed: g.time,
        place: g.place,
        width: g.rider.width,
        energy: g.energy,
        lap: g.lapNumber,
        paused,
      }
    })
  const riding = await stats()
  console.log(riding)
  assert.ok(riding.energy < 1 && riding.width < 44.53)
  await key('p')
  const stopped = await stats()
  await page.waitForTimeout(300)
  assert.deepEqual(stopped, await stats())
  await key('p')
  await key('r')
  // Advance the actual fixed-step simulation between frames to exercise both
  // lap transitions and results without waiting two complete circuits.
  await page.evaluate(() =>
    window.walkStudy.sprint.game.update(10, { pedal: true, steer: -1, sprint: true, brake: false }),
  )
  await page.keyboard.down('w')
  await snap('bend')
  await page.evaluate(() =>
    window.walkStudy.sprint.game.update(35, { pedal: true, steer: -1, sprint: false, brake: false }),
  )
  await snap('final-lap')
  assert.equal((await stats()).lap, 2)
  await page.evaluate(() => {
    const game = window.walkStudy.sprint.game
    while (game.remaining > 2 && !game.finished)
      game.update(1 / 60, { pedal: true, steer: 0, sprint: game.remaining < 100, brake: false })
  })
  await page.waitForSelector('.race-result:visible')
  await page.keyboard.up('w')
  await snap('finish')
  assert.match(await page.locator('.race-result h2').innerText(), /place/)
  await page.locator('#raceRetry').click()
  assert.equal((await stats()).lap, 1)
  await page.setViewportSize({ width: 390, height: 844 })
  await snap('mobile')
  await page.locator('[data-drive=KeyW]').click({ delay: 3500 })
  assert.ok(await page.evaluate(() => window.walkStudy.sprint.game.rider.speed > 0))
  await page.locator('#raceExit').click()
  assert.equal(await page.locator('#sprint').isVisible(), false)
  await page.setViewportSize({ width: 1376, height: 840 })
  await key('2')
  await page.waitForTimeout(2550)
  for (const time of ['afternoon', 'morning', 'evening']) {
    await page.locator('#menu').click()
    await page.locator('#dayTime').selectOption(time)
    await page.locator('#close').click()
    await snap(time, 620)
    const state = await page.evaluate(() => window.walkStudy.diagnostics())
    assert.equal(state.time, time)
    assert.equal(state.sun[0] > 0, time === 'morning')
  }
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
