// Dunn's Woods beyond the Sample Gates walks. Generated once in campus space.
// The upper crowns can meet above a path. The full width of the lower stories
// must fit inside the unpaved verge, including every rotated shoot.
import * as T from 'three/webgpu'
import { m } from './builder'
import { phone, safeStart } from './resources'
import { spray, vegetation } from './canopy'
import { inside, level, randomSource } from './site'
import { cell, districts, treeSite } from './world'

type Plant = [number, number, number]
type Instance = [T.Matrix4, T.Color]
type Stand = { limbs: Instance[]; foliage: Instance[] }
const turn = Math.PI * 2
const spiral = 2.399963

export function woodline(group: T.Group, specimens?: number[][]) {
  if (!specimens) group.name = 'Dunn’s Woods • east canopy'
  const compact = !specimens && (phone || safeStart)
  const random = randomSource(18320)
  const crown = spray(true)
  const p = crown.attributes.position
  let shootRadius = 0
  for (let i = 0; i < p.count; i++)
    shootRadius = Math.max(shootRadius, Math.hypot(p.getX(i), p.getY(i), p.getZ(i)))

  // Small groups at the edge of the wood can leave the frustum independently.
  // Each shares the campus shoot atlas and textured, tapered limb geometry.
  const branches = new T.CylinderGeometry(0.49, 1, 1, 6, 1, true)
  const bark = new T.MeshStandardMaterial({
    map: m.bark.map,
    normalMap: m.bark.normalMap,
    roughness: 0.94,
  })
  const green = vegetation(true)
  const stands = new Map<number, Stand>()
  function patch(x: number, z: number) {
    const key = Math.floor((x - 104) / 37) + 8 * Math.floor((z + 20) / 41)
    let stand = stands.get(key)
    if (!stand) {
      stand = { limbs: [], foliage: [] }
      stands.set(key, stand)
    }
    return stand
  }
  const point = new T.Object3D()
  const up = new T.Vector3(0, 1, 0)
  const vector = new T.Vector3()
  function limb(stand: Stand, a: T.Vector3, b: T.Vector3, r: number, c: T.Color) {
    vector.subVectors(b, a)
    point.position.lerpVectors(a, b, 0.5)
    point.scale.set(r, vector.length(), r)
    point.quaternion.setFromUnitVectors(up, vector.normalize())
    point.updateMatrix()
    stand.limbs.push([point.matrix.clone(), c])
  }
  function leaves(
    stand: Stand,
    x: number,
    y: number,
    z: number,
    angle: number,
    scale: number,
    hue: number,
    tone: number,
  ) {
    point.position.set(x, y, z)
    point.rotation.set(0.29 + random() * 0.78, angle, (random() - 0.5) * 0.87, 'YXZ')
    point.scale.set(scale * (0.8 + random() * 0.2), scale, scale * (0.79 + random() * 0.21))
    point.updateMatrix()
    const color = new T.Color().setHSL(
      hue + (random() - 0.5) * 0.032,
      0.432 + random() * 0.172,
      tone + 0.039 * random(),
    )
    stand.foliage.push([point.matrix.clone(), color])
  }

  // Existing hand-placed trees at the end of the avenue and the open view
  // of the Rose Well House stay clear. OSM woods, walks, connectors, water
  // and local building obstacles come from the same index as navigation.
  const occupied: Plant[] = [
    [104.1, 7.9, 5.7],
    [109.6, -0.2, 5.4],
    [107, 1.4, 3.4],
  ]
  function fits(x: number, z: number, reach: number, spacing: number) {
    if (Math.hypot(x - 193.5, z - 10.8) < 10 + reach || Math.hypot(x - 134.8, z + 33.48) < 14 + reach)
      return false
    const d = districts.get(cell(x, z))
    if (!d?.woods.some((poly) => inside(x, z, poly)) || d.fields.some((poly) => inside(x, z, poly)))
      return false
    for (const [u, v, r] of occupied) if ((u - x) ** 2 + (v - z) ** 2 < ((r + spacing) * 0.5) ** 2) return false
    if (!treeSite(x, z, reach)) return false
    // Test distance to polygon edges as well as the trunk location, including
    // buildings in the next district if the crown crosses a tile boundary.
    for (const u of [x - reach, x + reach])
      for (const v of [z - reach, z + reach]) {
        const near = districts.get(cell(u, v))
        if (!near) continue
        for (const poly of near.obstacles) {
          for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
            const [a, b] = poly[j],
              dx = poly[i][0] - a,
              dz = poly[i][1] - b
            const t = Math.min(1, Math.max(0, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1)))
            if ((a + t * dx - x) ** 2 + (b + t * dz - z) ** 2 < reach * reach) return false
          }
        }
      }
    occupied.push([x, z, spacing])
    return true
  }

  // High irregular oak and maple crowns, then a lower, wider-spreading tier.
  // Shoots originate along actual secondary limbs. The crown tapers near its
  // leader, and tipped leaves in the upper third are lighter than shaded ones.
  function tree(x: number, z: number, h: number, tall: boolean) {
    const stand = patch(x, z),
      base = level(x, z)
    const phase = random() * turn
    const hue = 0.176 + random() * 0.078
    const tint = new T.Color(0x9a846e).multiplyScalar(0.64 + random() * 0.41)
    const r = h * (0.0145 + random() * 0.006)
    const foot = new T.Vector3(x, base - 0.324, z)
    const offset = (t: number, dir: number, d: number) =>
      new T.Vector3(x + Math.sin(dir) * d, base + t * h, z + Math.cos(dir) * d)
    const bend = offset(0.238, phase, 0.154)
    const fork = offset(0.472, phase + 0.79, 0.236)
    const top = offset(0.83, phase + 0.42, 0.316)
    limb(stand, foot, bend, r, tint)
    limb(stand, bend, fork, r * 0.79, tint)
    limb(stand, fork, top, r * 0.515, tint)
    const n = tall ? 11 : 7
    const sprayLength = h * (tall ? 0.161 : 0.191)
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1)
      const azimuth = phase + i * spiral + random() * 0.38
      const radius = h * (0.242 - 0.141 * t * t) * (0.76 + random() * 0.24)
      const start = new T.Vector3().lerpVectors(bend, fork, 0.32 + t * 0.68)
      if (t > 0.32) start.lerpVectors(fork, top, (t - 0.32) * 1.28)
      const mid = offset(0.419 + t * 0.347, azimuth - 0.21 + random() * 0.42, radius * 0.542)
      const end = offset(0.529 + t * 0.292 + random() * 0.051, azimuth, radius)
      const width = r * (0.367 - t * 0.154)
      limb(stand, start, mid, width, tint)
      limb(stand, mid, end, width * 0.541, tint)
      const count = compact ? (tall ? 4 : 3) : tall ? 6 : 4
      for (let j = 0; j < count; j++) {
        const a = azimuth + j * spiral
        const pos = new T.Vector3().lerpVectors(mid, end, (j + random()) / count)
        const len = sprayLength * (0.696 + random() * 0.304)
        const s = 0.258 * len
        pos.x += s * Math.sin(a)
        pos.z += s * Math.cos(a)
        pos.y += (random() - 0.46) * 0.65 * len
        // Even a tilted limb of a tall tree stays above pedestrian clearance.
        if (tall) pos.y = Math.max(pos.y, base + 4.11 + shootRadius * len)
        leaves(stand, pos.x, pos.y, pos.z, a, len, hue, 0.192 + 0.147 * t + random() * 0.039)
      }
    }
    for (let j = 0; j < 4; j++)
      leaves(stand, top.x, top.y - 0.21, top.z, phase + j * spiral, sprayLength * 0.914, hue, 0.336)
  }
  function scrub(x: number, z: number, h: number) {
    const stand = patch(x, z),
      base = level(x, z)
    const hue = 0.192 + random() * 0.068
    const phase = turn * random()
    for (let j = 0; j < 14; j++) {
      const a = phase + j * spiral
      const r = h * 0.94 * Math.sqrt(j / 14)
      const dx = Math.sin(a) * r,
        dz = Math.cos(a) * r
      const y = level(x + dx, z + dz)
      leaves(
        stand,
        x + dx,
        Math.max(y - 0.016, base - 0.12) + 0.17 * h * (1 - j / 14),
        z + dz,
        a,
        h * (0.97 - (0.55 * j) / 14) * (0.813 + random() * 0.187),
        hue,
        0.189 + random() * 0.071,
      )
    }
  }

  // Start with the gaps along the rising axis from the gate. Subsequent
  // candidates scatter outward into the southern woodland. These are target
  // centers, each still subject to all live paths and exclusion footprints.
  const anchors = [
    [126.84, 0.37],
    [137.4, -14.63],
    [169.5, -14.36],
    [156.51, -4.36],
    [171.61, -1.96],
    [117.04, 12.04],
    [135.6, 9.21],
    [151.73, 12.44],
    [178.8, 14.97],
    [165.4, 19.08],
  ]
  function scatter(count: number, layer: 'upper' | 'lower' | 'ground', outer = false) {
    let placed = 0
    for (let i = 0; i < 1900 && placed < count; i++) {
      const central = !outer && i < 72
      const pick = !outer && layer === 'upper' ? anchors[i] : undefined
      const x = outer ? 32 + random() * 193 : pick?.[0] ?? (central ? 106 + random() * 76 : 105 + random() * 103)
      const z = outer ? 18 + random() * 137 : pick?.[1] ?? (central ? -9 + random() * 23 : -14 + random() * 72)
      if (outer && x > 105 && x < 208 && z < 58) continue
      if (Math.hypot(x - 65.7, z - 100.8) < 15) continue
      if (layer === 'upper') {
        const h = 15.8 + random() * 7.8
        if (!fits(x, z, 1.736, 6.43)) continue
        tree(x, z, h, true)
      } else if (layer === 'lower') {
        const h = 4.16 + random() * 3.09
        // Reach includes full horizontal branch spread, lateral offset and
        // a sphere around every possible orientation of a compact shoot.
        if (!fits(x, z, 0.186 + h * (0.242 + 0.191 * (0.258 + shootRadius)), 3.75)) continue
        tree(x, z, h, false)
      } else {
        const h = 0.736 + random() * 0.861
        if (!fits(x, z, 0.144 + h * (0.94 + shootRadius), 2.474)) continue
        scrub(x, z, h)
      }
      placed++
    }
  }
  // Seed the approach and southern woods separately so an easy-to-fill
  // clearing cannot consume the entire budget before the trails are planted.
  if (specimens) {
    for (const [x, z, h] of specimens) tree(x, z, h, h > 10)
  } else {
    scatter(compact ? 63 : 79, 'upper')
    scatter(compact ? 48 : 67, 'lower')
    scatter(compact ? 68 : 100, 'ground')
    scatter(compact ? 67 : 101, 'upper', true)
    scatter(compact ? 39 : 62, 'lower', true)
    scatter(compact ? 67 : 104, 'ground', true)
  }
  for (const { limbs, foliage } of stands.values()) {
    function batch(instances: Instance[], geometry: T.BufferGeometry, mat: T.Material) {
      if (!instances.length) return
      const mesh = new T.InstancedMesh(geometry, mat, instances.length)
      instances.forEach(([matrix, color], i) => {
        mesh.setMatrixAt(i, matrix)
        mesh.setColorAt(i, color)
      })
      mesh.receiveShadow = true
      mesh.castShadow = !compact
      mesh.computeBoundingSphere()
      group.add(mesh)
    }
    batch(limbs, branches, bark)
    batch(foliage, crown, green)
  }
}
