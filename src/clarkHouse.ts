import * as T from 'three/webgpu'
import { add, m, material, rail, type Point, type Mat } from './builder'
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
  paving(
    m.cast,
    [
      [1832, 43.15],
      [1840, 42.42],
      [1866.1, 42.42],
    ],
    2.64,
  )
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
