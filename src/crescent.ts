import { atlasContext } from './atlas'
import * as T from 'three/webgpu'
import { m, add, box, rail, material, type Mat, type Point } from './builder'
import { level, inside, randomSource } from './site'
import { freeVerge } from './paths'
import { cell, districts } from './world'

const pi = Math.PI
const green = material(0x285442, 'concrete', 0.517, 0.397, 0.12)
const oak = material(0x8a5e43, 'bark', 0.71, 0, 0.139)
const iron = material(0x323735, 'concrete', 0.62, 0.485, 0.146)

// Local control points from the 2026 Indiana orthophoto. The limestone is
// offset slightly towards the north side of the planted traffic island.
const x0 = 134.84,
  z0 = -33.48
const dialX = 134.81,
  dialZ = -34.12

function polar(t: number, xRadius: number, zRadius: number, h = 0): Point {
  const x = x0 + Math.sin(t) * xRadius,
    z = z0 + Math.cos(t) * zRadius
  return [x, level(x, z) + h, z]
}
// Annular cross sections follow the actual grade so the uphill curb never sinks.
// Reverse the direction on inner vertical faces by reversing the profile points.
function sweep(mat: Mat, profile: number[][], start = -pi, stop = pi, n = 80, tint = 1) {
  const g = new T.PlaneGeometry(1, 1, n, profile.length - 1)
  const p = g.getAttribute('position')
  profile.forEach(([rx, rz, y], row) => {
    for (let i = 0; i <= n; i++)
      p.setXYZ(row * (n + 1) + i, ...polar(start + ((stop - start) * i) / n, rx, rz, y))
  })
  g.computeVertexNormals()
  add(g, mat, [0, 0, 0], tint, mat === m.street ? 5.2 : 2.34)
}

function circle() {
  sweep(
    m.street,
    [
      [3.541, 4.103, 0.046],
      [5.326, 6.253, 0.047],
      [7.26, 8.606, 0.05],
      [9.926, 11.287, 0.056],
    ],
    -pi,
    pi,
    84,
    0.56,
  )
  const walkStart = -1.996,
    walkEnd = 2.675
  sweep(
    m.cast,
    [
      [9.92, 11.281, 0.084],
      [11.141, 12.437, 0.092],
      [12.85, 14.435, 0.094],
    ],
    walkStart,
    walkEnd,
    76,
  )
  sweep(
    m.cast,
    [
      [12.85, 14.435, 0.094],
      [12.858, 14.439, -0.026],
    ],
    walkStart,
    walkEnd,
    76,
    0.791,
  )
  sweep(
    m.stone,
    [
      [9.829, 11.182, 0.016],
      [9.829, 11.182, 0.106],
      [9.884, 11.237, 0.131],
      [10.077, 11.43, 0.131],
      [10.084, 11.435, 0.078],
    ],
    walkStart,
    walkEnd,
    76,
  )
  sweep(
    m.lawn,
    [
      [0.005, 0.005, 0.158],
      [1.546, 1.701, 0.161],
      [3.462, 4.026, 0.151],
    ],
    -pi,
    pi,
    52,
    1.125,
  )
  sweep(
    m.stone,
    [
      [3.409, 3.974, 0.114],
      [3.427, 3.996, 0.187],
      [3.564, 4.142, 0.187],
      [3.61, 4.17, 0.145],
      [3.61, 4.17, 0.028],
    ],
    -pi,
    pi,
    60,
  )
  for (let i = 1; i < 23; i++) {
    const a = walkStart + (i * (walkEnd - walkStart)) / 23
    rail(m.cast, polar(a, 10.078, 11.424, 0.094), polar(a, 12.839, 14.428, 0.094), 0.009, 0.009, 4, 0.443)
  }
  for (const a of [1.967, -0.756]) {
    const [x, y, z] = polar(a, 9.543, 10.875, 0.069)
    const grate = new T.BoxGeometry(0.857, 0.023, 0.359).rotateY(a)
    const p = grate.getAttribute('position')
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + level(x + p.getX(i), z + p.getZ(i)) - level(x, z))
    grate.computeVertexNormals()
    add(grate, iron, [x, y, z])
    for (let j = -5; j <= 5; j++) {
      const u = x + Math.cos(a) * j * 0.069,
        v = z - Math.sin(a) * j * 0.069
      box(m.cast, u, level(u, v) + 0.087, v, 0.026, 0.017, 0.344, 0, 0.45, a)
    }
  }
}

function atlas() {
  const canvas = document.createElement('canvas')
  const c = atlasContext(canvas, 2048, 1024)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = '#baa57e'
  c.fillRect(0, 0, 1024, 1024)
  c.save()
  c.translate(512, 512)
  c.fillStyle = c.strokeStyle = '#343b33'
  for (const [r, w] of [
    [494, 12],
    [459, 5],
    [333, 6],
    [276, 3],
    [88, 7],
    [74, 3],
  ]) {
    c.lineWidth = w
    c.beginPath()
    c.arc(0, 0, r, 0, pi * 2)
    c.stroke()
  }
  // Horizontal dial at Bloomington latitude. Hour lines project from the
  // southern end of the style. The noon line faces grid north.
  for (let i = -26; i <= 26; i++) {
    const h = (i * pi) / 48
    const a = Math.atan2(Math.sin((39.167 * pi) / 180) * Math.sin(h), Math.cos(h))
    c.save()
    c.rotate(a)
    const w = i % 4 ? 3 : 8
    c.fillRect(-w / 2, -458, w, i % 4 ? 18 : 37)
    if (!(i % 4)) {
      c.font = 'bold 48px Georgia, serif'
      c.fillText(
        ['VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'I', 'II', 'III', 'IV', 'V', 'VI'][i / 4 + 6],
        0,
        -380,
      )
      c.fillRect(-2, -333, 4, 239)
    }
    c.restore()
  }
  c.font = 'bold 41px Georgia, serif'
  c.fillText('KLOPSCH', 0, 167)
  c.font = '30px Georgia, serif'
  c.fillText('S U N D I A L', 0, 217)
  c.font = 'bold 47px Georgia, serif'
  c.fillText('1868', 0, 390)
  c.restore()
  const words = [
    ['Dunn’s Woods', 'OLD CRESCENT'],
    ['Maxwell Hall', 'INDIANA UNIVERSITY'],
    ['Student Building', 'INDIANA UNIVERSITY'],
    ['Rose Well House', 'OLD CRESCENT   →'],
  ]
  for (let i = 0; i < 4; i++) {
    const y = i * 256
    c.fillStyle = '#5a3026'
    c.fillRect(1024, y, 1024, 256)
    c.strokeStyle = c.fillStyle = '#fff1d3'
    c.lineWidth = 3
    c.strokeRect(1046, y + 16, 980, 224)
    c.font = 'bold 94px Georgia, serif'
    c.fillText(words[i][0], 1536, y + 95, 922)
    c.font = '39px Georgia, serif'
    c.fillText(words[i][1], 1536, y + 188, 875)
  }
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 8
  const mat = material(0xffffff, '', 0.66, 0.095)
  mat.map = texture
  return mat
}

// Klopsch Sundial. IU Archives P0025871 records the open triangular style,
// simple limestone stem, circular iron fence and two colors of bedding flowers.
// https://digitalcollections.iu.edu/concern/images/vx023h12d?locale=en
function dial(mat: Mat) {
  const x = dialX,
    z = dialZ,
    y = level(x, z) + 0.166
  const stack = (a: number, b: number, r: number, R: number, n: number, mat: Mat) => {
    rail(mat, [x, y + a, z], [x, y + b, z], r, R, n)
  }
  stack(-0.074, 0.058, 1.258, 1.258, 48, m.earth)
  stack(0.045, 0.183, 0.492, 0.488, 8, m.cast)
  stack(0.168, 0.226, 0.432, 0.382, 8, m.stone)
  stack(0.214, 1.017, 0.345, 0.314, 8, m.stone)
  stack(1.008, 1.095, 0.335, 0.441, 8, m.stone)
  stack(1.087, 1.214, 0.465, 0.465, 16, m.stone)
  stack(1.214, 1.235, 0.351, 0.343, 48, m.brass)
  const g = new T.CircleGeometry(0.336, 48).rotateX(-pi / 2)
  const uv = g.getAttribute('uv')
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 0.495 + 0.002)
  add(g, mat, [x, y + 1.237, z], 1, 1, false)
  const h = 0.221 * Math.tan((39.167 * pi) / 180)
  for (const [a, b] of [
    [0, 1],
    [0, 2],
    [1, 2],
  ]) {
    const pts: Point[] = [
      [x, y + 1.248, z],
      [x, y + 1.248, z - 0.221],
      [x, y + 1.248 + h, z - 0.221],
    ]
    rail(green, pts[a], pts[b], 0.019, 0.019, 6)
  }
  for (const h of [0.116, 1.129])
    add(new T.TorusGeometry(1.273, 0.014, 5, 52).rotateX(pi / 2), iron, [x, y + h, z])
  for (let i = 0; i < 49; i++) {
    const a = (i * 2 * pi) / 49,
      u = x + Math.sin(a) * 1.273,
      v = z + Math.cos(a) * 1.273
    rail(iron, [u, y + 0.037, v], [u, y + 1.249, v], 0.012, 0.009, 5)
    rail(iron, [u, y + 1.248, v], [u, y + 1.312, v], 0.016, 0.002, 5)
  }
  const rand = randomSource(1232)
  const leaf = material(0x376729, 'ground'),
    blossom = material(0xc63264)
  for (let i = 0; i < 96; i++) {
    const a = i * 2.4,
      d = 0.526 + 0.612 * rand(),
      u = x + Math.cos(a) * d,
      v = z + Math.sin(a) * d
    const height = 0.182 + rand() * 0.117
    add(
      new T.IcosahedronGeometry(0.154).scale(1, 1.128, 1).rotateY(a),
      leaf,
      [u, y + height - 0.057, v],
      0.71 + rand() * 0.78,
    )
    for (let j = 0; j < 3; j++)
      add(
        new T.IcosahedronGeometry(0.047).scale(1.22, 0.661, 1).rotateX(rand() * 0.614),
        rand() > 0.27 ? blossom : m.white,
        [u + 0.096 * Math.cos(j * 2.097), y + height + 0.074 + rand() * 0.029, v + 0.09 * Math.sin(j * 2.097)],
        1.07 + rand() * 0.24,
      )
  }
}
function lamp(x: number, z: number) {
  const y = level(x, z)
  const path = [
    [0.217, -0.156],
    [0.217, 0.086],
    [0.197, 0.148],
    [0.165, 0.164],
    [0.141, 0.651],
    [0.163, 0.69],
    [0.137, 0.736],
    [0.112, 0.743],
    [0.086, 0.858],
    [0.065, 3.791],
    [0.096, 3.819],
    [0.084, 3.924],
    [0.176, 3.984],
  ]
  add(
    new T.LatheGeometry(
      path.map(([a, b]) => new T.Vector2(a, b)),
      9,
    ),
    green,
    [x, y, z],
  )
  rail(m.lamp, [x, y + 3.977, z], [x, y + 4.511, z], 0.17, 0.246, 6, 1.448)
  rail(green, [x, y + 4.507, z], [x, y + 4.571, z], 0.279, 0.269, 6)
  rail(green, [x, y + 4.57, z], [x, y + 4.722, z], 0.27, 0.041, 6)
  rail(green, [x, y + 4.719, z], [x, y + 4.806, z], 0.047, 0.01, 8)
  for (let i = 0; i < 6; i++) {
    const a = (i * pi) / 3,
      u = Math.sin(a),
      v = Math.cos(a)
    rail(
      green,
      [x + u * 0.173, y + 3.961, z + v * 0.173],
      [x + u * 0.249, y + 4.515, z + v * 0.249],
      0.016,
      0.016,
      4,
    )
  }
}
function marker(x: number, z: number, a: number, i: number, mat: Mat) {
  const y = level(x, z)
  for (const s of [-1, 1])
    box(iron, x + 0.776 * Math.cos(a) * s, y + 0.498, z - 0.776 * Math.sin(a) * s, 0.054, 1.315, 0.062, 0, 1, a)
  box(oak, x, y, 0.0 + z, 1.844, 0.091, 0.115, 0, 0.9, a)
  box(iron, x, y + 0.899, z, 1.806, 0.474, 0.104, 0, 1, a)
  const face = new T.PlaneGeometry(1.776, 0.444).rotateY(a),
    uv = face.getAttribute('uv')
  for (let k = 0; k < uv.count; k++)
    uv.setXY(k, 0.503 + uv.getX(k) * 0.494, 0.7515 - 0.25 * i + 0.247 * uv.getY(k))
  add(face, mat, [x + Math.sin(a) * 0.054, y + 0.899, z + Math.cos(a) * 0.054], 1, 1, false)
}
export function seat(x: number, z: number, a: number) {
  const y = level(x, z)
  const pt = (u: number, h: number, v: number): Point => [
    x + Math.cos(a) * u + Math.sin(a) * v,
    y + h,
    z + Math.cos(a) * v - Math.sin(a) * u,
  ]
  for (const u of [-0.718, 0.718]) {
    for (const v of [-0.18, 0.18]) {
      box(green, ...pt(u, 0.052, v), 0.12, 0.099, 0.147, 0, 1, a)
      rail(green, pt(u, -0.086, v), pt(u, 0.411, v * 0.843), 0.042, 0.029, 6)
    }
    rail(green, pt(u, 0.41, 0.218), pt(u, 0.41, -0.215), 0.034, 0.034, 6)
    rail(green, pt(u, 0.416, -0.187), pt(u, 0.94, -0.34), 0.042, 0.028, 7)
    const curve = new T.CatmullRomCurve3([
      new T.Vector3(...pt(u, 0.412, 0.148)),
      new T.Vector3(...pt(u, 0.619, 0.186)),
      new T.Vector3(...pt(u, 0.684, 0.097)),
      new T.Vector3(...pt(u, 0.663, -0.229)),
    ])
    add(new T.TubeGeometry(curve, 7, 0.024, 5), green)
  }
  for (let k = 0; k < 6; k++) {
    box(oak, ...pt(0, 0.451, k * 0.078 - 0.179), 1.858, 0.042, 0.069, 0, 1 - 0.04 * (k % 3), a)
    add(
      new T.BoxGeometry(1.858, 0.071, 0.036).rotateX(-0.275).rotateY(a),
      oak,
      pt(0, 0.52 + k * 0.078, -0.188 - k * 0.022),
      1.065 - 0.038 * k,
    )
  }
  box(m.brass, ...pt(0, 0.827, -0.24), 0.26, 0.054, 0.011, 0, 1, a)
}

// Verify the whole footprint, including the two ends of a bench, at the
// junctions where the newly traced paths cross the original OSM network.
function verge(x: number, z: number, clearance: number, half = 0, a = 0) {
  for (const k of half ? [-1, 0, 1] : [0]) {
    const u = x + Math.cos(a) * half * k,
      v = z - Math.sin(a) * half * k
    const d = districts.get(cell(u, v))
    if (!d || !freeVerge(u, v, d.roads, clearance) || d.obstacles.some((p) => inside(u, v, p))) return false
    if (Math.hypot((u - x0) * 1.11, v - z0) < 14.89 + clearance) return false
  }
  return true
}
export function crescentSeats() {
  return [
    [36.3, -4.447, 0.133],
    [36.718, 9.638, -2.662],
    [48.65, -22.48, 2.966],
    [52.637, -1.276, -3.01],
    [68.33, -24.077, -0.632],
    [85.617, -11.112, 2.757],
    [90.616, -22.176, 1.569],
    [98.98, -3.734, pi],
    [107.3, 6.617, 0.859],
    [122.921, -14.991, -pi / 2],
    [135.581, -4.932, pi],
    [150.856, -17.664, pi / 2],
    [156.927, -17.367, -pi / 2],
    [162.3, -11.642, 0.009],
  ].filter(([x, z, a]) => verge(x, z, 0.604, 0.94, a))
}
export function crescent() {
  const signs = atlas()
  circle()
  dial(signs)
  for (const [x, z] of [
    [31.7, -3.87],
    [42.14, -20.78],
    [46.45, 0.148],
    [48.721, 15.811],
    [56.64, -9.259],
    [63.52, -34.287],
    [70.42, -3.078],
    [75.358, -20.243],
    [83.94, 27.277],
    [90.198, -3.553],
    [97.24, -15.708],
    [96.65, 9.313],
    [112.688, -15.23],
    [113.48, -3.596],
    [122.875, -29.744],
    [128.69, 23.113],
    [140.047, -12.885],
    [151.246, -24.79],
    [156.681, -6.102],
    [148.569, 10.36],
    [168.446, -17.298],
    [171.815, -39.98],
  ])
    if (verge(x, z, 0.442)) lamp(x, z)
  for (const [x, z, a] of crescentSeats()) seat(x, z, a)
  for (const [x, z, a, i] of [
    [39.106, 1.487, -3.017, 0],
    [150.417, -33.91, 0.261, 1],
    [99.47, -37.24, 0, 2],
    [158.456, -11.497, 0, 3],
  ])
    if (verge(x, z, 0.426, 0.963, a)) marker(x, z, a, i, signs)
}
