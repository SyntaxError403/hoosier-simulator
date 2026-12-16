import { chromium, firefox } from 'playwright'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
const mode = process.argv[2] || 'auto'
const b =
  mode === 'firefox'
    ? await firefox.launch({ firefoxUserPrefs: { 'webgl.force-enabled': true, 'webgl.disabled': false } })
    : await chromium.launch({
        args: [
          '--use-gl=angle',
          '--use-angle=metal',
          '--enable-webgl',
          '--ignore-gpu-blocklist',
          '--enable-unsafe-webgpu',
        ],
      })
const dir = 'reports/vision/' + mode
await fs.mkdir(dir, { recursive: true })
const pg = await b.newPage({ viewport: { width: 1100, height: 710 }, reducedMotion: 'reduce' })
const errors = []
pg.on('pageerror', (e) => {
  console.log(e.message)
  errors.push(e.message)
})
pg.on('console', (m) => {
  if (m.type() === 'error' || m.text().includes('unavailable')) errors.push(m.text())
  if (m.type() === 'warning' || m.type() === 'error') console.log(m.text().slice(0, 230))
})
try {
  await pg
    .goto((process.env.BASE_URL || 'http://127.0.0.1:4190/') + '?study&gpu=' + mode, { waitUntil: 'commit' })
    .catch((e) => {
      if (!e.message.includes('interrupted by another navigation')) throw e
    })
  if ((await pg.title()) === 'Blocked Page') throw Error('Automated browser navigation blocked')
  await pg.waitForFunction(
    () => window.walkStudy || document.getElementById('loading')?.textContent.includes('could not start'),
    null,
    { timeout: 35000 },
  )
  const stats = () => pg.evaluate(() => window.walkStudy.diagnostics())
  const snap = async (name) => {
    await pg.waitForTimeout(480)
    await pg.screenshot({ path: dir + '/' + name + '.jpg', quality: 95 })
  }
  await pg.waitForFunction(() =>
    ['hoodie', 'hiker'].every((model) =>
      window.walkStudy.scene
        .getObjectByName('Little 500 practice · Indiana Avenue')
        .children.some((a) => a.visible && a.name === model),
    ),
  )
  await pg.waitForFunction(
    () =>
      window.walkStudy.diagnostics().stream.pending === 0 &&
      window.walkStudy.scene
        .getObjectByName('Little 500 practice · Indiana Avenue')
        .children.filter((a) => a.visible && a.name === 'hoodie').length >= 2,
  )
  await pg.waitForTimeout(500)
  const start = await stats()
  console.log(start)
  await snap('gates')
  const batches = await pg.evaluate(async () => {
    const w = window.walkStudy
    const parts = []
    w.scene.traverseVisible((obj) => {
      if (obj.userData.partition) parts.push(obj)
    })
    const sample = async (enabled) => {
      for (const part of parts) part.frustumCulled = enabled
      for (let i = 0; i < 4; i++) await new Promise((resolve) => requestAnimationFrame(resolve))
      return w.diagnostics().triangles
    }
    return { all: await sample(false), culled: await sample(true) }
  })
  console.log('static detail culling', batches)
  assert.ok(batches.culled < batches.all)
  for (const model of ['hoodie', 'hiker']) {
    const close = await pg.evaluate((model) => {
      const w = window.walkStudy
      const people = w.scene
        .getObjectByName('Little 500 practice · Indiana Avenue')
        .children.filter((a) => a.visible && a.name === model)
      for (const a of people) {
        const { x, z } = a.position,
          yaw = a.rotation.y
        const dir = [Math.sin(yaw), Math.cos(yaw)]
        let tris = 0,
          kit
        a.traverse((m) => {
          if (!m.isSkinnedMesh) return
          tris = m.geometry.groups[1].count / 3
          kit = m.material[0].map.name
          if (m.material[0].map === m.material[1].map) throw Error('Eye tint shared with outfit')
        })
        if (model === 'hoodie' && kit !== 'hoodie0') continue
        if (w.inspection(x + dir[0] * 1.1, z + dir[1] * 1.1, (-yaw * 180) / Math.PI, -4))
          return { tris, kit, x, z, yaw }
      }
    }, model)
    console.log(model, close)
    assert.ok(close?.tris > 0)
    await snap(model)
    await pg.keyboard.press('2')
    await pg.waitForTimeout(250)
  }
  assert.equal(start.baked, true)
  await pg.keyboard.press('g')
  assert.equal((await stats()).bounce, 0)
  await pg.keyboard.press('g')
  assert.equal((await stats()).bounce, 1)
  const visits = []
  for (const i of [3, 4, 5, 8, 2]) {
    await pg.keyboard.press(String(i))
    await pg.evaluate(
      () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))),
    )
    await pg.waitForFunction(() => !window.walkStudy.diagnostics().stream.pending)
    await snap('shot' + i)
    const s = await stats()
    assert.ok(s.stream.resident <= s.stream.limit)
    console.log(i, s.ray, s.stream.evicted, s.stream.pending)
    visits.push(s)
  }
  assert.ok(visits.at(-1).stream.evicted > 0)
  assert.deepEqual(errors, [])
  await fs.writeFile(dir + '/stats.json', JSON.stringify({ start, batches, visits }, null, 2))
} finally {
  await b.close()
}
