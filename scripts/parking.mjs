// Regenerate with node scripts/parking.mjs after changing the campus surface
// survey or the four source vehicles. No external data or live APIs needed.
import fs from 'node:fs/promises'
import { createServer } from 'vite'
import { MeshoptSimplifier as simplify } from 'three/addons/libs/meshopt_simplifier.module.js'
import assert from 'node:assert/strict'

const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
const original = globalThis.fetch
try {
  globalThis.fetch = async (path) => new Response(await fs.readFile('public' + path))
  const { loadWorld, unit, cell, districts } = await vite.ssrLoadModule('/src/world.ts')
  const { carModels, readParking } = await vite.ssrLoadModule('/src/parkingData.ts')
  const { walkable, randomSource, level } = await vite.ssrLoadModule('/src/site.ts')
  const { paved } = await vite.ssrLoadModule('/src/surfaces.ts')
  const { surfaces } = await loadWorld(false)
  const random = randomSource(1976)
  const centres = [],
    records = [1, 0]
  const lines = new Map()
  // Pair neighbouring stripes across tile boundaries. Long stripes divide
  // back-to-back rows, so split them first. Ignore crosswalks and hatching.
  for (const [key, tile] of surfaces) {
    const j = Math.round(key / 128),
      i = key - j * 128
    for (const [p] of tile[6]) {
      if (p.length !== 4) continue
      const dx = (p[2] - p[0]) / 100,
        dz = (p[3] - p[1]) / 100
      const len = Math.hypot(dx, dz)
      const rows = len >= 9.8 ? 2 : 1
      if (len / rows < 4.88 || len / rows > 6.15) continue
      for (let row = 0; row < rows; row++) {
        const x = i * unit + p[0] / 100 + (dx * (row + 0.5)) / rows
        const z = j * unit + p[1] / 100 + (dz * (row + 0.5)) / rows
        const bucket = Math.floor(x / 4) + 2048 * Math.floor(z / 4)
        if (!lines.has(bucket)) lines.set(bucket, [])
        lines.get(bucket).push({ x, z, u: dx / len, v: dz / len })
      }
    }
  }
  const layers = new Map(
    [...surfaces].map(([id, t]) => [
      id,
      [
        [t[1], [], [], [], [], []],
        [t[0], [], t[2], t[3], t[4], t[5]],
      ],
    ]),
  )
  function isLot(x, z) {
    const key = cell(x, z),
      parts = layers.get(key)
    if (!parts || !walkable(x, z)) return false
    const a = x - unit * Math.floor(x / unit),
      b = z - unit * Math.floor(z / unit)
    const walks = districts.get(key)?.walks
    return paved(parts[0], a, b) && !paved(parts[1], a, b) && !(walks && paved(walks, a, b))
  }
  function attempt(p, q) {
    const a = q.x - p.x,
      b = q.z - p.z
    if (a < 0 || (a === 0 && b <= 0)) return
    const width = Math.abs(p.u * b - p.v * a)
    if (
      width < 2.47 ||
      width > 3.12 ||
      Math.abs(p.u * a + p.v * b) > 0.75 ||
      Math.abs(p.u * q.u + p.v * q.v) < 0.999
    )
      return
    const x = Math.round((p.x + q.x) * 5) / 10,
      z = Math.round((p.z + q.z) * 5) / 10
    // The close-up sets have their own authored parking, ramps and crowds.
    if (
      (x > -210 && x < 15 && Math.abs(z) < 59) ||
      (x > 40 && x < 140 && z > -1387 && z < -1332) ||
      Math.hypot((x - 76) / 109, (z + 1593) / 145) < 1 ||
      (Math.abs(x - 367) < 60 && Math.abs(z + 1593) < 67) ||
      (Math.abs(x - 1040) < 118 && Math.abs(z + 1580) < 87)
    )
      return
    if (random() > (z < -1350 ? 0.74 : 0.59)) return
    const sign = random() < 0.25 ? -1 : 1
    const yaw = Math.atan2(p.u * sign, p.v * sign) + (random() - 0.5) * 0.042
    const fx = Math.sin(yaw),
      fz = Math.cos(yaw)
    const H = level(x, z),
      gx = (level(x + 1, z) - level(x - 1, z)) * 0.5,
      gz = (level(x, z + 1) - level(x, z - 1)) * 0.5
    if (Math.hypot(gx, gz) > 0.115) return
    for (const u of [-2.38, 0, 2.38])
      for (const v of [-1, 0, 1]) {
        const dx = u * fx + v * fz,
          dz = u * fz - v * fx
        if (!isLot(x + dx, z + dz) || Math.abs(level(x + dx, z + dz) - H - gx * dx - gz * dz) > 0.12) return
      }
    if (districts.get(cell(x, z))?.trees.some(([u, v]) => Math.hypot(u - x, v - z) < 3)) return
    // Separating axes protect against duplicate tile edges and intersecting rows.
    for (const c of centres) {
      const dx = x - c.x,
        dz = z - c.z
      if (Math.abs(dx) > 6 || Math.abs(dz) > 6) continue
      const cos = Math.abs(fx * c.fx + fz * c.fz),
        sin = Math.abs(fx * c.fz - fz * c.fx)
      const w = 1.14 * (1 + cos) + 2.43 * sin,
        d = 2.43 * (1 + cos) + 1.14 * sin
      if (
        Math.abs(dx * fx + dz * fz) < d &&
        Math.abs(dx * fz - dz * fx) < w &&
        Math.abs(dx * c.fx + dz * c.fz) < d &&
        Math.abs(dx * c.fz - dz * c.fx) < w
      )
        return
    }
    centres.push({ x, z, fx, fz })
    const model = [0, 1, 0, 2, 1, 0, 3, 2, 1, 3][Math.floor(random() * 10)]
    records.push(
      Math.round(x * 10),
      Math.round(z * 10),
      Math.round(Math.atan2(fx, fz) * 10000),
      Math.floor(random() * 8192) * 4 + model,
    )
  }
  for (const [key, group] of lines)
    for (const p of group)
      for (const i of [-1, 0, 1])
        for (const j of [-2048, 0, 2048]) for (const q of lines.get(key + i + j) || []) attempt(p, q)
  records[1] = centres.length
  console.log('Occupied stalls', centres.length)
  // The simplified material now projects the original body color from five
  // views. Spend the unchanged triangle budget preserving body normals.
  // Fit each tier independently against five views of the full mesh.
  const normalWeights = {
    'silver-sedan-car': [0.105, 0.25],
    'white-suv': [0.042, 0.14],
    'blue-crossover-suv': [0.16, 0.085],
    'red-sedan-car': [0.14, 0.095],
  }
  await simplify.ready
  for (const model of carModels) {
    const file = await fs.readFile('public/life/' + model + '.glb')
    const end = 20 + file.readUInt32LE(12)
    const glb = JSON.parse(file.subarray(20, end))
    const mesh = glb.meshes[0].primitives[0]
    function attribute(id, Type, size) {
      const attr = glb.accessors[id],
        view = glb.bufferViews[attr.bufferView]
      const start = file.byteOffset + end + 8 + view.byteOffset + (attr.byteOffset || 0)
      const stride = (view.byteStride || size * 4) / 4
      const data = new Type(attr.count * size)
      for (let n = 0; n < attr.count; n++)
        data.set(new Type(file.buffer, start + n * stride * 4, size), n * size)
      return data
    }
    const pos = attribute(mesh.attributes.POSITION, Float32Array, 3)
    const normals = attribute(mesh.attributes.NORMAL, Float32Array, 3)
    const ids = attribute(mesh.indices, Uint32Array, 1)
    for (const [tier, target] of [1950, 480].entries()) {
      const weight = normalWeights[model][tier]
      const [index] = simplify.simplifyWithAttributes(
        ids,
        pos,
        3,
        normals,
        3,
        [weight, weight, weight],
        null,
        target * 3,
        0.12,
        ['Permissive', 'Prune'],
      )
      console.log(model, index.length / 3)
      assert(index.length < 10000 && Math.max(...index) < 32768)
      records.push(index.length, ...index)
    }
  }
  const out = new Int16Array(records)
  const parking = readParking(out.buffer)
  assert(parking.stalls.length > 1000)
  await fs.writeFile('public/parking.bin', out)
} finally {
  globalThis.fetch = original
  await vite.close()
}
