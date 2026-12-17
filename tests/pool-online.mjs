import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { randomBytes } from 'node:crypto'
import { mkdir } from 'node:fs/promises'

const dir = 'reports/duel/'
await mkdir(dir, { recursive: true })
const url =
  (process.env.BASE_URL || 'http://127.0.0.1:4190/') +
  '?study&place=VID&gpu=gl&safe=1&studyRealm=' +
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
const state = (p) => p.evaluate(() => walkStudy.pool())
const shotPage = async (p, name) => p.screenshot({ path: dir + name + '.jpg', scale: 'css', quality: 90 })
async function walk(p, x, z) {
  const pos = await p.evaluate(
    ([x, z]) => {
      const {
        position: [u, , v],
        heading: a,
      } = walkStudy.diagnostics()
      const dx = x - u,
        dz = z - v,
        len = Math.hypot(dx, dz)
      walkStudy.walk(
        dx * Math.sin(a) - dz * Math.cos(a),
        dx * Math.cos(a) + dz * Math.sin(a),
        Math.max(1, len) / 2.1,
      )
      walkStudy.pose()
      return walkStudy.diagnostics().position
    },
    [x, z],
  )
  assert(Math.hypot(pos[0] - x, pos[2] - z) < 0.08, 'blocked ' + pos + ' → ' + [x, z])
}
const seats = []
async function start(p, table) {
  await p.waitForFunction((n) => document.querySelector('#playPool').innerText.includes('Table ' + n), table)
  await p.click('#playPool')
  await p.waitForFunction(
    (n) => walkStudy.pool().active && walkStudy.pool().table === n && walkStudy.pool().offered,
    table,
  )
}
async function paired(table) {
  await Promise.all(
    seats.map((p) =>
      p.waitForFunction((n) => walkStudy.pool().table === n && walkStudy.pool().paired, table),
    ),
  )
  const [a, b] = await Promise.all(seats.map(state))
  assert.deepEqual(a.balls, b.balls)
  assert.notEqual(a.turn, b.turn)
  console.log('Matched at table', table)
}
async function shoot(n) {
  const side = (await state(seats[0])).turn ? 0 : 1,
    play = seats[side],
    wait = seats[1 - side]
  assert(await wait.isDisabled('#poolShoot'))
  assert(await wait.isHidden('#poolReset'))
  await wait.keyboard.press('Space')
  assert.equal((await state(wait)).strokes, n - 1)
  if (n > 1) {
    await play.locator('#poolPower').fill('42')
    await play.keyboard.press('ArrowRight')
  }
  await play.click('#poolShoot')
  await Promise.all(
    seats.map((p) =>
      p.waitForFunction((n) => {
        const s = walkStudy.pool()
        return !s.moving && s.strokes === n
      }, n),
    ),
  )
  const [a, b] = await Promise.all(seats.map(state))
  assert.deepEqual(a.scores, b.scores)
  assert.deepEqual(a.balls, b.balls)
  assert.deepEqual(a.moves, b.moves)
  assert(![a, b][side].turn && [a, b][1 - side].turn)
  console.log('Same settled balls, score and moves after shot', n, a.scores)
}
try {
  for (let i = 0; i < 2; i++) {
    const p = await browser.newPage({
      viewport: i ? { width: 402, height: 840 } : { width: 988, height: 650 },
      isMobile: !!i,
      hasTouch: !!i,
      reducedMotion: 'reduce',
    })
    seats.push(p)
    p.setDefaultTimeout(24000)
    p.on('pageerror', (e) => errors.push(e.message))
    await p.goto(url)
    await p.waitForFunction(() => window.walkStudy && document.getElementById('boot').hidden, null, {
      timeout: 75000,
    })
    await p.click('#groupButton')
    await p.waitForFunction(() => document.querySelector('#groupStatus').textContent.startsWith('Online'))
    await p.click('#closeGroup')
    await walk(p,0,-9.62)
    await p.click('.vid-check button')
    await p.getByRole('button',{name:'Enter the Vid',exact:true}).click()
    await walk(p, 0, -17.1)
    console.log('Player', i + 1, 'upstairs')
  }
  const [a, b] = seats
  await start(a, 1)
  await a.click('#poolPair')
  assert(!(await state(a)).offered)
  await a.click('#poolPair')
  await b.waitForFunction(() => document.getElementById('playPool').textContent.startsWith('Join '))
  await walk(b, -4.14, -17.1)
  await start(b, 2)
  await b.waitForTimeout(1300)
  assert(!(await state(a)).paired && !(await state(b)).paired)
  console.log('Separate tables remain independent')
  await b.click('#poolLeave')
  await walk(b, 0, -17.1)
  await start(b, 1)
  await paired(1)
  await shoot(1)
  await shoot(2)
  await shotPage(a, 'desktop')
  await shotPage(b, 'phone')
  await b.click('#poolLeave')
  await a.waitForFunction(
    () => !walkStudy.pool().paired && document.getElementById('poolMessage').textContent.includes('left'),
  )
  assert((await state(a)).turn)
  await a.click('#poolLeave')
  for (const p of seats) {
    await walk(p, -4.14, -17.1)
    await start(p, 2)
  }
  await paired(2)
  await shotPage(a, 'second')
  await shoot(1)
  await b.close()
  await a.waitForFunction(() => !walkStudy.pool().paired)
  console.log('Leave and disconnect returned to practice')
  await a.click('#poolLeave')
  for (const [x, z, n] of [
    [4.14, -17.1, 3],
    [0, -22.65, 4],
    [-4.14, -22.65, 5],
    [4.14, -22.65, 6],
  ]) {
    if (n === 4) {
      await walk(a, 2.05, -17.1)
      await walk(a, 2.05, z)
    }
    await walk(a, x, z)
    await start(a, n)
    await a.click('#poolLeave')
  }
  assert.deepEqual(errors, [])
  console.log('All six tables accessible')
} catch (error) {
  for (const [i, p] of seats.entries())
    if (!p.isClosed()) {
      console.log(
        'Client',
        i,
        await p
          .locator('body')
          .innerText()
          .then((t) => t.slice(0, 310))
          .catch(() => ''),
        errors,
      )
      await shotPage(p, 'error' + i).catch(() => {})
    }
  throw error
} finally {
  await browser.close()
}
