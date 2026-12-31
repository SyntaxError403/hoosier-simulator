import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'

await mkdir('reports', { recursive: true })
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL,
  args: ['--use-gl=angle', '--use-angle=metal', '--enable-webgl', '--ignore-gpu-blocklist'],
})
try {
  const p = await browser.newPage({ viewport: { width: 980, height: 650 } })
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text().slice(0, 170))
  })
  await p.goto((process.env.BASE_URL || 'http://localhost:4190/') + '?study&gpu=gl&time=nye&place=MEADOW')
  await p.waitForFunction(() => window.walkStudy, null, { timeout: 90000 })
  const button = p.locator('#launchFirework')
  assert.equal(await p.locator('#place').innerText(), 'Dunn Meadow')
  assert(await p.evaluate(() => walkStudy.scene.environmentIntensity < 0.2))
  await button.waitFor({ timeout: 5000 })
  await p.keyboard.press('j')
  await p.waitForFunction(() => document.querySelector('#launchFirework').disabled)
  await p.waitForFunction(() => !document.querySelector('#launchFirework').disabled)
  assert(
    await p.evaluate(
      () => walkStudy.scene.getObjectByName('New Year’s Eve · Fireworks').geometry.drawRange.count > 0,
    ),
  )
  await p.screenshot({ path: 'reports/nye.jpg' })
  await button.click()
  for (const [x, z] of [[-890, -641], [-895.88, -659.32]]) {
    await p.evaluate(([x, z]) => walkStudy.jump(x, z, 0, 0), [x, z])
    await button.waitFor({ state: 'hidden' })
    await p.keyboard.press('j')
    await p.waitForTimeout(300)
    assert(!(await p.evaluate(() => walkStudy.scene.getObjectByName('New Year’s Eve · Fireworks').visible)))
    assert(await p.locator('#founder').isVisible())
  }
  await p.evaluate(() => walkStudy.jump(-898, -637, 180, 0))
  await button.waitFor()
  await button.click()
  await p.waitForFunction(() => document.querySelector('#launchFirework').disabled)
  await p.selectOption('#dayTime', 'afternoon', { force: true })
  await button.waitFor({ state: 'hidden' })
  assert(!(await p.evaluate(() => walkStudy.scene.getObjectByName('New Year’s Eve · Fireworks').visible)))
  await p.keyboard.press('m')
  await p.fill('#atlas input[type=search]', 'Class of 91')
  assert.equal(await p.locator('#atlas .places button').count(), 6)
  await p.locator('#atlas .places button').last().click()
  await p.waitForFunction(() => document.querySelector('#place').textContent === 'Fountain Square Mall')
  await p.waitForTimeout(3000)
  await p.screenshot({ path: 'reports/mall.jpg' })
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
