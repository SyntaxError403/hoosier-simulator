import * as T from 'three/webgpu'
import { add, box, rail, m, material, type Mat, type Point } from './builder'
import { lettering } from './lettering'
import { level } from './site'
import type { LandmarkSite } from './housingSite'
import type { MapData, Poly } from './world'

const east = Math.PI / 2
const bronze = material(0x696150, '', 0.56, 0.32)
const glass = material(0x476370, '', 0.19, 0.44)
const vermilion = material(0xe0371e, '', 0.58, 0.12)
const seam = material(0x676255, '', 0.9)
let sign: ReturnType<typeof lettering>

// Local u runs to the viewer's right, depth projects away from the building.
function face(x: number, z: number, yaw: number) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  const at = (u: number, y: number, d: number): Point => [x + c * u + s * d, y, z - s * u + c * d]
  function place(mat: Mat, u: number, y: number, d: number, w: number, h: number, t: number, tint = 1) {
    box(mat, ...at(u, y, d), w, h, t, 0, tint, yaw, 2.64)
  }
  function window(u: number, y: number, w: number, h: number, n: number, frame = bronze, depth = 0.08) {
    place(frame, u, y, depth, w + 0.18, h + 0.18, 0.17)
    place(glass, u, y, depth + 0.1, w, h, 0.06, 1.04 + 0.17 * Math.cos(x + u * 7 + y))
    for (let i = 1; i < n; i++) place(frame, u + w * (i / n - 0.5), y, depth + 0.15, 0.058, h, 0.066)
    place(frame, u, y - h * 0.24, depth + 0.15, w, 0.056, 0.076)
    place(m.white, u, y - h / 2 - 0.09, depth + 0.09, w + 0.28, 0.15, 0.39)
  }
  function doorway(u: number, y: number, depth: number) {
    place(m.iron, u, y + 1.57, depth, 2.76, 3.16, 0.21)
    for (const side of [-1, 1]) {
      place(glass, u + 0.64 * side, y + 1.29, depth + 0.106, 1.17, 2.34, 0.072, 1.48)
      place(bronze, u + 0.64 * side, y + 0.14, depth + 0.163, 1.17, 0.21, 0.06)
      place(m.brass, u + 0.158 * side, y + 1.3, depth + 0.239, 0.047, 0.69, 0.07)
      for (const h of [0.99, 1.61]) place(m.brass, u + 0.158 * side, y + h, depth + 0.2, 0.046, 0.041, 0.16)
    }
    place(glass, u, y + 2.83, depth + 0.11, 2.54, 0.47, 0.068, 1.38)
  }
  return { at, place, window, doorway }
}

// Faceted rather than rectangular envelopes preserve the inset doors, return
// walls and curved western recital wing. The roof follows the same outline.
function shell(
  p: Poly,
  y: number,
  mat: Mat,
  detail: (f: ReturnType<typeof face>, length: number, x: number, z: number) => void,
) {
  const ring = p.map(([x, z]) => new T.Vector2(x, -z))
  if (!T.ShapeUtils.isClockWise(ring)) ring.reverse()
  const roof = new T.ShapeGeometry(new T.Shape(ring)).rotateX(-Math.PI / 2)
  add(roof, m.cast, [0, y, 0], 0.49, 3)
  const bottom = Math.min(...p.map(([x, z]) => level(x, z))) - 1.65
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length]
    const length = a.distanceTo(b)
    if (length < 0.008) continue
    const yaw = Math.atan2(a.y - b.y, a.x - b.x)
    const x = (a.x + b.x) / 2,
      z = -(a.y + b.y) / 2
    add(new T.PlaneGeometry(length, y - bottom).rotateY(yaw), mat, [x, (bottom + y) / 2, z], 1, 3.34)
    const f = face(x, z, yaw)
    f.place(m.white, 0, y, 0, length + 0.095, 0.17, 0.32)
    if (length > 2.45) detail(f, length, x, z)
  }
}

// Two intersecting, independently shaped steel plates. Swept ribs, seam
// straps and small projecting fasteners stay three-dimensional as one walks round.
function plazaArt() {
  const x = 853,
    z = -7,
    base = level(x, z) + 0.05
  const broad = new T.Shape()
  broad.moveTo(-5.78, 0)
  broad.bezierCurveTo(-5.4, 3.55, -4.67, 8.86, -2.72, 8.82)
  broad.bezierCurveTo(-1.6, 8.92, -0.29, 7.76, 1.54, 8.03)
  broad.bezierCurveTo(3.7, 8.39, 2.73, 11.28, 2.58, 12.14)
  broad.bezierCurveTo(3.4, 12.11, 5.69, 8.29, 4.06, 6.16)
  broad.quadraticCurveTo(4.95, 3.71, 5.67, 0)
  broad.lineTo(4.94, 0)
  broad.bezierCurveTo(3.52, 3.33, 2.12, 6.26, 0, 6.36)
  broad.bezierCurveTo(-1.9, 6.62, -3.9, 3.89, -5, 0)
  broad.closePath()
  const cross = new T.Shape()
  cross.moveTo(-4.39, 0)
  cross.bezierCurveTo(-3.61, 3.66, -4.68, 7.94, -0.03, 10.55)
  cross.quadraticCurveTo(-1.47, 7.81, 0.02, 7.65)
  cross.quadraticCurveTo(2.39, 7.08, 4.48, 10.84)
  cross.bezierCurveTo(2.71, 6.06, 3.11, 3.12, 4.53, 0)
  cross.lineTo(3.64, 0)
  cross.bezierCurveTo(2.01, 3.48, 1.96, 5.88, 0.03, 6.23)
  cross.bezierCurveTo(-2.05, 6.32, -2.05, 3.24, -3.55, 0)
  cross.closePath()
  function plate(shape: T.Shape, yaw: number, ribs: Poly[], joints: Poly) {
    const g = new T.ExtrudeGeometry(shape, { depth: 0.084, curveSegments: 20, bevelEnabled: false })
      .translate(0, 0, -0.042)
      .rotateY(yaw)
    add(g, vermilion, [x, base, z])
    const { at, place } = face(x, z, yaw)
    for (const path of ribs) {
      const curve = new T.CatmullRomCurve3(path.map(([u, v]) => new T.Vector3(u, v, 0)))
      const samples = curve.getPoints(28)
      for (let i = 1; i < samples.length; i++) {
        const p = samples[i - 1],
          q = samples[i]
        const strip = new T.BoxGeometry(0.054, p.distanceTo(q) + 0.008, 0.39)
        strip.rotateZ(-Math.atan2(q.x - p.x, q.y - p.y)).rotateY(yaw)
        add(strip, vermilion, at((p.x + q.x) / 2, base + (p.y + q.y) / 2, 0), 0.89)
      }
    }
    for (const [a, b, v] of joints) {
      place(vermilion, (a + b) / 2, base + v, 0, b - a, 0.094, 0.114, 0.87)
      for (let u = a + 0.09; u < b; u += 0.25)
        rail(vermilion, at(u, base + v, -0.084), at(u, base + v, 0.084), 0.031, 0.031, 6, 0.81)
    }
  }
  plate(
    broad,
    east,
    [
      [
        [-5.55, 0],
        [-4.96, 3.4],
        [-3.96, 6.54],
        [-2.67, 8.19],
        [0, 7.48],
        [2.44, 7.99],
        [3.21, 9.69],
        [2.77, 11.84],
      ],
      [
        [-5.21, 0],
        [-4.11, 3.71],
        [-2.48, 6.21],
        [0, 6.85],
        [2.47, 5.36],
        [4.18, 2.75],
        [5.14, 0],
      ],
      [
        [5.49, 0],
        [4.74, 3],
        [3.82, 6.3],
        [4.39, 8.36],
        [3.01, 11.6],
      ],
    ],
    [
      [-5.12, -3.57, 3.87],
      [-4.37, -2.41, 5.66],
      [-1.08, 1.21, 7.17],
      [2.28, 4.32, 8.07],
      [2.57, 4.12, 5.23],
    ],
  )
  plate(
    cross,
    0,
    [
      [
        [-4.14, 0],
        [-3.57, 4.93],
        [-2.27, 8.08],
        [-0.55, 9.97],
      ],
      [
        [-3.72, 0],
        [-2.18, 5.11],
        [0, 6.8],
        [2.23, 5.06],
        [3.92, 0],
      ],
      [
        [4.32, 0],
        [3.08, 5.11],
        [4.02, 9.84],
      ],
    ],
    [
      [-3.8, -2.36, 4.54],
      [-2.81, -1.07, 7.71],
      [2.49, 3.22, 4.38],
    ],
  )
  for (const [dx, dz] of [
    [0, 5.3],
    [0, -5.3],
    [4, 0],
    [-4, 0],
  ]) {
    const ground = level(x + dx, z + dz)
    box(m.cast, x + dx, base - 0.24, z + dz, 1.35, 0.5, 1.35)
    box(vermilion, x + dx, base + 0.047, z + dz, 1.13, 0.071, 1.13)
    const lx = x + dx * 1.39,
      lz = z + dz * 1.39
    rail(m.iron, [lx, ground - 0.17, lz], [lx, ground + 0.29, lz], 0.18, 0.14)
    rail(m.lamp, [lx, ground + 0.29, lz], [lx, ground + 0.312, lz], 0.118)
  }
}

function musicalArts() {
  const y = level(830.4, -7) + 0.08
  const f = face(830.25, -7, east)
  // West studios and service wing, central fly tower and four concrete drums.
  box(m.cast, 736.35, y + 4, -3.96, 19.82, 22, 57.53)
  box(m.stone, 748.66, y + 3.3, -4.66, 7.36, 20.65, 49.06)
  for (let j = 0; j < 8; j++) {
    const z = 19.15 - j * 5.48
    box(m.cast, 724.88, y + 4, z + 2.16, 3.52, 22, 5.64, 0, 1, 0.192)
    box(m.stone, 723, y + 4, z, 0.66, 22.45, 0.64)
    for (let k = 0; k < 3; k++)
      face(723.06, z + 2.22, -east + 0.192).window(0, y + 2.25 + k * 4.57, 3.6, 2.76, 4, bronze)
  }
  for (const s of [-1, 1]) {
    const rear = face(736.35, -3.96 + 28.82 * s, s < 0 ? Math.PI : 0)
    for (let j = -1; j <= 1; j++) {
      rear.place(m.stone, 6.12 * j + 3.06, y + 4, 0.11, 0.49, 22, 0.47)
      for (let k = 0; k < 4; k++) rear.window(6.12 * j, y - 2.37 + k * 4.57, 4.65, 2.7, 4)
    }
  }
  box(m.cast, 790.92, y + 6.13, -7, 78.32, 26.38, 58.12)
  box(m.cast, 788.67, y + 26.36, -7, 33.6, 14.62, 38.44)
  box(m.white, 788.67, y + 33.67, -7, 33.81, 0.31, 38.66)
  for (let j = 0; j < 15; j++)
    box(m.stone, 805.47, y + 26.4, -24.75 + 2.54 * j, 0.14, 14.16, 2.505, 0, 0.98 + 0.048 * Math.cos(j * 5))
  for (const s of [-1, 1]) {
    const side = face(790.95, -7 + 29.16 * s, s < 0 ? Math.PI : 0)
    for (let i = -4; i <= 4; i++) {
      const u = i * 8.68
      side.place(m.stone, u, y + 8.4, 0.08, 8.55, 21.57, 0.36, 0.96 + 0.053 * Math.sin(i))
      side.place(m.cast, u + 4.34, y + 8.14, 0.59, 0.61, 22.19, 1.39)
      if (Math.abs(i) < 2) for (const v of [2.25, 6.71]) side.window(u, y + v, 6.94, 2.65, 4, bronze, 0.31)
    }
    for (const x of [765, 817]) {
      const z = -7 + 32.47 * s
      rail(m.cast, [x, y - 7.05, z], [x, y + 21.83, z], 4.63, 4.63, 42)
      rail(m.white, [x, y + 21.83, z], [x, y + 21.99, z], 4.74, 4.74, 42)
      for (let j = 1; j < 7; j++) rail(seam, [x, y + j * 3.09, z], [x, y + j * 3.09 + 0.029, z], 4.65, 4.65, 42)
    }
  }

  // Seven bays along Eagleson, with the stone upper volume cantilevered
  // over the two-storey glass lobby and the recessed doors at its ends.
  const pitch = 8.224
  f.place(m.cast, 0, y + 14.4, 1.38, 58.84, 9.92, 3.58)
  f.place(m.white, 0, y + 19.42, 1.39, 59.11, 0.22, 3.75)
  for (let row = 0; row < 4; row++)
    for (let j = 0; j < 28; j++) {
      const u = ((j - 13.5) * pitch) / 4
      const v = y + 11.23 + row * 2.29
      f.place(m.stone, u, v, 3.1, pitch / 4 - 0.02, 2.27, 0.23, 0.94 + 0.085 * Math.sin(5 * j + row * 8))
      if (row === 0 && (j === 3 || j === 24 || j === 13)) f.place(m.pane, u, v, 3.25, 1.05, 1.79, 0.14)
    }
  for (let j = 0; j <= 7; j++) {
    const u = (j - 3.5) * pitch
    f.place(m.cast, u, y + 4.21, 0.46, 1.13, 10.84, 1.77)
    f.place(m.cast, u, y + 9.3, 1.33, 1.13, 0.47, 3.58)
    f.place(m.cast, u, y + 9.22, 2.87, 4.35, 0.32, 0.55)
    if (j === 7) continue
    const center = u + pitch / 2,
      split = j === 0 || j === 1 || j === 5 || j === 6
    for (let k = -1; k <= 1; k++) {
      f.place(glass, center + k * 2.36, y + 4.84, 0.018, 2.31, 9.39, 0.22, 1.06 + 0.36 * Math.cos(3 * j + k))
      f.place(m.iron, center + k * 2.36 - 1.17, y + 4.84, 0.21, 0.095, 9.41, 0.27)
      f.place(m.lamp, center + k * 2.29, y + 9.395, 1.57, 0.27, 0.1, 0.27)
    }
    if (split) {
      f.place(m.cast, center, y + 4.66, 0.26, 7.2, 1.24, 0.58)
      f.place(m.iron, center, y + 5.3, 0.44, 7.22, 0.062, 0.25)
    }
    f.place(m.cast, center, y - 0.22, 0.16, 7.27, 0.91, 0.65)
    if (j === 1 || j === 5) {
      f.doorway(center - 1.38, y, 0.31)
      f.doorway(center + 1.38, y, 0.31)
    }
  }
  const canopy = 2 * pitch
  f.place(m.cast, canopy, y + 4.52, 2.91, 13.67, 1.27, 6.14)
  f.place(m.iron, canopy, y + 5.17, 3.04, 13.74, 0.076, 6.02)
  f.place(m.iron, canopy, y + 4.53, 6, 13.36, 1.28, 0.12)
  sign(
    'JACOBS SCHOOL OF MUSIC',
    ...f.at(canopy, y + 4.55, 6.082),
    12.97,
    1.17,
    east,
    '#83182b',
    '#fff6df',
    'bold 88px Georgia',
  )
  for (let j = -9; j <= 9; j++) f.place(m.lamp, canopy + j * 0.71, y + 3.855, 5.79, 0.092, 0.08, 0.109)
  plazaArt()
  const marker = face(862, 3, east + 0.12),
    ground = level(862, 3)
  for (const side of [-1, 1]) marker.place(m.iron, 1.48 * side, ground + 0.93, 0, 0.094, 2.17, 0.094)
  marker.place(m.iron, 0, ground + 1.32, 0, 2.96, 1.19, 0.084)
  sign(
    'Musical Arts Center',
    ...marker.at(0, ground + 1.44, 0.056),
    2.94,
    0.89,
    east + 0.12,
    '#761e30',
    '#fff6e4',
    'bold 66px Georgia',
  )
  sign(
    'Indiana University',
    ...marker.at(0, ground + 0.86, 0.056),
    2.94,
    0.25,
    east + 0.12,
    '#ddcfab',
    '#3b312f',
    'bold 66px Georgia',
  )
}

function simon(p: Poly) {
  const y = level(823, 128) + 0.06
  shell(p, y + 15.4, m.stone, (f, len, x, z) => {
    if (x > 819 && z > 104 && z < 152) return
    f.place(m.white, 0, y + 14.23, 0.06, len, 0.29, 0.37)
    f.place(m.cast, 0, y - 1.66, 0.045, len, 3.32, 0.28, 0.9)
    if (len < 4.1) return
    const bays = Math.max(1, Math.round(len / 4.84))
    const pitch = len / bays
    for (let j = 0; j < bays; j++) {
      const u = (j + 0.5) * pitch - len / 2
      for (let i = 0; i < 3; i++) f.window(u, y + 2.57 + i * 4.14, pitch * 0.6, 2.56, 3, bronze)
      if (level(x, z) < y - 3.1) f.window(u, y - 1.55, pitch * 0.59, 1.83, 3, bronze, 0.25)
      f.place(m.white, u - pitch * 0.5, y + 6.96, 0.14, 0.42, 13.9, 0.49)
    }
  })
  // Raised volumes for the performance rooms and library roof screen.
  box(m.stone, 784, y + 17.3, 128.71, 38.74, 3.97, 37.24)
  box(m.white, 784, y + 19.34, 128.71, 39.16, 0.34, 37.62)
  box(m.stone, 782.7, y + 16.51, 81.2, 32.7, 2.3, 18.72)
  for (const z of [90, 166]) {
    box(m.cast, 807, y + 16.45, z, 13.7, 2.32, 24)
    box(m.white, 807, y + 17.65, z, 14.14, 0.32, 24.31)
    for (let j = 0; j < 5; j++) box(seam, 813.9, y + 15.77 + j * 0.32, z, 0.11, 0.15, 15.8)
  }
  // Vertical limestone reveals flank each of the two entrance portals.
  const f = face(823.17, 128.34, east)
  const pitch = 4.89
  for (let j = -2; j <= 2; j++) {
    const u = j * pitch
    f.place(m.white, u, y + 7.3, 0.084, 4.46, 11.81, 0.47)
    f.place(m.iron, u, y + 7.29, 0.31, 3.93, 11.26, 0.09)
    f.window(u, y + 7.28, 3.57, 10.93, 4, m.lamp, 0.42)
    for (let k = 1; k < 8; k++) f.place(m.lamp, u, y + 1.83 + k * 1.36, 0.6, 3.61, 0.082, 0.079)
    for (let k = -1; k <= 1; k++)
      f.place(m.white, u + pitch / 2 + k * 0.182, y + 7.43, 0.41, 0.096, 11.57, 0.22)
    f.place(m.rough, u, y + 13.19, 0.17, 4.19, 0.78, 0.28, 0.86)
  }
  for (const s of [-1, 1]) {
    const u = s * 16.88
    const y0 = level(823.35, 128.34 - u) + 0.07
    for (const k of [-1, 1]) {
      f.place(m.stone, u + k * 3.17, y + 7.36, 0.13, 2.39, 17.45, 1.34)
      f.place(m.white, u + k * 2.08, y + 7.46, 0.61, 0.42, 16.53, 0.89)
      f.place(m.white, u + k * 1.82, y + 10.25, 0.37, 0.17, 7.38, 0.84)
    }
    f.place(m.stone, u, y + 14.98, 0.35, 8.75, 2.23, 0.94)
    f.place(m.white, u, y + 16.14, 0.4, 8.87, 0.19, 1.11)
    f.window(u, y + 10.24, 3.53, 7.22, 3, bronze, -0.14)
    f.place(m.white, u, y + 6.13, 0.39, 4.27, 0.94, 1.18)
    f.place(m.iron, u, y + 2.56, -0.26, 3.94, 6.4, 0.44)
    f.doorway(u, y0, 0.006)
    f.place(bronze, u, y0 + 4.41, 0.03, 3.59, 2.3, 0.14)
    for (let i = -2; i <= 2; i++) f.place(glass, u + i * 0.69, y0 + 4.4, 0.13, 0.59, 2.11, 0.089)
    for (let i = 0; i < 3; i++) f.place(m.cast, u, y0 - 0.14 - i * 0.146, 1.41 + i * 0.34, 4.82, 0.27, 0.67)
    f.place(m.white, u, y0 - 0.13, 0.52, 4.7, 0.26, 1.31)
    sign(
      'SIMON MUSIC CENTER',
      ...f.at(u, y + 6.12, 1.004),
      3.78,
      0.47,
      east,
      '#b7ad93',
      '#453d33',
      '70px Georgia',
    )
  }
  for (const z of [70.8, 186.9]) {
    const side = face(807, z, z < 100 ? Math.PI : 0)
    side.place(m.stone, 0, y + 8.35, 0.78, 9.3, 18.55, 2.1)
    side.window(0, y + 8.11, 4.28, 11.78, 4, bronze, 1.88)
    side.place(m.white, 0, y + 17.73, 0.81, 9.52, 0.24, 2.29)
  }
  const marker = face(854.7, 105, east + 0.32)
  const start = level(854.7, 105)
  for (const s of [-1, 1]) marker.place(m.iron, s * 1.78, start + 0.89, 0, 0.107, 2.12, 0.1)
  marker.place(m.iron, 0, start + 1.31, 0, 3.62, 1.22, 0.086)
  sign(
    'Jacobs School of Music',
    ...marker.at(0, start + 1.59, 0.061),
    3.56,
    0.6,
    east + 0.32,
    '#791a2b',
    '#fff6e4',
    'bold 78px Georgia',
  )
  sign(
    'Simon Music Center',
    ...marker.at(0, start + 1.01, 0.061),
    3.56,
    0.55,
    east + 0.32,
    '#791a2b',
    '#fff6e4',
    '70px Georgia',
  )
}

function merrill(p: Poly, round?: Poly) {
  const y = level(719.2, 214) + 1.46
  const f = face(719.2, 209.69, 0)
  shell(p, y + 13.85, m.stone, (side, len, x, z) => {
    if (z > 209) return
    side.place(m.white, 0, y + 12.44, 0.028, len, 0.37, 0.44)
    side.place(m.cast, 0, y - 1.57, 0.021, len, 3.14, 0.26)
    if (len < 4.09) return
    const bays = Math.max(1, Math.round(len / 4.9))
    for (let j = 0; j < bays; j++) {
      const u = ((j + 0.5) / bays - 0.5) * len
      for (let i = 0; i < 2; i++)
        side.window(u, y + 2.52 + 5.65 * i, Math.min((len / bays) * 0.6, 3.11), 3.55, 3)
      if (level(x, z) < y - 3.05)
        side.window(u, y - 1.36, Math.min((len / bays) * 0.55, 3), 1.87, 3, bronze, 0.25)
    }
  })
  f.place(m.white, 0, y + 12.24, 0.25, 34.86, 0.28, 0.47)
  f.place(m.white, 0, y + 12.92, 0.25, 34.86, 0.25, 0.51)
  for (let j = -56; j <= 56; j++) f.place(m.stone, j * 0.307, y + 12.57, 0.28, 0.15, 0.58, 0.47)
  for (let j = -3; j <= 3; j++) {
    const u = j * 4.79
    for (const s of [-1, 1]) {
      f.place(m.stone, u + s * 1.92, y + 6.07, 0.179, 0.83, 12.22, 0.61)
      f.place(m.white, u + s * 1.53, y + 6.13, 0.37, 0.189, 11.97, 0.38)
    }
    f.window(u, y + 8.65, 2.95, 3.61, 4, bronze, 0.16)
    f.place(m.white, u, y + 11.23, 0.084, 3.17, 1.18, 0.34)
    if (j >= 0 && j <= 2) {
      const name = ['BACH', 'MOZART', 'BEETHOVEN'][j]
      sign(
        name,
        ...f.at(u, y + 11.19, 0.267),
        name.length * 0.249,
        0.51,
        0,
        '#c4bba5',
        '#726452',
        '76px Georgia',
      )
    }
    if (j === 0) continue
    f.window(u, y + 2.55, 2.95, 3.74, 4, bronze, 0.16)
    for (let k = -3; k <= 3; k++)
      rail(
        m.white,
        f.at(u + k * 0.394, y + 4.64, 0.155),
        f.at(u + k * 0.394, y + 6.59, 0.155),
        0.195,
        0.195,
        10,
      )
    f.place(m.white, u, y + 0.32, 0.14, 3.25, 0.32, 0.53)
  }
  f.doorway(0, y, 0.19)
  f.place(m.white, 0, y + 4.84, 0.32, 3.39, 3.3, 0.49)
  for (const s of [-1, 1]) {
    f.place(m.stone, 1.99 * s, y + 2.99, 0.55, 0.96, 6.2, 1.12)
    for (let j = 0; j < 4; j++) f.place(m.white, s * 1.99, y + 4.95 + j * 0.16, 0.63, 0.99, 0.09, 1.14)
    f.place(m.white, 1.99 * s, y + 6.16, 0.55, 1.14, 0.21, 1.31)
    for (let j = -2; j <= 2; j++) f.place(m.white, s * 1.99 + 0.16 * j, y + 2.29, 1.09, 0.064, 4.67, 0.084)
  }
  sign('M U S I C', ...f.at(0, y + 3.87, 0.581), 2.37, 0.51, 0, '#c4bba5', '#655e4d', '77px Georgia')
  sign('♫', ...f.at(0, y + 5.27, 0.581), 0.96, 1.19, 0, '#c4bba5', '#806c4f', 'bold 104px Georgia')
  f.place(m.cast, 0, y - 1.87, 0.95, 9.03, 3.74, 2.13)
  for (let j = 0; j < 9; j++) {
    const h = 3.15 - j * 0.17
    f.place(m.white, 0, y - 3.31 + h / 2, 2.17 + j * 0.389, 5.15, h, 0.398)
  }
  for (const s of [-1, 1]) {
    f.place(m.stone, s * 3.31, y - 1.23, 2.53, 1.47, 4.41, 5.06)
    f.place(m.white, s * 3.31, y + 1.02, 2.53, 1.57, 0.22, 5.22)
    rail(bronze, f.at(s * 1.97, y + 0.99, 1.64), f.at(s * 1.97, y - 0.64, 5.6), 0.053)
    for (const d of [1.64, 5.6]) {
      const h = d > 3 ? y - 0.64 : y + 0.99
      rail(bronze, f.at(s * 1.97, h - 1.21, d), f.at(s * 1.97, h, d), 0.05)
    }
  }
  if (!round) return
  // The attached round Music Addition has a largely unbroken upper
  // limestone drum over two ribbon windows, with a taller north stair.
  const base = level(719.5, 109)
  const x = 719.64,
    z = 137.82
  const cap = base + 21.4
  shell(round, cap, m.stone, () => {})
  for (let j = 0; j < 56; j++) {
    const a = (j * 2 * Math.PI) / 56
    if (Math.abs(Math.sin(a)) < 0.374) continue
    const side = face(x + 22.46 * Math.sin(a), z + 22.46 * Math.cos(a), a)
    for (const h of [2.16, 5.87]) side.window(0, base + h, 2.32, 2.23, 2, m.lamp, 0.08)
    side.place(m.stone, 0, base + 14.14, 0.06, 2.51, 13.74, 0.25, 1 + 0.083 * Math.sin(73 * j))
    side.place(m.white, 0, base + 7.12, 0.17, 2.55, 0.14, 0.35)
  }
  rail(m.stone, [x, cap, z], [x, cap + 2.79, z], 12.1, 12.1, 52)
  for (let j = 0; j < 5; j++)
    rail(seam, [x, cap + 0.36 + j * 0.48, z], [x, cap + 0.49 + j * 0.48, z], 12.14, 12.14, 52)
  const back = face(719.9, 108.85, Math.PI)
  for (let i = 1; i < 5; i++) back.window(0, base + 2.02 + 3.88 * i, 7.19, 2.14, 5, m.lamp)
  back.doorway(0, base, 0.27)
  back.place(m.cast, 0, base + 3.44, 0.86, 6.44, 0.45, 2.45)
}

export function jacobsSites(buildings: MapData['buildings']): LandmarkSite[] {
  const sites: LandmarkSite[] = []
  const outline = (id: string) => buildings.find((b) => b.code === id)?.p
  const simonBlock = outline('BL181'),
    historic = outline('BL147'),
    annex = outline('BL148')
  function site(name: string, codes: string[], view: number[], build: () => void) {
    sites.push({
      name,
      codes,
      view,
      draw() {
        sign ??= lettering(4)
        build()
      },
    })
  }
  if (outline('BL177'))
    site('Jacobs School of Music · Musical Arts Center', ['BL177'], [868, 9, 300, 12], musicalArts)
  if (simonBlock) site('Simon Music Center', ['BL181'], [869, 110, 249, 9], () => simon(simonBlock))
  if (historic)
    site('Merrill Hall & Music Addition', annex ? ['BL147', 'BL148'] : ['BL147'], [731, 231, 331, 14], () =>
      merrill(historic, annex),
    )
  return sites
}
