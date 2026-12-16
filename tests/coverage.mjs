import { createServer } from 'vite'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
const original = globalThis.fetch
try {
  globalThis.fetch = async (route) => new Response(await fs.readFile('public' + route))
  const { loadWorld, landing } = await server.ssrLoadModule('/src/world.ts')
  const { walkable, level, field } = await server.ssrLoadModule('/src/site.ts')
  const { pubX, pubZ, stairHeight, topX, bottomX, stepCount, stepRun, deckHeight } =
    await server.ssrLoadModule('/src/pubSite.ts')
  const data = await loadWorld()
  // Ground-level collision and map placement must never allow a route
  // underneath the pub stairs, even in the strips outside the handrails.
  for (const z of [-11.01, -10.17, -9.33]) {
    for (let x = topX; x <= bottomX; x += 0.05) {
      assert.equal(walkable(pubX - x, pubZ - z), false, 'under the steps at ' + [x, z])
    }
    assert.ok(walkable(pubX - 12, pubZ - z))
  }
  for (let i = 0; i < stepCount; i++) {
    const edge = bottomX - i * stepRun + 0.0175
    const y = stairHeight(pubX - edge, pubZ + 10.17)
    const expected = Math.min(deckHeight, ((i + 1) * deckHeight) / stepCount + 0.023)
    assert.ok(Math.abs(y - expected) < 1e-6, 'walking height at tread ' + (i + 1))
  }
  const random = (
    (s) => () =>
      ((s = Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
  )(517)
  const [l, t, r, b] = data.bounds
  let displaced = 0,
    worst = 0
  for (let i = 0; i < 512; i++) {
    const x = l + random() * (r - l),
      z = t + random() * (b - t)
    const [u, v] = landing(x, z, data.bounds)
    assert.ok(walkable(u, v) && Number.isFinite(level(u, v)))
    if (u !== x || v !== z) displaced++
    worst = Math.max(worst, Math.hypot(x - u, z - v))
  }
  assert.ok(worst < 150)
  for (const p of [
    [-76, -12],
    [-81.53, -5.86],
    [-22.35, 7.94],
    [0, 3.62],
    [10, 3.8],
    [0, -16],
    [field[0], field[1] + 139.46],
    [l - 0.5, 0],
    [0, t - 0.5],
  ])
    assert.equal(walkable(...p), false, JSON.stringify(p))
  const routes = [
    [
      [-201, -7.88],
      [-45, -7.88],
      [-39, -6.15],
      [-20, -6.15],
      [-15, 0],
      [28.8, 0],
    ],
    [
      [field[0], field[1] - 54.864],
      [field[0], field[1] + 54.864],
    ],
    [
      [field[0] - 24.384, field[1]],
      [field[0] + 24.384, field[1]],
    ],
    [
      [-76.44, -6.09],
      [-76.44, -9.5],
    ],
  ]
  for(const road of data.roads){
    if(road.type==='footway'&&road.p.some(([x,z])=>x>62&&x<66&&z> -6&&z< -4))routes.push(road.p)
  }
  routes.push([[25.3,.1],[32.6,5.1],[60.6,19.9]],[[92.31,-154],[92.31,-169]],[[206.8,-196.7],[206.8,-159.6]])
  for (const route of routes) {
    for (let j = 1; j < route.length; j++) {
      const [x, z] = route[j - 1],
        [a, c] = route[j]
      const steps = Math.ceil(Math.hypot(x - a, z - c) / 0.08)
      for (let k = 0; k <= steps; k++) {
        const u = x + ((a - x) * k) / steps,
          v = z + ((c - z) * k) / steps
        assert.ok(walkable(u, v), 'obstacle at ' + u + ',' + v)
        assert.ok(Number.isFinite(level(u, v)))
      }
    }
  }
  const report = {
    bounds: data.bounds,
    areaKm2: ((r - l) * (b - t)) / 1e6,
    landings: 512,
    displaced,
    worstShiftM: worst,
    routes,
  }
  console.log(report)
  await fs.writeFile('reports/coverage.json', JSON.stringify(report, null, 2))
} finally {
  globalThis.fetch = original
  await server.close()
}
