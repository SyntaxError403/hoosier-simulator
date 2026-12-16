import { chromium } from 'playwright'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
const backend = process.argv[2] || 'gl'
const browser = await chromium.launch({
  args: [
    '--use-gl=angle',
    '--use-angle=metal',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--enable-unsafe-webgpu',
  ],
})
const output = 'reports/life/' + backend
await fs.mkdir(output, { recursive: true })
const page = await browser.newPage({ viewport: { width: 1100, height: 720 }, reducedMotion: 'reduce' })
const errors = []
page.on('pageerror', (e) => {
  console.log(e.message)
  errors.push(e.message)
})
page.on('console', (m) => {
  if (m.type() === 'error' || m.text().includes('unavailable')) {
    console.log(m.text().slice(0, 180))
    errors.push(m.text())
  }
})
try {
  const url = (process.env.BASE_URL || 'http://127.0.0.1:4190/') + '?study&view=64&gpu=' + backend
  await page.goto(url)
  await page.waitForFunction(() => window.walkStudy?.diagnostics().fps > 0)
  const actors = () =>
    page.evaluate(() =>
      window.walkStudy.scene
        .getObjectByName('Little 500 practice · Indiana Avenue')
        .children.filter((g) => g.visible)
        .map((g) => [g.name, ...g.position.toArray().map((i) => +i.toFixed(2))]),
    )
  const expectActor = async (name) =>
    assert.ok(
      (await actors()).some((a) => a[0].startsWith(name)),
      name + ' missing',
    )
  const snap = async (name, view) => {
    if (view)
      assert.notEqual(
        await page.evaluate(
          (v) => (Array.isArray(v) ? window.walkStudy.inspection(...v) : window.walkStudy.shot(v)),
          view,
        ),
        false,
        'inaccessible ' + name,
      )
    await page.waitForTimeout(1150)
    const stats = await page.evaluate(() => window.walkStudy.diagnostics())
    assert.ok(stats.baked)
    assert.equal(stats.backend, backend === 'gl' ? 'WebGL 2' : 'WebGPU')
    console.log(name, stats.fps, stats.resources.graphicsMB, stats.draws)
    await page.screenshot({ path: output + '/' + name + '.jpg', quality: 94 })
  }
  await snap('study')
  await expectActor('laptop')
  await snap('laptop', [-10, -2.98, 44, -23])
  await snap('book', [-16.34, 2.83, 129, -18])
  await expectActor('book')
  await snap('kirkwood', 65)
  await expectActor('scooter')
  await snap('scooter', [-49.53, -3.34, 129, -14])
  await snap('gates', 2)
  await snap('walk', 66)
  await expectActor('Grey squirrel')
  await expectActor('Street banner')
  await snap('squirrel', [25.86, -1.04, 53, -53])
  await snap('banners', [-56, -5.77, 90, 12])
  await snap('park', [651.55, -537.35, 181, -9])
  await expectActor('laptop')
  await snap('union', 21)
  await snap('wells', 22)
  await snap('crescent', 14)
  const pool = () =>
    page.evaluate(
      () =>
        window.walkStudy.scene
          .getObjectByName('Little 500 practice · Indiana Avenue')
          .children.filter((o) => o.userData.footway).length,
    )
  assert.ok((await pool()) > 0 && (await pool()) <= 11)
  await snap('return', 65)
  const movement = () =>
    page.evaluate(() => {
      const root = window.walkStudy.scene.getObjectByName('Little 500 practice · Indiana Avenue')
      const scooter = root.children.find((g) => g.name === 'scooter' && g.visible && g.position.x < -43)
      const banner = root.children.find((g) => g.name.startsWith('Street banner') && g.visible)
      return [scooter?.position.x, banner?.children[1].morphTargetInfluences[0]]
    })
  const stopped = await movement()
  assert.ok(stopped.every(Number.isFinite))
  await page.waitForTimeout(260)
  assert.deepEqual(await movement(), stopped)
  await page.evaluate(() => document.getElementById('motion').click())
  await page.waitForTimeout(720)
  const moving = await movement()
  assert.ok(moving[0] < stopped[0] - 0.6 && moving[1] !== stopped[1])
  await page.evaluate(() => document.getElementById('economy').click())
  await snap('economy', 2)
  await expectActor('laptop')
  assert.ok((await pool()) <= 11)
  assert.equal(await page.evaluate(() => window.walkStudy.diagnostics().resources.tier), 2)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
