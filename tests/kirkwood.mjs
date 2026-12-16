import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'

const gpu = process.argv[2] || 'auto'
const base = process.env.BASE_URL || 'http://127.0.0.1:4190/'
const dir = 'reports/kirkwood/'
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
const errors = []
try {
  const p = await browser.newPage({ viewport: { width: 1120, height: 710 }, hasTouch: true })
  p.on('pageerror', (e) => errors.push(e.message))
  await p.addInitScript(() => localStorage.setItem('bloomington.solo', 'yes'))
  await p.goto(base + '?study&place=NICKS&gpu=' + gpu)
  await p.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, {
    timeout: 65000,
  })
  p.setDefaultTimeout(10000)
  const shot = async (name) => {
    await p.waitForTimeout(370)
    await p.screenshot({ path: dir + gpu + '-' + name + '.jpg', quality: 89 })
  }
  await p.keyboard.press('e')
  await p.locator('#sitBiz').waitFor()
  await shot('room')
  await p.keyboard.press('b')
  await p.locator('#pourBiz').waitFor()
  await p.keyboard.down('Space')
  await p.waitForFunction(() => document.querySelector('#bizStatus').textContent.includes('Release'))
  await shot('pour')
  await p.keyboard.up('Space')
  await p.waitForFunction(() => walkStudy.biz().moves.length >= 2)
  await p.setViewportSize({ width: 390, height: 800 })
  await p.tap('#passBiz')
  await p.tap('#pourBiz')
  await p.waitForFunction(() => walkStudy.biz().turn === 1)
  await shot('pass')
  await p.tap('#leaveBiz')
  await p.keyboard.press('e')
  await p.waitForFunction(() => !walkStudy.diagnostics().roomID)
  await p.setViewportSize({ width: 960, height: 610 })
  for (const n of [74, 75, 76]) {
    await p.evaluate((n) => walkStudy.shot(n), n)
    const waitForStage = (stage) =>
      p.waitForFunction(
        (s) =>
          document.querySelector('#orderAMF')?.textContent.startsWith(s) &&
          !document.querySelector('#orderAMF').hidden,
        stage,
      )
    await waitForStage('Order')
    await p.keyboard.press('o')
    await waitForStage('Pick up')
    await shot('served' + n)
    await p.tap('#orderAMF')
    await waitForStage('Put away')
    await shot('carry' + n)
    await p.tap('#orderAMF')
    await waitForStage('Order')
  }
  await p.evaluate(() => walkStudy.shot(2))
  await p.locator('#orderAMF').waitFor({ state: 'hidden' })
  await p.keyboard.press('v')
  await p.selectOption('#outfit', '0')
  await p.click('#photoDance')
  await shot('pose')
  const [download] = await Promise.all([p.waitForEvent('download'), p.click('#savePhoto')])
  assert.match(download.suggestedFilename(), /\.jpg$/)
  await download.saveAs(dir + gpu + '-frame.jpg')
  await p.click('#photoClose')
  await p.evaluate(() => walkStudy.jump(-14.7, 2.25, 180, 1))
  await p.click('#poseBench')
  await shot('reading')
  await p.click('#photoClose')
  assert.equal(await p.evaluate(() => localStorage.getItem('bloomington.look')), '0')
  assert.deepEqual(errors, [])
  console.log(
    'Nick’s, house and pass & play, three Upstairs counters, photo download and reading passed on ' + gpu,
  )
} finally {
  await browser.close()
}
