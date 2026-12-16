import { atlasContext } from './atlas'
import {indianaShops} from './indianaShops'
import { dunnFront } from './dunnFront'
import { kirkwoodSouth } from './kirkwoodSouth'
import {parkingDetails} from './kirkwoodLot'
import * as T from 'three/webgpu'
import { m, material, box, add, rail, type Mat, type Point } from './builder'
import { level, randomSource } from './site'

const rnd = randomSource(52206)
const green = material(0x315852, '', 0.58, 0.22),
  copper = material(0x488678, '', 0.56, 0.23)
const cream = material(0xf2e7c6),
  crimson = material(0x83172c),
  oak = material(0x994e25, '', 0.65)
oak.map = m.bark.map
oak.normalMap = m.bark.normalMap
oak.normalScale.setScalar(0.12)
const ink = material(0x242224),
  light = material(0xffebb9)
light.emissive.set(0xd2ad77)
type Paint = (ctx: CanvasRenderingContext2D) => void

// One batched, mipmapped texture for all lettering and the varied window recesses.
const page = document.createElement('canvas')
const ctx = atlasContext(page, 2048, 2048),
  sheet = new T.CanvasTexture(page)
sheet.colorSpace = T.SRGBColorSpace
sheet.anisotropy = 8
const artwork = material(0xffffff, '', 0.54)
artwork.map = sheet
const cells = new Map<string, number>()
function print(key: string, background: string, paint: Paint) {
  if (cells.has(key)) return cells.get(key)!
  const i = cells.size + 16
  if (i >= 64) throw Error('Exhausted facade atlas')
  cells.set(key, i)
  ctx.save()
  ctx.translate((i % 4) * 512, Math.floor(i / 4) * 128)
  ctx.beginPath()
  ctx.rect(0, 0, 512, 128)
  ctx.clip()
  ctx.fillStyle = background
  ctx.fillRect(0, 0, 512, 128)
  paint(ctx)
  ctx.restore()
  sheet.needsUpdate = true
  return i
}
function words(
  c: CanvasRenderingContext2D,
  label: string,
  color: string,
  size: number,
  y = 66,
  font = 'bold Georgia',
  x = 256,
  max = 479,
) {
  c.fillStyle = color
  c.font = font.replace(' ', ' ' + size + 'px ')
  c.textAlign = x === 256 ? 'center' : 'left'
  c.textBaseline = 'middle'
  c.fillText(label, x, y, max)
}
function sign(label: string, bg = '#701426', text = '#fffaec', font = 'bold Georgia') {
  return print(label + bg, bg, (c) => {
    // Fill short placards as well as wide signs.
    if (label.length < 5) {
      c.translate(256, 0)
      c.scale(4 / label.length, 1)
      c.translate(-256, 0)
    }
    words(c, label, text, 77, 67, font)
  })
}

class Face {
  constructor(
    public x: number,
    public y: number,
    public z: number,
    public angle = 0,
  ) {}
  at(u: number, h: number, v: number): Point {
    return [
      this.x + u * Math.cos(this.angle) + v * Math.sin(this.angle),
      this.y + h,
      this.z + v * Math.cos(this.angle) - u * Math.sin(this.angle),
    ]
  }
  atFace(u: number, h: number, v: number, a = 0) {
    return new Face(...this.at(u, h, v), this.angle + a)
  }
  block(mat: Mat, u: number, h: number, v: number, w: number, b: number, d: number, tint = 1, bevel = 0) {
    box(mat, ...this.at(u, h, v), w, b, d, bevel, tint, this.angle)
  }
  bar(mat: Mat, a: Point, b: Point, r: number, n = 8) {
    rail(mat, this.at(...a), this.at(...b), r, r, n)
  }
  panel(i: number, u: number, h: number, v: number, w: number, b: number, tint = 1) {
    const g = new T.PlaneGeometry(w, b).rotateY(this.angle)
    const uv = g.attributes.uv
    for (let p = 0; p < 4; p++)
      uv.setXY(
        p,
        ((i % 4) * 512 + 3 + 506 * uv.getX(p)) / 2048,
        1 - (Math.floor(i / 4) * 128 + 125 - 122 * uv.getY(p)) / 2048,
      )
    add(g, artwork, this.at(u, h, v), tint, 1, false)
  }
  plaque(i: number, u: number, h: number, v: number, w: number, b: number, mat = ink) {
    this.block(mat, u, h, v - 0.042, w + 0.045, b + 0.06, 0.078)
    this.panel(i, u, h, v, w, b)
  }
}

// A deep, shadowed recess behind each glass cover. Blind positions differ from bay to bay.
function interior(id: number) {
  return print('blind' + id, '#35434d', (c) => {
    const grad = c.createLinearGradient(0, 0, 0, 128)
    grad.addColorStop(0, '#202732')
    grad.addColorStop(0.3, id === 0 ? '#90674a' : '#485a68')
    grad.addColorStop(1, '#1e2224')
    c.fillStyle = grad
    c.fillRect(0, 0, 512, 128)
    for (let j = 0; j < 4; j++) {
      c.fillStyle = '#252831'
      c.fillRect(12 + j * 150, 40, 16, 88)
      c.fillStyle = id === 0 ? '#fdf2ce' : '#84775d'
      c.fillRect(j * 182 + 12, 36 - j * 4, 95, 3)
    }
    const drop = [0, 12, 30, 91, 68, 115, 12, 0][id]
    if (drop > 0) {
      c.fillStyle = id === 4 ? '#ae9b79' : '#979188'
      c.fillRect(0, 0, 512, drop)
      for (let j = 2; j <= drop; j += 2) {
        c.fillStyle = '#2d2b2a55'
        c.fillRect(0, j, 512, 0.75)
      }
    }
    const shade = c.createLinearGradient(0, 0, 512, 0)
    shade.addColorStop(0, '#000000ba')
    shade.addColorStop(0.2, '#08071305')
    shade.addColorStop(0.87, '#17151310')
    shade.addColorStop(1, '#10182188')
    c.fillStyle = shade
    c.fillRect(0, 0, 512, 128)
  })
}
const glazing = material(0xb1d3e1, '', 0.16, 0.46)
glazing.transparent = true
glazing.opacity = 0.19
glazing.depthWrite = false
export function glazed(x: number, y: number, z: number, w: number, h: number, a: number, frame = m.iron) {
  const f = new Face(x, y, z, a)
  f.block(ink, 0, 0, 0.015, w, h, 0.049)
  f.panel(interior(Math.floor(rnd() * 8)), 0, 0, 0.045, w - 0.018, h - 0.018, 0.46 + rnd() * 0.34)
  f.block(glazing, 0, 0, 0.061, w - 0.026, h - 0.026, 0.012)
  for (const d of [-1, 1]) {
    f.block(frame, d * w * 0.5, 0, 0.07, 0.06, h, 0.07)
    f.block(frame, 0, d * h * 0.5, 0.07, w, 0.06, 0.07)
  }
}
function door(f: Face, width: number, h: number, trim: Mat, signage: number) {
  f.block(ink, 0, h / 2, 0.042, width + 0.17, h + 0.23, 0.12)
  f.panel(interior(7), 0, h / 2, 0.12, width, h, 0.46)
  f.block(glazing, 0, h / 2, 0.133, width, h, 0.019)
  for (const side of [-1, 1]) {
    for (const j of [0, 1]) f.block(trim, j ? side * width * 0.487 : side * 0.029, h / 2, 0.173, 0.069, h, 0.099)
    const u = side * 0.107
    f.bar(m.brass, [u, 0.91, 0.291], [u, 1.29, 0.291], 0.019)
    for (const y of [0.91, 1.29]) f.bar(m.brass, [u, y, 0.19], [u, y, 0.294], 0.018)
    f.block(trim, side * width * 0.25, 1.05, 0.15, width * 0.48, 0.056, 0.087)
  }
  for (const y of [0.1, h - 0.065]) f.block(trim, 0, y, 0.156, width, 0.145, 0.12)
  f.block(m.brass, 0, 0.047, 0.212, width, 0.055, 0.16)
  if (signage >= 0) f.panel(signage, 0, h + 0.414, 0.203, width, 0.619)
  else {
    f.block(trim, 0, h + 0.329, 0.178, width + 0.061, 0.674, 0.193)
    for (let i = 0; i < 5; i++) {
      const u = ((i - 2) * width) / 5
      f.block(trim, u, h + 0.32, 0.284, width * 0.158, 0.521, 0.05, 0.58)
      f.block(trim, u, h + 0.32, 0.316, width * 0.137, 0.451, 0.057, 0.82, 0.019)
    }
    for (const side of [-1, 1]) {
      const u = side * width * 0.25
      f.block(trim, u, 0.257, 0.213, width * 0.5, 0.377, 0.187)
      f.block(trim, u, 1.943, 0.213, width * 0.5, 0.493, 0.187)
      for (const d of [-1, 1]) f.block(trim, u + d * width * 0.207, h * 0.5, 0.216, width * 0.089, h, 0.189)
      f.block(trim, u, 1.432, 0.216, 0.055, 0.56, 0.187)
    }
  }
}

function canopy(f: Face, width: number, h: number, depth = 1.21, mat = copper, display?: number) {
  const drop = 0.81,
    length = Math.hypot(drop, depth),
    slope = Math.atan2(drop, depth)
  const roof = new T.BoxGeometry(width, 0.062, length).rotateX(slope).rotateY(f.angle)
  add(roof, mat, f.at(0, h + drop * 0.5, 0.19 + depth / 2))
  for (let j = 0; j <= 9; j++) {
    const u = width * (j / 9 - 0.5)
    f.bar(mat, [u, h + 0.04, depth + 0.19], [u, h + 0.85, 0.19], 0.019, 5)
  }
  f.block(mat, 0, h - 0.07, 0.19 + depth, width, 0.18, 0.078)
  for (const d of [-1, 1])
    f.bar(green, [d * width * 0.465, h - 0.085, 0.1], [d * width * 0.465, h - 0.085, depth + 0.162], 0.029)
  if (display !== undefined) f.panel(display, 0, h - 0.07, 0.24 + depth, width * 0.89, 0.184)
}

function apparel(id: number) {
  return print('apparel' + id, '#1d1920', (c) => {
    const bg = c.createLinearGradient(0, 0, 0, 128)
    bg.addColorStop(0, '#463e39')
    bg.addColorStop(0.33, '#302024')
    bg.addColorStop(1, '#221816')
    c.fillStyle = bg
    c.fillRect(0, 0, 512, 128)
    for (let j = 0; j < 8; j++) {
      c.fillStyle = '#e9c280'
      c.fillRect(17 + j * 67, 8 + (j % 2) * 7, 23, 2)
    }
    if (id === 0) {
      c.fillStyle = '#ab192b'
      c.fillRect(29, 15, 454, 100)
      words(c, 'OFFICIAL', '#ffede0', 53, 37)
      words(c, 'TEAM STORE', '#ffefe3', 49, 76)
      words(c, 'INDIANA HOOSIERS', '#fbddd8', 17, 104, 'bold Arial')
      return
    }
    for (let j = 0; j < 5; j++) {
      c.save()
      c.translate(50 + j * 103, 34 + (j % 2) * 12)
      c.fillStyle = ['#c41a33', '#e9dfce', '#ab1328', '#8f8379', '#650e1b'][(j + id) % 5]
      c.beginPath()
      for (const [x, y] of [
        [-17, 0],
        [-38, 5],
        [-51, 24],
        [-31, 30],
        [-28, 57],
        [28, 57],
        [31, 30],
        [51, 24],
        [38, 5],
        [17, 0],
        [0, 5],
      ])
        c.lineTo(x, y)
      c.closePath()
      c.fill()
      c.fillStyle = j === 1 ? '#7a1023' : '#fbefdf'
      c.font = 'bold 14px Georgia'
      c.textAlign = 'center'
      c.fillText('IU', 0, 23)
      c.restore()
    }
    c.fillStyle = '#945f46'
    c.fillRect(0, 113, 512, 4)
  })
}
const teamLabel = () =>
  print('team-label', '#801525', (c) => {
    words(c, 'Indiana', '#fff2e4', 109, 72, 'italic Georgia', 18, 226)
    words(c, 'HOOSIERS', '#fff2e4', 39, 49, 'bold Arial', 270, 224)
    words(c, 'TEAM STORE', '#fff2e4', 36, 91, 'bold Arial', 270, 224)
  })
function shopWindow(f: Face, id: number, label: number) {
  f.block(green, 0, 1.65, 0.056, 2.7, 2.8, 0.148)
  f.panel(apparel(id), 0, 1.28, 0.138, 2.55, 1.89)
  f.block(glazing, 0, 1.28, 0.167, 2.56, 1.89, 0.045)
  f.panel(label, 0, 2.66, 0.14, 2.55, 0.69)
  for (let i = -1; i < 2; i++) f.block(green, i * 1.29, 1.27, 0.173, 0.062, 1.94, 0.092)
  f.block(m.stone, 0, 0.26, 0.15, 2.85, 0.147, 0.415, 0.97, 0.016)
}

// Indiana Avenue and Kirkwood frontage. Each balcony and canopy occupies a separate bay.
export function carmichael() {
  const base = level(-39, 10.5)
  const tower = new Face(-39.98, base, 13.12, Math.PI * 0.75)
  const shop = teamLabel(),
    team = sign('INDIANA HOOSIERS TEAM STORE', '#315148', '#fffceb', 'bold Arial')
  const tea = sign('BAPU  TEAHOUSE', '#312932'),
    tokyo = sign('MR. TOKYO', '#22191d'),
    center = sign('Carmichael Center', '#224539')
  const r = 2.66
  for (const [h, height, rad, mat] of [
    [5.86, 13.21, r, m.stone],
    [12.64, 0.21, r + 0.12, green],
    [12.27, 0.38, r + 0.07, m.stone],
    [5.57, 0.08, r + 0.02, m.cast],
  ] as const) {
    add(new T.CylinderGeometry(rad, rad, height, 40), mat, tower.at(0, h, 0), 0.98, 3.1)
  }
  const diag = tower.atFace(0, 0, r)
  door(diag, 1.98, 2.28, green, shop)
  canopy(diag, 3.21, 3.56, 1.17, copper, team)
  for (const side of [-1, 1]) {
    diag.block(m.stone, 1.303 * side, 1.62, -0.16, 0.49, 3.97, 0.62)
    const a = side * 0.704,
      f = tower.atFace(r * Math.sin(a), 0, r * Math.cos(a), a)
    for (const h of [6.13, 10.03]) {
      glazed(...f.at(0, h, 0), 1.04, 2.03, f.angle, green)
      f.block(green, 0, h + 0.47, 0.101, 1.02, 0.067, 0.071)
      f.block(m.stone, 0, h - 1.09, 0.103, 1.29, 0.106, 0.238)
    }
  }
  for (const h of [6.13, 10.03]) {
    glazed(...diag.at(0, h, 0), 1.045, 2.035, diag.angle, green)
    diag.block(green, 0, h + 0.473, 0.104, 1.038, 0.064, 0.071)
    diag.block(m.stone, 0, h - 1.093, 0.104, 1.311, 0.105, 0.247)
  }
  const arms = [new Face(tower.x, base, tower.z - r, Math.PI), new Face(tower.x + r, base, tower.z, Math.PI / 2)]
  for (let j = 0; j < arms.length; j++) {
    const wall = arms[j],
      n = j ? 6 : 5,
      step = 3.73,
      dir = j ? -1 : 1,
      len = n * step
    wall.block(m.red, (dir * len) / 2, 3.94, -5.91, len, 9.34, 11.82)
    wall.block(m.stone, (dir * len) / 2, 0.662, -0.42, len, 5.366, 0.87)
    wall.block(j ? m.stone : m.red, (dir * len) / 2, 9.88, -7.07, len, 3.32, 10.74)
    for (const h of [8.47, 11.56])
      wall.block(h < 10 ? m.stone : green, (dir * len) / 2, h, h < 10 ? 0.04 : -1.69, len, 0.135, 0.33)
    for (let i = 0; i < n; i++) {
      const f = wall.atFace(dir * step * (i + 0.5), 0, 0)
      for (const k of [-1, 1]) {
        const u = k * 0.827
        glazed(...f.at(u, 6, 0.033), 1.211, 2.1, f.angle, green)
        f.block(green, u, 6.52, 0.14, 1.22, 0.062, 0.068)
        f.block(m.stone, u, 4.905, 0.126, 1.497, 0.12, 0.36)
        for (const d of [-1, 1]) f.block(m.stone, u + d * 0.441, 4.74, 0.114, 0.087, 0.24, 0.139)
      }
      f.block(m.red, step * 0.5, 6.01, 0.139, 0.411, 5.26, 0.344)
      f.block(m.stone, step * 0.5, 3.427, 0.164, 0.57, 0.223, 0.43)
      f.block(m.stone, step * 0.5, 8.17, 0.184, 0.55, 0.752, 0.404)
      f.block(m.stone, step * 0.5, 1.263, 0.018, 0.57, 4.13, 0.321)
      glazed(...f.at(0, 10.01, -1.671), 2.39, 1.67, f.angle, green)
      f.block(green, 0, 10.01, -1.57, 0.075, 1.67, 0.083)
      if (j) {
        for (let k = 0; k < 15; k++) f.block(green, (k * step) / 15 - step * 0.5, 9.04, 0.035, 0.026, 0.94, 0.036)
        f.block(green, 0, 9.5, 0.035, step, 0.063, 0.068)
      }
      const label = i < 2 ? shop : j ? (i < 4 ? tokyo : tea) : center
      const y = level(f.x, f.z) - base
      if (i === 2 || i === 4) {
        const offset = f.atFace(0, y, 0.064)
        offset.block(m.stone, 0, 2.998, 0.045, 2.64, 1.162, 0.147)
        door(offset, 1.97, 2.28, green, label)
      } else if (i < 2) shopWindow(f, i ? 0 : 1 + j, shop)
      else {
        glazed(...f.at(0, 1.606, 0.049), 2.722, 2.727, f.angle, green)
        f.block(green, 0, 1.608, 0.161, 0.066, 2.76, 0.062)
        f.plaque(label, 0, 2.642, 0.181, 2.584, 0.559)
      }
      canopy(f, 3.05, 3.49, 1.11, copper, i < 2 ? team : label)
    }
    // Projecting fabric pennants read from either end of the block.
    const pennant = wall.atFace(dir * step * 2, 0, 0.87, Math.PI * 0.5)
    for (const h of [4.13, 7.78]) pennant.bar(ink, [-0.62, h, 0], [0.81, h, 0], 0.044)
    for (const q of [-1, 1]) {
      const side = pennant.atFace(0, 0, 0, q > 0 ? 0 : Math.PI)
      side.plaque(
        print(j ? 'teaflag' : 'sushiflag', '#281d27', (c) => {
          c.save()
          c.translate(0, 128)
          c.rotate(-Math.PI / 2)
          c.scale(0.25, 4)
          words(c, j ? 'BAPU TEAHOUSE' : 'MR. TOKYO', '#fff2dd', 76, 65, 'bold Arial')
          c.restore()
        }),
        -0.15 * q,
        5.956,
        0.058,
        0.947,
        3.585,
      )
    }
  }
  box(m.red, -66.84, base + 4.188, 40.224, 23.68, 10.4, 9.68)
}

function campusSign(
  x: number,
  z: number,
  a: number,
  heading: string,
  line: string,
  school: string,
  address: string,
) {
  const f = new Face(x, level(x, z), z, a)
  for (const s of [-1, 1]) {
    f.block(ink, s * 1.03, 0.83, 0, 0.099, 1.97, 0.12)
    add(new T.ConeGeometry(0.079, 0.085, 4).rotateY(a + Math.PI * 0.25), ink, f.at(s * 1.03, 1.86, 0))
  }
  f.block(crimson, 0, 1.28, 0, 2.05, 0.914, 0.109)
  const shape = new T.Shape([new T.Vector2(-0.88, 0), new T.Vector2(0.88, 0), new T.Vector2(0, 0.292)])
  add(
    new T.ExtrudeGeometry(shape, { depth: 0.096, bevelEnabled: false }).rotateY(a),
    crimson,
    f.at(0, 1.736, -0.05),
  )
  f.panel(sign('IU', '#841529'), 0, 1.83, 0.061, 0.207, 0.169)
  f.panel(
    print(heading, '#841529', (c) => {
      words(c, heading, '#f8f2e4', 32, 25, 'bold Arial', 23, 460)
      words(c, line, '#f8f2e4', 21, 50, 'normal Arial', 23)
      words(c, school, '#f8f2e4', 21, 83, 'normal Arial', 23)
      c.fillStyle = '#f9e6cb'
      c.fillRect(0, 103, 512, 25)
      words(c, address, '#352121', 16, 116, 'normal Arial', 220, 268)
    }),
    0,
    1.28,
    0.061,
    1.96,
    0.914,
  )
}
function entrance(f: Face, inscription: number, bryan = false) {
  const rise = 1.35
  // Splayed stone cheek walls, threshold, handrails and stacked arch mouldings.
  for (let i = 0; i < 9; i++)
    f.block(m.stone, 0, i * 0.15 + 0.022, 1 + (8 - i) * 0.316, 4.58, 0.265, 0.335, 1, 0.009)
  f.block(m.stone, 0, 0.075, 0.225, 4.6, 2.56, 1.39)
  for (const d of [-1, 1]) {
    for (let i = 0; i < 10; i++)
      f.block(m.stone, d * 2.316, 0.024, 3.49 - i * 0.33, 0.381, 1.18 + i * 0.304, 0.35, 0.86 + (i % 2) * 0.07)
    f.bar(m.iron, [d * 1.9, 1.009, 3.54], [d * 1.9, 2.263, 0.89], 0.034)
    for (const v of [0.96, 2.22, 3.43])
      f.bar(m.iron, [d * 1.9, 0.18, v], [d * 1.9, 2.25 - (v - 0.96) * 0.489, v], 0.027)
    const s = f.atFace(d * 2.66, 3.71, 0.469)
    s.block(ink, 0, 0, -0.155, 0.151, 0.855, 0.364)
    s.block(light, 0, 0, 0.061, 0.301, 0.624, 0.29)
    for (const t of [-1, 1]) {
      s.block(ink, 0, t * 0.344, 0.061, 0.431, 0.09, 0.412)
      s.block(ink, t * 0.123, 0, 0.201, 0.033, 0.679, 0.042)
    }
    for (let i = 0; i < 4; i++) {
      f.bar(
        m.stone,
        [d * (1.578 + i * 0.129), rise, 0.231],
        [d * (1.578 + i * 0.129), rise + 2.835, 0.231],
        0.091,
        12,
      )
      f.block(m.stone, d * (1.578 + i * 0.129), rise + 2.799, 0.234, 0.209, 0.123, 0.423)
    }
  }
  const arch = f.atFace(0, rise + 2.81, 0.109)
  const half = new T.Shape()
  half.moveTo(-1.62, 0)
  half.bezierCurveTo(-1.43, 0.79, -0.522, 1.319, 0, 1.439)
  half.bezierCurveTo(0.522, 1.319, 1.43, 0.79, 1.62, 0)
  half.closePath()
  add(new T.ExtrudeGeometry(half, { depth: 0.067, bevelEnabled: false }).rotateY(f.angle), ink, arch.at(0, 0, 0))
  door(f.atFace(0, rise, 0.08), 2.85, 2.187, bryan ? green : oak, -1)
  for (let i = -2; i < 3; i++)
    arch.block(bryan ? green : oak, i * 0.48, 0.47, 0.116, 0.094, 1.646 - Math.abs(i) * 0.191, 0.141)
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const t = 1.58 + 0.137 * i
      const curve = new T.CubicBezierCurve3(
        new T.Vector3(...arch.at(t * s, 0, 0.104)),
        new T.Vector3(...arch.at(t * s * 0.892, t * 0.551, 0.116)),
        new T.Vector3(...arch.at(t * s * 0.316, t * 0.856, 0.11)),
        new T.Vector3(...arch.at(0, t * 0.927, 0.106)),
      )
      add(new T.TubeGeometry(curve, 15, 0.094, 8, false), m.stone, [0, 0, 0], 0.83 + (i % 2) * 0.12)
    }
  f.block(m.stone, 0, 6.793, 0.135, 8.7, 1.301, 0.491)
  f.plaque(inscription, 0, 6.782, 0.481, 8.121, 1.043, m.cast)
}
function limestoneWing(face: Face, width: number, height: number, n: number, bryan = false, skip = 0) {
  for (const h of [1.343, height - 0.311, height + 0.045])
    face.block(m.stone, 0, h, 0, width + 0.211, 0.225, 0.396)
  for (let i = 0; i < n; i++) {
    const u = ((i - (n - 1) * 0.5) * width) / n,
      w = (width / n) * 0.68
    if (Math.abs(u) < skip) continue
    if (bryan) {
      face.block(m.cast, u, 6.442, 0.012, w + 0.5, 10.211, 0.195, 0.72)
      for (const s of [-1, 1]) face.block(m.stone, u + s * (w * 0.5 + 0.176), 6.75, 0.18, 0.219, 11.592, 0.362)
    }
    for (let j = 0; j < 3; j++) {
      // Keep a solid limestone frieze either side of the library's inscription.
      if (!bryan && skip && j === 1 && Math.abs(u) < 6.7) continue
      const h = 3.273 + j * 3.603
      glazed(...face.at(u, h, 0.123), w, 2.516, face.angle)
      for (const s of [-1, 1]) {
        face.block(m.stone, u + w * 0.5 * s, h, 0.207, 0.153, 2.692, 0.215)
        face.block(m.stone, u, h + 1.286 * s, 0.225, w + 0.258, 0.157, 0.302)
      }
      face.block(bryan ? ink : m.stone, u, h, 0.241, 0.088, 2.595, 0.108)
      face.block(bryan ? ink : m.stone, u, h + 0.491, 0.241, w, 0.066, 0.11)
    }
  }
}
function owl(f: Face) {
  // Art Deco relief in the north parapet. Stylized reconstruction of the owl motif.
  f.block(m.stone, 0, 0, 0, 2.1, 2.5, 0.45)
  f.block(m.cast, 0, 0, 0.212, 1.81, 2.08, 0.166, 0.67)
  const relief = (contour: number[][], v: number, tint: number) => {
    const shape = new T.Shape(contour.map((p) => new T.Vector2(p[0], p[1])))
    const tile = new T.ExtrudeGeometry(shape, {
      depth: 0.105,
      bevelSegments: 1,
      bevelSize: 0.015,
      bevelThickness: 0.015,
    })
    add(tile.rotateY(f.angle), m.stone, f.at(0, 0, v), tint)
  }
  relief(
    [
      [-0.659, 0.9],
      [0, 0.71],
      [0.659, 0.9],
      [0.547, 0.33],
      [0.691, 0.084],
      [0.56, -0.68],
      [0, -0.951],
      [-0.56, -0.68],
      [-0.691, 0.084],
      [-0.547, 0.33],
    ],
    0.285,
    0.91,
  )
  for (const s of [-1, 1]) {
    for (const [r, v, t] of [
      [0.249, 0.401, 0.57],
      [0.189, 0.429, 1],
      [0.094, 0.46, 0.41],
    ])
      rail(m.stone, f.at(s * 0.257, 0.42, v), f.at(s * 0.257, 0.42, v + 0.042), r, r, 20, t)
    for (let j = 0; j < 3; j++)
      f.bar(m.stone, [s * (0.14 + j * 0.154), -0.068, 0.441], [s * (0.032 + j * 0.13), -0.688, 0.441], 0.052, 6)
    f.bar(m.stone, [0, 0.583, 0.455], [s * 0.681, 0.913, 0.455], 0.069)
  }
  relief(
    [
      [-0.127, 0.39],
      [0.127, 0.39],
      [0, -0.017],
    ],
    0.431,
    0.78,
  )
}
export function campusFronts() {
  const fy = level(22, -33.46)
  const main = new Face(29.27, fy, -33.46)
  main.block(m.rough, 0, 3.192, -23.614, 37.19, 20.11, 47.228, 0.918)
  // The library's west wing descends to the former creek bed.
  const westWing = new Face(0.68, level(0.68, -29), -61.87, 0)
  westWing.block(m.rough, 0, 3.128, 0, 20, 21.43, 37.81, 0.83)
  westWing.block(m.roof, 0, 13.921, 0, 20.117, 0.315, 38.03)
  limestoneWing(westWing.atFace(-10, 0, 0, -Math.PI * 0.5), 37.81, 13.91, 10)
  limestoneWing(westWing.atFace(0, 0, -18.934, Math.PI), 20, 13.91, 5)
  limestoneWing(main.atFace(0, 0, -47.258, Math.PI), 37.19, 13.25, 10)
  for (let i = -1; i < 2; i++) {
    const u = i * 1.796
    glazed(...main.at(u, 10.533, 0.092), 1.587, 2.56, main.angle)
    for (const d of [-1, 1]) main.block(m.stone, u + 0.804 * d, 10.547, 0.177, 0.135, 2.78, 0.35)
    main.block(m.stone, u, 9.189, 0.177, 1.915, 0.185, 0.41)
  }
  for (const d of [-1, 1]) {
    const side = main.atFace(d * 4.943, 0, 0)
    for (let i = 0; i < 4; i++) {
      side.block(m.cast, (i - 1.5) * 0.452, 6.818, 0.269, 0.362, 1.02, 0.105, 0.44)
      side.block(m.stone, (i - 2) * 0.452, 6.818, 0.323, 0.095, 1.133, 0.162)
    }
  }
  for (let j = 0; j < 20; j++) main.block(m.stone, (j - 9.5) * 1.847, 8.554, 0.267, 0.354, 0.325, 0.66)
  limestoneWing(main, 37.19, 13.25, 10, false, 3.8)
  limestoneWing(main.atFace(18.61, 0, -23.614, Math.PI * 0.5), 47.228, 13.25, 13)
  main.block(m.roof, 0, 13.51, -23.614, 37.5, 0.39, 47.45)
  for (const s of [-1, 1])
    add(
      new T.BoxGeometry(37.88, 0.287, 24.63).rotateX(s * 0.246),
      m.roof,
      main.at(0, 16.55, -23.614 + s * 11.8),
      0.85,
      4.76,
    )
  const library = print('milton', '#c9bfb1', (c) => {
    c.shadowColor = '#181008'
    c.shadowBlur = 3
    c.shadowOffsetY = 2
    words(c, 'A GOOD BOOK IS THE PRECIOUS', '#e3d7bd', 39, 39)
    words(c, 'LIFE-BLOOD OF A MASTER-SPIRIT', '#e3d7bd', 37, 92)
  })
  entrance(main, library)
  campusSign(13.45, -11.32, -0.47, 'Franklin Hall', 'Presidents Hall', 'Media School', '601 East Kirkwood Avenue')
  const ny = level(4.4, 16.39),
    north = new Face(4.4, ny, 16.39, Math.PI)
  north.block(m.stone, 0, 5.146, -12.21, 20.73, 15.957, 24.42)
  limestoneWing(north, 20.73, 13.25, 7, true)
  owl(north.atFace(0, 12.691, 0.243))
  for (const d of [-1, 1]) {
    north.block(m.stone, 11.24 * d, 5.694, -15.064, 4.11, 17.291, 15.716)
    limestoneWing(north.atFace(d * 11.24, 0, -7.175), 4.11, 14.28, 2, true)
  }
  const west = new Face(-8.91, ny, 31.456, -Math.PI * 0.5)
  limestoneWing(west, 15.716, 14.29, 6, true, 4.405)
  entrance(west, sign('A D M I N I S T R A T I O N', '#b9ae9a', '#584f46'), true)
  for (const u of [-2.89, -1.452, 0, 1.452, 2.89]) {
    glazed(...west.at(u, 10.437, 0.098), 0.96, 5.79, west.angle)
    for (const d of [-1, 1]) west.block(m.stone, u + d * 0.562, 10.624, 0.183, 0.201, 6.18, 0.466)
  }
  north.block(m.stone, -2.84, 5.221, -43.068, 20.53, 15.426, 40.22)
  limestoneWing(new Face(-3.04, ny, 59.46, -Math.PI * 0.5), 40.22, 13.25, 11, true)
  limestoneWing(new Face(17.51, ny, 59.46, Math.PI * 0.5), 40.22, 13.25, 11, true)
  campusSign(-10.956, 20.129, -2.23, 'Bryan Hall', '', 'Administration', '107 South Indiana Avenue')
}

function table(f: Face, parasol = false) {
  f.block(ink, 0, 0.728, 0, 1.127, 0.074, 0.8, 0.9, 0.016)
  for (const side of [-1, 1]) {
    f.bar(ink, [side * 0.463, 0.74, 0], [side * 0.463, -0.35, 0], 0.029)
    f.block(crimson, 0, 0.431, side * 0.611, 1.127, 0.069, 0.294)
    for (const u of [-0.411, 0.411]) f.bar(ink, [u, -0.35, 0.611 * side], [u, 0.43, side * 0.611], 0.027)
  }
  if (parasol) {
    f.bar(ink, [0, 0.7, 0], [0, 2.89, 0], 0.021)
    for (let j = 0; j < 8; j++) {
      const t = (j * Math.PI) / 4
      const g = new T.ConeGeometry(1.284, 0.432, 4, 1, true, t, Math.PI / 4)
      g.rotateY(f.angle)
      add(g, j % 2 ? crimson : cream, f.at(0, 2.6, 0))
    }
  }
}
function nicks() {
  const f = new Face(-184.51, level(-184.51, -12.86), -12.86)
  f.block(m.white, 0, 2.695, -18.34, 8.98, 8.806, 36.68)
  f.block(m.white, 0, 4.231, 0.141, 8.989, 1.589, 0.282)
  for (const h of [3.393, 5.026, 6.18]) f.block(ink, 0, h, 0.244, 9, 0.131, 0.182)
  const heading = 'bold Georgia'
  for (const [str, u, w] of [
    ['Nick’s', -2.91, 2.316],
    ['English Hut', 1.35, 5.441],
  ] as const) {
    f.block(crimson, u, 4.301, 0.328, w + 0.128, 1.092, 0.182, 1, 0.033)
    f.panel(
      print(str, '#f7e9da', (c) => {
        c.shadowColor = '#c09047'
        c.shadowOffsetY = 3
        c.shadowOffsetX = 2
        words(c, str, '#851c24', 99, 68, heading)
      }),
      u,
      4.301,
      0.423,
      w,
      0.968,
    )
  }
  for (let i = 0; i < 6; i++) {
    const u = (i - 2.5) * 1.471
    f.block(ink, u - 0.713, 5.584, 0.188, 0.133, 1.179, 0.282)
    f.bar(ink, [u - 0.659, 5.111, 0.22], [u + 0.66, 6.126, 0.22], 0.082, 5)
    if (i % 2) f.bar(ink, [u - 0.659, 6.126, 0.22], [u + 0.66, 5.111, 0.22], 0.081, 5)
    f.bar(m.iron, [u, 5.266, 0.186], [u, 5.26, 0.924], 0.034)
    f.bar(m.iron, [u, 5.26, 0.924], [u, 4.904, 0.924], 0.036)
    add(new T.CylinderGeometry(0.057, 0.205, 0.167, 12), m.iron, f.at(u, 4.899, 0.924))
    add(new T.SphereGeometry(0.061, 8, 6), light, f.at(u, 4.793, 0.924))
  }
  for (const d of [-1, 1]) {
    glazed(...f.at(d * 2.689, 1.49, 0.017), 2.65, 2.063, f.angle)
    f.block(ink, d * 2.689, 1.53, 0.14, 0.11, 2.111, 0.151)
    f.block(ink, d * 2.689, 1.937, 0.14, 2.7, 0.105, 0.151)
    const wing = f.atFace(2.769 * d, 0, 0.16)
    canopy(wing, 3.345, 2.58, 0.89, ink)
    for (let j = 0; j < 8; j++)
      wing.block(ink, 0, 2.617 + j * 0.103, 1.075 - j * 0.113, 3.358, 0.039, 0.063, 0.71 + 0.26 * rnd())
    table(f.atFace(2.664 * d, 0, 1.69), true)
  }
  door(f, 1.834, 2.227, oak, sign('423', '#39231d'))
  const gable = new T.Shape([new T.Vector2(-1.266, 0), new T.Vector2(1.266, 0), new T.Vector2(0, 1.021)])
  add(new T.ExtrudeGeometry(gable, { depth: 1.203, bevelEnabled: false }), cream, f.at(0, 2.644, 0.12))
  for (const d of [-1, 1]) f.bar(ink, [d * 1.309, 2.629, 1.334], [0, 3.743, 1.334], 0.098, 5)
  f.block(ink, 0, 2.678, 1.351, 2.656, 0.173, 0.17)
  f.panel(sign('IU', '#f7e8d9', '#9b1426'), 0, 3.043, 1.36, 0.583, 0.514)
}
function shop(
  x: number,
  z: number,
  w: number,
  H: number,
  name: string,
  mat: Mat,
  color: string,
  retail = false,
) {
  const f = new Face(x, level(x, z), z, z > 0 ? Math.PI : 0)
  const label = sign(name, color)
  const merch = retail ? sign('HOOSIERS', color) : label
  const depth = x < -150 ? 34 : x < -110 ? 27 : 19
  f.block(mat, 0, H * 0.5 - 1.287, -depth / 2, w, H + 2.543, depth)
  const n = Math.max(3, Math.floor(w / 3.067))
  for (const h of [0.176, 3.19, 4.378, H - 0.299, H]) {
    f.block(h === 0.176 ? m.cast : m.stone, 0, h, 0.016, w + 0.019, h === 0.176 ? 0.422 : 0.16, 0.465)
  }
  for (let i = 0; i < n; i++) {
    const u = w * ((i + 0.5) / n - 0.5)
    const bay = f.atFace(u, 0, 0)
    const [a, , b] = bay.at(0, 0, 0),
      delta = level(a, b) - f.y
    if (i === Math.floor(n / 2)) door(bay.atFace(0, delta, 0.271), 1.906, 2.132, ink, label)
    else if (retail) shopWindow(bay, (i % 2) + 1, merch)
    else {
      glazed(...bay.at(0, 1.721, 0.016), w / n - 0.461, 2.644, f.angle)
      bay.block(ink, 0, 1.7, 0.179, 0.062, 2.7, 0.101)
      bay.block(ink, 0, 2.497, 0.179, w / n - 0.403, 0.073, 0.118)
    }
    if (H > 6.1)
      for (let h = 5.933; h < H - 0.776; h += 3.224) {
        glazed(...bay.at(0, h, 0.022), 1.827, 2.274, f.angle)
        bay.block(ink, 0, h + 0.442, 0.113, 1.827, 0.049, 0.092)
        for (const j of [-1, 1]) bay.block(m.stone, 0, h + 1.162 * j, 0.135, 2.104, 0.168, 0.376)
      }
    bay.block(mat, (-w / n) * 0.5 + 0.065, H / 2 - 0.49, 0.075, 0.26, H + 0.835, 0.244)
    if (i !== Math.floor(n / 2)) canopy(bay, w / n - 0.283, 2.986, 0.95, retail ? crimson : ink)
  }
  {
    const fascia = f.atFace(0, 0, 1.227)
    fascia.plaque(label, 0, 3.764, 0.171, Math.min(w * 0.798, 6.85), 0.818)
    for (const d of [-1, 1]) f.bar(ink, [d * 2.565, 4.128, 0.127], [d * 2.565, 4.128, 1.395], 0.038)
  }
  return f
}

function lotEdge() {
  for (let i = 0; i < 37; i++) {
    const x = -73.52 + i,
      y = level(x, -10.7)
    if (x > -58 && x < -54) continue
    box(m.stone, x, y - 0.013, -10.216, 0.997, 0.222, 0.162, 0.01)
    box(m.earth,x,y+.021,-10.864,1.01,.091,1.24,0,.73)
  }
  const marker = new Face(-53.3, level(-53.3, -10.144), -10.144)
  marker.bar(m.iron, [0, 0, 0], [0, 2.331, 0], 0.032)
  marker.plaque(sign('P', '#2e536c', '#f6f8e8', 'bold Arial'), 0, 2.088, 0.112, 0.393, 0.473)
}

export function kirkwood() {
  lotEdge()
  parkingDetails()
  kirkwoodSouth()
  dunnFront()
  indianaShops()
  const side = shop(-101.5, -12.16, 10.98, 6.02, '507', m.red, '#293336')
  // An original typographic interpretation of the football-themed wall adjoining People's Park.
  const wall = side.atFace(-5.52, 0, -9.51, -Math.PI / 2)
  wall.panel(
    print('park', '#7e1325', (c) => {
      for (let j = -4; j < 60; j++) {
        c.fillStyle = j % 2 ? '#9e1e2a' : '#681120'
        c.beginPath()
        c.moveTo(j * 11 - 79, 128)
        c.lineTo(j * 11 + 3, 0)
        c.lineTo(j * 11 + 9, 0)
        c.closePath()
        c.fill()
      }
      words(c, 'I N D I A N A', '#f4dfb7', 24, 19)
      words(c, 'HOOSIERS', '#fff2e0', 96, 73)
      words(c, 'B L O O M I N G T O N', '#f4dfb7', 12, 117)
    }),
    0,
    3.05,
    0,
    18.371,
    5.26,
  )
  shop(-164.625, -11.983, 8.75, 8.055, 'GOODFELLAS', m.red, '#221d19')
  shop(-174.502, -12.466, 11.004, 7.808, 'FIVE GUYS', m.red, '#9e1423')
  nicks()
  shop(-195.5, -12.889, 13, 8.06, 'THE INDIANA SHOP', m.red, '#801023', true)
  shop(-192.75, 11.132, 18.5, 10.937, '430', m.red, '#7e121e')
}

// The upper quarter of the same atlas carries square, close-reading artwork.
// A small physical rim hides the two-pixel bleed around each print.
function medallion(column: number, paint: Paint) {
  ctx.save()
  ctx.translate(column * 512, 0)
  ctx.beginPath()
  ctx.rect(0, 0, 512, 512)
  ctx.clip()
  paint(ctx)
  ctx.restore()
  sheet.needsUpdate = true
  return (face: Face, g: T.BufferGeometry, h: number, v: number) => {
    const uv = g.attributes.uv
    for (let j = 0; j < uv.count; j++) {
      uv.setXY(j, (512 * column + 2 + 508 * uv.getX(j)) / 2048, 1 - (510 - 508 * uv.getY(j)) / 2048)
    }
    add(g.rotateY(face.angle), artwork, face.at(0, h, v), 1, 1, false)
  }
}

export function gatePlaque(s: number, z: number) {
  const donor = s < 0
  const f = new Face(0, 1.325, z - s * 0.782, donor ? 0 : Math.PI)
  const w = 0.506,
    h = 0.631
  f.block(ink, 0, 0, 0.023, w + 0.031, h + 0.029, 0.044, 1, 0.009)
  const bronze = medallion(donor ? 0 : 1, (c) => {
    const grain = randomSource(1987)
    const patina = c.createLinearGradient(0, 0, 217, 512)
    patina.addColorStop(0, '#372c21')
    patina.addColorStop(0.56, '#261d15')
    patina.addColorStop(1, '#151b18')
    c.fillStyle = patina
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 8000; i++) {
      c.fillStyle = grain() > 0.5 ? '#ae966218' : '#0115111c'
      c.fillRect(grain() * 512, grain() * 512, 2, 1)
    }
    c.strokeStyle = '#b79d69'
    c.lineWidth = 2
    c.strokeRect(13, 13, 486, 486)
    c.shadowColor = '#110e0a'
    c.shadowBlur = 2
    c.shadowOffsetY = 2
    const line = (str: string, size: number, y: number) =>
      words(c, str, '#e4c48a', size, y, 'bold Georgia', 256, 438)
    line('SAMPLE GATES', 36, 61)
    c.fillStyle = '#b99a61'
    c.fillRect(140, 93, 232, 2)
    if (donor) {
      line('Edson Sample gave these gates', 20, 142)
      line('to honor his parents', 20, 174)
      line('LOUISE WAITE SAMPLE', 25, 231)
      line('and', 18, 264)
      line('KIMSEY OWNBEY SAMPLE SR.', 24, 299)
      line('Dedicated June 13, 1987', 22, 380)
      line('I N D I A N A   U N I V E R S I T Y', 17, 446)
    } else {
      line('THE OLD CRESCENT', 23, 131)
      line('In 1885, students and faculty', 20, 186)
      line('began classes here beside', 20, 217)
      line('Dunn’s Woods. The woodland', 20, 248)
      line('and its ring of historic halls', 20, 279)
      line('form the Old Crescent.', 20, 310)
      line('LUX ET VERITAS', 27, 391)
      line('Light and Truth', 20, 430)
    }
  })
  bronze(f, new T.PlaneGeometry(w, h), 0, 0.048)
  for (const d of [-1, 1]) {
    f.block(m.brass, 0, d * h * 0.5, 0.045, w + 0.012, 0.012, 0.013)
    f.block(m.brass, d * w * 0.5, 0, 0.045, 0.012, h + 0.012, 0.013)
    for (const t of [-1, 1]) {
      const u = 0.221 * d,
        y = 0.276 * t
      f.bar(m.brass, [u, y, 0.044], [u, y, 0.055], 0.009, 10)
      f.block(ink, u, y, 0.055, 0.011, 0.0012, 0.001)
    }
  }
}

export function intersectionSigns() {
  const post = material(0x888b88, '', 0.48, 0.38)
  const border = medallion(2, (c) => {
    const outline = (radius: number) => {
      c.beginPath()
      for (let i = 0; i < 8; i++) {
        const t = (i + 0.5) * Math.PI * 0.25
        c.lineTo(256 + Math.cos(t) * radius, 256 + Math.sin(t) * radius)
      }
      c.closePath()
      c.stroke()
    }
    c.fillStyle = '#ad1623'
    c.fillRect(0, 0, 512, 512)
    c.strokeStyle = '#fff9e9'
    c.lineWidth = 13
    outline(259)
    words(c, 'STOP', '#fff9e9', 142, 266, 'bold Arial', 256, 431)
  })
  const small = sign('3-WAY', '#a6131b', '#fffdf3', 'bold Arial')
  const boards = [
    [sign('E Kirkwood Ave', '#145239', '#fffdf4', 'bold Arial'), 1.396, 0],
    [sign('Indiana Ave', '#145239', '#fffdf4', 'bold Arial'), 1.212, Math.PI * 0.5],
  ]
  for (const [x, z, a, names] of [
    [-34.4, 7.232, -Math.PI * 0.5, 1],
    [-33.74, -7.94, Math.PI, 0],
    [-22.35, 7.94, 0, 0],
  ]) {
    const floor = level(x, z),
      f = new Face(x, floor, z, a)
    f.bar(post, [0, -0.14, 0], [0, names ? 3.571 : 2.809, 0], 0.034, 12)
    f.bar(post, [0, -0.038, 0], [0, 0.18, 0], 0.054, 10)
    // 30-inch octagon, with the two bolts through the post visible from the road.
    const radius = 0.381 / Math.cos(Math.PI / 8)
    // Rotate the backing plate's outline to put its flat edges on the same axes as the print.
    const shape = new T.Shape()
    for (let j = 0; j < 8; j++) {
      const t = ((j + 0.5) * Math.PI) / 4
      const u = radius * Math.cos(t),
        v = radius * Math.sin(t)
      if (j === 0) shape.moveTo(u, v)
      else shape.lineTo(u, v)
    }
    shape.closePath()
    const metal = new T.ExtrudeGeometry(shape, { depth: 0.021, bevelEnabled: false })
    add(metal.rotateY(a), post, f.at(0, 2.521, 0.038))
    const g = new T.ShapeGeometry(shape)
    for (let i = 0; i < g.attributes.uv.count; i++) {
      const p = g.attributes.position
      g.attributes.uv.setXY(i, p.getX(i) / 0.762 + 0.5, p.getY(i) / 0.762 + 0.5)
    }
    border(f, g, 2.521, 0.061)
    for (const d of [-1, 1]) f.bar(post, [0, 2.521 + d * 0.296, 0.057], [0, 2.521 + d * 0.296, 0.071], 0.009)
    f.plaque(small, 0, 2.023, 0.059, 0.412, 0.119, post)
    if (!names) continue
    for (const [i, [texture, width, rot]] of boards.entries()) {
      const blade = new Face(x, floor + 3.084 + i * 0.262, z, rot)
      blade.block(post, 0, 0, 0, width + 0.028, 0.239, 0.031)
      for (const direction of [0, Math.PI])
        blade.atFace(0, 0, 0, direction).panel(texture, 0, 0, 0.017, width, 0.217)
    }
  }
}
