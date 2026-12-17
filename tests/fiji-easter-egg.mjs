import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const base = process.env.BASE_URL || 'http://127.0.0.1:4192/'
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=metal', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-webgpu'],
})
const page = await browser.newPage({ viewport: { width: 1120, height: 760 } })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))

try {
  page.setDefaultTimeout(15000)
  await page.addInitScript(() => localStorage.setItem('bloomington.solo', 'yes'))
  await page.goto(base + '?study&gpu=gl')
  await page.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, { timeout: 75000 })
  assert.equal(await page.evaluate(() => !!walkStudy.scene.getObjectByName('FIJI statues')), false)
  const before = await page.evaluate(() => walkStudy.diagnostics().position)
  await page.keyboard.press('p')
  const after = await page.evaluate(() => walkStudy.diagnostics().position)
  assert.equal(await page.evaluate(() => !!walkStudy.scene.getObjectByName('FIJI statues')), false)
  assert.deepEqual(after, before, 'P away from FIJI does not jump to another location')

  await page.evaluate(() => walkStudy.jump(224.3, -325.5, 0, 12))
  await page.keyboard.press('p')
  await page.waitForFunction(() => {
    const root = walkStudy.scene.getObjectByName('FIJI statues')
    return root?.visible && root.children.length > 0
  })
  await page.waitForFunction(() => {
    const root = walkStudy.scene.getObjectByName('FIJI statues')
    return ['Phil', 'LeBron', 'Beast'].every((name) => root?.getObjectByName(name))
  }, null, { timeout: 25000 })
  console.log('P at FIJI reveals the statues')

  await page.goto(base + '?place=FIJI&study&gpu=gl')
  await page.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, { timeout: 75000 })
  await page.waitForFunction(() => walkStudy.scene.getObjectByName('FIJI statues')?.visible)
  await page.waitForFunction(() => {
    const root = walkStudy.scene.getObjectByName('FIJI statues')
    return ['Phil', 'LeBron', 'Beast'].every((name) => root?.getObjectByName(name))
  }, null, { timeout: 25000 })
  assert.deepEqual(errors, [])
  console.log('Direct FIJI URL reveals the statues')
} finally {
  await browser.close()
}
