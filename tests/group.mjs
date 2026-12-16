import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { randomBytes } from 'node:crypto'
const base = process.env.BASE_URL || 'http://127.0.0.1:4190/'
// Tests must never write messages to the public world.
const link = base + '?gpu=gl&study&safe=1&studyRealm=' + randomBytes(8).toString('hex')
const browser = await chromium.launch({
  args: [
    '--use-gl=angle',
    '--use-angle=metal',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--enable-unsafe-webgpu',
  ],
})
const errors = []
const dir = 'reports/group'
await mkdir(dir, { recursive: true })
const online = (p) =>
  p.waitForFunction(() => document.querySelector('#groupStatus').textContent.startsWith('Online'))
const receives = (p, t) =>
  p.waitForFunction((t) => document.querySelector('#groupLog').textContent.includes(t), t)
try {
  async function enter(name, hash = '') {
    const p = await browser.newPage({ viewport: { width: 840, height: 560 }, reducedMotion: 'reduce' })
    p.on('pageerror', (e) => {
      errors.push(e.message)
      console.log(e.message.slice(0, 160))
    })
    p.on('console', (m) => {
      if (m.type() === 'error') console.log('console', m.text().slice(0, 110))
    })
    await p.goto(link + hash, { timeout: 65000 })
    await p.waitForFunction(() => window.walkStudy && document.querySelector('#boot').hidden, null, {
      timeout: 65000,
    })
    if (!hash) await p.click('#groupButton')
    assert.match(await p.inputValue('#nickname'), /^Hoosier-\d{4}$/)
    await p.fill('#nickname', name)
    await p.click('#rename')
    if (hash) await p.click('#joinButton')
    await online(p)
    console.log('connected', name)
    return p
  }
  const a = await enter('Kirk')
  await a.click('#groupTab')
  await a.click('#joinButton')
  await online(a)
  const invite = new URL(a.url()).hash
  assert.match(invite, /^#group=[\w-]{43}$/)
  const b = await enter('Franklin', invite)
  await a.bringToFront()
  await a.waitForSelector('#roster button')
  await a.locator('#draft').pressSequentially('Meet me at Sample Gates 123! <img>')
  await a.keyboard.press('Enter')
  await receives(b, '123!')
  assert.equal(await b.locator('#groupLog img').count(), 0)
  assert.equal((await a.evaluate(() => walkStudy.diagnostics())).position[0], -17.76)
  await b.bringToFront()
  await b.screenshot({ path: dir + '/group.jpg' })
  await b.click('#worldTab')
  await b.waitForSelector('#roster button')
  assert.equal(await b.locator('#groupLog').textContent(), '')
  await b.fill('#draft', 'Hello from the world')
  await b.click('#sendChat')
  await a.bringToFront()
  await a.waitForFunction(() => document.getElementById('worldTab').textContent.includes('(1)'))
  await a.click('#worldTab')
  await receives(a, 'Hello from the world')
  await a.waitForFunction(() => document.getElementById('roster').textContent.includes('Franklin'))
  await a.screenshot({ path: dir + '/world.jpg' })
  console.log('World and group messages isolated')
  await b.bringToFront()
  await b.fill('#nickname', 'Little Five')
  await b.click('#rename')
  await b.keyboard.press('Escape')
  await b.evaluate(() => walkStudy.inspection(-13, 0, 270, 0))
  await b.waitForTimeout(1100)
  await a.bringToFront()
  await a.waitForFunction(() => document.getElementById('roster').textContent.includes('Little Five'))
  await a.click('#closeGroup')
  await a.waitForFunction(
    () => walkStudy.scene.getObjectByName('Group visitor')?.children.length >= 3,
    null,
    {
      timeout: 12000,
    },
  )
  await a.waitForTimeout(850)
  await a.screenshot({ path: dir + '/friends.jpg' })
  // Looking away should release the visitor from the scene, while keeping
  // the same remote player available to chat with and meet.
  await a.evaluate(() => {
    const [x, , z] = walkStudy.diagnostics().position
    return walkStudy.inspection(x, z, 270, 0)
  })
  await a.waitForFunction(() => !walkStudy.scene.getObjectByName('Group visitor'))
  await a.evaluate(() => walkStudy.shot(2))
  await a.waitForFunction(() => !!walkStudy.scene.getObjectByName('Group visitor'))
  await a.click('#groupButton')
  await a.locator('#roster button').first().click()
  await a.waitForTimeout(400)
  assert.ok(Math.abs((await a.evaluate(() => walkStudy.diagnostics())).position[0] + 10) < 0.15)
  // Move both clients to a different section of campus. Once both are
  // subscribed, a short walk there must be visible without opening chat.
  await Promise.all([a, b].map((p) => p.evaluate(() => walkStudy.shot(67))))
  await b.waitForTimeout(1400)
  assert(await b.evaluate(() => walkStudy.inspection(76.45, -1367, 0, 0)))
  await a.waitForFunction(
    () => Math.abs(walkStudy.scene.getObjectByName('Group visitor')?.position.z + 1367) < 0.2,
  )
  console.log('Visitors followed a change of neighborhood')
  await a.click('#map')
  const marker = a.locator('.playerPins button')
  await marker.waitFor()
  assert.match(await marker.getAttribute('aria-label'), /Little Five/)
  assert.equal(await a.locator('.playerCount').innerText(), 'Players · 1')
  await marker.click()
  await a.locator('.playerRows button').first().click()
  // Wait for the locate redraw before measuring a subsequent movement.
  await a.waitForFunction(() => {
    const canvas = document.querySelector('#atlas canvas').getBoundingClientRect()
    const pin = document.querySelector('.playerPins button').getBoundingClientRect()
    return Math.abs(pin.x + pin.width / 2 - canvas.x - canvas.width / 2) < 1
  })
  const before = await marker.boundingBox()
  assert(await b.evaluate(() => walkStudy.inspection(76.45, -1370, 0, 0)))
  await a.waitForFunction(y => {
    const pin = document.querySelector('.playerPins button')
    return pin && Math.abs(pin.getBoundingClientRect().y - y) > 3
  }, before.y)
  await marker.click()
  await a.screenshot({ path: dir + '/players.jpg' })
  await a.locator('.playerRows button').last().click()
  assert.equal(await a.isVisible('#atlas'), false)
  const met = await a.evaluate(() => walkStudy.diagnostics().position)
  assert(Math.abs(met[2] + 1367) < 0.2, JSON.stringify(met))
  console.log('Map pin, live movement, locate and meet passed')
  await a.click('#groupButton')
  await a.click('#groupTab')
  await a.click('#leaveGroup')
  assert.equal(new URL(a.url()).hash, '')
  await a.click('#worldTab')
  assert.equal(await a.locator('#roster button').count(), 2)
  await a.click('#offline')
  await b.bringToFront()
  await b.click('#groupButton')
  await b.waitForFunction(
    () =>
      document.querySelector('#groupStatus').textContent.startsWith('Online') &&
      document.querySelector('#roster').textContent.includes('first here') &&
      !document.querySelector('#roster button'),
  )
  await b.click('#groupTab')
  await b.click('#leaveGroup')
  await b.click('#worldTab')
  await b.click('#offline')
  assert.deepEqual(errors, [])
  console.log('Auto join, rename, invite, safe chat, movement, avatar, meet and leave passed on', base)
} finally {
  await browser.close()
}
