import { createServer } from 'vite'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
const original = globalThis.fetch
try {
  globalThis.fetch = async (path) => new Response(await readFile('public' + path))
  const { loadWorld } = await vite.ssrLoadModule('/src/world.ts')
  const { walkable, level } = await vite.ssrLoadModule('/src/site.ts')
  const { pickupSites, pickupRange } = await vite.ssrLoadModule('/src/scooterSites.ts')
  const { ScooterDrive, cruise } = await vite.ssrLoadModule('/src/scooterDrive.ts')
  await loadWorld()
  assert.equal(pickupSites.length, 20)
  for (const {
    name,
    view: [x, z],
    pair,
  } of pickupSites) {
    assert(walkable(x, z), name)
    assert(
      pair.some((p) => Math.hypot(p.x - x, p.z - z) < pickupRange),
      name + ' too far from pickup',
    )
    for (const p of pair) {
      for (let i = 1; i <= 8; i++)
        assert(walkable(x + ((p.x - x) * i) / 8, z + ((p.z - z) * i) / 8), name + ' obstructed')
      for (const t of [-0.56, 0.56])
        assert(walkable(p.x + t * Math.sin(p.heading), p.z - t * Math.cos(p.heading)), name + ' wheel')
    }
  }
  for (const rate of [12.5, 30, 60, 144]) {
    const dt = 1 / rate,
      drive = new ScooterDrive()
    let x = -17.76,
      z = 0.24
    for (let n = 0; n < rate * 2.5; n++) {
      drive.step(dt, 1, 0, false)
      ;({ x, z } = drive.travel(x, z, Math.PI / 2, dt, walkable, level))
    }
    assert(x > 9, 'Sample Gates route')
    assert.equal(drive.speed, cruise)
    assert(cruise >= 6.48 * 2)
    // A thin wall and an abrupt ledge must both block maximum speed.
    for (const ledge of [true, false]) {
      drive.speed = cruise
      let pos = { x: 0, z: 0 }
      for (let n = 0; n < rate; n++) {
        pos = drive.travel(
          pos.x,
          pos.z,
          Math.PI / 2,
          dt,
          (x) => ledge || x < 1.09 || x > 1.22,
          (x) => (ledge && x > 1.09 ? 1 : 0),
        )
      }
      assert(pos.x <= 0.56 && pos.x > 0.42)
      assert.equal(drive.speed, 0)
    }
    drive.speed = cruise
    for (let n = 0; n < rate * 0.55; n++) drive.step(dt, 1, 0, true)
    assert.equal(drive.speed, 0)
  }
  console.log(
    'Scooters · 20 reachable pickup pairs, Sample Gates, braking, curb and wall checks at 12.5–144 fps',
  )
} finally {
  globalThis.fetch = original
  await vite.close()
}
