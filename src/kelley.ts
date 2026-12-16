// Hodge Hall. Plan follows IU BL451 and the Fee Lane skywalk part of BL450.
// Exterior reference: https://cpf.iu.edu/capital-projects/projects/major-new-building/hodge-hall-phase-1.html
// Southwest entry: https://www.ipm.org/2020-01-14/us-news-and-world-report-ranks-kelley-school-of-business-number-1-among-online-mba-programs
import * as T from 'three/webgpu'
import { add, box, m, material, rail, type Mat, type Point } from './builder'
import { lettering } from './lettering'
import { level, randomSource } from './site'
import { spray, vegetation } from './canopy'

const pi = Math.PI,
  W = -pi / 2,
  E = pi / 2,
  S = 0,
  N = pi
const slate = material(0x646c76, 'concrete', 0.99, 0, 0.22)
const bronze = material(0x736a5c, '', 0.42, 0.49)
const zinc = material(0x999895, '', 0.56, 0.35)
const red = material(0x990e20)
const amber = material(0xe7bc78, '', 0.31, 0.18)
amber.emissive.set(0x9d611b)
const warm = material(0xffdfa2, '', 0.17)
warm.emissive.set(0xffdc9d)
const stone = m.stone,
  glass = m.pane

export function kelley(root: T.Group) {
  const print = lettering(),
    random = randomSource(451)
  const y0 = 14.18
  // Elevations have local coordinates with positive depth toward the street.
  function face(x: number, z: number, a: number) {
    const cs = Math.cos(a),
      sn = Math.sin(a)
    function p(u: number, y: number, v: number): Point {
      return [x + u * cs + v * sn, y0 + y, z - u * sn + v * cs]
    }
    function b(
      mat: Mat,
      u: number,
      y: number,
      v: number,
      w: number,
      h: number,
      d: number,
      tint = 1,
      bevel = 0,
    ) {
      box(mat, ...p(u, y, v), w, h, d, bevel, tint, a, mat === stone ? 2.1 : 1.76)
    }
    function beam(
      mat: Mat,
      l: number,
      h: number,
      r: number,
      t: number,
      v: number,
      w: number,
      d: number,
      tint = 1,
    ) {
      add(
        new T.BoxGeometry(Math.hypot(l - r, h - t) + w * 0.35, w, d)
          .rotateZ(Math.atan2(t - h, r - l))
          .rotateY(a),
        mat,
        p((l + r) / 2, (t + h) / 2, v),
        tint,
      )
    }
    function shape(mat: Mat, s: T.Shape, v: number, d: number, tint = 1) {
      const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 8 })
      g.translate(0, 0, v - d / 2).rotateY(a)
      add(g, mat, p(0, 0, 0), tint, 2.02)
    }
    function text(
      label: string,
      u: number,
      h: number,
      v: number,
      w: number,
      height: number,
      bg?: string,
      fg?: string,
      font?: string,
    ) {
      print(label, ...p(u, h, v), w, height, a, bg, fg, font)
    }
    function light(u: number, lo: number, hi: number, w: number, n: number, transom = 0, mat = glass, v = 0) {
      const h = hi - lo,
        y = (hi + lo) / 2
      b(m.iron, u, y, v + 0.04, w + 0.07, h + 0.09, 0.08, 0.65)
      b(mat, u, y, v + 0.085, w - 0.11, h - 0.1, 0.036, 0.68 + random() * 0.6)
      for (let j = 0; j <= n; j++) {
        const edge = !j || j === n
        b(stone, u + (j / n - 0.5) * w, y, v + 0.155, edge ? 0.16 : 0.12, h + 0.13, 0.29, edge ? 0.94 : 1)
      }
      b(stone, u, lo - 0.064, v + 0.177, w + 0.28, 0.135, 0.4, 0.9)
      b(stone, u, hi + 0.065, v + 0.134, w + 0.27, 0.145, 0.285, 1.08)
      if (transom) b(bronze, u, hi - transom, v + 0.143, w, 0.117, 0.105)
    }
    function pier(u: number, h: number, w: number, proj: number) {
      b(stone, u, (h - 3) * 0.5, proj * 0.43, w, h + 3, proj * 0.97, 0.95)
      b(stone, u, (h - 0.18 - 2) * 0.5, proj * 0.87, w * 0.69, h + 1.82, proj * 0.45)
      b(stone, u, h - 0.083, proj * 0.53, w + 0.08, 0.18, proj * 1.19, 1.11, 0.02)
      b(m.white, u, -0.91, proj * 0.53, w + 0.15, 2.82, proj * 1.19, 0.94)
      b(stone, u, 0.48, proj * 0.53, w + 0.19, 0.095, proj * 1.25)
    }
    return { p, b, beam, shape, text, light, pier }
  }
  type Front = ReturnType<typeof face>
  function mass(x: number, r: number, z: number, s: number, h: number, low = -5, tint = 1) {
    box(stone, (x + r) / 2, y0 + (h + low) / 2, (s + z) / 2, r - x, h - low, s - z, 0, tint, 0, 2.1)
    box(m.white, (x + r) / 2, y0 + h - 0.14, (s + z) / 2, r - x + 0.22, 0.3, s - z + 0.22)
    box(m.cast, (x + r) / 2, y0 + h + 0.03, (s + z) / 2, r - x - 0.52, 0.09, s - z - 0.52)
  }
  // The 2014 expansion wraps the old building on two sides. A long slate
  // ridge terminates in a narrow gable above the projecting oriel on Tenth.
  mass(673.63, 748.9, -634.4, -588, 18.47)
  mass(674.34, 736, -595, -586.2, 18.7)
  mass(669, 677.8, -631.28, -601.2, 18.66)
  mass(736, 749.68, -597, -586.78, 13.8)
  mass(748.5, 758.68, -634.25, -599.84, 14.1)
  mass(667.53, 676.35, -602.68, -596.51, 22)
  mass(702.31, 712.06, -588.5, -584.32, 18.93)
  mass(706.86, 712.15, -585, -583.57, 13.22)
  function gable(f: Front, w: number, eave: number, rise: number, d: number) {
    const s = new T.Shape()
    s.moveTo(-w / 2, eave)
    s.lineTo(0, eave + rise)
    s.lineTo(w / 2, eave)
    s.closePath()
    f.shape(stone, s, -d / 2, d)
    for (const k of [-1, 1]) {
      const u = w * k * 0.5
      f.beam(slate, u, eave, 0, eave + rise, -d / 2 - 0.18, 0.17, d - 0.37)
      f.beam(stone, u, eave + 0.14, 0, eave + rise + 0.14, -0.062, 0.255, 0.46)
    }
    f.light(0, eave + 0.35, eave + rise * 0.78, 0.47, 1)
  }
  gable(face(735.98, -590.77, E), 9.15, 18.77, 3.15, 61.85)
  gable(face(707.17, -584.32, S), 9.72, 18.94, 3.39, 8.98)
  gable(face(673.35, -601.81, S), 8.69, 18.71, 3.11, 29.42)
  function base(f: Front, w: number, h: number) {
    f.b(stone, 0, -1.26, 0.055, w, 3, 0.23, 0.83)
    f.b(stone, 0, 0.28, 0.106, w, 0.14, 0.33, 1.06)
    f.b(stone, 0, h - 0.42, 0.08, w, 0.16, 0.27, 0.96)
    f.b(stone, 0, h - 0.21, 0.125, w, 0.16, 0.38, 1.1)
  }
  function crown(f: Front, u: number, w: number) {
    f.b(bronze, u, 16.45, 0.13, w, 5.95, 0.3)
    f.b(glass, u, 15.34, 0.285, w - 0.23, 3.56, 0.056, 0.96 + random() * 0.34)
    f.b(zinc, u, 17.17, 0.37, w, 0.16, 0.19, 0.8)
    f.b(zinc, u, 19.36, 0.4, w, 0.16, 0.22)
    const step = w / 3
    for (let j = 0; j < 3; j++) {
      const x = u - w / 2 + step * (j + 0.5)
      f.b(zinc, x, 18.18, 0.307, step - 0.21, 1.82, 0.14, 0.63)
      for (const k of [-1, 1]) {
        const v = x + k * step * 0.41
        f.beam(zinc, v, 18.2, x, 17.37, 0.416, 0.09, 0.13)
        f.beam(zinc, v, 18.2, x, 19.05, 0.416, 0.09, 0.13)
      }
      f.b(bronze, x, 16.52, 0.353, step - 0.15, 0.066, 0.064)
    }
    for (let j = 0; j <= 3; j++) {
      const x = u + (j / 3 - 0.5) * w
      f.b(zinc, x, 16.73, 0.4, 0.22, 6.52, 0.41)
      f.b(zinc, x, 16.67, 0.62, 0.098, 6.31, 0.13, 1.24)
    }
    f.b(stone, u, 13.43, 0.23, w, 0.16, 0.56)
  }
  function academic(f: Front, w: number, n: number, big: boolean) {
    base(f, w, 18.7)
    const pitch = w / n
    for (let j = 0; j <= n; j++) {
      const start = (j / n - 0.5) * w
      f.pier(start, big ? 20.06 : 9.75, big ? 1.17 : 0.95, big ? 0.83 : 0.67)
      if (j === n) continue
      const u = start + pitch / 2
      if (big) {
        f.light(u, 0.37, 5.64, pitch * 0.64, 3, 1.12, random() < 0.18 ? amber : glass)
        f.b(bronze, u, 6.11, 0.16, pitch * 0.64, 0.79, 0.18)
        for (let i = -1; i <= 1; i++)
          f.b(zinc, u + i * pitch * 0.208, 6.11, 0.24, pitch * 0.183, 0.57, 0.08, 0.54)
        f.light(u, 6.54, 8.86, pitch * 0.62, 5)
        f.light(u, 10.83, 12.45, 1.64, 2)
        crown(f, u, pitch - 0.86)
      } else {
        f.light(u, 1.13, 3.17, pitch * 0.5, 3)
        for (const k of [-1, 1]) {
          f.light(u + k * pitch * 0.218, 6.1, 8.11, 0.87, 1)
          f.light(u + k * pitch * 0.218, 10.73, 12.61, 0.87, 1)
        }
        f.light(u, 14.51, 17.59, pitch * 0.64, 4, 0.91)
      }
    }
  }
  academic(face(688.315, -586.2, S), 26.95, 4, true)
  academic(face(669, -616.96, W), 26.96, 4, true)
  academic(face(724.24, -586.2, S), 22.56, 4, false)
  // Entrance stair tower, a pair of long lantern windows above the porch.
  for (const [f, w] of [
    [face(667.53, -599.58, W), 6.14],
    [face(671.94, -596.51, S), 8.8],
  ] as const) {
    f.b(bronze, 0, 14.61, 0.109, 3.02, 13.99, 0.22)
    for (const k of [-1, 1]) {
      f.b(k < 0 ? glass : amber, k * 0.731, 13.43, 0.242, 1.305, 10.15, 0.071)
      f.b(zinc, k * 0.731, 19.95, 0.255, 1.31, 2.78, 0.08, 0.59)
      f.pier(k * 1.93, 21.72, 0.85, 0.481)
      f.b(stone, k * (w / 2 - 0.33), 14.88, 0.177, 0.5, 14.33, 0.5, 0.95)
    }
    for (let j = -1; j <= 1; j++) f.b(bronze, j * 1.46, 14.74, 0.288, 0.127, 13.81, 0.32)
    for (let j = 0; j < 16; j++) f.b(bronze, 0, 8.5 + j * 0.846, 0.329, 2.95, 0.068, 0.14)
    f.b(m.white, 0, 21.85, 0.155, w, 0.204, 0.44)
  }
  // Segmental spandrels above both openings are extruded, with a second
  // carved band toward the street. Recessed door leaves sit behind them.
  function portico(f: Front, w: number, ground: number) {
    for (const k of [-1, 1]) f.b(stone, k * (w / 4 + 1.07), 3.38, 0, w / 2 - 2.14, 6.76, 0.74)
    const arch = new T.Shape()
    arch.moveTo(-2.16, 4.04)
    arch.quadraticCurveTo(-1.56, 5.04, 0, 5.28)
    arch.quadraticCurveTo(1.56, 5.04, 2.16, 4.04)
    arch.lineTo(2.16, 6.76)
    arch.lineTo(-2.16, 6.76)
    arch.closePath()
    f.shape(stone, arch, 0, 0.74)
    for (const k of [-1, 1]) {
      f.b(stone, k * 2.24, 2.04, 0.4, 0.19, 4.08, 0.19, 1.13)
      const rim = new T.Shape()
      rim.moveTo(k * 2.14, 4.04)
      rim.quadraticCurveTo(k * 1.56, 5.04, 0, 5.28)
      rim.lineTo(0, 5.51)
      rim.quadraticCurveTo(k * 1.69, 5.28, k * 2.35, 4.11)
      rim.lineTo(k * 2.35, 4.04)
      rim.closePath()
      f.shape(stone, rim, 0.405, 0.18, 1.1)
    }
    f.b(m.white, 0, 6.85, 0.025, w, 0.2, 0.95)
    f.b(bronze, 0, 7.22, 0.006, w, 0.58, 0.65, 0.58)
    for (let j = 0; j <= 24; j++) f.b(stone, (j / 24 - 0.5) * (w - 0.11), 7.22, 0.32, 0.105, 0.63, 0.135)
    f.b(stone, 0, 7.54, 0, w + 0.15, 0.17, 0.99, 1.1)
    f.b(stone, 0, 3.18, -5.95, w, 6.5, 0.71)
    f.b(m.iron, 0, 2.47, -5.47, 4.77, 5.3, 0.27)
    f.b(glass, 0, 2.51, -5.3, 4.55, 4.92, 0.13)
    for (let j = -2; j <= 2; j++) f.b(bronze, j * 1.11, 2.5, -5.17, 0.12, 5, 0.18)
    f.b(bronze, 0, 2.56, -5.15, 4.58, 0.13, 0.16)
    for (const k of [-1, 1]) {
      f.b(m.brass, k * 0.189, 1.24, -5.043, 0.06, 0.65, 0.091)
      f.b(m.brass, k * 0.56, 0.24, -5.144, 1.05, 0.44, 0.17)
    }
    f.text('H O D G E   H A L L', 0, 3.03, -5.085, 3.11, 0.39, '#403a31', '#f4dfaf', 'bold 82px Georgia')
    const rise = Math.max(0.38, y0 - ground),
      n = Math.ceil(rise / 0.17)
    for (let j = 0; j < n; j++) {
      const h = (-rise * j) / n
      f.b(m.cast, 0, h - 1, 0.32 + j * 0.364, w - 0.45, 2, 0.39, 0.96, 0.012)
      f.b(stone, 0, h - 0.04, 0.509 + j * 0.364, w - 0.36, 0.078, 0.08, 1.08)
    }
    for (const j of [-1, 0, 1]) {
      const u = (w * 0.5 - 0.82) * j
      for (const end of [0, 1]) {
        const v = 0.38 + end * (n - 1) * 0.364,
          h = (-end * rise * (n - 1)) / n
        rail(zinc, f.p(u, h - 0.08, v), f.p(u, h + 0.88, v), 0.032)
      }
      rail(zinc, f.p(u, 0.88, 0.38), f.p(u, 0.88 - (rise * (n - 1)) / n, 0.38 + (n - 1) * 0.364), 0.042)
    }
  }
  mass(666.84, 674.37, -596.52, -589.8, 0)
  mass(666.84, 674.37, -596.52, -589.8, 6.87, 6.41)
  portico(face(666.84, -593.16, W), 6.72, level(664.8, -593.16))
  portico(face(670.605, -589.8, S), 7.53, level(670.6, -587.8))
  // The stepped stone corner lantern carries a pair of gold wall sconces.
  for (const f of [face(666.84, -589.8, W), face(666.84, -589.8, S)]) {
    f.pier(0, 7.94, 0.91, 0.83)
    f.b(stone, 0, 0.24, 0.81, 1.48, 2.5, 1.11)
    f.b(stone, 0, 1.54, 0.81, 1.55, 0.11, 1.2, 1.15, 0.028)
    f.b(bronze, 0, 1.68, 1.06, 0.53, 0.17, 0.53)
    f.b(warm, 0, 2.06, 1.06, 0.45, 0.64, 0.45)
    for (const k of [-1, 1]) f.b(bronze, k * 0.224, 2.06, 1.29, 0.04, 0.66, 0.04)
    for (const h of [1.88, 2.25, 2.43]) f.b(bronze, 0, h, 1.06, 0.51, 0.05, 0.51)
    rail(bronze, f.p(0, 2.45, 1.06), f.p(0, 2.71, 1.06), 0.4, 0.037, 4)
  }
  const oriel = face(707.18, -584.32, S)
  oriel.light(-2.08, 5.3, 8.28, 2.89, 3, 0.75)
  oriel.light(-2.08, 9.75, 12.35, 2.89, 3, 0.71)
  oriel.light(-2.08, 14.7, 17.38, 2.89, 3, 0.73)
  const bay = face(709.49, -583.57, S)
  for (const h of [5.15, 9.21]) {
    bay.light(0, h, h + 3.14, 3.36, 3, 0.84)
    bay.b(stone, 0, h - 0.27, 0.18, 5.5, 0.22, 0.64)
  }
  oriel.light(2.31, 14.68, 17.37, 3.19, 3, 0.73)
  for (const f of [oriel, bay]) {
    const u = f === bay ? 0 : -2.08
    f.light(u, 1.03, 3.71, 3.4, 4, 0.58)
    f.b(stone, u, 4.04, 0.45, 5.14, 0.47, 1.46)
    for (const s of [-1, 1]) f.b(m.brass, u + s * 0.125, 2.17, 0.28, 0.043, 0.71, 0.14)
  }
  bay.text('KELLEY SCHOOL OF BUSINESS', 0, 4.05, 1.19, 4.58, 0.41, '#85313a', '#fff9f0', 'bold 83px Georgia')
  // Lower return wings and the north annex share narrower limestone reveals.
  function rows(f: Front, w: number, n: number, h: number, count: number, baseY = -0.58) {
    const step = (h - baseY) / count,
      pitch = w / n
    for (let j = 0; j < count; j++) {
      const y = baseY + step * j
      f.b(stone, 0, y + 0.5, 0.06, w, 0.142, 0.224, 1.08)
      for (let i = 0; i < n; i++)
        f.light((i - (n - 1) * 0.5) * pitch, y + 0.68, y + step - 0.82, pitch * 0.57, 2, 0.59)
    }
  }
  rows(face(742.84, -586.78, S), 13.68, 3, 13.8, 3)
  rows(face(749.68, -591.89, E), 10.22, 2, 13.8, 3)
  rows(face(754.03, -599.84, S), 9.29, 2, 14.1, 3)
  rows(face(758.68, -617.04, E), 34.41, 8, 14.1, 3)
  rows(face(735.57, -634.4, N), 26.83, 6, 18.47, 4)
  rows(face(679.38, -634.4, N), 11.45, 3, 18.47, 4)
  rows(face(673.38, -631.28, N), 8.75, 2, 18.66, 4)
  // Tower and stair core north of the lecture halls. Continuous projecting
  // stone spandrels shade the narrow metal-framed ribbon lights.
  mass(690.63, 721.91, -710.85, -629.78, 18.57)
  mass(690.61, 721.94, -710.89, -674, 26.11, 17.61)
  mass(696.44, 716.7, -705.8, -679.73, 28.91, 26.11)
  function ribbon(f: Front, w: number, h: number, n: number) {
    const pitch = w / n
    f.b(bronze, 0, h, 0.075, w, 2.6, 0.16)
    f.b(stone, 0, h - 1.44, 0.24, w + 0.4, 0.29, 0.55)
    f.b(stone, 0, h + 1.34, 0.168, w + 0.4, 0.16, 0.42)
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) * pitch - w * 0.5
      f.b(glass, u, h, 0.173, pitch - 0.23, 2.44, 0.07, 0.64 + random() * 0.74)
      f.b(zinc, u, h, 0.229, 0.069, 2.5, 0.089)
      f.b(bronze, u, h + 0.57, 0.26, pitch, 0.071, 0.1)
    }
    for (let j = 0; j <= n; j++) f.b(stone, j * pitch - w * 0.5, h, 0.29, 0.255, 2.67, 0.59, 1.03)
  }
  function louver(f: Front, w: number) {
    f.b(m.iron, 0, 27.51, 0.042, w - 0.16, 2.27, 0.11, 1.64)
    const n = Math.round(w / 0.73)
    for (let i = 0; i <= n; i++) f.b(zinc, (i / n - 0.5) * w, 27.51, 0.225, 0.184, 2.42, 0.44)
    for (let j = 0; j < 4; j++) f.b(zinc, 0, 26.66 + j * 0.55, 0.119, w - 0.18, 0.07, 0.08, 0.71)
  }
  for (const side of [-1, 1]) {
    const east = side === 1
    const f = face(east ? 721.94 : 690.61, -692.445, east ? E : W)
    const end = face(706.275, east ? -674 : -710.89, east ? S : N)
    for (let j = 0; j < 7; j++) {
      const h = 1.14 + 3.793 * j
      ribbon(f, 36.89, h, 15)
      if (j > 4 || (!east && j > 1)) ribbon(end, 31.33, h, 13)
    }
    louver(face(east ? 716.7 : 696.44, -692.765, east ? E : W), 26.07)
    louver(face(706.57, east ? -679.73 : -705.8, east ? S : N), 20.26)
  }
  rows(face(721.91, -654.2, E), 39.6, 9, 18.57, 4)
  mass(681.46, 690.83, -670.02, -649.96, 14.82)
  mass(685.41, 691.1, -674, -664, 14.86)
  mass(682.66, 690.81, -650, -640.79, 14.74)
  mass(686.91, 690.69, -642.21, -635.82, 14.74)
  for (let j = 0; j < 5; j++) {
    const a = (-(j + 0.5) * pi) / 10
    const f = face(690.65 + 7.95 * Math.sin(a), -643.69 + 7.95 * Math.cos(a), a)
    f.b(stone, 0, 4.8, -2.11, 2.56, 19.86, 4.3)
    for (let i = 0; i < 4; i++) f.light(0, -0.06 + i * 3.73, 2.65 + i * 3.73, 1.97, 2, 0.55, glass, 0.09)
    f.b(stone, 0, 14.79, -0.08, 2.67, 0.34, 0.86)
  }
  rows(face(681.46, -659.99, W), 20.06, 4, 4.31, 1)
  rows(face(681.46, -659.99, W), 20.06, 4, 14.81, 1, 10.86)
  // Low rear classroom block and its roof service wing.
  mass(690.63, 718.66, -721.24, -710.78, 8)
  mass(676.96, 720.18, -740.98, -721.23, 7.92)
  mass(690.74, 717.14, -754.05, -740.91, 7.8)
  mass(685.86, 691.05, -748.89, -740, 7.73)
  mass(676.91, 704.02, -738.11, -728.26, 9.92, 7.82)
  rows(face(676.96, -731.1, W), 19.75, 4, 7.92, 2)
  rows(face(683.73, -721.23, S), 13.52, 3, 7.92, 2)
  rows(face(690.63, -716.08, W), 10.32, 2, 8, 2)
  rows(face(720.18, -731.1, E), 19.75, 4, 7.92, 2)
  rows(face(717.14, -747.53, E), 13.04, 3, 7.8, 2)
  rows(face(703.94, -754.05, N), 26.4, 6, 7.8, 2)
  for (const side of [-1, 1]) {
    const f = face(690.465, side > 0 ? -728.26 : -738.11, side > 0 ? S : N)
    f.b(slate, 0, 8.83, 0.09, 27.19, 1.75, 0.22)
    for (let i = -13; i <= 13; i++) f.b(zinc, i, 8.83, 0.22, 0.086, 1.74, 0.18)
  }
  // Elevated connection to Godfrey. Keep the full road and both walks
  // open underneath, with the deep bearing piers only at the two ends.
  mass(639, 681.48, -666.19, -652.04, 10.43, 4.67)
  for (const z of [-652.06, -666.18]) {
    const f = face(660.23, z, z > -660 ? S : N)
    f.b(stone, 0, 4.78, 0.11, 42.54, 0.46, 0.34, 0.91)
    f.b(bronze, 0, 5.24, 0.134, 42.54, 0.25, 0.28)
    f.b(stone, 0, 10.18, 0.135, 42.84, 0.22, 0.51)
    f.b(bronze, 0, 9.84, 0.098, 42.51, 0.13, 0.32)
    for (let i = 0; i < 6; i++) {
      const u = (i - 2.5) * 6.15
      f.light(u, 5.55, 9.58, z > -660 ? 5.61 : 4.12, 4, 0.84)
    }
    for (const x of [640.51, 679.58]) {
      const u = (x - 660.23) * (z > -660 ? 1 : -1)
      f.b(stone, u, 3.35, 0.23, 1.71, 14.39, 0.76, 0.91)
      f.b(stone, u, 4.02, 0.27, 2.56, 1.12, 0.97)
      f.b(stone, u, -0.51, 0.61, 2.26, 2.83, 0.54)
      f.b(stone, u, 10.75, 0.24, 2.09, 0.2, 0.92)
    }
  }
  for (const x of [640.43, 649.36, 657.27, 665.02]) {
    const d = x < 644 ? 6.46 : 3.49
    box(bronze, x, y0 + 10.65, -659.15, 1.81, 0.44, d + 0.16)
    for (const k of [-1, 1]) {
      add(new T.BoxGeometry(0.99, 0.14, d).rotateZ(-k * 0.39), glass, [x + k * 0.424, y0 + 11.02, -659.15])
      for (let j = 0; j < 5; j++)
        add(new T.BoxGeometry(1.03, 0.168, 0.071).rotateZ(-k * 0.39), zinc, [
          x + k * 0.424,
          y0 + 11.03,
          -659.15 + d * (j / 4 - 0.5),
        ])
    }
  }
  // Roof parapets, louvred equipment screens and rooftop exhausts.
  for (const [x, z, w, d, h] of [
    [708.6, -620.92, 19.42, 14.31, 18.53],
    [674.22, -611.27, 3.26, 10.2, 21.08],
    [707.36, -597.12, 45, 2.78, 18.82],
    [742.91, -592.22, 8, 7.3, 13.93],
  ]) {
    box(m.white, x, y0 + h + 0.74, z, w, 1.35, d)
    for (const k of [-1, 1]) {
      box(zinc, x, y0 + h + 0.81, z + (k * d) / 2, w - 0.3, 0.95, 0.08)
      for (let j = 0; j < 4; j++)
        box(m.white, x, y0 + h + 0.44 + j * 0.24, z + (k * d) / 2, w - 0.21, 0.082, 0.14)
    }
  }
  for (let i = 0; i < 25; i++) {
    const x = 681 + random() * 56,
      z = -603 - random() * 18
    rail(zinc, [x, 32.67, z], [x, 33.28, z], 0.27, 0.24, 8)
    rail(m.iron, [x, 33.28, z], [x, 33.43, z], 0.33, 0.34, 8)
  }
  // Signature crimson wayfinding. The trident is a shallow raised emblem.
  function emblem(f: Front, u: number, h: number, v: number, s: number) {
    const line = (x: number, y: number, w: number, d: number) =>
      f.b(m.white, u + s * x, h + s * y, v, w * s, d * s, 0.031, 1.36)
    line(0, -0.01, 0.144, 0.99)
    for (const k of [-1, 1]) {
      line(0, 0.48 * k, 0.32, 0.083)
      line(0.31 * k, 0.1, 0.135, 0.514)
      line(0.31 * k, 0.34, 0.298, 0.086)
      f.beam(
        m.white,
        u + k * 0.316 * s,
        h - 0.137 * s,
        u + k * 0.222 * s,
        h - 0.233 * s,
        v,
        0.13 * s,
        0.032,
        1.36,
      )
    }
    line(0, -0.24, 0.53, 0.126)
  }
  function monument(x: number, z: number, a: number) {
    const f = face(x, z, a),
      base = level(x, z) - y0
    f.b(stone, 0, base, 0.07, 5.08, 0.97, 0.81, 0.91, 0.021)
    f.b(stone, 0, base + 0.5, 0.07, 5.22, 0.14, 0.92, 1.14, 0.018)
    f.b(red, 0, base + 1.32, 0.057, 4.87, 1.5, 0.31)
    f.b(bronze, 0, base + 2.08, 0.057, 4.94, 0.065, 0.395)
    emblem(f, -1.795, base + 1.335, 0.235, 0.94)
    f.b(m.white, -1.167, base + 1.335, 0.22, 0.025, 1.14, 0.034)
    f.text('Kelley School', 0.552, base + 1.572, 0.236, 3.17, 0.58, '#990e20', '#fffdf2', 'bold 91px Georgia')
    f.text('of Business', 0.461, base + 1.074, 0.236, 2.93, 0.55, '#990e20', '#fffdf2', 'bold 91px Georgia')
    f.text('HODGE HALL', 0, base + 0.249, 0.49, 2.26, 0.31, '#544c40', '#fffbea', 'bold 72px Georgia')
  }
  monument(680.36, -580.52, -0.38)
  monument(731.46, -579.31, 0)
  for (const [x, z, a] of [
    [664.03, -604.7, W],
    [693.03, -581.62, S],
    [715.41, -581.62, S],
  ]) {
    const f = face(x, z, a)
    const h = level(x, z) - y0
    rail(m.iron, f.p(0, h - 0.09, 0), f.p(0, h + 5.37, 0), 0.094, 0.055)
    rail(m.iron, f.p(0, h - 0.09, 0), f.p(0, h + 0.46, 0), 0.19, 0.13)
    for (const y of [2.72, 5.28]) f.b(m.iron, 0.554, h + y, 0, 1.34, 0.047, 0.074)
    f.b(red, 0.603, h + 4, 0.005, 0.982, 2.54, 0.052)
    emblem(f, 0.603, h + 4.48, 0.041, 0.76)
    f.text('KELLEY', 0.603, h + 3.563, 0.045, 0.96, 0.273, '#990e20', '#fffbea', 'bold 82px Georgia')
  }
  const shrubs = new T.InstancedMesh(spray(true), vegetation(true), 2048)
  const obj = new T.Object3D()
  let index = 0
  for (const [x, z, w, a] of [
    [684.36, -583.55, 18.52, S],
    [728.32, -583.39, 27.44, S],
    [665.78, -618.16, 23.11, W],
    [671.88, -580.04, 4.13, S],
  ]) {
    const f = face(x, z, a)
    const n = Math.round(w / 2.13),
      d = w / n
    for (let j = 0; j < n; j++) {
      const u = d * (j + 0.5) - w / 2
      const [cx, , cz] = f.p(u, 0, 0)
      const h = level(cx, cz) - y0
      f.b(stone, u, h - 0.132, 0, d - 0.012, 0.95, 2.12, 0.84 + random() * 0.22)
      f.b(stone, u, h + 0.35, 0, d - 0.012, 0.092, 2.19, 1.09)
      f.b(m.earth, u, h + 0.389, 0, d - 0.022, 0.024, 1.86)
      for (let k = 0; k < 36; k++) {
        const v = random() * 1.75 - 0.874
        const scale = (0.39 + random() * 0.36) * (v < -0.23 ? 1.44 : 1)
        obj.position.set(...f.p(u + d * (random() - 0.5), h + 0.371, v))
        obj.scale.set(0.46 + random() * 0.21, scale, 0.53 + random() * 0.21)
        obj.rotation.set((random() - 0.5) * 0.35, random() * 2 * pi, (random() - 0.5) * 0.31)
        obj.updateMatrix()
        shrubs.setMatrixAt(index, obj.matrix)
        shrubs.setColorAt(
          index++,
          new T.Color(v < -0.22 ? 0x658045 : 0x94a344).multiplyScalar(0.68 + random() * 0.62),
        )
      }
    }
  }
  shrubs.count = index
  shrubs.receiveShadow = true
  shrubs.name = 'Hodge Hall • Fee Lane and Tenth limestone planters'
  root.add(shrubs)
}
