import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { trackView, trackY } from '../src/trackSite.ts'

const gpu = process.argv[2] || 'auto'
const dir = 'reports/places/' + gpu
await fs.mkdir(dir, { recursive: true })
const b = await chromium.launch({
  args: [
    '--use-gl=angle',
    '--use-angle=metal',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--enable-unsafe-webgpu',
  ],
})
const p = await b.newPage({ viewport: { width: 1460, height: 872 }, reducedMotion: 'no-preference' })
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('console', (m) => {
  if (m.type() === 'error' || m.text().includes('Unable to load the Little 500')) errors.push(m.text())
  else if (m.type() === 'warning') console.log(m.text().slice(0, 280))
})

const defaultView = trackView(27, 35, 231, 6)
const settle = () =>
  p.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
  )
async function snap(name, expected, move = true) {
  if (move) await p.evaluate((point) => window.walkStudy.jump(...point), expected)
  await settle()
  await p.waitForFunction(() => !window.walkStudy.diagnostics().stream.centerPending)
  const d = await p.evaluate(() => window.walkStudy.diagnostics())
  const [x, z, h, t] = expected
  assert.ok(Math.hypot(d.position[0] - x, d.position[2] - z) < 0.01, name + ' was displaced')
  assert.ok(
    Math.abs((d.heading * 180) / Math.PI - h) < 0.01 && Math.abs((d.pitch * 180) / Math.PI - t) < 0.01,
    name + ' camera',
  )
  assert.equal(await p.locator('#place').textContent(), 'Bill Armstrong Stadium')
  assert.ok(!d.inHall && !d.upstairs && d.triangles > 0)
  await p.screenshot({ path: dir + '/' + name + '.jpg', quality: 94 })
  console.log(
    name,
    d.position.map((x) => x.toFixed(2)),
    d.triangles,
    d.fps,
    d.baked,
  )
  return d
}

// Rigs outside the frustum stop receiving pose updates. Sample only visible
// riders and collect the complete field from the centre of the oval at rest.
function visibleRiders() {
  const race = window.walkStudy.scene.getObjectByName('Little 500 · 33 teams')
  return race.children
    .filter((o) => o.visible && o.name.startsWith('Team '))
    .map((o) => ({
      id: Number(o.name.slice(5)),
      local: o.position.toArray(),
      world: o.matrixWorld.elements.slice(12, 15),
      foot: o.getObjectByName('foot_L').quaternion.toArray(),
      skin: o.getObjectByProperty('isSkinnedMesh', true)?.geometry.attributes.position.count,
    }))
}

try {
  const url = process.env.BASE_URL || 'http://127.0.0.1:4190/'
  await p.goto(url + '?study&view=13&gpu=' + gpu)
  await p.waitForFunction(() =>
    window.walkStudy?.scene.getObjectByName('Little 500 · 33 teams')?.getObjectByName('Team 1'),
  )
  await settle()
  const attendance = await p.evaluate(() => {
    const track = window.walkStudy.scene.getObjectByName('Little 500')
    const crowd = track.getObjectByName('Little 500 crowd')
    let north = 0,
      south = 0
    for (const section of crowd.children) {
      const {
        instanceCount,
        attributes: { seat },
      } = section.geometry
      if (seat.count !== instanceCount) throw Error('Spectator seat and instance counts differ')
      for (let i = 0; i < instanceCount; i++) {
        const x = seat.getX(i),
          y = seat.getY(i),
          z = seat.getZ(i)
        const r = Math.hypot(Math.max(0, Math.abs(x) - 39.6), z)
        if (!(r > 51 && r < 76 && y > 0.5 && y < 14)) throw Error('Spectator outside a stand or platform')
        if (z > 0) south++
        else north++
      }
    }
    return { north, south, fans: crowd.userData.fans, banks: crowd.children.length }
  })
  assert.equal(attendance.north + attendance.south, attendance.fans)
  assert.ok(attendance.north > 1500 && attendance.south > 3800, 'Both sides of the track should be full')
  const first = await snap('track', defaultView, false)
  const before = await p.evaluate(visibleRiders)
  await settle()
  await settle()
  const after = await p.evaluate(visibleRiders)
  const active = before.some((a) => {
    const b = after.find((r) => r.id === a.id)
    return (
      b &&
      Math.hypot(b.local[0] - a.local[0], b.local[2] - a.local[2]) > 0.01 &&
      a.foot.some((v, i) => Math.abs(v - b.foot[i]) > 1e-5)
    )
  })
  assert.ok(active, 'A visible cyclist must travel and pedal')
  for (const [name, point] of Object.entries({
    finish: trackView(11, 38, 238, 6),
    homeStraight: trackView(-19, 37.8, 117, 4),
    north: trackView(-28, -36, 51, 5),
    board: trackView(39, 20, 140, 7),
    infield: trackView(-26, 22, 158, 4),
    grass: trackView(6, 32, 17, -21),
  }))
    await snap(name, point)

  await p.locator('#motion').evaluate((input) => (input.checked = true))
  const teams = new Map()
  for (let heading = 0; heading < 360; heading += 60) {
    await p.evaluate((point) => window.walkStudy.jump(...point), trackView(0, 0, heading, 0))
    await settle()
    for (const rider of await p.evaluate(visibleRiders)) {
      const [x, y, z] = rider.local
      const radius = Math.hypot(Math.max(0, Math.abs(x) - 39.6), z)
      assert.ok(
        radius >= 40.3 && radius <= 44.2 && Math.abs(y - 0.065) < 0.001,
        'Team ' + rider.id + ' off track',
      )
      assert.ok(rider.skin > 1000, 'Missing rider mesh')
      const [u, v] = trackView(x, z, 0, 0)
      assert.ok(
        Math.hypot(rider.world[0] - u, rider.world[2] - v, rider.world[1] - trackY - y) < 0.002,
        'Rider transform',
      )
      if (teams.has(rider.id))
        assert.deepEqual(teams.get(rider.id).local, rider.local, 'Reduced motion freezes race')
      teams.set(rider.id, rider)
    }
  }
  assert.deepEqual(
    [...teams.keys()].sort((a, b) => a - b),
    Array.from({ length: 33 }, (_, i) => i + 1),
  )
  for (const a of teams.values())
    for (const b of teams.values())
      if (a.id < b.id) {
        assert.ok(Math.hypot(a.local[0] - b.local[0], a.local[2] - b.local[2]) > 0.72, 'Overlapping riders')
      }
  await p.locator('#motion').evaluate((input) => (input.checked = false))
  await p.keyboard.press('2')
  await p.waitForFunction(() => !window.walkStudy.scene.getObjectByName('Little 500').visible)
  await p.keyboard.press('l')
  await snap('race-return', defaultView, false)
  assert.equal(
    await p.evaluate(
      () => window.walkStudy.scene.getObjectByName('Little 500').getObjectsByProperty('name', 'Team 1').length,
    ),
    1,
  )
  assert.deepEqual(errors, [])
  const report = { attendance, teams: [...teams.values()], first }
  await fs.writeFile(dir + '/race.json', JSON.stringify(report, null, 2))
  console.log('Little 500', attendance, 'teams', teams.size)
} finally {
  await b.close()
}
