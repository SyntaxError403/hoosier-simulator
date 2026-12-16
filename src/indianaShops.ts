import { atlasContext } from './atlas'
// East storefronts on South Indiana Avenue. Dimensions follow the campus
// footprints and 2026 Kirkwood orthophoto. The Gables occupies just the
// north end of BL001C, between the alley and the Lewis office wing.
// The Gables history https://bloomington.buffalouies.com/about-the-gables/
// Marker 53.2007.2 https://www.in.gov/history/state-historical-markers/find-a-marker/hoagy-carmichael/
import * as T from 'three/webgpu'
import { materialColor } from 'three/tsl'
import { m, material, box, add, rail, type Mat, type Point } from './builder'
import { level, randomSource } from './site'

const pi = Math.PI,
  E = pi / 2,
  W = -pi / 2,
  N = pi,
  S = 0
const trim = material(0x4e4139, '', 0.68, 0.19)
const bronze = material(0x60453c, '', 0.51, 0.21)
const white = material(0xf2f1db, '', 0.51, 0.17)
const beam = material(0x582c27, 'concrete', 0.86, 0, 0.16)
const rubine = material(0xb42430, '', 0.475, 0.22)
const scarlet = material(0xe13543, '', 0.33, 0.29)
scarlet.emissive.set(0x650612)
const dark = material(0x211e1a)
const bottle = material(0x14504a, '', 0.52, 0.2)
const clay = material(0xbc6248, 'concrete', 0.94, 0, 0.21)
const slate = material(0x536560, 'concrete', 0.95, 0, 0.19)
const wood = material(0xa75a32, '', 0.68)
wood.map = m.bark.map
const glowing = material(0xf7d596)
glowing.emissive.set(0xffb559)
const glass = material(0x8dabb8, '', 0.086, 0.46)
glass.transparent = true
glass.opacity = 0.32
glass.depthWrite = false
glass.envMapIntensity = 1.19
const shade = material(0x554634)

// Align mortar joints across every pier, spandrel and dormer return.
function aligned(g: T.BufferGeometry, mat: Mat, at: Point, tint: number) {
  const pos = g.attributes.position,
    norm = g.attributes.normal,
    uv = g.attributes.uv
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + at[0],
      z = pos.getZ(i) + at[2],
      y = pos.getY(i) + at[1]
    uv.setXY(
      i,
      (Math.abs(norm.getX(i)) > 0.64 ? z : x) / 2.144,
      (Math.abs(norm.getY(i)) > 0.68 ? z : y) / 1.871,
    )
  }
  add(g, mat, at, tint, 1, false)
}
class Front {
  constructor(
    readonly x: number,
    readonly y: number,
    readonly z: number,
    readonly a = E,
  ) {}
  at(u: number, h: number, v: number): Point {
    return [
      this.x + Math.cos(this.a) * u + Math.sin(this.a) * v,
      this.y + h,
      this.z - Math.sin(this.a) * u + Math.cos(this.a) * v,
    ]
  }
  face(u: number, h: number, v: number, turn = 0) {
    return new Front(...this.at(u, h, v), this.a + turn)
  }
  b(mat: Mat, u: number, h: number, v: number, w: number, height: number, d: number, tint = 1, r = 0) {
    if (mat.userData.runningBond)
      aligned(new T.BoxGeometry(w, height, d).rotateY(this.a), mat, this.at(u, h, v), tint)
    else box(mat, ...this.at(u, h, v), w, height, d, r, tint, this.a)
  }
  line(mat: Mat, p: Point, q: Point, r: number, n = 7, end = r) {
    rail(mat, this.at(...p), this.at(...q), r, end, n)
  }
  brace(mat: Mat, l: number, h: number, r: number, t: number, v: number, w: number, d: number, tint = 1) {
    const g = new T.BoxGeometry(Math.hypot(r - l, t - h) + w * 0.19, w, d)
      .rotateZ(Math.atan2(t - h, r - l))
      .rotateY(this.a)
    add(g, mat, this.at((l + r) / 2, (h + t) / 2, v), tint)
  }
  sheet(mat: Mat, s: T.Shape, v: number, d: number, tint = 1) {
    const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 15 }).rotateY(this.a)
    if (mat.userData.runningBond) aligned(g, mat, this.at(0, 0, v - d / 2), tint)
    else add(g, mat, this.at(0, 0, v - d / 2), tint, 1.9)
  }
  pane(u: number, h: number, v: number, w: number, d: number, mat = glass) {
    add(new T.PlaneGeometry(w, d).rotateY(this.a), mat, this.at(u, h, v))
  }
}

// Two brick colours share one relief tile. Bed joints and half-lap head
// joints are separate from the limestone courses at the foot of the arches.
function masonry() {
  const c = document.createElement('canvas')
  c.width = c.height = 768
  const g = c.getContext('2d')!,
    rng = randomSource(113)
  g.fillStyle = '#898683'
  g.fillRect(0, 0, 768, 768)
  for (let j = 0; j < 24; j++)
    for (let i = -1; i < 10; i++) {
      const x = i * 76.8 + (j % 2) * 38.4,
        y = j * 32
      const v = 224 + Math.floor(rng() * 31)
      g.fillStyle = 'rgb(' + v + ',' + (v - 2) + ',' + (v - 5) + ')'
      g.fillRect(x + 1.8, y + 1.45, 73.5, 29.3)
      g.fillStyle = '#59493346'
      g.fillRect(x + 1.8, y + 28.8, 73.5, 2.2)
      for (let k = 0; k < 93; k++) {
        g.fillStyle = k % 2 ? '#644c3823' : '#fff7d02a'
        g.fillRect(x + rng() * 74, y + rng() * 30, rng() * 4, 1.76)
      }
    }
  const tile = new T.CanvasTexture(c)
  tile.colorSpace = T.SRGBColorSpace
  tile.wrapS = tile.wrapT = T.RepeatWrapping
  tile.anisotropy = 8
  function brick(col: number) {
    const mat = material(col, 'limestone', 0.97, 0, 0.245)
    mat.map = tile
    mat.userData.runningBond = true
    return mat
  }
  return { buff: brick(0xe4c390), ivory: brick(0xf2f1e7), earth: brick(0xb89981) }
}

// All vector graphics share one mipmapped page. Only the painted fronts
// are decals. The sign frames, strokes, fixings and stained glass sit in
// their own planes with real returns.
function artwork() {
  const canvas = document.createElement('canvas')
  const c = atlasContext(canvas, 2048, 2048)
  const mat = material(0xffffff, '', 0.58)
  mat.map = new T.CanvasTexture(canvas)
  mat.map.colorSpace = T.SRGBColorSpace
  mat.map.anisotropy = 8
  mat.alphaTest = 0.41
  mat.emissiveNode = materialColor.rgb.mul(0.22)
  type Rect = [number, number, number, number]
  function cell(x: number, y: number, w: number, h: number, fn: () => void): Rect {
    c.save()
    c.translate(x, y)
    c.beginPath()
    c.rect(0, 0, w, h)
    c.clip()
    fn()
    c.restore()
    return [x, y, w, h]
  }
  function text(t: string, x: number, y: number, w: number, font: string, fg = '#fff9e9') {
    c.fillStyle = fg
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = font
    c.fillText(t, x, y, w)
  }
  function decal(
    f: Front,
    r: Rect,
    u: number,
    h: number,
    v: number,
    w: number,
    d: number,
    tint = 1,
    angle = 0,
  ) {
    const g = new T.PlaneGeometry(w, d).rotateZ(angle).rotateY(f.a)
    const uv = g.attributes.uv
    for (let j = 0; j < 4; j++)
      uv.setXY(
        j,
        (r[0] + 1 + uv.getX(j) * (r[2] - 2)) / 2048,
        1 - (r[1] + 1 + (1 - uv.getY(j)) * (r[3] - 2)) / 2048,
      )
    add(g, mat, f.at(u, h, v), tint, 1, false)
  }
  function disc(r: number, fg: string) {
    c.fillStyle = fg
    c.beginPath()
    c.arc(0, 0, r, 0, pi * 2)
    c.fill()
  }
  function ring(t: string, r: number, size: number, fg: string, top = true) {
    const step = 2.14 / (t.length - 1)
    for (let i = 0; i < t.length; i++) {
      c.save()
      c.rotate((i - (t.length - 1) * 0.5) * step * (top ? 1 : -1))
      text(t[i], 0, top ? -r : r, size, 'bold ' + size + 'px Arial', fg)
      c.restore()
    }
  }
  const medallion = cell(0, 0, 512, 512, () => {
    c.translate(256, 256)
    disc(250, '#004b39')
    disc(242, '#fff9e9')
    disc(234, '#006446')
    ring('STARBUCKS', 200, 46, '#fffdf6')
    ring('COFFEE', 202, 46, '#fffdf6', false)
    disc(164, '#fffdf6')
    disc(156, '#184034')
    c.save()
    c.beginPath()
    c.arc(0, 0, 150, 0, 2 * pi)
    c.clip()
    for (let s of [-1, 1]) {
      c.save()
      c.scale(s, 1)
      c.fillStyle = '#fffdf6'
      c.beginPath()
      c.moveTo(12, -96)
      c.lineTo(74, -126)
      c.lineTo(53, -78)
      c.lineTo(90, -90)
      c.lineTo(61, -47)
      c.lineTo(0, -58)
      c.closePath()
      c.fill()
      c.strokeStyle = '#fffdf6'
      c.lineWidth = 12
      for (let j = 0; j < 5; j++) {
        const r = j * 21
        c.beginPath()
        c.moveTo(41 + r, -56 + r * 0.5)
        c.bezierCurveTo(96 + r, -10, 16 + r, 12, 87 + r, 65)
        c.bezierCurveTo(132 + r, 111, 11 + r, 117, 55 + r, 164)
        c.stroke()
      }
      c.restore()
    }
    c.fillStyle = '#fffdf6'
    c.beginPath()
    c.ellipse(0, -19, 39, 45, 0, 0, pi * 2)
    c.fill()
    c.strokeStyle = '#fffdf6'
    c.lineWidth = 14
    c.beginPath()
    c.moveTo(-11, 23)
    c.lineTo(-47, 101)
    c.lineTo(0, 164)
    c.lineTo(47, 101)
    c.lineTo(11, 23)
    c.stroke()
    c.fillStyle = '#184034'
    c.fillRect(-25, -31, 15, 6)
    c.fillRect(10, -31, 15, 6)
    c.fillRect(-10, -2, 20, 5)
    text('★', 0, -104, 72, 'bold 67px Arial')
    c.restore()
    for (const x of [-202, 202]) text('★', x, 0, 47, 'bold 42px Arial')
  })
  const seal = cell(512, 0, 512, 512, () => {
    c.translate(256, 256)
    disc(249, '#b59d60')
    disc(240, '#253e75')
    disc(170, '#ede5d1')
    ring('BUFFALOUIE’S', 204, 36, '#ffebbd')
    ring('BLOOMINGTON', 206, 36, '#fffada', false)
    c.fillStyle = '#34415c'
    c.beginPath()
    c.moveTo(-113, 98)
    c.lineTo(-60, 43)
    c.lineTo(0, 69)
    c.lineTo(61, 43)
    c.lineTo(115, 98)
    c.lineTo(48, 140)
    c.lineTo(-43, 140)
    c.closePath()
    c.fill()
    c.save()
    c.translate(0, -14)
    disc(66, '#cda77c')
    disc(51, '#e4c7a2')
    c.fillStyle = '#462f25'
    c.fillRect(-54, -33, 109, 15)
    c.fillRect(-39, 12, 78, 12)
    c.fillStyle = '#fff'
    c.fillRect(-51, -11, 38, 18)
    c.fillRect(12, -11, 38, 18)
    c.restore()
    c.fillStyle = '#aa2236'
    c.fillRect(-17, 56, 34, 80)
  })
  const brand = cell(1024, 0, 1024, 561, () => {
    c.shadowColor = '#511724'
    c.shadowOffsetX = 5
    c.shadowOffsetY = 9
    text('Buffa', 512, 106, 839, '900 227px Arial', '#dc2c40')
    c.save()
    c.translate(515, 312)
    c.rotate(-0.1)
    c.transform(1, 0, -0.14, 1, 0, 0)
    text('Louie’s', 0, 0, 951, 'italic bold 244px Georgia', '#de2940')
    c.strokeStyle = '#d62a41'
    c.lineWidth = 21
    c.beginPath()
    c.moveTo(-386, 46)
    c.bezierCurveTo(-257, 184, 246, 24, 404, 121)
    c.stroke()
    c.restore()
    text('At the', 486, 496, 371, 'italic bold 104px Georgia', '#ff7358')
  })
  const stained = cell(0, 520, 1018, 416, () => {
    const rng = randomSource(409)
    c.fillStyle = '#352a2a'
    c.fillRect(0, 0, 1018, 416)
    c.strokeStyle = '#4f382d'
    c.lineWidth = 6
    for (let i = 0; i < 10; i++) {
      const x = 19 + i * 98
      for (let j = 0; j < 5; j++) {
        c.fillStyle = ['#90704b', '#846448', '#ad8249', '#7f6542', '#614931'][Math.floor(rng() * 5)]
        c.fillRect(x + 2, j * 74 + 24, 94, 71)
      }
      c.fillStyle = '#ad9771'
      c.beginPath()
      c.moveTo(x + 3, 284)
      c.lineTo(x + 3, 143)
      c.lineTo(x + 49, 84)
      c.lineTo(x + 95, 143)
      c.lineTo(x + 95, 284)
      c.closePath()
      c.fill()
      c.stroke()
      c.beginPath()
      c.moveTo(x + 49, 84)
      c.lineTo(x + 49, 284)
      c.stroke()
      for (const yy of [74, 311]) {
        c.fillStyle = i % 2 ? '#734a31' : '#6a4033'
        c.beginPath()
        c.moveTo(x + 49, yy - 41)
        c.lineTo(x + 85, yy)
        c.lineTo(x + 49, yy + 41)
        c.lineTo(x + 13, yy)
        c.closePath()
        c.fill()
        c.stroke()
      }
    }
    c.strokeStyle = '#98774f'
    c.lineWidth = 12
    c.strokeRect(7, 9, 1003, 398)
  })
  const center = cell(1028, 570, 354, 354, () => {
    c.translate(177, 177)
    disc(174, '#604023')
    disc(164, '#d5ba75')
    disc(146, '#744a39')
    disc(126, '#b38865')
    disc(113, '#372c30')
    c.strokeStyle = '#8b593a'
    c.lineWidth = 8
    for (let i = 0; i < 14; i++) {
      c.rotate((2 * pi) / 14)
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(0, -119)
      c.stroke()
    }
    disc(63, '#56382e')
  })
  const ids = cell(1392, 570, 234, 354, () => {
    c.fillStyle = '#171b1c'
    c.fillRect(0, 0, 234, 354)
    text('IDS', 117, 72, 194, '900 97px Georgia')
    text('INDIANA DAILY STUDENT', 117, 137, 212, 'bold 22px Arial', '#f9ecd1')
    c.fillStyle = '#f0e5ca'
    c.fillRect(31, 174, 172, 123)
    c.fillStyle = '#902133'
    c.fillRect(38, 180, 158, 16)
    for (let j = 0; j < 10; j++) c.fillRect(41, 208 + j * 8, 145, 1)
  })
  const hours = cell(1634, 570, 409, 354, () => {
    text('114', 205, 86, 341, 'bold 122px Georgia')
    text('WELCOME', 205, 205, 360, 'bold 64px Arial')
    text('BUFFALOUIE’S', 205, 279, 360, 'bold 51px Arial')
  })
  const pickup = cell(0, 948, 1036, 126, () =>
    text('Delivery • Catering • 812 333 3030', 518, 65, 1019, 'bold 106px Georgia', '#ebccc0'),
  )
  const menu = cell(1042, 948, 1000, 373, () => {
    c.fillStyle = '#23201c'
    c.fillRect(0, 0, 1000, 373)
    for (let i = 0; i < 3; i++) {
      text(['ESPRESSO', 'BREWED', 'COLD BREW'][i], 170 + 329 * i, 56, 265, 'bold 37px Georgia')
      for (let j = 0; j < 8; j++) {
        c.fillStyle = '#d9ccaf'
        c.fillRect(42 + 330 * i, 99 + 29 * j, 139 + (j % 3) * 24, 6)
        c.fillRect(278 + 330 * i, 99 + 29 * j, 28, 6)
      }
    }
  })
  const marker = cell(0, 1088, 1024, 931, () => {
    c.fillStyle = '#14234b'
    c.fillRect(5, 204, 1014, 718)
    c.beginPath()
    c.arc(512, 208, 204, 0, pi * 2)
    c.fill()
    c.strokeStyle = '#ebcf77'
    c.lineWidth = 10
    c.strokeRect(22, 222, 980, 679)
    c.beginPath()
    c.arc(512, 207, 182, pi, 2 * pi)
    c.stroke()
    c.beginPath()
    c.moveTo(468, 62)
    c.lineTo(566, 65)
    c.lineTo(570, 171)
    c.lineTo(545, 190)
    c.lineTo(465, 183)
    c.closePath()
    c.stroke()
    text('HOAGY CARMICHAEL', 512, 299, 887, 'bold 72px Georgia', '#ffe895')
    const lines = [
      'Bloomington songwriter Hoagy Carmichael',
      'played the piano here when The Gables',
      'was the Book Nook. He recalled working',
      'out part of “Stardust” on that piano.',
      'He entered Indiana University in 1920',
      'and earned a law degree in 1926.',
      'The Songwriters Hall of Fame',
      'honored him in 1971.',
    ]
    for (let i = 0; i < lines.length; i++)
      text(lines[i], 512, 394 + i * 59, 913, 'bold 44px Georgia', '#fbe4a2')
    text('INDIANA HISTORICAL BUREAU   •   2007', 512, 864, 777, 'bold 28px Georgia', '#f8dfa0')
  })
  const lewis = cell(1050, 1338, 981, 173, () => text('LEWIS BUILDING', 491, 87, 937, 'bold 124px Georgia'))
  const stone = cell(1060, 1526, 346, 357, () => {
    text('THE GABLES', 173, 81, 299, 'bold 47px Georgia', '#3e3021')
    text('BOOK NOOK', 173, 166, 302, 'bold 44px Georgia', '#3e3021')
    text('1933', 173, 247, 198, 'bold 52px Georgia', '#3e3021')
  })
  return { decal, medallion, seal, brand, stained, center, ids, hours, pickup, menu, marker, lewis, stone }
}
type Art = ReturnType<typeof artwork>

// Raised channel letters. Each segment has a shallow side return so the
// lettering also casts an offset silhouette under afternoon light.
const strokes: Record<string, number[][]> = {
  A: [
    [0, 0, 4, 10, 8, 0],
    [1.8, 4, 6.2, 4],
  ],
  B: [
    [0, 0, 0, 10, 5.7, 10, 7.4, 8.8, 7.4, 6.6, 5.7, 5, 0, 5],
    [5.7, 5, 8, 3.7, 8, 1.5, 6, 0, 0, 0],
  ],
  C: [[8, 8.6, 6.1, 10, 2.2, 10, 0.32, 8.1, 0, 5, 0.35, 1.95, 2.4, 0, 6.2, 0, 8, 1.51]],
  E: [
    [8, 10, 0, 10, 0, 0, 8, 0],
    [0, 5.1, 6.4, 5.1],
  ],
  F: [
    [8, 10, 0, 10, 0, 0],
    [0, 5.1, 6.4, 5.1],
  ],
  G: [
    [
      7.82, 8.29, 5.95, 10, 2.08, 10, 0.32, 8.07, 0, 5, 0.3, 1.92, 2.17, 0, 6.03, 0, 8, 1.77, 8, 4.28, 4.28,
      4.28,
    ],
  ],
  K: [
    [0, 10, 0, 0],
    [8, 10, 0, 3.63],
    [3.38, 6.16, 8, 0],
  ],
  L: [[0, 10, 0, 0, 8, 0]],
  O: [[2, 0, 0.28, 1.92, 0, 5, 0.28, 8.08, 2.11, 10, 5.9, 10, 7.7, 8.28, 8, 5, 7.7, 1.87, 5.87, 0, 2, 0]],
  R: [
    [0, 0, 0, 10, 6, 10, 8, 8.32, 8, 6.66, 6, 5, 0, 5],
    [4.6, 5, 8, 0],
  ],
  S: [
    [
      8, 8.64, 6.33, 10, 1.76, 10, 0.22, 8.64, 0.22, 6.73, 1.75, 5.51, 6.31, 4.62, 7.91, 3.43, 7.91, 1.48,
      6.2, 0.03, 1.72, 0.03, 0, 1.54,
    ],
  ],
  T: [
    [0, 10, 8, 10],
    [4, 10, 4, 0],
  ],
  U: [[0, 10, 0, 2, 1.69, 0, 6.23, 0, 8, 2, 8, 10]],
}
function inscription(
  f: Front,
  title: string,
  mat: Mat,
  u: number,
  y: number,
  v: number,
  w: number,
  h: number,
  weight: number,
) {
  const span = w / title.length
  for (let i = 0; i < title.length; i++) {
    const glyph = strokes[title[i]]
    if (!glyph) continue
    const x = u + (i - (title.length - 1) * 0.5) * span
    const px = (a: number) => x + span * 0.076 * (a - 4)
    const py = (b: number) => y + h * 0.1 * (b - 5)
    for (const path of glyph)
      for (let j = 2; j < path.length; j += 2)
        f.brace(mat, px(path[j - 2]), py(path[j - 1]), px(path[j]), py(path[j + 1]), v, weight, 0.087)
  }
}
function hanging(
  f: Front,
  art: Art,
  label: ReturnType<typeof artwork>['medallion'],
  u: number,
  h: number,
  v: number,
  r: number,
) {
  f.line(dark, [u, h, v], [u, h, v + 0.161], r, 36)
  for (const k of [-1, 1]) {
    const face = f.face(u, h, v + 0.081, k > 0 ? 0 : pi)
    art.decal(face, label, 0, 0, 0.084, 2 * r, 2 * r)
  }
}
function sash(f: Front, u: number, y: number, v: number, w: number, h: number, mat = trim) {
  f.b(dark, u, y, v, w, h, 0.075)
  f.b(m.pane, u, y, v + 0.051, w - 0.071, h - 0.083, 0.026)
  for (const k of [-1, 1]) {
    f.b(mat, u + k * w * 0.5, y, v + 0.109, 0.076, h + 0.023, 0.182)
    f.b(mat, u, y + k * h * 0.5, v + 0.109, w + 0.082, 0.076, 0.185)
  }
  f.b(mat, u, y + h * 0.078, v + 0.11, w, 0.069, 0.16)
  f.b(m.stone, u, y - h * 0.5 - 0.068, v + 0.092, w + 0.271, 0.116, 0.319)
}
function vent(f: Front, u: number, v: number, y: number) {
  f.b(m.white, u, y + 0.435, v, 1.342, 0.831, 0.979, 0.74)
  for (let i = 0; i < 7; i++) f.b(trim, u, y + 0.191 + i * 0.076, v + 0.494, 1.151, 0.033, 0.062)
  f.b(m.cast, u, y + 0.851, v, 1.422, 0.121, 1.067)
  f.line(steelTop, [u, y + 0.9, v], [u, y + 0.97, v], 0.31, 10)
}
const steelTop = material(0x838985, '', 0.64, 0.31)

// A shallow diorama behind the clear display panes. Each shop gets its
// own benches, lamps, shelves and tabletop silhouettes.
function behind(f: Front, u: number, w: number, coffee: boolean) {
  f.b(shade, u, 1.323, -1.264, w + 0.116, 3.311, 0.111)
  f.b(wood, u, 0.102, -0.727, w, 0.106, 1.249)
  for (const k of [-1, 1]) f.b(trim, u + k * w * 0.5, 1.37, -0.777, 0.095, 3.047, 1.121)
  for (const k of [-1, 1]) {
    const x = u + k * w * 0.222
    f.line(dark, [x, 2.714, -0.574], [x, 2.219, -0.574], 0.011, 5)
    f.line(blackCopper, [x, 2.049, -0.574], [x, 2.249, -0.574], 0.143, 10, 0.031)
    f.line(glowing, [x, 2.011, -0.574], [x, 2.054, -0.574], 0.122, 10)
    f.b(wood, x, 0.736, -0.655, w * 0.405, 0.061, 0.75)
    f.b(dark, x, 0.398, -0.655, 0.081, 0.7, 0.096)
    for (let j = 0; j < 3; j++)
      f.line(
        j === 2 ? (coffee ? bottle : rubine) : white,
        [x + j * 0.123 - 0.174, 0.771, -0.548],
        [x + j * 0.123 - 0.174, 0.931, -0.548],
        0.041,
        7,
        0.054,
      )
  }
  f.b(coffee ? bronze : beam, u, 0.682, -1.07, w, 0.939, 0.234)
  f.b(coffee ? bronze : beam, u, 0.45, -0.941, w, 0.115, 0.384)
  f.b(wood, u, 1.656, -1.106, w - 0.109, 0.074, 0.21)
  for (let i = 0; i < 7; i++) {
    const x = u + (i - 3) * w * 0.117
    f.b([wood, bottle, rubine, white][i % 4], x, 1.773, -1.07, 0.135, 0.167, 0.083)
  }
}
const blackCopper = material(0x413329, '', 0.49, 0.51)
function arch(f: Front, u: number, w: number, brick: Mat, art: Art, decor: number) {
  const y = 3.029,
    r = (w - 0.28) * 0.5
  // Semicircular arch with glazed fanlight carried on its own mullions.
  const s = new T.Shape()
  s.moveTo(u - r, y)
  s.absarc(u, y, r, pi, 0, true)
  s.lineTo(u + w / 2, y)
  s.lineTo(u + w / 2, 5.26)
  s.lineTo(u - w / 2, 5.26)
  s.lineTo(u - w / 2, y)
  s.closePath()
  f.sheet(brick, s, -0.212, 0.39)
  f.b(dark, u, y + 0.967, -0.469, w, 2.151, 0.071)
  f.b(m.pane, u, y + 0.973, -0.396, w - 0.098, 2.054, 0.047, 0.69)
  for (let j = -4; j <= 4; j++) {
    const x = (j * r) / 5,
      h = Math.sqrt(r * r - x * x)
    f.b(trim, u + x, y + h * 0.5, -0.288, 0.035, h, 0.085)
  }
  for (let j = 0; j < 4; j++) {
    const h = (j * r) / 4,
      d = 2 * Math.sqrt(r * r - h * h)
    f.b(trim, u, y + h, -0.284, d, 0.044, 0.097)
  }
  for (const [d, wid, tone] of [
    [0, 0.042, 0.93],
    [0.065, 0.144, 0.88],
    [0.159, 0.046, 1.052],
  ]) {
    const ring = new T.Shape()
    ring.absarc(u, y, r + d + wid * 0.5, 0, pi, false)
    ring.absarc(u, y, r + d - wid * 0.5, pi, 0, true)
    ring.closePath()
    f.sheet(m.stone, ring, -0.006, 0.187, tone)
  }
  for (let i = 0; i < 27; i++) {
    const a = (i * pi) / 26
    f.brace(
      m.cast,
      u + Math.cos(a) * r,
      y + Math.sin(a) * r,
      u + Math.cos(a) * (r + 0.174),
      y + Math.sin(a) * (r + 0.174),
      0.089,
      0.013,
      0.019,
      0.59,
    )
  }
  behind(f, u, r * 2, true)
  f.b(bronze, u, 2.881, -0.182, r * 2 + 0.192, 0.191, 0.244)
  f.b(trim, u, 3.009, -0.182, r * 2 + 0.21, 0.081, 0.298)
  f.b(m.cast, u, -0.032, -0.14, w, 0.48, 0.29, 0.69)
  f.b(trim, u, 0.388, -0.171, 2 * r, 0.438, 0.18)
  for (let j = 0; j < 5; j++) f.b(bronze, u + (j - 2) * r * 0.39, 0.396, -0.071, r * 0.34, 0.247, 0.053, 1.18)
  for (let k = -1; k <= 1; k++) f.b(trim, u + k * r * 0.976, 1.655, -0.173, 0.096, 2.369, 0.144)
  f.b(trim, u, 0.631, -0.158, 2 * r, 0.086, 0.203)
  f.b(trim, u, 2.588, -0.159, 2 * r, 0.077, 0.201)
  f.pane(u, 1.719, -0.132, 2 * r, 2.144)
  if (decor === 1) art.decal(f, art.menu, u, 2.151, -1.188, 2.38, 0.778)
  else art.decal(f, art.medallion, u + 0.261, 1.743, -0.077, 0.471, 0.471)
  for (const k of [-1, 1]) {
    f.b(m.stone, u + k * (r + 0.072), 1.272, -0.12, 0.24, 3.44, 0.476, 0.96)
    f.b(m.stone, u + k * (r + 0.072), 2.941, -0.074, 0.331, 0.181, 0.532, 0.98)
    for (let j = 0; j < 3; j++)
      f.b(m.cast, u + k * (r + 0.072), 0.688 + j * 0.733, 0.119, 0.233, 0.009, 0.012, 0.62)
  }
}
function coffeehouse(brick: Mat, art: Art) {
  const base = level(-37.1, 43.64)
  const f = new Front(-37.1, base, 43.65)
  // A pitched front strip conceals the setback flat commercial roof.
  f.b(brick, 0, 3.941, -11.011, 16.3, 9.4, 13.774)
  f.b(brick, 0.67, 4.026, -2.829, 14.96, 9.559, 2.806)
  f.b(brick, 0, 6.947, -0.764, 16.3, 3.414, 1.5)
  f.b(brick, 0, 8.855, -1.966, 16.3, 0.498, 3.904)
  f.b(dark, 0, 8.676, -10.289, 16.208, 0.13, 12.94)
  for (const u of [-2.89, -1.12, 4.218]) vent(f, u, -11.339, 8.74)
  const pitch = 4.295
  for (let j = 0; j < 3; j++) arch(f, -5.843 + j * pitch, pitch, brick, art, j)
  f.b(brick, 6.36, 1.991, -0.723, 3.58, 6.55, 1.268)
  f.b(m.stone, 6.378, 1.227, -0.027, 3.534, 3.593, 0.201)
  const door = f.face(6.079, 0, 0.117)
  door.b(trim, 0, 1.162, 0, 1.272, 2.374, 0.123)
  door.b(beam, 0, 1.193, 0.074, 1.105, 2.291, 0.073)
  door.b(m.pane, 0, 1.387, 0.13, 0.811, 1.561, 0.036)
  door.b(beam, 0, 1.427, 0.166, 0.057, 1.741, 0.061)
  door.b(m.brass, 0.334, 0.999, 0.191, 0.046, 0.395, 0.053)
  for (const k of [-1, 1]) {
    door.b(m.stone, k * 0.686, 1.229, 0.067, 0.209, 2.595, 0.219)
    door.brace(m.stone, k * 0.819, 3.412, 0, 3.982, 0.044, 0.149, 0.17)
  }
  door.b(m.stone, 0, 2.491, 0.07, 1.632, 0.155, 0.246)
  door.b(m.stone, 0, 3.072, 0.031, 1.357, 1.061, 0.154)
  door.b(m.cast, 0, 3.066, 0.129, 0.519, 0.602, 0.04)
  for (let i = 0; i < 4; i++) door.b(m.white, 0, 2.868 + i * 0.101, 0.151, 0.411, 0.035, 0.037)
  // South alley return and the brick gable end.
  const end = f.face(-8.15, 0, -2.092, -E)
  arch(end, 0, 4.16, brick, art, 3)
  end.b(brick, 0, 7.022, -0.348, 4.18, 3.539, 0.69)
  const g = new T.Shape()
  g.moveTo(-2.083, 8.73)
  g.lineTo(-2.083, 9.394)
  g.lineTo(0.08, 11.473)
  g.lineTo(2.083, 9.394)
  g.lineTo(2.083, 8.73)
  g.closePath()
  end.sheet(brick, g, -0.141, 0.282)
  for (const k of [-1, 1]) end.brace(m.white, k * 2.128, 9.408, 0.081, 11.54, 0.056, 0.105, 0.209)
  end.b(dark, 0.028, 10.287, 0.026, 0.212, 0.685, 0.071)
  sash(end, 0.237, 7.393, 0.014, 1.003, 1.861, bronze)
  for (let j = 0; j < 5; j++) {
    const u = -3.762 - j * 2.37
    sash(end, u, 6.107, 0.014, 0.987, 1.938, bronze)
    if (j === 1 || j === 4) sash(end, u, 2.238, 0.014, 0.924, 1.333, trim)
  }
  end.b(trim, -8.346, 1.176, 0.035, 1.287, 2.48, 0.136)
  end.b(steelTop, -8.346, 1.174, 0.12, 1.104, 2.27, 0.051)
  end.b(trim, -8.346, 1.251, 0.162, 1.028, 0.056, 0.073)
  // Four French windows behind wrought-iron Juliet rails.
  for (let i = 0; i < 4; i++) {
    const u = -6.196 + i * 3.523
    f.b(dark, u, 7.711, 0.011, 2.708, 2.071, 0.061)
    f.b(m.pane, u, 7.701, 0.052, 2.546, 1.976, 0.046, 0.885)
    for (let j = -2; j <= 2; j++) f.b(bronze, u + j * 0.647, 7.691, 0.111, 0.075, 2.071, 0.129)
    for (const h of [6.709, 8.115, 8.693]) f.b(bronze, u, h, 0.126, 2.667, 0.096, 0.164)
    f.b(m.cast, u, 6.562, 0.179, 2.999, 0.139, 0.481, 0.824)
    f.b(trim, u, 6.647, 0.204, 3.132, 0.061, 0.519)
    for (let j = -3; j <= 3; j++) {
      f.b(m.cast, u + j * 0.424, 6.424, 0.126, 0.143, 0.177, 0.282, 0.754)
      if (j !== 0) f.b(m.iron, u + j * 0.423, 7.003, 0.439, 0.029, 0.69, 0.036)
    }
    for (let j = 0; j <= 19; j++) f.b(m.iron, u + (j / 19 - 0.5) * 2.783, 7.003, 0.439, 0.022, 0.69, 0.024)
    for (const h of [6.69, 7.301]) f.b(m.iron, u, h, 0.439, 2.818, 0.047, 0.063)
    for (const k of [-1, 1]) f.b(m.iron, u + k * 1.388, 7.301, 0.238, 0.055, 0.044, 0.43)
  }
  inscription(f, 'STARBUCKS COFFEE', white, -1.467, 5.832, 0.157, 9.843, 0.603, 0.097)
  for (let i = 0; i < 36; i++) {
    const u = -7.891 + i * 0.444
    f.b(m.white, u, 8.944, 0.399, 0.101, 0.192, 1.076, 0.84)
    f.b(m.cast, u, 8.832, 0.667, 0.079, 0.112, 0.27, 0.9)
  }
  f.b(bronze, 0, 9.062, 0.954, 16.25, 0.221, 0.155)
  f.b(dark, 0, 9.188, 0.864, 16.283, 0.133, 0.229)
  for (const k of [-1, 1]) {
    const u = k * 7.694
    const bend = new T.CatmullRomCurve3(
      [
        [u, 9.13, 0.89],
        [u, 8.825, 0.881],
        [u, 8.571, 0.728],
        [u, 8.387, 0.316],
        [u, 8.008, 0.174],
        [u, 7.626, 0.174],
      ].map((p) => new T.Vector3(...f.at(p[0], p[1], p[2]))),
    )
    add(new T.TubeGeometry(bend, 13, 0.064, 7, false), bottle)
    f.line(bottle, [u, 7.322, 0.169], [u, 7.732, 0.169], 0.092, 8, 0.196)
  }
  const slope = Math.atan2(2.364, 2.947)
  for (const sign of [-1, 1]) {
    const v = -2.028 + sign * 1.474
    add(new T.BoxGeometry(16.257, 0.17, 3.803).rotateX(sign * slope).rotateY(E), slate, f.at(0, 10.297, v))
    if (sign === 1)
      for (let j = 0; j < 19; j++) {
        const t = j / 19
        f.b(slate, 0, 9.184 + t * 2.363, 0.939 - t * 2.964, 16.024, 0.055, 0.093, 0.832 + (j % 2) * 0.109)
      }
    if (sign === 1)
      for (let j = 0; j < 78; j++) {
        const u = -7.89 + j * 0.205
        f.line(slate, [u, 9.22, 0.954], [u, 11.53, -2.029], 0.027, 4)
      }
  }
  // Round blade sign and the newspaper box by the curb.
  const blade = f.face(-7.842, 0, 0, -E)
  blade.b(trim, 0.358, 2.741, 0, 0.755, 0.063, 0.091)
  blade.b(trim, 0.116, 2.532, 0, 0.139, 0.462, 0.201)
  hanging(blade, art, art.medallion, 0.642, 2.42, -0.082, 0.37)
  const kiosk = new Front(-33.549, level(-33.549, 49.377), 49.377, E)
  kiosk.b(dark, 0, 0.45, 0, 0.109, 0.959, 0.14)
  kiosk.b(trim, 0, 0.034, 0, 0.446, 0.061, 0.455)
  kiosk.b(dark, 0, 0.949, 0, 0.472, 0.699, 0.493, 1, 0.018)
  kiosk.b(dark, 0, 1.314, 0, 0.51, 0.079, 0.543)
  art.decal(kiosk, art.ids, 0, 0.952, 0.251, 0.435, 0.656)
}

// Spanish tiles wrap over each other. A shadow return under the lip and a
// ridge along the exposed rake keep the silhouette legible from the alley.
function tiles(f: Front, width: number, run: number, rise: number, rng: () => number) {
  const xyz: number[] = [],
    shades: number[] = []
  const quad = (a: Point, b: Point, c: Point, d: Point, t: number) => {
    xyz.push(...a, ...b, ...c, ...a, ...c, ...d)
    for (let i = 0; i < 6; i++) shades.push(t)
  }
  const n = Math.round(width / 0.243),
    rows = Math.round(Math.hypot(run, rise) / 0.326)
  for (let i = 0; i < n; i++)
    for (let j = 0; j < rows; j++) {
      const t = j / rows,
        y = t * rise,
        v = -t * run,
        shade = 0.737 + rng() * 0.413
      const points = (k: number): [Point, Point, Point] => {
        const u = ((i + k) / n - 0.5) * width
        const h = 0.091 * Math.sin(k * pi)
        return [
          [u, y + h - 0.052, v + 0.041],
          [u, y + h + 0.009, v + 0.051],
          [u, y + h * 0.891 + rise / rows, v - run / rows],
        ]
      }
      let [l, p, q] = points(0)
      for (let s = 1; s <= 3; s++) {
        const [m, r, b] = points(s / 3)
        quad(p, r, b, q, shade)
        quad(l, m, r, p, shade * 0.569)
        l = m
        p = r
        q = b
      }
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(2 * shades.length), 2))
  g.computeVertexNormals()
  add(g.rotateY(f.a), clay, f.at(0, 0, 0), 1, 2.11)
  const color = g.getAttribute('color')
  shades.forEach((v, i) => color.setXYZ(i, v, v, v))
  const theta = Math.atan2(rise, run)
  add(
    new T.BoxGeometry(width, 0.104, Math.hypot(run, rise)).rotateX(theta).rotateY(f.a),
    beam,
    f.at(0, rise * 0.5 - 0.074, -run * 0.5),
  )
}
function gable(
  f: Front,
  x: number,
  half: number,
  y: number,
  rise: number,
  v: number,
  depth: number,
  brick: Mat,
  center: boolean,
  rng: () => number,
) {
  const base = f.face(x, y, v)
  const s = new T.Shape()
  s.moveTo(-half, 0)
  s.lineTo(0, rise)
  s.lineTo(half, 0)
  s.closePath()
  base.sheet(brick, s, -depth / 2, depth)
  base.b(
    beam,
    0,
    center ? 0.291 : 0.011,
    0.077,
    half * 2 - (center ? 0.55 : 0),
    center ? 0.057 : 0.134,
    0.095,
  )
  base.b(beam, 0, rise * 0.52 + (center ? 0.115 : 0), 0.061, 0.116, rise - (center ? 0.23 : 0), 0.107)
  for (const k of [-1, 1]) {
    base.brace(beam, k * (half + 0.149), -0.159, 0, rise + 0.054, 0.144, 0.197, 0.258)
    base.b(
      beam,
      k * 0.339 * half,
      rise * 0.323 + (center ? 0.135 : 0),
      0.06,
      0.13,
      rise * 0.648 - (center ? 0.271 : 0),
      0.088,
    )
    base.brace(beam, k * half * 0.558, 0.061, k * half * 0.766, -0.47, 0.088, 0.115, 0.146)
    base.b(beam, k * half * 0.776, -0.653, 0.088, 0.099, 0.408, 0.181)
    const course = base.face(k * (half + 0.172), -0.069, -depth * 0.5, k * E)
    tiles(course, depth + 0.366, half + 0.172, rise + 0.266, rng)
    const n = Math.round(half / 0.251)
    for (let j = 0; j < n; j++) {
      const end = (a: number): Point => [k * (half + 0.174) * (1 - a), -0.038 + a * (rise + 0.223), 0.183]
      base.line(clay, end(j / n - 0.008), end((j + 1) / n + 0.008), 0.123, 9, 0.099)
    }
    if (!center) {
      for (const [dx, dy] of [
        [0, 2],
        [1, 1],
        [2, 0],
        [1, -1],
        [0, -2],
        [-1, -1],
        [-2, 0],
        [-1, 1],
      ]) {
        base.b(beam, k * half * 0.385 + dx * 0.132, -0.487 + dy * 0.113, 0.052, 0.133, 0.108, 0.067)
      }
    }
  }
  base.line(clay, [0, rise + 0.192, 0.187], [0, rise + 0.192, -depth], 0.13, 9)
  base.line(clay, [0, rise + 0.198, 0.176], [0, rise + 0.389, 0.176], 0.139, 9, 0.063)
  if (!center) {
    base.b(beam, 0, -0.47, 0.088, 0.125, 0.95, 0.126)
    for (const h of [-0.113, -0.91]) base.b(beam, 0, h, 0.094, 0.397, 0.093, 0.14)
  }
}

// Bronze-edged double-sided historical marker. The inscriptions use our
// own short summary of the Indiana Historical Bureau record.
function hoagy(art: Art) {
  const p = new Front(-33.371, level(-33.371, 64.042), 64.042, E)
  p.line(white, [0, -0.06, 0], [0, 1.279, 0], 0.052, 11)
  p.line(white, [0, 1.002, 0], [0, 1.165, 0], 0.061, 11, 0.106)
  p.b(white, 0, 1.577, 0, 1.088, 0.773, 0.096, 1, 0.019)
  p.line(white, [0, 1.948, -0.05], [0, 1.948, 0.05], 0.221, 23)
  for (const a of [0, pi]) art.decal(p.face(0, 0, 0, a), art.marker, 0, 1.679, 0.054, 1.076, 0.983)
}
function sidewalk(f: Front, art: Art) {
  for (const z of [66.739, 68.455]) {
    const t = new Front(-34.499, level(-34.499, z), z, S)
    for (let i = -2; i <= 2; i++)
      t.b(wood, 0, 0.773, i * 0.132, 1.436, 0.071, 0.123, 0.953 + i * 0.072, 0.005)
    for (const k of [-1, 1]) {
      for (const j of [-1, 1]) {
        t.b(wood, 0, 0.458, k * (0.569 + j * 0.073), 1.459, 0.066, 0.139, 1.13, 0.004)
        t.b(dark, k * 0.527, 0.238, j * 0.483, 0.073, 0.424, 0.071)
      }
      t.b(dark, k * 0.527, 0.385, 0, 0.081, 0.079, 1.251)
      t.b(dark, k * 0.527, 0.07, 0, 0.097, 0.078, 1.251)
      t.b(dark, k * 0.527, 0.574, 0, 0.084, 0.443, 0.119)
      t.b(dark, k * 0.527, 0.711, 0, 0.091, 0.066, 0.682)
    }
    t.b(dark, 0, 0.381, 0, 1.118, 0.083, 0.079)
  }
  const barrier = new Front(-34.471, level(-34.471, 69.322), 69.322, N)
  for (let i = 0; i <= 15; i++) barrier.b(trim, (i / 15 - 0.5) * 1.517, 0.458, 0, 0.044, 0.885, 0.043)
  for (const h of [0.081, 0.934]) barrier.b(dark, 0, h, 0, 1.561, 0.076, 0.076)
  barrier.b(white, 0, 0.557, 0.038, 0.493, 0.47, 0.034)
  art.decal(barrier, art.seal, 0, 0.561, 0.067, 0.431, 0.431)
  const bin = new Front(-33.573, level(-33.573, 58.44), 58.44)
  bin.line(dark, [0, 0.069, 0], [0, 0.821, 0], 0.244, 18)
  for (let j = 0; j < 22; j++) {
    const a = (j * pi) / 11
    bin.b(bottle, Math.cos(a) * 0.269, 0.432, Math.sin(a) * 0.269, 0.029, 0.837, 0.031)
  }
  for (const h of [0.049, 0.19, 0.65, 0.851]) {
    add(new T.TorusGeometry(0.27, 0.024, 5, 24).rotateX(E), bottle, bin.at(0, h, 0))
  }
  // Wall lanterns just under the eaves.
  for (const u of [-5.464, 5.423]) {
    f.line(trim, [u, 4.761, 0.105], [u, 5.036, 0.628], 0.023)
    f.line(dark, [u, 5.054, 0.65], [u, 4.855, 0.641], 0.102, 9, 0.18)
    f.line(glowing, [u, 4.856, 0.641], [u, 4.834, 0.641], 0.14, 9)
  }
}
function gables(brick: Mat, art: Art) {
  const x = -35.315,
    z = 63.52,
    h = level(x, z),
    rng = randomSource(114)
  const f = new Front(x, h, z)
  const span = 11.76
  f.b(brick, 0, 2.348, -10.532, span, 6.603, 18.533)
  f.b(brick, 0, 3.822, -0.724, span, 2.557, 1.311)
  f.b(brick, 0, 5.033, -0.176, span, 0.596, 0.273)
  f.b(brick, 0, 2.681, -0.316, span, 0.314, 0.607)
  f.b(beam, 0, 2.521, -0.052, span - 0.377, 0.105, 0.193)
  f.b(m.cast, 0, 2.802, -0.048, span - 0.07, 0.079, 0.196, 0.973)
  f.b(beam, 0, 4.233, -0.038, span - 0.125, 0.082, 0.175)
  for (const [u, w] of [
    [-5.631, 0.494],
    [-2.37, 0.623],
    [1.627, 0.635],
    [5.465, 0.823],
  ]) {
    f.b(brick, u, 1.972, -0.624, w, 5.551, 1.311)
    f.b(brick, u, 3.74, -0.02, w + 0.049, 2.019, 0.153)
    f.b(beam, u, 2.519, 0.008, w - 0.126, 0.114, 0.132)
  }
  for (const [u, w] of [
    [-3.975, 2.794],
    [-0.379, 3.328],
    [3.501, 3.161],
  ]) {
    f.b(trim, u, 3.516, 0.026, w + 0.069, 1.23, 0.163)
    art.decal(f, art.stained, u, 3.518, 0.112, w - 0.089, 1.088, 0.867)
    for (const k of [-1, 1]) f.b(beam, u, 3.518 + k * 0.577, 0.144, w, 0.073, 0.095)
    for (let j = 0; j <= 10; j++) f.b(trim, u + (j / 10 - 0.5) * (w - 0.097), 3.53, 0.134, 0.021, 1.07, 0.037)
    f.pane(u, 3.518, 0.164, w - 0.054, 1.067)
    if (Math.abs(u) > 1) {
      behind(f, u, w, false)
      f.b(brick, u, -0.046, -0.186, w + 0.107, 0.873, 0.421)
      f.b(bronze, u, 0.437, -0.061, w + 0.16, 0.156, 0.264)
      for (const k of [-1, 1]) f.b(beam, u + k * w * 0.5, 1.488, -0.116, 0.124, 2.113, 0.164)
      f.pane(u, 1.451, -0.139, w, 2.06)
      f.b(steelTop, u, 2.303, -0.086, w, 0.028, 0.072)
    }
  }
  art.decal(f, art.center, -0.37, 3.512, 0.177, 0.673, 0.673, 0.959)
  art.decal(f, art.pickup, 3.485, 2.218, -0.092, 3.043, 0.218)
  // The recessed vestibule has glass sidelights, transoms and twin push bars.
  f.b(dark, -0.348, 1.264, -1.228, 3.491, 2.603, 0.16)
  f.b(wood, -0.348, 0.025, -0.712, 3.385, 0.05, 1.218)
  for (const k of [-1, 1]) f.b(beam, -0.348 + k * 1.283, 1.326, -0.88, 0.115, 2.69, 0.103)
  const door = f.face(-0.348, 0, -0.168)
  door.b(dark, 0, 0.037, 0, 3.352, 0.072, 0.521)
  door.b(trim, 0, 2.494, 0.026, 3.407, 0.151, 0.238)
  door.b(beam, 0, 2.654, 0.367, 4.616, 0.092, 0.906)
  door.b(beam, 0, 2.612, 0.815, 4.706, 0.131, 0.049)
  for (const k of [-1, 1]) {
    const u = k * 0.571
    door.b(beam, k * 1.621, 1.236, 0.053, 0.163, 2.498, 0.166)
    door.b(beam, k * 1.126, 1.236, 0.054, 0.115, 2.498, 0.156)
    door.b(beam, u, 0.142, 0.013, 1.087, 0.177, 0.092)
    door.b(beam, u, 2.189, 0.032, 1.087, 0.107, 0.136)
    door.b(m.brass, u, 1.024, 0.131, 1.039, 0.047, 0.062)
    door.b(m.brass, k * 0.126, 1.149, 0.129, 0.042, 0.508, 0.083)
  }
  door.b(beam, 0, 1.248, 0.053, 0.139, 2.494, 0.173)
  door.pane(0, 1.281, 0.025, 3.154, 2.356)
  art.decal(door, art.hours, -0.562, 1.664, 0.069, 0.416, 0.371)
  f.b(m.stone, 5.503, 0.541, 0.081, 0.501, 0.619, 0.072)
  art.decal(f, art.stone, 5.503, 0.541, 0.12, 0.469, 0.52)
  // Pitched rear body and the three true projecting gables, with staggered
  // exposed round ends. The taller central roof sits in front of the dormers.
  const ridge = new T.Shape()
  ridge.moveTo(-5.881, 5.548)
  ridge.lineTo(-5.881, 5.874)
  ridge.lineTo(0, 7.519)
  ridge.lineTo(5.881, 5.874)
  ridge.lineTo(5.881, 5.548)
  ridge.closePath()
  f.sheet(brick, ridge, -11.718, 16.071)
  // The alley reveals the masonry supporting the higher terracotta ridge.
  for (const k of [-1, 1]) {
    const side = f.face(k * 5.866, 0, 0, k * E)
    const infill = new T.Shape()
    infill.moveTo(0, 5.211)
    infill.lineTo(4.35 * k, 7.468)
    infill.lineTo(6.732 * k, 5.779)
    infill.lineTo(6.732 * k, 5.335)
    infill.lineTo(1.233 * k, 5.335)
    infill.lineTo(1.233 * k, 4.956)
    infill.lineTo(0, 4.956)
    infill.closePath()
    side.sheet(brick, infill, -0.01, 0.036)
  }
  add(
    new T.BoxGeometry(11.789, 0.104, 2.927).rotateX(-0.615).rotateY(E),
    m.roof,
    f.at(0, 6.656, -5.527),
    0.907,
  )
  for (const k of [-1, 1]) {
    const plane = f.face(k * 5.89, 5.873, -11.717, k * E)
    const slope = Math.atan2(1.641, 5.91)
    add(
      new T.BoxGeometry(16.105, 0.21, 6.144).rotateX(slope).rotateY(plane.a),
      m.roof,
      plane.at(0, 0.819, -2.957),
      0.763,
    )
  }
  tiles(f.face(0, 5.374, 0.236), 11.846, 4.586, 2.141, rng)
  f.b(beam, 0, 5.291, 0.131, 11.812, 0.153, 0.314)
  for (const k of [-1, 1]) {
    gable(f, k < 0 ? -3.952 : 3.523, 1.654, 5.329, 1.667, 0.333, 3.785, brick, false, rng)
    for (const d of [-1, 1])
      f.b(beam, (k < 0 ? -3.952 : 3.523) + d * 1.398, 4.852, 0.033, 0.129, 0.803, 0.167)
  }
  gable(f, -0.369, 2.719, 4.594, 2.681, 0.634, 4.073, brick, true, rng)
  f.b(brick, -0.369, 4.449, 0.29, 5.518, 0.478, 0.681)
  f.b(beam, -0.369, 4.207, 0.437, 5.712, 0.095, 0.591)
  for (const k of [-1, 1]) {
    f.b(beam, -0.369 + 1.943 * k, 4.721, 0.703, 0.116, 0.523, 0.116)
    f.brace(beam, -0.369 + 1.943 * k, 4.618, -0.369 + 2.128 * k, 4.833, 0.714, 0.072, 0.089)
  }
  inscription(f, 'GABLES', scarlet, -0.369, 4.576, 0.839, 3.399, 0.347, 0.043)
  f.b(dark, -0.369, 5.642, 0.735, 1.758, 0.04, 0.053)
  f.b(dark, -0.369, 6.178, 0.734, 1.794, 0.04, 0.053)
  for (const k of [-1, 1]) f.b(trim, -0.369 + k * 0.511, 5.762, 0.738, 0.031, 1.693, 0.044)
  art.decal(f, art.brand, -0.369, 5.697, 0.796, 2.291, 1.596)
  hanging(f, art, art.seal, -0.369, 6.801, 0.738, 0.463)
  const alley = f.face(span * 0.5, 0, -10.509, E)
  for (const h of [2.533, 4.419])
    for (let j = 0; j < 5; j++) sash(alley, -7.069 + j * 3.684, h, 0.014, 1.134, 1.512, trim)
  alley.b(m.stone, 0, 0.142, 0.003, 18.487, 0.597, 0.106, 0.928)
  for (let j = 0; j < 3; j++) {
    const u = 1.667 + j * 1.114
    alley.b(bottle, u, 0.599, 0.558, 0.888, 1.065, 0.777)
    alley.b(dark, u, 1.136, 0.533, 0.934, 0.099, 0.814)
    alley.b(m.cast, u, 0.713, 0.959, 0.49, 0.26, 0.035, 0.91)
    for (const k of [-1, 1])
      alley.line(m.iron, [u + 0.326 * k, 0.137, 0.213], [u + 0.326 * k, 0.137, 0.19], 0.112, 8)
  }
  hoagy(art)
  sidewalk(f, art)
}

// The remaining GIS polygon extends south to Fourth Street. Its flat
// plant deck and projecting dormers are independent of the restaurant.
function lewis(brick: Mat, art: Art) {
  const f = new Front(-35.217, level(-35.22, 85.445), 85.445)
  const len = 31.974,
    depth = 19.483
  f.b(brick, 0, 3.162, -depth / 2, len, 7.541, depth)
  f.b(m.stone, 0, 0.083, -depth / 2, len + 0.021, 0.623, depth + 0.084, 0.923)
  f.b(trim, 0, 6.926, -depth / 2, len + 0.158, 0.219, depth + 0.261)
  f.b(slate, 0, 7.765, -depth / 2, len - 3.182, 1.614, depth - 3.05, 0.763)
  f.b(dark, 0, 8.572, -depth / 2, len - 5.805, 0.094, depth - 5.785)
  for (let j = 0; j < 6; j++) vent(f, -9.334 + j * 3.55, j % 2 ? -6.917 : -12.416, 8.596)
  const end = f.face(-len / 2, 0, -depth / 2, -E)
  const other = f.face(len / 2, 0, -depth / 2, E)
  const rear = f.face(0, 0, -depth, pi)
  for (const [face, width, n] of [
    [f, len, 11],
    [end, depth, 7],
    [other, depth, 7],
    [rear, len, 11],
  ] as const) {
    face.b(m.stone, 0, 3.399, 0.042, width, 0.097, 0.11)
    face.b(beam, 0, 6.692, 0.123, width, 0.14, 0.282)
    face.b(m.stone, 0, 6.836, 0.144, width, 0.106, 0.361)
    const s = new T.Shape()
    s.moveTo(-width / 2, 0)
    s.lineTo(width / 2, 0)
    s.lineTo(width / 2 - 2.7, 3.219)
    s.lineTo(-width / 2 + 2.7, 3.219)
    s.closePath()
    add(new T.ShapeGeometry(s).rotateX(-0.978).rotateY(face.a), slate, face.at(0, 6.998, 0.193), 1.099, 1.8)
    face.b(m.stone, 0, 8.776, -2.529, width - 5.325, 0.151, 0.212)
    for (let j = 0; j < n; j++) {
      const u = width * ((j + 0.5) / n - 0.5)
      sash(face, u, 5.018, 0.006, 1.441, 1.853, white)
      if (j !== Math.floor(n / 2) || face === other || face === rear) {
        sash(face, u, 1.917, 0.006, 1.434, 1.837, white)
        continue
      }
      for (const k of [-1, 1]) {
        face.b(trim, u + k * 0.508, 1.228, 0.064, 1.024, 2.532, 0.131)
        face.b(m.pane, u + k * 0.508, 1.331, 0.151, 0.906, 2.108, 0.073)
        face.b(m.brass, u + k * 0.129, 1.132, 0.209, 0.036, 0.41, 0.041)
        face.b(m.stone, u + k * 1.192, 1.316, 0.136, 0.302, 2.912, 0.391)
      }
      face.b(m.stone, u, 2.759, 0.224, 2.909, 0.237, 0.562)
      face.b(bottle, u, 3.061, 0.14, 2.571, 0.412, 0.163)
      art.decal(face, art.lewis, u, 3.061, 0.229, 2.47, 0.423)
    }
    if (face === rear || face === other) continue
    for (const u of face === f ? [-9.463, 0.461, 9.944] : [-4.681, 4.68]) {
      const p = face.face(u, 0, -0.299)
      p.b(m.white, 0, 7.561, -0.671, 1.918, 1.58, 1.438)
      sash(p, 0, 7.689, 0.071, 1.461, 1.054, bronze)
      p.b(beam, 0, 8.41, -0.677, 2.205, 0.196, 1.761)
      p.b(slate, 0, 8.551, -0.655, 2.141, 0.102, 1.714)
    }
  }
}

export function indianaShops() {
  const { buff, ivory, earth } = masonry()
  const art = artwork()
  coffeehouse(buff, art)
  gables(ivory, art)
  lewis(earth, art)
}
