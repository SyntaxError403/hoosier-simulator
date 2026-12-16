import { m, box, material, rail } from './builder'
import { level } from './site'

import { parking } from './kirkwoodSite'
const white = material(0xeee7cd)
const meter = material(0x394243, '', 0.5, 0.27)
export function parkingDetails() {
  const line = (x: number, z: number, d: number) => {
    const y = level(x, z) + 0.072
    const y2 = level(x + d, z) + 0.072
    rail(white, [x, y, z], [x + d, y2, z], 0.028, 0.028, 6)
  }
  for (const [x, z, d] of [
    [-73.4, -26.62, 5.2],
    [-39.25, -32.23, -5.2],
  ]) {
    for (let j = 0; j < 5; j++) {
      line(x, z + (0.5 - j) * 2.86, d)
      if (j === 4) break
      const u = x + d * 0.164,
        v = z - 2.86 * j
      box(m.cast, u, level(u, v) + 0.123, v, 0.187, 0.137, 1.88, 0.023, 1.24)
    }
  }
  // Brushed concrete entry from the sidewalk with short return handrails.
  for (const s of [-1, 1]) {
    const x = -56 + s * 1.64
    for (const z of [-9.91, -11.67]) rail(m.iron, [x, level(x, z), z], [x, level(x, z) + 0.86, z], 0.021)
    for (const h of [0.46, 0.86])
      rail(m.iron, [x, level(x, -9.91) + h, -9.91], [x, level(x, -11.67) + h, -11.67], 0.023)
  }
  for (const [x, z] of parking.slice(6)) {
    const s = Math.sign(z)
    const a = x - 3.16 * s,
      b = s * 4.98,
      y = level(a, b)
    rail(meter, [a, y, b], [a, y + 1.14, b], 0.031)
    box(meter, a, y + 1.156, b, 0.227, 0.31, 0.163, 0.048)
    box(m.iron, a, y + 1.194, b + 0.082 * s, 0.136, 0.085, 0.025, 0.005)
    box(m.brass, a, y + 1.078, b + 0.087 * s, 0.087, 0.019, 0.015)
    const h = level(a, s * 3.06) + 0.015
    box(white, a, h, s * 3.06, 0.067, 0.012, 2.21)
    box(white, a, h, s * 1.98, 0.63, 0.012, 0.061)
  }
}
