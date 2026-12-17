import type { Group } from 'three/webgpu'
import { box, m, material, rail } from './builder'
import { facade, glassPane } from './walnutFronts'
import { lettering } from './lettering'
import { level } from './site'
import type { Building } from './world'

// IU Rec Sports: https://recsports.indiana.edu/facilities/photos/srsc_1800x600.jpg
// BL475 provides the perimeter. Panel rhythm and stair dimensions are estimates.
export function srsc(root: Group, b?: Building) {
  if (!b) return
  root.name = b.name
  const print = lettering(),
    glass = glassPane()
  const panel = material(0xe1c6a5, 'concrete'),
    inset = material(0xb39a7e, 'wall')
  const heights = b.p.map(([x, z]) => level(x, z)).sort((a, b) => a - b)
  const roof = heights[Math.floor(heights.length / 2)] + (b.h ?? 13.5)
  b.p.forEach(([x, z], i) => {
    const [X, Z] = b.p[(i + 1) % b.p.length],
      length = Math.hypot(X - x, Z - z)
    if (length < 1.5) return
    const cx = (x + X) / 2,
      cz = (z + Z) / 2
    const f = facade(print, glass, cx, cz, Math.atan2(Z - z, x - X))
    const top = roof - level(cx, cz),
      bays = Math.max(1, Math.round(length / 3.15)),
      w = length / bays
    f.block(inset, 0, top - 9, 0.012, length, 18, 0.055)
    f.block(m.lamp, 0, top + 0.04, 0.05, length + 0.12, 0.13, 0.33)
    for (let j = 0; j < bays; j++) {
      const u = (j + 0.5) * w - length / 2
      f.block(panel, u, top - 1, 0.09, w - 0.035, 1.96, 0.15)
      f.block(panel, u, top - 14.45, 0.09, w - 0.035, 6.96, 0.15)
      for (let row = 0; row < 3; row++) {
        const y = top - 3.5 - row * 3
        const window = length > 12 && (row === 0 ? j % 3 === 1 : row === 2 && i === 1 && j % 2 === 0)
        if (window) {
          f.windowBay(u, y - 1.2, w * 0.68, 2.45, 1, 0.08)
          for (const s of [-1, 1]) f.block(panel, u + s * w * 0.42, y, 0.17, w * 0.15, 2.96, 0.28)
          f.block(panel, u, y + 1.36, 0.18, w - 0.04, 0.23, 0.3)
        } else {
          f.block((j + row) % 2 ? panel : inset, u, y, 0.08, w - 0.045, 2.95, 0.14)
          f.block(panel, u - w * 0.5 + 0.06, y, 0.18, 0.09, 2.98, 0.22)
        }
      }
    }
  })
  const x = 1253.45,
    base = level(x, -804),
    y = base + 2.7
  const front = facade(print, glass, x, -795.04, Math.PI)
  const h = y - level(x, -795.04)
  front.block(m.iron, 0, h + 1.65, 0, 7.65, 3.4, 0.24)
  for (const u of [-2.42, 0, 2.42]) front.door(u, h, 2.19, 0.18)
  front.block(panel, 0, h + 3.85, 1.12, 7.84, 1.43, 2.65)
  front.text('STUDENT RECREATIONAL SPORTS CENTER', 0, h + 3.82, 2.46, 7.25, 0.51, '#bda589', '#372d25')
  box(m.cast, x, y - 1.7, -796.12, 7.2, 3.4, 2.62)
  for (let i = 0; i < 18; i++) {
    const z = -804 + 0.37 * (i + 0.5),
      rise = 0.15 * (i + 1)
    box(m.cast, x, base + rise - 1, z, 7.1, 2, 0.37)
    box(m.stone, x, base + rise - 0.024, z - 0.167, 7.1, 0.048, 0.06)
  }
  for (const dx of [-3.46, 0, 3.46]) {
    for (let i = 0; i <= 18; i += 3) {
      const z = -804 + i * 0.37
      rail(m.lamp, [x + dx, base + i * 0.15, z], [x + dx, base + i * 0.15 + 1, z], 0.033)
    }
    for (const d of [0.57, 1]) rail(m.lamp, [x + dx, base + d, -804], [x + dx, y + d, -797.34], 0.04)
  }
}
