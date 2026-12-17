import * as T from 'three/webgpu'
import { add, box, m, material, rail, type Point, type Mat } from './builder'
import { garageWalls, garageX, garageZ } from './clarkSite'
import { facade } from './walnutFronts'
import { lettering } from './lettering'
import { level, randomSource } from './site'

// City footprint, east face on South Clark. Local u runs north, d runs east.
// Dimensions estimated from the paired sash and the recessed porch.
export function clarkHouse() {
  const east = Math.PI / 2
  const { block: b, at, text } = facade(lettering(1), m.pane, 1858.64, 49.19, east)
  const siding = material(0xf5f1e3),
    trim = material(0x747575),
    shutter = material(0x21262a)
  const roof = material(0x626168, 'concrete'),
    timber = material(0x795940, 'bark')
  const glass = material(0x344451, '', 0.26, 0.22)
  b(m.cast, 0, 0.04, -9.44, 8.36, 1.18, 18.86)
  b(siding, -1, 1.88, -9.44, 6.36, 2.52, 18.88)
  b(siding, 3.18, 1.88, -10.65, 2, 2.52, 16.46)
  b(siding, 4.49, 1.62, -10.65, 0.64, 3.04, 16.46)
  b(siding, -4.56, 1.62, -8.29, 0.78, 3.04, 4.6)
  for (let i = 0; i < 18; i++) {
    const y = 0.62 + i * 0.14
    b(siding, -1, y, 0.014, 6.36, 0.016, 0.032, 0.64)
    b(siding, 3.5, y, -2.404, 2.6, 0.016, 0.032, 0.62)
    b(siding, -4.19, y, -9.44, 0.03, 0.016, 18.86, 0.64)
    b(siding, 4.82, y, -10.65, 0.03, 0.016, 16.46, 0.64)
  }
  // Stepped clapboards close the gable under the two pitched roof planes.
  for (let i = 0; i < 15; i++) {
    const y = 3.2 + i * 0.14,
      w = (15 - i) * 0.61
    b(siding, 0, y, -9.42, w, 0.144, 18.9)
    b(siding, 0, y - 0.061, 0.038, w, 0.015, 0.026, 0.7)
  }
  for (const side of [-1, 1]) {
    const pitch = -side * Math.atan(0.46)
    for (const [mat, d, depth, height] of [
      [roof, -9.43, 20, 0.16],
      [trim, 0.61, 0.12, 0.22],
      [trim, -19.47, 0.12, 0.22],
    ] as const)
      add(
        new T.BoxGeometry(5.57, height, depth).rotateZ(pitch).rotateY(east),
        mat,
        at(side * 2.48, 4.16, d),
        1,
        2,
      )
    b(trim, side * 4.97, 2.96, -9.44, 0.13, 0.21, 20)
    b(trim, side * 4.16, 1.81, -0.02, 0.14, 2.57, 0.17)
  }
  b(roof, 0, 5.31, -9.44, 0.21, 0.12, 20)
  b(m.white, 3.25, 3.055, -1.2, 2.24, 0.11, 2.5)
  b(trim, 2.18, 1.84, 0, 0.08, 2.47, 0.09)
  b(trim, -1.38, 2.01, 0.054, 2.16, 1.75, 0.09)
  for (const s of [-1, 1]) {
    const u = -1.38 + s * 0.52
    b(shutter, -1.38 + s * 1.3, 2.02, 0.082, 0.416, 1.77, 0.085)
    for (let j = 0; j < 22; j++) b(trim, -1.38 + s * 1.3, 1.2 + j * 0.077, 0.131, 0.34, 0.019, 0.025, 0.35)
    b(glass, u, 2.02, 0.109, 0.95, 1.59, 0.04)
    for (let j = 0; j < 13; j++) b(m.white, u, 2.14 + 0.051 * j, 0.138, 0.93, 0.033, 0.015, 0.41)
    for (const y of [1.23, 2.01, 2.8]) b(m.white, u, y, 0.157, 1, 0.044, 0.044)
    for (const d of [-3.72, -12.5, -16.74]) {
      const edge = s < 0 ? -4.22 : 4.85
      b(trim, edge, 1.97, d, 0.09, 1.49, 1.15)
      b(glass, edge + s * 0.05, 1.97, d, 0.05, 1.36, 1.03)
      b(m.white, edge + s * 0.09, 1.97, d, 0.04, 0.052, 1.04)
      if (s > 0)
        for (const offset of [-0.72, 0.72]) b(shutter, edge + 0.02, 1.97, d + offset, 0.06, 1.5, 0.29)
    }
  }
  b(trim, -1.38, 1.13, 0.12, 2.24, 0.078, 0.24)
  text('124', 1.82, 1.81, 0.045, 0.51, 0.24, '#efeee4', '#1d2021', 'bold 102px Georgia')
  // Recessed storm door, sidelight, ironwork and the wooden stair rail.
  b(trim, 2.22, 1.71, -1.16, 0.09, 2.17, 1.18)
  b(m.iron, 2.28, 1.72, -1.16, 0.055, 2.02, 1.03)
  b(glass, 2.32, 1.94, -1.16, 0.03, 1.47, 0.92)
  b(m.brass, 2.37, 1.59, -0.79, 0.09, 0.14, 0.045)
  b(trim, 3.04, 1.98, -2.37, 1.1, 1.56, 0.08)
  b(glass, 3.04, 1.98, -2.31, 0.97, 1.43, 0.06)
  for (const u of [3.94, 4.12]) b(m.iron, u, 1.82, 0.03, 0.045, 2.42, 0.045)
  for (let j = 0; j < 8; j++)
    rail(m.iron, at(3.94, 0.62 + j * 0.3, 0.03), at(4.12, 0.92 + j * 0.3, 0.03), 0.014)
  for (let i = 0; i < 4; i++) {
    const d = i * 0.29 + 0.145,
      height = 0.63 - i * 0.16
    b(m.cast, 3.18, height - 0.47, d, 1.91, 0.94, 0.293)
    b(m.cast, 3.18, height, d, 1.94, 0.048, 0.331)
  }
  for (let i = 0; i < 18; i++) {
    const d = -2.24 + i * 0.2,
      top = 1.46 - Math.max(0, d) * 0.51
    b(timber, 4.08, top - 0.46, d, 0.071, 0.93, 0.068)
  }
  b(timber, 4.08, 1.49, -1.16, 0.15, 0.083, 2.42)
  b(timber, 4.08, 1.17, 0.62, 0.15, 0.092, 1.45, 1, 0.47)
  yard()
  garage(siding, roof, timber)
}

function garage(siding: Mat, roof: Mat, timber: Mat) {
  const y = level(garageX, garageZ)
  const at = (u: number, h: number, d: number): Point => [garageX + d, y + h, garageZ - u]
  const b = (mat: Mat, u: number, h: number, d: number, w: number, height: number, depth: number, tint = 1) =>
    box(mat, ...at(u, h, d), depth, height, w, 0, tint)
  for (const [x0, x1, z0, z1] of garageWalls)
    box(siding, (x0 + x1) / 2, y + 1.12, (z0 + z1) / 2, x1 - x0, 2.82, z1 - z0)
  // The lined side walls get progressively darker behind the raised door.
  b(m.cast, 0, 1.14, -7.92, 6.08, 2.82, 0.04, 0.51)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 13; i++)
      b(m.cast, side * 3.03, 1.14, -0.43 - i * 0.6, 0.035, 2.82, 0.61, 1.06 - 0.045 * i)
  }
  b(siding, 0, 2.39, -0.11, 4.88, 0.28, 0.22)
  // Horizontal siding on both gables, with a wide opening on the east.
  for (const d of [0, -8.15]) {
    const outward = d === 0 ? 1 : -1
    for (let i = 0; i < 10; i++) {
      const w = 6.55 - i * 0.655
      b(siding, 0, 2.6 + i * 0.14, d - outward * 0.08, w, 0.142, 0.16)
      b(siding, 0, 2.54 + i * 0.14, d + outward * 0.01, w, 0.014, 0.022, 0.68)
    }
    for (let i = 1; i <= 18; i++) {
      if (d === 0 && i <= 16) {
        for (const s of [-1, 1]) b(siding, s * 2.845, i * 0.14, 0.012, 0.8, 0.016, 0.026, 0.68)
      } else b(siding, 0, i * 0.14, d + outward * 0.012, 6.48, 0.016, 0.026, 0.68)
    }
  }
  for (const s of [-1, 1]) {
    const pitch = -s * Math.atan(0.43)
    for (const [mat, d, depth] of [
      [roof, -4.075, 8.78],
      [m.white, 0.36, 0.11],
      [m.white, -8.51, 0.11],
    ] as const)
      add(
        new T.BoxGeometry(3.96, 0.14, depth).rotateZ(pitch).rotateY(Math.PI / 2),
        mat,
        at(s * 1.79, 3.18, d),
        1,
        2,
      )
    b(m.white, s * 3.58, 2.38, -4.075, 0.11, 0.17, 8.89)
    b(m.white, s * 2.45, 1.13, 0.039, 0.11, 2.34, 0.085)
    b(m.white, s * 3.21, 1.19, 0.037, 0.12, 2.64, 0.082)
    for (let i = 1; i <= 17; i++) b(siding, s * 3.26, i * 0.14, -4.075, 0.025, 0.016, 8.14, 0.68)
    // Galvanized tracks supporting the raised sectional door.
    b(m.iron, s * 2.51, 2.3, -1.59, 0.055, 0.064, 2.8)
    b(m.iron, s * 2.51, 1.16, -0.26, 0.055, 2.3, 0.06)
    for (let i = 0; i < 13; i++) b(timber, s * 2.99, 1.22, -0.5 - i * 0.6, 0.1, 2.68, 0.055)
  }
  b(m.white, 0, 2.28, 0.042, 4.97, 0.115, 0.086)
  b(roof, 0, 3.97, -4.075, 0.17, 0.09, 8.87)
  for (let i = 0; i < 4; i++) {
    b(m.white, 0, 2.34, -0.56 - i * 0.55, 4.93, 0.065, 0.538)
    b(m.iron, 0, 2.29, -0.56 - i * 0.55, 4.9, 0.033, 0.036)
  }
  for (let i = 0; i < 11; i++) b(timber, -2.93 + i * 0.586, 1.22, -7.86, 0.064, 2.68, 0.15)
  for (let i = 0; i < 10; i++) b(timber, 0, 2.55, -0.49 - i * 0.78, 6.17, 0.15, 0.08)
  b(timber, 0, 2.43, -3.12, 0.065, 0.06, 5.86)
  b(m.iron, 0, 2.33, -3.57, 0.32, 0.21, 0.51)
  b(m.iron, 0, 2.43, -5.75, 1.34, 0.09, 0.22)
  b(m.lamp, 0, 2.37, -5.75, 1.24, 0.04, 0.17)
  // A small tool rack on the rear wall.
  for (const h of [0.68, 1.25, 1.82]) b(timber, -1.49, h, -7.63, 2.25, 0.055, 0.45)
  for (const u of [-2.47, -0.51]) b(m.iron, u, 0.92, -7.52, 0.052, 1.94, 0.05)
  for (const u of [-1.97, -1.33, -0.82]) {
    b(m.pane, u, 0.89, -7.61, 0.42, 0.36, 0.39)
    b(m.iron, u, 1.08, -7.61, 0.45, 0.04, 0.41)
  }
}

function yard() {
  const rnd = randomSource(124)
  const green = material(0x94af52, 'ground'),
    dark = material(0x62813f, 'ground')
  for (const leaf of [green, dark]) {
    leaf.emissiveNode = null
    leaf.emissive.copy(leaf.color).multiplyScalar(0.12)
  }
  function leaves(x: number, y: number, z: number, radius: number, mat = green) {
    const g = new T.IcosahedronGeometry(radius, 1).scale(1, 0.81, 0.92).rotateY(rnd() * 6)
    add(g, mat, [x, y, z], 0.75 + rnd() * 0.6, 0.72)
  }
  for (let i = 0; i < 31; i++) {
    const z = 47.9 + i * 0.17
    const y = level(1860, z)
    leaves(1859.69, y + 0.49, z, 0.72, dark)
    for (let j = 0; j < 8; j++) {
      const angle = rnd() * Math.PI
      leaves(
        1859.72 + 0.5 * Math.sin(angle),
        y + 0.56 + 0.39 * Math.cos(angle),
        z + rnd() * 0.16,
        0.17 + rnd() * 0.14,
        rnd() < 0.3 ? dark : green,
      )
    }
  }
  // A continuous strip draped over the grade avoids gaps at the bends.
  function paving(mat: Mat, path: number[][], width: number) {
    const curve = new T.CatmullRomCurve3(path.map(([x, z]) => new T.Vector3(x, 0, z)))
    const segments = Math.ceil(curve.getLength() * 4)
    const g = new T.PlaneGeometry(1, 1, segments, 2)
    for (let i = 0; i <= segments; i++) {
      const p = curve.getPointAt(i / segments),
        t = curve.getTangentAt(i / segments)
      for (let row = 0; row < 3; row++) {
        const offset = ((row - 1) * width) / 2
        const x = p.x - t.z * offset,
          z = p.z + t.x * offset
        g.attributes.position.setXYZ(row * (segments + 1) + i, x, level(x, z) + 0.062, z)
      }
    }
    g.computeVertexNormals()
    add(g, mat, [0, 0, 0], 0.94, 2.7)
  }
  paving(
    m.paving,
    [
      [1859.6, 46],
      [1860.5, 46.3],
      [1861.6, 48.5],
      [1862.4, 49],
      [1866.1, 49],
    ],
    0.9,
  )
  // Widen the drive behind the house and continue the slab through the bay.
  const slab = new T.PlaneGeometry(1, 1, 85, 12)
  for (let i = 0; i <= 85; i++) {
    const x = 1823.9 + (i * (1866.1 - 1823.9)) / 85
    const blend = T.MathUtils.smoothstep(x, 1836.4, 1839.6)
    for (let j = 0; j <= 12; j++) {
      const z = T.MathUtils.lerp(42.08, 41.1, blend) + (j / 12) * T.MathUtils.lerp(6.64, 2.64, blend)
      slab.attributes.position.setXYZ(j * 86 + i, x, level(x, z) + 0.062, z)
    }
  }
  slab.computeVertexNormals()
  add(slab, m.cast, [0, 0, 0], 0.94, 2.7)
  for (const [x, z, r] of [
    [1864, 44.85, 0.37],
    [1863, 54.32, 0.21],
  ]) {
    const y = level(x, z)
    rail(m.bark, [x, y - 0.3, z], [x, y + 4, z], r, r * 0.74)
    for (let i = 0; i < 10; i++) {
      const angle = i * 2.4,
        reach = r * (5 + rnd() * 4)
      const tip: Point = [x + reach * Math.cos(angle), y + 6.7 + rnd() * 3.3, z + reach * Math.sin(angle)]
      rail(m.bark, [x, y + 2.6 + i * 0.15, z], tip, r * 0.41, 0.052)
      leaves(...tip, 1.3 + 3 * r, r > 0.3 ? green : dark)
    }
  }
}
