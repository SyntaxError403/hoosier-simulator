import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'

const mobile = process.argv[2] === 'mobile'
const base = process.env.BASE_URL || 'http://127.0.0.1:4190/'
const dir = 'reports/streets/' + (mobile ? 'phone' : 'desktop')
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
const page = await browser.newPage(
  mobile
    ? {
        isMobile: true,
        hasTouch: true,
        viewport: { width: 402, height: 840 },
        screen: { width: 402, height: 874 },
        deviceScaleFactor: 3,
      }
    : { viewport: { width: 1280, height: 780 } },
)
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 240))
})
const state = () => page.evaluate(() => walkStudy.diagnostics())
async function snap(name) {
  await page.waitForTimeout(530)
  const d = await state()
  console.log(
    name,
    d.roomID,
    d.position.map((n) => n.toFixed(2)),
    d.resources.graphicsMB,
    d.backend,
  )
  assert.equal(await page.isVisible('#recovery'), false)
  await page.screenshot({ path: dir + '/' + name + '.jpg', scale: 'css', quality: 90 })
}
try {
  await page.addInitScript(() => localStorage.setItem('bloomington.solo', 'yes'))
  await page.goto(base + '?study&place=TASTEOFINDIA&gpu=' + (mobile ? 'gl' : 'auto'))
  await page.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, {
    timeout: 60000,
  })
  const props = await page.evaluate(() => {
    const root = walkStudy.scene.getObjectByName('Mapped street furniture')
    let lamps = 0
    for (const m of root.children.filter((m) => m.geometry.name === 'Cast post, arm and shade')) {
      const bulbs = root.children.find((g) => g.geometry.name === 'Pendant globe' && g.name === m.name)
      if (
        !bulbs ||
        bulbs.count !== m.count ||
        !m.instanceMatrix.array.every((v, i) => v === bulbs.instanceMatrix.array[i])
      )
        throw Error('Detached globe')
      lamps += m.count
    }
    for (const m of root.children) {
      const a = m.instanceMatrix.array
      for (let i = 0; i < m.count; i++) {
        const x = a[16 * i + 12],
          z = a[16 * i + 14]
        if (x > -373 && x < -283 && z > 56 && z < 100) throw Error('Fixture inside Fourth Street parking lot')
      }
    }
    return { ...root.userData.streetProps, verified: lamps }
  })
  console.log(props)
  assert.ok(props.lamps > 0 && props.bins > 0 && props.stops > 0)
  assert.equal(props.verified, props.lamps)
  for (const [name, x, z, yaw, pitch] of [
    ['taste-west', -315.43, 104, 309, 3],
    ['municipal', -356, 103, 0, 0],
    ['fourth-light', -313, 104, 265, 15],
    ['kirkwood-light', -23, 1, 270, 6],
  ]) {
    await page.evaluate((a) => walkStudy.inspection(...a), [x, z, yaw, pitch])
    await page.waitForTimeout(1400)
    await snap(name)
  }
  assert.deepEqual(errors, [])
} finally {
  console.log(errors)
  await browser.close()
}
