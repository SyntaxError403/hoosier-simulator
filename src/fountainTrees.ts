// The mature trees around Fine Arts Plaza. Trunks and crown widths were read
// from Indiana Current Imagery (CC0); heights and branching are by eye.
import * as T from 'three/webgpu'
import { add, m, type Point } from './builder'
import { spray, vegetation } from './canopy'
import { loftGeometry } from './loft'
import { phone } from './resources'
import { level, randomSource } from './site'
import { plazaTrees } from './traditionSites'

export function fountainTrees(root: T.Group) {
  const random = randomSource(1941)
  const each = phone ? 260 : 620
  const foliage = new T.InstancedMesh(spray(true), vegetation(true), plazaTrees.length * each)
  const leaf = new T.Object3D(),
    color = new T.Color()
  let n = 0
  for (const [x, z, h, crown, r, pale] of plazaTrees) {
    const y = level(x, z) - 0.2
    const limb = (path: Point[], from: number, to: number) =>
      add(loftGeometry(path, [[from, from], [to, to]], 9), m.bark, [0, 0, 0], pale ? 1.9 : 0.85)
    const fork: Point = [x, y + h * 0.36, z]
    limb([[x, y, z], [x + 0.15, y + h * 0.18, z - 0.1], fork], r, r * 0.7)
    // A ring of rising limbs and a leader, each ending in a clump of leaves.
    const ends: Point[] = [[x, y + h * 0.84, z]]
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4 + random(),
        out = crown * (0.5 + 0.2 * random())
      ends.push([x + Math.cos(a) * out, y + h * (0.54 + 0.22 * random()), z + Math.sin(a) * out])
    }
    for (const [ex, ey, ez] of ends)
      limb([fork, [(x + ex) / 2, fork[1] + (ey - fork[1]) * 0.65, (z + ez) / 2], [ex, ey, ez]], r * 0.4, r * 0.08)
    for (let i = 0; i < each; i++) {
      const [ex, ey, ez] = ends[i % ends.length]
      const a = random() * Math.PI * 2,
        lift = random() * 2 - 1,
        d = crown * 0.5 * Math.cbrt(random()),
        flat = Math.sqrt(1 - lift * lift)
      leaf.position.set(ex + Math.cos(a) * flat * d, Math.max(y + 4, ey + lift * d * 0.7), ez + Math.sin(a) * flat * d)
      leaf.rotation.set((random() - 0.5) * 1.8, random() * Math.PI * 2, (random() - 0.5) * 1.8)
      leaf.scale.setScalar((phone ? 1.25 : 0.85) + 0.4 * random())
      leaf.updateMatrix()
      foliage.setMatrixAt(n, leaf.matrix)
      foliage.setColorAt(n++, color.setHSL(0.21 + 0.05 * random(), 0.45, 0.23 + 0.12 * random()))
    }
  }
  foliage.receiveShadow = foliage.castShadow = true
  root.add(foliage)
}
