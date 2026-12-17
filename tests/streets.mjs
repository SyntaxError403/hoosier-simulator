// Full-map survey and repeatable street inspection. No API or network needed.
import * as T from 'three/webgpu'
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
  globalThis.matchMedia = () => ({ matches: false })
  globalThis.innerWidth = 1280
  const { loadWorld, districts } = await vite.ssrLoadModule('/src/world.ts')
  const { walkable, level } = await vite.ssrLoadModule('/src/site.ts')
  const { RoadTraffic } = await vite.ssrLoadModule('/src/roadTraffic.ts')
  const { footway } = await vite.ssrLoadModule('/src/paths.ts')
  const { specialWall } = await vite.ssrLoadModule('/src/streetData.ts')
  const { shopWall } = await vite.ssrLoadModule('/src/shopSites.ts')
  const data = await loadWorld()
  const { links, buildings, roads } = data
  const survey = JSON.parse(await fs.readFile('public/streets.json'))
  assert.equal(buildings.length, survey.fronts.length)
  assert(links?.length > 1000)
  const rows = new Map()
  function row(road) {
    const name = road?.name || '(unnamed)'
    if (!rows.has(name)) rows.set(name, { name, motorWays: 0, oneWay: 0, signals: 0, frontages: [] })
    return rows.get(name)
  }
  const valid = new Set()
  for (const [key, dir, control] of links) {
    const r = roads[key]
    assert(!footway(r.type) && [-1, 0, 1].includes(dir) && !valid.has(key))
    valid.add(key)
    const street = row(r)
    street.motorWays++
    if (dir) street.oneWay++
    for (const [i, type] of control) {
      assert(r.p[i] && (type === 1 || type === 2))
      if (type === 2) street.signals++
    }
  }
  const blocks = new Set([...districts.values()].flatMap((d) => d.blocks))
  const totals = {
    footprints: buildings.length,
    classified: 0,
    entrances: 0,
    motorWays: links.length,
    service: links.filter(([key]) => roads[key].type === 'service').length,
  }
  const kinds = ['utility', 'house', 'shop', 'institution', 'apartments', 'workshop']
  for (const [id, b] of buildings.entries()) {
    const [edge, percent, kind, road, mapped, clear, name] = b.front
    if (edge === -1) {
      assert(road === -1 && b.name === "Johnson's Creamery Smokestack")
      continue
    }
    assert(valid.has(road) && percent >= 0 && percent <= 100 && kinds[kind])
    const ring = b.p
      .filter(([x, z], i, p) => !i || p[i - 1][0] !== x || p[i - 1][1] !== z)
      .map((p) => new T.Vector2(...p))
    if (ring[0].equals(ring.at(-1))) ring.pop()
    if (T.ShapeUtils.area(ring) > 0) ring.reverse()
    const a = ring[edge],
      c = ring[(edge + 1) % ring.length]
    assert(a && c, 'frontage edge out of range on building ' + id)
    const tangent = c.clone().sub(a).normalize()
    const mx = (a.x + c.x) / 2,
      mz = (a.y + c.y) / 2
    const site = a.clone().lerp(c, Math.max(0.15, Math.min(0.85, percent / 100)))
    let view
    for (const distance of [15, 11, 8, 5]) {
      const x = site.x - tangent.y * distance,
        z = site.y + tangent.x * distance
      if (!walkable(x, z)) continue
      view = [
        x,
        z,
        (Math.atan2(tangent.y, tangent.x) * 180) / Math.PI,
        Math.min(18, Math.max(5, (b.h || 8) * 0.8)),
      ].map((n) => +n.toFixed(2))
      break
    }
    const reserved = !blocks.has(b) || shopWall(mx, mz) || specialWall(b.name, mx, mz)
    row(roads[road]).frontages.push({
      id,
      name,
      kind: kinds[kind],
      mapped: !!mapped,
      clear: !!clear,
      reserved,
      view,
    })
    totals.classified++
    totals.entrances += mapped
  }
  const sorted = [...rows.values()].sort((a, b) => a.name.localeCompare(b.name))
  for (const s of sorted)
    s.frontages.sort(
      (a, b) => (a.view?.[0] || 0) - (b.view?.[0] || 0) || (a.view?.[1] || 0) - (b.view?.[1] || 0),
    )
  await fs.mkdir('reports/streets', { recursive: true })
  await fs.writeFile('reports/streets/coverage.json', JSON.stringify(sorted, null, 2))
  console.log({
    ...totals,
    namedStreets: sorted.filter((s) => s.name[0] !== '(' && s.frontages.length).length,
  })
  const shared = []
  const traffic = new RoadTraffic(data, shared)
  const active = []
  for (const [x, z, tier] of [
    [-28, 0, 0],
    [706, -560, 1],
    [-608, -114, 2],
    [0, -1490, 1],
    [-764, -5, 0],
    [941, 252, 2],
    [199, -210, 2],
    [-130, -560, 0],
  ]) {
    const eye = new T.Vector3(x, level(x, z) + 1.65, z)
    let moved = 0
    for (let i = 0; i < 360; i++) {
      traffic.update(0.05, eye, tier, false)
      assert(shared.length <= [32, 24, 14][tier])
      for (const c of shared) {
        assert(walkable(c.p.x, c.p.z), 'car off route at ' + c.p.toArray())
        assert(c.speed <= 14.1 && c.speed >= 0 && Number.isFinite(c.p.y))
        if (c.speed > 1) moved++
      }
    }
    active.push(shared.length)
    assert(moved > 0, 'no moving cars at ' + x + ',' + z)
    traffic.update(0.01, eye, tier, true)
    assert.equal(shared.length, 0)
  }
  console.log('Traffic after 18 seconds per stop:', active)
} finally {
  globalThis.fetch = original
  await vite.close()
}
