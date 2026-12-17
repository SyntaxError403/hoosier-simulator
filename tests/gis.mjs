import { createServer } from 'vite'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
const original = globalThis.fetch
try {
  globalThis.fetch = async (path) => new Response(await fs.readFile('public' + path))
  const { loadWorld, cell, unit, districts, districtName } = await vite.ssrLoadModule('/src/world.ts')
  const { walkable } = await vite.ssrLoadModule('/src/site.ts')
  const { paved } = await vite.ssrLoadModule('/src/surfaces.ts')
  const { gardenTrees, gatePiers, gateX, gateZ, carillonView, towerPiers } =
    await vite.ssrLoadModule('/src/arboretumSite.ts')
  const { bronzes } = await vite.ssrLoadModule('/src/fijiSite.ts')
  const { buildings, surfaces, roads } = await loadWorld()
  // The FIJI plinths are solid, but the lawn gaps, steps and sidewalk stay open.
  for (const { x, z } of bronzes) assert(!walkable(x, z))
  for (const x of [216, 222.8, 225.8])
    for (let z = -339; z < -333; z += 0.1) assert(walkable(x, z))
  for (let x = 215; x < 230; x += 0.1) assert(walkable(x, -334))
  const sources = Object.fromEntries(
    ['iu', 'city', 'osm'].map((s) => [s, buildings.filter((b) => b.source === s).length]),
  )
  const levels = buildings.filter((b) => b.floors).length,
    lidar = buildings.filter((b) => b.lidar).length
  assert(sources.iu > 1000 && sources.city > 3300 && levels > 400 && lidar > 2500)
  assert(buildings.every((b) => !b.lidar || (b.h >= 2.5 && b.h < 77)))
  const rows = [...districts.values()].flatMap((d) => d.blocks)
  for (const [code, name] of [
    ['BL451', 'Hodge Hall'],
    ['BL452', 'SPEA'],
  ]) {
    const b = buildings.find((b) => b.code === code)
    assert(b?.name.includes(name))
    assert(!rows.includes(b))
  }
  assert(!walkable(678, -603) && !walkable(775, -598))
  for (const [x, z] of [
    [644.5, -557.4],
    [773.75, -559.85],
    [653.8, -606],
    [692.6, -561.8],
  ])
    assert(walkable(x, z))
  assert(districtName(644.5, -557.4).includes('Kelley'))
  assert(districtName(773.75, -559.85).includes('SPEA'))
  const hard = (x, z) =>
    paved(surfaces.get(cell(x, z)), x - unit * Math.floor(x / unit), z - unit * Math.floor(z / unit))
  assert(!rows.some((b) => ['BL161C', 'BL200C'].includes(b.code)), 'generic arboretum building')
  for (const x of [649.5, 653]) {
    for (let z = -575; z < -535; z += 0.1) assert.ok(walkable(x, z), 'blocked arboretum entrance at ' + [x, z])
  }
  for (const [a, b] of gatePiers) assert(!walkable(gateX + a, gateZ + b))
  assert(!walkable(gateX, -545.18))
  for (const [x, z] of towerPiers) assert(!walkable(x, z))
  assert(walkable(...carillonView) && hard(...carillonView))
  for (const [x, z] of gardenTrees) {
    for (const [a, b] of [
      [0, 0],
      [0.52, 0],
      [-0.52, 0],
      [0, 0.52],
      [0, -0.52],
    ]) {
      assert(!hard(x + a, z + b), 'tree overlaps paving at ' + [x, z])
    }
  }
  const walks = [...districts.values()].filter((d) => d.walks)
  assert(walks.length > 800)
  for (const d of walks)
    for (const layer of d.walks)
      for (const shape of layer)
        for (const ring of shape) assert(ring.length >= 6 && ring.every((n) => n >= 0 && n <= 11200))
  for (let z = -590; z >= -704; z -= 0.3) {
    assert(walkable(654, z), 'Fee Lane blocked at ' + z)
    assert(hard(654, z), 'Fee Lane pavement missing at ' + z)
  }
  for (let x = 641; x < 801; x += 0.3) {
    assert(walkable(x, -571.4), '10th Street blocked at ' + x)
    assert(hard(x, -571.4), '10th Street gap at ' + x)
  }
  for (const s of surfaces.values())
    for (const layer of s)
      for (const rings of layer)
        for (const ring of rings) {
          assert(ring.length >= 4 && ring.length % 2 === 0)
          assert(ring.every((p) => p >= -24 && p <= 11224))
        }
  // The island at the crosswalk on 10th remains planted between traffic lanes.
  assert(!hard(748, -567.8))
  assert(hard(749, -562.38))
  const report = {
    sources,
    levels,
    lidar,
    courtyards: buildings.reduce((n, b) => n + (b.holes?.length ?? 0), 0),
    surfaceTiles: surfaces.size,
    sidewalkTiles: walks.length,
    osmCenterlines: roads.length,
  }
  console.log(report)
  await fs.writeFile('reports/gis.json', JSON.stringify(report, null, 2))
} finally {
  globalThis.fetch = original
  await vite.close()
}
