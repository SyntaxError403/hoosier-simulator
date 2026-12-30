import * as T from 'three/webgpu'
import { m, box, add, rail, material, rng, type Mat, type Point } from './builder'
import { level, beds, clamp } from './site'
import { studentTower } from './clockRoof'
export const plazaLights: T.Vector3[] = []
const paint = material(0xe7e3ce, 'limestone', 0.94, 0, 0.32)
function patch(
  mat: Mat,
  x: number,
  z: number,
  x2: number,
  z2: number,
  size: number,
  step = 1,
  lift = 0,
  along = 0,
) {
  const nx = Math.ceil((x2 - x) / step),
    nz = Math.ceil((z2 - z) / step)
  const g = new T.PlaneGeometry(x2 - x, z2 - z, nx, nz)
    .toNonIndexed()
    .rotateX(-Math.PI * 0.5)
    .translate((x + x2) / 2, 0, (z + z2) / 2)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i),
      b = p.getZ(i) + along * (a - x)
    p.setXYZ(i, a, level(a, b) + lift, b)
    g.attributes.uv.setXY(i, a / size, b / size)
  }
  g.computeVertexNormals()
  add(g, mat, [0, 0, 0], 1, size, false)
  const out = g.attributes.color
  if (out)
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i),
        v = Math.abs(p.getZ(i))
      const dx = Math.min(
        Math.max(0, Math.abs(u + 8.6) - 5.4),
        Math.max(0, Math.abs(u - 10.73) - 6.73),
        Math.max(0, Math.abs(u - 22.8) - 1.68),
      )
      const bedDist = Math.hypot(dx, Math.max(0, Math.abs(v - 3.72) - 1.51))
      const wallDist = Math.hypot(Math.max(0, Math.abs(u) - 0.93), Math.max(0, Math.abs(v - 3.62) - 0.94))
      const occ = 1 - 0.65 * Math.exp(-3 * bedDist) - 0.68 * Math.exp(-3 * wallDist)
      const tone =
        clamp(occ, 0.25, 1) *
        (0.87 + 0.073 * Math.sin(u * 1.64 + Math.cos(v * 3.43)) + 0.05 * Math.sin(u * 8.3 + v * 3.2))
      out.setXYZ(i, tone, tone, tone)
    }
}
export function plaza() {
  patch(m.brick, -20, 29.8, -8.2, 33.14, 2.54, 0.45, 0.03)
  patch(m.brick, 27, -31, 31, -8, 2.54, 0.45, 0.03)
  patch(m.lawn, -17, 16, 27, 23, 3.5, 0.62, 0.01)
  patch(m.street, -33, -75, -23, 75, 7.3, 0.65)
  // Service parking flanking the Von Lee loop. Leave the diagonal path
  // from the alley to Indiana free of vehicles and planting.
  patch(m.street,-74.15,-35.1,-64.15,-24.17,5.94,.43,.054)
  patch(m.street,-46.95,-43.06,-38.85,-29.93,5.94,.43,.054)
  patch(m.paving,-57.7,-18.46,-54.42,-9.29,9.6,.4,.043)
  patch(m.street, -201, -4.45, -33, 4.45, 7.3, 0.78)
  patch(m.brick, -23, -16, 28, 16, 2.53, 0.32)
  for (const d of [-1, 1]) {
    patch(m.brick, -23, d < 0 ? -75 : 16, -19, d < 0 ? -16 : 75, 2.34, 0.84)
    // Butt the Indiana walk against the Kirkwood brick. A shared half-metre
    // grid gives both surfaces identical heights along the sloping joint.
    const joint = d < 0 ? -12.6 : 10.82
    const spacing = 0.5
    patch(m.brick, -201, d < 0 ? joint : 4.45, -33, d < 0 ? -4.45 : joint, 2.34, spacing)
    patch(m.paving, -38.5, d < 0 ? -75 : joint, -33, d < 0 ? joint : 75, 9.6, spacing)
    for (let i = 0; i < 8; i++)
      patch(paint, -32.18 + i * 1.06, d * 6.15 - 0.88, -31.57 + i * 1.06, d * 6.15 + 0.88, 1.7, 0.3, 0.017)
    for (const x of [-33, -23]) {
      for (let j = 0; j < 54; j++) {
        const z = d * (7.9 + j * 1.03)
        box(m.cast, x, level(x, z) + 0.036, z, 0.268, 0.214, 1.021, 0.011, 0.93)
      }
    }
    // Grass verges beside the planted plaza.
    patch(m.lawn, -18.85, d < 0 ? -16 : 8.74, -0.68, d < 0 ? -8.74 : 16, 3.5, 0.85, 0.046)
    patch(m.lawn, 1, d < 0 ? -16 : 8.66, 28, d < 0 ? -8.66 : 16, 3.5, 0.85, 0.049)
    for (let j = 0; j < 16; j++) {
      const x = -18.45 + j * 1.134,
        z = d * 8.74
      box(m.stone, x, level(x, z) + 0.052, z, 1.138, 0.177, 0.213, 0.009)
    }
  }
  patch(paint, -201, -0.045, -35, 0.045, 3, 1, 0.023)
  // Stone curb and tactile warning panels at the dropped crossing.
  for (const z of [-6.12, 6.12])
    for (const x of [-33.53, -22.5]) {
      patch(m.cast, x - 0.47, z - 1.13, x + 0.47, z + 1.13, 1.92, 0.12, 0.013)
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 20; j++) {
          const u = x - 0.24 + i * 0.067,
            v = z - 0.67 + j * 0.067
          add(new T.CylinderGeometry(0.012, 0.02, 0.009, 6), m.brass, [u, level(u, v) + 0.023, v], 0.58)
        }
    }
  for (const z of [-6.94, 6.94]) patch(m.cast, -201, z - 0.19, -34, z + 0.19, 2, 0.43, 0.014)
  for (const z of [-4.5, 4.5]) patch(m.cast, -201, z - 0.105, -34, z + 0.105, 2, 0.52, 0.023)
  for (const x of [-37.8, -51.3, -62.17])
    for (const s of [-1, 1]) {
      const z = 4.11 * s
      box(m.iron, x, level(x, z) + 0.016, z, 0.73, 0.031, 0.45)
      for (let i = 0; i < 10; i++)
        box(m.cast, x - 0.33 + i * 0.075, level(x, z) + 0.035, z, 0.027, 0.018, 0.43, 0, 0.53)
    }
  for (let j = 0; j < 16; j++) patch(paint, -28.1, -70 + 9 * j, -27.985, -66.5 + 9 * j, 3, 1, 0.02)
  for (const poly of beds) {
    let g = new T.ShapeGeometry(new T.Shape(poly.map(([x, z]) => new T.Vector2(x, -z)))).rotateX(-Math.PI / 2)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) p.setY(i, level(p.getX(i), p.getZ(i)) + 0.285)
    g.computeVertexNormals()
    add(g, m.earth, [0, 0, 0], 0.72, 0.97)
    poly.forEach(([x, z], i) => {
      const [a, b] = poly[(i + 1) % poly.length],
        len = Math.hypot(a - x, b - z),
        n = Math.ceil(len / 1.32)
      for (let k = 0; k < n; k++) {
        const u = (k + 0.5) / n,
          X = x + u * (a - x),
          Z = z + u * (b - z)
        box(
          m.stone,
          X,
          level(X, Z) + 0.146,
          Z,
          len / n + 0.007,
          0.443,
          0.244,
          0.011,
          0.92 + rng() * 0.11,
          -Math.atan2(b - z, a - x),
        )
      }
    })
  }
  for (const z of [-6.18, 0, 6.18]) patch(m.cast, -1.11, z - 1.34, 1.11, z + 1.34, 2, 0.45, 0.027)
}
import { glazed, carmichael, campusFronts, kirkwood, intersectionSigns } from './facades'
function windowBay(x: number, y: number, z: number, width: number, height: number, rot: number) {
  const put = (mat: Mat, a: number, b: number, c: number, w: number, h: number, d: number, tint = 1) =>
    box(
      mat,
      x + a * Math.cos(rot) + c * Math.sin(rot),
      y + b,
      z - a * Math.sin(rot) + c * Math.cos(rot),
      w,
      h,
      d,
      0,
      tint,
      rot,
    )
  glazed(x, y, z, width, height, rot)
  for (const sign of [-1, 1]) {
    put(m.stone, sign * width * 0.5, 0, 0.095, 0.14, height + 0.28, 0.31)
    put(m.stone, 0, sign * height * 0.5, 0.116, width + 0.43, 0.18, 0.37)
    put(m.iron, 0, 0.19 * height * sign, 0.113, width, 0.045, 0.058)
  }
  put(m.stone, 0, 0, 0.127, 0.09, height, 0.08)
  put(m.stone, 0, -height * 0.212, 0.136, width, 0.07, 0.15)
}
function hall(x: number, z: number, w: number, d: number, H: number, face: number) {
  const base = level(x, z) - 0.96,
    y = base + H,
    pitch = 5.9
  box(m.rough, x, base + H / 2, z, w, H, d, 0, 0.82, 0, 3.3)
  for (const [a, b] of [
    [1, 0.48],
    [1.42, 0.126],
    [H - 0.32, 0.34],
    [H, 0.25],
    [H - 4.4, 0.21],
    [H - 8.3, 0.19],
  ])
    box(m.stone, x, base + a, z, w + 0.42, b, d + 0.42, 0.018)
  for (let i = 0; i < 10; i++)
    for (const side of [-1, 1])
      for (const f of [-1, 1])
        box(
          m.stone,
          x + side * (w / 2 - 0.27),
          base + ((i + 0.5) * H) / 10,
          z + f * (d / 2 - 0.23),
          0.87,
          H / 10 - 0.018,
          0.73,
          0,
          0.84 + rng() * 0.2,
        )
  for (const side of [-1, 1])
    for (let j = 0; j < 3; j++) {
      const n = Math.floor(w / 3.55),
        nz = Math.floor(d / 3.9)
      for (let i = 0; i < n; i++)
        windowBay(
          x + ((i + 0.5 - n / 2) * (w - 1)) / n,
          y - 2.51 - j * 4.05,
          z + (side * d) / 2,
          1.73,
          2.59,
          side === 1 ? 0 : Math.PI,
        )
      for (let i = 0; i < nz; i++)
        windowBay(
          x + (side * w) / 2,
          y - 2.51 - j * 4.05,
          z + ((i + 0.5 - nz / 2) * (d - 1)) / nz,
          1.9,
          2.62,
          (side * Math.PI) / 2,
        )
    }
  const tri = new T.Shape([new T.Vector2(-w / 2, 0), new T.Vector2(w / 2, 0), new T.Vector2(0, pitch)])
  add(new T.ExtrudeGeometry(tri, { depth: d, bevelEnabled: false }), m.rough, [x, y, z - d / 2], 0.86, 3.3)
  const slope = Math.atan2(pitch, w / 2)
  for (const a of [-1, 1]) {
    const length = Math.hypot(w / 2, pitch)
    add(
      new T.BoxGeometry(length + 0.65, 0.29, d + 1).rotateZ(-a * slope),
      m.roof,
      [x + (w * a) / 4, y + pitch * 0.5 + 0.19, z],
      1,
      5.76,
    )
    for (let i = 0; i < 32; i++) {
      const A = (i + 0.25) / 32
      box(m.roof, x + a * A * w * 0.5, y + (1 - A) * pitch + 0.36, z, 0.08, 0.08, d + 0.86, 0, 0.62)
    }
    const g = new T.BoxGeometry(length + 0.84, 0.28, 0.43).rotateZ(-a * slope)
    add(g, m.stone, [x + a * w * 0.25, y + pitch / 2 + 0.24, z + face * (d * 0.5 + 0.43)])
  }
  windowBay(x, y + 1.62, z + (face * d) / 2, 1.5, 2.13, face > 0 ? 0 : Math.PI)
}
export function surroundings(_scene?: T.Scene) {
  carmichael()
  intersectionSigns()
  hall(0.68, -29, 20, 28, 14.9, 1)
  franklin()
  campusLights()
  campusFronts()
  hall(95, -68.5, 53, 43, 15.7, 1)
  studentTower()
  kirkwood()
  for (let i = 0; i < 6; i++)
    for (const s of [-1, 1]) {
      if (i === 2 && s < 0) continue
      const x = -49 - i * 17,
        z = 5 * s,
        y = level(x, z)
      rail(m.iron, [x, y, z], [x, y + 4.4, z], 0.117, 0.065, 14)
      rail(m.iron, [x, y, z], [x, y + 0.7, z], 0.24, 0.174, 14)
      rail(m.iron, [x, y + 4.38, z], [x, y + 4.7, z], 0.06, 0.245, 12)
      plazaLights.push(new T.Vector3(x, y + 4.88, z))
      add(new T.SphereGeometry(0.249, 16, 12), m.lamp, [x, y + 4.88, z])
    }
}

function franklin() {
  // South gable, canted stone bay and recessed mullions. Approximate dimensions from the photo and roof returns.
  const y = level(0, -14),
    z = -14.69
  const stone = m.stone
  for (const i of [-1, 1]) {
    box(stone, 0.6 + 9.04 * i, y + 6.96, z - 0.12, 1.77, 14.2, 1.28, 0.03)
    box(stone, 0.6 + 8.2 * i, y + 7.12, z - 0.02, 0.55, 14.43, 0.85, 0.02)
    for (const h of [3.01, 4.37, 10.25, 13.9, 14.26]) box(stone, 0.6 + 8.8 * i, y + h, z, 2.33, 0.23, 1.49, 0.012)
  }
  box(m.rough, 0.6, y + 6.68, z - 0.172, 16.28, 13.65, 0.71, 0, 0.91, 0, 2.9)
  for (const h of [0.46, 3.4, 3.93, 9.71, 10.23])
    box(stone, 0.6, y + h, z, 17.9, h === 3.4 ? 0.32 : 0.145, 1.06, 0.012)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = 0.6 + side * (3.9 + i * 1.5)
      windowBay(x, y + 1.85, z + 0.239, 1.09, 2.14, 0)
      windowBay(x, y + 6.82, z + 0.239, 1.21, 3.92, 0)
      windowBay(x, y + 11.86, z + 0.239, 1.11, 2.53, 0)
    }
  }
  for (let i = 0; i < 4; i++) windowBay(0.6 + (i - 1.5) * 1.41, y + 11.97, z + 0.3, 1.11, 2.79, 0)
  for (let i = 0; i < 3; i++) {
    const a = (i - 1) * 0.675,
      x = 0.6 + Math.sin(a) * 3.15,
      cz = z - 1.29 + Math.cos(a) * 3.15
    box(m.rough, x, y + 5.11, cz, 2.32, 10.2, 0.66, 0.01, 0.82, a)
    for (const h of [1.16, 3.58, 3.8, 4.35, 8.91, 9.9, 10.21])
      box(stone, x, y + h, cz, 2.57, 0.16, 1.22, 0.014, 1, a)
    for (const h of [2.38, 6.75]) {
      const dx = x + 0.368 * Math.sin(a),
        dz = cz + 0.368 * Math.cos(a)
      windowBay(dx, y + h, dz, 1.82, h < 3 ? 1.91 : 4.05, a)
      for (const k of [-1, 1]) {
        const vx = dx + k * 0.462 * Math.cos(a),
          vz = dz - k * 0.462 * Math.sin(a)
        box(stone, vx, y + h, vz, 0.093, h < 3 ? 2.05 : 4.1, 0.27, 0.008, 1, a)
      }
    }
  }
  for (const side of [-1, 1]) {
    const a = -side * Math.atan2(5.9, 10)
    add(new T.BoxGeometry(11.94, 0.395, 0.714).rotateZ(a), stone, [0.68 + 5 * side, y + 17.375, z - 0.212])
  }
  box(stone, 0.68, y + 20.12, z - 0.48, 1.32, 2.09, 1.43, 0.04)
  box(stone, 0.68, y + 21.13, z - 0.48, 1.54, 0.19, 1.63, 0.02)
}

function campusLights() {
  rail(m.iron, [22, level(22, -10.7), -10.7], [22, 14.8, -10.7], 0.066, 0.026, 14)
  box(m.stone, 22, level(22, -10.7) + 0.24, -10.7, 0.73, 0.52, 0.73, 0.033)
  for (const [x, z, sign] of [
    [2.32, -7.72, 1],
    [19.72, -8.14, 1],
    [26.4, 7.26, -1],
    [34, -5.57, 1],
    [39, 7.08, -1],
  ]) {
    const y = level(x, z)
    const metal = m.iron
    rail(metal, [x, y, z], [x, y + 4.5, z], 0.085, 0.054, 14)
    for (const [h, r, w] of [
      [0.12, 0.17, 0.22],
      [0.73, 0.118, 0.13],
      [3.29, 0.094, 0.11],
      [4.21, 0.108, 0.19],
      [4.41, 0.085, 0.16],
    ]) {
      rail(metal, [x, y + h - w * 0.5, z], [x, y + h + w * 0.5, z], r, r * 0.84, 12)
    }
    const tip = z + 1.04 * sign
    const line = (pts: number[][], r: number) => {
      const c = new T.CatmullRomCurve3(pts.map(([a, b]) => new T.Vector3(x, y + b, z + a * sign)))
      add(new T.TubeGeometry(c, 24, r, 7, false), metal)
    }
    line(
      [
        [0, 3.44],
        [0.09, 3.94],
        [0.44, 4.24],
        [0.84, 4.22],
        [1.04, 3.86],
        [1.04, 3.67],
      ],
      0.037,
    )
    line(
      [
        [0, 3.84],
        [0.62, 3.84],
        [0.76, 3.96],
        [0.62, 4.04],
        [0.55, 3.96],
      ],
      0.015,
    )
    line(
      [
        [0.46, 3.84],
        [0.34, 3.69],
        [0.42, 3.57],
        [0.51, 3.66],
      ],
      0.015,
    )
    rail(metal, [x, y + 3.59, tip], [x, y + 3.8, tip], 0.347, 0.087, 18)
    plazaLights.push(new T.Vector3(x, y + 3.516, tip))
    add(new T.SphereGeometry(0.249, 18, 14).scale(1, 1.22, 1), m.lamp, [x, y + 3.516, tip])
    rail(metal, [x, y + 3.14, tip], [x, y + 3.26, tip], 0.017, 0.111, 14)
  }
}
