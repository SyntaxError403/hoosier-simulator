import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const b = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=metal', '--enable-webgl', '--ignore-gpu-blocklist'],
})
const dir = 'reports/resources'
await fs.mkdir(dir, { recursive: true })
const errors = []
try {
  const p = await b.newPage({ viewport: { width: 1120, height: 704 } })
  p.on('pageerror', (e) => errors.push(e.message))
  const base = process.env.BASE_URL || 'http://127.0.0.1:4190/'
  await p.goto(base + '?study&gpu=gl&view=58')
  const start = () => p.waitForFunction(() => window.walkStudy?.diagnostics().fps > 0, null, { timeout: 40000 })
  const read = async () => {
    const { resources, size, stream, officeY, fps } = await p.evaluate(() => window.walkStudy.diagnostics())
    console.log(resources, size, stream.resident, fps)
    return { resources, size, stream, officeY }
  }
  await start()
  const initial = await read()
  assert.ok(initial.resources.graphicsMB > 0 && initial.resources.texturesMB > 0)
  await p.locator('#meter').click()
  assert.ok(await p.locator('#resources').isVisible())
  await p.screenshot({ path: dir + '/monitor.jpg', quality: 92 })
  await p.locator('#economy').check()
  assert.equal(new URL(p.url()).searchParams.get('safe'), '1')
  assert.match(await p.locator('#powerHint').textContent(), /smaller textures/)
  await p.waitForFunction(() => window.walkStudy.diagnostics().stream.limit === 7)
  const low = await read()
  assert.equal(low.resources.tier, 2)
  assert.ok(low.size[0] < initial.size[0] && low.stream.resident <= 7)
  await p.keyboard.press('Escape')
  assert.ok(!(await p.locator('#resources').isVisible()))
  await p.evaluate(() => window.walkStudy.shot(2))
  await p.waitForTimeout(2800)
  const gates = await read()
  assert.ok(gates.resources.released > initial.resources.released)
  assert.ok(gates.stream.resident <= 10)
  await p.evaluate(() => window.walkStudy.shot(58))
  await p.waitForTimeout(900)
  assert.equal((await read()).officeY, 5.4)
  await p.screenshot({ path: dir + '/revisit.jpg', quality: 92 })
  // Simulate a context drop on this test page only. Exercise the actual backend callback.
  await p.evaluate(() =>
    document.querySelector('#view').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext(),
  )
  await p.locator('#recovery').waitFor({ timeout: 6000 })
  await p.screenshot({ path: dir + '/recovery.jpg', quality: 92 })
  await Promise.all([p.waitForEvent('framenavigated'), p.locator('#retry').click()])
  await start()
  const restarted = await read()
  assert.equal(restarted.officeY, 5.4)
  assert.equal(restarted.resources.safeStart, true)
  assert.equal(restarted.resources.tier, 2)
  assert.ok(restarted.resources.texturesMB < initial.resources.texturesMB)
  await p.locator('#meter').click()
  await p.locator('#economy').uncheck()
  assert.equal(new URL(p.url()).searchParams.has('safe'), false)
  assert.match(await p.locator('#powerHint').textContent(), /full-size textures/)
  await p.locator('#menu').click()
  await Promise.all([p.waitForEvent('framenavigated'), p.locator('#detailRestart').click()])
  await start()
  assert.equal((await read()).resources.safeStart, false)
  // Simulate a browser reclaiming a background tab, even without a URL flag.
  await p.addInitScript(() => Object.defineProperty(document, 'wasDiscarded', { value: true }))
  await p.reload()
  await start()
  assert.equal((await read()).resources.safeStart, true)
  assert.deepEqual(errors, [])
  console.log('Resource controls, reduced load, scene re-entry and graphics restart passed.')
} finally {
  await b.close()
}
