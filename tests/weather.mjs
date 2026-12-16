import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const base = process.env.BASE_URL || 'http://127.0.0.1:4190/'
const gpu = process.argv[2] || 'auto'
const dir = 'reports/weather/'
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
const p = await b.newPage({ viewport: { width: 1064, height: 680 } })
const errors = []
p.on('pageerror', (e) => {
  errors.push(e.message)
  console.log(e.message)
})
p.on('console', (m) => {
  if (m.type() === 'error') console.log(m.text().slice(0, 140))
})
await p.addInitScript(() => {
  localStorage.setItem('bloomington.solo', 'yes')
})
try {
  await p.goto(base + '?study&gpu=' + gpu)
  await p.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, {
    timeout: 65000,
  })
  const snap = async (mode) => {
    await p.evaluate((key) => {
      const select = document.querySelector('#dayTime')
      if (select.value === key) return
      select.value = key
      select.dispatchEvent(new Event('change'))
    }, mode)
    await p.waitForFunction(
      (key) => !!walkStudy.scene.getObjectByName('Bloomington rain')?.visible === (key === 'rain'),
      mode,
      { timeout: 10000 },
    )
    await p.waitForTimeout(250)
    const state = await p.evaluate(() => {
      const { scene, diagnostics } = walkStudy
      return {
        mode: diagnostics().time,
        ambient: scene.environmentIntensity,
        rain: scene.getObjectByName('Bloomington rain')?.visible,
      }
    })
    console.log(gpu, mode, state)
    assert.equal(state.mode, mode)
    await p.screenshot({ path: dir + mode + '-' + gpu + '.jpg', quality: 90 })
    return state
  }
  const day = await snap('afternoon')
  await snap('autumn')
  const night = await snap('night')
  assert.ok(night.ambient < day.ambient * 0.2)
  assert.ok((await snap('rain')).rain)
  await p.evaluate(() => walkStudy.shot(41))
  await p.waitForFunction(() => !walkStudy.scene.getObjectByName('Bloomington rain').visible, null, {
    timeout: 5000,
  })
  await p.evaluate(() => walkStudy.shot(2))
  await p.waitForFunction(() => walkStudy.scene.getObjectByName('Bloomington rain').visible, null, {
    timeout: 5000,
  })
  assert.equal((await snap('cycle')).rain, false)
  const sun = () =>
    p.evaluate(() => walkStudy.scene.children.find((c) => c.isDirectionalLight).position.toArray())
  const a = await sun()
  await p.waitForFunction(
    (from) =>
      !walkStudy.scene.children
        .find((c) => c.isDirectionalLight)
        .position.equals({ x: from[0], y: from[1], z: from[2] }),
    a,
    { timeout: 15000 },
  )
  assert.notDeepEqual(await sun(), a)
  const b = await p.evaluate(() => {
    const { scene } = walkStudy
    const atmosphere = scene.getObjectByName('Kloofendal · spring daylight')
    const hidden = { position: atmosphere.position }
    atmosphere.advance(90, hidden)
    const midnight = scene.environmentIntensity
    atmosphere.advance(180, hidden)
    return [midnight, scene.environmentIntensity]
  })
  assert.ok(b[1] > b[0] * 4)
  assert.deepEqual(await snap('afternoon'), { ...day, rain: false })
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
