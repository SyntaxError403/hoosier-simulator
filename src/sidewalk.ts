import * as T from 'three/webgpu'
import { m } from './builder'
import type { Surfaces } from './surfaces'

// The same material as the bespoke Indiana Avenue walks, without the baked
// plaza attributes. All streamed districts share the three pavement maps.
const concrete = new T.MeshStandardNodeMaterial({
  map: m.paving.map,
  normalMap: m.paving.normalMap,
  roughnessMap: m.paving.roughnessMap,
  roughness: 1,
  vertexColors: true,
  side: T.DoubleSide,
})
concrete.colorNode = m.paving.colorNode
concrete.normalScale.copy(m.paving.normalScale)
concrete.envMapIntensity = 0.82

// Drape the slabs over the actual terrain triangles. Long straight survey
// edges can run across an entire district, so endpoint heights alone would
// leave gaps on hills. Clip only at crossed grid lines and their diagonals.
type P = T.Vector2
const component = (v: P, axis: number) => (axis === 0 ? v.x : axis === 1 ? v.y : v.x + v.y)
export function sidewalks(group: T.Group, ground: T.PlaneGeometry, layers: Surfaces) {
  const { width, widthSegments: n } = ground.parameters
  const step = width / n
  const terrain = ground.attributes.position
  const x0 = terrain.getX(0),
    z0 = terrain.getZ(0)
  const xyz: number[] = [],
    uv: number[] = [],
    colors: number[] = [],
    indices: number[] = []
  let lift = 0
  function vertex(p: P, above: number, tone: number) {
    const a = p.x / step,
      b = p.y / step
    const i = Math.min(n - 1, Math.floor(a)),
      j = Math.min(n - 1, Math.floor(b))
    const dx = a - i,
      dz = b - j,
      k = i + (n + 1) * j
    const y =
      dx + dz <= 1
        ? (1 - dx - dz) * terrain.getY(k) + dx * terrain.getY(k + 1) + dz * terrain.getY(k + n + 1)
        : (dx + dz - 1) * terrain.getY(k + n + 2) +
          (1 - dx) * terrain.getY(k + n + 1) +
          (1 - dz) * terrain.getY(k + 1)
    xyz.push(x0 + p.x, y + above, z0 + p.y)
    uv.push((x0 + p.x) / 9.6, -(z0 + p.y) / 9.6)
    colors.push(tone, tone, tone)
  }
  function split(points: P[], axis: number, edge = false) {
    for (; axis < 3; axis++) {
      let lo = Infinity,
        hi = -Infinity
      for (const p of points) {
        const value = component(p, axis)
        lo = Math.min(lo, value)
        hi = Math.max(hi, value)
      }
      const cut = Math.round((lo + hi) / (step * 2)) * step
      if (cut <= lo + 1e-6 || cut >= hi - 1e-6) continue
      const left: P[] = [],
        right: P[] = []
      let a = points[points.length - 1],
        da = component(a, axis) - cut
      for (const b of points) {
        const db = component(b, axis) - cut
        if (da * db < 0 && (!edge || b !== points[0])) {
          const v = a.clone().lerp(b, da / (da - db))
          left.push(v)
          right.push(v)
        }
        if (db <= 0) left.push(b)
        if (db >= 0) right.push(b)
        a = b
        da = db
      }
      split(left, axis, edge)
      split(right, axis, edge)
      return
    }
    const base = xyz.length / 3
    if (edge) {
      // A vertical face needs a second UV axis for the normal map.
      const run = points[0].distanceTo(points[1])
      const offset = (points[0].x + points[0].y) / 9.6
      vertex(points[0], lift, 0.76)
      vertex(points[1], lift, 0.76)
      vertex(points[0], -0.012, 0.27)
      vertex(points[1], -0.012, 0.27)
      uv.splice(
        uv.length - 8,
        8,
        offset,
        0.08,
        offset + run / 9.6,
        0.08,
        offset,
        0.08 - lift / 9.6,
        offset + run / 9.6,
        0.08 - lift / 9.6,
      )
      indices.push(base, base + 2, base + 1, base + 1, base + 2, base + 3)
    } else {
      for (const p of points) vertex(p, lift, lift > 0.06 ? 1.13 : 1)
      // Earcut returns CCW faces in XY. Reverse for upward normals in XZ.
      for (let i = 2; i < points.length; i++) indices.push(base, base + i, base + i - 1)
    }
  }
  for (const layer of [0, 1]) {
    lift = layer ? 0.087 : 0.044
    for (const rings of layers[layer]) {
      const outlines = rings.map((r) => {
        const line: P[] = []
        for (let i = 0; i < r.length; i += 2) line.push(new T.Vector2(r[i] * 0.01, r[i + 1] * 0.01))
        for (let i = 0; i < line.length; i++) {
          const a = line[i],
            b = line[(i + 1) % line.length]
          if ((a.x === b.x && (a.x === 0 || a.x === width)) || (a.y === b.y && (a.y === 0 || a.y === width)))
            continue
          split([a, b], 0, true)
        }
        return line
      })
      const triangles = T.ShapeUtils.triangulateShape(outlines[0], outlines.slice(1))
      const v = outlines.flat()
      for (const [a, b, c] of triangles) split([v[a], v[b], v[c]], 0)
    }
  }
  if (!indices.length) return
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const mesh = new T.Mesh(geometry, concrete)
  mesh.name = 'Concrete walks and curbs'
  mesh.receiveShadow = true
  group.add(mesh)
}
