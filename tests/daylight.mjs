import { chromium } from 'playwright'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
import sharp from 'sharp'
const gpu = process.argv[2] || 'auto'
const browser = await chromium.launch({
  args: [
    '--use-gl=angle',
    '--use-angle=metal',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--enable-unsafe-webgpu',
  ],
})
const dir = 'reports/daylight/' + gpu
await fs.mkdir(dir, { recursive: true })
const errors = []
try {
  const page = await browser.newPage({ viewport: { width: 1250, height: 800 }, reducedMotion: 'reduce' })
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') {
      console.log(m.text().slice(0, 240))
      if (m.type() === 'error') errors.push(m.text())
    }
  })
  await page.goto((process.env.BASE_URL || 'http://127.0.0.1:4190/') + '?study&gpu=' + gpu)
  await page.waitForFunction(() => !!window.walkStudy)
  await page.waitForTimeout(1450)
  const result = {}
  for (const [name, pose] of Object.entries({
    gates: 2,
    canopy: [-11, 0, 351, 44],
    treetop: [7.7, -1, 155, 49],
    leaves: [-11, 1.12, 12, 15],
    bed: [-10, 1, 165, -19],
    town: 4,
    clouds: [-28, 0, 80, 37],
    sun: [-28, 0, 242.103, 52.97],
  })) {
    await page.evaluate(
      (p) => (Array.isArray(p) ? window.walkStudy.jump(...p) : window.walkStudy.shot(p)),
      pose,
    )
    await page.waitForTimeout(350)
    const shot = await page.screenshot({ path: dir + '/' + name + '.jpg', quality: 95 })
    result[name] = await page.evaluate(() => window.walkStudy.diagnostics())
    if (name === 'clouds' || name === 'sun') {
      const { data, info } = await sharp(shot).removeAlpha().raw().toBuffer({ resolveWithObject: true })
      let sky = 0,
        cloud = 0
      for (let i = 0; i < data.length; i += 3) {
        if (data[i + 2] > 155 && data[i + 2] - data[i] > 54) sky++
        if (data[i] > 180 && data[i + 1] > 187 && data[i + 2] > 195) cloud++
      }
      const middle = 3 * (info.width * Math.floor(info.height / 2) + Math.floor(info.width / 2))
      const pixel = Array.from(data.slice(middle, middle + 3))
      result[name].illustration = { sky, cloud, pixel }
      console.log(name, sky, cloud, pixel)
    }
  }
  await fs.writeFile(dir + '/checks.json', JSON.stringify(result, null, 2))
  assert.equal(result.gates.baked, true)
  assert.ok(result.clouds.illustration.sky > 90000)
  assert.ok(result.clouds.illustration.cloud > 10000)
  assert.ok(result.sun.illustration.pixel.every((x) => x > 230))
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
