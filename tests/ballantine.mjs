import { chromium } from 'playwright'
import { randomBytes } from 'node:crypto'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir = 'reports/ballantine'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({
  args: [
    '--use-gl=angle',
    '--use-angle=metal',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--enable-unsafe-webgpu',
  ],
})
const page = await browser.newPage({ viewport: { width: 1030, height: 661 } })
const errors = []
page.on('pageerror', (e) => {
  errors.push(e.message)
  console.log('Page', e.message.slice(0, 130))
})
page.on('console', (m) => {
  if (m.type() === 'error') console.log('Console', m.text().slice(0, 180))
})
const snap = async (name, ms = 330) => {
  await page.waitForTimeout(ms)
  const d = await page.evaluate(() => {
    let d = walkStudy.diagnostics()
    return [d.position.map((n) => +n.toFixed(2)), document.getElementById('subtitle').textContent]
  })
  console.log(name, ...d)
  await page.screenshot({ path: dir + '/' + name + '.jpg', quality: 92 })
  assert.equal(await page.locator('#recovery').isVisible(), false)
}
const shot = (id) => page.evaluate((id) => walkStudy.shot(id), id)
async function go(x, z) {
  const pos = await page.evaluate(
    ([x, z]) => {
      const w = walkStudy
      const { heading: h, position: p } = w.diagnostics()
      for (let i = 0; i < 800; i++) {
        w.pose()
        const [a, , b] = w.diagnostics().position,
          dx = x - a,
          dz = z - b,
          d = Math.hypot(dx, dz)
        if (d < 0.008) break
        const s = Math.min(d, w.ballantine() !== undefined ? 0.245 : 0.46)
        w.walk(
          (dx * Math.sin(h) - dz * Math.cos(h)) / d,
          (dx * Math.cos(h) + dz * Math.sin(h)) / d,
          s / (w.ballantine() !== undefined ? 3.2 : 6.48),
        )
        if (i > 0 && Math.abs(a - p[0]) + Math.abs(b - p[2]) < 1e-7) break
        p[0] = a
        p[2] = b
      }
      w.pose()
      return w.diagnostics().position
    },
    [x, z],
  )
  assert(Math.hypot(pos[0] - x, pos[2] - z) < 0.035, 'blocked on route to ' + [x, z] + ' at ' + pos)
}
try {
  const url = new URL(process.env.BASE_URL || 'http://127.0.0.1:4190/')
  url.search = new URLSearchParams({
    view: '70',
    study: '',
    studyRealm: randomBytes(8).toString('hex'),
    gpu: process.argv[2] || 'auto',
  })
  await page.goto(url.href)
  await page.waitForFunction(() => window.walkStudy, null, { timeout: 75000 })
  await snap('exterior', 1950)
  await shot(71)
  await snap('north', 730)
  await shot(72)
  await snap('globe', 900)
  const angle = () =>
    page.evaluate(() => walkStudy.scene.getObjectByName('Ballantine · Revolving geophysical globe').rotation.y)
  const before = await angle()
  await page.waitForTimeout(860)
  assert(Math.abs((await angle()) - before) > 0.002)
  await shot(73)
  await snap('lobby')
  await shot(70)
  await go(422.7, 41.02)
  await snap('entrance')
  await go(438, 41.02)
  await go(445.45, 41.02)
  await snap('flight')
  for (let i = 1; i <= 8; i++) {
    await go(451.9, 41.02)
    if (i === 1) await snap('turn')
    await go(451.9, 43.48)
    await go(445.25, 43.48)
    const h = await page.evaluate(() => walkStudy.ballantine())
    assert(Math.abs(h - (12.48 + 3.58 * i)) < 0.04, 'floor ' + i)
    if (i === 3) {
      await go(443.1, 43.48)
      await go(443.1, 36.15)
      await snap('classroom')
      await go(443.1, 41.02)
    } else if (i < 8) await go(445.25, 41.02)
  }
  await snap('eighth')
  for (let i = 8; i > 0; i--) {
    await go(451.9, 43.48)
    await go(451.9, 41.02)
    await go(445.25, 41.02)
    if (i > 1) await go(445.25, 43.48)
  }
  await go(412, 41.02)
  assert.equal(await page.evaluate(() => walkStudy.ballantine()), undefined)
  await shot(71)
  await go(447.35, -14.7)
  await go(450.8, -14.7)
  await go(450.8, -8.3)
  await snap('platform')
  await go(450.8, -12.1)
  await go(452.62, -12.1)
  await go(452.62, -4.23)
  await go(460, -4.23)
  await snap('north-wing')
  await go(460, 35.53)
  await go(443.5, 35.53)
  await go(443.5, 41.02)
  await go(412, 41.02)
  assert.equal(await page.evaluate(() => walkStudy.ballantine()), undefined)
  await shot(72)
  await go(447.35, -35)
  assert.equal(await page.evaluate(() => walkStudy.ballantine()), undefined)
  assert.deepEqual(errors, [])
  console.log(
    'Passed both entrances, globe motion, viewing platform, connecting hall, classroom and 16 flights up and down',
  )
} finally {
  await browser.close()
}
