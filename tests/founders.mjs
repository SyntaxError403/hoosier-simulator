import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL,
  args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist', '--enable-unsafe-webgpu'],
})
try {
  const p = await browser.newPage({ viewport: { width: 1100, height: 720 }, reducedMotion: 'no-preference' })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error' || m.text().includes('Founder unavailable')) {
      errors.push(m.text())
      console.log(m.text().slice(0, 160))
    }
  })
  await p.addInitScript(() => localStorage.setItem('bloomington.solo', 'yes'))
  await p.goto(
    (process.env.BASE_URL || 'http://127.0.0.1:5190/') +
      '?study&place=REHEARSAL&gpu=' +
      (process.argv[2] || 'gl'),
  )
  await p.waitForFunction(() => window.walkStudy?.diagnostics().officeY === 9.4, null, { timeout: 90000 })
  for (const [view, role] of [
    [78, 'pitch'],
    [79, 'board'],
    [80, 'keyboard'],
  ]) {
    if (view !== 78) await p.evaluate((id) => walkStudy.shot(id), view)
    await p.waitForFunction(
      (role) => {
        const level = walkStudy.scene.getObjectByName('Level ' + (role === 'keyboard' ? 2 : 3))
        return (
          level.visible &&
          level.children.filter(
            (o) => o.name === 'Founder · ' + role && o.visible && o.getObjectByName('head'),
          ).length >= (role === 'pitch' ? 2 : 1)
        )
      },
      role,
      { timeout: 25000 },
    )
    const pose = () =>
      p.evaluate(
        (role) =>
          walkStudy.scene
            .getObjectByName('Level ' + (role === 'keyboard' ? 2 : 3))
            .children.find((o) => o.name === 'Founder · ' + role && o.visible && o.getObjectByName('head'))
            .getObjectByName('hand_R')
            .quaternion.toArray(),
        role,
      )
    const before = await pose()
    await p.evaluate(
      () =>
        new Promise((done) => {
          let frames = 0
          function step() {
            if (++frames > 15) done()
            else requestAnimationFrame(step)
          }
          step()
        }),
    )

    await p.screenshot({ path: 'reports/founders/' + role + '.jpg', quality: 94 })
    assert.notDeepEqual(await pose(), before)
    console.log(role, 'animated')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
