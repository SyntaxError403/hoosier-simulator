import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'

const mobile = process.argv[2] === 'mobile'
const base = process.env.BASE_URL || 'http://127.0.0.1:4190/'
const dir = 'reports/walnut/' + (mobile ? 'phone' : 'desktop')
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
const room = (id) => page.waitForFunction((id) => (walkStudy.diagnostics().roomID ?? null) === id, id)
async function snap(name) {
  await page.waitForTimeout(530)
  const d = await state()
  console.log(
    name,
    d.roomID,
    d.position.map((n) => n.toFixed(2)),
    d.resources.graphicsMB,
    d.backend,
  )
  assert.equal(await page.isVisible('#recovery'), false)
  await page.screenshot({ path: dir + '/' + name + '.jpg', scale: 'css', quality: 90 })
}
async function walk(x, z, y = 0) {
  const pos = await page.evaluate(
    ([x, z]) => {
      walkStudy.pose()
      const {
        position: [u, , v],
        heading: a,
      } = walkStudy.diagnostics()
      const dx = x - u,
        dz = z - v
      walkStudy.walk(
        dx * Math.sin(a) - dz * Math.cos(a),
        dx * Math.cos(a) + dz * Math.sin(a),
        Math.max(1, Math.hypot(dx, dz)) / 2.1,
      )
      walkStudy.pose()
      return walkStudy.diagnostics().position
    },
    [x, z],
  )
  assert(
    Math.hypot(pos[0] - x, pos[1] - 1.65 - y, pos[2] - z) < 0.06,
    'Expected ' + [x, y, z] + ' reached ' + pos,
  )
}
async function visit(query, id) {
  await press('#map')
  await page.fill('#atlas input', query)
  await page.locator('#atlas .places button').first().click()
  await room(null)
  await page.waitForFunction(
    () =>
      !document.getElementById('portal').hidden &&
      document.getElementById('portal').textContent.startsWith('Enter'),
  )
  await page.waitForTimeout(450)
  await snap(id + '-street')
  await press('#portal')
  await room(id)
  await snap(id)
}
async function dance(name) {
  await page.waitForFunction((name) => document.getElementById('subtitle').textContent === name, name)
  if (mobile) await press('#joinDance')
  else await page.keyboard.press('v')
  await page.waitForSelector('#photoTools:visible')
  await page.waitForTimeout(540)
  await snap(name.split(' ')[1] + '-dance')
  await press('#photoClose')
  await page.waitForSelector('#photoTools', { state: 'hidden' })
}
try {
  await page.addInitScript(() => localStorage.setItem('bloomington.solo', 'yes'))
  await page.goto(base + '?study&place=VID&gpu=' + (mobile ? 'gl' : 'auto'), { timeout: 75000 })
  await page.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, {
    timeout: 75000,
  })
  await room('vid')
  await snap('stairs')
  await walk(0, -8.6, 4)
  await page.waitForFunction(() => walkStudy.venue().getObjectByName('Mike · Door host'))
  assert.equal(await page.isVisible('#poolTable'), false)
  await snap('landing')
  await walk(0,-9.62,4)
  await press('.vid-check button')
  await page.getByRole('button',{name:'Enter the Vid',exact:true}).click()
  await walk(0, -17.1, 4)
  await page.waitForSelector('#playPool:visible')
  if (mobile) await press('#playPool')
  else await page.keyboard.press('b')
  await page.waitForSelector('#poolTable:visible')
  await snap('break')
  if (mobile) await press('#poolShoot')
  else await page.keyboard.press('Space')
  await page.waitForFunction(() => document.getElementById('poolCount').textContent.includes('1 shot'))
  await snap('shot')
  await page.waitForSelector('#poolShoot:enabled')
  await page.locator('#poolPower').fill('33')
  await press('#poolTable')
  await press('#poolShoot')
  await page.waitForFunction(() => document.getElementById('poolCount').textContent.includes('2 shots'))
  await press('#poolReset')
  assert.match(await page.textContent('#poolCount'), /0 shots/)
  if (mobile) await press('#poolLeave')
  else await page.keyboard.press('Escape')
  await page.waitForSelector('#poolTable', { state: 'hidden' })
  await walk(0, 0)
  await press('#portal')
  await room(null)
  await page.waitForTimeout(800)
  await snap('vid-street')
  await visit('Bluebird', 'bluebird')
  await walk(0, -11)
  await snap('stage')
  await visit('Brothers', 'brothers')
  await walk(0, -19)
  await walk(0, 0)
  await walk(-5.3, 0)
  await walk(-5.3, -7.5, 3.4)
  await walk(5.3, -7.5, 3.4)
  await page.keyboard.down('ArrowRight')
  await page.waitForFunction(() => walkStudy.diagnostics().heading >= 2.97)
  await page.keyboard.up('ArrowRight')
  await snap('mezzanine')
  await visit('Yogis', 'yogis')
  await walk(0, -15)
  await walk(-5.63, -15)
  await walk(-5.63, -1.6)
  await visit('Taco Bell', 'taco')
  await walk(0, -5.5)
  await walk(2, -5.5)
  await walk(2, 0)
  await visit('The Jungle', 'sports')
  await walk(-3.45, 0)
  await snap('sports-stairs')
  await walk(-3.45, -13.2, 3.5)
  await walk(0.35, -13.2, 3.5)
  await snap('jungle')
  await walk(0.35, -19.2, 3.5)
  await dance('The Jungle')
  await walk(0.35, -13.2, 3.5)
  await walk(-3.45, -13.2, 3.5)
  await walk(-3.45, -4.8)
  await walk(0, -4.8)
  await walk(0, -12.6)
  await walk(22.5, -12.6)
  await snap('atrium')
  await walk(22.5, -22.6)
  await dance('The Atrium')
  await walk(22.5, -12.6)
  await walk(12.8, -12.6)
  await walk(12.8, 0)
  // The north doors are on the opposite side of the service bar.
  await press('#portal')
  await room(null)
  await page.evaluate(() => walkStudy.jump(-610, -294.8, 270, 8))
  await page.waitForFunction(() => document.getElementById('portal').textContent.startsWith('Enter Kilroy'))
  await press('#portal')
  await room('sports')
  assert(Math.abs((await state()).position[0] - 12.8) < 0.05)
  await walk(12.8, -12.6)
  await walk(22.5, -12.6)
  await visit('Mike', 'vid')
  await press('#portal')
  await room(null)
  assert.deepEqual(errors, [])
} finally {
  if (errors.length) console.log(errors.slice(0, 4))
  await browser.close()
}
