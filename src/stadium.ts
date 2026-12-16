import * as T from 'three/webgpu'
import { add, box, rail, material, m, type Mat, type Point } from './builder'
import { field, level, randomSource } from './site'

// Stadium-local metres. Origin at midfield, +X east and +Z south.
// Keep materials independent: batching with buildings 1.6 km away would
// defeat frustum culling at both sites. Reuse the same PBR maps.
const [X, Z, Y] = field,
  random = randomSource(1960),
  pi = Math.PI
const stone = m.stone.clone(),
  concrete = m.cast.clone(),
  glass = m.pane.clone(),
  brick = m.brick.clone(),
  steel = m.iron.clone()
const alu = material(0xd5d9dd, '', 0.48, 0.32),
  red = material(0x9e102d),
  maroon = material(0x670b20),
  white = material(0xfffbeb)
const black = material(0x101217),
  silver = material(0x858989, '', 0.47, 0.51)
const world = ([x, y, z]: Point): Point => [X + x, Y + y, Z + z]
const block = (mat: Mat, x: number, y: number, z: number, w: number, h: number, d: number, yaw = 0, tint = 1) =>
  box(mat, X + x, Y + y, Z + z, w, h, d, 0, tint, yaw, 2.3)
const tube = (mat: Mat, a: Point, b: Point, r = 0.043) => rail(mat, world(a), world(b), r, r, 6)
const captions = new Map<string, Mat>()
function sign(
  text: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  az = 0,
  bg = '#890c22',
  ink = '#fffaf0',
  serif = false,
  radius = 0,
) {
  const key = [text, bg, ink, serif, w / h].join('|')
  if (!captions.has(key)) {
    const canvas = document.createElement('canvas')
    canvas.width = w < 2 ? 128 : 1536
    canvas.height = Math.min(640, Math.max(64, Math.round((canvas.width * h) / w)))
    const ctx = canvas.getContext('2d')!,
      a = canvas.width,
      b = canvas.height
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, a, b)
    ctx.fillStyle = ink
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font =
      (serif ? 'bold ' : '900 ') +
      Math.round(b * 0.76) +
      'px ' +
      (serif ? 'Georgia' : 'Arial Black, Helvetica, sans-serif')
    ctx.translate(a / 2, b * 0.546)
    ctx.scale((a * 0.935) / ctx.measureText(text).width, 1)
    ctx.fillText(text, 0, 0)
    const mat = material(0xffffff)
    mat.map = new T.CanvasTexture(canvas)
    mat.map.colorSpace = T.SRGBColorSpace
    mat.map.anisotropy = 8
    if (bg === 'transparent') mat.alphaTest = 0.4
    captions.set(key, mat)
  }
  const g = new T.PlaneGeometry(w, h, radius ? 24 : 1)
  if (radius) {
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i) / radius
      p.setXYZ(i, radius * Math.sin(a), p.getY(i), radius * (1 - Math.cos(a)))
    }
    g.computeVertexNormals()
  }
  add(g.rotateY(az), captions.get(key)!, world([x, y, z]), 1, 1, false)
}

type Pair = [number, number]
const centre = (a: Pair, b: Pair, t: number): Pair => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]
const span = (a: Pair, b: Pair) => Math.hypot(a[0] - b[0], a[1] - b[1])
function beam(mat: Mat, a: Pair, b: Pair, y: number, h: number, d: number, tint = 1) {
  const [x, z] = centre(a, b, 0.5)
  block(mat, x, y, z, span(a, b) + 0.015, h, d, Math.atan2(a[1] - b[1], b[0] - a[0]), tint)
}
function wall(mat: Mat, a: Pair, b: Pair, y: number, h: number, d: number, margin = 0, tint = 1) {
  beam(mat, centre(a, b, margin), centre(a, b, 1 - margin), y, h, d, tint)
}
function sector(
  a: Pair,
  b: Pair,
  c: Pair,
  d: Pair,
  rows: number,
  base: number,
  rise: number,
  north = false,
  club = false,
) {
  const loc = (u: number, v: number) => centre(centre(a, c, v / rows), centre(b, d, v / rows), u)
  const step = span(a, c) / rows
  // Individually stepped risers with projecting aluminum benches. The exposed
  // aisle strip and daylight gap below each plank stay visible from the field.
  for (let r = 0; r < rows; r++) {
    const y = base + r * rise
    const A = loc(0, r + 0.5),
      B = loc(1, r + 0.5)
    const portal = north ? r === 12 : r === 24 || r === 61
    const inset = north ? r >= 12 && r < 17 : (r >= 24 && r < 29) || (r >= 61 && r < 66)
    const margin = Math.min(0.46, (inset ? 2.05 : 0.72) / span(A, B))
    beam(concrete, A, B, y - 0.22, 0.46, step + 0.08, 0.67 + random() * 0.13)
    const mat = club && r > 10 ? red : alu
    wall(mat, A, B, y + 0.247, 0.12, step * 0.42, margin)
    wall(steel, A, B, y + 0.126, 0.085, step * 0.3, margin, 0.56)
    // Painted bench fronts and backs in the end-zone club sectors.
    if (mat === red) wall(red, loc(0, r + 0.79), loc(1, r + 0.79), y + 0.38, 0.33, 0.12, margin)
    if (portal && r + 5 < rows) {
      const theta = Math.atan2(A[1] - B[1], B[0] - A[0])
      const face = loc(0, r + 0.5 - 0.56 / step),
        origin = loc(0, r + 0.5)
      const front =
        Math.sin(theta) * (face[0] - origin[0]) + Math.cos(theta) * (face[1] - origin[1]) > 0 ? theta : theta + pi
      const section = north
        ? Math.round((A[0] + 30) / 6) + 12
        : Math.round((A[1] + 85) / 13) + (A[0] > 0 ? 21 : 0) + (r === 61 ? 30 : 0)
      sign(String(section).padStart(2, '0'), face[0], y + 2.5, face[1], 0.67, 0.47, front)
      const put = (m: Mat, offset: number, dy: number, front: number, w: number, h: number, d: number) => {
        const v = loc(offset / span(A, B), r + 0.5 + front / step)
        block(m, v[0], y + dy, v[1], w, h, d, theta)
      }
      put(black, 0, 1.15, 0, 2.55, 2.38, 0.27)
      put(red, 0, 2.46, 0, 2.88, 0.42, 0.64)
      for (const s of [-1, 1]) {
        put(maroon, 1.33 * s, 1.05, 0, 0.22, 2.57, 0.55)
        put(stone, 1.46 * s, 1.26, 1.34, 0.22, 2.59, 2.83)
        put(steel, 1.46 * s, 2.65, 1.38, 0.066, 0.083, 2.9)
      }
    }
  }
  const at = (v: number, h: number): Point => {
    const [x, z] = loc(0, v)
    return [x, base + v * rise + h, z]
  }
  for (let r = 0; r < rows - 3; r += 6) {
    if ((north && r === 12) || (!north && (r === 24 || r === 60))) continue
    const last = Math.min(r + 4.8, rows - 0.5)
    tube(silver, at(r, 0.88), at(last, 0.88), 0.034)
    for (const t of [r, last]) tube(silver, at(t, -0.1), at(t, 0.88), 0.028)
  }
  const h = base + rows * rise
  beam(stone, c, d, h / 2, h + 0.4, 0.7, 0.81)
  beam(alu, c, d, h + 1.1, 0.15, 0.33)
  beam(steel, c, d, h + 0.59, 0.82, 0.084)
  beam(stone, a, b, base / 2 - 0.36, base + 0.58, 0.65)
  beam(red, a, b, base * 0.48, base * 0.83, 0.82)
  beam(alu, a, b, base + 0.83, 0.088, 0.088)
  for (let j = 0; j < 6; j++) {
    const [x, z] = centre(a, b, j / 6)
    block(silver, x, base + 0.3, z, 0.066, 1.11, 0.066)
  }
}
function grandstand(side: number) {
  const west = side < 0,
    rows = west ? 82 : 60,
    base = 2.4,
    rise = 0.387
  // Frontage stations traced from the 2026 orthophoto. West stand extends
  // one more bank of rows behind the second line of portals.
  const inner = (z: number): Pair => [side * (35.6 - 0.00139 * z * z), z]
  const outer = (z: number): Pair => [
    side * ((west ? 108.7 : 83.45) - (west ? 0.0039 : 0.0033) * z * z),
    z * (west ? 1.348 : 1.258),
  ]
  const h = base + rows * rise
  for (let k = 0; k < 12; k++) {
    const a = -68 + (k * 136) / 12,
      b = a + 136 / 12
    sector(inner(a), inner(b), outer(a), outer(b), rows, base, rise)
    const [x, z] = outer(a)
    block(concrete, x + side * 0.57, h * 0.52, z, 1.44, h, 1.08)
    if (k % 2 === 0) {
      const [u, v] = outer((a + b) / 2)
      tube(steel, [u, h, v], [u, h + 12.8, v], 0.247)
      for (let row = 0; row < 3; row++) {
        block(steel, u, h + 10 + row * 1.17, v, 0.66, 1, 10.65)
        for (let j = 0; j < 10; j++)
          block(alu, u - side * 0.37, h + 10 + row * 1.17, v - 4.7 + j * 1.047, 0.27, 0.89, 0.92)
      }
    }
    if (k === 0 || k === 11) {
      const u = inner(k === 0 ? a : b),
        v = outer(k === 0 ? a : b)
      for (let i = 0; i < 13; i++)
        beam(
          concrete,
          centre(u, v, i / 13),
          centre(u, v, (i + 1) / 13),
          (base + (i / 13) * (h - base)) / 2,
          base + (i / 13) * (h - base),
          0.97,
        )
    }
  }
  for (const z of [-57.3, 57.3]) {
    const x = side * 31.78,
      yaw = (-side * pi) / 2 - Math.sign(z) * side * 0.151
    block(steel, x, 2.07, z, 11.34, 4.14, 1.32, yaw)
    block(red, x - side * 0.29, 4.17, z, 11.56, 0.45, 1.52, yaw)
    sign('INDIANA FOOTBALL', x - side * 1.24, 2.42, z, 10.83, 1.54, yaw)
  }
  // White sideline benches and stainless frames, on the stadium apron.
  for (const z of [-22, -14, -6, 6, 14, 22]) {
    block(alu, 29.66 * side, 0.5, z, 0.55, 0.13, 5.27)
    block(white, 29.95 * side, 0.832, z, 0.11, 0.67, 5.27)
    for (const q of [-2, 0, 2]) {
      block(silver, 29.66 * side, 0.22, z + q, 0.15, 0.46, 0.15)
      block(silver, 29.66 * side, 0.047, z + q, 0.77, 0.063, 0.15)
    }
  }
  if (!west) return
  block(concrete, -104.95, 34.98, 0, 11.29, 19.2, 46.3)
  for (let i = 0; i < 3; i++) {
    const h = 34.13 + i * 3.96
    block(glass, -98.97, h, 0, 1.18, 3.36, 45.98)
    block(red, -98.67, h - 1.93, 0, 2.35, 0.78, 46.59)
    for (let j = 0; j < 28; j++) block(alu, -98.32, h, j * 1.68 - 22.68, 0.23, 3.61, 0.117)
  }
  block(alu, -104.55, 44.38, 0, 14.9, 1.15, 47.8)
  sign('INDIANA   •   HOOSIERS', -97.41, 36.12, 0, 38, 1.37, pi / 2)
  for (const z of [-13, 0, 13]) {
    block(silver, -103, 46, z, 4, 2.21, 3.28)
    tube(steel, [-103, 46, z], [-103, 53.6, z], 0.135)
  }
}
function board(s: number, w: number, h: number, y: number, z: number) {
  const yaw = s > 0 ? pi : 0
  block(black, 0, y, z, w + 0.85, h + 0.94, 1.27)
  sign('INDIANA', 0, y + h * 0.113, z - s * 0.646, w, h * 0.74, yaw, '#8a0920', '#fff9ee', true)
  sign(
    '2025     NATIONAL CHAMPIONS     16–0',
    0,
    y - h * 0.38,
    z - s * 0.646,
    w,
    h * 0.246,
    yaw,
    '#17191c',
    '#f8f5ef',
  )
  for (const a of [-1, 1]) {
    block(alu, a * (w * 0.5 + 0.38), y, z, 0.14, h + 1, 1.42)
    block(steel, a * w * 0.31, y - 4, z + 0.87 * s, 0.71, h + 6, 1.12)
  }
}
function northEnd() {
  const polar = (angle: number, r: number): Pair => [Math.sin(angle) * r, -Math.cos(angle) * r]
  for (let i = -5; i < 5; i++) {
    const a = i * 0.082,
      b = a + 0.082
    sector(polar(a, 74), polar(b, 74), polar(a, 97), polar(b, 97), 28, 4, 0.391, true, i >= -2 && i < 2)
    beam(glass, polar(a, 73.44), polar(b, 73.44), 1.7, 3.39, 0.26)
    for (let j = 0; j < 4; j++) {
      const [x, z] = polar(a + 0.0205 * j, 73.21)
      block(steel, x, 1.75, z, 0.088, 3.48, 0.19)
    }
    if (i >= 1 || i < -1) {
      const start = i < 0 ? a : Math.max(a, 0.127),
        end = i < 0 ? Math.min(b, -0.127) : b
      sector(polar(start, 101), polar(end, 101), polar(start, 117), polar(end, 117), 19, 17.3, 0.403, true)
      beam(glass, polar(start, 99), polar(end, 99), 13, 8, 0.89)
      beam(red, polar(start, 98.29), polar(end, 98.29), 16.36, 1.2, 0.66)
    }
  }
  for (const s of [-1, 1]) {
    sector(
      [s * 29.5, -68],
      [s * 30, -68],
      [s * 46.6, -107.3],
      [s * (s < 0 ? 90.6 : 68.18), -68 * (s < 0 ? 1.348 : 1.258)],
      48,
      3.8,
      0.43,
    )
  }
  block(stone, 0, 16, -121.38, 27, 32, 36.4)
  for (const a of [-1, 1]) {
    block(stone, a * 11.75, 19.47, -122, 6.87, 38.94, 36)
    block(glass, a * 11.75, 25.26, -103.84, 5.26, 26.23, 0.71)
    for (const t of [-1, 0, 1]) block(alu, a * 11.75 + t * 1.58, 25.26, -103.29, 0.13, 26.25, 0.24)
    for (let j = 0; j < 7; j++) block(alu, a * 11.75, 14 + j * 3.95, -103.28, 5.38, 0.16, 0.18)
    block(alu, a * 11.75, 38.86, -122, 7.14, 0.46, 36.67)
  }
  block(glass, 0, 22.1, -102.9, 16.64, 15.4, 0.67)
  for (let i = -5; i <= 5; i++) block(alu, i * 1.48, 22.1, -102.47, 0.15, 15.42, 0.22)
  for (const h of [16.7, 20.6, 24.5, 28.4]) block(stone, 0, h, -102.13, 16.89, 0.61, 0.98)
  board(-1, 20.7264, 6.096, 32.57, -101.17)
  sign('MEMORIAL STADIUM', 0, 16.36, -97.84, 23.51, 1.49, 0, '#821329', '#fff8ea', true, 97.84)
}
function southEnd() {
  const polar = (angle: number, r: number): Pair => [Math.sin(angle) * r, Math.cos(angle) * r]
  for (let j = -9; j < 9; j++) {
    const a = j * 0.042,
      b = a + 0.042
    const end = j < 0 ? -1 : 1
    // Transoms, balcony rails and a recessed band of suite doors.
    for (const [r, y, h] of [
      [72.88, 4.17, 0.19],
      [72.94, 6.74, 0.23],
      [72.91, 9.85, 0.16],
      [79.12, 12.27, 0.24],
      [79.12, 15.5, 0.21],
      [72.29, 3.18, 0.11],
      [72.29, 4.03, 0.09],
    ]) {
      beam(h > 0.12 ? alu : steel, polar(a, r), polar(b, r), y, h, 0.16)
    }
    for (let k = 0; k < 4; k++) {
      const [sx, sz] = polar(a + 0.0105 * k, 72.29)
      block(steel, sx, 3.54, sz, 0.037, 1.09, 0.045)
    }
    const [ux, uz] = polar(a + 0.021, 72.78)
    block(silver, ux, 7.07, uz, 0.113, 5.83, 0.13, -a)
    if (j % 2 === 0) {
      const [u, v] = polar(a + 0.021, 72.68)
      block(steel, u, 4.3, v, 1.36, 2.79, 0.14, -a)
      block(glass, u - 0.18 * Math.sin(a), 4.38, v - 0.18 * Math.cos(a), 1.19, 2.48, 0.19, -a)
    }
    beam(stone, polar(a, 76), polar(b, 76), 5.67, 11.4, 5.86)
    beam(maroon, polar(a, 72.85), polar(b, 72.85), 1.52, 3, 0.52)
    beam(glass, polar(a, 73.1), polar(b, 73.1), 7.21, 8.1, 0.51)
    beam(white, polar(a, 73.07), polar(b, 73.07), 10.57, 0.61, 0.94)
    beam(red, polar(a, 72.48), polar(b, 72.48), 11.24, 1.05, 0.64)
    beam(alu, polar(a, 72.37), polar(b, 72.37), 11.94, 0.18, 0.41)
    beam(stone, polar(a, 94), polar(b, 94), 6, 12, 33)
    beam(glass, polar(a, 80.8), polar(b, 80.8), 14.6, 4.8, 2.8)
    beam(stone, polar(a, 84.3), polar(b, 84.3), 17.42, 1.05, 13)
    for (const r of [72.7, 79.3]) {
      const [x, z] = polar(a, r)
      block(stone, x, r === 72.7 ? 6.82 : 14.7, z, 0.23, r === 72.7 ? 7.72 : 4.69, 0.37)
    }
    const t = j * 0.063,
      v = (j + 1) * 0.063
    const [x, z] = polar(t, 109.8)
    if (Math.abs(x) > 14) {
      block(stone, x, 11.19, z, 0.84, 11.82, 1.33, t)
      block(stone, x, 16.92, z, 1.13, 0.88, 1.68, t)
      for (const [y, h] of [
        [12.09, 0.66],
        [16.06, 1.34],
      ])
        beam(stone, polar(t, 109.8), polar(v, 109.8), y, h, 1.29)
      beam(silver, polar(t, 104.1), polar(v, 104.1), 16.51, 0.46, 12)
      beam(glass, polar(t, 100), polar(v, 100), 9.6, 9, 0.36)
    }
    if (Math.abs(j) > 5) {
      const [x, z] = polar(t, 107.42)
      block(glass, x, 6.63, z, 6.8, 7.03, 0.61, t)
      block(concrete, x, 3.75, z, 6.9, 8.17, 5.4, t)
    }
    if (Math.abs(j) === 8) block(stone, end * 50.1, 5.81, 86, 12, 10.64, 13)
  }
  sign('MEMORIAL    STADIUM', 0, 11.23, 72.02, 23, 1.05, pi, '#6d0b19', '#fff7e9', true, 72.02)
  board(1, 27.7368, 12.8016, 29.94, 99.22)
  entrance()
}
function entrance() {
  // South Excellence Academy. Two glazed shafts, recessed doors, ticket
  // windows and a coursed portal standing proud of the curved colonnade.
  const g = 7.25
  block(brick, 0, g - 0.192, 128.63, 28.54, 0.468, 16.46)
  const paving = new T.PlaneGeometry(28.54, 20, 25, 32).rotateX(-pi / 2)
  const pos = paving.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = 146.81 + pos.getZ(i)
    const y = level(X + x, Z + z) - Y
    pos.setXYZ(i, x, Math.max(g, y) + 0.039, z)
  }
  paving.computeVertexNormals()
  add(paving, brick, [X, Y, Z], 1, 2.32)
  block(stone, 0, g - 0.225, 116.5, 30, 0.46, 15.4)
  block(stone, 0, g + 4.49, 108, 29.5, 9.08, 4.74)
  block(stone, 0, g + 18.69, 105, 29.5, 9.88, 8.3)
  block(stone, 0, g + 23.81, 105.11, 30.21, 0.78, 9.6)
  block(white, 0, g + 13.83, 110.49, 28.33, 1.97, 4.86)
  block(steel, 0, g + 3, 110.46, 10.42, 6, 0.19)
  block(glass, 0, g + 10.91, 104.36, 10.61, 4.18, 0.41)
  for (let j = -3; j <= 3; j++) block(alu, j * 1.69, g + 10.93, 104.64, 0.13, 4.22, 0.15)
  for (const s of [-1, 1]) {
    const x = 6.99 * s
    tube(steel, [x, g, 133.52], [x, g + 8.19, 133.52], 0.079)
    tube(alu, [x, g + 8.21, 133.52], [x - 0.88 * s, g + 8.21, 133.52], 0.048)
    block(steel, x - 0.88 * s, g + 8.19, 133.52, 0.74, 0.13, 0.34)
    block(white, x - 0.91 * s, g + 8.076, 133.52, 0.61, 0.072, 0.27)
  }
  const tinted = material(0xd1904d, '', 0.34, 0.29)
  tinted.emissive.setHex(0x884105)
  tinted.emissiveIntensity = 0.77
  for (let j = 0; j < 6; j++) {
    const x = (j - 2.5) * 1.69
    block(glass, x, g + 1.75, 110.6, 1.52, 3.33, 0.13)
    block(tinted, x, g + 4.46, 110.6, 1.51, 1.78, 0.13)
    block(alu, x, g + 3.51, 110.82, 1.72, 0.16, 0.37)
    block(silver, x + 0.52, g + 1.61, 110.77, 0.084, 0.91, 0.14)
  }
  for (const s of [-1, 1]) {
    const x = s * 11.25
    block(stone, x, g + 9.75, 116.65, 8.35, 19.5, 14.75)
    block(stone, x, g + 17.5, 113.14, 8.39, 6.46, 7.9)
    block(glass, x, g + 12.39, 123.93, 4.96, 18.36, 0.97)
    block(steel, x, g + 21.76, 117.27, 5.29, 0.36, 14.57)
    for (let j = 0; j < 5; j++) block(steel, x + s * (j - 2) * 1.24, g + 12.47, 124.48, 0.088, 18.73, 0.122)
    for (let j = 0; j < 7; j++) {
      block(silver, x, g + 3.42 + j * 3.02, 124.53, 5.15, 0.109, 0.16)
      block(alu, x, g + 3.35 + j * 3.02, 124.39, 5.13, 0.176, 0.24)
    }
    for (let j = 0; j < 4; j++) {
      const u = x + s * (j - 1.5) * 1.17
      block(glass, u, g + 1.75, 124.11, 1.04, 1.73, 0.2)
      block(steel, u, g + 2.57, 124.23, 1.1, 0.1, 0.21)
      block(silver, u, g + 0.93, 124.28, 1.13, 0.09, 0.33)
      block(brick, u, g + 1.07, 124.24, 0.36, 0.18, 0.14)
    }
    block(steel, x, g + 3.44, 124.69, 5.23, 0.17, 1.5)
    block(stone, s * 7.77, g + 9.45, 122.7, 1.52, 18.91, 3.67)
    block(stone, s * 14.64, g + 9.5, 122.37, 1.43, 19, 3.4)
    block(concrete, s * 5.98, g + 6.59, 121.6, 2.33, 13.25, 3.22)
    block(stone, s * 4.94, g + 6.13, 121.18, 0.49, 12.28, 3.21)
    for (let j = 0; j < 22; j++) {
      for (const u of [-1, 1])
        block(
          stone,
          s * 5.974 + u * 0.576,
          g + j * 0.58 + 0.29,
          123.235,
          1.143,
          0.573,
          0.192,
          0,
          0.75 + 0.25 * random(),
        )
    }
    // Wrought iron security railings, shadow gaps and finials.
    for (let j = 0; j < 11; j++) {
      const z = 123.7 + j * 1.51
      block(steel, 14.14 * s, g + 1.05, z, 0.092, 2.17, 0.092)
      for (let k = 0; k < 9; k++) block(steel, 14.14 * s, g + 0.991, z + k * 0.1678, 0.036, 2.01, 0.036)
    }
    for (const h of [0.19, 1.67, 1.85]) block(steel, 14.14 * s, g + h, 131.8, 0.073, 0.096, 16.22)
  }
  block(stone, 0, g + 14.16, 121.61, 14.36, 3.48, 3.43)
  block(stone, 0, g + 12.69, 122.21, 10.04, 0.89, 2.58)
  block(concrete, 0, g + 15.93, 121.64, 14.56, 0.23, 3.68)
  for (let j = 0; j < 5; j++)
    for (let k = 0; k < 10; k++)
      block(
        stone,
        (k - 4.5) * 1.423,
        g + 13.26 + j * 0.57,
        123.396,
        1.411,
        0.558,
        0.163,
        0,
        0.72 + random() * 0.26,
      )
  sign(
    'I N D I A N A    U N I V E R S I T Y',
    0,
    g + 14.55,
    123.49,
    13.67,
    1.12,
    0,
    'transparent',
    '#6e665b',
    true,
  )
  // Carved trident above the portal.
  const relief = (x: number, y: number, w: number, h: number) =>
    block(concrete, x, g + y, 109.27, w, h, 0.31, 0, 0.69)
  relief(0, 17.72, 0.61, 6.13)
  relief(0, 20.89, 1.7, 0.53)
  relief(0, 14.61, 1.65, 0.51)
  relief(0, 16.25, 3.45, 0.54)
  for (const s of [-1, 1]) {
    relief(s * 1.48, 18.05, 0.52, 3.76)
    relief(s * 1.48, 20.03, 1.43, 0.52)
  }
  // Brick forecourt planter. Turf scatters are combined into one mesh.
  block(stone, 0, g + 0.25, 139.46, 10.69, 0.58, 4.64)
  block(concrete, 0, g + 0.49, 139.46, 10.91, 0.16, 4.88)
  block(m.earth.clone(), 0, g + 0.57, 139.46, 10.23, 0.14, 4.17)
  const foliage = material(0x597131),
    grass = material(0xb8b966)
  foliage.side = grass.side = T.DoubleSide
  const leaves: number[] = []
  for (let j = -4; j <= 4; j++) {
    const bx = j * 1.14
    tube(steel, [bx, g + 0.6, 138.79], [bx, g + 0.93, 138.79], 0.036)
    for (let k = 0; k < 1190; k++) {
      const a = k * 2.4,
        u = random() * 1.73 - 0.77,
        l = Math.sqrt(1 - u * u),
        r = 0.326 + random() * 0.19
      const x = bx + r * l * Math.cos(a),
        y = g + 1.09 + r * u,
        z = 138.79 + r * l * Math.sin(a)
      const dx = 0.091 * Math.cos(a),
        dz = 0.091 * Math.sin(a),
        dy = 0.129 * (u + 0.32)
      leaves.push(
        x,
        y,
        z,
        x + dx * 0.57 - dz * 0.47,
        y + 0.031,
        z + dz * 0.57 + dx * 0.47,
        x + dx,
        y + dy,
        z + dz,
        x,
        y,
        z,
        x + dx * 0.57 + dz * 0.47,
        y + 0.047,
        z + dz * 0.57 - dx * 0.47,
        x + dx,
        y + dy,
        z + dz,
      )
    }
  }
  const crown = new T.BufferGeometry()
  crown.setAttribute('position', new T.Float32BufferAttribute(leaves, 3))
  crown.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((leaves.length * 2) / 3), 2))
  crown.computeVertexNormals()
  add(crown, foliage, [X, Y, Z])
  const blades: number[] = []
  for (let j = 0; j < 45; j++)
    for (let k = 0; k < 34; k++) {
      const a = random() * 2 * pi,
        x = ((j % 23) - 11) * 0.425 + random() * 0.09,
        z = 140.31 + 0.62 * Math.floor(j / 23) + random() * 0.27
      blades.push(
        x,
        g + 0.61,
        z,
        x + 0.037,
        g + 0.61,
        z + 0.017,
        x + 0.243 * Math.cos(a),
        g + 0.79 + random() * 0.47,
        z + 0.31 * Math.sin(a),
      )
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(blades, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((blades.length * 2) / 3), 2))
  geo.computeVertexNormals()
  add(geo, grass, [X, Y, Z])
}
export function stadium() {
  grandstand(-1)
  grandstand(1)
  northEnd()
  southEnd()
}
