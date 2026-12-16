import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'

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
const p = await b.newPage({ viewport: { width: 1460, height: 872 } })
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
  if (['error', 'warning'].includes(m.type())) console.log(m.text().slice(0, 280))
})

// Named destinations exercise the actual presets in main.ts and the map.
// Probes without a preset inspect sight lines along the public paths.
// Each target is [east, south, sample radius, minimum vertical extent].
const views = {
  kelley: {
    id: 33,
    label: 'Hodge Hall · Kelley',
    search: 'Kelley',
    pose: [644.5, -557.4, 38, 13],
    target: [672, -594, 15, 14],
  },
  arboretum: {
    id: 38,
    label: 'Hodge Hall · Kelley',
    search: 'Godfrey Plaza',
    pose: [651.2, -573.8, 180, 0.7],
    target: [651.25, -541.36, 4.3, 3.55],
  },
  gateway: { pose: [651.18, -553, 180, 0.8] },
  carillon: {
    id: 39,
    label: 'Metz Bicentennial Carillon',
    search: 'Metz',
    pose: [632, -487, 225, 21],
    target: [604.58, -459.71, 5, 38.6],
  },
  sidewalk: { pose: [769, -576.25, 270, -22] },
  spea: {
    id: 34,
    label: 'O’Neill School · SPEA',
    search: 'SPEA',
    pose: [773.75, -559.85, 0, 12.4],
    target: [774, -591, 14, 11],
  },
  bridge: { id: 35, pose: [653.8, -606, 8, 9] },
  tenth: { id: 36, pose: [692.6, -561.8, 13, 14] },
  woods: { id: 14, label: 'Dunn’s Woods', pose: [35.2, -1.13, 82, 2] },
  fork: { pose: [60, -4.6, 79, 0] },
  east: { pose: [92.7, -10.4, 292, 1] },
  southPath: { pose: [39, 8.51, 117, 1] },
  northPath: { pose: [25.78, -11, 44, 3] },
  well: { id: 18, label: 'Rose Well House', pose: [184.5, 11.8, 84, 8], target: [193.5, 10.8, 4.5, 3] },
  observatory: {
    id: 19,
    label: 'Kirkwood Observatory',
    pose: [65.7, 100.8, 313, 11],
    target: [49, 86, 9, 8],
  },
  meadow: { id: 20, label: 'Dunn Meadow', pose: [83.6, -153.3, 43, -2], target: [92.31, -161.272, 6, 1.1] },
  squareCourt: {
    id: 17,
    label: 'Courthouse Square',
    pose: [-684, -19.8, 33, 15],
    target: [-659.535, -57.72, 16, 18],
  },
  sundial: {
    id: 24,
    label: 'Sundial Circle',
    pose: [144.4, -29.3, 297, 10],
    target: [134.81, -34.12, 2, 0.55],
  },
  IMU: {
    id: 21,
    label: 'Indiana Memorial Union',
    pose: [206.84, -196.7, 180, 20.5],
    target: [206.8, -148, 18, 17],
  },
  Wells: {
    id: 22,
    label: 'Herman B Wells Library',
    search: 'Wells Library',
    pose: [840, -424.5, 8, 18],
    target: [879.6, -505.5, 19, 27],
  },
  showalter: {
    id: 23,
    label: 'Showalter Fountain',
    pose: [642, -216.34, 90, 6],
    target: [658.95, -216.34, 5.3, 1.2],
  },
}

function inspect(target) {
  const scene = window.walkStudy.scene
  if (!target) {
    const canopy = scene.getObjectByName('Dunn’s Woods • east canopy')
    return { trees: canopy?.visible ? canopy.children.reduce((n, c) => n + (c.count || 0), 0) : 0 }
  }
  // Partitioned batches share their original vertex buffers. Count each
  // buffer once, omitting generic streamed buildings, terrain and actors.
  const [x, z, r] = target,
    seen = new Set()
  let samples = 0,
    lo = Infinity,
    hi = -Infinity
  for (const root of scene.children) {
    if (!root.visible || !root.isGroup || root.userData.district) continue
    for (const mesh of root.children) {
      const attr = mesh.geometry?.attributes
      if (!mesh.visible || !attr?.indirect || seen.has(attr.position)) continue
      seen.add(attr.position)
      const m = mesh.matrixWorld.elements,
        pos = attr.position
      for (let i = 0; i < pos.count; i++) {
        const u = pos.getX(i),
          v = pos.getY(i),
          w = pos.getZ(i)
        const dx = m[0] * u + m[4] * v + m[8] * w + m[12] - x
        if (Math.abs(dx) > r) continue
        const dz = m[2] * u + m[6] * v + m[10] * w + m[14] - z
        if (dx * dx + dz * dz > r * r) continue
        const height = m[1] * u + m[5] * v + m[9] * w + m[13]
        lo = Math.min(lo, height)
        hi = Math.max(hi, height)
        samples++
      }
    }
  }
  return { samples, extent: hi - lo }
}
function checkPose(name, d, [x, z, h, t]) {
  assert.ok(!d.inHall && !d.upstairs && d.triangles > 0, name + ' must render outdoors')
  assert.ok(Math.hypot(d.position[0] - x, d.position[2] - z) < 0.02, name + ' landing shifted')
  assert.ok(
    Math.abs((d.heading * 180) / Math.PI - h) < 0.01 && Math.abs((d.pitch * 180) / Math.PI - t) < 0.01,
    name + ' wrong facing',
  )
}
async function settle() {
  await p.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
  )
  await p.waitForFunction(() => !window.walkStudy.diagnostics().stream.pending)
}
async function snap(name, view) {
  const { id, pose, target, label, search } = view
  await p.evaluate(({ id, pose }) => (id ? window.walkStudy.shot(id) : window.walkStudy.jump(...pose)), {
    id,
    pose,
  })
  await settle()
  const stats = await p.evaluate(() => window.walkStudy.diagnostics())
  checkPose(name, stats, pose)
  await p.screenshot({ path: dir + '/' + name + '.jpg', quality: 94 })
  if (label) {
    assert.equal(await p.locator('#place').textContent(), label)
    const shape = await p.evaluate(inspect, target)
    if (target) {
      assert.ok(
        shape.samples > 180 && shape.extent >= target[3],
        name + ' geometry missing or misaligned ' + JSON.stringify(shape),
      )
    } else assert.ok(shape.trees > 500, 'Missing Dunn’s Woods tree and branch instances')
    stats.landmark = shape
    // Move the camera off the landmark before searching, so a broken map
    // handler cannot pass simply because the player is already at the pin.
    await p.evaluate(() => window.walkStudy.shot(2))
    await p.keyboard.press('m')
    const input = p.locator('#atlas input')
    await input.fill(search || label)
    await input.press('Enter')
    await p.locator('#atlas').waitFor({ state: 'detached' })
    await settle()
    checkPose(name + ' map', await p.evaluate(() => window.walkStudy.diagnostics()), pose)
  }
  if (name === 'arboretum') {
    const exits = await p.evaluate(() => {
      const w = window.walkStudy
      return [649.5, 653, 651.255].map((x) => {
        if (!w.inspection(x, -558, 180, 0)) throw Error('unreachable sidewalk')
        w.walk(1, 0, 22 / 6.48)
        w.pose()
        return w.diagnostics().position[2]
      })
    })
    assert.ok(exits[0] > -536.1 && exits[1] > -536.1 && exits[2] < -545.6, 'gateway ' + exits)
  }
  if (name === 'sidewalk') {
    const mesh = await p.evaluate(() => {
      const items = []
      window.walkStudy.scene.traverseVisible((n) => {
        if (n.name === 'Concrete walks and curbs')
          items.push([n.geometry.index.count, !!n.material.normalMap, !!n.material.roughnessMap])
      })
      return items
    })
    assert.ok(mesh.length && mesh.every(([n, normal, rough]) => n > 0 && normal && rough))
  }
  console.log(
    name,
    stats.position.map((x) => x.toFixed(2)),
    stats.triangles,
    stats.landmark || 'path',
  )
  return stats
}
try {
  const url = process.env.BASE_URL || 'http://127.0.0.1:4190/'
  await p.goto(url + '?study&view=14&gpu=' + gpu)
  await p.waitForFunction(() => !!window.walkStudy)
  const stats = {}
  for (const [name, view] of Object.entries(views)) {
    if (process.env.ONLY && !process.env.ONLY.split(',').includes(name)) continue
    if (process.env.SKIP?.split(',').includes(name)) continue
    stats[name] = await snap(name, view)
  }
  if (!process.env.ONLY) await fs.writeFile(dir + '/areas.json', JSON.stringify(stats, null, 2))
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
