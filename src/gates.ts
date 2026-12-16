import * as T from 'three/webgpu'
import { box, rail, m, carve, rng, add, type Point } from './builder'
import { level } from './site'
import { gatePlaque } from './facades'

// A two-centred pointed arch in the local (horizontal, elevation) plane.
function arc(w: number, base: number, rise: number) {
  const center = (rise * rise - w * w) / (2 * w),
    radius = w + center
  const a = Math.acos(center / radius)
  const v: T.Vector2[] = []
  for (let i = 0; i <= 32; i++) {
    const t = (a * i) / 32
    v.push(new T.Vector2(center - radius * Math.cos(t), base + radius * Math.sin(t)))
  }
  return [
    ...v,
    ...v
      .slice(0, -1)
      .reverse()
      .map((p) => new T.Vector2(-p.x, p.y)),
  ]
}
function band(w: number, h: number, r: number, t: number, leg = 0) {
  const a = arc(w, h, r),
    b = arc(w + t, h, r + t * 1.06)
  if (leg)
    for (const [p, k] of [
      [a, w],
      [b, w + t],
    ] as const) {
      p.unshift(new T.Vector2(-k, h - leg))
      p.push(new T.Vector2(k, h - leg))
    }
  return new T.Shape([...a, ...b.reverse()])
}
function lamp(x: number, z: number, sign: number) {
  const y = 2.54
  box(m.iron, x, y - 0.22, z, 0.08, 0.45, 0.135, 0.015)
  for (const s of [-1, 1])
    rail(m.brass, [x, y - 0.22 + 0.15 * s, z], [x + 0.065 * sign, y - 0.22 + 0.15 * s, z], 0.019)
  const outer = x + sign * 0.47
  rail(m.iron, [x, y - 0.15, z], [outer, y - 0.15, z], 0.027)
  const swan = new T.CatmullRomCurve3(
    [
      [x, y - 0.36, z],
      [outer, y - 0.15, z],
      [outer, y + 0.02, z],
    ].map((p) => new T.Vector3(...p)),
  )
  add(new T.TubeGeometry(swan, 14, 0.018, 7, false), m.iron)
  for (const [offset, r0, r1, length] of [
    [-0.15, 0.027, 0.083, 0.1],
    [-0.05, 0.083, 0.055, 0.08],
    [0.03, 0.055, 0.114, 0.11],
    [0.14, 0.118, 0.118, 0.042],
    [0.182, 0.1, 0.192, 0.39],
    [0.572, 0.205, 0.205, 0.046],
    [0.618, 0.226, 0.082, 0.134],
    [0.752, 0.092, 0.04, 0.064],
    [0.816, 0.043, 0.064, 0.085],
    [0.901, 0.064, 0.002, 0.099],
  ]) {
    rail(offset === 0.182 ? m.lamp : m.iron, [outer, y + offset, z], [outer, y + offset + length, z], r0, r1, 6)
  }
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    rail(
      m.iron,
      [outer + 0.103 * Math.sin(a), y + 0.17, z + 0.103 * Math.cos(a)],
      [outer + 0.198 * Math.sin(a), y + 0.589, z + 0.198 * Math.cos(a)],
      0.013,
      0.016,
      6,
    )
  }
}
function spire(z: number) {
  const collar = (y: number, h: number, d: number) => box(m.stone, 0, y + h / 2, z, d, h, d, 0.013)
  collar(4.49, 0.06, 1.64)
  collar(4.55, 0.12, 1.69)
  collar(4.67, 0.06, 1.78)
  collar(4.73, 0.12, 1.76)
  const p = new T.Shape()
  const pts = arc(0.293, 1.165, 0.486)
  p.moveTo(-0.7, 0)
  p.lineTo(-0.293, 0)
  for (const a of pts) p.lineTo(a.x, a.y)
  p.lineTo(0.293, 0)
  p.lineTo(0.7, 0)
  p.lineTo(0.7, 1.82)
  p.lineTo(-0.7, 1.82)
  p.closePath()
  box(m.stone, 0, 5.77, z, 1.154, 1.85, 1.154, 0, 0.68)
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2
    carve(p, 0.124, Math.cos(a) * 0.639, 4.84, z - Math.sin(a) * 0.639, m.stone, 0.01, 1, a)
    carve(
      band(0.297, 1.165, 0.486, 0.065, 1.16),
      0.035,
      Math.cos(a) * 0.705,
      4.84,
      z - Math.sin(a) * 0.705,
      m.stone,
      0.007,
      1,
      a,
    )
    for (const d of [-1, 1])
      box(
        m.stone,
        Math.cos(a) * 0.676 + Math.sin(a) * d * 0.603,
        5.6,
        z - Math.sin(a) * 0.676 + Math.cos(a) * d * 0.603,
        0.175,
        1.52,
        0.143,
        0.013,
        1,
        a,
      )
  }
  collar(6.66, 0.09, 1.53)
  collar(6.75, 0.085, 1.64)
  collar(6.835, 0.105, 1.73)
  for (let i = 0; i < 3; i++) {
    const w = 0.817 - i * 0.182,
      y = 6.94 + i * 0.239
    const g = new T.CylinderGeometry((w - 0.194) * Math.SQRT2, w * Math.SQRT2, 0.24, 4).rotateY(Math.PI / 4)
    add(g, m.stone, [0, y + 0.12, z])
    collar(y + 0.218, 0.046, (w - 0.167) * 2)
  }
  collar(7.654, 0.082, 0.548)
  rail(m.stone, [0, 7.72, z], [0, 8.215, z], 0.13, 0.064, 12)
  for (const d of [-1, 1]) {
    for (const a of [0, Math.PI / 2]) {
      const g = new T.CatmullRomCurve3(
        [
          [0, 7.78],
          [0.109, 7.91],
          [0.204, 7.99],
          [0.25, 7.937],
          [0.215, 7.9],
        ].map(([v, y]) => new T.Vector3(d * Math.sin(a) * v, y, z + d * Math.cos(a) * v)),
      )
      add(new T.TubeGeometry(g, 14, 0.046, 8, false), m.stone)
    }
  }
  add(new T.SphereGeometry(0.104, 16, 10).scale(1, 1.34, 1), m.stone, [0, 8.229, z])
}
export function gates() {
  for (const s of [-1, 1]) {
    const z = 3.62 * s
    // Individual ashlar courses and corner bevels. Narrow recessed core keeps the joints closed.
    box(m.stone, 0, 2.2, z, 1.498, 4.52, 1.498, 0, 0.53)
    box(m.stone, 0, 0.098, z, 1.91, 0.37, 1.91, 0.026, 0.85)
    box(m.stone, 0, 0.312, z, 1.813, 0.067, 1.813, 0.012)
    for (let i = 0; i < 15; i++) {
      const y = 0.346 + i * 0.277
      const split = i % 3 === 0 ? 0.7 + rng() * 0.38 : 1.56
      box(m.stone, 0, y + 0.137, z - 0.78 + split / 2, 1.56, 0.274, split, 0.006, 0.89 + rng() * 0.14)
      if (split < 1.56)
        box(m.stone, 0, y + 0.137, z + split / 2 + 0.001, 1.56, 0.274, 1.556 - split, 0.006, 0.9 + rng() * 0.13)
    }
    spire(z)
    for (const k of [-1, 1]) lamp(k * 0.806, z, k)
    gatePlaque(s, z)
    const mid = s * 5.91
    const path = new T.Shape()
    path.moveTo(-1.66, -0.12)
    path.lineTo(-1.105, -0.12)
    for (const p of arc(1.105, 1.89, 1.51)) path.lineTo(p.x, p.y)
    path.lineTo(1.105, -0.12)
    path.lineTo(1.66, -0.12)
    path.lineTo(1.66, 4.17)
    path.lineTo(-1.66, 4.17)
    path.closePath()
    carve(path, 0.815, 0, 0, mid)
    for (let i = 0; i < 4; i++) {
      carve(
        band(1.106 + 0.064 * i, 1.89, 1.51, 0.063, i < 2 ? 1.96 : 0),
        0.875 + 0.055 * i,
        0,
        0,
        mid,
        m.stone,
        0.011,
        0.96,
      )
    }
    for (const d of [-1, 1]) box(m.stone, 0, 1.887, mid + d * 1.315, 1.12, 0.084, 0.185, 0.014)
    for (let i = 0; i < 8; i++) box(m.stone, 0, 4.04, mid - 1.46 + i * 0.416, 1.047, 0.152, 0.263, 0.009)
    box(m.stone, 0, 4.21, mid, 1.13, 0.144, 3.26, 0.014)
    const cap = new T.Shape(
      [
        [-0.59, 0],
        [0.59, 0],
        [0.3, 0.211],
        [-0.3, 0.211],
      ].map((p) => new T.Vector2(...p)),
    )
    carve(cap, 3.21, 0, 4.28, mid, m.stone, 0.009, 1, Math.PI / 2)
    for (let i = 0; i < 14; i++)
      box(m.stone, 0, 0.146 + i * 0.305, s * 7.754, 1.15, 0.301, 0.91, 0.007, 0.9 + rng() * 0.1)
    box(m.stone, 0, 4.318, s * 7.754, 1.26, 0.168, 0.99, 0.015)
    for (let i = 0; i < 9; i++) {
      const za = s * (8.2 + i * 0.897 + 0.446),
        y = level(0, za)
      for (let j = 0; j < 4; j++)
        box(m.stone, 0, y + 0.08 + j * 0.268, za, 0.73, 0.265, 0.892, 0.008, 0.88 + rng() * 0.16)
      box(m.stone, 0, y + 1.085, za, 0.846, 0.154, 0.897, 0.011)
    }
  }
}
