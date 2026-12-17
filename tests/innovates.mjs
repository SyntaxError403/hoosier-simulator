import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { top, halfway, landingFront, frontWall, second } from '../src/innovatesWalk.ts'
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
const errors = []
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 786 }, reducedMotion: 'reduce' })
  await p.addInitScript(() => localStorage.setItem('bloomington.solo', 'yes'))
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 300))
  })
  await p.goto((process.env.BASE_URL || 'http://127.0.0.1:4190/') + '?study&view=49&gpu=' + gpu)
  await p.waitForFunction(() => !!window.walkStudy, null, { timeout: 60000 })
  const stats = () => p.evaluate(() => window.walkStudy.diagnostics())
  const snap = async (name, shot) => {
    if (shot) await p.evaluate((id) => window.walkStudy.shot(id), shot)
    await p.waitForTimeout(640)
    await p.screenshot({ path: dir + '/' + name + '.jpg', quality: 94 })
    console.log(name, (await stats()).position)
  }
  await snap('door')
  const first = await stats()
  assert.equal(first.baked, true)
  // Model a tab left open across a deployment: the old chunk is gone.
  // Both the entrance and the floor shortcuts must still work.
  await p.route('**/assets/innovates-*.js', (route) => route.fulfill({ status: 404 }))
  const detail = () => p.evaluate(() => {
    const room = window.walkStudy.scene.getObjectByName('IU Innovates · Von Lee')
    return [2, 3].map((level) => room.getObjectByName('Level ' + level).visible)
  })
  assert.match(await p.locator('#portal').innerText(), /Enter IU/)
  await p.keyboard.press('e')
  await p.waitForFunction(
    () =>
      window.walkStudy.scene.getObjectByName('IU Innovates · Von Lee')?.visible &&
      document.getElementById('boot').hidden,
    null,
    { timeout: 45000 },
  )
  await snap('entrance')
  const entry = await stats()
  assert.equal(entry.officeY, 0)
  assert.deepEqual(await detail(), [false, false])
  // Move through the same collision controller used by keyboard and touch.
  const go = async (x, z, h) => {
    const [u, v, y] = await p.evaluate(
      ([x, z]) => {
        const w = window.walkStudy,
          {
            position: [a, , b],
            heading,
            speed,
          } = w.diagnostics()
        const dx = -83.211 + x - a,
          dz = -11.52 + z - b
        w.walk(
          dx * Math.sin(heading) - dz * Math.cos(heading),
          dx * Math.cos(heading) + dz * Math.sin(heading),
          Math.max(1, Math.hypot(dx, dz)) / speed,
        )
        w.pose()
        const { position, officeY } = w.diagnostics()
        return [position[0] + 83.211, position[2] + 11.52, officeY]
      },
      [x, z],
    )
    assert.ok(
      Math.hypot(u - x, v - z) < 0.03 && Math.abs(y - h) < 0.03,
      'wanted ' + [x, z, h] + ' reached ' + [u, v, y],
    )
  }
  const slopeMid = (top + halfway) / 2,
    bend = (halfway + landingFront) / 2
  const climb = [
    [0.33, -8.05, 2.7],
    [0.33, -13.31, 5.4],
    [-1.54, -13.31, 5.4],
    [-1.54, slopeMid, 6.4],
    [-1.54, bend, 7.4],
    [0.33, bend, 7.4],
    [0.33, slopeMid, 8.4],
    [0.33, -13.31, 9.4],
  ]
  for (const [i, point] of climb.entries()) {
    await go(...point)
    if (i === 0) await snap('signed-stairs')
    if (i === 5) await snap('return-flight')
    if (i === 7) await snap('floor-three')
    if (i === 0) assert.deepEqual(await detail(), [true, false])
    if (i === 5) assert.deepEqual(await detail(), [true, true])
    if (i === 7) assert.deepEqual(await detail(), [false, true])
  }
  for (const point of climb.slice(1, -1).reverse()) await go(...point)
  const loop = async (points) => {
    for (const [x, z] of [...points, ...points.slice(0, -1).reverse()]) await go(x, z, second)
  }
  // From the landing, go up the west side and enter its office. Cross the
  // rear carpet past the lift and visit the east office and conference room.
  await go(0.33, -13.72, second)
  await loop([
    [0.33, -13.72],
    [-6.93, -13.72],
    [-6.93, -22.66],
    [-8.6, -22.66],
    [-6.93, -22.66],
    [-6.93, -36.79],
    [3.45, -36.79],
    [3.45, -17.329],
    [5.58, -17.329],
    [3.45, -17.329],
    [3.45, -13.72],
    [1.17, -13.72],
    [1.17, -17.38],
    [-1.75, -17.38],
  ])
  await go(0.33, -13.31, second)
  await go(...climb[0])
  await go(0.33, -0.69, 0)
  await p.locator('#portal').click()
  assert.equal((await stats()).officeY, undefined)
  assert.deepEqual((await stats()).position, first.position)
  for (const [id, name] of [
    [41, 'floor-two'],
    [43, 'office-terrace'],
    [44, 'office-cafe'],
    [45, 'classroom'],
    [46, 'kitchen'],
    [57, 'kitchen-passage'],
    [58, 'lounge'],
    [59, 'west-office'],
    [60, 'rear-hall'],
    [61, 'east-aisle'],
    [62, 'elevator'],
    [63, 'east-desks'],
    [47, 'clubhouse'],
    [5, 'von-lee'],
    [50, 'kilroys'],
    [51, 'indiana-avenue'],
    [52, 'gables'],
    [53, 'shops'],
    [54, 'greetings'],
    [55, 'hartzells'],
    [56, 'parking'],
  ]) {
    await snap(name, id)
    const d = await stats()
    if (id === 43) {
      await go(-3.48, -3.88, 5.4)
      await loop([
        [-3.48, -3.88],
        [-3.48, -5.68],
        [2.88, -5.68],
        [2.88, -9.54],
        [4.62, -9.54],
      ])
    }
    if (id >= 57) assert.equal(d.officeY, second)
    if (id === 58) {
      // The theater still renders through the glazing. Check its vertices
      // against the glass plane so hiding the whole roof cannot pass.
      const roof = await p.evaluate(() => {
        const w = window.walkStudy,
          origin = w.scene.getObjectByName('IU Innovates · Von Lee').position
        const floorY = w.diagnostics().position[1] - 1.65
        let nearest = Infinity,
          count = 0
        for (const mesh of w.scene.children) {
          if (!mesh.isMesh || !mesh.visible || !mesh.geometry.attributes.indirect) continue
          const v = mesh.geometry.attributes.position
          for (let i = 0; i < v.count; i++) {
            const x = v.getX(i) - origin.x,
              z = v.getZ(i) - origin.z,
              h = v.getY(i) - floorY
            if (x > 1.25 && x < 8 && z > -6 && z < -3.8 && h > 0 && h < 1.85) {
              nearest = Math.min(nearest, z)
              count++
            }
          }
        }
        return { nearest, count }
      })
      console.log('Theater roof by lounge', roof)
      assert.ok(roof.count > 100 && roof.nearest > frontWall, 'theater must stay outside the lounge')
    }
    if (id >= 50 && id <= 56) {
      assert.equal(d.officeY, undefined)
      assert.ok(await p.evaluate(() => window.walkStudy.scene.getObjectByName('Von Lee · exterior').visible))
    }
  }
  // Both sides of the Kirkwood / Indiana joint must share the same
  // coordinates without a second sheet of concrete under the brick.
  const joints = await p.evaluate(() => {
    const seams = [-12.6, 10.82].map((z) => ({ z, brick: new Set(), sidewalk: new Set() }))
    for (const mesh of window.walkStudy.scene.children) {
      if (!mesh.isMesh || !mesh.geometry.attributes.indirect) continue
      const name = mesh.material.map?.image?.src?.match(/(sidewalk|brick)-color/)?.[1]
      if (!name) continue
      const v = mesh.geometry.attributes.position
      for (let i = 0; i < v.count; i++) {
        const x = v.getX(i),
          z = v.getZ(i)
        if (x < -38.501 || x > -32.999) continue
        const joint = seams[z < 0 ? 0 : 1]
        if (Math.abs(z - joint.z) < 0.001) joint[name].add(x + ',' + v.getY(i))
        else if (name === 'sidewalk' && Math.abs(z) < Math.abs(joint.z))
          throw Error('Overlapping Indiana sidewalk')
      }
    }
    return seams.map(({ brick, sidewalk }) => [[...brick].sort(), [...sidewalk].sort()])
  })
  for (const [brick, walk] of joints) {
    assert.ok(brick.length >= 2)
    assert.deepEqual(brick, walk)
  }
  await p.evaluate(() => window.walkStudy.inspection(-35.72, -7.8, 344, -36))
  await snap('kirkwood-corner')
  assert.deepEqual(errors, [])
  console.log('Passed', first.backend)
} finally {
  if (errors.length) console.error(errors.slice(0, 3))
  await b.close()
}
