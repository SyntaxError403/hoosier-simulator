import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { createServer } from 'vite'

const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
try {
  const { slide } = await server.ssrLoadModule('/src/chairToss.ts')
  for (const range of [6, 10, 12.5]) {
    const power = (Math.sqrt((4.8 * .56) ** 2 + 9.6 * range) - 4.8 * .56 - 2) / 7
    assert.ok(power > 0 && power < 1)
    for (const fps of [15, 30, 60, 144]) {
      let last = 0
      for (let i = 0; i < 3 * fps; i++) {
        const toss = slide(power, i / fps)
        assert.ok(toss.distance >= last)
        last = toss.distance
      }
      assert.ok(Math.abs(last - range) < 1e-6)
      assert.ok(slide(power, 3).done)
    }
  }
  const { Basketball, courtAim, launch } = await server.ssrLoadModule('/src/hoops.ts')
  const { hoop } = await server.ssrLoadModule('/src/arenaFloor.ts')
  const simulate = (origin, velocity, step = 1 / 60) => {
    const impacts = []
    const b = new Basketball((kind) => impacts.push(kind))
    b.shoot(origin, velocity)
    const spin = b.spin.clone()
    while (!b.step(step)) {
      assert.ok(b.age < 6)
      assert.ok(b.position.y >= 0.119)
    }
    assert.equal(
      impacts.filter((e) => e === 'net' || e === 'miss').length,
      1,
      'Each shot resolves exactly once',
    )
    assert.ok(Math.abs(b.rotation.length() - 1) < 1e-7)
    return { b, spin, impacts }
  }
  const fire = (x, z, end, timing = 0, step = 1 / 60) => {
    const dz = end * hoop - z,
      d = Math.hypot(x, dz)
    const pitch = x === 0 && Math.abs(z) === 8.53 ? Math.PI / 12 : Math.atan2(1.389, d)
    const aim = courtAim(x, z, -x, dz, pitch)
    assert.ok(aim.good && aim.inside)
    assert.equal(aim.end, end)
    const origin = new Vector3(x - (0.61 * x) / d, 1.65 + 0.61 * Math.sin(pitch) - 0.14, z + (0.61 * dz) / d)
    const { velocity } = launch(origin, aim, 0.7 + timing * aim.window)
    return { ...simulate(origin, velocity, step), aim }
  }
  for (const end of [-1, 1]) {
    const line = fire(0, end * 8.53, end)
    assert.equal(line.aim.points, 2)
    assert.equal(line.b.made, end)
    assert.ok(line.spin.x * end < 0, 'Release with backspin')
    assert.equal(line.impacts[0], 'net')
    for (const timing of [-1, -0.5, 0, 0.5, 1]) {
      for (const [x, z] of [
        [0, 8.53],
        [0, 10],
        [4.25, 6],
        [-4.25, 6],
        [6.89, 12.6],
        [-6.89, 12.6],
        [0, 0],
      ]) {
        const { b } = fire(x, z * end, end, timing)
        assert.equal(b.made, end, 'Green release at ' + [x, z, end, timing].join(', '))
      }
    }
    assert.equal(fire(6.89, 12.6 * end, end).aim.points, 3)
    assert.equal(fire(0, 0, end).aim.points, 3)
    assert.equal(fire(0, 8.53 * end, end, -4).b.missed, true)
    const rim = fire(0, 8.53 * end, end, -2)
    assert.ok(rim.impacts.includes('rim'))
    const off = courtAim(0, end * 8.53, 1, end, 0.25)
    assert.ok(!off.good)
    const p = new Vector3(0, 1.7, end * 9.14)
    assert.ok(simulate(p, launch(p, off, 0.7).velocity).b.missed)
  }
  const a = fire(3, -6, -1, 0, 1 / 12),
    b = fire(3, -6, -1, 0, 1 / 144)
  assert.equal(a.b.resolvedAt, b.b.resolvedAt, 'Scoring independent of rendering')
  const glass = simulate(new Vector3(0, 3.65, -11), new Vector3(0, 0, -10))
  assert.equal(glass.impacts[0], 'glass')
  const floor = simulate(new Vector3(0, 1.65, 0), new Vector3(0, -1, 0))
  assert.equal(floor.impacts[0], 'floor')
  assert.ok(floor.b.missed)
  assert.equal(courtAim(8.05, -6.3, 0, 1, 0.2).inside, false)
  console.log(
    'Both baskets, 70 green releases, off-axis and missed shots, backspin, rim, glass, bounce, scoring and return passed',
  )
} finally {
  await server.close()
}
