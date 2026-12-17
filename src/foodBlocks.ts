import * as T from 'three/webgpu'
import { add, box, m, material, rail, type Mat } from './builder'
import { lettering } from './lettering'
import { facade, glassPane, type Wall } from './walnutFronts'
import { level } from './site'

const red = material(0xa92331),
  beige = material(0xf2e3cc, 'concrete'),
  edge = material(0xb5a18e, 'concrete')
const slate = material(0x504845, 'concrete'),
  fabric = material(0xde4030),
  bright = material(0xeeb651)
const pi = Math.PI

// https://www.restaurantji.com/in/bloomington/dagwoods-deli-sub-shop-/photos/
// https://www.dagwoodsandwiches.com/images/str-kirk.png
function awning(f: Wall, u: number, w: number, cloth: Mat) {
  f.block(cloth, u, 3.04, 0.88, w, 0.075, 1.57, 1, 0.38)
  f.block(cloth, u, 2.63, 1.59, w, 0.26, 0.06)
  for (const side of [-1, 1]) {
    const a = u + side * (w / 2 - 0.065)
    rail(m.iron, f.at(a, 2.55, 0.16), f.at(a, 2.61, 1.54), 0.022)
    rail(m.iron, f.at(a, 3.28, 0.16), f.at(a, 2.61, 1.54), 0.022)
  }
}
function umbrella(x: number, z: number, shade: Mat, r: number) {
  const y = level(x, z)
  rail(m.lamp, [x, y + 0.05, z], [x, y + 2.55, z], 0.022)
  add(new T.CylinderGeometry(0.09, r, 0.34, 10), shade, [x, y + 2.34, z])
  add(new T.CylinderGeometry(r, r, 0.093, 10, 1, true), shade, [x, y + 2.126, z])
  for (let j = 0; j < 10; j++) {
    const a = (j * pi) / 5
    rail(m.white, [x, y + 2.518, z], [x + Math.sin(a) * r, y + 2.177, z + Math.cos(a) * r], 0.008)
  }
}
export function deliBlock(root: T.Group) {
  root.name = 'Indiana Avenue · Dagwood’s and Fourth'
  const print = lettering(),
    glass = glassPane()
  const f = facade(print, glass, -35.19, 85.445, pi / 2)
  const brick = material(0xbc7864, 'red')
  for (let i = 0; i < 8; i++) {
    const u = 14 - i * 4
    f.block(brick, u, 1.5, 0.06, 3.999, 3.91, 0.19)
    f.block(m.stone, u - 1.85, 0.57, 0.19, 0.44, 1.52, 0.24)
    f.block(m.iron, u, 1.37, 0.17, 3.34, 2.86, 0.16)
    if (i === 0) {
      f.door(13.345, 0, 1.68, 0.29)
      f.windowBay(15.07, 0.27, 1.06, 2.34, 1, 0.29)
      f.text('116', 13.345, 2.37, 0.42, 0.41, 0.16)
    } else if (i === 6) {
      f.door(u, 0, 2.4, 0.29)
      f.text('QDOBA', u, 1.58, 0.418, 1.26, 0.23)
    } else f.windowBay(u, 0.27, 3.17, 2.39, 3, 0.28)
    awning(f, u, 3.57, i < 4 ? fabric : red)
    if (i === 1 || i === 2)
      f.text('Dagwood’s', u, 1.66, 0.446, 1.22, 0.31, '#24181a', '#ffb657', 'bold italic 81px Georgia')
    if (i === 5 || i === 7) f.text('MEXICAN  EATS', u, 1.79, 0.44, 2.03, 0.23)
  }
  f.block(m.stone, -8.12, 1.64, 0.38, 1.16, 3.34, 0.53)
  f.block(m.lamp, -8.12, 1.19, 0.67, 0.8, 1.23, 0.08)
  f.block(m.iron, -8.12, 1.34, 0.724, 0.57, 0.42, 0.07)
  f.text('ATM', -8.12, 2.94, 1.61, 1.1, 0.36)
  for (const s of [-1, 1]) {
    rail(m.iron, f.at(9, 3.97 + s * 0.33, 0.1), f.at(9, 3.97 + s * 0.33, 1.79), 0.04)
    f.text(
      'DAGWOOD’S',
      9 + s * 0.107,
      4.1,
      1.36,
      1.96,
      0.49,
      '#431942',
      '#ff6255',
      '900 88px Arial',
      (s * pi) / 2,
    )
    f.text(
      'D E L I   &   S U B S',
      9 + s * 0.107,
      3.72,
      1.36,
      1.86,
      0.27,
      '#431942',
      '#ffdb50',
      'bold 80px Arial',
      (s * pi) / 2,
    )
  }
  f.block(m.iron, 9, 3.945, 1.36, 0.19, 0.875, 2.01)
  f.text('DAGWOOD’S', 6, 3.89, 0.22, 3.85, 0.64, '#491c34', '#ffd571')
  f.text('QDOBA', -10, 3.89, 0.22, 3.74, 0.66, '#3c2321', '#fff6df')
  const side = facade(print, glass, -44.96, 101.46, 0)
  for (let i = -2; i <= 2; i++) {
    side.windowBay(i * 3.78, 0.35, 3.28, 2.37, 3, 0.19)
    awning(side, i * 3.78, 3.46, red)
  }
  for (const z of [75.23, 78.46, 82.67]) {
    const x = -34.08,
      y = level(x, z)
    umbrella(x, z, z === 75.23 ? bright : red, 1.13)
    rail(m.iron, [x, y + 0.75, z], [x, y + 0.804, z], 0.51, 0.51, 24)
    for (const s of [-1, 1]) {
      const v = z + s * 0.78
      rail(m.iron, [x, y + 0.45, v], [x, y + 0.484, v], 0.24, 0.24, 16)
      for (const dx of [-0.17, 0.17]) {
        rail(m.iron, [x + dx, y, v - 0.14], [x + dx, y + 0.45, v + 0.14], 0.019)
        rail(m.iron, [x + dx, y, v + 0.14], [x + dx, y + 0.45, v - 0.14], 0.019)
        rail(m.iron, [x + dx, y + 0.45, v + 0.17 * s], [x + dx, y + 0.92, v + 0.24 * s], 0.019)
      }
      box(m.iron, x, y + 0.83, v + 0.23 * s, 0.41, 0.17, 0.037)
    }
  }
}

// Front, gable vents and directory: IRMLS 202645762, photos 1–3.
// https://www.atproperties.com/202645762/421-e-3rd-street-bloomington-indiana-47401-irmls
// https://www.magbloom.com/wp-content/uploads/2022/10/BloomMagazine_98_lo.pdf#page=54
// Inferred tenant positions where photography does not show the unit number.
const suites = [
  ['KŪRE  ·  CBD + VAPE', '#eee9e6', '#18161b'],
  ['H2OASIS', '#e7f4f8', '#1b456a'],
  ['LITTLE ITALY MARKET', '#225140', '#fff4d6'],
  ['SMOKE TIME', '#f4ebdf', '#b32b24'],
  ['SMOKE TIME', '#f4ebdf', '#b32b24'],
  ['B-Town Bodega', '#f6ede2', '#94242c'],
  ['FOR LEASE', '#fbd840', '#ba2821'],
  ['RUSH HOUR', '#7b2630', '#fff6e4'],
  ['Tsunami  NAIL & SPA', '#fffafa', '#39202c'],
  ['Gables Bagels', '#922e31', '#fff1cb'],
]
export function colstone(root: T.Group) {
  root.name = 'Colstone Square · Third & Dunn'
  const print = lettering(8),
    glass = glassPane()
  const start = -220.2,
    w = 7.24
  for (let i = 0; i < 10; i++) {
    const x = start + (i + 0.5) * w,
      z = i >= 8 ? 186.56 : 185.46
    const f = facade(print, glass, x, z, 0),
      [name, bg, fg] = suites[i]
    const depth = z - 170
    f.block(beige, 0, 1.89, -depth / 2, w, 10.8, depth)
    f.block(slate, 0, 7.33, -depth / 2, w, 0.1, depth)
    f.block(edge, 0, 3.92, 0.22, w, 1.65, 0.64)
    f.block(beige, 0, 3.94, 0.57, w, 1.42, 0.08)
    f.block(edge, 0, 4.81, 0.35, w, 0.16, 0.81)
    f.block(edge, 0, 3.06, 0.34, w, 0.15, 0.82)
    const right = i % 2 === 0 ? 1 : -1
    f.door(right * 2.72, 0, 1.23, 0.095)
    f.text(String(i + 1), right * 2.72, 2.52, 0.23, 0.22, 0.17)
    f.windowBay(-right * 0.74, 0.69, 5.18, 2.01, 2, 0.08)
    f.text(i === 6 ? 'AVAILABLE' : 'OPEN', right * 1.41, 2.19, 0.275, 0.61, 0.25, '#231528', '#ff6565')
    for (const u of [-1.78, 1.78]) {
      f.block(edge, u, 5.99, 0.054, 2.84, 1.87, 0.22)
      f.windowBay(u, 5.22, 2.54, 1.54, u < 0 ? 3 : 2, 0.19)
      f.block(beige, u, 2.977, 0.49, 0.26, 0.034, 0.23)
    }
    f.block(m.iron, 0, 3.92, 0.684, 4.63, 1.15, 0.18)
    f.text(
      name,
      i === 9 ? 0.48 : 0,
      3.92,
      0.787,
      i === 9 ? 3.55 : 4.54,
      1.06,
      bg,
      fg,
      i === 9 ? 'italic bold 88px Georgia' : 'bold 86px Arial',
    )
    if (i === 9) {
      f.block(red, -1.79, 3.92, 0.785, 1, 1.06, 0.03)
      add(new T.TorusGeometry(0.31, 0.117, 10, 36), bright, f.at(-1.79, 3.94, 0.864))
      for (let j = 0; j < 18; j++) {
        const a = j * 2.4,
          r = 0.26 + (j % 3) * 0.04
        f.block(m.white, -1.79 + Math.cos(a) * r, 3.94 + Math.sin(a) * r, 0.982, 0.043, 0.022, 0.012)
      }
    }
    const triangle = new T.Shape()
    triangle.moveTo(-2.78, 7.28)
    triangle.lineTo(0, 9.78)
    triangle.lineTo(2.78, 7.28)
    triangle.closePath()
    add(new T.ExtrudeGeometry(triangle, { depth: 4.2, bevelEnabled: false }), beige, f.at(0, 0, -4.17))
    for (const s of [-1, 1]) {
      add(new T.BoxGeometry(3.96, 0.13, 4.85).rotateZ(-s * 0.733), slate, f.at(s * 1.42, 8.58, -2.02))
      add(new T.BoxGeometry(3.96, 0.15, 0.15).rotateZ(-s * 0.733), m.white, f.at(s * 1.42, 8.51, 0.42))
      f.block(m.white, s * 3.21, 7.26, 0.14, 0.84, 0.15, 0.5)
    }
    rail(edge, f.at(0, 8.59, 0.035), f.at(0, 8.59, 0.132), 0.546, 0.546, 32)
    rail(m.iron, f.at(0, 8.59, 0.13), f.at(0, 8.59, 0.15), 0.46, 0.46, 32)
    for (let j = -4; j <= 4; j++)
      f.block(slate, 0, 8.59 + j * 0.095, 0.159, 2 * Math.sqrt(0.45 ** 2 - (j * 0.095) ** 2), 0.033, 0.044)
    for (const s of [-1, 1]) {
      f.block(slate, 0, 8.38, -depth / 2 + (s * depth) / 4, w, 0.18, depth * 0.528, 1, s * 0.283)
    }
    if (i === 0 || i === 9) {
      const end = new T.Shape()
      end.moveTo(-depth / 2, 7.23)
      end.lineTo(0, 9.51)
      end.lineTo(depth / 2, 7.23)
      end.closePath()
      add(
        new T.ShapeGeometry(end).rotateY(i === 0 ? -pi / 2 : pi / 2),
        slate,
        f.at(i === 0 ? -w / 2 : w / 2, 0, -depth / 2),
      )
    }
    const rear = facade(print, glass, x, 170, pi),
      h = level(x, z) - level(x, 170)
    rear.door(0, h, 1.52)
    for (const a of [-2, 2]) rear.windowBay(a, h + 5.2, 2.1, 1.52, 2)
  }
  for (const x of [-152.54, -150.85, -149.16]) {
    const z = 187.62,
      y = level(x, z)
    umbrella(x, z, red, 0.82)
    box(m.iron, x, y + 0.79, z, 1.36, 0.072, 0.7)
    for (const s of [-1, 1]) {
      box(slate, x, y + 0.46, z + s * 0.582, 1.39, 0.08, 0.31)
      for (const dx of [-0.49, 0.49])
        rail(m.iron, [x + dx, y, z + s * 0.51], [x + dx, y + 0.77, z - s * 0.24], 0.027)
    }
  }
  for (let j = 0; j < 24; j++) {
    const x = -218.41 + j * 2.98
    box(m.cast, x, level(x, 189.21) + 0.069, 189.21, 1.72, 0.14, 0.171)
  }
  for (const a of [0, pi]) {
    const f = facade(print, glass, -184, 206.37, a)
    if (!a)
      for (const s of [-1, 1]) {
        f.block(edge, s * 1.15, 2.12, 0, 0.34, 5.08, 0.41)
        f.block(m.cast, s * 1.15, 0.33, 0, 0.56, 1.33, 0.72)
      }
    f.block(edge, 0, 4.73, 0, 2.86, 0.15, 0.58)
    f.text('Colstone', 0, 4.16, 0.241, 2.16, 0.89, '#f2e9da', '#172036', 'bold italic 94px Georgia')
    f.text('SQUARE   421', 0, 3.46, 0.241, 2.16, 0.51, '#f2e9da', '#172036')
    for (const [j, num] of [9, 7, 8, 5, 3].entries())
      f.text(suites[num][0], 0, 3.025 - j * 0.326, 0.241, 2.09, 0.32, suites[num][1], suites[num][2])
  }
  box(m.cast, -184, level(-184, 206.37) + 2.91, 206.37, 2.26, 3.45, 0.454)
}
