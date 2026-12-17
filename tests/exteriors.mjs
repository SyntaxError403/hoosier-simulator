import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'

const mobile = process.argv[2] === 'mobile'
const base = process.env.BASE_URL || 'http://127.0.0.1:4190/'
const dir = 'reports/exterior/' + (mobile ? 'phone' : 'desktop')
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
const page = await browser.newPage(
  mobile
    ? {
        isMobile: true,
        hasTouch: true,
        viewport: { width: 402, height: 840 },
        screen: { width: 402, height: 874 },
        deviceScaleFactor: 3,
      }
    : { viewport: { width: 1280, height: 780 } },
)
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 240))
})
const press = (selector) => (mobile ? page.tap(selector) : page.click(selector))
const state = () => page.evaluate(() => walkStudy.diagnostics())

try {
  await page.addInitScript(() => localStorage.setItem('bloomington.solo', 'yes'))
  await page.goto(base + '?study&place=BL150&gpu=' + (mobile ? 'gl' : process.argv[2] || 'auto'), {
    timeout: 75000,
  })
  await page.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, {
    timeout: 75000,
  })
  for (const [key, query, title] of [
    ['east', '', 'East Studio'],
    ['jordan', 'Jordan Square', 'Dragon Express'],
    ['hair', 'Hair Jordan', 'Hair Jordan'],
    ['soma', 'Soma East', 'Soma'],
    ['sunny', 'Sunny Poke', 'Sunny Poke'],
    ['bears', 'Mother Bears', 'Mother Bear'],
    ['copy', 'Mr Copy', 'Mr. Copy'],
    ['ser', 'Serendipity', 'Serendipity'],
    ['back', 'Backdoor', 'Back Door'],
  ]) {
    if (query) {
      await press('#map')
      await page.fill('#atlas input', query)
      await page.locator('#atlas .places button').first().click()
    }
    await page.waitForFunction(() => !walkStudy.diagnostics().stream.centerPending)
    await page.waitForTimeout(1250)
    const d = await state()
    const place = await page.innerText('#place')
    console.log(
      key,
      place,
      d.position.map((n) => n.toFixed(2)),
      d.resources.graphicsMB,
      d.backend,
    )
    await page.screenshot({ path: dir + '/' + key + '.jpg', scale: 'css', quality: 94 })
    assert.ok(place.includes(title), place)
    assert.equal(d.roomID ?? null, null)
    assert.equal(await page.isVisible('#portal'), false)
    assert.equal(await page.isVisible('#recovery'), false)
  }
  // Reverse the street view to check the other side of the projecting sign.
  await page.evaluate(() => walkStudy.jump(965, 242, 211, 7))
  await page.waitForFunction(
    () =>
      !walkStudy.diagnostics().stream.centerPending &&
      document.querySelector('#place').textContent.includes('Mother Bear'),
  )
  await page.waitForTimeout(680)
  await page.screenshot({ path: dir + '/bears-east.jpg', scale: 'css', quality: 94 })
  const steps = await page.evaluate(() => {
    const y = (z) => {
      walkStudy.jump(904, z, 0, 0)
      walkStudy.pose()
      return walkStudy.diagnostics().position[1]
    }
    const base = y(233)
    return [232.55, 232.15, 231.5].map((z) => y(z) - base)
  })
  for (const [i, h] of [0.12, 0.235, 0.35].entries())
    assert.ok(Math.abs(steps[i] - h) < 0.04, steps.join(', '))
  assert.deepEqual(errors, [])
} catch (error) {
  console.error(errors)
  throw error
} finally {
  await browser.close()
}
