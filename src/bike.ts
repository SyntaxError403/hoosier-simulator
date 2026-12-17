import * as T from 'three/webgpu'
import { parts } from './streetParts'

// A town bike for players: steel frame, flat bars, 700c wheels. Nose at +z,
// wheels on the ground at y = 0, bars at (0, barY, barZ).
export const barY = 1.02,
  barZ = 0.45
const finish = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.28, roughness: 0.5 })
const black = 0x1c1e22,
  rubber = 0x121416,
  steel = 0xb9bcc3,
  tan = 0x6b4a33
const paints = [0x9d1227, 0x1d3d6e, 0x2f8f78, 0xe8e2d2, 0x2a2b2f, 0xe0a326]
const bikes: T.Group[] = []
type Vec = [number, number, number]

export function bike(index: number) {
  const i = index % paints.length
  if (bikes[i]) return bikes[i].clone()
  const group = new T.Group()
  group.name = 'Bike'
  const p = parts(group, finish),
    paint = paints[i]
  const r = 0.34,
    rear: Vec = [0, r, -0.52],
    front: Vec = [0, r, 0.54],
    crank: Vec = [0, 0.3, -0.02],
    seat: Vec = [0, 0.84, -0.2],
    head: Vec = [0, 0.82, 0.39],
    low: Vec = [0, 0.64, 0.43]
  p.rail(crank, seat, 0.017, paint)
  p.rail(crank, low, 0.019, paint)
  p.rail(seat, head, 0.016, paint)
  p.rail(head, low, 0.022, paint)
  for (const s of [-1, 1]) {
    p.rail([s * 0.055, r, -0.52], seat, 0.009, paint)
    p.rail([s * 0.055, r, -0.52], [s * 0.035, 0.3, -0.02], 0.01, paint)
    p.rail([s * 0.05, r, 0.54], [s * 0.03, 0.66, 0.425], 0.012, steel)
    // Pedals and cranks.
    p.rail([s * 0.07, 0.3, -0.02], [s * 0.08, 0.3 + s * 0.16, -0.02 + s * 0.03], 0.012, black)
    p.box(black, s * 0.13, 0.3 + s * 0.16, -0.02 + s * 0.03, 0.09, 0.02, 0.06)
    // Grips and brake levers.
    p.rail([s * 0.21, barY, barZ], [s * 0.3, barY, barZ], 0.017, rubber)
    p.rail([s * 0.17, barY + 0.012, barZ + 0.01], [s * 0.24, barY - 0.01, barZ + 0.09], 0.006, steel)
  }
  p.ring(0.09, 0.006, steel, -0.06, 0.3, -0.02)
  p.rail([-0.06, 0.3, -0.02], [-0.06, r, -0.52], 0.003, 0x3b3d42)
  // Seat post, saddle, stem and bars.
  p.rail(seat, [0, 0.94, -0.23], 0.012, steel)
  p.box(black, 0, 0.955, -0.22, 0.14, 0.045, 0.27, 0.02)
  p.box(tan, 0, 0.978, -0.23, 0.12, 0.006, 0.22)
  p.rail(head, [0, barY - 0.01, barZ - 0.06], 0.014, steel)
  p.rail([0, barY - 0.01, barZ - 0.06], [0, barY, barZ], 0.014, steel)
  p.rail([-0.3, barY, barZ], [0.3, barY, barZ], 0.012, steel)
  // Fenders.
  for (const [z, from, to] of [
    [-0.52, -0.2, 1.9],
    [0.54, 0.8, 2.7],
  ] as const) {
    const arc = Array.from({ length: 12 }, (_, k) => {
      const a = from + ((to - from) * k) / 11
      return new T.Vector3(0, r + 0.37 * Math.sin(a), z - 0.37 * Math.cos(a))
    })
    p.add(new T.TubeGeometry(new T.CatmullRomCurve3(arc), 16, 0.022, 6).scale(1.6, 1, 1), black)
  }
  // Rear rack on every other paint.
  if (i % 2) {
    for (const s of [-1, 1]) p.rail([s * 0.07, 0.78, -0.3], [s * 0.07, r, -0.52], 0.006, black)
    p.box(black, 0, 0.78, -0.48, 0.15, 0.012, 0.36)
  }
  p.done()
  for (const z of [rear[2], front[2]]) {
    const w = parts(group, finish)
    w.ring(r - 0.014, 0.016, rubber)
    w.ring(r - 0.04, 0.008, steel)
    w.rail([-0.045, 0, 0], [0.045, 0, 0], 0.016, steel)
    for (let j = 0; j < 18; j++) {
      const a = (j * Math.PI * 2) / 18
      w.rail(
        [0.03 * (j % 2 ? 1 : -1), 0.016 * Math.sin(a), 0.016 * Math.cos(a)],
        [0, (r - 0.045) * Math.sin(a + 0.2), (r - 0.045) * Math.cos(a + 0.2)],
        0.0022,
        steel,
      )
    }
    const mesh = w.done()
    mesh.name = 'Wheel'
    mesh.position.set(0, r, z)
  }
  bikes[i] = group
  return group.clone()
}
