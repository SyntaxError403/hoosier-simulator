import * as T from 'three/webgpu'
import { add, material, rail, m, box, type Point } from './builder'
import { lettering } from './lettering'
import { paint } from './campusFurniture'
import { level } from './site'
import { facade, glassPane, type Wall } from './walnutFronts'

const west = -Math.PI / 2
const trim = material(0xf5f2e8),
  brick = material(0xe69f7c, 'red')
const slate = material(0x545457, 'concrete'),
  blue = material(0x273951)
const red = material(0xb7261e),
  bulb = material(0xffefcc)
bulb.emissiveNode = null
bulb.emissive.setRGB(2, 1.5, 0.93)

function shopRow() {
  const glass = glassPane(),
    print = lettering()
  return (x: number, z: number, a: number) => facade(print, glass, x, z, a)
}
function art(
  f: Wall,
  angle: number,
  u: number,
  y: number,
  d: number,
  w: number,
  h: number,
  img: T.CanvasTexture,
) {
  const mat = material(0xffffff)
  mat.map = mat.emissiveMap = img
  mat.emissiveNode = null
  mat.emissive.setRGB(0.31, 0.31, 0.31)
  add(new T.PlaneGeometry(w, h).rotateY(angle), mat, f.at(u, y, d), 1, 1, false)
}

function paneDoor(f: Wall, u: number, d = 0.31) {
  f.block(trim, u, 1.27, d, 1.14, 2.54, 0.12)
  f.windowBay(u, 0.17, 0.97, 2.3, 1, d + 0.07)
  f.block(m.lamp, u - 0.36, 1.11, d + 0.23, 0.048, 0.42, 0.076)
  f.block(m.cast, u, 0.032, d + 0.12, 1.23, 0.083, 0.46)
}
function curbNotice(f: Wall, u: number, short = false) {
  const d = 2.02
  f.block(m.lamp, u, 0.79, d, 0.041, 1.93, 0.05)
  f.block(trim, u, 1.47, d, 0.42, 0.56, 0.031)
  f.text(short ? '15 MIN' : 'PARKING', u, 1.59, d + 0.029, 0.4, 0.197, '#faf8ef', '#10162a')
  f.text(short ? 'PARKING' : 'CUSTOMERS', u, 1.45, d + 0.029, 0.4, 0.12, '#faf8ef', '#17314b')
  f.text('ONLY', u, 1.31, d + 0.029, 0.4, 0.143, '#faf8ef', '#ac2029')
}
function openSign(f: Wall, u: number, d: number) {
  f.block(m.iron, u, 1.77, d, 0.83, 0.34, 0.045)
  f.text('OPEN', u, 1.77, d + 0.03, 0.79, 0.307, '#20162c', '#ff5966')
}
function fascia(f: Wall, w: number) {
  f.block(slate, 0, 4.21, -0.59, w, 0.19, 5.16, 1, 0.33)
  for (let j = 0; j < 9; j++)
    f.block(slate, 0, 3.59 + j * 0.126, 1.8 - j * 0.367, w, 0.067, 0.42, 0.86 + 0.14 * (j % 2), 0.33)
  f.block(trim, 0, 3.25, 1.01, w, 0.14, 2.12)
  f.block(trim, 0, 3.39, 2.05, w, 0.27, 0.18)
  f.block(trim, 0, 3.48, 2.15, w, 0.095, 0.1)
  const n = Math.round(w / 5.17)
  for (let i = 0; i <= n; i++) {
    const x = (i / n - 0.5) * (w - 0.36)
    f.block(trim, x, 1.49, 1.71, 0.165, 3.51, 0.165)
    for (const y of [0.19, 3.07]) f.block(trim, x, y, 1.71, 0.25, 0.23, 0.25)
    if (i < n) f.block(bulb, x + w / (2 * n), 3.15, 1.18, 0.48, 0.044, 0.26)
  }
}

function soma(f: Wall) {
  // Blue clapboards and the hand-painted cup over the west end of the return.
  for (let i = 0; i < 22; i++)
    f.block(blue, 3.25, 0.015 + i * 0.155, 0.213, 14.68, 0.17, 0.06, 0.92 + 0.04 * (i % 3), 0.105)
  for (const u of [-2.12, 1.87, 5.16]) f.windowBay(u, 0.61, 3.02, 2.32, 2, 0.36)
  paneDoor(f, 7.48, 0.37)
  openSign(f, 5.68, 0.56)
  f.block(trim, 4.29, 4.06, 2.01, 9.01, 1.23, 0.16)
  const graphic = paint(1024, 160, (c) => {
    c.fillStyle = '#152743'
    c.fillRect(0, 0, 1024, 160)
    c.fillStyle = '#fff9eb'
    c.font = '900 147px Arial'
    c.fillText('soma', 166, 123, 475)
    c.font = 'bold 50px Arial'
    c.fillText('coffeehouse', 669, 60, 325)
    c.fillText('juice bar', 707, 137, 265)
    c.fillStyle = '#c24751'
    c.fillRect(664, 79, 326, 4)
    c.fillStyle = '#f8d477'
    c.font = 'bold 36px Georgia'
    c.fillText('&', 810, 92)
    c.translate(98, 93)
    c.rotate(0.43)
    c.fillStyle = '#fffbed'
    c.beginPath()
    c.arc(0, -17, 44, 0, Math.PI)
    c.fill()
    c.beginPath()
    c.ellipse(2, 33, 61, 7, 0, 0, Math.PI * 2)
    c.fill()
    c.lineWidth = 8
    c.strokeStyle = '#fffbed'
    c.beginPath()
    c.arc(40, -5, 15, -1.8, 1.7)
    c.stroke()
    c.strokeStyle = '#c93535'
    for (const x of [-21, 2, 24]) {
      c.beginPath()
      c.moveTo(x, -22)
      c.bezierCurveTo(x - 26, -45, x + 18, -56, x - 9, -78)
      c.stroke()
    }
  })
  art(f, Math.PI + 0.009, 4.29, 4.06, 2.118, 8.85, 1.122, graphic)
  for (const u of [-2.1, 2.17, 8.32]) curbNotice(f, u, true)
  for (const u of [3.1, 4.65]) {
    f.block(m.iron, u, 0.35, 1.03, 0.077, 0.73, 0.077)
    rail(m.iron, f.at(u, 0.73, 1.03), f.at(u, 0.78, 1.03), 0.43)
    rail(m.iron, f.at(u, 0.01, 1.03), f.at(u, 0.05, 1.03), 0.28)
  }
}
export function jordanSquare() {
  const row = shopRow()
  thirdStreet(row)
  const f = row(913.46, 274.24, west - 0.0094)
  f.block(brick, 0, 1.93, 0.035, 31.93, 4.92, 0.28)
  fascia(f, 32.22)
  // North bay, flat storefront lettering below the gutter, blinds behind the glazing.
  const shop = -9.57
  f.block(trim, shop, 2.99, 1.8, 11.03, 0.8, 0.137)
  f.text('DRAGON EXPRESS', shop, 2.99, 1.88, 10.87, 0.764, '#fff7df', '#a10f14', '900 94px Georgia')
  paneDoor(f, shop - 3.8)
  for (const u of [shop - 1.56, shop + 5.56]) {
    f.windowBay(u, 0.41, 1.99, 2.04, 1, 0.29)
    for (let k = 0; k < 28; k++) f.block(m.roof, u, 0.54 + k * 0.066, 0.484, 1.83, 0.059, 0.022, 0.65, -0.32)
    f.block(trim, u, 0.37, 0.485, 2.14, 0.12, 0.25)
  }
  openSign(f, shop - 1.56, 0.52)
  f.text('JORDAN SQUARE', shop + 2.15, 2.1, 0.193, 1.19, 0.21, '#fff7e6', '#211c1c')
  f.text('CUSTOMERS ONLY', shop + 2.15, 1.91, 0.193, 1.19, 0.18, '#fff7e6', '#211c1c')
  for (const u of [-14.6, -10.2, -6.6, -2.35, 3.6, 9.3]) curbNotice(f, u)
  const north = row(919.79, 256.73, Math.PI)
  north.block(brick, 0, 1.88, 0.01, 10.5, 5.05, 0.2)
  north.block(slate, 0, 4.18, -1.36, 10.73, 0.18, 3.98, 0.86, 0.32)
  north.block(trim, 0, 3.51, 0.51, 10.82, 0.25, 0.21)
  north.text('DRAGON EXPRESS', 0, 2.83, 0.16, 6.45, 0.72, '#fff5df', '#ac1a1c', '900 90px Georgia')
  north.block(m.white, 0, 0.37, 0.11, 10.49, 0.22, 0.17)
  // Salon glazing wraps the inner corner of the L.
  f.windowBay(0.98, 0.51, 3.24, 2.16, 3, 0.28)
  f.windowBay(5.15, 0.47, 3.45, 2.23, 3, 0.28)
  paneDoor(f, 7.71)
  f.windowBay(10.54, 0.47, 3.74, 2.23, 3, 0.28)
  f.block(m.iron, 7.12, 3.21, 2.245, 7.47, 0.91, 0.17)
  f.text('Hair Jordan', 7.12, 3.24, 2.352, 7.33, 0.82, '#22212b', '#fff3d7', 'italic bold 107px Georgia')
  f.text('S A L O N', 5.12, 1.61, 0.462, 1.59, 0.28, '#302735', '#fff5d2')
  for (const u of [3.99, 6.29, 9.41, 11.69]) {
    f.block(trim, u, 1.53, 0.473, 0.31, 0.018, 0.024)
    for (const s of [-1, 1]) f.block(trim, u + s * 0.23, 1.53, 0.473, 0.066, 0.016, 0.024)
  }
  openSign(f, 9.35, 0.52)
  const g = row(903.03, 290.39, Math.PI + 0.009)
  g.block(brick, 0, 1.91, 0.018, 21.06, 4.94, 0.26)
  fascia(g, 21.41)
  g.windowBay(-6.41, 0.53, 3.15, 2.19, 3, 0.28)
  soma(g)
  const end = row(890.85, 296.94, west)
  end.block(blue, 0, 1.87, 0.036, 10.46, 4.93, 0.22)
  end.block(trim, 0, 3.54, 0.29, 10.57, 0.23, 0.68)
  for (const u of [-2.7, 0, 2.7]) end.windowBay(u, 0.65, 2.06, 2.16, 2, 0.27)
  end.text('soma', 0, 3.21, 0.213, 3.37, 0.63, '#152743', '#fff9eb', '900 105px Arial')
}

export function mrCopy() {
  const row = shopRow(),
    f = row(-127.41, -586.72, -0.0165),
    side = row(-134.06, -593.5, west - 0.0165)
  for (const w of [f, side]) {
    w.block(brick, 0, 1.88, 0.062, 13.43, 4.68, 0.23)
    w.block(m.cast, 0, 0.17, 0.172, 13.47, 0.51, 0.19)
    w.block(m.iron, 0, 4.22, 0.05, 13.54, 0.1, 0.34)
    for (const y of [2.89, 4.02]) w.block(trim, 0, y, 0.205, 13.39, 0.087, 0.116)
    for (const u of [-6.35, 6.35]) w.block(brick, u, 1.98, 0.187, 0.53, 4.26, 0.33)
  }
  f.door(-0.57, 0, 1.85, 0.35)
  f.text('501', -0.57, 2.54, 0.464, 0.81, 0.264)
  f.windowBay(-3.8, 0.57, 4.01, 2.05, 3, 0.34)
  f.windowBay(3.34, 0.57, 5.01, 2.05, 4, 0.34)
  f.block(red, 0, 3.54, 0.265, 12.25, 0.95, 0.16)
  f.text('MR. COPY', 0, 3.54, 0.36, 5.47, 0.93, '#aa201a', '#fff9ef', 'italic 900 99px Arial')
  for (const u of [-4.48, 4.48]) {
    f.text(u < 0 ? 'COPIES' : 'PRINTING', u, 3.54, 0.36, 3.33, 0.58, '#aa201a')
    f.gooseneck(u, 4.08)
  }
  f.block(m.iron, 0, 2.87, 0.57, 12.32, 0.064, 0.95)
  for (const [i, word] of ['COLOR', 'SIGNS', 'POSTERS'].entries())
    f.text(word, 1.46 + i * 1.66, 1.08, 0.52, 1.36, 0.33, '#f6eedf', '#9c1913')
  openSign(f, -2.46, 0.56)
  for (const u of [-3.55, 1.24, 4.92]) side.windowBay(u, 1.43, 2.11, 1.09, 2, 0.32)
  side.text('MR. COPY', 0, 3.49, 0.26, 5.8, 0.91, '#aa201a', '#fff9ef', 'italic 900 99px Arial')
  for (const x of [-131.55, -125.46]) {
    const y = level(-127, -593) + 4
    box(m.lamp, x, y + 0.34, -597.8, 2.21, 0.83, 1.41)
    for (let i = 0; i < 6; i++) box(slate, x, y + 0.15 + i * 0.084, -597.09, 1.88, 0.041, 0.056)
    rail(m.iron, [x, y + 0.75, -597.8], [x, y + 0.8, -597.8], 0.48)
  }
  const pole = row(-139.57, -576.18, west)
  pole.block(m.cast, 0, 0.155, 0, 2.48, 0.33, 0.49)
  for (const u of [-0.92, 0.92]) pole.block(red, u, 1.52, 0, 0.114, 2.89, 0.114)
  pole.block(red, 0, 2.73, 0, 2.46, 1.22, 0.257)
  for (const d of [-1, 1]) {
    pole.text(
      'MR. COPY',
      0,
      2.91,
      d * 0.135,
      2.34,
      0.69,
      '#fff9ef',
      '#b6151a',
      'italic 900 94px Arial',
      d < 0 ? Math.PI : 0,
    )
    pole.text(
      'PRINT  •  COPY  •  FAX',
      0,
      2.34,
      d * 0.135,
      2.3,
      0.273,
      '#a21219',
      '#fff9ef',
      'bold 80px Arial',
      d < 0 ? Math.PI : 0,
    )
  }
}

function serendipity(row: ReturnType<typeof shopRow>) {
  const f = row(-701.9, 129.78, west - 0.026)
  const along = row(-688.26, 121.89, Math.PI + 0.012)
  for (const [w, length] of [
    [f, 15.48],
    [along, 27.85],
  ] as const) {
    w.block(brick, 0, 3.02, 0.061, length, 7.54, 0.33)
    w.block(m.stone, 0, 0.59, 0.229, length + 0.08, 1.74, 0.33)
    for (const [y, h, d] of [
      [1.52, 0.18, 0.5],
      [5.63, 0.25, 0.42],
      [6.68, 0.3, 0.66],
      [6.91, 0.138, 0.73],
    ])
      w.block(m.white, 0, y, 0.16, length + 0.16, h, d)
    for (const u of [-length / 2 + 0.42, length / 2 - 0.42]) {
      w.block(m.stone, u, 3.69, 0.24, 0.77, 4.39, 0.38)
      for (let i = 0; i < 10; i++) w.block(m.white, u, 1.79 + i * 0.41, 0.432, 0.814, 0.046, 0.073)
    }
    const n = w === f ? 4 : 7
    for (let j = 0; j < n; j++) {
      const u = (length - 1.48) * ((j + 0.5) / n - 0.5)
      if (w === f && Math.abs(u) < 3) continue
      w.windowBay(u, 2.18, 1.91, 2.76, 3, 0.36)
      w.block(m.stone, u, 5.12, 0.344, 2.38, 0.296, 0.32)
      for (const s of [-1, 1]) w.block(m.white, u + s * 1.028, 3.63, 0.327, 0.15, 2.88, 0.26)
      w.block(m.white, u, 2.08, 0.396, 2.31, 0.18, 0.419)
      w.windowBay(u, 0.41, 1.54, 0.62, 2, 0.381)
    }
    for (let i = 0; i < length - 0.5; i += 0.62)
      w.block(m.stone, i - length / 2 + 0.32, 6.39, 0.295, 0.28, 0.26, 0.372)
  }
  f.block(m.iron, 0, 3.12, 0.418, 3.73, 3.39, 0.31)
  f.door(0, 1.52, 2.36, 0.627)
  f.block(m.stone, 0, 1.04, 1.15, 5.39, 0.94, 2.15)
  for (let j = 0; j < 13; j++) {
    const h = 1.51 - 0.13 * j
    f.block(m.cast, 0, h - 0.13, 2.28 + j * 0.33, 4.54, 0.26, 0.348)
    f.block(m.white, 0, h - 0.031, 2.425 + j * 0.33, 4.58, 0.061, 0.094)
  }
  for (const s of [-1, 1]) {
    f.block(m.stone, s * 2.34, 2.62, 0.331, 0.79, 5.71, 0.62)
    f.block(m.stone, s * 2.42, 0.32, 3.55, 0.48, 1.91, 6.38)
    f.block(m.white, s * 2.42, 1.331, 3.55, 0.56, 0.15, 6.48)
  }
  for (const u of [-2.06, 0, 2.06]) {
    for (const d of [2.25, 3.91, 5.58, 6.4]) {
      const y = 1.5 - (d - 2.25) * 0.393
      rail(m.iron, f.at(u, y - 0.16, d), f.at(u, y + 0.91, d), 0.04)
    }
    rail(m.iron, f.at(u, 2.41, 2.25), f.at(u, 0.78, 6.4), 0.047)
  }
  f.block(m.iron, 0, 4.61, 1.14, 4.4, 0.16, 1.98)
  f.block(m.brass, 0, 5.14, 1.89, 4.69, 1.04, 0.13)
  f.text('Serendipity', 0, 5.29, 1.97, 4.56, 0.646, '#191325', '#fcd6aa', 'italic bold 100px Georgia')
  f.text('M A R T I N I   B A R', 0, 4.828, 1.97, 4.56, 0.317, '#191325', '#fff0c5')
  f.text('201', 0, 4.05, 0.84, 1.29, 0.26)
  for (const u of [-1.71, 1.71]) {
    f.block(m.brass, u, 3.36, 0.718, 0.24, 0.79, 0.23)
    f.block(bulb, u, 3.36, 0.75, 0.225, 0.66, 0.26)
    rail(m.iron, f.at(u, 5.8, 0.28), f.at(u, 4.64, 1.87), 0.036)
  }
}

// Painted cinderblock, diagonal lettering and a hand-drawn space scene on the alley wall.
function patioMural() {
  return paint(1536, 448, (c, w, h) => {
    c.fillStyle = '#b2b0ad'
    c.fillRect(0, 0, w, h)
    function shape(color: string, points: number[][], line = '') {
      c.beginPath()
      for (const [x, y] of points) c.lineTo(x, y)
      c.closePath()
      c.fillStyle = color
      c.fill()
      if (line) {
        c.strokeStyle = line
        c.lineWidth = 3
        c.stroke()
      }
    }
    const ink = '#302d39'
    shape('#444650', [
      [57, 0],
      [736, 0],
      [371, 412],
    ])
    shape('#434754', [
      [813, 0],
      [1090, 381],
      [1319, 0],
    ])
    c.save()
    c.translate(456, 85)
    c.rotate(0.87)
    c.font = 'bold 50px Arial'
    c.textAlign = 'center'
    c.fillStyle = '#faf6ed'
    for (const [j, name] of ['T H E', 'B A C K', 'D O O R'].entries()) c.fillText(name, 0, j * 52)
    c.restore()
    // Prisms on either side of a floating space suit.
    for (const [x, y, lean] of [
      [826, 237, -40],
      [895, 153, -8],
      [962, 85, 23],
      [1015, 203, 35],
      [1229, 166, -51],
      [1272, 67, -17],
      [1315, 123, 31],
      [1372, 211, 60],
    ]) {
      const a = x + lean
      shape(
        '#f190b2',
        [
          [x - 41, 400],
          [a - 34, y + 35],
          [a, y - 19],
          [a + 37, y + 26],
          [x + 40, 400],
        ],
        ink,
      )
      shape(
        '#c7558b',
        [
          [a - 34, y + 35],
          [a + 4, y + 52],
          [x, 400],
          [x - 41, 400],
        ],
        ink,
      )
      shape(
        '#efa365',
        [
          [a - 34, y + 35],
          [a, y - 19],
          [a + 4, y + 52],
        ],
        ink,
      )
      shape(
        '#fce2dd',
        [
          [a + 4, y + 52],
          [a + 37, y + 26],
          [a, y - 19],
        ],
        ink,
      )
    }
    c.save()
    c.translate(1112, 126)
    c.rotate(0.38)
    function limb(points: number[][], width: number) {
      c.beginPath()
      for (const [x, y] of points) c.lineTo(x, y)
      c.lineJoin = 'round'
      c.lineCap = 'round'
      for (const [color, d] of [
        [ink, width + 6],
        ['#faf2e2', width],
        ['#999da4', 1],
      ] as const) {
        c.lineWidth = d
        c.strokeStyle = color
        c.stroke()
      }
    }
    limb(
      [
        [-4, 74],
        [-27, 159],
        [-12, 198],
      ],
      30,
    )
    limb(
      [
        [8, 74],
        [56, 120],
        [50, 170],
      ],
      32,
    )
    limb(
      [
        [-27, 19],
        [-68, 43],
        [-90, 86],
      ],
      27,
    )
    limb(
      [
        [34, 25],
        [71, -26],
        [81, -94],
      ],
      25,
    )
    shape(
      '#fff6eb',
      [
        [-38, 12],
        [36, 9],
        [39, 106],
        [-26, 111],
      ],
      ink,
    )
    shape(
      '#999fa1',
      [
        [-27, 33],
        [17, 33],
        [15, 65],
        [-25, 65],
      ],
      ink,
    )
    for (const [x, y, r, color] of [
      [0, -16, 40, '#ece7d7'],
      [8, -16, 31, '#766149'],
      [21, -25, 7, '#fff9d4'],
    ] as const) {
      c.beginPath()
      c.arc(x, y, r, 0, Math.PI * 2)
      c.fillStyle = color
      c.fill()
      c.strokeStyle = ink
      c.lineWidth = 2
      c.stroke()
    }
    c.restore()
    for (let j = 0; j < 30; j++) {
      const a = (j * 2 * Math.PI) / 30
      c.beginPath()
      c.ellipse(1460 + Math.cos(a) * 52, 129 + Math.sin(a) * 52, 23, 8, a, 0, Math.PI * 2)
      c.fillStyle = j % 2 ? '#bd4071' : '#f18fb0'
      c.fill()
    }
    c.fillStyle = 'rgba(26,26,33,.115)'
    for (let j = 0; j < 27; j++) {
      c.fillRect(0, j * 17, w, 1)
      for (let x = (j % 2) * 17; x < w; x += 34) c.fillRect(x, j * 17, 1, 17)
    }
  })
}

function patio(f: Wall) {
  const plum = material(0x5d384c),
    cap = material(0x926176),
    sea = material(0x24c4c3)
  const top = 1.46
  f.block(slate, 0, 2.43, 0.014, 19.14, 6.39, 0.183)
  art(f, Math.PI / 2, 0, 2.81, 0.119, 19.14, 5.61, patioMural())
  f.block(trim, 0, 5.63, 0.095, 19.26, 0.165, 0.36)
  f.door(-0.88, top, 1.79, 0.243, trim)
  f.windowBay(-6.85, top + 0.41, 1.72, 1.76, 1, 0.22)
  for (let i = 0; i < 7; i++) f.block(m.iron, -7, 5.19 - i * 0.063, 0.191, 1.23, 0.046, 0.127)
  f.block(plum, 0, 0.52, 1.72, 18.98, 1.81, 3.4)
  for (let i = 0; i < 19; i++)
    f.block(cap, 0, top - 0.04, 0.2 + i * 0.174, 18.96, 0.085, 0.166, 0.69 + 0.15 * (i % 2))
  for (let j = 0; j < 10; j++) f.block(cap, 0, 0.068 + j * 0.133, 3.45, 18.95, 0.121, 0.085, 0.65)
  function balustrade(a: Point, b: Point) {
    const n = Math.ceil(Math.hypot(b[2] - a[2], b[0] - a[0]) / 0.186)
    const pt = (t: number, h: number): Point => [
      a[0] + t * (b[0] - a[0]),
      a[1] + t * (b[1] - a[1]) + h,
      a[2] + t * (b[2] - a[2]),
    ]
    for (let i = 0; i <= n; i++) {
      const [x, y, z] = pt(i / n, 0.48),
        post = i % 9 === 0 || i === n
      box(plum, x, y, z, post ? 0.13 : 0.054, post ? 1.13 : 0.9, post ? 0.13 : 0.058)
    }
    for (const h of [0.12, 0.92, 1.01])
      rail(h > 1 ? cap : plum, pt(0, h), pt(1, h), h > 1 ? 0.074 : 0.057, undefined, 6)
  }
  for (const [l, r] of [
    [-9.37, 4.13],
    [6.96, 9.39],
  ])
    balustrade(f.at(l, top, 3.39), f.at(r, top, 3.39))
  for (const u of [-9.37, 9.39]) balustrade(f.at(u, top, 0.22), f.at(u, top, 3.39))
  for (let i = 0; i < 10; i++) {
    f.block(plum, 5.55, top - i * 0.16 - 0.094, 3.62 + 0.315 * i, 2.91, 0.148, 0.32)
    f.block(cap, 5.55, top - i * 0.16 - 0.036, 3.76 + 0.315 * i, 2.95, 0.075, 0.064)
  }
  for (const u of [4.13, 6.96]) balustrade(f.at(u, top, 3.4), f.at(u, -0.08, 6.56))
  // Lower terrace at the alley entrance, and a second row above the steps.
  function table(u: number, y: number, d: number, parasol: boolean) {
    for (const v of [-0.63, 0, 0.63]) {
      const h = y + (v ? 0.44 : 0.78)
      f.block(sea, u, h, d + v, 1.82, 0.086, v ? 0.31 : 0.77)
      if (v === 0) continue
      for (const s of [-1, 1]) {
        const x = u + s * 0.61
        rail(sea, f.at(x, y, d + v), f.at(x, y + 0.74, d - v * 0.35), 0.047)
        f.block(sea, x, y + 0.374, d + v * 0.54, 0.13, 0.11, 0.73)
      }
    }
    if (parasol) {
      rail(m.iron, f.at(u, y, d), f.at(u, y + 2.71, d), 0.034)
      add(new T.CylinderGeometry(0.104, 1.37, 0.371, 8), m.iron, f.at(u, y + 2.44, d))
      for (let i = 0; i < 8; i++)
        rail(
          slate,
          f.at(u, y + 2.57, d),
          f.at(u + 1.35 * Math.cos((i * Math.PI) / 4), y + 2.251, d + 1.35 * Math.sin((i * Math.PI) / 4)),
          0.015,
        )
    }
  }
  table(-6.57, top, 1.81, false)
  table(0.97, top, 1.88, true)
  table(7.8, top, 1.71, false)
  table(-6.76, -0.041, 5.71, true)
  table(-6.76, -0.041, 7.49, false)
  // The ramp wraps the south end of the deck down into the lower courtyard.
  for (const z of [-4.4, -2.76]) balustrade(f.at(z, top, 3.42), f.at(z, 0.03, 8.12))
  f.block(plum, -3.58, 0.641, 5.77, 1.65, 0.174, 4.95, 1, 0.295)
  balustrade(f.at(-2.74, 0, 3.54), f.at(4.02, 0, 3.54))
  for (const u of [-2.06, 2.84]) {
    rail(plum, f.at(u, -0.14, 4.16), f.at(u, 0.54, 4.16), 0.21, 0.33)
    for (let i = 0; i < 22; i++) {
      const a = i * 2.39
      const x = u + 0.32 * Math.cos(a),
        d = 4.16 + 0.32 * Math.sin(a)
      rail(m.lawn, f.at(u, 0.47, 4.16), f.at(x, 0.67 + (i % 6) * 0.099, d), 0.061, 0.006, 6)
    }
  }
  balustrade(f.at(-9.35, 0, 3.44), f.at(-9.35, 0, 8.13))
  balustrade(f.at(-9.35, 0, 8.13), f.at(-4.31, 0, 8.13))
  for (const s of [-1, 1]) {
    const end = 8.89 * s
    rail(plum, f.at(end, -0.31, 7.94), f.at(end, 4.62, 7.94), 0.055)
    const point = (t: number) =>
      f.at(-s * 6.4 + t * s * 15.29, 5.58 - t - 0.83 * Math.sin(Math.PI * t), 0.17 + 7.77 * t)
    for (let i = 1; i <= 17; i++) {
      const q = point(i / 17)
      rail(m.iron, point((i - 1) / 17), q, 0.013, undefined, 5)
      rail(m.iron, q, [q[0], q[1] - 0.092, q[2]], 0.032)
      add(new T.SphereGeometry(0.058, 7, 5), bulb, [q[0], q[1] - 0.137, q[2]])
    }
  }
}
export function collegeFronts() {
  const row = shopRow()
  serendipity(row)
  patio(row(-673.14, 151.026, Math.PI / 2))
}

// East Third beyond the service drive. The pizza shop's gable sits on the
// narrow parcel between the long brick elevation and the east annex.
function thirdStreet(row: ReturnType<typeof shopRow>) {
  const north = Math.PI
  const sunny = row(933.67, 255.94, north)
  sunny.block(trim, 0, 2.28, 0, 6.37, 5.45, 0.24)
  sunny.windowBay(0.63, 0.28, 4.89, 2.84, 3, 0.2)
  paneDoor(sunny, -2.34)
  sunny.text('1420', -2.34, 1.84, 0.49, 0.44, 0.17)
  sunny.block(trim, 0, 4.11, 0.437, 6.47, 1.63, 1.16)
  const storefront = paint(1024, 256, (c) => {
    c.fillStyle = '#f3f0ea'
    c.fillRect(0, 0, 1024, 256)
    c.translate(127, 126)
    c.shadowColor = '#473934'
    c.shadowOffsetY = 12
    c.shadowBlur = 6
    c.beginPath()
    for (let i = 0; i < 32; i++) {
      const r = i % 2 ? 68 : 113
      c.lineTo(r * Math.sin((i * Math.PI) / 16), r * Math.cos((i * Math.PI) / 16))
    }
    c.fillStyle = '#131f2f'
    c.fill()
    c.lineWidth = 4
    c.strokeStyle = '#fff8e8'
    c.stroke()
    c.beginPath()
    c.arc(0, 0, 54, 0, Math.PI * 2)
    c.stroke()
    c.font = '900 126px Arial'
    for (const [word, color, x, w] of [
      ['Sunny', '#ffad0d', 0, 375],
      ['Poke', '#ec5e92', 385, 241],
      ['&', '#3585aa', 630, 82],
      ['Tea', '#f9b172', 714, 156],
    ] as const) {
      c.strokeText(word, x, 42, w)
      c.fillStyle = color
      c.fillText(word, x, 42, w)
    }
  })
  art(sunny, north, 0, 4.11, 1.04, 6.32, 1.54, storefront)
  const menu = paint(576, 228, (c) => {
    for (let j = 0; j < 3; j++) {
      c.save()
      c.translate(j * 192, 0)
      c.fillStyle = ['#fff0d2', '#beebe7', '#ffe8ac'][j]
      c.fillRect(0, 0, 192, 228)
      for (const x of [53, 137]) {
        if (!j) {
          c.beginPath()
          c.arc(x, 115, 39, 0, 2 * Math.PI)
          c.fillStyle = '#3c2632'
          c.fill()
          for (let k = 0; k < 78; k++) {
            c.fillStyle = ['#8eb83c', '#f5895f', '#fcf1df', '#d44729', '#ece347'][k % 5]
            c.beginPath()
            const r = 32 * Math.sqrt(k / 78)
            c.arc(x + r * Math.cos(k * 2.4), 115 + r * Math.sin(k * 2.4), 5.5, 0, 2 * Math.PI)
            c.fill()
          }
          continue
        }
        c.fillStyle = '#381d2f'
        c.fillRect(x - 5, 23, 8, 51)
        const grad = c.createLinearGradient(x, 70, x, 194)
        grad.addColorStop(0, x === 53 ? '#eed6bf' : '#feebad')
        grad.addColorStop(1, j === 1 ? '#a66038' : x === 53 ? '#ec403f' : '#ffaa04')
        c.beginPath()
        c.moveTo(x - 35, 66)
        c.lineTo(x + 35, 66)
        c.lineTo(x + 26, 194)
        c.lineTo(x - 26, 194)
        c.closePath()
        c.fillStyle = grad
        c.fill()
        c.fillStyle = '#fff'
        c.fillRect(x - 38, 62, 76, 9)
        c.fillRect(x - 18, 85, 4, 59)
        for (let k = 0; k < 10; k++) {
          c.beginPath()
          c.arc(x - 20 + (k % 5) * 10, 187 - Math.floor(k / 5) * 12, 5, 0, 2 * Math.PI)
          c.fillStyle = '#411e17'
          c.fill()
        }
      }
      c.restore()
    }
  })
  const film = material(0xffffff)
  film.map = menu
  for (let i = 0; i < 3; i++) {
    const u = i * 1.58 - 0.97
    sunny.text(['POKÉ BOWLS', 'MILK TEA', 'FRUIT TEA'][i], u, 1.96, 0.39, 1.01, 0.29, '#ffeabc', '#281c24')
    const poster = new T.PlaneGeometry(0.84, 0.97).rotateY(north)
    const uv = poster.attributes.uv
    for (let n = 0; n < 4; n++) uv.setX(n, (i + 0.006 + 0.988 * uv.getX(n)) / 3)
    add(poster, film, sunny.at(u, 1.32, 0.39), 1, 1, false)
  }
  // The strip and the eastern extension have flat brick parapets and pale stone edges.
  for (const x of [944.32, 967.4]) {
    const w = row(x, x < 950 ? 256.74 : 256.89, north)
    w.block(m.red, 0, 2.08, 0.056, 15.01, 5.76, 0.24)
    w.block(trim, 0, 4.96, 0.07, 15.22, 0.19, 0.45)
    w.block(m.stone, 0, 0.16, 0.103, 15.18, 0.55, 0.35)
    for (let i = 0; i < 4; i++) {
      const u = (i - 1.5) * 3.62
      w.block(m.stone, u - 1.74, 2.28, 0.16, 0.34, 5.22, 0.27)
      if (i === (x < 950 ? 0 : 3)) w.door(u, 0, 1.85, 0.32)
      else w.windowBay(u, 0.63, 2.82, 2.28, 2, 0.31)
      w.block(m.white, u, 3.06, 0.192, 3.17, 0.179, 0.31)
    }
  }
  const b = row(955.93, 256.67, north)
  const cedar = material(0xcb8e58, 'concrete')
  b.block(cedar, 0, 1.81, 0.041, 7.68, 4.76, 0.32)
  b.block(m.rough, 0, 1.02, 0.243, 7.66, 3.37, 0.17, 0.64)
  const stone = paint(960, 342, (c) => {
    c.fillStyle = '#c5aa8f'
    c.fillRect(0, 0, 960, 342)
    const joint = (i: number, j: number) => [
      i * 47 + 12 * Math.sin(6 * j + 8 * i) + 12 * (j % 2),
      j * 31 + 7 * Math.cos(i * 40 + j * 17),
    ]
    for (let j = -1; j <= 11; j++)
      for (let i = -1; i < 22; i++) {
        const x = i * 47 + 23,
          y = j * 31 + 15
        c.beginPath()
        for (const [a, k] of [
          [i, j],
          [i + 1, j],
          [i + 1, j + 1],
          [i, j + 1],
        ]) {
          const [px, py] = joint(a, k)
          c.lineTo(x + 0.94 * (px - x), y + 0.94 * (py - y))
        }
        c.closePath()
        c.fillStyle = ['#855938', '#835c3b', '#59473b', '#9e805e', '#94704e', '#524436'][
          Math.abs(j * 23 + i * 17) % 6
        ]
        c.fill()
        c.strokeStyle = '#e0ceb2'
        c.lineWidth = 1.5
        c.stroke()
      }
    for (let i = 0; i < 15000; i++) {
      c.fillStyle = i % 2 ? '#24081132' : '#ffdbbc39'
      c.fillRect(480 * (Math.sin(i * 44) + 1), 171 * (Math.cos(i * 107) + 1), i % 7, 2)
    }
  })
  art(b, north, 0, 1.33, 0.341, 7.63, 2.72, stone)
  for (let i = 0; i < 32; i++) {
    const u = (i - 15.5) * 0.239
    const top = 6.37 - 0.55 * Math.abs(u)
    b.block(cedar, u, (top + 2.67) / 2, 0.23, 0.234, top - 2.67, 0.215, 0.89 + 0.24 * Math.sin(i * 91))
  }
  for (const h of [2.71, 4.02]) b.block(cedar, 0, h, 0.34, 7.64, 0.22, 0.19, 1.31)
  for (const u of [-3.66, -0.66, 0.66, 3.66]) b.block(cedar, u, 3.32, 0.34, 0.184, 1.39, 0.2, 1.15)
  for (const s of [-1, 1]) {
    const ridge = (mat: typeof cedar, h: number, d: number, t: number) =>
      add(new T.BoxGeometry(4.55, 0.16, t).rotateZ(-s * 0.506).rotateY(north), mat, b.at(s * 1.93, h, d))
    ridge(cedar, 5.45, 0.405, 0.21)
    ridge(slate, 5.56, -5.41, 11.91)
    b.gooseneck(2.64 * s, 4.65)
  }
  b.windowBay(0, 4.31, 0.82, 1.66, 1, 0.47)
  paneDoor(b, -2.86, 0.48)
  b.text('1428', -2.86, 2.81, 0.453, 0.63, 0.197, '#995730', '#261309')
  b.windowBay(0.01, 1.46, 1.15, 1.06, 1, 0.41)
  b.windowBay(2.11, 1.46, 1.71, 1.06, 1, 0.41)
  b.text('MOTHER BEAR’S', 2.11, 2.19, 0.586, 1.52, 0.294, '#19263d', '#ffd793', 'bold 85px Georgia')
  b.block(m.brass, -1.59, 1.94, 0.42, 0.91, 0.64, 0.11)
  b.text('PIZZA', -1.59, 1.94, 0.486, 0.74, 0.29, '#f6e6c3', '#912017')
  // Two-sided illuminated blade with three sunset stripes.
  for (const y of [4.01, 5.32]) b.block(m.iron, 0.04, y, 1.43, 0.098, 0.094, 2.8)
  b.block(blue, 0.04, 4.66, 1.96, 0.18, 1.71, 2.64)
  for (const s of [-1, 1]) {
    const blade = row(955.89 + s * 0.099, 254.71, (s * Math.PI) / 2)
    const y = 4.66 + level(955.93, 256.67) - level(955.89, 254.71)
    blade.text('MOTHER BEAR’S', 0, y + 0.409, 0.01, 2.58, 0.66, '#18223c', '#fce4d0', 'bold 93px Georgia')
    blade.text('PIZZA', 0, y - 0.11, 0.01, 1.31, 0.38, '#18223c', '#fff0c6', 'bold 94px Georgia')
    for (const [i, color] of [trim, cedar, red].entries())
      blade.block(color, 0, y - 0.4 - i * 0.151, 0.012, 2.64, 0.122, 0.019)
  }
}
