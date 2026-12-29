// Separate teleport and tile assembly cost from steady movement and rendering.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  channel: process.env.CHROME_CHANNEL,
  args: ['--enable-webgl', '--use-angle=metal', '--enable-unsafe-webgpu', '--ignore-gpu-blocklist'],
})
try {
  const page = await b.newPage({ viewport: { width: 1100, height: 720 }, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 160))
  })
  await page.addInitScript(() => localStorage.setItem('bloomington.solo', 'yes'))
  await page.goto(
    (process.env.BASE_URL || 'http://127.0.0.1:5190/') + '?study&view=64&gpu=' + (process.argv[2] || 'auto'),
  )
  await page.waitForFunction(() => window.walkStudy?.diagnostics().fps > 0, null, { timeout: 120000 })
  for (const [name, view] of [
    ['Kirkwood', 65],
    ['Park', [651.55, -537.35, 181, -9]],
    ['Union', 21],
    ['Wells', 22],
    ['Park again', [651.55, -537.35, 181, -9]],
  ]) {
    const output = await page.evaluate(async (v) => {
      const start = performance.now()
      if (Array.isArray(v)) walkStudy.inspection(...v)
      else walkStudy.shot(v)
      let prev = start,
        ready = 0
      const windows = [[], []]
      while (!ready || prev - ready < 6000) {
        await new Promise(requestAnimationFrame)
        const now = performance.now()
        windows[ready ? 1 : 0].push(now - prev)
        prev = now
        if (!ready && now - start >= 1200 && walkStudy.diagnostics().stream.pending === 0) ready = now
        if (now - start > 45000) throw Error('Did not settle')
      }
      const d = walkStudy.diagnostics()
      return [
        d.backend,
        d.resources.profile,
        Math.round(ready - start),
        ...windows.map((samples) => {
          samples.sort((a, b) => a - b)
          return {
            fps: Math.round((samples.length * 1000) / samples.reduce((a, b) => a + b)),
            p95: Math.round(samples[Math.floor(samples.length * 0.95)]),
            max: Math.round(samples.at(-1)),
          }
        }),
      ]
    }, view)
    console.log(name, JSON.stringify(output))
  }
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
