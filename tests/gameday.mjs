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
  await p.goto(url + '?study&view=8&gpu=' + gpu)
  await p.waitForFunction(() => !!window.walkStudy)
  const frame = async (id) => {
    await p.waitForTimeout(650)
    await p.screenshot({ path: dir + '/' + id + '.jpg', quality: 96 })
    const s = (stats[id] = await p.evaluate(() => window.walkStudy.diagnostics()))
    console.log(id, s.position, s.triangles, s.fps)
  }
  await frame('entry')
  const fans = await p.evaluate(() => {
    let n = 0
    window.walkStudy.scene.traverseVisible((o) => (n += o.userData.fans || 0))
    return n
  })
  console.log('total fans', fans)
  assert.ok(fans > 30000)
  await p.evaluate(() => window.walkStudy.jump(76, -1593, 90, 13))
  await frame('stands')
  await p.evaluate(() => window.walkStudy.jump(106, -1593, 90, 25))
  await frame('front')
  await p.evaluate(() => window.walkStudy.jump(76, -1593, 270, 10))
  await frame('press')
  await p.keyboard.press('e')
  await frame('stadium')
  assert.deepEqual(errors, [])
} finally {
  await fs.writeFile(dir + '/checks.json', JSON.stringify(stats, null, 2))
  await b.close()
}
