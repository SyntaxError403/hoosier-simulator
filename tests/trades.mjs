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
  const { tradePins, door, millFloor, tradeShell, millRooms, westDoor, southAccess, wingRooms, wingStep } =
    await server.ssrLoadModule('/src/tradesSite.ts')
  const { galleryTables, galleryStep } = await server.ssrLoadModule('/src/tradesSite.ts')
  for (const { x, z, angle } of galleryTables) {
    for (const u of [-0.646, 0, 0.646]) {
      const tx = x + Math.cos(angle) * u,
        tz = z - Math.sin(angle) * u
      assert.equal(galleryStep(true, tx, tz, tx, tz), 'blocked')
    }
  }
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
  route(-902.76, -641.3, -902.76, -651)
  route(-901.26, -641.3, -901.26, -651)
  route(-901.26, -651, -901.26, -641.3)
  route(-911.5, -638.27, -906.25, -638.27)
  route(-906.25, -638.27, -906.25, -637.51)
  route(-906.25, -637.51, door, -637.51)
  route(door, -629, door, -648)
  route(door, -648, door, -629)
  assert.equal(height(door, -646), millFloor)
  assert(!walkable(door + 2, -638.5), 'Solid Mill front wall')
  route(door, -640, -890, -640)
  route(-890, -640, -890, -649.85)
  assert(!walkable(-891.06, -648.05), 'Folding chair')
  assert(!walkable(-890, -651), 'Stage')
  route(-901.26, -651, -901.26, -662)
  route(-901.26, -662, -902.98, -662)
  route(-902.98, -662, -902.98, -682)
  route(-925, westDoor, -902.98, westDoor)
  route(-912.85, westDoor, -912.85, -679)
  assert(!walkable(-913.61, -670.18), 'Reception desk opposite classroom')
  // Reception leads behind the booths and back to the kitchen.
  route(-911.49, westDoor, -911.49, -661.35)
  route(-911.49, -661.35, -902.98, -661.35)
  for (const z of [-667.96, -665.8, -663.64]) {
    route(-911.49, z, -911.02, z)
    assert(!walkable(-910.48, z), 'Closed restroom')
    assert(!walkable(-905.79, z), 'Booth backing')
  }
  route(-901.26, -658.47, -890.45, -658.47)
  route(-890.45, -658.47, -890.45, -653.43)
  route(-890.45, -653.43, -881.1, -653.43)
  route(-881.1, -653.43, -881.1, -658.36)
  for (const room of millRooms) {
    route(...room.point(0, -0.48), ...room.point(0, 0.47))
    assert(!walkable(...room.point(1, 0)), room.label + ' wall')
  }
  assert(!walkable(-899.45, -667.7), 'Desk')
  assert(!walkable(-896, -656.54), 'Kitchen island')
  assert(!walkable(-887, -652.74), 'No jump from loft through stage wall')
  assert(southAccess(-897, -651) && !southAccess(-896, -647.65))
  assert.equal(wingStep(false, -900.39, -651, -900.29, -651), 'wing')
  assert.equal(wingStep(true, -900.29, -651, -900.39, -651), 'landing')
  assert.equal(wingStep(true, -899.64, -645, -899.74, -645), 'blocked')
  for (const room of wingRooms) {
    for (let z = -651; z < room.z; z += 0.05) assert(southAccess(-885.37, z), 'Office corridor')
    for (let d = -0.81; d < 1; d += 0.05) assert(southAccess(...room.point(0, d)), room.label)
    assert(!southAccess(...room.point(1, 0)), room.label + ' glazing')
  }
  const { millStalls, millWalks } = await server.ssrLoadModule('/src/millSite.ts')
  const cars = []
  millStalls((x, z) => {
    assert(!walkable(x, z), 'parked car must block walking')
    assert(!cars.some(([u, v]) => Math.hypot(x - u, z - v) < 2.6), 'overlapping parked cars')
    cars.push([x, z])
  })
  assert(cars.length > 40)
  for (const path of millWalks) for (let i = 1; i < path.length; i++) route(...path[i - 1], ...path[i])
  console.log(cars.length, 'parked vehicles and', millWalks.length, 'walking paths')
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
