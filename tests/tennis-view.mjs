import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'

const gpu = process.argv[2] || 'auto'
const dir = 'reports/tennis'
await mkdir(dir, { recursive: true })
const url = new URL(process.env.BASE_URL || 'http://127.0.0.1:4190/')
url.search = new URLSearchParams({ study: '', place: 'TENNIS', gpu })
const browser = await chromium.launch({
  args: [
    '--use-gl=angle',
    '--use-angle=metal',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--enable-unsafe-webgpu',
  ],
})
try {
  const p = await browser.newPage({ viewport: { width: 1152, height: 708 }, hasTouch: true })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error' && /shader|webgl|webgpu|uncaught/i.test(m.text()))
      errors.push(m.text().slice(0, 200))
  })
  await p.addInitScript(() => localStorage.setItem('bloomington.solo', 'yes'))
  await p.goto(url.href)
  await p.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, {
    timeout: 65000,
  })
  const snap = () => p.evaluate(() => walkStudy.tennis())
  const waitPhase = (phase) =>
    p.waitForFunction((phase) => walkStudy.tennis()?.phase === phase, phase, { timeout: 15000 })
  const shot = (name) => p.screenshot({ path: dir + '/' + gpu + '-' + name + '.jpg', quality: 90 })
  const key = (code) => p.keyboard.press(code)
  assert.equal(await p.textContent('#place'), 'Woodlawn Tennis Courts')
  await p.waitForTimeout(900)
  await shot('outside')
  await key('e')
  await waitPhase('ready')
  assert.equal((await snap()).court, 3)
  await p.locator('#audio').click()
  await p.waitForFunction(() => document.querySelector('#audio').getAttribute('aria-pressed') === 'true')
  await p.waitForTimeout(520)
  await shot('serve')
  await key('Space')
  await waitPhase('away')
  await key('p')
  const frozen = await snap()
  assert(frozen.paused)
  await p.waitForTimeout(250)
  assert.deepEqual(await snap(), frozen)
  await key('p')
  await waitPhase('incoming')
  await key('d')
  await waitPhase('point')
  assert.equal((await snap()).cpu, 1)
  await key('Escape')
  assert.equal(await snap(), null)
  await p.locator('#portal').tap()
  await waitPhase('ready')
  await p.setViewportSize({ width: 390, height: 844 })
  await p.locator('#tennisSwing').tap()
  await waitPhase('incoming')
  await p.waitForFunction(() => walkStudy.tennis()?.canHit)
  await p.locator('#tennisLeft').tap()
  await p.waitForFunction(() => walkStudy.tennis()?.rally >= 3)
  await shot('touch')
  await p.locator('#tennisExit').tap()
  assert.equal(await snap(), null)
  await p.setViewportSize({ width: 1152, height: 708 })
  await p.locator('#map').click()
  await p.fill('#atlas input', 'tennis')
  const results = p.locator('#atlas .places button')
  assert.match(await results.first().innerText(), /Woodlawn/)
  await results.first().click()
  await p.waitForFunction(
    () =>
      document.querySelector('#portal').textContent === 'Play tennis · E' &&
      !document.querySelector('dialog[open]'),
  )
  await key('e')
  await waitPhase('ready')
  if (process.argv.includes('--match')) {
    // No direct changes to state. Play a complete match via normal keyboard input.
    let state = await snap()
    for (let i = 0; i < 90 && state.phase !== 'over'; i++) {
      await p.waitForFunction(
        () => {
          const s = walkStudy.tennis()
          return s.canHit || s.phase === 'ready' || s.phase === 'over'
        },
        null,
        { timeout: 15000 },
      )
      state = await snap()
      if (state.phase === 'over') break
      await key('Space')
    }
    assert.equal(state.phase, 'over')
    assert.equal(state.you, 5)
    await shot('win')
    await key('Space')
    await waitPhase('ready')
    assert.equal((await snap()).you, 0)
  }
  await p.locator('#tennisExit').click()
  await p.locator('#menu').click()
  await p.locator('[data-place="TENNIS"]').click()
  await p.waitForFunction(() => !document.querySelector('dialog[open]'))
  assert(await p.isVisible('#portal'))
  // Check both banks and their shared path from the walking camera.
  await p.evaluate(() => walkStudy.inspection(284, -381.45, 90, -6))
  await p.waitForFunction(() => document.querySelector('#subtitle').textContent.includes('Outdoor tennis'))
  assert(!(await p.isVisible('#portal')))
  await shot('walkway')
  for (let i = 0; i < 10; i++) {
    const ok = await p.evaluate(
      ([x, z]) => walkStudy.inspection(x, z, 0, 0),
      [291 + 14.58 * (i % 5), i < 5 ? -392 : -351],
    )
    assert(ok)
    await p.waitForFunction(
      (id) => document.querySelector('#subtitle').innerText.includes('Court ' + id + ' ·'),
      i + 1,
    )
    await key('e')
    await waitPhase('ready')
    assert.equal((await snap()).court, i + 1)
    await key('Escape')
    assert.equal(await snap(), null)
  }
  assert.deepEqual(errors, [])
  console.log(
    'Woodlawn',
    gpu,
    '· map, views, serve, sound, pause, early miss, exit, mobile return',
    process.argv.includes('--match') ? 'and full match' : '',
  )
} finally {
  await browser.close()
}
