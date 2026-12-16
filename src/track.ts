import * as T from 'three/webgpu'
import { m, material, add, rail, box, type Point } from './builder'
import { lettering } from './lettering'
import { randomSource } from './site'
import { fwidth, positionGeometry, smoothstep } from 'three/tsl'
import { turfBlades, turfMaterial, type Turf } from './turf'

const pi = Math.PI,
  L = 39.6
const pose = (theta: number, side: number, r: number): Point => [
  side * L + Math.cos(theta) * r,
  0.064,
  Math.sin(theta) * r,
]
// Keep paint, actual blades and the infield mesh in one coordinate frame.
// The painted edges are filtered over the projected pixel footprint, so a
// distant touchline never fights with a second almost-coplanar surface.
const pitch = { length: 53.47, width: 33.81, boxEnd: 36.99, boxWidth: 20.15, circle: 9.145 }
function markings() {
  const { length, width, boxEnd, boxWidth, circle } = pitch
  const p = positionGeometry.xz.abs()
  const line = (offset: T.Node<'float'>, half = 0.046) => {
    const edge = fwidth(offset).mul(0.6).max(0.001)
    return smoothstep(edge.negate(), edge, offset.add(half)).sub(
      smoothstep(edge.negate(), edge, offset.sub(half)),
    )
  }
  const across = line(p.x.sub(length)).max(line(p.x, 0.045)).mul(p.y.lessThanEqual(width).select(1, 0))
  const along = line(p.y.sub(width)).mul(p.x.lessThanEqual(length).select(1, 0))
  const end = line(p.x.sub(boxEnd)).mul(p.y.lessThanEqual(boxWidth).select(1, 0))
  const sides = line(p.y.sub(boxWidth), 0.045).mul(
    p.x.greaterThanEqual(boxEnd).and(p.x.lessThanEqual(length)).select(1, 0),
  )
  return across
    .max(along)
    .max(end)
    .max(sides)
    .max(line(p.length().sub(circle), 0.055))
}

export function infield(group: T.Group) {
  const y = 0.035,
    radius = 39.23
  const path = new T.Shape()
  path.absarc(L, 0, radius, -pi / 2, pi / 2, false)
  path.absarc(-L, 0, radius, pi / 2, (3 * pi) / 2, false)
  path.closePath()
  const style: Turf = {
    y,
    stripeWidth: 4.27,
    cut: 0.061,
    contains(x, z) {
      const beyond = Math.max(Math.abs(x) - L, 0)
      return beyond * beyond + z * z < 39.118 * 39.118
    },
    painted(x, z) {
      const u = Math.abs(x),
        v = Math.abs(z)
      const { length, width, boxEnd, boxWidth, circle } = pitch
      return (
        (v <= width && (u < 0.045 || Math.abs(u - length) < 0.046)) ||
        (u <= length && Math.abs(v - width) < 0.046) ||
        (v <= boxWidth && Math.abs(u - boxEnd) < 0.046) ||
        (u >= boxEnd && u <= length && Math.abs(v - boxWidth) < 0.045) ||
        Math.abs(Math.sqrt(u * u + v * v) - circle) < 0.055
      )
    },
  }
  const grass = new T.Mesh(new T.ShapeGeometry(path, 48).rotateX(-pi / 2), turfMaterial(style, markings()))
  grass.position.y = y
  grass.name = 'Armstrong • mown soccer pitch'
  grass.receiveShadow = true
  group.add(grass)
  return turfBlades(group, style)
}

export function track() {
  const random = randomSource(1951)
  const sign = lettering()
  const dirt = material(0x988578, 'soil', 0.97, 0, 0.37)
  const red = material(0x9e1324),
    ivory = material(0xfdfbf1),
    metal = material(0xb9b7ad, '', 0.46, 0.55)
  const paint = material(0xb8b395),
    crease = material(0x65594e)
  // Concentric strips share boundaries all the way around both turns.
  function strip(r: number, R: number, y: number, mat: typeof dirt, tint = 1) {
    const data: number[] = [],
      uv: number[] = [],
      indices: number[] = []
    for (const side of [1, -1]) {
      for (let i = 0; i <= 96; i++) {
        const a = pi * (i / 96 - side * 0.5)
        for (const radius of [r, R]) {
          const [x, , z] = pose(a, side, radius)
          data.push(x, y, z)
          uv.push(x / 4, z / 4)
        }
      }
    }
    const n = data.length / 3
    for (let j = 0; j < n; j += 2) {
      const i = (j + 2) % n
      indices.push(j, i, j + 1, i, i + 1, j + 1)
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(data, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setIndex(indices)
    g.computeVertexNormals()
    add(g, mat, [0, 0, 0], tint, 1, false)
  }
  strip(39.16, 39.46, 0.07, m.cast, 0.83)
  strip(39.45, 49.23, 0.065, dirt)
  strip(49.23, 52.1, 0.052, m.street, 0.63)
  for (const end of [-1, 1]) {
    box(dirt, 0, 0.035, end * 49.62, 95, 0.048, 4.1, 0, 0.91, 0, 4)
  }
  // Parallel compacted lines, with brighter, brushed patches at pit level.
  for (let i = 0; i < 22; i++) {
    const r = 39.57 + random() * 8.9
    strip(r, r + 0.015 + random() * 0.092, 0.066 + i * 0.00009, dirt, 0.72 + random() * 0.46)
  }
  for (const dir of [-1, 1]) {
    for (let j = 0; j < 16; j++) {
      const x = (j - 7.5) * 5.53
      if (dir === 1 && Math.abs(x) < 5) continue
      const z = dir * 50.64
      box(crease, x, 0.1, z, 5.3, 0.072, 2.05)
      for (const side of [-1, 1]) box(ivory, x + side * 2.52, 0.14, z, 0.053, 0.02, 2.31)
      const num = dir > 0 ? j + 1 : 32 - j
      const color = [red, metal, m.iron, ivory][j % 4]
      box(color, x + 0.62, 0.42, z, 1.44, 0.61, 0.67, 0.018)
      box(ivory, x + 0.62, 0.747, z, 1.49, 0.075, 0.72)
      rail(m.iron, [x - 1.94, 0.06, z], [x - 1.94, 2.5, z], 0.024)
      box(ivory, x - 1.94, 2.34, z, 0.68, 0.49, 0.052)
      sign(String(num), x - 1.94, 2.34, z - dir * 0.033, 0.623, 0.437, dir > 0 ? pi : 0, '#f6f2e9', '#171b22')
      for (let b = 0; b < 5; b++) {
        const u = x + 0.15 + b * 0.16
        rail(b % 2 ? red : ivory, [u, 0.78, z], [u, 0.99, z], 0.042, 0.039, 7)
        rail(m.iron, [u, 0.99, z], [u, 1.038, z], 0.021)
      }
    }
  }
  // Rail panels carry event and sponsor marks on both bends.
  for (const side of [-1, 1])
    for (let i = 0; i < 32; i++) {
      const a = ((i + 0.5) * pi) / 32 - (side * pi) / 2
      const [x, , z] = pose(a, side, 49.79)
      const yaw = -a - pi / 2
      box(ivory, x, 0.708, z, 4.91, 1.29, 0.097, 0, 1, yaw)
      const names = ['LITTLE 500', 'INDIANA', 'IU BOOKSTORE', 'IU   •   IUSF', 'GO HOOSIERS']
      sign(
        names[i % 5],
        x - 0.061 * Math.cos(a),
        0.71,
        z - 0.061 * Math.sin(a),
        4.43,
        0.84,
        yaw,
        i % 4 ? '#fffdf1' : '#921728',
        i % 4 ? '#991429' : '#fff8ef',
      )
      rail(m.iron, [x, 0.03, z], [x, 1.51, z], 0.035)
    }
  // Trussed finish line, tension stays, stage and timing tent.
  for (const z of [38.15, 50.8]) {
    for (const a of [-0.19, 0.19])
      for (const b of [-0.19, 0.19]) rail(metal, [a, 0, z + b], [a, 5.6, z + b], 0.038)
    for (let j = 0; j < 12; j++)
      for (const a of [-0.19, 0.19]) {
        const v = j % 2 ? 0.19 : -0.19
        rail(metal, [a, j * 0.46, z + v], [a, (j + 1) * 0.46, z - v], 0.024)
      }
    for (const x of [-2.6, 2.6]) rail(paint, [0, 4.94, z], [x, 0.06, z], 0.022)
  }
  for (const x of [-0.2, 0.2]) {
    for (const y of [5, 5.58]) rail(metal, [x, y, 37.94], [x, y, 51.03], 0.036)
    for (let j = 0; j < 24; j++)
      rail(
        metal,
        [x, 5 + (j % 2) * 0.58, 37.94 + 0.545 * j],
        [x, 5.58 - (j % 2) * 0.58, 37.94 + 0.545 * (j + 1)],
        0.018,
      )
    const yaw = (Math.sign(x) * pi) / 2
    for (const z of [40.35, 48.53])
      sign(z > 44 ? 'START' : 'FINISH', x * 1.22, 5.29, z, 2.2, 0.57, yaw, '#24232a')
    sign('IU  STUDENT  FOUNDATION', x * 1.22, 5.46, 44.44, 5.99, 0.24, yaw, '#f1efe9', '#7e1927')
    sign('LITTLE   500', x * 1.22, 5.141, 44.44, 5.99, 0.4, yaw, '#f1efe9', '#9e1029')
  }
  box(ivory, 0, 0.074, 44.7, 0.126, 0.012, 11.37)
  box(m.iron, -7.6, 0.64, 33.71, 9.46, 1.23, 6.1)
  sign('LITTLE 500', -7.6, 0.64, 36.78, 6.41, 0.94, 0)
  for (const [x, z, h] of [
    [-7.7, 32.1, 1.22],
    [-17.45, 32, 0],
    [-22.05, 32, 0],
    [32, -32, 0],
    [36.6, -32, 0],
  ]) {
    for (const a of [-2, 2])
      for (const b of [-2, 2]) rail(metal, [x + a, h, z + b], [x + a, h + 2.46, z + b], 0.042)
    box(ivory, x, h + 2.42, z, 4.27, 0.33, 4.27)
    add(new T.ConeGeometry(3.03, 1.57, 4).rotateY(pi / 4), ivory, [x, h + 3.35, z])
    box(m.iron, x, h + 0.79, z + 1, 3.25, 0.09, 0.85)
    for (const a of [-1, 1]) box(m.iron, x + a, h + 0.38, z + 1, 0.09, 0.75, 0.61)
  }
}
