import { chromium } from 'playwright'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
const gpu = process.argv[2] || 'auto'
const dir = 'reports/sports/' + gpu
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
const errors = [],
  stats = {}
try {
  const p = await b.newPage({ viewport: { width: 1420, height: 860 } })
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') {
      console.log(m.text().slice(0, 450))
      if (m.type() === 'error') errors.push(m.text())
    }
  })
  const url = process.env.BASE_URL || 'http://127.0.0.1:4190/'
  await p.goto(url + '?study&view=9&gpu=' + gpu)
  await p.waitForFunction(() => !!window.walkStudy)
  const frame = async (id) => {
    await p.waitForTimeout(530)
    await p.screenshot({ path: dir + '/' + id + '.jpg', quality: 95 })
    const s = (stats[id] = await p.evaluate(() => window.walkStudy.diagnostics()))
    console.log(id, s.position, s.triangles, s.fps)
    assert.equal(s.inHall, id !== 'exit' && id !== 'back')
  }
  const indoor = async () =>
    p.waitForFunction(
      () => window.walkStudy.diagnostics().inHall && !window.walkStudy.diagnostics().loadingHall,
    )
  await frame('court')
  const audience = await p.evaluate(
    () => window.walkStudy.venue().getObjectByName('Assembly Hall crowd')?.userData.fans,
  )
  console.log('fans', audience)
  assert.ok(audience > 15000)
  await p.keyboard.press('b')
  const game = () => p.evaluate(() => window.walkStudy.hoops())
  await frame('line')
  assert.equal((await game()).aligned, true)
  await p.keyboard.down('Space')
  await p.waitForFunction(() => window.walkStudy.hoops().green)
  await p.keyboard.up('Space')
  await p.waitForTimeout(275)
  await p.screenshot({ path: dir + '/shot.jpg', quality: 95 })
  await p.waitForFunction(() => window.walkStudy.hoops().result === 'make', null, { timeout: 4000 })
  console.log('score', await game())
  await frame('make')
  await p.keyboard.press('r')
  await p.keyboard.press('Space')
  await p.waitForFunction(() => window.walkStudy.hoops().result === 'miss', null, { timeout: 5000 })
  assert.equal((await game()).attempts, 2)
  await p.keyboard.press('9')
  await p.evaluate(() => window.walkStudy.inspection(367, -1593, 180, 25))
  await frame('banners')
  await p.evaluate(() => window.walkStudy.inspection(375, -1593, 270, 17))
  await frame('home')
  await p.evaluate(() => window.walkStudy.inspection(364, -1580, 352, 7))
  await frame('basket')
  await p.keyboard.press('9')
  const moved = await p.evaluate(() => {
    const w = window.walkStudy,
      [x, , z] = w.diagnostics().position
    for (let i = 0; i < 60; i++) w.walk(1, 0, 1 / 60)
    w.pose()
    const [u, , v] = w.diagnostics().position
    return Math.hypot(u - x, v - z)
  })
  console.log('walk m/s', moved)
  assert.ok(Math.abs(moved - 6.48) < 1e-5)
  const stopped = await p.evaluate(() => {
    const w = window.walkStudy
    w.inspection(367, -1593, 0, 0)
    w.walk(1, 0, 3)
    w.pose()
    return w.diagnostics().position
  })
  assert.ok(stopped[2] > -1607.8 && stopped[2] < -1607.5)
  await p.keyboard.press('e')
  await p.waitForFunction(
    () => !window.walkStudy.diagnostics().inHall && !window.walkStudy.diagnostics().stream.pending,
  )
  await frame('exit')
  await p.locator('#portal').click()
  await indoor()
  await p.keyboard.press('2')
  await frame('back')
  await p.keyboard.press('m')
  await p.locator('#atlas input').fill('basketball')
  await p.locator('#atlas input').press('Enter')
  await indoor()
  await frame('from-map')
  await p.keyboard.press('8')
  await p.waitForFunction(() => document.getElementById('place').textContent === 'Football field')
  await p.keyboard.press('9')
  await indoor()
  await frame('return')
  assert.deepEqual(errors, [])
} finally {
  await fs.writeFile(dir + '/arena.json', JSON.stringify(stats, null, 2))
  await b.close()
}
