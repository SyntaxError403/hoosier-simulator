import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const gpu = process.argv[2] || 'auto'
const dir = 'reports/places/' + gpu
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
const p = await b.newPage({ viewport: { width: 1460, height: 872 } })
const errors = []
p.on('pageerror', (e) => {
  errors.push(e.message)
  console.log(e.message.slice(0, 240))
})
p.on('console', (m) => {
  if (['error', 'warning'].includes(m.type())) console.log(m.text().slice(0, 280))
  if (m.type() === 'error') errors.push(m.text())
})
try {
  const url = process.env.BASE_URL || 'http://127.0.0.1:4190/'
  await p.goto(url + '?study&view=15&gpu=' + gpu)
  await p.waitForFunction(() => !!window.walkStudy)
  const snap = async (name, pose, ms = 440) => {
    if (pose)
      await p.evaluate((p) => (Array.isArray(p) ? window.walkStudy.jump(...p) : window.walkStudy.shot(p)), pose)
    await p.waitForTimeout(ms)
    await p.screenshot({ path: dir + '/' + name + '.jpg', quality: 94 })
    const d = await p.evaluate(() => window.walkStudy.diagnostics())
    console.log(
      name,
      d.position.map((x) => x.toFixed(2)),
      d.triangles,
      d.fps,
      d.baked,
    )
    return d
  }
  const go = async (x, z, yaw, pitch = 1) => {
    const result = await p.evaluate(
      ([x, z, yaw, pitch]) => {
        const w = window.walkStudy
        const {
          position: [a, , b],
          heading,
        } = w.diagnostics()
        const dx = -151 - x - a,
          dz = 12.5 - z - b
        w.walk(
          dx * Math.sin(heading) - dz * Math.cos(heading),
          dx * Math.cos(heading) + dz * Math.sin(heading),
          Math.max(1, Math.hypot(dx, dz)) / 6.48,
        )
        w.pose()
        return w.diagnostics()
      },
      [x, z, yaw, pitch],
    )
    console.log('local', -151 - result.position[0], 12.5 - result.position[2])
    assert.ok(
      Math.abs(-151 - result.position[0] - x) < 0.04 && Math.abs(12.5 - result.position[2] - z) < 0.04,
      'collision at ' + [x, z],
    )
    const amount = (yaw * Math.PI) / 180 - result.heading
    const turn = Math.atan2(Math.sin(amount), Math.cos(amount))
    const dx = (-turn * 872) / 2.05,
      dy = (((pitch * Math.PI) / 180 - result.pitch) * 872) / 2.05
    await p.mouse.move(730 - dx * 0.5, 436 - dy * 0.5)
    await p.mouse.down()
    await p.mouse.move(730 + dx * 0.5, 436 + dy * 0.5)
    await p.mouse.up()
  }
  // Approach just outside each handrail, then turn into the flight while
  // holding forward. Scrape the opposite rail and reverse partway up.
  for (const speed of [6.48, 10]) {
    if (speed === 10) await p.keyboard.down('ShiftLeft')
    const paths = await p.evaluate((speed) => {
      const w = window.walkStudy
      const move = (forward, right, distance) => {
        w.walk(forward, right, distance / speed)
        w.pose()
        const {
          position: [east, y, south],
          upstairs,
        } = w.diagnostics()
        return { x: -151 - east, z: 12.5 - south, height: y + 5.315 - 1.65, upstairs }
      }
      if (w.diagnostics().speed !== speed) throw Error('Unexpected walk speed')
      return [-1, 1].map((side) => {
        const z = -10.17 + side * 0.84
        if (!w.inspection(-151 - 13.15, 12.5 - z, 90, 0)) throw Error('Blocked passageway')
        const wall = move(1, 0, 7.15)
        const turn = move(1, side, 1.6 * Math.SQRT2)
        const mid = move(1, 0, turn.x - 8.6)
        const rail = move(0, -side, 3)
        const reverse = move(-1, 0, 1)
        const top = move(1, 0, reverse.x - 5.21)
        const back = move(-1, 0, 13.15 - 5.21)
        return { wall, turn, mid, rail, reverse, top, back }
      })
    }, speed)
    if (speed === 10) await p.keyboard.up('ShiftLeft')
    for (const { wall, turn, mid, rail, reverse, top, back } of paths) {
      assert.ok(wall.x >= 11.98 && wall.x < 12.1 && Math.abs(wall.height) < 0.05, 'entered under stairs')
      assert.ok(turn.x < 11 && turn.height > 0.4, 'blocked diagonal turn')
      assert.ok(mid.height > 1.85 && mid.height < 2.05 && !mid.upstairs)
      for (const point of [turn, mid, rail, reverse, top]) {
        assert.ok(point.z >= -10.825 && point.z <= -9.504, 'crossed handrail')
      }
      assert.ok(Math.abs(rail.z - mid.z) > 1 && Math.abs(rail.height - mid.height) < 0.03)
      assert.ok(reverse.height < mid.height - 0.55 && reverse.height > 1.2)
      assert.ok(top.upstairs && Math.abs(top.height - 3.55) < 0.02)
      assert.ok(!back.upstairs && Math.abs(back.x - 13.15) < 0.02 && Math.abs(back.height) < 0.05)
    }
    console.log('Both stair edges and landings passed at', speed, 'm/s')
  }
  await snap('arch', 15, 920)
  await go(13.15, -10.17, 90, 15)
  await snap('steps')
  await go(8.6, -10.17, 90, 18)
  await snap('half')
  await go(5.21, -10.17, 0, 1)
  assert.ok((await snap('landing')).upstairs)
  await go(5.21, -6.14, 270, 0)
  await snap('bar')
  await go(12.86, -6.14, 254, 4)
  assert.ok((await snap('terrace')).upstairs)
  await go(21.34, -6.14, 267, 1)
  await go(21.34, -6.93, 267, 1)
  await go(25.67, -6.93, 220, 14)
  await snap('scoreboard-entry')
  await go(25.61, -14.34, 270, 17)
  await snap('scoreboard')
  await go(25.61, -20.55, 318, 12)
  await snap('scoreboard-reverse')
  await go(25.61, -14.34, 90, 0)
  await go(23.73, -14.34, 171, 0)
  await snap('corridor')
  await go(23.73, -16.8, 90, -12)
  await snap('shelf')
  assert.match(await p.locator('#portal').textContent(), /brass book/i)
  await p.evaluate(() => {
    window.walkStudy.walk(1, 0, 0.26)
    window.walkStudy.pose()
  })
  const stop = await p.evaluate(() => window.walkStudy.diagnostics().position[0])
  assert.ok(-151 - stop >= 23.31)
  await p.keyboard.press('e')
  await snap('open-shelf', null, 950)
  await go(19.26, -16.8, 170, -6)
  await snap('library')
  assert.match(await p.locator('#place').textContent(), /Library/)
  await go(19.26, -14.34, 174, -7)
  await snap('library-aisle')
  await go(19.26, -16.8, 90, -6)
  await go(21.82, -16.8, 101, -5)
  await snap('library-bar')
  await go(23.73, -16.8, 90, 0)
  await p.locator('#portal').click()
  await snap('closed', null, 890)
  await go(23.73, -14.34, 270, 1)
  await go(25.61, -14.34, 0, 1)
  await go(25.61, -6.93, 90, 0)
  await go(21.34, -6.93, 90, 0)
  await go(21.34, -6.14, 90, 1)
  await go(5.21, -6.14, 180, 1)
  await go(5.21, -10.17, 270, -20)
  await snap('down')
  await go(13.15, -10.17, 180, 1)
  assert.ok(!(await snap('tunnel')).upstairs)
  await go(13.15, -24, 0, 7)
  await snap('lane')
  await snap('lemons', 16)
  await p.waitForSelector('#lemon-toss')
  await p.keyboard.press('f')
  await p.waitForFunction(() => document.querySelector('#lemon-toss')?.textContent.includes('1 / 1'), null, {
    timeout: 5500,
  })
  await snap('toss')
  await p.keyboard.press('2')
  await snap('clock', 2, 1430)
  await snap('pub-room', 25)
  await snap('west-hall', 26)
  await snap('window', 27)
  await snap('pub-room', 25)
  await go(5.21, -7.18, 90, 0)
  await go(5.21, -6.109, 90, 0)
  await go(2.82, -6.109, 180, 0)
  await go(2.82, -12.17, 180, 2)
  await snap('hall-bar')
  assert.equal(await p.locator('#lemon-toss').isVisible(), false)
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
