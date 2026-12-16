import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'

const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=metal', '--enable-webgl', '--ignore-gpu-blocklist'],
})
const dir = 'reports/share'
await mkdir(dir, { recursive: true })
const base = process.env.BASE_URL || 'http://127.0.0.1:4190/'
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, hasTouch: true })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.addInitScript(() => {
    localStorage.setItem('bloomington.solo', 'yes')
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async text => { window.copied = text } }, configurable: true,
    })
  })
  // Intercept both composers before any request reaches a social platform.
  await page.context().route(/^https:\/\/(www\.facebook\.com|x\.com)\//, route => route.fulfill({ body: 'Composer' }))
  await page.goto(base + '?study&gpu=gl&view=2#group=' + 'a'.repeat(43))
  await page.waitForSelector('#boot', { state: 'hidden', timeout: 65000 })
  if (await page.isVisible('#closeGroup')) await page.click('#closeGroup')
  await page.focus('#share')
  await page.keyboard.press('Enter')
  await page.waitForSelector('#sharePanel[open]')
  const text = await page.textContent('#shareCaption')
  await page.click('#copyCaption')
  assert.equal(await page.evaluate(() => window.copied), text)
  for (const [selector, platform, field] of [
    ['#shareFacebook', 'www.facebook.com', 'u'], ['#shareX', 'x.com', 'url'],
  ]) {
    const [tab] = await Promise.all([page.waitForEvent('popup'), page.click(selector)])
    await tab.waitForLoadState('domcontentloaded')
    const url = new URL(tab.url())
    assert.equal(url.hostname, platform)
    assert.equal(url.searchParams.get(field), 'https://iu-sim.vercel.app/')
    assert.equal(url.searchParams.get('text'), field === 'u' ? null : text)
    assert(!url.href.includes('group'))
    await tab.close()
  }
  await page.keyboard.press('Escape')
  assert.equal(await page.isVisible('#sharePanel'), false)
  assert.equal(await page.isVisible('#settings'), false)
  for (const [width, height] of [[1280,800], [390,740], [320,600], [844,390]]) {
    await page.setViewportSize({ width, height })
    await page.tap('#share')
    await page.waitForSelector('#sharePanel[open]')
    const chip = await page.locator('#share').boundingBox()
    const panel = await page.locator('#sharePanel').boundingBox()
    const menu = await page.locator('#menu').boundingBox()
    assert(menu.x + menu.width < chip.x && chip.x + chip.width <= width)
    assert(panel.y >= chip.y + chip.height && panel.x >= 0 && panel.y + panel.height <= height)
    await page.screenshot({ path: dir + '/' + width + '.jpg', quality: 90 })
    await page.touchscreen.tap(4, height - 15)
    await page.waitForSelector('#sharePanel', { state: 'hidden' })
  }
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))
  await page.tap('#share')
  await page.tap('#copyCaption')
  assert.equal(await page.evaluate(() => String(getSelection())), text)
  await page.tap('#shareClose')
  assert.deepEqual(errors, [])
  console.log('Sharing, private URL isolation, clipboard fallback, keyboard and mobile layout passed.')
} finally {
  await browser.close()
}
