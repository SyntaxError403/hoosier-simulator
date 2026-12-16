// Run against a preview with BASE_URL set. No real players or shared scores.
import { chromium } from 'playwright'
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
try {
  const p = await browser.newPage({ viewport: { width: 1080, height: 680 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.addInitScript(() => {
    localStorage.setItem('bloomington.solo', 'yes')
    localStorage.setItem('bloomington.armstrong.sprint.v1', '89.25')
  })
  const url = new URL(process.env.BASE_URL || 'http://127.0.0.1:4190/')
  url.search = new URLSearchParams({ study: '', gpu: process.argv[2] || 'auto' })
  const open = async () => {
    await p.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, {
      timeout: 65000,
    })
    await p.locator('#menu').click()
    await p.locator('#journalOpen').click()
  }
  const row = (id) => p.locator('#journal [data-goal="' + id + '"]')
  const games = p.locator('.journal-switch button').last()
  const done = async (id) => assert.equal(await row(id).getAttribute('data-done'), 'true', id)
  await p.goto(url.href)
  await open()
  await done('gates')
  assert.equal(await p.locator('#journal button:disabled').count(), 0)
  await row('globe').click()
  await p.waitForFunction(() => document.getElementById('place').textContent === 'Ballantine Hall')
  await open()
  await done('globe')
  await games.click()
  assert.equal(await p.locator('#journal button:disabled').count(), 0)
  await done('race')
  assert.match(await row('race').innerText(), /1:29\.25/)
  await row('lemons').click()
  await p.locator('#lemon-toss').waitFor()
  await p.keyboard.press('f')
  await p.waitForFunction(() => document.querySelector('#lemon-toss').textContent.includes('1 / 1'))
  await p.evaluate(() => {
    // Also verify incomplete challenges, worse replays and invalid events.
    for (const [game, score] of [
      ['biz', 1],
      ['bowling', 134],
      ['bowling', 41],
      ['hoops', NaN],
      ['pong', -1],
    ]) {
      window.dispatchEvent(new CustomEvent('campus-score', { detail: { game, score } }))
    }
  })
  await p.reload()
  await open()
  await done('globe')
  await done('upstairs')
  await games.click()
  await done('lemons')
  await done('bowling')
  assert.match(await row('bowling').innerText(), /134 pts/)
  assert.equal(await row('biz').getAttribute('data-done'), 'false')
  assert.match(await row('biz').innerText(), /1\/2 rounds/)
  for (const id of ['hoops', 'pong']) assert.equal(await row(id).locator('strong').count(), 0)
  for (const [width, height] of [
    [320, 568],
    [812, 375],
  ]) {
    await p.setViewportSize({ width, height })
    assert.ok(
      await p
        .locator('.journal-rows')
        .evaluate((el) => el.clientWidth >= el.scrollWidth && el.clientHeight > 80),
    )
  }
  await p.keyboard.press('Escape')
  assert.ok(await p.locator('#settings').isVisible())
  await p.keyboard.press('Escape')
  assert.equal(await p.locator('dialog[open]').count(), 0)
  assert.deepEqual(errors, [])
  console.log('Bucket list travel, real lemon toss, race record, local progress and mobile UI passed.')
} finally {
  await browser.close()
}
