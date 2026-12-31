import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const base = process.env.BASE_URL || 'http://127.0.0.1:4190/'
const gpu = process.argv[2] || 'auto'
const dir = 'reports/trades/'
await fs.mkdir(dir, { recursive: true })
const b = await chromium.launch({
  channel: process.env.CHROME_CHANNEL,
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
  await snap('terrace', [-921.4, -634, 54, 3])
  await snap('wrap', [-918.97, -647.9, 73, 12])
  await snap('patio-stairs', [-887.55, -637.51, 270, 22])
  await p.evaluate(() => walkStudy.jump(-887.55, -637.51, 270, -14))
  const galleryWalk = (forward, right) =>
    p.evaluate(
      ([f, r]) => {
        walkStudy.walk(f, r, Math.hypot(f, r) / 6.48)
        walkStudy.pose()
        return walkStudy.diagnostics().position
      },
      [forward, right],
    )
  await galleryWalk(8.36, 0)
  await snap('gallery-seats')
  await galleryWalk(7.99, 0)
  await snap('balcony')
  await galleryWalk(13.49, 31.8)
  await snap('porch')
  await galleryWalk(-0.69, 0.75)
  const west = await galleryWalk(0, 2.29)
  console.log('west landing', west)
  assert(Math.abs(west[0] + 916.7) < 0.18 && Math.abs(west[2] + 672.35) < 0.18 && west[1] > 15)
  await galleryWalk(-3.85, 0)
  await snap('gallery-entry')
  assert.equal(await p.textContent('#place'), 'The Mill · Coworking')
  await galleryWalk(3.85, 0)
  await galleryWalk(0, -2.29)
  await galleryWalk(0.69, -0.75)
  await galleryWalk(-13.49, -31.8)
  const back = await galleryWalk(-16.35, 0)
  assert(
    Math.abs(back[0] + 887.55) < 0.18 && Math.abs(back[2] + 637.51) < 0.18 && back[1] < 12.2,
    'Descend to patio',
  )
  await snap('lot', [-898, -631.5, 159, -4])
  await snap('east', [-883, -629, 90, 3])
  await snap('showers', [-857, -608, 172, 5])
  await snap('morton', [-829, -617, 85, 8])
  await snap('west-entry', [-924.5, -672.35, 90, 12])
  await snap('entry', [-898, -631, 0, 10])
  await p.evaluate(() => {
    walkStudy.walk(1, 0, 1.8)
    walkStudy.pose()
  })
  await snap('room')
  assert.equal(await p.textContent('#place'), 'The Mill · Event hall')
  await snap('door-base', [-898.22, -641.09, 235, -21])
  await snap('door-sill', [-898, -639.7, 180, -55])
  await snap('interior', [-890, -641, 0, -2])
  await p.waitForFunction(
    () =>
      walkStudy.scene
        .getObjectByName('The Mill · Demo Day')
        .children.filter((o) => o.name === 'Mill · pitch' && o.getObjectByName('head')).length === 2,
  )
  await p.waitForFunction(() => {
    const panel = walkStudy.scene
      .getObjectByName('The Mill · Demo Day')
      .children.filter((o) => o.name.startsWith('Mill · Judge · '))
    return panel.length === 6 && panel.every((o) => o.getObjectByName('head'))
  })
  assert.deepEqual(
    await p.evaluate(() =>
      walkStudy.scene
        .getObjectByName('The Mill · Demo Day')
        .children.filter((o) => o.name.startsWith('Mill · Judge · '))
        .map((o) => [
          o.name.slice('Mill · Judge · '.length),
          o.getObjectByProperty('isSkinnedMesh', true).userData.campusId,
        ]),
    ),
    [
      ['Sue Aquila', 3],
      ['Dr. Jennifer Satterfield-Siegel', 3],
      ['Mike Kelly', 0],
      ['Bill White', 0],
      ['David Glass', 0],
      ['Kristin Marcuccilli Green', 1],
    ],
  )
  await p.keyboard.press('b')
  const eventLink = p.locator('#demoDay a')
  const eventUrl = 'https://innovate.iu.edu/signature-events/demo-day-26.html'
  assert(await eventLink.isVisible(), 'Official event link must be visible in the B menu')
  assert.equal(await eventLink.getAttribute('href'), eventUrl)
  assert.equal(await eventLink.getAttribute('target'), '_blank')
  await p.keyboard.press('Escape')
  await snap('demo')
  await snap('judges', [-890, -650, 113, -17])
  await snap('front', [-890, -647.5, 0, 0])
  await snap('stair-wall', [-902.48, -646.1, 353, -29])
  await snap('cabinet-end', [-901.34, -653.08, 90, -4])
  await snap('approach', [-901.26, -655.32, 180, -4])
  assert(
    await p.evaluate(() => walkStudy.scene.getObjectByName('The Mill · Demo Day').visible),
    'Keep the shared floor visible from the kitchen',
  )
  await snap('landing', [-901.26, -651, 90, -10])
  await p.evaluate(() => {
    walkStudy.walk(1, 0, 0.83)
    walkStudy.pose()
  })
  await snap('south')
  assert.equal(await p.textContent('#place'), 'The Mill · Coworking')
  await p.evaluate(() => {
    walkStudy.walk(1, 0, 1.5)
    walkStudy.pose()
  })
  await snap('wing')
  const end = await p.evaluate(() => walkStudy.diagnostics().position)
  assert(end[0] > -886.3 && end[1] > 15, 'Cross the upper wing without falling to the event floor')
  await p.evaluate(() => {
    walkStudy.walk(-1, 0, 2.33)
    walkStudy.pose()
  })
  const start = await p.evaluate(() => walkStudy.diagnostics().position)
  assert(Math.abs(start[0] + 901.26) < 0.05 && start[1] > 15, 'Return to landing')
  await snap('threshold', [-901.26, -652.32, 0, -53])
  await snap('upstairs', [-901.26, -654.8, 25, -6])
  assert.equal(await p.textContent('#place'), 'The Mill · Coworking')
  await snap('kitchen', [-901.36, -659.32, 139, -6])
  await snap('bike', [-881.1, -656.77, 0, -9])
  await snap('work', [-902.95, -662, 30, -6])
  await p.waitForFunction(() => {
    const office = walkStudy.scene.getObjectByName('The Mill · Workspaces')
    return (
      office.visible &&
      office.children.filter(
        (person) => person.visible && person.name === 'Mill · keyboard' && person.getObjectByName('head'),
      ).length >= 6
    )
  })
  assert(
    await p.evaluate(() => {
      const glass = walkStudy.scene.getObjectByName('The Mill · North-facing clerestories')
      return (
        glass.material.transparent && !glass.castShadow && glass.geometry.attributes.position.count === 8 * 6
      )
    }),
    'Eight glazed roof bays must pass sunlight',
  )
  await snap('clerestory', [-902.95, -662, 25, 35])
  await snap('booths', [-903, -663.32, 301, -5])
  await snap('corridor', [-912.74, -669.83, 147, -5])
  await snap('reception', [-912.85, -673.6, 193, -12])
  await snap('classroom-entry', [-912.85, -672.35, 0, -3])
  await p.evaluate(() => {
    walkStudy.walk(1, 0, 0.95)
    walkStudy.pose()
  })
  assert((await p.evaluate(() => walkStudy.diagnostics().position))[2] < -678, 'Clear path to classroom')
  await snap('glazing', [-890.64, -675.11, 129, -3])
  await snap('suites', [-903, -672.35, 310, 0])
  await snap('meeting', [-906.16, -679.9, 270, -7])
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
