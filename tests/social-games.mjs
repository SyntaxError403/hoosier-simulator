import { chromium } from 'playwright'
import { randomBytes } from 'node:crypto'
import assert from 'node:assert/strict'
const url =
  (process.env.BASE_URL || 'http://127.0.0.1:4190/') +
  '?place=NICKS&gpu=gl&study&safe=1&studyRealm=' +
  randomBytes(8).toString('hex')
const browser = await chromium.launch({
  args: [
    '--use-gl=angle',
    '--use-angle=metal',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
  ],
})
const errors = []
try {
  const players = []
  for (let i = 0; i < 2; i++) {
    const p = await browser.newPage({ viewport: { width: 820, height: 560 }, reducedMotion: 'reduce' })
    p.on('pageerror', (e) => errors.push(e.message))
    p.setDefaultTimeout(18000)
    await p.goto(url)
    await p.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, {
      timeout: 65000,
    })
    await p.click('#groupButton')
    await p.waitForFunction(() => document.querySelector('#groupStatus').textContent.startsWith('Online'))
    await p.click('#closeGroup')
    await p.click('#portal')
    await p.click('#sitBiz')
    await p.click('#onlineBiz')
    console.log('Searching at Nick’s', i)
    players.push(p)
  }
  const [a, b] = players
  const state = (p) => p.evaluate(() => walkStudy.biz())
  await Promise.all(
    players.map((p) =>
      p.waitForFunction(() => document.querySelector('#bizStatus').textContent.includes('pour')),
    ),
  )
  // Two players both see the same three pours, resulting score and winner.
  for (let i = 0; i < 3; i++) {
    const p = (await state(a)).myTurn ? a : b
    await p.waitForFunction(() => !document.querySelector('#pourBiz').disabled)
    await p.keyboard.down('Space')
    await p.waitForTimeout(1600)
    await p.keyboard.up('Space')
    await Promise.all(players.map((p) => p.waitForFunction((n) => walkStudy.biz().moves.length === n, i + 1)))
    const left = await state(a),
      right = await state(b)
    assert.deepEqual(left.moves, right.moves)
    assert.deepEqual(left.points, right.points)
    assert.notEqual(left.myTurn, right.myTurn)
    console.log('Synced', i + 1, left.moves, left.points)
  }
  assert.equal((await state(a)).winner, 1)
  for (const p of players) {
    await p.click('#leaveBiz')
    await p.keyboard.press('t')
    await p.click('#pairBags')
  }
  for (let i = 0; i < 8; i++) {
    const p = players[i % 2]
    await Promise.race(
      players.map((p) =>
        p.waitForFunction(() => document.querySelector('#bagScore').textContent.includes('Your throw')),
      ),
    )
    const next = (await p.innerText('#bagScore')).includes('Your throw') ? p : players[1 - (i % 2)]
    await next.keyboard.down('c')
    await next.waitForTimeout(800)
    await next.keyboard.up('c')
    await Promise.all(
      players.map((p) =>
        p.waitForFunction(
          (n) => document.querySelector('#bagScore').textContent.includes('Throw ' + n + '/8'),
          i + 1,
        ),
      ),
    )
    console.log('Synced bag', i + 1)
  }
  await Promise.all(
    players.map((p) =>
      p.waitForFunction(() => /win|lose|Draw/.test(document.querySelector('#bagScore').textContent)),
    ),
  )
  const result = await Promise.all(players.map((p) => p.innerText('#bagScore')))
  console.log(result)
  const scores = result.map((s) => s.match(/You (\d+) – (\d+)/).slice(1))
  assert.deepEqual(scores[0], scores[1].reverse())
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
