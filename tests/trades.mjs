import { createServer } from 'vite'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
const original = globalThis.fetch
try {
  globalThis.fetch = async (path) => new Response(await fs.readFile('public' + path))
  const { loadWorld, walkLift, districtName, districts } = await server.ssrLoadModule('/src/world.ts')
  const { tradePins, door, millFloor, tradeShell } = await server.ssrLoadModule('/src/tradesSite.ts')
  const { walkable, level } = await server.ssrLoadModule('/src/site.ts')
  const data = await loadWorld()
  const anchors = data.buildings.filter((b) => tradeShell(b.p[0]))
  const generic = [...districts.values()].flatMap((d) => d.blocks)
  assert.equal(anchors.length, 5)
  for (const b of anchors) assert(!generic.includes(b))
  for (const {
    name,
    view: [x, z],
  } of tradePins) {
    assert.equal(districtName(x, z), name)
    assert(walkable(x, z), name + ' map landing')
  }
  const height = (x, z) => level(x, z) + walkLift(x, z)
  const route = (x, z, a, b) => {
    const n = Math.ceil(Math.hypot(a - x, b - z) / 0.08)
    let h = height(x, z)
    for (let j = 0; j <= n; j++) {
      const u = x + ((a - x) * j) / n,
        v = z + ((b - z) * j) / n,
        y = height(u, v)
      assert(walkable(u, v), 'Blocked near ' + [u, v])
      assert(Math.abs(y - h) < 0.29, 'Unexpected step near ' + [u, v, h, y])
      h = y
    }
  }
  const path = [
    [-83.2, -8.63],
    [-83.2, 0],
    [-708, -2],
    [-822, -2],
    [-824, -221],
    [-821.38, -565.67],
    [-873.62, -565.96],
    [-925, -518.49],
    [-929, -629],
    [door, -629],
  ]
  for (let i = 1; i < path.length; i++) route(...path[i - 1], ...path[i])
  route(-901.26, -641.3, -901.26, -651)
  route(-901.26, -651, -901.26, -641.3)
  route(door, -629, door, -648)
  route(door, -648, door, -629)
  assert.equal(height(door, -646), millFloor)
  assert(!walkable(door + 2, -638.5), 'Solid Mill front wall')
  assert(!walkable(-890, -645), 'Desk')
  assert(!walkable(-951, -590), 'Forge wing')
  route(door, -629, -929, -629)
  route(-929, -629, -929, -602.45)
  route(-929, -602.45, -952, -602.45)
  route(-929, -602.45, -929, -733.5)
  route(-929, -733.5, -903.7, -733.5)
  console.log('Trades District pins, GIS shells, south entry, steps and three-stop walking route passed.')
} finally {
  globalThis.fetch = original
  await server.close()
}
