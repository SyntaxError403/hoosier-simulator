import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'

const dir = 'reports/guide/'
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
  const p = await browser.newPage({ viewport: { width: 1120, height: 710 } })
  p.on('pageerror', (e) => errors.push(e.message))
  await p.addInitScript(() => localStorage.setItem('bloomington.solo', 'yes'))
  await p.goto((process.env.BASE_URL || 'http://127.0.0.1:4190/') + '?study')
  await p.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, {
    timeout: 65000,
  })
  p.setDefaultTimeout(10000)
  const pos = () => p.evaluate(() => walkStudy.diagnostics().position)
  const start = await pos()
  await p.click('#map')
  await p.waitForFunction(() => document.querySelector('#atlas output')?.hidden)
  const input = p.locator('#atlas input')
  const results = p.locator('#atlas .places button')
  await p.screenshot({ path: dir + 'map.jpg', quality: 88 })
  for (const [query, place] of [
    ['Wells Library', 'Wells Library'],
    ['bike race', 'Armstrong'],
    ['Little Five', 'Armstrong'],
    ['hoops', 'Assembly Hall'],
    ['golf cart', 'Sample Gates'],
    ['baseball', 'Bart Kaufman Field'],
    ['SRSC', 'Student Recreational'],
    ['Nick’s', 'Sink the Biz'],
    ["Nick's", 'Sink the Biz'],
    ['Nicks', 'Sink the Biz'],
    ['The Mill', 'The Mill'],
  ]) {
    await input.fill(query)
    assert.match(await results.first().innerText(), new RegExp(place))
    if (query === 'Wells Library') assert.equal(await results.count(), 1)
  }
  await input.fill('MrBeast')
  assert.equal(await results.count(), 0, 'the FIJI statues stay hidden from ordinary map search')
  await input.fill('The Mill')
  await p.click('#mapWalk')
  await results.first().click()
  await p.locator('#mapBearing').waitFor()
  assert.match(await p.innerText('#mapBearing'), /Mill/)
  assert.deepEqual(await pos(), start)
  await p.screenshot({ path: dir + 'compass.jpg', quality: 88 })
  await p.click('#mapBearing')
  await p.setViewportSize({ width: 390, height: 800 })
  await p.click('#map')
  await input.fill('blue AMF')
  await p.screenshot({ path: dir + 'mobile.jpg', quality: 88 })
  await results.first().click()
  await p.locator('#orderAMF').waitFor()
  await p.keyboard.press('o')
  await p.waitForFunction(() => document.querySelector('#orderAMF').textContent.startsWith('Pick up'))
  assert.deepEqual(errors, [])
  console.log('Map actions, aliases, compass and mobile AMF arrival passed')
} finally {
  await browser.close()
}
