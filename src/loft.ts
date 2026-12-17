import * as T from 'three/webgpu'
import type { Point } from './builder'

// A smooth tube through `path` whose elliptical section changes along the way.
// Each section is [half width, half depth]. Width runs along u where it can.
export function loftGeometry(path: Point[], sections: [number, number][], sides = 24) {
  const curve = new T.CatmullRomCurve3(path.map((p) => new T.Vector3(...p)))
  const rings = (path.length - 1) * 8
  const g = new T.CylinderGeometry(1, 1, 1, sides, rings + 2, false)
  const pos = g.attributes.position
  const across = new T.Vector3(),
    out = new T.Vector3()
  for (let i = 0; i < pos.count; i++) {
    const row = Math.round((0.5 - pos.getY(i)) * (rings + 2))
    const cap = row === 0 || row === rings + 2
    const t = Math.min(1, Math.max(0, (row - 1) / rings))
    const k = t * (sections.length - 1)
    const j = Math.min(sections.length - 2, Math.floor(k))
    const rx = T.MathUtils.lerp(sections[j][0], sections[j + 1][0], k - j)
    const rz = T.MathUtils.lerp(sections[j][1], sections[j + 1][1], k - j)
    const along = curve.getTangentAt(t)
    across.set(1, 0, 0).addScaledVector(along, -along.x).normalize()
    out.crossVectors(along, across).normalize()
    const c = curve.getPointAt(t)
    // Close each end with a shallow dome.
    const squeeze = cap ? 0.6 : 1
    c.addScaledVector(along, cap ? (row === 0 ? -0.6 : 0.6) * Math.min(rx, rz) : 0)
    const x = pos.getX(i),
      z = pos.getZ(i)
    c.addScaledVector(across, x * rx * squeeze).addScaledVector(out, z * rz * squeeze)
    pos.setXYZ(i, c.x, c.y, c.z)
  }
  g.computeVertexNormals()
  return g
}
