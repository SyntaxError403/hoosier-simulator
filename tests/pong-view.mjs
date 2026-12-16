import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
const gpu = process.argv[2] || 'gl'
const dir = 'reports/pong/' + gpu
await mkdir(dir, { recursive: true })
const url = new URL(process.env.BASE_URL || 'http://127.0.0.1:4190/')
url.search = new URLSearchParams({ place: 'PONG', gpu })
// Never join a public multiplayer room in automated tests.
const local = ['127.0.0.1', 'localhost'].includes(url.hostname)
const network = local && process.argv.includes('--online')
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
  const page = await b.newPage({ viewport: { width: 1180, height: 720 }, hasTouch: true })
  const errors = [],
    requests = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => localStorage.setItem('bloomington.solo', 'yes'))
  // Empty, populated, tied and offline reads. Test scores never leave the browser.
  let pending = false,
    offline = false
  await page.route('**/rpc/pong_board*', async (r) => {
    if (offline) return r.abort()
    const args = r.request().postDataJSON()
    requests.push(args)
    if (args.nickname) pending = true
    if (args.withdraw) pending = false
    const rows = [{ place: 1, player: 'Hoosier-2245', mine: false, hits: 6, throws: 6 }]
    if (pending)
      rows.push({ place: 1, player: args.nickname || 'Hoosier-1001', mine: true, hits: 6, throws: 6 })
    rows.push({ place: rows.length + 1, player: '<img src=x>', mine: false, hits: 5, throws: 10 })
    await r.fulfill({ json: rows })
  })
  await page.goto(url.href)
  const open = async () => {
    await page.tap('#pongRanks')
    await page.waitForSelector('#pongBoard[open]')
  }
  const close = () => page.click('#pongBoard .pong-head button')
  await page.waitForSelector('#beerPong:visible', { timeout: 90000 })
  await page.waitForSelector('#boot[hidden]', { state: 'attached', timeout: 90000 })
  await open()
  assert.equal(await page.locator('#pongBoard tbody tr').count(), 0)
  assert.equal(await page.isVisible('#pongWorld'), false)
  await close()
  for (let hit = 1; hit <= 6; hit++) {
    // Hold for 68% power without relying on wall-clock timer scheduling.
    await page.evaluate(() => {
      const now = performance.now()
      performance.now = () => now
      document.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyC' }))
      performance.now = () => now + 734
      document.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyC' }))
      delete performance.now
    })
    await page.waitForFunction(
      (n) => document.querySelector('#beerPong').textContent.includes(n + '/6'),
      hit,
      { timeout: 8500 },
    )
    if (hit === 5) {
      await open()
      assert.equal(await page.locator('#pongBoard tbody tr').count(), 0)
      await close()
    }
  }
  await page.screenshot({ path: dir + '/table.jpg' })
  await page.setViewportSize({ width: 390, height: 844 })
  await open()
  const row = page.locator('#pongBoard tbody tr')
  assert.equal(await row.count(), 1)
  assert.deepEqual((await row.locator('td').allTextContents()).slice(-2), ['6', '6'])
  await page.screenshot({ path: dir + '/local.jpg' })
  assert.equal(requests.length, 0)
  await close()
  if (network) {
    await page.setViewportSize({ width: 1180, height: 720 })
    await page.click('#groupButton')
    await page.click('#worldTab')
    await page.click('#offline')
    await page.waitForFunction(() => document.querySelector('#groupLabel').textContent.startsWith('World'))
    await page.click('#closeGroup')
    await open()
    await page.waitForSelector('#pongPost:visible')
    assert.equal(requests.length, 1)
    assert(!pending)
    await page.click('#pongPost')
    await page.waitForSelector('#pongRemove:visible')
    assert.equal(requests[1].cups, 6)
    assert.equal(requests[1].shots, 6)
    assert.match(requests[1].nickname, /^Hoosier-\d{4}$/)
    assert.equal(requests[1].guest, requests[0].guest)
    assert.equal(await page.locator('.pong-you td').first().textContent(), '1')
    assert.equal(await page.locator('#pongBoard img').count(), 0)
    await page.screenshot({ path: dir + '/world.jpg' })
    await page.click('#pongRemove')
    await page.waitForSelector('#pongPost:visible')
    assert(!pending)
    offline = true
    await page.click('#pongWorld')
    await page.waitForFunction(
      () => document.querySelector('.pong-message').textContent.includes('unavailable'),
      null,
      { timeout: 18000 },
    )
    assert.equal(await row.count(), 1)
    await close()
  }
  await page.reload()
  await page.waitForSelector('#boot[hidden]', { state: 'attached', timeout: 90000 })
  await open()
  assert.equal(await row.count(), 1)
  assert.deepEqual(errors, [])
  console.log('Pong', gpu, network ? 'including opt-in online UI' : 'solo', 'passed')
} finally {
  await b.close()
}
