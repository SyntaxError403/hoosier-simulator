import * as T from 'three/webgpu'
import { add, box, m, material, rail, type Mat, type Point } from './builder'
import { materialColor, positionWorld, texture, vec2 } from 'three/tsl'
import { lettering } from './lettering'
import { level } from './site'
import { turningGlobe, polishedStone } from './ballantineGlobe'
import {
  back,
  centre as Z,
  entrance as G,
  floorAt,
  globeX,
  north as N,
  risers,
  run,
  start,
  storey as H,
  top,
  westView,
} from './ballantineSite'
import type { LandmarkSite } from './housingSite'
import type { MapData } from './world'

const west = -Math.PI / 2,
  east = Math.PI / 2
const nickel = material(0xbbb8b1, '', 0.26, 0.48)
const grout = material(0x847d73)
const frame = material(0x424643, '', 0.33, 0.42)
const sandstone = material(0xf3ead0, 'limestone', 0.92, 0, 0.25)
// Vertical rain staining is continuous across the individual stone panels.
const course = positionWorld.x.add(positionWorld.z)
const streak = texture(m.rough.map!, vec2(course.mul(.57), positionWorld.y.mul(.061))).g
sandstone.colorNode = materialColor.rgb
  .mul(streak.mul(.36).add(.79))
const tile = material(0xede5d4, 'concrete', 0.43, 0, 0.14)
const terrazzo = material(0xe0d9cb, 'sidewalk', 0.51, 0, 0.2)
const wall = material(0xfaf2db, 'limestone', 0.78, 0, 0.15)
const marble = material(0x724730, '', 0.39, 0, 0.15)
const blue = material(0x7f9ba8, '', 0.27, 0.34)
const ice = material(0xabbfc1, '', 0.27, 0.35)
const light = material(0xfff8e2)
const red = material(0x8f1527)
const white = material(0xfffaf0)
const reflective = material(0x375368, '', 0.24, 0.4)
reflective.transparent = true
reflective.opacity = 0.71
reflective.depthWrite = false
const maple = material(0xba8752, 'bark', 0.49, 0, 0.12)
light.emissive.setScalar(1.35)
wall.emissive.setRGB(0.096, 0.083, 0.06)
tile.emissive.setRGB(0.083, 0.079, 0.07)
terrazzo.emissive.setRGB(0.08, 0.075, 0.066)
const line = (a: Point, b: Point, r = 0.032) => rail(nickel, a, b, r, r, 12)
let sign: ReturnType<typeof lettering>

// West and north faces follow BL111. Bands, concrete fins and individual
// double-hung panes follow the repeated bays in the renovation photographs.
function facade(
  x: number,
  z: number,
  yaw: number,
  length: number,
  bays: number,
  roof: number,
  first: number,
  open = false,
) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    pitch = length / bays
  const slab = (mat: Mat, u: number, y: number, d: number, w: number, h: number, t: number, tint = 1) =>
    box(mat, x + c * u + s * d, y, z - s * u + c * d, w, h, t, 0, tint, yaw, 2.85)
  const base = G + first * H
  if (!open) slab(m.stone, 0, (base + 1) / 2, -0.29, length, base - 1, 0.57)
  slab(m.stone, 0, roof - 0.41, -0.18, length, 0.82, 0.35)
  slab(m.cast, 0, roof + 0.045, 0, length + 0.12, 0.09, 0.56)
  for (let i = 0; i < bays; i++) {
    const u = -length / 2 + (i + 0.5) * pitch,
      w = Math.min(1.67, pitch * 0.744)
    const h = roof - base
    if (!open) slab(sandstone, u, base + h / 2, -0.255, pitch - 0.006, h, 0.5, 0.934 + (i % 4) * 0.017)
    else slab(sandstone, u - pitch / 2 + 0.114, base + h / 2, -0.143, 0.228, h, 0.28)
    if (i > 0) slab(m.white, u - pitch / 2, base + h / 2, 0.07, 0.115, h, 0.17)
    for (let j = first; j <= top; j++) {
      const floor = floorAt(j)
      if (floor + 2.7 >= roof) break
      const y = floor + 1.77
      if (open) {
        slab(reflective, u, y, 0.021, w, 1.78, 0.012)
        slab(sandstone, u, floor + 0.425, -0.15, pitch, 0.85, 0.3)
        slab(sandstone, u, floor + H - 0.48, -0.15, pitch, 0.96, 0.3)
        for (const k of [-1, 1])
          slab(sandstone, u + (k * (w + pitch)) / 4, y, -0.15, (pitch - w) / 2, 1.93, 0.3)
      } else {
        // Project the jambs and lintel past the glass to give the sash
        // a real reveal that catches oblique sun and contact shadows.
        for (const side of [-1,1])
          slab(sandstone, u + side*(w/2+.04), y, .088, .084, 1.78, .19)
        slab(m.cast, u, y+.88, .09, w+.17, .095, .20)
        slab(frame, u, y, 0.026, w, 1.71, 0.083)
        slab(
          (i * 3 + j * 5) % 7 === 0 ? ice : (i + j) % 3 === 0 ? blue : m.pane,
          u,
          y,
          0.075,
          w - 0.105,
          1.57,
          0.04,
        )
      }
      slab(frame, u, y + 0.02, 0.112, w, 0.072, 0.086)
      slab(m.cast, u, y - 0.903, 0.092, w + 0.14, 0.12, 0.29)
      if (j === 3) slab(m.cast, u, floor + 0.1, 0.14, pitch, 0.19, 0.32)
    }
  }
}
function exterior() {
  const cap = 42.13,
    crown = 45.86
  // The offset wings have different ground lines on the two sides of the hill.
  // BL111 steps out at the globe lobby. Continue the tower above its roof
  // and close the narrow return between the tower and the service wing.
  // End walls above the lower wing roofs and the mechanical block.
  box(sandstone, 454.06, 15.76, -7.26, .46, 1.18, 22.5)
  box(sandstone, 473.91, 11.47, -4.34, .56, 2.05, 9.68)
  box(sandstone, 462.82, 44, 32.76, 17.98, 3.76, .46)
  box(sandstone, 445.8, 44, 51.52, 17.98, 3.76, .46)
  facade(453.83, -9.155, west, 26.29, 12, cap, 1)
  box(sandstone, 454.11, 8.22, -20.4, .57, 14.57, 3.81)
  facade(453.83, 18.25, west, 28.52, 13, cap, -1)
  facade(471.81, 16.5, east, 32.02, 15, cap, -2)
  facade(463.99, -22.3, Math.PI, 20.34, 9, cap, -1)
  facade(474.19, -15.73, east, 13.10, 6, cap, -2)
  facade(474.19, -4.34, east, 9.68, 4, cap, 0)
  facade(473, .49, 0, 2.38, 1, cap, 0)
  facade(472.88, 32.52, Math.PI, 2.14, 1, crown, -2)
  facade(435.87, 51.76, 0, 1.78, 1, crown, 0)
  facade(454.78, 77.34, east, 51.18, 23, cap, 0)
  facade(436.8, 79.1, west, 54.64, 25, cap, 0)
  facade(445.8, 103.03, 0, 18, 8, cap, 0)
  facade(444.55, 32.51, Math.PI, 19.03, 8, crown, 0)
  facade(464.3, 51.76, 0, 19.28, 8, crown, -1)
  facade(473.97, Z, east, 19.21, 8, crown, -2)
  facade(434.98, Z, west, 19.21, 8, crown, 1, true)
  for (const [x, z, w, d, y] of [
    [464, -10.91, 20.34, 22.78, cap],
    [462.82, 16.5, 17.98, 32.02, cap],
    [445.8, 77.38, 18.12, 51.22, cap],
    [454.44, Z, 39.1, 19.24, crown],
    [444.4, -7.27, 19.1, 22.57, 15.52],
    [484.3, -4.21, 25.25, 9.8, 10.51],
  ]) {
    box(m.roof, x, y - 0.31, z, w, 0.62, d)
    for (const side of [-1, 1]) {
      box(m.stone, x, y, z + side * (d / 2 - 0.13), w, 0.46, 0.25)
      box(m.stone, x + side * (w / 2 - 0.13), y, z, 0.25, 0.46, d)
    }
  }
  box(m.stone, 455.4, 49.1, Z, 20.45, 6.6, 12.8)
  box(m.cast, 455.4, 52.49, Z, 20.74, 0.18, 13.09)
  for (const side of [-1, 1])
    for (let i = -4; i <= 4; i++) box(frame, 455.4 + 2.08 * i, 49.35, Z + side * 6.43, 1.52, 1.15, 0.12)
  box(sandstone, 442.11, 23, 104.8, 10.72, 38, 3.58)
  for (let j = 0; j < 8; j++)
    for (const dx of [-2.15, 0, 2.15]) {
      box(blue, 442.11 + dx, floorAt(j) + 1.75, 106.63, 1.43, 1.85, 0.1)
      box(frame, 442.11 + dx, floorAt(j) + 1.8, 106.71, 1.48, 0.07, 0.12)
    }
  box(sandstone, 484.45, 5.4, -4.35, 24.9, 10.17, 9.9)
  for (const side of [-1, 1]) {
    const z = -4.35 + side * 5
    for (let bay = 0; bay < 9; bay++) {
      const x = 475.6 + bay * 2.34
      box(frame, x, 8.16, z, 1.7, 1.86, .12)
      box(m.pane, x, 8.16, z + side * .07, 1.55, 1.71, .04)
      box(frame, x, 8.16, z + side * .11, .075, 1.72, .05)
      box(m.cast, x, 7.18, z, 1.95, .14, .36)
    }
  }
  for (const side of [-1, 1]) {
    const x = globeX + side * 5.56
    box(sandstone, x, 8.71, -18.44, 7.19, 13.48, 0.3)
    box(m.stone, x, 12.45, -18.66, 7.15, 0.08, 0.26)
  }
  box(sandstone, 434.99, 8.71, -7.25, 0.38, 13.48, 22.39)
  for (let i = 0; i < 9; i++) box(grout, 444.48, 7.02 + 0.94 * i, -18.647, 18.79, 0.019, 0.014)

  box(sandstone, 444.5, 8.5, 3.95, 19, 13.8, 0.35)
  box(sandstone, 452.04, 8.7, -18.49, 4.12, 13.5, 0.28)
  box(sandstone, 438.03, 8.73, -18.47, 5.32, 13.51, 0.28)
  box(sandstone, globeX, 12.75, -18.52, 5.15, 5.37, 0.36)
  box(m.cast, globeX, N + 2.85, -19.23, 5.42, 0.22, 2.19)
  box(m.stone, globeX, 3, -19.46, 4.3, 6, 1.86)
  for (let i = 0; i < 12; i++) {
    const z = -30.2 + ((i + 0.5) * 3.55) / 12,
      h = 4.12 + (1.95 * (i + 1)) / 12
    box(m.cast, globeX, h - 0.92, z, 3.83, 1.84, 3.55 / 12)
  }
  box(m.paving, globeX, 5.4, -23.77, 3.9, 1.34, 5.76)
  for (let i = 0; i < 6; i++)
    box(
      m.cast,
      globeX,
      6.07 + (1.04 * (i + 1)) / 6 - 0.67,
      -20.89 + ((i + 0.5) * 2.32) / 6,
      3.94,
      1.34,
      2.32 / 6,
    )
  for (const side of [-1, 1]) {
    const x = globeX + side * 1.81
    for (let i = 0; i < 12; i++)
      box(m.stone, x, 3.1 + i * 0.163, -30.2 + ((i + 0.5) * 3.55) / 12, 0.27, 3.28, 0.3)
    box(m.stone, x, 4.94, -23.77, 0.27, 3.28, 5.76)
    for (let i = 0; i < 6; i++)
      box(m.stone, x, 5.1 + i * 0.173, -20.89 + ((i + 0.5) * 2.32) / 6, 0.27, 3.28, 0.39)
    line([x, 5.13, -30.2], [x, 7.08, -26.65])
    line([x, 7.08, -26.65], [x, 7.08, -20.89])
    line([x, 7.08, -20.89], [x, 8.12, -18.57])
    for (const [z, y] of [
      [-30.2, 5.13],
      [-26.65, 7.08],
      [-24.1, 7.08],
      [-20.89, 7.08],
      [-18.58, 8.12],
    ])
      line([x, y - 1.08, z], [x, y, z])
  }
  sign(
    'BALLANTINE  HALL',
    globeX,
    N + 2.52,
    -18.79,
    3.78,
    0.4,
    Math.PI,
    '#dfd7c3',
    '#2d2923',
    'bold 78px Georgia',
  )
}
function portico() {
  // Ground-floor opening between the two masonry returns.
  box(m.stone, 434.86, G / 2 - 0.18, Z, 0.37, G - 0.36, 19.23)
  for (const side of [-1, 1]) {
    box(m.stone, 435.02, G + 1.79, Z + side * 6.67, 0.42, 3.58, 5.9)
    box(m.stone, 425.4, 9.12, Z + side * 3.08, 15.7, 5.75, 0.74)
    for (let k = 0; k < 5; k++) {
      const x = 418.25 + (k + 0.5) * 0.38,
        y = 11.22 + (0.78 * (k + 1)) / 5
      box(m.cast, x, y - 0.56, Z + side * 1.07, 0.38, 1.12, 2.14)
    }
    const z = Z + side * 2.25
    for (const offset of [0, 1, 2, 3])
      box(sandstone, 418.26 + offset * 0.64, 10.84 + offset * 0.2, z, 0.66, 2.34, 0.52)
    box(m.stone, 426.15, 11.31, z, 12.2, 1.37, 0.43)
    for (let i = 0; i < 4; i++) {
      const x = 420.2 + 3.95 * i
      line([x, 12.03, z], [x, 12.99, z])
    }
    line([420.15, 12.99, z], [432.05, 12.99, z])
    line([418.05, 12.17, z], [420.15, 12.99, z])
    for (const x of [425.4, 429.23, 433.2]) {
      for (let i = 0; i < 7; i++)
        box(sandstone, x, 12.268 + i * 0.535, Z + side * 3.46, 0.89, 0.53, 1.05, 0.009, 0.95 + i * 0.009)
      box(m.cast, x, 12.08, Z + side * 3.46, 1.09, 0.18, 1.21)
    }
    const at = Z + side * 2.61
    box(frame, 434.93, G + 1.32, at, 0.13, 2.62, 2.11)
    box(ice, 434.84, G + 1.34, at, 0.067, 2.4, 1.98)
    for (const h of [0.31, 1.02, 1.12, 2.47]) box(nickel, 434.77, G + h, at, 0.14, 0.083, 2.1)
    for (const d of [-1, 0, 1]) box(nickel, 434.76, G + 1.32, at + d, 0.095, 2.61, 0.073)
    box(frame, 434.75, G + 1.39, Z + side * 1.59, 0.2, 2.79, 0.115)
    for (const y of [0.69, 2.31]) box(nickel, 434.6, G + y, at - 0.16, 0.16, 0.11, 0.09)
    // Fold the middle leaves against the reveals, leaving a clear opening.
    box(blue, 435.57, G + 1.21, Z + side * 1.62, 1.46, 2.37, 0.068)
    box(nickel, 435.58, G + 0.98, Z + side * 1.56, 1.51, 0.11, 0.09)
    box(nickel, 436.28, G + 1.23, Z + side * 1.61, 0.104, 2.45, 0.099)
    for (let i = 0; i < 5; i++) box(m.stone, 432.1 + i * 0.57, 13.69, Z + side * 3.62, 0.56, 3.4, 0.39)
    for (let i = 0; i < 6; i++) box(grout, 433.34, 12.35 + i * 0.535, Z + side * 3.414, 2.87, 0.023, 0.02)
    box(frame, 424.41, 12.46, Z + side * 2.84, 0.65, 0.95, 0.65, 0.092)
    box(m.iron, 424.41, 12.98, Z + side * 2.84, 0.73, 0.12, 0.73, 0.049)
  }
  for (let i = 0; i < 3; i++)
    box(sandstone, 432 + ((i + 0.5) * 1.03) / 3, 11.51 + (i + 1) * 0.16, Z, 1.03 / 3, 1.0, 6.76)
  box(m.cast, 426.09, 9, Z, 11.92, 5.9, 6.38)
  box(m.paving, 426.09, 11.974, Z, 11.92, 0.052, 6.36)
  box(m.cast, 434.05, 11.93, Z, 2.1, 1.09, 7.53)
  box(m.cast, 429.4, 15.83, Z, 11.25, 0.36, 19.21)
  box(frame, 429.4, 16.06, Z, 11.37, 0.11, 19.29)
  for (let i = 0; i < 9; i++) box(grout, 424.06 + i * 1.29, 15.642, Z, 0.024, 0.02, 19.11)
  for (const z of [-1.8, 0, 1.8])
    for (const x of [426.2, 430.3, 433.22]) box(light, x, 15.594, Z + z, 0.88, 0.055, 0.31)
  box(frame, 434.83, G + 2.92, Z, 0.27, 0.59, 7.34)
  sign(
    'E L I S H A     B A L L A N T I N E     H A L L',
    434.681,
    G + 2.92,
    Z,
    7.28,
    0.52,
    west,
    '#ebe3cc',
    '#241f19',
    'bold 78px Arial',
  )
  for (const x of [418.18, 419.18, 420.27]) {
    const y = 11.27 + (x - 418.18) * 0.37
    line([x, y, Z], [x, y + 0.96, Z], 0.038)
  }
  line([418.13, 12.19, Z], [420.38, 13.052, Z], 0.047)
  const x = 414.66,
    z = 36.79,
    y = level(x, z)
  for (const offset of [-1.61, 1.61]) box(frame, x, y + 1.05, z + offset, 0.1, 2.32, 0.12)
  box(red, x, y + 1.52, z, 0.145, 1.28, 3.23)
  sign('Ballantine Hall', x - 0.081, y + 1.67, z, 3.09, 0.56, west, '#841c2b', '#fff0cd', '76px Arial')
  sign(
    '1020 East Kirkwood Avenue',
    x - 0.083,
    y + 0.99,
    z,
    3.15,
    0.212,
    west,
    '#e6dac4',
    '#372b1d',
    'bold 71px Arial',
  )
}
function corridor(x: number, y: number, z: number, w: number, d: number, h: number) {
  box(tile, x, y - 0.11, z, w, 0.22, d)
  box(white, x, y + h - 0.13, z, w, 0.18, d)
  const alongX = w > d,
    n = Math.max(1, Math.floor(Math.max(w, d) / 2.72))
  for (let i = 0; i < n; i++) {
    const f = (i + 0.5) / n - 0.5
    const u = x + (alongX ? w * f : 0),
      v = z + (alongX ? 0 : d * f)
    box(frame, u, y + h - 0.245, v, 1.25, 0.055, 0.69)
    box(light, u, y + h - 0.296, v, 1.18, 0.049, 0.62)
    for (const sign of [-1, 1]) box(nickel, u + sign * 0.63, y + h - 0.277, v, 0.03, 0.046, 0.66)
  }
}
function door(x: number, y: number, z: number, dir: 1 | -1, id: string) {
  box(frame, x, y + 1.16, z, 1.24, 2.32, 0.16)
  box(maple, x, y + 1.135, z + dir * 0.09, 1.09, 2.26, 0.072)
  box(blue, x - 0.252, y + 1.59, z + dir * 0.131, 0.223, 0.88, 0.036)
  box(nickel, x + 0.364, y + 1.014, z + dir * 0.18, 0.19, 0.06, 0.097)
  sign(id, x - 0.85, y + 1.53, z + dir * 0.111, 0.374, 0.19, dir === 1 ? 0 : Math.PI, '#322e26', '#ffffff')
}
function flight(x: number, y: number, z: number, axis: 'x' | 'z', way: 1 | -1, width: number, n = risers) {
  const depth = run / n,
    rise = H / 2 / n
  const p = (along: number, side: number, h: number): Point =>
    axis === 'x' ? [x + along * way, y + h, z + side] : [x + side, y + h, z + along * way]
  function block(mat: Mat, at: Point, w: number, h: number, d: number) {
    if (axis === 'x') box(mat, ...at, d, h, w)
    else box(mat, ...at, w, h, d)
  }
  for (let i = 0; i < n; i++) {
    const at = (i + 0.5) * depth,
      h = (i + 1) * rise
    block(terrazzo, p(at, 0, h - 0.115), width, 0.23, depth + 0.002)
    block(frame, p(at - depth * 0.365, 0, h + 0.003), width - 0.07, 0.007, 0.044)
  }
  const soffit = new T.BoxGeometry(Math.hypot(run, H * 0.5) + 0.08, 0.145, width)
  soffit.rotateZ(Math.atan2(H / 2, run))
  soffit.rotateY(axis === 'x' ? (way > 0 ? 0 : Math.PI) : (-way * Math.PI) / 2)
  add(soffit, wall, p(run / 2, 0, H / 4 - 0.2))
  for (const side of [-1, 1]) {
    const v = side * (width / 2 - 0.1)
    for (const h of [0.44, 0.94]) line(p(-0.07, v, h), p(run + 0.07, v, H / 2 + h), h > 0.5 ? 0.044 : 0.02)
    for (const f of [0.025, 0.34, 0.66, 0.975])
      line(p(f * run, v, H * 0.5 * f), p(f * run, v, H * 0.5 * f + 0.94), 0.025)
  }
}

function classroom(y: number) {
  const z = Z - 6.08
  corridor(441, y, z, 11.78, 5.47, H)
  box(wall, 446.9, y + 1.65, z, 0.22, 3.36, 5.47)
  box(frame, 446.66, y + 1.61, z, 0.16, 1.89, 3.5)
  box(white, 446.56, y + 1.61, z, 0.06, 1.75, 3.35)
  sign('INDIANA  UNIVERSITY', 446.512, y + 1.91, z, 2.81, 0.4, west, '#841a2a', '#fff7da', 'bold 66px Georgia')
  sign('Welcome to Bloomington', 446.512, y + 1.42, z, 2.72, 0.3, west, '#fffaed', '#40332c', '62px Georgia')
  for (const dx of [438.3, 440.6, 445.19])
    for (const dz of [-1, 1]) {
      const at = z + dz
      box(white, dx, y + 0.748, at, 0.89, 0.058, 1.22, 0.012)
      for (const s of [-1, 1]) {
        box(nickel, dx, y + 0.35, at + s * 0.52, 0.05, 0.714, 0.055)
        box(frame, dx, y + 0.055, at + s * 0.52, 0.7, 0.045, 0.07)
      }
      box(red, dx - 0.598, y + 0.46, at, 0.448, 0.062, 0.498, 0.025)
      box(red, dx - 0.802, y + 0.753, at, 0.051, 0.41, 0.49, 0.024)
      for (const k of [-1, 1])
        for (const v of [-1, 1])
          box(nickel, dx - 0.6 + k * 0.163, y + 0.23, at + v * 0.195, 0.037, 0.445, 0.037)
    }
}
function mainStairs() {
  for (let f = 0; f <= top; f++) {
    const y = floorAt(f),
      tag = f ? ' ' + f : ' G'
    corridor(441.04, y, Z, 12.24, 6.68, H)
    for (const k of [-1, 1]) {
      const z = Z + k * 3.36
      if (k === 1 || (f !== 0 && f !== 3)) {
        box(wall, 441.02, y + 1.68, z, 12.26, 3.36, 0.18)
        box(frame, 441.02, y + 0.081, z - k * 0.102, 12.26, 0.162, 0.051)
        for (let i = 0; i < 3; i++)
          door(
            437.38 + 3.68 * i,
            y,
            z,
            -k as 1 | -1,
            tag.trim() + (i + (k === 1 ? 4 : 1)).toString().padStart(2, '0'),
          )
      } else {
        box(wall, 438.32, y + 1.68, z, 6.81, 3.36, 0.18)
        door(439.02, y, z, 1, f ? '312' : 'G01')
        if (f === 3) {
          classroom(y)
          box(wall, 445.81, y + 1.68, z, 2.75, 3.36, 0.18)
          sign('314', 444.94, y + 1.64, z + 0.112, 0.4, 0.236, 0, '#392d27')
        }
      }
      box(wall, 450.45, y + 1.67, Z + k * 2.74, 6.81, H, 0.18)
      for (let j = 0; j < 8; j++) box(grout, 450.45, y + 0.41 + j * 0.447, Z + k * 2.646, 6.81, 0.008, 0.009)
      for (let j = 0; j < 5; j++) box(grout, 447.9 + j * 1.3, y + 1.7, Z + k * 2.646, 0.008, H, 0.009)
      box(frame, 450.45, y + 0.09, Z + k * 2.638, 6.81, 0.17, 0.024)
      box(marble, 447.16, y + 1.68, Z + k * 2.971, 0.38, 3.36, 0.65)
      box(frame, 441.17, y + H - 0.224, Z + k * 2.05, 11.91, 0.013, 0.016)
    }
    for (let j = 0; j < 10; j++) box(grout, 435.72 + j * 1.184, y + H - 0.23, Z, 0.017, 0.016, 6.58)
    for (const k of [-1, 1]) {
      const u = 446.94,
        v = Z + k * 2.97
      sign(f ? String(f) : 'G', u, y + 1.77, v, 0.5, 0.565, west, '#83172a', '#fff6dd')
    }
    const panel =
      f < top ? 'STAIRS    ↑   ' + (f + 1) + (f ? '      ↓   ' + (f - 1 || 'G') : '') : 'FLOOR 8      ↓   7'
    box(marble, 447.07, y + H - 0.426, Z, 0.39, 0.49, 5.58)
    sign(panel, 446.84, y + H - 0.425, Z, 2.69, 0.334, west, '#593e30', '#fff5e3', 'bold 70px Arial')
    if (f === 0) {
      box(wall, 447.22, y + 1.33, Z + 1.32, 0.16, 2.66, 2.62)
      box(frame, 447.1, y + 1.137, Z + 1.33, 0.15, 2.274, 1.13)
      box(nickel, 447.008, y + 1.087, Z + 1.33, 0.05, 2.17, 1.03)
      box(frame, 446.97, y + 1.087, Z + 1.33, 0.03, 2.17, 0.02)
      sign('ELEVATOR', 446.988, y + 2.43, Z + 1.33, 0.956, 0.19, west, '#4b433e')
    }
    if (f < top) {
      flight(start, y, Z - 1.34, 'x', 1, 2.52)
      flight(back, y + H / 2, Z + 1.34, 'x', -1, 2.52)
      const landing = y + H / 2
      box(terrazzo, back + 1.72, landing - 0.135, Z, 3.44, 0.27, 5.38)
      box(light, back + 1.68, landing + H - 0.324, Z, 0.58, 0.065, 1.32)
      sign('↱   ' + (f + 1), 453.446, landing + 1.62, Z - 1.06, 1.54, 0.79, west, '#8c1c2f', '#ffead1')
      sign('↰   ' + (f || 'G'), 453.446, landing + 1.62, Z + 1.06, 1.54, 0.79, west, '#675b4c', '#fff3de')
      sign('BALLANTINE  HALL', 435.25, y + H + 1.71, Z, 2.56, 0.342, east, '#791423')
    } else {
      box(wall, 447.25, y + 1.76, Z, 0.21, H, 5.51)
      sign('BALLANTINE  HALL', 447.13, y + 1.75, Z, 3.23, 0.455, west, '#871a29')
    }
    if (f > 0) box(wall, 435.099, y + 1.75, Z, 0.19, 3.5, 2.58)
  }
  box(wall, 453.59, G + 15.6, Z, 0.24, 33, 5.58)
  box(wall, 451.13, G - 1.46, Z, 7.87, 2.88, 5.58)
  box(marble, 441.85, G + 1.65, 36.1, 0.21, 3.4, 4.99)
  sign(
    'NORTH   •   GLOBE   →',
    443.24,
    G + 2.81,
    Z - 3.45,
    2.99,
    0.37,
    0,
    '#633e2f',
    '#fff2d4',
    'bold 68px Arial',
  )
  box(marble, 443.26, G + 2.85, Z - 3.54, 3.08, 0.53, 0.14)
}
function northWing() {
  // The ground changes by three half-stories between the two entries.
  corridor(447.35, N, -9.69, 11.83, 18.03, 3.95)
  box(wall, 441.35, N + 1.96, -9.58, 0.22, 3.89, 18.16)
  box(wall, 453.36, N + 1.94, -12.44, 0.19, 3.93, 12.74)
  box(wall, 447.35, N + 1.94, -1.04, 12.14, 3.93, 0.19)
  box(wall, 453.44, N + 1.94, -1.51, 0.12, 3.93, 1.92)
  for (const k of [-1, 1]) {
    box(frame, globeX + 1.62 * k, N + 1.29, -18.42, 0.12, 2.59, 0.13)
    box(blue, globeX + 1.66 * k, N + 1.25, -17.73, 0.06, 2.5, 1.43)
    box(nickel, globeX + 1.59 * k, N + 1.04, -17.73, 0.07, 0.08, 1.47)
    box(wall, globeX + 3.89 * k, N + 1.74, -18.35, 4.42, 3.62, 0.21)
    box(terrazzo, globeX + 3.86 * k, N + 1.69, -18.24, 3.9, 0.02, 0.04)
  }
  sign('STAIRS  &  WEST LOBBY   →', 452.03, N + 2.29, -6.58, 2.49, 0.304, Math.PI, '#6a4631')
  corridor(457.53, N, -4.11, 8.76, 3.91, 3.93)
  box(wall, 457.53, N + 1.96, -6.14, 8.8, 3.94, 0.18)
  box(wall, 455.76, N + 1.96, -2.28, 5.21, 3.94, 0.18)
  for (let k = 0; k < 4; k++) {
    const y = N + (k * H) / 2,
      z0 = k === 0 ? -2.23 : k * 8 - 2 + run,
      z1 = k === 3 ? 33.86 : 6 + k * 8
    corridor(460, y, (z0 + z1) / 2, 3.56, z1 - z0, 4.76)
    if (k < 3) {
      flight(460, y, z1, 'z', 1, 3.45)
      box(wall, 460, y + 5.42, z1 + run / 2, 3.64, 1.87, run)
    }
  }
  for (const side of [-1, 1]) {
    for (let j = 0; j < 31; j++) box(grout, 460 + side * 1.693, N + 0.4 + j * 0.324, 15.55, 0.012, 0.008, 35.92)
    for (const t of [2, 11, 19, 27, 31]) {
      const y = N + ((t < 6 ? 0 : t < 14 ? 1 : t < 22 ? 2 : 3) * H) / 2
      box(frame, 460 + side * 1.69, y + 1.76, t, 0.084, 1.27, 1.87)
      box(t % 2 === 0 ? red : maple, 460 + side * 1.644, y + 1.76, t, 0.023, 1.15, 1.74)
      for (let k = 0; k < 4; k++) {
        box(white, 460 + side * 1.614, y + 1.57 + 0.19 * (k % 3), t - 0.6 + 0.395 * k, 0.012, 0.501, 0.321)
        box(
          k % 2 ? red : blue,
          460 + side * 1.597,
          y + 1.68 + 0.19 * (k % 3),
          t - 0.6 + 0.395 * k,
          0.012,
          0.074,
          0.253,
        )
      }
    }
  }
  box(wall, 461.82, N + 4.46, 15.37, 0.24, 10.78, 43.98)
  box(wall, 458.21, N + 4.46, 15.66, 0.22, 10.78, 35.98)
  for (let i = 0; i < 3; i++) {
    for (const side of [-1, 1])
      box(nickel, 460 + side * 1.68, N + (i * H) / 2 + 0.95, i * 8 + 3.65, 0.05, 0.045, 4.61)
    sign('BALLANTINE', 461.688, N + (i * H) / 2 + 1.72, i * 8 + 3, 1.73, 0.22, west, '#85172b')
  }
  corridor(451.7, G, 35.49, 20.02, 4, 3.52)
  corridor(444.49, G, 38.23, 5.19, 1.54, 3.53)
  box(wall, 450, G + 1.66, 33.58, 16.28, 3.4, 0.18)
  box(wall, 454.45, G + 1.66, 37.35, 14.6, 3.4, 0.18)
  for (let k = 0; k < 4; k++) door(445.16 + k * 3.72, G, 33.68, 1, 'G' + (12 + k))
  sign('THE GLOBE   →', 447.44, G + 1.64, 33.705, 1.97, 0.27, 0)
}
export function ballantineSites(buildings: MapData['buildings']): LandmarkSite[] {
  if (!buildings.some((b) => b.code === 'BL111')) return []
  return [
    {
      name: 'Ballantine Hall',
      codes: ['BL111'],
      view: westView,
      draw(root) {
        sign = lettering(6)
        marble.map = polishedStone().map
        exterior()
        portico()
        mainStairs()
        northWing()
        return turningGlobe(root, sign)
      },
    },
  ]
}
