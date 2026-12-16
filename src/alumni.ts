import * as T from 'three/webgpu'
import { add, box, m, material, rail, type Mat, type Point } from './builder'
import { lettering } from './lettering'
import { level } from './site'
import type { LandmarkSite } from './housingSite'
import type { MapData } from './world'

const slate = material(0x424e5d, 'concrete')
const copper = material(0x426767, 'concrete', 0.45, 0.42)
const oak = material(0x56392a, 'bark')
const cream = material(0xffefcd, 'limestone')
const rubble = material(0xdbcca9, 'wall')
const blue = material(0x263454)
const wine = material(0x86172f)
const lamp = material(0xffdda0)
const pi = Math.PI
const sides = [-1, 1] as const

// Local zero is the midpoint of the surveyed entry wall. Positive depth
// goes out towards the viewer. Keep the per-site vertical datum on slopes.
function frame(x: number, y: number, z: number, yaw: number) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  const p = (u: number, h: number, v: number): Point => [x + c * u + s * v, y + h, z - s * u + c * v]
  function block(mat: Mat, u: number, h: number, v: number, w: number, t: number, d: number, tint = 1) {
    box(mat, ...p(u, h, v), w, t, d, 0, tint, yaw, 2.1)
  }
  function part(g: T.BufferGeometry, mat: Mat, u: number, h: number, v: number, tint = 1) {
    add(g.rotateY(yaw), mat, p(u, h, v), tint, 2.2)
  }
  function relief(shape: T.Shape, mat: Mat, u: number, h: number, v: number, d: number) {
    part(new T.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: 12 }), mat, u, h, v - d)
  }
  function gable(mat: Mat, u: number, h: number, v: number, w: number, rise: number, d: number) {
    const shape = new T.Shape([new T.Vector2(-w / 2, 0), new T.Vector2(w / 2, 0), new T.Vector2(0, rise)])
    relief(shape, mat, u, h, v, d)
    for (const k of sides) {
      const roll = -k * Math.atan2(rise, w / 2),
        run = Math.hypot(w / 2, rise) + 0.19
      part(
        new T.BoxGeometry(run, 0.14, d + 0.29).rotateZ(roll),
        slate,
        u + (k * w) / 4,
        h + rise / 2 + 0.04,
        v - d / 2,
      )
      part(new T.BoxGeometry(run, 0.12, 0.095).rotateZ(roll), m.iron, u + (k * w) / 4, h + rise / 2, v + 0.15)
    }
  }
  function light(u: number, h: number, v: number, size: number) {
    const shape = (r: number, R: number, t: number, dy: number, mat: Mat) =>
      part(new T.CylinderGeometry(r * size, R * size, t * size, 6), mat, u, h + dy * size, v)
    shape(0.085, 0.04, 0.16, 0.08, m.iron)
    shape(0.14, 0.08, 0.31, 0.315, lamp)
    shape(0.16, 0.16, 0.04, 0.49, m.iron)
    shape(0.02, 0.17, 0.14, 0.58, copper)
    for (let j = 0; j < 6; j++) {
      const ang = (j * pi) / 3
      const point = (a: number, b: number) =>
        p(u + a * size * Math.sin(ang), h + b * size, v + a * size * Math.cos(ang))
      rail(m.iron, point(0.082, 0.16), point(0.142, 0.48), size * 0.009, size * 0.009, 5)
    }
  }
  function sash(u: number, h: number, v: number, w: number, t: number, rows = 3, cols = 2) {
    block(cream, u, h, v + 0.025, w + 0.24, t + 0.24, 0.12)
    block(m.iron, u, h, v + 0.102, w + 0.055, t + 0.055, 0.055)
    block(m.pane, u, h, v + 0.14, w, t, 0.035)
    block(m.stone, u, h - t * 0.5 - 0.09, v + 0.08, w + 0.32, 0.14, 0.27)
    for (let j = 1; j < cols; j++) block(m.white, u + w * (j / cols - 0.5), h, v + 0.17, 0.043, t, 0.045)
    for (let i = 1; i < rows; i++) block(m.white, u, h + t * (i / rows - 0.5), v + 0.17, w, 0.04, 0.045)
  }
  function turned(u: number, h: number, v: number, rotation: number) {
    return frame(...p(u, h, v), yaw + rotation)
  }
  return { p, block, part, relief, gable, light, sash, turned, yaw }
}

// A two-centred arch. The wooden door and surrounding stone use the same
// curve, reversed to leave a real, shaded opening under the porch roof.
function lancet(r: number, spring: number, rise: number) {
  const shape = new T.Shape()
  shape.moveTo(-r, 0)
  shape.lineTo(-r, spring)
  shape.quadraticCurveTo(-r, spring + rise * 0.63, 0, spring + rise)
  shape.quadraticCurveTo(r, spring + rise * 0.63, r, spring)
  shape.lineTo(r, 0)
  shape.closePath()
  return shape
}

function beckChapel() {
  const f = frame(400.72, level(400.72, -53.63) + 0.17, -53.63, 0.1015)
  const { p, block, part, relief, gable, light } = f
  const west = f.turned(-3.08, 0, -4.18, -pi / 2)
  const east = f.turned(17.45, 0, -5.91, pi / 2)
  const back = f.turned(5.18, 0, -7.14, pi)
  // Nave, offset vestry and transverse porch.
  block(rubble, 5.18, 0.34, -4.18, 16.52, 5.08, 5.92)
  west.gable(rubble, 0, 2.88, 0, 5.92, 3.84, 16.52)
  block(rubble, 15.29, -0.02, -5.91, 4.34, 5.13, 4.9)
  east.gable(rubble, 0, 2.545, 0, 4.9, 2.37, 4.34)
  block(m.stone, 0, 0.02, -0.61, 4.3, 0.18, 1.31)
  for (const k of sides) {
    block(rubble, k * 1.565, 1.305, -0.61, 1.17, 3.81, 1.22)
    block(cream, k * 1.89, 2.63, -0.61, 0.53, 0.47, 1.29)
    block(m.iron, k * 1.28, 1.94, 0.12, 0.085, 0.47, 0.25)
    light(k * 1.28, 1.57, 0.25, 1.09)
  }
  const head = new T.Shape()
  head.moveTo(-0.98, 1.93)
  head.quadraticCurveTo(-0.98, 2.72, 0, 3.15)
  head.quadraticCurveTo(0.98, 2.72, 0.98, 1.93)
  head.lineTo(0.98, 3.21)
  head.lineTo(-0.98, 3.21)
  head.closePath()
  relief(head, cream, 0, 0, 0, 1.23)
  // The porch ridge dies into the nave slope.
  gable(rubble, 0, 3.21, 0, 4.3, 2.34, 3.39)
  relief(lancet(0.94, 1.78, 1.05), m.iron, 0, 0.09, -1.17, 0.06)
  relief(lancet(0.845, 1.73, 1), oak, 0, 0.09, -1.13, 0.06)
  for (let i = -4; i <= 4; i++) block(m.iron, i * 0.175, 1.19, -1.093, 0.014, 2.18 - 0.083 * Math.abs(i), 0.026)
  for (const k of sides) {
    for (const y of [0.49, 1.7]) block(m.iron, k * 0.55, y, -1.077, 0.49, 0.053, 0.042)
    block(m.brass, k * 0.12, 1.03, -1.047, 0.05, 0.23, 0.05)
  }

  // Traceried west window, with coloured lights under the lead strips.
  west.relief(lancet(1.12, 1.96, 1.39), cream, 0, 0.55, 0.095, 0.11)
  for (let j = -1; j <= 1; j++) {
    const x = j * 0.61
    west.relief(lancet(0.263, 1.23, 0.3), m.pane, x, 0.85, 0.128, 0.05)
    west.relief(lancet(0.263, j === 0 ? 0.71 : 0.36, j === 0 ? 0.53 : 0.38), m.pane, x, 2.47, 0.128, 0.05)
    for (let i = 0; i < 7; i++) {
      west.block(
        [blue, copper, wine, m.brass, blue, copper, blue][i],
        x,
        0.937 + i * 0.163,
        0.139,
        0.48,
        0.14,
        0.014,
        0.75,
      )
    }
    west.block(m.iron, x, 1.49, 0.163, 0.022, 1.29, 0.021)
  }
  for (const wall of [f, back]) {
    for (let i = 0; i < 4; i++) {
      const u = wall === f ? 3.86 + i * 2.65 : -5.1 + i * 3.42
      const v = wall === f ? -1.22 : 0
      wall.block(cream, u, 1.57, v + 0.055, 0.77, 1.88, 0.16)
      wall.block(m.pane, u, 1.59, v + 0.145, 0.36, 1.48, 0.06)
      for (let j = -2; j <= 2; j++) wall.block(m.iron, u, 1.59 + j * 0.25, v + 0.185, 0.37, 0.025, 0.032)
    }
    wall.block(m.iron, wall === f ? 5.18 : 0, 2.83, wall === f ? -1.09 : 0.13, 16.68, 0.11, 0.15)
  }
  for (const u of [-0.84, 0.84]) east.sash(u, 1.3, 0, 0.58, 1.22)
  for (const u of [-2.5, 12.93]) rail(copper, p(u, -0.3, -1.11), p(u, 2.84, -1.11), 0.052)

  // Octagonal ventilator with standing seams and a flared copper foot.
  const spindle = (top: number, bottom: number, y: number, t: number, mat: Mat) =>
    part(new T.CylinderGeometry(top, bottom, t, 8), mat, 0, y + t / 2, -4.18)
  spindle(0.79, 0.79, 5.6, 1.29, copper)
  spindle(0.61, 0.61, 6.86, 0.92, m.iron)
  for (let j = 0; j < 9; j++) spindle(0.633, 0.633, 6.91 + j * 0.095, 0.025, copper)
  spindle(0.46, 0.72, 7.76, 0.45, copper)
  spindle(0.034, 0.46, 8.21, 5.1, copper)
  for (let j = 0; j < 8; j++) {
    const a = (j * pi) / 4
    const seam = (r: number, y: number) => p(r * Math.sin(a), y, -4.18 + r * Math.cos(a))
    rail(m.iron, seam(0.46, 8.21), seam(0.034, 13.31), 0.014, 0.006, 5)
  }
  const sign = lettering(1)
  block(m.brass, 1.68, 1.29, 0.043, 0.68, 0.35, 0.075)
  sign('BECK CHAPEL', ...p(1.68, 1.29, 0.086), 0.62, 0.145, f.yaw, '#463927', '#efd7ad', '75px Georgia')
}

function lillyLibrary() {
  const f = frame(659.19, level(659.19, -180) + 0.03, -172.08, pi)
  const { block, part, p } = f
  const sign = lettering(2)
  // The seven catalogued levels include the taller stacks and the lower
  // service level at the back of the hill. The plaza face has no sash grid.
  function mass(u: number, a: number, b: number, w: number, t: number) {
    const d = a - b,
      v = (a + b) * 0.5
    block(m.stone, u, (t - 5.6) / 2, v, w, t + 5.6, d)
    block(m.white, u, t + 0.07, v, w + 0.22, 0.18, d + 0.22)
    block(slate, u, t + 0.19, v, w - 0.1, 0.08, d - 0.1)
  }
  mass(0, -0.05, -33.42, 14.84, 12.1)
  mass(0.1, -10.97, -26.7, 35.31, 9.99)
  mass(0.1, -11.4, -26.35, 14.12, 16.95)
  for (const k of sides) {
    mass(k * 11.97, 1.16, -35.89, 9.12, 7.97)
    mass(k * 8.11, 1.26, -11.05, 1.54, 8.46)
    const wing = f.turned(0.1 + k * 17.655, 0, -18.84, (k * pi) / 2)
    for (let j = -2; j <= 2; j++) wing.sash(j * 2.84, -1.19, 0, 1.27, 1.68)
    for (const v of [-27.72, -17, -10.69]) {
      block(m.white, k * 7.46, 10.7, v, 0.27, 2.79, 0.4)
    }
    block(m.white, k * 12.4, 0.84, 1.18, 8.5, 0.43, 0.29)
  }
  const rear = f.turned(0, 0, -33.42, pi)
  for (let j = -2; j <= 2; j++) rear.sash(j * 2.44, -1.87, 0, 1.62, 2.6)
  for (const k of sides) {
    for (let j = -1; j <= 1; j++) rear.sash(k * 11.97 + j * 2.47, -1.9, 2.49, 1.6, 2.5)
  }

  // Double-height piers and a band of small quatrefoil reliefs.
  block(m.stone, 0, 10.67, 0.57, 14.93, 2.9, 1.34)
  block(cream, 0, 9.78, 1.25, 15.04, 0.49, 0.135)
  sign(
    'T H E   L I L L Y   L I B R A R Y',
    ...p(0, 9.78, 1.327),
    5.61,
    0.398,
    pi,
    '#c5bca9',
    '#504738',
    '72px Georgia',
  )
  for (const k of sides) {
    for (let j = 0; j <= 9; j++) {
      const u = k * (3.08 + 0.433 * j)
      block(m.cast, u, 9.78, 1.335, 0.3, 0.31, 0.059, 0.78)
      for (const r of sides)
        for (const q of sides) block(cream, u + 0.067 * r, 9.78 + 0.067 * q, 1.383, 0.094, 0.094, 0.06)
    }
    for (const u of [2.38, 6.84]) {
      block(m.stone, k * u, 5.35, 0.57, u === 2.38 ? 1.57 : 1.15, 8.42, 1.26)
      block(cream, k * u, 9.22, 0.59, u === 2.38 ? 1.62 : 1.23, 0.17, 1.33)
    }
    // Original exhibition banners with a gold fan of pages.
    const u = k * 4.74
    const fabric = k > 0 ? wine : blue,
      color = k > 0 ? '#86172f' : '#263454'
    block(fabric, u, 5.71, 0.17, 2.81, 5.84, 0.097)
    block(m.brass, u, 8.68, 0.18, 2.94, 0.07, 0.13)
    for (let i = -5; i <= 5; i++) {
      const t = i * 0.184
      part(
        new T.BoxGeometry(0.045, 1.28, 0.026).rotateZ(t),
        m.brass,
        u - 0.65 * Math.sin(t),
        5.34 + 0.65 * Math.cos(t),
        0.237,
      )
    }
    sign('INDIANA UNIVERSITY', ...p(u, 8.07, 0.24), 2.42, 0.33, pi, color, '#fcf0cf', '73px Georgia')
    sign('LILLY LIBRARY', ...p(u, 7.53, 0.24), 2.5, 0.5, pi, color, '#fcf0cf', 'bold 85px Georgia')
    sign(
      k > 0 ? 'MANUSCRIPTS' : 'RARE BOOKS',
      ...p(u, 3.65, 0.24),
      2.28,
      0.42,
      pi,
      color,
      '#fcf0cf',
      '82px Georgia',
    )
    block(cream, k * 1.066, 3.09, 0.097, 0.16, 3.48, 0.3)
    block(m.brass, k * 0.5, 3.04, 0.135, 0.985, 3.22, 0.22)
    block(m.pane, k * 0.5, 3.04, 0.26, 0.85, 2.97, 0.055)
    for (const h of [2.2, 4.1]) block(m.brass, k * 0.5, h, 0.309, 0.88, 0.084, 0.065)
    block(m.brass, k * 0.125, 2.72, 0.33, 0.065, 0.83, 0.14)
  }
  block(cream, 0, 4.8, 0.1, 2.4, 0.18, 0.35)
  // The medallion and fluted tablet above the bronze doors.
  for (let i = -3; i <= 3; i++) block(m.cast, i * 0.105, 7.12, 0.108, 0.053, 3.94, 0.16)
  part(new T.CylinderGeometry(0.68, 0.68, 0.24, 36).rotateX(pi / 2), cream, 0, 7.11, 0.25)
  part(new T.TorusGeometry(0.56, 0.056, 6, 32), m.stone, 0, 7.11, 0.391)
  for (let i = 0; i < 12; i++) {
    const angle = (i * pi) / 6
    block(m.cast, 0.46 * Math.cos(angle), 7.11 + 0.46 * Math.sin(angle), 0.38, 0.069, 0.069, 0.037)
  }
  sign('IU', ...p(0, 7.11, 0.394), 0.59, 0.55, pi, '#c5bca9', '#796953', 'bold 96px Georgia')
  // Two flights, an intermediate landing and paired pedestal lanterns.
  for (let i = 0; i < 10; i++) {
    const wide = i < 5,
      top = 0.146 * (i + 1),
      v = 7.8 - i * 0.45 - (wide ? 0 : 1.54)
    block(m.stone, 0, (top - 0.48) / 2, v / 2, wide ? 19.1 : 5.2, top + 0.48, v)
  }
  for (const k of sides) {
    block(m.stone, k * 6.59, 0.33, 2.94, 7.95, 1.65, 3.73)
    block(m.white, k * 6.59, 1.2, 2.94, 8.06, 0.15, 3.89)
    block(m.stone, k * 11.15, 0.09, 4.02, 1.15, 2.41, 5.93)
    block(m.stone, k * 2.67, 1.01, 3.5, 1.16, 2.65, 1.15)
    block(m.white, k * 2.67, 2.39, 3.5, 1.24, 0.13, 1.23)
    rail(m.iron, p(k * 2.67, 2.4, 3.5), p(k * 2.67, 3.58, 3.5), 0.14, 0.068)
    f.light(k * 2.67, 3.56, 3.5, 1.43)
  }
  for (const u of [-2, 0, 2]) {
    const a = p(u, 1.56, 4.19),
      b = p(u, 2.39, 2.21)
    rail(m.iron, a, b, 0.039)
    for (const pt of [a, b]) rail(m.iron, pt, [pt[0], pt[1] - 1.05, pt[2]], 0.037)
  }
}

function deVault() {
  const f = frame(408, level(408, -1367.115) + 0.18, -1367.115, pi + 0.00855)
  const { block, p, part, gable, relief } = f
  const sign = lettering(2)
  // Long upper hall, with the lower south wing offset to the west.
  block(m.stone, 0, 5.92, -12.045, 60.5, 16.1, 13.03)
  f.turned(30.25, 0, -12.045, pi / 2).gable(m.stone, 0, 13.97, 0, 13.03, 4.78, 60.5)
  block(m.stone, 5.92, 1.7, -24.13, 24.82, 6.79, 11.14)
  block(slate, 5.92, 5.18, -24.13, 25.12, 0.19, 11.32)
  const rear = f.turned(0, 0, -18.56, pi)
  for (let j = -7; j <= 7; j++) {
    for (const h of [2.25, 6.58, 10.8]) {
      if (h < 4 && j >= -5 && j <= 1) continue
      rear.sash(j * 3.88, h, 0, 1.81, 1.99, 3, 4)
    }
  }
  for (let j = -2; j <= 2; j++) rear.sash(-5.9 + j * 3.7, 2.46, 11.14, 2.12, 2.64, 4, 4)
  for (const k of sides) {
    const end = f.turned(k * 30.25, 0, -12.045, (k * pi) / 2)
    for (let j = -1; j <= 1; j++) for (const h of [2.39, 6.71, 10.88]) end.sash(j * 3.7, h, 0, 1.78, 2.23, 3, 4)
    // Two tiers of projecting wings and balustraded terraces.
    block(m.stone, k * 11.34, 1.12, -2.54, 14.7, 5.58, 6.05)
    block(cream, k * 11.34, 3.93, -2.54, 14.86, 0.22, 6.29)
    block(m.stone, k * 12.21, 3.31, -4.28, 13.16, 9.58, 2.74)
    block(cream, k * 12.21, 8.11, -4.28, 13.34, 0.27, 2.93)
    for (const u of [4.25, 18.32]) block(m.stone, k * u, 4.56, 0.27, 0.77, 1.18, 0.68)
    for (let j = 0; j < 23; j++) {
      const x = k * (4.91 + j * 0.58)
      rail(cream, p(x, 4.05, 0.28), p(x, 4.55, 0.28), 0.16, 0.102, 8)
      rail(cream, p(x, 4.55, 0.28), p(x, 4.93, 0.28), 0.102, 0.171, 8)
    }
    block(cream, k * 11.32, 4.99, 0.28, 14.8, 0.2, 0.52)
    for (const u of [6.28, 10.89, 15.54]) {
      f.sash(k * u, 1.82, 0.5, 1.98, 1.63, 2, 2)
      f.sash(k * (u + 0.52), 5.98, -2.91, 1.95, 1.9, 3, 2)
      f.sash(k * u, 10.67, -5.53, 1.83, 1.84, 3, 2)
    }
    for (const u of [25.15, 28.25])
      for (const h of [2.27, 6.51, 10.69]) f.sash(k * u, h, -5.53, 1.52, 1.97, 3, 2)

    // Full-height glazed end bays with shallow segmental heads.
    const u = k * 20.93
    block(cream, u, 6.08, -4.26, 4.28, 15.13, 2.66)
    gable(cream, u, 13.64, -2.93, 4.28, 2.35, 6.43)
    const pane = new T.Shape()
    pane.moveTo(-1.57, 0)
    pane.lineTo(-1.57, 9.49)
    pane.quadraticCurveTo(0, 10.75, 1.57, 9.49)
    pane.lineTo(1.57, 0)
    pane.closePath()
    relief(pane, m.pane, u, 1.2, -2.84, 0.12)
    for (const s of sides) block(m.iron, u + 0.55 * s, 6.14, -2.796, 0.061, 9.81, 0.09)
    for (let j = 0; j < 4; j++) block(m.iron, u, 1.3 + j * 2.38, -2.79, 3.14, 0.071, 0.084)
    block(m.cast, u, 12.92, -2.83, 0.68, 1.59, 0.22, 0.55)
    for (let j = 0; j < 9; j++) block(cream, u, 12.21 + j * 0.17, -2.69, 0.56, 0.063, 0.11)
  }
  block(cream, 0, 13.75, -5.48, 60.68, 0.28, 0.48)
  for (let j = -60; j <= 60; j++) block(cream, j * 0.498, 13.45, -5.38, 0.24, 0.23, 0.25)
  block(cream, 0, 6.97, -4.32, 8.02, 14.23, 2.77)
  gable(cream, 0, 14.07, -2.935, 8.02, 3.97, 7.26)
  for (const h of [5.92, 10.53]) for (let i = -1; i <= 1; i++) f.sash(i * 1.55, h, -2.94, 1.29, 2.94, 5, 3)
  for (let i = -1; i <= 1; i++) block(m.white, 1.55 * i, 12.2, -2.87, 1.56, 0.17, 0.38)

  // Arched glazed entrance beneath the central gable.
  block(m.stone, 0, 1.45, -1.47, 7.98, 6.4, 2.96)
  block(cream, 0, 4.73, -1.49, 8.01, 0.24, 3.26)
  function portal(mat: Mat, r: number, rise: number, v: number) {
    const arch = new T.Shape()
    arch.moveTo(-r, 0)
    arch.lineTo(-r, 2.05)
    arch.quadraticCurveTo(0, 2.05 + 2 * rise, r, 2.05)
    arch.lineTo(r, 0)
    arch.closePath()
    relief(arch, mat, 0, 0, v, 0.135)
  }
  portal(cream, 3.64, 1.03, 0.12)
  portal(oak, 3.35, 0.83, 0.19)
  portal(m.pane, 3.21, 0.69, 0.23)
  for (let j = -4; j <= 4; j++) {
    const h = 2.71 - 0.035 * j * j
    block(oak, j * 0.72, h * 0.5, 0.27, 0.086, h, 0.14)
  }
  for (const h of [0.18, 1.21, 2.01]) block(oak, 0, h, 0.27, 6.52, 0.089, 0.13)
  sign(
    'DeVault Alumni Center',
    ...p(0, 3.71, 0.065),
    6.82,
    0.82,
    f.yaw,
    '#c1b6a3',
    '#302a27',
    'bold 84px Georgia',
  )
  for (const k of sides) {
    block(m.brass, k * 0.118, 1.09, 0.381, 0.051, 0.67, 0.08)
    f.light(k * 3.65, 1.61, 0.25, 1.03)
  }

  // Flag and limestone-edged flower bed beside the 17th Street crossing.
  const ground = level(408, -1377.25)
  box(m.stone, 408, ground + 0.16, -1377.25, 2.28, 0.51, 1.78)
  box(m.earth, 408, ground + 0.43, -1377.25, 2.09, 0.07, 1.62)
  for (let j = -4; j <= 4; j++)
    for (const k of sides) {
      add(new T.IcosahedronGeometry(0.134, 0), j % 3 ? wine : cream, [
        408 + j * 0.221,
        ground + 0.59,
        -1377.25 + k * 0.51,
      ])
    }
  rail(m.lamp, [408, ground, -1377.25], [408, ground + 15.69, -1377.25], 0.084, 0.047)
  add(new T.SphereGeometry(0.104, 10, 7), m.brass, [408, ground + 15.71, -1377.25])
  const flag = frame(408, ground, -1377.25, pi + 0.21)
  for (let j = 0; j < 13; j++) flag.block(j % 2 ? m.white : wine, 1.37, 15.48 - j * 0.11, 0, 2.74, 0.11, 0.021)
  flag.block(blue, 0.58, 15.15, 0, 1.16, 0.772, 0.04)
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 10; i++)
      flag.block(m.white, 0.08 + i * 0.11, 14.86 + j * 0.145, 0.023, 0.032, 0.032, 0.013)
  flag.block(wine, 1.08, 13.09, 0, 2.16, 1.36, 0.05)
  sign('IU', ...flag.p(1.08, 13.09, 0.028), 1.01, 0.97, flag.yaw, '#86172f', '#ffffff', 'bold 101px Georgia')
}

export function alumniSites(buildings: MapData['buildings']): LandmarkSite[] {
  const catalog: LandmarkSite[] = [
    { name: 'Beck Chapel', codes: ['BL095'], view: [389.83, -45.17, 55, 14], draw: beckChapel },
    { name: 'Lilly Library', codes: ['BL155'], view: [659, -199, 180, 12], draw: lillyLibrary },
    { name: 'Virgil T. DeVault Alumni Center', codes: ['BL407'], view: [418, -1394, 200, 12], draw: deVault },
  ]
  return catalog.filter((site) => buildings.some((b) => b.code === site.codes[0]))
}
