// Use the regular production renderer and a solo local session to inspect
// both sides of a street. Run tests/streets.mjs first to rebuild the index.
import { chromium } from 'playwright'
import fs from 'node:fs/promises'
const [query, max, offset] = process.argv.slice(2)
const rows = JSON.parse(await fs.readFile('reports/streets/coverage.json', 'utf8'))
const row = rows.find((s) => s.name.toLowerCase() === query?.toLowerCase())
if (!row) {
  console.log(
    rows
      .filter((s) => s.frontages.length)
      .map((s) => s.name + ' (' + s.frontages.length + ')')
      .join('\n'),
  )
  if (query) throw Error('Use a full street name from this list')
} else {
  const dir = 'reports/streets/' + row.name.replace(/[^a-z0-9]+/gi, '-')
  const offsetN = Math.max(0, Number(offset) || 0)
  const frames = row.frontages.filter((f) => f.view).slice(offsetN, offsetN + (Number(max) || Infinity))
  await fs.mkdir(dir, { recursive: true })
  console.log(row.name, frames.length, 'views to render,', row.motorWays, 'motor ways')
  const browser = await chromium.launch({
    args: ['--use-gl=angle','--use-angle=metal','--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-webgpu'],
  })
  try {
    const p = await browser.newPage({ viewport: { width: 1152, height: 720 } })
    p.on('pageerror',e=>console.error(e.message))
    await p.addInitScript(() => localStorage.setItem('bloomington.solo', 'yes'))
    await p.goto((process.env.BASE_URL || 'http://127.0.0.1:4190/') + '?study')
    await p.waitForFunction(() => window.walkStudy && document.getElementById('boot').hidden, null, {
      timeout: 75000,
    })
    for (const { id, name, kind, view } of frames) {
      await p.evaluate((v) => walkStudy.jump(...v), view)
      await p.waitForTimeout(1100)
      if (await p.isVisible('#recovery')) throw Error('Renderer stopped during building ' + id)
      console.log(id, name || kind, view.join(','))
      await p.screenshot({ path: dir + '/' + id + '.jpg', quality: 92 })
    }
  } finally {
    await browser.close()
  }
}
