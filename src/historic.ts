import * as T from 'three/webgpu'
import { add, box, rail, m, material, type Point, type Mat } from './builder'
import { spray, vegetation } from './canopy'
import { level, randomSource } from './site'

const pi = Math.PI,
  turn = pi / 2
const shell = material(0xe2e4e4, 'limestone', 0.79, 0.01, 0.24)
const enamel = material(0xdfebf1, 'concrete', 0.41, 0.22, 0.1)
const patina = material(0x4b4949, 'concrete', 0.41, 0.49, 0.18)
const verdigris = material(0x22634e, 'concrete', 0.57, 0.35, 0.2)
const wood = material(0x79533c, 'bark', 0.68, 0, 0.12)

// Work on each elevation in a horizontal frame. Local +Z points out of a wall.
class Face {
  constructor(
    readonly x: number,
    readonly z: number,
    readonly y = level(x, z),
    readonly a = 0,
  ) {}
  p(u: number, y: number, v: number): Point {
    return [
      this.x + Math.cos(this.a) * u + Math.sin(this.a) * v,
      this.y + y,
      this.z + Math.cos(this.a) * v - Math.sin(this.a) * u,
    ]
  }
  next(u: number, v: number, a = 0, y = 0) {
    const [x, h, z] = this.p(u, y, v)
    return new Face(x, z, h, this.a + a)
  }
  b(mat: Mat, u: number, y: number, v: number, w: number, h: number, d: number, tint = 1, bevel = 0) {
    box(mat, ...this.p(u, y, v), w, h, d, bevel, tint, this.a)
  }
  r(mat: Mat, p: Point, q: Point, r: number, end = r, n = 10, tint = 1) {
    rail(mat, this.p(...p), this.p(...q), r, end, n, tint)
  }
  g(mat: Mat, u: number, y: number, v: number, g: T.BufferGeometry, tint = 1, uv = false) {
    add(g.rotateY(this.a), mat, this.p(u, y, v), tint, 1.7, !uv)
  }
  cut(mat: Mat, u: number, y: number, v: number, path: T.Shape, d: number, tint = 1) {
    this.g(
      mat,
      u,
      y,
      v,
      new T.ExtrudeGeometry(path, { depth: d, bevelEnabled: false, curveSegments: 8 }).translate(
        0,
        0,
        -d / 2,
      ),
      tint,
    )
  }
  spin(mat: Mat, u: number, v: number, p: number[][], n = 24, tint = 1) {
    this.g(
      mat,
      u,
      0,
      v,
      new T.LatheGeometry(
        p.map(([x, y]) => new T.Vector2(x, y)),
        n,
      ),
      tint,
    )
  }
  ball(mat: Mat, u: number, y: number, v: number, r: number, tint = 1) {
    this.g(mat, u, y, v, new T.SphereGeometry(r, 12, 8), tint)
  }
}
function painted(width: number, height: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const c = canvas.getContext('2d')!
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  draw(c)
  const t = new T.CanvasTexture(canvas)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 8
  const mat = material(0xffffff)
  mat.map = t
  mat.alphaTest = 0.4
  return mat
}
function sign(
  f: Face,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  title: string,
  caption: string,
) {
  const mat = painted(768, 256, (c) => {
    c.fillStyle = '#39362d'
    c.fillRect(0, 0, 768, 256)
    c.strokeStyle = c.fillStyle = '#e2c790'
    c.lineWidth = 5
    c.strokeRect(9, 9, 750, 238)
    c.font = 'bold 66px Georgia, serif'
    c.fillText(title, 384, 90, 692)
    c.font = '39px Georgia, serif'
    c.fillText(caption, 384, 174, 670)
  })
  f.b(m.brass, x, y, z, w + 0.037, h + 0.037, 0.05, 0.8, 0.01)
  f.g(mat, x, y, z + 0.026, new T.PlaneGeometry(w, h), 1, true)
}
function lamp(x: number, z: number, globe = false) {
  const f = new Face(x, z)
  f.spin(
    verdigris,
    0,
    0,
    [
      [0.2, -0.25],
      [0.2, 0.1],
      [0.16, 0.16],
      [0.145, 0.65],
      [0.12, 0.72],
      [0.12, 0.8],
      [0.087, 0.86],
      [0.06, 3.76],
      [0.092, 3.8],
      [0.104, 3.91],
      [0, 3.91],
    ],
    10,
  )
  if (globe) f.ball(enamel, 0, 4.12, 0, 0.25)
  else {
    f.r(m.lamp, [0, 3.89, 0], [0, 4.32, 0], 0.145, 0.217, 6, 1.32)
    f.r(verdigris, [0, 4.32, 0], [0, 4.47, 0], 0.254, 0.03, 6)
    for (let k = 0; k < 6; k++)
      f.next(0, 0, (k * pi) / 3).r(verdigris, [0, 3.86, 0.147], [0, 4.33, 0.22], 0.016, 0.017, 5)
    f.ball(verdigris, 0, 4.48, 0, 0.044)
  }
}
function bench(x: number, z: number, a = 0) {
  const f = new Face(x, z, level(x, z), a)
  for (const s of [-0.73, 0.73]) {
    for (const v of [-0.22, 0.22]) f.r(verdigris, [s, -0.15, v], [s, 0.427, v * 0.82], 0.035)
    f.r(verdigris, [s, 0.41, -0.18], [s, 0.93, -0.36], 0.034)
    f.r(verdigris, [s, 0.41, 0.22], [s, 0.41, -0.22], 0.035)
    f.r(verdigris, [s, 0.41, 0.16], [s, 0.67, 0.16], 0.026)
    f.r(verdigris, [s, 0.67, 0.16], [s, 0.67, -0.27], 0.026)
  }
  for (let i = 0; i < 6; i++) {
    f.b(wood, 0, 0.468, -0.19 + 0.078 * i, 1.89, 0.044, 0.068, 0.95 + i * 0.04)
    f.b(wood, 0, 0.54 + 0.077 * i, -0.185 - 0.027 * i, 1.89, 0.069, 0.039, 1.14 - i * 0.05)
  }
}
function bush(f: Face, x: number, z: number, r: number, seed: number) {
  const rng = randomSource(seed)
  const [a, , b] = f.p(x, 0, z)
  const g = new Face(a, b)
  for (let i = 0; i < 11; i++) {
    const s = r * (0.36 + rng() * 0.33)
    shoot(g, Math.sin(i * 2.4) * r * 0.57, -0.043, Math.cos(i * 2.4) * r * 0.57, s * 1.64, rng())
  }
}
function pointed(
  f: Face,
  x: number,
  z: number,
  span: number,
  spring: number,
  rise: number,
  top: number,
  d: number,
) {
  const q = new T.Shape(),
    s = span / 2
  q.moveTo(-s, 0)
  q.quadraticCurveTo(-s, rise * 0.72, 0, rise)
  q.quadraticCurveTo(s, rise * 0.72, s, 0)
  q.lineTo(s, top - spring)
  q.lineTo(-s, top - spring)
  q.closePath()
  f.cut(m.stone, x, spring, z, q, d)
}
function rose() {
  const f = new Face(193.5, 10.8, level(193.5, 10.8) + 0.146, -turn)
  const glass = painted(1024, 256, (c) => {
    c.fillStyle = '#ffb746'
    c.fillRect(0, 0, 1024, 256)
    c.lineWidth = 4
    c.strokeStyle = '#352216'
    for (let x = 0; x <= 1024; x += 48)
      for (let y = 0; y < 256; y += 46) {
        c.fillStyle = ['#ffc352', '#ffdb83', '#ef9821', '#fee9bc'][((x / 48) * 7 + y / 46) % 4]
        c.fillRect(x, y, 48, 46)
        c.strokeRect(x, y, 48, 46)
      }
    c.lineWidth = 10
    for (let i = -3; i <= 3; i++) {
      c.save()
      c.translate(512 + i * 152, 152)
      for (let j = 0; j < 5; j++) {
        c.rotate((2 * pi) / 5)
        c.beginPath()
        c.ellipse(0, 35, 19, 31, 0, 0, 2 * pi)
        c.fillStyle = ['#d83324', '#a32329', '#fff6d0', '#4f9269', '#f4e4a1'][j]
        c.fill()
        c.stroke()
      }
      c.restore()
    }
  })
  glass.emissive.set(0x442400)
  f.b(m.cast, 0, -0.28, 0, 3.78, 0.56, 3.8)
  for (let n = 0; n < 2; n++) {
    const a = f.next(0, 0, n * pi)
    a.b(m.cast, 0, -0.33, 1.98, 3.54, 0.42, 0.39)
    a.b(m.cast, 0, -0.39, 2.29, 3.76, 0.28, 0.29)
    for (const s of [-1, 1]) {
      for (let i = 0; i < 14; i++)
        a.b(m.rough, s * 1.793, 0.14 + 0.257 * i, 1.74, 0.477, 0.253, 0.49, 0.95 + (i % 3) * 0.093, 0.009)
      for (const [y, w, h] of [
        [3.63, 0.54, 0.09],
        [3.73, 0.61, 0.12],
        [3.84, 0.47, 0.11],
      ])
        a.b(m.stone, s * 1.793, y, 1.74, w, h, w)
      a.ball(m.stone, s * 1.793, 3.97, 1.74, 0.11)
      a.b(m.stone, s * 0.782, 1.13, 1.742, 0.245, 2.26, 0.382)
      a.b(shell, s * 0.782, 1.16, 1.75, 0.192, 2.31, 0.425)
      pointed(a, s * 1.23, 1.75, 0.65, 2.26, 0.44, 3.38, 0.34)
      a.b(m.stone, s * 0.782, 2.82, 1.75, 0.249, 1.12, 0.34)
    }
    pointed(a, 0, 1.75, 1.32, 2.26, 0.535, 3.38, 0.34)
    a.b(m.stone, 0, 3.5, 1.75, 2.13, 0.26, 0.34)
    const g = new T.Shape()
    g.moveTo(-0.662, 0)
    g.lineTo(0, 0.915)
    g.lineTo(0.662, 0)
    a.cut(m.stone, 0, 3.63, 1.75, g, 0.32)
    for (const s of [-1, 1]) {
      a.r(shell, [0, 4.55, 1.93], [s * 0.65, 3.65, 1.93], 0.078, 0.078, 8)
      a.b(shell, s * 0.862, 3.626, 1.925, 0.454, 0.106, 0.167)
    }
    a.ball(m.stone, 0, 4.66, 1.75, 0.089)
    a.r(shell, [0, 4.72, 1.75], [0, 4.854, 1.75], 0.056, 0.016)
    a.r(m.cast, [0, 3.193, 1.917], [0, 3.193, 1.957], 0.239, 0.239, 36)
    a.g(shell, 0, 3.193, 1.966, new T.TorusGeometry(0.216, 0.016, 5, 30))
    for (const i of [-1, 0, 1]) a.b(shell, 0.065 * i, 3.2, 1.97, 0.024, i ? 0.14 : 0.24, 0.026)
    a.b(shell, 0, 3.142, 1.97, 0.15, 0.023, 0.025)

    // Polygonal side bay, continuous stone bench, vaulted leaded fanlight.
    const b = f.next(0, 0, (n + 0.5) * pi)
    b.b(m.cast, 0, -0.28, 2.156, 1.66, 0.56, 0.67)
    for (let i = -1; i <= 1; i++) {
      const face = i === 0 ? b.next(0, 2.59) : b.next(i * 1.2, 2.2, i * 0.747)
      const w = i === 0 ? 1.39 : 1.19
      face.b(m.stone, 0, 0.29, -0.049, w + 0.08, 0.58, 0.4)
      face.b(m.stone, 0, 0.195, -0.296, w + 0.09, 0.39, 0.47, 0.82)
      face.b(shell, 0, 0.41, -0.307, w + 0.098, 0.088, 0.477, 1, 0.016)
      face.b(m.stone, 0, 0.64, 0.013, w + 0.067, 0.157, 0.27)
      for (const s of [-1, 1]) face.b(m.stone, w * s * 0.5, 1.51, 0, 0.16, 1.73, 0.24)
      pointed(face, 0, 0, w - 0.154, 2.11, 0.153, 2.54, 0.257)
      face.b(shell, 0, 2.566, 0, w + 0.075, 0.112, 0.374)
      face.b(m.cast, 0, 2.656, 0, w + 0.08, 0.065, 0.417)
    }
    const fan = new T.Shape()
    fan.moveTo(-1.54, 0)
    fan.quadraticCurveTo(0, 1.226, 1.54, 0)
    fan.closePath()
    const pane = new T.ShapeGeometry(fan, 28)
    const uv = pane.getAttribute('uv')
    for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) / 3.08 + 0.5, uv.getY(k) / 0.644)
    b.g(glass, 0, 2.451, 1.619, pane.rotateY(pi), 1, true)
    b.b(m.iron, 0, 2.445, 1.647, 3.17, 0.053, 0.081)
    for (const u of [-0.91, -0.47, 0, 0.47, 0.91]) b.b(m.iron, u, 2.665, 1.623, 0.033, 0.462, 0.064)
    const roof = new T.BoxGeometry(3.39, 0.116, 1.41).rotateX(0.46)
    b.g(m.roof, 0, 2.984, 2.075, roof)
    for (let k = -11; k <= 11; k++)
      b.r(m.roof, [k * 0.142, 3.308, 1.48], [k * 0.142, 2.69, 2.695], 0.069, 0.071, 8, 0.92 + (k % 4) * 0.08)
    a.g(m.roof, 0, 3.858, 0.883, new T.BoxGeometry(3.35, 0.107, 2.094).rotateX(0.562))
    for (let k = -11; k <= 11; k++)
      a.r(m.roof, [k * 0.142, 4.489, 0], [k * 0.142, 3.39, 1.763], 0.085, 0.085, 8, 0.95 + (k % 4) * 0.08)
    if (!n) a.b(shell, 0, 3.244, 0, 3.279, 0.071, 3.18)
  }
  // Cast-iron standard, separate bronze drinking bowls and curved branch.
  f.spin(m.iron, 0, 0, [
    [0.19, 0],
    [0.19, 0.035],
    [0.126, 0.065],
    [0.08, 0.105],
    [0.066, 0.347],
    [0.088, 0.41],
    [0.068, 0.46],
    [0.056, 0.72],
    [0.095, 0.755],
    [0.094, 0.84],
    [0, 0.88],
  ])
  f.r(m.iron, [0, 0.519, 0], [-0.351, 0.693, 0], 0.033, 0.041)
  for (const [x, h] of [
    [0, 0.81],
    [-0.358, 0.695],
  ]) {
    f.spin(m.brass, x, 0, [
      [0.055, h - 0.056],
      [0.063, h],
      [0.142, h + 0.046],
      [0.148, h + 0.071],
      [0.129, h + 0.079],
      [0.078, h + 0.047],
      [0.035, h + 0.042],
      [0, h + 0.035],
    ])
    f.r(m.brass, [x, h + 0.046, -0.08], [x, h + 0.12, -0.075], 0.014)
  }
  sign(
    f.next(-1.572, 1.267, turn),
    0,
    1.548,
    0,
    0.446,
    0.57,
    'ROSE WELL HOUSE',
    'INDIANA UNIVERSITY   •   1908',
  )
  for (const s of [-1, 1])
    for (let i = -2; i <= 2; i++) bush(f, s * (3.04 - 0.09 * i * i), i * 0.68, 0.63, 5476 + i + s * 82)
  lamp(187.6, 8.52)
  bench(198.72, 8.47)
}

function sash(f: Face, x: number, y: number, w: number, h: number, stone: Mat, middle = true, door = false) {
  const border = door ? 0.12 : 0.074
  f.b(m.iron, x, y, 0.037, w + 0.135, h + 0.135, 0.092)
  f.b(m.pane, x, y, 0.093, w, h, 0.043, door ? 0.59 : 0.96)
  for (const i of [-1, 1]) {
    f.b(stone, x + (i * w) / 2, y, 0.151, border, h + 0.078, 0.182)
    f.b(stone, x, y + (i * h) / 2, 0.14, w, border, 0.163)
    if (door) {
      f.b(wood, x + i * w * 0.245, y - h * 0.34, 0.167, w * 0.476, h * 0.27, 0.079)
      f.r(m.brass, [x + i * 0.115, y - 0.36, 0.251], [x + i * 0.115, y + 0.06, 0.251], 0.021)
    }
  }
  if (middle || door) f.b(door ? wood : stone, x, y, 0.143, border * 0.78, h, 0.071)
  f.b(stone, x, y + (door ? 0.24 : 0.014) * h, 0.142, w, border * 0.645, 0.069)
  f.b(shell, x, y - h / 2 - 0.069, 0.102, w + 0.314, 0.106, 0.354, 0.84)
  f.b(shell, x, y + h / 2 + 0.094, 0.112, w + 0.292, 0.134, 0.295, 1.09)
}
function block(f: Face, width: number, depth: number, h: number) {
  f.b(m.rough, 0, (h - 1.07) / 2, 0, width, h + 1.07, depth, 1.19)
  f.b(shell, 0, h + 0.045, 0, width + 0.292, 0.146, depth + 0.292)
  f.b(m.iron, 0, h + 0.127, 0, width - 0.03, 0.039, depth - 0.03)
  for (let i = 0; i < 4; i++) {
    const wall = f.next(0, 0, i * turn)
    const span = i % 2 ? depth : width
    const d = (i % 2 ? width : depth) / 2
    wall.b(m.cast, 0, h - 0.139, d + 0.032, span + 0.117, 0.098, 0.126)
    wall.b(m.stone, 0, h + 0.169, d, span, 0.122, 0.116)
    for (let j = 0; j < Math.floor((h + 0.38) / 0.342); j++)
      wall.b(m.cast, 0, h - 0.385 - j * 0.342, d + 0.009, span, 0.019, 0.025, 0.68)
  }
}
function observatory() {
  const y = level(52, 84)
  const c = new Face(52.18, 84.36, y)
  const west = new Face(41.38, 90.2, y),
    south = new Face(48.81, 91.12, y)
  block(west, 7.16, 10.09, 3.724)
  block(south, 7.996, 8.091, 8.044)
  block(new Face(44.36, 83.44, y), 6.69, 4.11, 5.82)
  block(new Face(47.58, 83.625, y), 4.51, 5.99, 8.347)
  const w = west.next(-3.585, 0, -turn)
  for (const u of [-3.56, -1.03, 1.51, 3.91]) sash(w, u, 1.985, 1.058, 1.732, enamel, false)
  for (const u of [-1.732, 1.234])
    sash(new Face(41.013, 83.44, y, -turn), u * 0.74, 3.642, 1.031, 2.07, enamel, false)
  for (const u of [-2.2, 2.2]) sash(south.next(0, 4.05), u, 5.826, 0.984, 2.161, enamel, false)
  for (const u of [-2.35, 0.28, 2.95]) {
    sash(south.next(4.004, 0, turn), u, 1.977, 1.036, 2.133, enamel, false)
    sash(south.next(4.004, 0, turn), u, 5.862, 1.036, 2.147, enamel, false)
  }
  sash(south.next(-4.004, 0, -turn), 0, 5.942, 1.11, 2.071, enamel, false)
  sash(south.next(0, 4.05), 2.31, 1.04, 0.925, 2.02, patina, false, true)
  const back = west.next(0, 5.064)
  back.b(patina, -1.627, 0.841, 0, 1.71, 2.55, 0.097, 1.45)
  back.b(m.iron, -1.627, 0.841, 0.06, 0.023, 2.55, 0.038)
  for (const i of [-1, 1]) {
    back.r(m.iron, [-1.627 + i * 0.122, 0.64, 0.127], [-1.627 + i * 0.122, 1.013, 0.127], 0.017)
    for (let k = 0; k < 8; k++)
      back.b(m.rough, -1.627 + i * 1.29, 0.371 - 0.085 * k, 0.37 + k * 0.708, 0.41, 2.491 - 0.184 * k, 0.723)
  }
  for (const [x, z, h] of [
    [37.746, 94.555, 3.81],
    [37.74, 85.958, 3.81],
    [44.79, 93.11, 8.134],
    [52.904, 89.19, 8.134],
    [45.003, 95.25, 8.134],
  ]) {
    const d = new Face(x, z, y)
    d.r(patina, [0, -1, 0], [0, h, 0], 0.061)
    for (let k = 0.38; k < h; k += 2.08) d.r(m.iron, [0, k, 0], [0, k + 0.092, 0], 0.077)
  }
  // Northern approach to the rotunda.
  const door = new Face(46.737, 80.594, y, pi)
  sash(door, 0, 1.32, 1.658, 2.39, wood, true, true)
  for (let i = 0; i < 3; i++)
    door.b(m.stone, 0, 0.062 - i * 0.135, 0.325 + i * 0.349, 2.492 + i * 0.104, 0.193, 0.405)
  door.b(shell, 0, 2.933, 0.162, 2.503, 0.154, 0.751)
  sign(door, 0, 2.741, 0.136, 2.067, 0.29, 'KIRKWOOD OBSERVATORY', 'INDIANA UNIVERSITY')
  // Exposed round stone tower. Its balcony follows the arc clear of the square extensions.
  c.r(m.rough, [0, -0.81, 0], [0, 4.591, 0], 4.46, 4.46, 64, 1.13)
  c.r(shell, [0, 4.586, 0], [0, 8.48, 0], 4.457, 4.457, 64)
  for (let j = 0; j < 24; j++) {
    const h = 0.115 + j * 0.351
    c.r(m.cast, [0, h, 0], [0, h + 0.018, 0], 4.47, 4.47, 64, 0.69)
  }
  for (const [h, r, d] of [
    [4.464, 4.589, 0.201],
    [7.981, 4.526, 0.071],
    [8.134, 4.683, 0.201],
    [8.269, 4.773, 0.085],
    [8.469, 4.454, 0.228],
  ])
    c.r(shell, [0, h, 0], [0, h + d, 0], r, r, 64)
  for (let i = 0; i < 6; i++) {
    const u = 0.437 + i * 0.581
    const f = c.next(0, 0, u).next(0, 4.461)
    sash(f, 0, 2.029, 1.073, 2.073, enamel, false)
    sash(f, 0, 6.213, 1.157, 2.302, enamel, false)
    for (const s of [-1, 1]) f.b(shell, s * 0.781, 6.281, 0.035, 0.236, 3.409, 0.247)
  }
  for (let k = 0; k < 24; k++) {
    const a = 0.225 + k * 0.14
    const f = c.next(0, 0, a)
    f.b(patina, 0, 4.565, 4.808, 0.764, 0.096, 0.789, 1.28)
    if (k % 2 === 0) {
      f.r(patina, [0, 4.499, 5.134], [0, 5.436, 5.134], 0.026)
      f.r(patina, [0, 3.995, 4.382], [0, 4.505, 5.091], 0.043)
    }
    for (const h of [4.955, 5.45]) f.r(patina, [-0.375, h, 5.134], [0.375, h, 5.134], 0.024)
  }
  for (const [x, z, dx, dz] of [
    [45.121, 94.941, 7.447, 0],
    [52.568, 94.941, 0, -6.137],
    [45.121, 94.941, 0, -8.38],
  ]) {
    const f = new Face(x, z, y)
    for (let i = 0; i < 5; i++)
      f.r(enamel, [(dx * i) / 4, 8.198, (dz * i) / 4], [(dx * i) / 4, 9.106, (dz * i) / 4], 0.033)
    for (const h of [8.661, 9.106]) f.r(patina, [0, h, 0], [dx, h, dz], 0.029)
  }
  const solar = new Face(46.3, 90.59, y)
  solar.r(enamel, [0, 8.137, 0], [0, 9.142, 0], 0.153, 0.117)
  solar.r(enamel, [0, 8.446, -1.443], [0, 9.894, 1.879], 0.119, 0.221, 18)
  solar.r(shell, [0, 9.846, 1.81], [0, 9.942, 1.963], 0.248, 0.248, 18)
  // Radial zinc skin, standing seams and a wider strip for the sliding shutter.
  const radius = 4.281,
    base = 8.598
  c.g(enamel, 0, base, 0, new T.SphereGeometry(radius, 64, 24, 0, 2 * pi, 0, turn))
  for (let j = 1; j < 13; j++) {
    const a = (j * turn) / 13
    c.g(
      m.lamp,
      0,
      base + radius * Math.cos(a),
      0,
      new T.TorusGeometry(radius * Math.sin(a), 0.014, 4, 64).rotateX(turn),
    )
  }
  for (let i = 0; i < 24; i++)
    c.g(m.lamp, 0, base, 0, new T.TorusGeometry(radius, 0.012, 4, 16, turn).rotateY((pi * i) / 12))
  const hatch = new T.CylinderGeometry(
    radius + 0.107,
    radius + 0.107,
    1.716,
    38,
    1,
    true,
    -0.315,
    1.89,
  ).rotateZ(turn)
  c.g(enamel, 0, base, 0, hatch, 1.073)
  for (const s of [-1, 1]) {
    c.g(
      m.lamp,
      s * 0.869,
      base,
      0,
      new T.TorusGeometry(radius + 0.084, 0.054, 6, 36, 1.89).rotateZ(-0.315).rotateY(-turn),
    )
    c.b(enamel, s * 0.884, 8.655, radius, 0.157, 0.357, 0.513)
  }
  const mark = new Face(47.49, 77.801, level(47.49, 77.801), pi)
  for (const i of [-1, 1]) mark.b(m.iron, 0.834 * i, 0.419, 0, 0.071, 1.3, 0.069)
  sign(mark, 0, 0.87, 0, 1.663, 0.604, 'Kirkwood Observatory', 'INDIANA UNIVERSITY')
  for (let j = 0; j < 5; j++) bush(c, 1.634 + j * 0.42, 7.799 + j * 0.735, 0.825, 318 + j)
  lamp(56.081, 100.9)
  lamp(34.01, 86.542)
}

function clockTower(c: Face) {
  const dial = painted(512, 512, (b) => {
    b.fillStyle = '#f4ebda'
    b.fillRect(0, 0, 512, 512)
    b.translate(256, 256)
    b.fillStyle = b.strokeStyle = '#242427'
    for (const [r, w] of [
      [218, 9],
      [149, 8],
      [74, 7],
      [23, 23],
    ]) {
      b.lineWidth = w
      b.beginPath()
      b.arc(0, 0, r, 0, 2 * pi)
      b.stroke()
    }
    b.font = 'bold 49px Georgia, serif'
    for (let i = 0; i < 60; i++) {
      b.fillRect(i % 5 ? -2 : -4, -249, i % 5 ? 4 : 8, i % 5 ? 17 : 29)
      if (!(i % 5)) {
        b.fillText(
          ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i / 5],
          0,
          -182,
          83,
        )
        b.fillRect(-2, -150, 4, 76)
      }
      b.rotate(pi / 30)
    }
  })
  const core = (y: number, r: number, h: number, mat = m.stone) => {
    c.g(mat, 0, y, 0, new T.CylinderGeometry(r, r, h, 8).rotateY(pi / 8))
  }
  core(16.64, 6.876, 3.74)
  core(18.254, 7.019, 0.219)
  core(18.55, 6.685, 0.461)
  core(21.432, 6.034, 5.341)
  core(24.106, 6.437, 0.236)
  core(24.381, 6.542, 0.291)
  core(24.884, 6.276, 0.771)
  for (let i = 0; i < 8; i++) {
    const f = c.next(0, 0, (i * pi) / 4).next(0, 5.581)
    f.b(shell, 0, 19.511, 0.457, 4.787, 0.991, 0.782)
    for (let k = -3; k <= 3; k++)
      f.g(m.cast, k * 0.521, 19.53, 0.856, new T.TorusGeometry(0.153, 0.036, 5, 9), 0.72)
    for (const s of [-1, 1]) {
      f.b(shell, 2.023 * s, 21.713, 0.045, 0.336, 4.394, 0.277)
      f.b(shell, 2.023 * s, 23.624, 0.068, 0.486, 0.277, 0.406)
      f.b(shell, 2.023 * s, 23.815, 0.112, 0.582, 0.128, 0.442)
    }
    if (i % 2 === 0) {
      const g = new T.Shape()
      g.moveTo(-2.712, 0)
      g.lineTo(0, 0.74)
      g.lineTo(2.712, 0)
      f.cut(shell, 0, 24.444, 0.314, g, 0.391)
      for (let s of [-1, 1]) f.r(shell, [0, 25.211, 0.54], [s * 2.66, 24.473, 0.54], 0.073)
      f.r(m.iron, [0, 21.974, 0], [0, 21.974, 0.147], 1.419, 1.412, 48)
      f.g(shell, 0, 21.974, 0.134, new T.TorusGeometry(1.454, 0.13, 8, 48))
      f.g(dial, 0, 21.974, 0.153, new T.CircleGeometry(1.328, 64), 1, true)
      for (let a of [-1.067, 1.057])
        f.g(
          m.iron,
          0,
          21.974,
          0.194,
          new T.BoxGeometry(0.082, a > 0 ? 0.846 : 1.286, 0.056)
            .translate(0, a > 0 ? 0.271 : 0.496, 0)
            .rotateZ(a),
        )
      f.r(m.brass, [0, 21.974, 0.207], [0, 21.974, 0.32], 0.104)
    } else {
      sash(f, 0, 21.389, 1.613, 2.49, m.iron)
      for (let j = 0; j < 7; j++) f.b(patina, 0, 21.673 + j * 0.147, 0.174, 1.582, 0.084, 0.11)
      f.r(m.pane, [0, 23.325, 0.028], [0, 23.325, 0.097], 0.311, 0.311, 24)
      f.g(shell, 0, 23.325, 0.109, new T.TorusGeometry(0.351, 0.081, 6, 24))
    }
  }
  // Riveted drum panels with shallow round bosses and raised meridional ribs.
  const radius = 5.535
  c.g(patina, 0, 25.11, 0, new T.SphereGeometry(radius, 72, 24, 0, 2 * pi, 0, turn).scale(1, 0.951, 1))
  for (let k = 0; k < 18; k++) {
    const f = c.next(0, 0, (k * pi) / 9)
    f.g(
      patina,
      0,
      25.121,
      0,
      new T.TorusGeometry(radius, 0.086, 5, 18, turn).scale(1, 0.95, 1).rotateY(turn),
      1.65,
    )
    const panel = f.next(0, 0, pi / 18)
    panel.g(patina, 0, 26.015, 5.47, new T.TorusGeometry(0.473, 0.071, 6, 18).rotateX(-0.18), 1.41)
    panel.g(
      patina,
      0,
      26.015,
      5.434,
      new T.SphereGeometry(0.421, 12, 7).scale(1, 1, 0.32).rotateX(-0.18),
      0.734,
    )
  }
  c.g(patina, 0, 26.839, 0, new T.TorusGeometry(5.256, 0.082, 6, 72).rotateX(turn))
  c.spin(patina, 0, 0, [
    [1.738, 30.019],
    [1.746, 30.304],
    [1.054, 30.39],
    [0.933, 30.529],
    [0.534, 31.182],
    [0.559, 31.354],
    [0.211, 31.543],
    [0.135, 31.735],
    [0, 31.869],
  ])
  c.r(m.iron, [0, 31.562, 0], [0, 34.313, 0], 0.067, 0.043)
  c.ball(m.brass, 0, 34.338, 0, 0.119)
  c.r(m.iron, [-0.833, 33.745, 0], [0.833, 33.745, 0], 0.041)
  c.r(m.iron, [0, 33.745, -0.833], [0, 33.745, 0.833], 0.041)
  const fish = new T.Shape()
  fish.moveTo(-0.92, 0)
  fish.quadraticCurveTo(-0.492, 0.39, 0.543, 0.066)
  fish.lineTo(0.935, 0.255)
  fish.lineTo(0.854, 0)
  fish.lineTo(0.935, -0.25)
  fish.lineTo(0.541, -0.08)
  fish.quadraticCurveTo(-0.432, -0.357, -0.92, 0)
  c.cut(m.brass, 0, 32.752, 0, fish, 0.052, 2.28)
}
function ionic(f: Face, x: number) {
  f.b(shell, x, 4.685, 0.089, 1.25, 0.297, 1.143)
  f.spin(
    shell,
    x,
    0.072,
    [
      [0.58, 4.752],
      [0.594, 4.918],
      [0.493, 4.972],
      [0.548, 5.052],
      [0.44, 5.105],
      [0.411, 8.743],
      [0.373, 12.725],
      [0.423, 12.752],
      [0.42, 12.841],
      [0.511, 12.93],
      [0.51, 13.112],
      [0.623, 13.218],
    ],
    16,
  )
  f.b(shell, x, 13.214, 0.077, 1.231, 0.168, 0.996)
  for (const s of [-1, 1]) {
    f.r(m.cast, [x + s * 0.472, 13.041, -0.341], [x + s * 0.472, 13.041, 0.534], 0.202, 0.201, 14)
    f.g(shell, x + s * 0.472, 13.041, 0.54, new T.TorusGeometry(0.176, 0.053, 5, 15))
    f.ball(shell, x + s * 0.472, 13.041, 0.542, 0.078)
  }
}
// Allegorical statuary on the south portico.
function pediment(f: Face) {
  const limestone = m.stone
  f.b(m.cast, 0, 4.712, 0.485, 3.162, 0.588, 1.073)
  f.b(shell, 0, 5.038, 0.476, 3.297, 0.162, 1.164)
  f.spin(
    limestone,
    0,
    0.479,
    [
      [0.56, 5.069],
      [0.483, 5.227],
      [0.308, 6.433],
      [0.342, 6.739],
      [0.241, 7.023],
      [0.371, 7.496],
      [0.396, 7.678],
      [0.126, 7.835],
      [0.106, 8.033],
    ],
    12,
  )
  f.g(limestone, 0, 8.082, 0.472, new T.SphereGeometry(0.229, 14, 10).scale(0.889, 1.287, 1))
  f.r(limestone, [0, 8.276, 0.478], [0, 8.427, 0.478], 0.227, 0.082)
  for (let i = -4; i <= 4; i++)
    f.r(
      shell,
      [0.111 * i, 5.195, 0.921 - 0.021 * i * i],
      [0.056 * i, 6.811, 0.762 - 0.008 * i * i],
      0.061,
      0.022,
      6,
    )
  for (const s of [-1, 1]) {
    f.r(limestone, [s * 0.293, 7.636, 0.482], [s * 0.652, 7.371 - 0.59 * s, 0.554], 0.132, 0.106)
    f.r(limestone, [s * 0.652, 7.371 - 0.59 * s, 0.554], [s * 0.81, 7.523 - 0.945 * s, 0.687], 0.114, 0.078)
    f.ball(limestone, s * 0.81, 7.523 - 0.945 * s, 0.687, 0.104)
    f.g(
      limestone,
      s * 0.892,
      5.853,
      0.481,
      new T.SphereGeometry(0.391, 10, 7).scale(0.831, 1.523, 0.803).rotateZ(-s * 0.259),
    )
    f.ball(limestone, s * 1.022, 6.562, 0.511, 0.204)
    for (const j of [-1, 1]) {
      const a = s * 0.84 + j * 0.17
      f.r(limestone, [a, 5.508, 0.52], [a, 5.661, 0.963], 0.179, 0.144)
      f.r(limestone, [a, 5.661, 0.963], [a + s * 0.132, 5.127, 1.079], 0.13, 0.096)
      f.r(limestone, [s + j * 0.207, 6.185, 0.49], [s * 1.32 + j * 0.21, 5.922, 0.724], 0.093, 0.077)
    }
  }
  f.r(shell, [-0.81, 8.225, 0.687], [-0.81, 8.817, 0.687], 0.053, 0.076)
  f.r(shell, [-0.81, 8.796, 0.687], [-0.81, 9.089, 0.687], 0.081, 0.169)
}
function courthouse() {
  const c = new Face(-659.535, -57.72)
  const letters = painted(2048, 128, (b) => {
    b.fillStyle = '#5b5141'
    b.font = 'bold 98px Georgia, serif'
    b.fillText('M O N R O E   C O U N T Y   C O U R T   H O U S E', 1024, 65, 1986)
  })
  c.b(m.stone, 0, 6.72, 0, 21.714, 15.784, 21.714)
  for (let n = 0; n < 4; n++) {
    const f = c.next(0, 0, n * turn)
    const width = n === 2 ? 17.221 : 13.484
    const lowerWidth = n === 2 ? 17.221 : 13.486
    const z = n === 2 ? 17.561 : 17.506
    const body = n === 2 ? 16.608 : 14.863
    const front = f.next(0, z),
      inset = f.next(0, body)
    f.b(m.stone, 0, 6.637, 12.281, 21.651, 15.526, 3.176)
    f.b(m.stone, 0, 8.639, (body + 13.796) * 0.5, width, 8.858, body - 13.796, 0.728)
    f.b(m.stone, 0, 1.629, 15.537, lowerWidth, 5.601, 3.825)
    for (const s of [-1, 1]) {
      f.b(m.stone, s * (width * 0.25 + 2.62), 8.827, (z + body) * 0.5, width * 0.5 - 5.24, 9.007, z - body)
      front.b(shell, s * (width / 2 - 0.25), 8.809, 0.032, 0.45, 8.871, 0.163)
      const a = f.next(0, 13.877)
      sash(a, s * 8.866, 6.75, 1.339, 2.991, patina, false)
      sash(a, s * 8.866, 11.042, 1.342, 3.118, patina, false)
      sash(a, s * 8.866, 2.195, 1.279, 2.461, patina, false)
      const b = f.next(s * 10.855, 0, s * turn)
      for (const x of [11.618, 13.114])
        for (const y of [6.72, 11.047]) sash(b, -s * x, y, 1.035, 2.934, patina, false)
      sash(b, -s * 12.349, 2.147, 1.237, 2.372, patina, false)
      const ret = f.next((s * width) / 2, 0, s * turn)
      for (const y of [6.791, 11.047]) sash(ret, -s * 15.426, y, 1.047, 2.973, patina, false)
      for (const q of [s * 0.937, s * 3.783]) {
        sash(inset, q, 6.689, 1.458, 3.156, patina, false)
        sash(inset, q, 11.085, 1.458, 3.066, patina, false)
      }
      sash(front, s * 3.93, 2.19, 1.23, 2.577, m.iron, false)
      for (let k = -1; k <= 1; k++)
        front.g(
          shell,
          s * 3.93 + k * 0.512,
          3.786,
          0.048,
          new T.BoxGeometry(0.431, 0.538, 0.228).rotateZ(-k * 0.131),
        )
      ionic(front.next(0, -0.401), s * 2.207)
      if (!n) ionic(front.next(0, -0.401), s * 4.671)
      else {
        front.b(shell, s * 4.826, 8.96, -0.203, 0.866, 8.593, 0.681)
        front.b(shell, s * 4.826, 13.047, -0.1, 1.083, 0.365, 0.731)
        front.b(shell, s * 4.826, 4.682, -0.1, 1.122, 0.482, 0.792)
      }
      for (const x of [s * (width / 2 - 0.568), s * 10.168]) {
        const d = Math.abs(x) > 9 ? 13.878 : z
        for (let i = -1; i <= 1; i++)
          f.r(
            shell,
            [x + 0.242 * i, 12.637, d + 0.148],
            [x + 0.169 * i, 11.778 + Math.abs(i) * 0.217, d + 0.153],
            0.147,
            0.076,
            7,
          )
        f.g(shell, x, 12.733, d + 0.201, new T.TorusGeometry(0.307, 0.081, 6, 14))
      }
    }
    // Rusticated horizontal courses wrap the two returns and the plinth.
    for (const [y, h, d] of [
      [0.179, 0.343, 0.208],
      [4.014, 0.184, 0.143],
      [4.238, 0.256, 0.236],
      [4.476, 0.088, 0.306],
      [13.303, 0.169, 0.19],
      [13.778, 0.079, 0.213],
      [13.945, 0.193, 0.327],
      [14.315, 0.173, 0.461],
      [14.561, 0.191, 0.578],
    ]) {
      f.b(m.stone, 0, y, 12.338, 21.824 + d * 2, h, 3.191 + d * 2)
      f.b(m.stone, 0, y, 15.633, width + d * 2, h, (z - 15.633) * 2 + d * 2)
    }
    for (let k = 0; k < 6; k++) {
      const y = 0.546 + k * 0.583
      f.b(m.cast, 0, y, 12.337, 21.751, 0.046, 3.16, 0.387)
      f.b(m.cast, 0, y, 15.656, lowerWidth + 0.045, 0.046, 3.651, 0.397)
    }
    for (const [w, depth] of [
      [width, z],
      [21.7, 13.88],
    ]) {
      for (let x = 0.21 - w / 2; x < w / 2; x += 0.558) {
        if (depth === 13.88 && Math.abs(x) < width / 2) continue
        f.b(shell, x, 14.136, depth + 0.321, 0.229, 0.218, 0.394)
      }
    }
    const l = front.next(0, 0.057)
    sash(l, 0, 1.876, 2.473, 3.623, wood, true, true)
    for (const s of [-1, 1]) {
      l.b(m.stone, s * 1.553, 1.982, 0.244, 0.471, 4.188, 0.727)
      l.b(shell, s * 1.55, 3.723, 0.381, 0.711, 0.143, 0.721)
      l.b(shell, s * 1.55, 0.367, 0.296, 0.623, 0.785, 0.871)
    }
    l.b(shell, 0, 4.025, 0.316, 4.077, 0.325, 1.451)
    for (let k = 0; k < 3; k++)
      l.b(m.cast, 0, -0.168 - k * 0.103, 0.637 + 0.338 * k, 4.424 + 0.186 * k, 0.479, 0.435)
    front.g(letters, 0, 13.589, 0.032, new T.PlaneGeometry(10.394, 0.373), 1, true)
    front.b(shell, 0, 13.541, -0.286, width, 0.408, 0.582)
    front.b(m.stone, 0, 15.672, -0.208, width + 0.417, 2.084, 1.144)
    front.b(shell, 0, 16.709, -0.156, width + 0.719, 0.199, 1.293)
    front.b(shell, 0, 14.984, -0.166, width + 0.624, 0.179, 1.237)
    for (const x of [-4.691, 0, 4.691]) {
      const w = x ? 2.307 : 5.111
      for (const s of [-1, 1]) {
        front.b(m.cast, x + (s * w) / 2, 15.862, 0.402, 0.084, 0.941, 0.168)
        front.b(m.cast, x, 15.862 + s * 0.47, 0.402, w, 0.081, 0.168)
      }
    }
    for (const s of [-1, 1]) {
      front.ball(shell, s * width * 0.476, 16.691, -0.079, 0.487)
      front.b(shell, s * width * 0.476, 16.546, -0.017, 1.039, 0.349, 1.049)
      const w = 10.928 - width / 2
      const u = s * (10.928 - w * 0.5)
      f.b(m.stone, u, 14.978, 13.672, w, 0.614, 1.116)
      f.b(shell, u, 15.945, 13.664, w, 0.213, 0.714)
      f.b(m.stone, s * 10.53, 15.485, 13.631, 0.91, 0.957, 0.923)
      for (let i = 0.367; i < w - 0.571; i += 0.49)
        f.spin(
          shell,
          s * (width / 2 + i),
          13.626,
          [
            [0.164, 15.234],
            [0.182, 15.367],
            [0.098, 15.546],
            [0.173, 15.683],
            [0.144, 15.853],
          ],
          7,
        )
      for (let i = 0; i < 4; i++)
        front.g(
          shell,
          s * (0.53 + i * 0.373),
          17.095 - i * 0.116,
          0.013,
          new T.TorusGeometry(0.331 - i * 0.04, 0.113, 6, 18),
        )
    }
    front.ball(shell, 0, 17.239, 0.049, 0.477)
    front.b(shell, 0, 17.068, 0.076, 0.752, 0.929, 0.624)
    if (!n) pediment(front)
  }
  c.b(m.stone, 0, 14.138, 0, 27.821, 0.953, 21.743)
  c.b(m.stone, 0, 14.138, 0, 21.743, 0.953, 27.821)
  for (const s of [-1, 1]) c.b(m.stone, 0, 14.147, 15.532 * s, 13.477, 0.941, 4.127)
  c.g(enamel, 0, 15.113, 0, new T.CylinderGeometry(8.335, 15.466, 2.035, 8))
  clockTower(c)
  for (const x of [-662.581, -657.961]) for (const z of [-18.501, -94.667]) lamp(x, z, true)
  for (const x of [-696, -623]) for (const z of [-23.51, -89.319]) lamp(x, z, true)
  for (const s of [-1, 1]) {
    for (let k = 0; k < 6; k++) bush(c, (5.281 + k * 1.189) * s, 16.677 + k * 0.393, 0.644, 704 + k)
    bench(-660 + s * 2.629, -28.207, -s * turn)
  }
  const garden = new Face(-664.147, -26.489)
  garden.b(m.cast, 0, -0.114, 0, 4.501, 0.296, 4.568)
  garden.b(m.rough, 0, 0.447, 0, 0.894, 0.967, 0.894)
  garden.b(m.brass, 0, 0.972, 0, 0.929, 0.071, 0.929)
  for (const s of [-1, 1]) {
    for (const x of [-1, 1]) garden.b(m.cast, x, 0.21, s * 1.841, 0.321, 0.421, 0.391)
    garden.b(m.stone, 0, 0.462, s * 1.841, 2.79, 0.123, 0.457)
    garden.b(m.stone, 0, 0.781, s * 2.034, 2.81, 0.653, 0.184)
  }
  sign(garden, 0, 0.562, 0.456, 0.721, 0.441, 'MONROE COUNTY', 'BLOOMINGTON  •  INDIANA')
}

function bridge(x: number, z: number, width: number) {
  const f = new Face(x, z, level(x, z) + 0.326, turn)
  // The crown meets the slope of each path at the two ends.
  const rise = (u: number) => 0.016 - 0.0097 * u * u
  const arch = new T.Shape()
  arch.moveTo(-4.654, -1.304)
  arch.lineTo(-3.801, -1.304)
  arch.quadraticCurveTo(-3.022, -0.207, 0, -0.214)
  arch.quadraticCurveTo(3.022, -0.207, 3.801, -1.304)
  arch.lineTo(4.654, -1.304)
  arch.lineTo(4.654, rise(4.654))
  arch.quadraticCurveTo(0, 0.223, -4.654, rise(-4.654))
  arch.closePath()
  f.cut(m.cast, 0, 0, 0, arch, width + 0.356)
  for (const end of [-1, 1]) {
    const approach = new T.PlaneGeometry(width - 0.142, 2.746, 6, 6).rotateX(-turn)
    const p = approach.getAttribute('position')
    for (let i = 0; i < p.count; i++) {
      const u = x + p.getX(i),
        v = z + end * 6.027 + p.getZ(i)
      const t = (Math.abs(v - z) - 4.654) / 2.746
      const target = T.MathUtils.lerp(f.y + rise(4.654), level(u, z + end * 7.4) + 0.025, t)
      p.setXYZ(i, u, Math.max(target, level(u, v) + 0.024), v)
    }
    approach.computeVertexNormals()
    add(approach, m.cast, [0, 0, 0], 1, 2.4)
  }
  for (const s of [-1, 1]) {
    const v = (s * width) / 2
    for (const u of [-4.324, 4.324]) {
      f.b(m.rough, u, 0.154, v, 0.673, 1.413, 0.561, 1.17)
      f.b(m.stone, u, 0.844, v, 0.751, 0.093, 0.653)
      f.r(shell, [u, 0.882, v], [u, 0.966, v], 0.457, 0.347, 4)
    }
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 12; i++) {
        const u = (i - 5.5) * 0.66
        const y = rise(u) + 0.112 + j * 0.222
        f.g(
          m.rough,
          u,
          y,
          v,
          new T.BoxGeometry(0.665, 0.217, 0.398).rotateZ(-0.0194 * u),
          0.973 + ((j * 17 + i * 7) % 5) * 0.073,
        )
        if (j === 3)
          f.g(m.stone, u, y + 0.174, v, new T.BoxGeometry(0.658, 0.128, 0.489).rotateZ(-0.0194 * u))
      }
    }
    for (let i = -9; i <= 9; i++) {
      const u = i * 0.401
      f.g(
        shell,
        u,
        -0.151 - 0.057 * u * u,
        v + s * 0.051,
        new T.BoxGeometry(0.417, 0.258, 0.292).rotateZ(-0.114 * u),
        0.958 + (i % 4) * 0.053,
      )
    }
  }
  for (const s of [-1, 1]) {
    const p = f.p(s * 4.292, 0, -s * (width / 2 + 0.744))
    lamp(p[0], p[2])
  }
}
let blanketMaterial: Mat | undefined
function picnic(x: number, z: number, a: number) {
  const f = new Face(x, z, level(x, z), a)
  const blanket = (blanketMaterial ??= painted(256, 256, (c) => {
    c.fillStyle = '#a52233'
    c.fillRect(0, 0, 256, 256)
    c.fillStyle = '#f9e8cd8f'
    for (let i = 0; i < 256; i += 32) {
      c.fillRect(i, 0, 16, 256)
      c.fillRect(0, i, 256, 16)
    }
  }))
  const g = new T.PlaneGeometry(2.462, 1.634, 18, 16).rotateX(-turn)
  const p = g.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const [u, , v] = f.p(p.getX(i), 0, p.getZ(i))
    p.setY(i, level(u, v) - f.y + 0.035 + Math.sin(u * 21 + v * 3) * 0.009)
  }
  g.computeVertexNormals()
  f.g(blanket, 0, 0, 0, g, 1, true)
  f.b(wood, 0.693, 0.186, 0.064, 0.522, 0.284, 0.316, 1, 0.042)
  f.b(m.cast, 0.693, 0.333, 0.064, 0.538, 0.03, 0.321)
  f.g(wood, 0.693, 0.338, 0.064, new T.TorusGeometry(0.169, 0.021, 7, 20, pi))
  for (let i = 0; i < 3; i++) {
    const s = f.next(-0.594 + i * 0.224, 0.468 - i * 0.204, 0.269 * i)
    s.b(m.stone, 0, 0.082, 0, 0.188, 0.034, 0.271)
    s.b(i === 1 ? m.roof : verdigris, 0, 0.104, 0, 0.192, 0.009, 0.278)
  }
  f.r(m.brass, [-0.938, 0.034, -0.407], [-0.938, 0.291, -0.407], 0.054)
  f.r(m.iron, [-0.938, 0.291, -0.407], [-0.938, 0.323, -0.407], 0.056)
}
function meadow() {
  const random = randomSource(81654)
  const trace = [
    [15, -100],
    [27, -111],
    [38, -123],
    [55, -139],
    [68, -149],
    [80, -156],
    [92, -161.21],
    [104, -162.44],
    [117, -164.56],
    [132, -165.49],
    [148, -165.05],
    [158, -166.2],
    [172, -169.21],
  ]
  const creek = new T.CatmullRomCurve3(trace.map(([x, z]) => new T.Vector3(x, 0, z)))
  const water = material(0x548583, 'concrete', 0.147, 0.137, 0.344)
  water.roughnessMap = null
  water.envMapIntensity = 1.287
  const n = 218
  const ripple = new T.PlaneGeometry(1, 1, 4, n)
  const banks = [new T.PlaneGeometry(1, 1, 3, n), new T.PlaneGeometry(1, 1, 3, n)]
  const vertices = ripple.getAttribute('position')
  for (let j = 0; j <= n; j++) {
    const u = j / n
    const p = creek.getPoint(u),
      tangent = creek.getTangent(u)
    const width = 1.589 + Math.sin(u * 35) * 0.277 + random() * 0.126
    for (let k = 0; k < 5; k++) {
      const d = (k - 2) * width * 0.5
      const x = p.x + tangent.z * d,
        z = p.z - tangent.x * d
      const y = level(x, z) + 0.057 + 0.011 * random()
      vertices.setXYZ(j * 5 + k, x, y, z)
    }
    for (const [i, bank] of banks.entries()) {
      const pos = bank.getAttribute('position')
      for (let k = 0; k < 4; k++) {
        const side = i ? 1 : -1
        const idx = i ? k : 3 - k
        const d = side * (width + [-0.17, 0.08, 0.34, 0.82][idx])
        const x = p.x + tangent.z * d,
          z = p.z - tangent.x * d
        const dy = [-0.035, 0.115 + 0.045 * Math.cos(j * 0.375), 0.121 + 0.054 * Math.sin(j * 0.768), -0.037][
          idx
        ]
        pos.setXYZ(j * 4 + k, x, level(x, z) + dy, z)
      }
    }
    const clear = Math.abs(p.x - 92.31) > 2.67 && Math.abs(p.x - 148.1) > 2.76
    if (!clear) continue
    for (const side of [-1, 1]) {
      const d = side * width * (0.847 + random() * 0.412)
      const x = p.x + tangent.z * d,
        z = p.z - tangent.x * d
      const size = 0.125 + 0.363 * random()
      add(
        new T.IcosahedronGeometry(size, Math.abs(x - 92) < 12 ? 2 : 0)
          .scale(1.566, 0.666, 0.938)
          .rotateY(random() * pi),
        m.rough,
        [x, level(x, z) + 0.084, z],
        0.458 + 0.594 * random(),
      )
      if (j % 3 === 1) {
        const bank = new Face(x, z)
        for (let count = 0; count < 5; count++)
          shoot(bank, random() - 0.5, 0, (random() - 0.5) * 0.741, 0.189 + random() * 0.475, random())
      }
      if (Math.abs(p.x - 92.31) < 17) {
        const edge = d + side * 0.274
        const near = new Face(p.x + tangent.z * edge, p.z - tangent.x * edge)
        for (let k = 0; k < 9; k++)
          shoot(near, random() - 0.5, 0.091, (random() - 0.5) * 0.614, 0.255 + random() * 0.388, random())
      }
      if (j % 6 === 1) {
        const off = d + side * 0.837
        bush(new Face(p.x, p.z), tangent.z * off, -tangent.x * off, 0.358 + random() * 0.535, 111 + j)
      }
    }
  }
  ripple.computeVertexNormals()
  add(ripple, water, [0, 0, 0], 1, 2.77)
  for (const bank of banks) {
    bank.computeVertexNormals()
    add(bank, m.earth, [0, 0, 0], 0.64, 1.34)
  }
  bridge(92.31, -161.272, 3.643)
  bridge(148.115, -165.024, 3.47)
  for (const [x, z, h] of [
    [43, -140, 13],
    [59, -148, 12],
    [72, -145, 15],
    [76, -160, 17],
    [84, -151, 11],
    [97, -153, 10],
    [112, -167.745, 16],
    [121, -155, 12],
    [132, -169, 14],
    [144, -157, 12],
    [155, -158, 16],
    [62.9, -212.5, 11],
    [77.25, -212.6, 13],
    [96.15, -212.58, 12],
    [108.72, -212.31, 12],
    [119.6, -212.19, 10],
    [135.2, -212.08, 13],
    [148.33, -212.06, 12],
    [82.91, -161.45, 16],
    [102.41, -166.83, 13],
  ]) {
    const b = new Face(x, z)
    b.r(m.bark, [0, -0.287, 0], [0.33, h * 0.451, 0.112], h * 0.024, h * 0.014, 10)
    b.r(m.bark, [0, -0.152, 0], [0.066, h * 0.086, 0.02], h * 0.032, h * 0.021, 10)
    for (let j = 0; j < 12; j++) {
      const t = b.next(0.263, 0.082, j * 2.399)
      const spread = h * (0.263 - j * 0.011)
      const a = h * (0.242 + 0.017 * j),
        mid = h * (0.328 + 0.036 * j),
        end = h * (0.44 + 0.046 * j)
      t.r(m.bark, [0, a, 0], [0.156, mid, spread * 0.62], h * 0.008, h * 0.005, 7)
      t.r(m.bark, [0.156, mid, spread * 0.62], [0, end, spread], h * 0.005, 0.017, 6)
      for (let i = 0; i < 14; i++) {
        const p = t.next(0, spread * 0.827, i * 2.4)
        const r = h * random() * 0.134
        const y = end + (random() - 0.57) * h * 0.172
        if (i < 4) p.r(m.bark, [0, (mid + end) * 0.5, 0], [0, y, r], 0.052, 0.009, 5)
        shoot(p, 0, y, r, h * (0.118 + 0.057 * random()), random())
      }
    }
  }
  for (const [x, z] of [
    [61, -161],
    [88.62, -207.74],
    [111, -173.42],
    [132, -174.577],
    [150.86, -173.483],
  ])
    lamp(x, z)
  bench(97.617, -167.644, pi)
  bench(112.338, -168.312, pi)
  bench(76.913, -162.257, 2.7)
  const plaque = new Face(96.81, -173.454, level(96.81, -173.454), -0.25)
  for (const i of [-1, 1]) plaque.b(verdigris, i * 0.916, 0.447, 0, 0.069, 1.314, 0.067)
  sign(plaque, 0, 0.898, 0, 1.831, 0.531, 'Dunn Meadow', 'INDIANA UNIVERSITY')
  picnic(85.38, -174.31, -0.41)
  picnic(100.2, -180.41, 0.63)
  picnic(123.51, -186.72, 0.24)
}
const shoots: { point: Point; scale: number; rot: number }[] = []
function shoot(b: Face, u: number, y: number, v: number, scale: number, rot: number) {
  shoots.push({ point: b.p(u, y, v), scale, rot })
}
function leaves(group: T.Group) {
  if (!shoots.length) return
  const mesh = new T.InstancedMesh(spray(true), vegetation(true), shoots.length)
  const o = new T.Object3D()
  shoots.forEach(({ point, scale, rot }, i) => {
    o.position.set(...point)
    o.rotation.set(0.889 * rot, i * 2.399, Math.sin(i * 0.71) * 0.71)
    o.scale.setScalar(scale)
    o.updateMatrix()
    mesh.setMatrixAt(i, o.matrix)
    mesh.setColorAt(i, new T.Color().setHSL(0.154 + rot * 0.095, 0.46 + rot * 0.213, 0.239 + rot * 0.157))
  })
  mesh.castShadow = mesh.receiveShadow = true
  group.add(mesh)
  shoots.length = 0
}
export function historic(group: T.Group, id: 'well' | 'observatory' | 'meadow' | 'square') {
  const build = { well: rose, observatory, meadow, square: courthouse }
  build[id]()
  leaves(group)
}
