import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const base = process.env.BASE_URL || 'http://127.0.0.1:4190/'
const gpu = process.argv[2] || 'auto'
const dir = 'reports/trades/'
await fs.mkdir(dir, { recursive: true })
const b = await chromium.launch({
  args: [
    '--use-gl=angle',
    '--use-angle=metal',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--enable-unsafe-webgpu',
  ],
})
const p = await b.newPage({ viewport: { width: 1064, height: 680 } })
const errors = []
p.on('pageerror', (e) => {
  errors.push(e.message)
  console.log(e.message)
})
p.on('console', (m) => {
  if (m.type() === 'error') console.log(m.text().slice(0, 140))
})
await p.addInitScript(() => {
  localStorage.setItem('bloomington.solo', 'yes')
  window.addEventListener('campus-score', (e) => {
    if (e.detail.game === 'founder') window.lastPitch = e.detail.score
  })
})
try {
  await p.goto(base + '?study&place=MILL&gpu=' + gpu)
  await p.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, {
    timeout: 65000,
  })
  const snap = async (name, view) => {
    if (view) await p.evaluate((q) => walkStudy.jump(...q), view)
    await p.waitForTimeout(800)
    const d = await p.evaluate(() => [
      document.getElementById('place').textContent,
      walkStudy.diagnostics().position,
      walkStudy.diagnostics().triangles,
    ])
    console.log(name, ...d)
    await p.screenshot({ path: dir + name + '-' + gpu + '.jpg', quality: 90 })
  }
  await snap('mill')
  await snap('entry', [-898, -631, 0, 10])
  await p.evaluate(() => {
    walkStudy.walk(1, 0, 1.8)
    walkStudy.pose()
  })
  await snap('room')
  assert.equal(await p.textContent('#place'), 'The Mill · Event hall')
  await snap('interior', [-886, -647.4, 255, 8])
  await snap('forge', [-921.6, -602.45, 268, 14])
  await snap('kiln', [-920, -703, 68, 4])
  await snap('soma', [-903.7, -733.5, 157, 4])
  await snap('upland', [-948, -735.6, 34, 6])
  const click = async (prefix) =>
    p.locator('#demoDay button').filter({ hasText: prefix }).first().click({ timeout: 3000 })
  await p.keyboard.press('b')
  await click('Start at Von Lee')
  await p.waitForTimeout(400)
  await p.click('#founder')
  await click('open study')
  for (const target of ['Count occupied', 'vacancy board', 'six minutes']) {
    await click('Jump to')
    await p.waitForTimeout(480)
    await p.click('#founder')
    await click(target)
  }
  assert.equal(await p.evaluate(() => window.lastPitch), 3)
  await snap('pitch')
  await click('Finish')
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
