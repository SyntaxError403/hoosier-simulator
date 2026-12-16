import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { randomBytes } from 'node:crypto'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  args: [
    '--use-gl=angle',
    '--use-angle=metal',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--enable-unsafe-webgpu',
  ],
})
const dir = 'reports/alumni'
await mkdir(dir, { recursive: true })
const errors = []
try {
  const page = await browser.newPage({ viewport: { width: 1160, height: 720 } })
  page.on('pageerror', (error) => errors.push(error.message))
  const url = new URL(process.env.BASE_URL || 'http://127.0.0.1:4190/')
  url.search = new URLSearchParams({
    study: '',
    studyRealm: randomBytes(8).toString('hex'),
    place: 'BL177',
    gpu: process.argv[2] || 'auto',
  })
  await page.goto(url.href)
  await page.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, {
    timeout: 70000,
  })
  const check = async (key, expected) => {
    await page.waitForFunction((t) => document.querySelector('#place').textContent.includes(t), expected, {
      timeout: 6000,
    })
    await page.waitForFunction(() => !window.walkStudy.diagnostics().stream.centerPending)
    await page.waitForTimeout(900)
    assert.equal(await page.locator('#recovery').isVisible(), false)
    await page.screenshot({ path: dir + '/' + key + '.jpg', quality: 93 })
    console.log(key, await page.locator('#place').innerText())
  }
  await check('musical-arts', 'Jacobs')
  const pins = await page.evaluate(() => window.walkStudy.housing)
  for (const [type, count] of [
    ['Residence hall', 21],
    ['Fraternity', 19],
    ['Sorority', 21],
    ['Landmark', 6],
  ]) {
    assert.ok(pins.filter((p) => p.alias.startsWith(type)).length >= count, type)
  }
  for (const [code, title] of [
    ['BL181', 'Simon Music'],
    ['BL147', 'Merrill'],
    ['BL095', 'Beck Chapel'],
    ['BL407', 'DeVault'],
    ['BL155', 'Lilly Library'],
  ]) {
    await page.click('#menu')
    await page.click('[data-place="' + code + '"]')
    await check(code, title)
  }
  for (const [query, label] of [
    ['BL171', 'IU Auditorium'],
    ['Showalter', 'Showalter Fountain'],
    ['Calder', 'Jacobs'],
  ]) {
    await page.click('#map')
    await page.fill('#atlas input', query)
    await page.locator('#atlas .places button').first().click()
    await check(query, label)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
