import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'

const backend = process.argv[2] || 'auto'
const dir = 'reports/ambient'
await mkdir(dir, { recursive: true })
const url = new URL(process.env.BASE_URL || 'http://127.0.0.1:4190/')
url.search = new URLSearchParams({ study: '', place: 'BL404', gpu: backend })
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
  const page = await browser.newPage({
    viewport: { width: 1120, height: 694 },
    hasTouch: true,
    reducedMotion: 'no-preference',
  })
  page.on('pageerror', (e) => errors.push(e.message))
  const audioLoads = []
  page.on('response', (r) => {
    if (r.url().includes('campus-beat.mp3')) audioLoads.push(r.status())
  })
  await page.addInitScript(() => {
    localStorage.setItem('bloomington.solo', 'yes')
    // Meter the game's output without changing default device settings.
    const connect = AudioNode.prototype.connect
    AudioNode.prototype.connect = function (dest, ...args) {
      if (dest === this.context.destination) {
        window.mixAnalyser ??= this.context.createAnalyser()
        if (window.mixAnalyser.context === this.context) connect.call(this, window.mixAnalyser)
      }
      return connect.call(this, dest, ...args)
    }
    window.audible = () => {
      if (window.mixAnalyser?.context.state !== 'running') return false
      const data = new Float32Array(window.mixAnalyser.fftSize)
      window.mixAnalyser.getFloatTimeDomainData(data)
      return data.some((v) => Math.abs(v) > 0.01)
    }
  })
  await page.goto(url.href)
  await page.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, {
    timeout: 70000,
  })
  const capture = async (name, title) => {
    await page.waitForFunction((t) => document.querySelector('#place').textContent.includes(t), title, {
      timeout: 8000,
    })
    await page.waitForTimeout(600)
    assert.equal(await page.locator('#recovery').isVisible(), false)
    await page.screenshot({ path: dir + '/' + name + '-' + backend + '.jpg', quality: 89 })
    console.log(backend, name, await page.locator('#place').innerText())
  }
  const visit = async (query) => {
    await page.click('#map')
    await page.fill('#atlas input', query)
    await page.locator('#atlas .places button').first().click()
  }
  const sound = page.locator('#audio')
  await capture('entrance', 'Luddy Hall')
  assert.equal(await sound.getAttribute('aria-pressed'), 'false')
  assert.deepEqual(audioLoads, [])
  await sound.click()
  await page.waitForFunction(() => window.audible())
  assert.equal(await sound.getAttribute('aria-pressed'), 'true')
  await page.waitForFunction(() => window.walkStudy.scene.getObjectByName('Campus swifts')?.visible)
  const wing = await page.evaluate(
    () => window.walkStudy.scene.getObjectByName('Campus swifts').geometry.attributes.position.version,
  )
  await page.waitForFunction(
    (n) => window.walkStudy.scene.getObjectByName('Campus swifts').geometry.attributes.position.version > n,
    wing,
  )
  await page.evaluate(() => window.walkStudy.jump(724, -733, 90, -2))
  await page.waitForFunction(() => window.walkStudy.scene.getObjectByName('Tyre contact')?.count > 2)
  await capture('lot', 'Kelley')
  await visit('IUDM')
  await page.waitForFunction(
    () =>
      window.walkStudy.scene.getObjectByName('Event guests')?.children.filter((x) => x.visible).length > 5,
  )
  await capture('marathon', 'Dance Marathon')
  assert.deepEqual(audioLoads, [200])
  await page.waitForFunction(() => window.audible())
  await visit('Beer pong')
  const button = page.locator('#beerPong')
  await button.waitFor({ state: 'visible' })
  await capture('party', 'House party')
  await page.keyboard.press('c', { delay: 115 })
  await page.waitForFunction(() => document.querySelector('#beerPong').textContent.includes('Miss'))
  await page.setViewportSize({ width: 390, height: 844 })
  await capture('phone', 'House party')
  await sound.tap()
  await page.waitForFunction(() => window.mixAnalyser.context.state === 'suspended')
  assert.equal(await sound.getAttribute('aria-pressed'), 'false')
  const cdp = await page.context().newCDPSession(page)
  const box = await button.boundingBox()
  const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] })
  await page.waitForTimeout(710)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await page.waitForFunction(() => document.querySelector('#beerPong').textContent.includes('1/6'), null, {
    timeout: 5500,
  })
  await capture('scored', 'House party')
  assert.deepEqual(errors, [])
} finally {
  if (errors.length) console.error(errors)
  await browser.close()
}
