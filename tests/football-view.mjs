import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
const gpu = process.argv[2] || 'gl'
const dir = 'reports/football/' + gpu
await mkdir(dir, { recursive: true })
const url = new URL(process.env.BASE_URL || 'http://127.0.0.1:4190/')
url.search = new URLSearchParams({ study: '', view: 8, gpu })
const b = await chromium.launch({
  args: [
    '--use-gl=angle',
    '--use-angle=metal',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--enable-unsafe-webgpu',
  ],
})
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 780 }, hasTouch: true })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.addInitScript(() => localStorage.setItem('bloomington.solo', 'yes'))
  await p.goto(url.href)
  await p.waitForFunction(() => window.walkStudy?.football(), null, { timeout: 90000 })
  const state = () => p.evaluate(() => window.walkStudy.football())
  const position = () => p.evaluate(() => window.walkStudy.diagnostics().position)
  const start = await position(),
    game = await state()
  assert(Math.abs(start[0] - 49.65) < 0.01 && Math.abs(start[2] + 1593.35) < 0.01)
  assert.equal(game.players.length, 22)
  assert(game.following)
  await p.waitForFunction((g) => window.walkStudy.football()?.clock !== g.clock, game)
  await p.screenshot({ path: dir + '/sideline.jpg' })
  await p.click('#trackPlay')
  await p.waitForFunction(() => !window.walkStudy.football().following)
  await p.click('#trackPlay')
  await p.waitForFunction(() => window.walkStudy.football().following)
  await p.keyboard.press('f')
  await p.waitForSelector('#kicks:visible')
  assert.equal(await state(), null)
  assert(!(await p.isVisible('#sideline')))
  await p.keyboard.press('Escape')
  await p.waitForSelector('#sideline:visible')
  assert.deepEqual(await position(), start)
  assert.notEqual((await state()).t, game.t)
  await p.keyboard.press('e')
  await p.waitForSelector('#sideline', { state: 'hidden' })
  assert((await position())[2] > -1450)
  await p.waitForFunction(() => document.getElementById('portal').textContent.includes('Watch from sideline'))
  await p.click('#portal')
  await p.waitForSelector('#sideline:visible')
  await p.evaluate(() => window.walkStudy.jump(76.45, -1593.35))
  assert.deepEqual(await position(), start)
  await p.evaluate(() => {
    const s = window.walkStudy
    s.inspection(49.65, -1593.35, 90, 0)
    s.walk(1, 0, 1)
    s.pose()
  })
  const edge = await position()
  assert(edge[0] > start[0] && edge[0] <= 51.11)
  await p.keyboard.press('8')
  await p.setViewportSize({ width: 390, height: 844 })
  await p.locator('#trackPlay').tap()
  await p.waitForFunction(() => !window.walkStudy.football().following)
  const score = await p.locator('#sideline').boundingBox(),
    meter = await p.locator('#meter').boundingBox()
  assert(meter.y >= score.y + score.height || meter.y + meter.height <= score.y)
  await p.screenshot({ path: dir + '/mobile.jpg' })
  await p.tap('#kickEntry')
  await p.waitForSelector('#kicks:visible')
  await p.tap('#kick-exit')
  await p.waitForSelector('#sideline:visible')
  assert.deepEqual(await position(), start)
  assert.deepEqual(errors, [])
  console.log(gpu, 'Sideline controls, kick challenge, south entrance, touch and map passed')
} finally {
  await b.close()
}
