import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'

const mobile = process.argv[2] === 'mobile'
const base = process.env.BASE_URL || 'http://127.0.0.1:4190/'
const dir = 'reports/streets/' + (mobile ? 'phone' : 'desktop')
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

try {
  page.setDefaultTimeout(11500)
  await page.addInitScript(() => localStorage.setItem('bloomington.solo', 'yes'))
  await page.goto(base + '?study&vidDeny&gpu=' + (mobile ? 'gl' : 'auto'), { timeout: 75000 })
  await page.waitForFunction(() => window.walkStudy && document.getElementById('boot').hidden, null, {
    timeout: 75000,
  })
  const props = await page.evaluate(() =>
    walkStudy.scene.getObjectByName('Mapped street furniture')?.userData.streetProps,
  )
  assert(props && props.lamps > 0 && props.bins > 0 && props.stops > 0, 'mapped street furniture is missing')
  console.log('Street props', props)
  async function jump(x, z, yaw, pitch) {
    await page.evaluate((a) => walkStudy.jump(...a), [x, z, yaw, pitch])
    await page.waitForTimeout(800)
  }
  const traffic = () =>
    page.evaluate(() =>
      walkStudy.scene
        .getObjectByName('Street traffic')
        .children.filter((a) => a.name.startsWith('Street contact'))
        .map((a) => [a.count, ...a.instanceMatrix.array.slice(12, 15)]),
    )
  const observed = []
  for (const [key, x, z, yaw] of [
    ['third', -541.6, 215.8, 180],
    ['downtown', -451.82, -4.42, 0],
    ['tenth', 706, -560, 284],
    ['homes', -136.9, -300.46, -91],
  ]) {
    await jump(x, z, yaw, 2)
    const a = await traffic()
    await snap(key)
    const b = await traffic()
    observed.push(a[0][0])
    console.log('visible street cars', a[0][0], b[0][0])
  }
  assert(observed.some((n) => n > 0))
  await press('#map')
  await page.fill('#atlas input', 'balloon')
  await page.locator('#atlas .places button').first().click()
  await page.waitForSelector('#tourEntry:visible')
  await page.waitForTimeout(1200)
  await snap('meadow')
  assert(
    await page.evaluate(
      () => walkStudy.scene.getObjectByName('Dunn Meadow · lawn games and picnics')?.visible,
    ),
  )
  if (mobile) await press('#tourEntry')
  else await page.keyboard.press('e')
  await page.waitForSelector('#tourPicker[open]')
  await snap('picker')
  for (let i = 0; i < 4; i++) {
    if (i) await press('#tourEntry')
    await press('#tourStops button:nth-child(' + (i + 1) + ')')
    await page.waitForFunction(() => walkStudy.tour.flying)
    await press('#tourPace')
    await press('#tourPace')
    if (!i) {
      await page.waitForFunction(() => walkStudy.tour.position > 15)
      await press('#tourPlay')
      const at = await page.evaluate(() => walkStudy.tour.position)
      await snap('above')
      assert.equal(await page.evaluate(() => walkStudy.tour.position), at)
      await press('#tourPlay')
      await page.waitForFunction(() => walkStudy.tour.position > 26)
      await snap('skyline')
      await press('#tourArrive')
    } else await press('#tourExit')
    await page.waitForFunction(() => !walkStudy.tour.active)
    await page.waitForSelector('#tourEntry:visible')
  }
  await visit('Alley Bar', 'alley')
  await walk(0, -4.5)
  await press('#alleyPlay')
  for (const tab of await page.locator('#alleyTicket .tabStrip').all()) await tab.click()
  await snap('ticket')
  await press('.tabExit')
  await press('#portal')
  await room(null)
  await visit('Root Cellar', 'cellar')
  await walk(0, -12, -2.8)
  await snap('dance')
  await press('#joinDance')
  await page.waitForSelector('#photoTools:visible')
  await press('#photoClose')
  await walk(0, 0)
  await press('#portal')
  await room(null)
  await visit('Video Saloon', 'vid')
  await walk(0, -9.62, 4)
  await press('.vid-check button')
  await snap('check')
  await page.waitForFunction(() => document.querySelector('.vid-status').innerText.includes('DENIED'))
  await room(null)
  await press('#portal')
  await room('vid')
  await walk(0, -9.62, 4)
  await press('.vid-check button')
  await page.getByRole('button', { name: 'Enter the Vid', exact: true }).click()
  await walk(0, -17.1, 4)
  await press('#playPool')
  await page.waitForSelector('#poolTable:visible')
  await snap('admit')
  assert.deepEqual(errors, [])
} catch (e) {
  console.log(errors.slice(0, 4))
  await snap('failed').catch(() => {})
  throw e
} finally {
  await browser.close()
}
