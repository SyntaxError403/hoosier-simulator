import { chromium } from 'playwright'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
import sharp from 'sharp'
const base = process.env.BASE_URL ?? 'http://127.0.0.1:4190/'
const b = await chromium.launch({
  args: [
    '--use-gl=angle',
    '--use-angle=metal',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--enable-unsafe-webgpu',
  ],
})
const backend = process.argv[2] || 'auto',
  dir = 'reports/' + backend
const mobile = backend === 'mobile'
await fs.mkdir(dir, { recursive: true })
const page = await b.newPage({
  viewport: mobile ? { width: 390, height: 844 } : { width: 1920, height: 1080 },
  hasTouch: mobile,
  isMobile: mobile,
})
const result = { backend, errors: [], positions: [] }
const app = base + '?study&hdr=0&gpu=' + backend
page.on('pageerror', (e) => result.errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') result.errors.push(m.text().slice(0, 480))
})
const wait = async () => page.waitForFunction(() => window.walkStudy !== undefined, null, { timeout: 50000 })
const inspect = () => page.evaluate(() => window.walkStudy.diagnostics())
async function frame(name) {
  await page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))),
  )
  await page.screenshot({ path: dir + '/' + name + '.jpg', quality: 92 })
}
try {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Network.enable')
  if (backend === 'auto')
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 40,
      downloadThroughput: 50e6 / 8,
      uploadThroughput: 12e6 / 8,
    })
  await page.goto(app)
  await wait()
  await page.waitForTimeout(1100)
  result.cold = await inspect()
  result.transfer = await page.evaluate(() =>
    performance.getEntriesByType('resource').reduce((acc, entry) => acc + entry.transferSize, 0),
  )
  result.adapter = await page.evaluate(async () => {
    const gl = document.createElement('canvas').getContext('webgl2')
    return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
  })
  console.log(result.cold, result.adapter)
  if (mobile) {
    await frame('portrait')
    const start = (await inspect()).position
    const touch = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points })
    await touch('touchStart', [{ x: 78, y: 752 }])
    await touch('touchMove', [{ x: 78, y: 707 }])
    await page.waitForTimeout(550)
    await touch('touchEnd', [])
    assert.ok((await inspect()).position[0] - start[0] > 0.1)
    await page.locator('#menu').tap()
    await frame('settings')
    assert.equal(await page.locator('#settings').isVisible(), true)
  } else {
    await page.keyboard.press('2')
    await page.waitForTimeout(200)
    await page.evaluate(() => window.walkStudy.clear())
    await page.keyboard.down('w')
    await page.waitForTimeout(4200)
    await page.keyboard.up('w')
    result.motion = await inspect()
    console.log('walk', result.motion)
    assert.ok(result.motion.position[0] > 5)
    await page.locator('#audio').click()
    await page.waitForFunction(() => document.querySelector('#audio').textContent === 'Sound on')
    await page.keyboard.down('s')
    await page.waitForTimeout(800)
    await page.keyboard.up('s')
    await page.locator('#audio').click()
    for (const i of [1, 2, 3, 4]) {
      await page.keyboard.press(String(i))
      await frame('G' + i)
      result.positions.push((await inspect()).position)
    }
    await page.evaluate(() => window.walkStudy.inspection(-1.77, -3.58, 90, 49))
    await frame('lantern')
    await page.locator('#menu').click()
    await page.locator('#motion').check()
    await page.locator('#close').click()
    await page.evaluate(() => window.walkStudy.shot(3))
    await frame('bounce-on')
    await page.evaluate(() => window.walkStudy.light(0))
    await frame('bounce-off')
    const bytes = async (key) =>
      sharp(dir + '/bounce-' + key + '.jpg')
        .greyscale()
        .raw()
        .toBuffer()
    const [on, off] = await Promise.all([bytes('on'), bytes('off')])
    result.bounceDelta = on.reduce((a, v, i) => a + v - off[i], 0) / on.length
    assert.ok(result.bounceDelta > 0.1)
    result.traversal = await page.evaluate(() => {
      const w = window.walkStudy
      w.light(1)
      const route = [
        [-38.8, -6.15],
        [-20, -6.15],
        [-15, 0],
        [0, 0],
        [28.8, 0],
      ]
      const positions = []
      const path = route.concat(route.slice(0, -1).reverse())
      for (let j = 0; j < path.length - 1; j++) {
        const [x, z] = path[j],
          dx = path[j + 1][0] - x,
          dz = path[j + 1][1] - z
        const n = Math.ceil(Math.hypot(dx, dz) / 0.04)
        const [xx, , zz] = j === 0 ? [x, 0, z] : w.diagnostics().position
        w.inspection(xx, zz, (Math.atan2(dx, -dz) * 180) / Math.PI, 0)
        for (let i = 0; i < n; i++) w.walk(1, 0, Math.hypot(dx, dz) / n / 6.48)
        w.pose()
        positions.push(w.diagnostics().position)
      }
      w.inspection(-2, -3.6, 90, 0)
      for (let k = 0; k < 60; k++) w.walk(1, 0, 0.025)
      w.pose()
      return { positions, wall: w.diagnostics().position }
    })
    assert.ok(result.traversal.wall[0] < -1)
    assert.ok(
      Math.abs(result.traversal.positions[3][0] - 28.8) < 0.01 &&
        Math.abs(result.traversal.positions[7][0] + 38.8) < 0.01,
    )
    if (backend === 'auto') {
      await page.evaluate(() => window.walkStudy.shot(2))
      await page.setViewportSize({ width: 3840, height: 2160 })
      await page.locator('#menu').click()
      await page.locator('#native').check()
      await page.locator('#close').click()
      await frame('native4k')
      assert.equal((await inspect()).size[0], 3840)
      await page.setViewportSize({ width: 1920, height: 1080 })
    }
    await page.reload()
    await wait()
    result.repeatMs = (await inspect()).readyMs
  }
  assert.deepEqual(result.errors, [])
  console.log('Passed', backend, result.bounceDelta || '', result.repeatMs || '')
} finally {
  await fs.writeFile(dir + '/results.json', JSON.stringify(result, null, 2))
  await b.close()
}
