import { chromium } from 'playwright'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
const backend = process.argv[2] || 'auto',
  path = 'reports/tour-' + backend
await fs.mkdir(path, { recursive: true })
const browser = await chromium.launch({
  args: [
    '--use-gl=angle',
    '--use-angle=metal',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--enable-unsafe-webgpu',
  ],
})
const pg = await browser.newPage({ viewport: { width: 1220, height: 760 }, reducedMotion: 'reduce' })
const errors = [],
  stats = {}
pg.on('pageerror', (e) => {
  errors.push(e.message)
  console.log(e.message)
})
pg.on('console', (m) => {
  if (m.type() === 'error') {
    errors.push(m.text())
    console.log(m.text().slice(0, 250))
  }
})
try {
  await pg.goto((process.env.BASE_URL || 'http://127.0.0.1:4190/') + '?study&gpu=' + backend)
  await pg.waitForFunction(() => !!window.walkStudy, null, { timeout: 60000 })
  const snap = async (name) => {
    await pg.evaluate(
      () =>
        new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))),
        ),
    )
    if (name !== 'map') await pg.waitForFunction(() => !window.walkStudy.diagnostics().stream.pending)
    stats[name] = await pg.evaluate(() => window.walkStudy.diagnostics())
    await pg.screenshot({ path: path + '/' + name + '.jpg', quality: 91 })
    console.log(
      name,
      stats[name].position.map((n) => n.toFixed(2)),
      stats[name].triangles,
    )
  }
  await pg.waitForTimeout(1700)
  await snap('spring')
  await pg.keyboard.press('m')
  await pg.waitForSelector('#atlas[open]')
  await snap('map')
  await pg.keyboard.press('Escape')
  for (const [key, name] of [
    ['stadium', 'Memorial Stadium · South entrance'],
    ['field', 'Football field'],
    ['wells', 'Wells Library'],
    ['union', 'Indiana Memorial Union'],
    ['dunn', 'East Kirkwood Avenue'],
    ['vonlee', 'IU Innovates · Von Lee'],
    ['gates', 'Sample Gates'],
  ]) {
    await pg.locator('#map').click()
    const link = pg.locator('#atlas .places button').filter({ hasText: name }).first()
    await link.click({ timeout: 7500 })
    await pg.waitForSelector('#atlas[open]', { state: 'detached' })
    await snap(key)
    if (key === 'field') {
      await pg.locator('#portal').click()
      assert.ok((await pg.evaluate(() => window.walkStudy.diagnostics().position[2])) > -1450)
      await pg.keyboard.press('8')
      await pg.evaluate(() => {
        window.walkStudy.jump(65, -1593, 96, 2)
      })
      await snap('sideline')
    }
  }
  assert.ok(Math.abs(stats.field.position[2]+1593.35) < .1 && Math.abs(stats.field.position[0]-76.45) > 25)
  assert.deepEqual(stats.field.position,stats.sideline.position)
  assert.ok(stats.wells.position[0] > 700 && Math.abs(stats.union.position[0] - 206.84)<.1 && Math.abs(stats.union.position[2] + 196.7)<.1)
  assert.ok(stats.gates.position[0] === -17.76 && stats.vonlee.position[0] === -73)
  for (const [key, p] of Object.entries({
    cyclists: [-55, 7, 18, -8],
    store: [-31, 0, 225, 8],
    franklin: [28, -19, 0, 9],
    bed: [-12, 1.4, 7, -21],
    plaque: [0, -1.76, 0, -15],
    crosswalk: [-39, 1, 124, 6],
    bryan: [5, 2, 180, 16],
  })) {
    await pg.evaluate((args) => window.walkStudy.jump(...args), p)
    await snap(key)
  }
  assert.deepEqual(errors, [])
} finally {
  await fs.writeFile(path + '/report.json', JSON.stringify({ stats, errors }, null, 2))
  await browser.close()
}
