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
  await p.goto(url + '?study&view=11&gpu=' + gpu)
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
  const first = await snap('square', null, 1100)
  await p.keyboard.press('e')
  assert.ok((await snap('upstairs')).upstairs)
  await p.keyboard.press('e')
  assert.ok(!(await snap('entry')).upstairs)
  await snap('jimmy', [-160, 3.4, 187, 17])
  await snap('court-yard', [-166.8, 9.33, 167, 15])
  await snap('balcony', [-172.3, 4.52, 183, 18])
  await snap('pub-angle', [-147.55, 3.21, 239, 9])
  if (!process.env.SHORT) {
    await snap('pub-walk', 12)
    await p.evaluate(() => {
      window.walkStudy.walk(1, 0, 1)
      window.walkStudy.pose()
    })
    await snap('pub-rail')
    await p.keyboard.press('p')
    await p.keyboard.press('m')
    await p.locator('#atlas input').fill('Insomnia Cookies')
    await p.locator('#atlas input').press('Enter')
    await p.waitForFunction(() => document.getElementById('place').textContent === 'Dunnkirk Square')
    assert.ok(first.baked)
  }
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
