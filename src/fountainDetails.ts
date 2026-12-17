// Extra detail for Showalter Fountain, after photos of Fine Arts Plaza: fuller
// fish around the rim, the plaque on its low pedestal, petunia beds and benches.
import * as T from 'three/webgpu'
import { add, box, material, m, type Mat, type Point } from './builder'
import { seat } from './crescent'
import { fountainCenter } from './fountain'
import { fountainTrees } from './fountainTrees'
import { lettering } from './lettering'
import { loftGeometry } from './loft'
import { blooms } from './flowers'
import { level } from './site'

export function fountainDetails(root: T.Group) {
  fountainTrees(root)
  const [cx, cz] = fountainCenter,
    base = level(cx, cz) + 0.04
  const bronze = material(0x3f3a34, '', 0.36, 0.6)

  // The same five stations as the spouts in fountain.ts.
  for (let i = 0; i < 5; i++) {
    const a = (2 * Math.PI * i) / 5 + 0.12
    // r runs out from the sculpture, s across the fish.
    const pt = (r: number, y: number, s = 0): Point => [
      cx + 1.18 * r * Math.sin(a) + s * Math.cos(a),
      base + y,
      cz - r * Math.cos(a) + s * Math.sin(a),
    ]
    const body = (mat: Mat, path: Point[], sizes: [number, number][]) => add(loftGeometry(path, sizes, 18), mat)
    // Head down at the water, back arched, tail flung up.
    body(bronze, [pt(3.75, 1.02), pt(3.55, 0.72), pt(3.15, 0.55), pt(2.78, 0.68), pt(2.62, 1.02), pt(2.66, 1.3)], [
      [0.14, 0.14],
      [0.27, 0.24],
      [0.3, 0.27],
      [0.21, 0.19],
      [0.11, 0.09],
      [0.07, 0.04],
    ])
    for (const s of [-1, 1]) {
      body(bronze, [pt(2.66, 1.28), pt(2.58, 1.45, s * 0.17), pt(2.42, 1.48, s * 0.34)], [
        [0.1, 0.035],
        [0.08, 0.025],
        [0.015, 0.01],
      ])
      body(bronze, [pt(3.3, 0.7, s * 0.24), pt(3.18, 0.62, s * 0.42), pt(2.96, 0.66, s * 0.52)], [
        [0.11, 0.03],
        [0.08, 0.022],
        [0.015, 0.01],
      ])
      add(new T.SphereGeometry(0.05, 10, 8), m.stone, pt(3.66, 0.99, s * 0.13))
    }
    for (let k = 0; k < 4; k++)
      body(bronze, [pt(3.3 - k * 0.2, 0.83 - 0.03 * Math.abs(k - 1.5)), pt(3.18 - k * 0.2, 1.0 - 0.04 * k)], [
        [0.035, 0.07],
        [0.008, 0.012],
      ])
  }

  // The plaque, north of the walk up from the west.
  const x = cx - 11.2,
    z = cz - 3.6,
    y = level(x, z)
  box(material(0xcfc8ba, 'limestone'), x, y + 0.34, z, 0.55, 0.68, 1.25)
  box(material(0x574a37, '', 0.4, 0.7), x - 0.286, y + 0.39, z, 0.02, 0.44, 0.86)
  const sign = lettering(2)
  sign('SHOWALTER', x - 0.3, y + 0.46, z, 0.74, 0.14, -Math.PI / 2, '#574a37', '#e8d9ad')
  sign('FOUNTAIN', x - 0.3, y + 0.31, z, 0.74, 0.14, -Math.PI / 2, '#574a37', '#e8d9ad')

  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i * Math.PI) / 2
    const on = (r: number, turn = 0): [number, number] => [
      cx + Math.sin(a + turn) * r,
      cz + Math.cos(a + turn) * r * 1.26,
    ]
    for (let k = -5; k <= 5; k++) {
      const [u, v] = on(13.2 + 0.25 * (k % 2), k * 0.055)
      blooms([u, level(u, v) + 0.06, v], 0.36, 14, [0xa23b9c, 0xe05aa8, 0x7b3fb0])
    }
    const [u, v] = on(11.9)
    seat(u, v, Math.atan2(cx - u, cz - v))
  }
}
