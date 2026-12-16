// Von Lee, 517 E Kirkwood. West is left when looking at the storefront.
// The orthophoto and the elevation references are recorded in docs/vonlee.md.
import * as T from 'three/webgpu'
import { m, material, add, rail, box, finish, type Mat, type Point } from './builder'
import { level, randomSource } from './site'
import { frontWall } from './innovatesWalk'

export const vonView = [-73, 6.8, 327, 14]
export const doorX = -83.211,
  doorZ = -11.52
export const threshold = () => level(doorX, doorZ) + 0.297
const ox = -78.575,
  oz = -10.34
const halfPi = Math.PI / 2
const crimson = material(0xa11737, '', 0.43, 0.12)
const mint = material(0x9bc9c4, '', 0.53, 0.16)
const chrome = material(0xc9c1b6, '', 0.37, 0.53)
const slate = material(0x929797, '', 0.76)
const enamel = material(0xeeb255, '', 0.45, 0.25)
const light = material(0xfff9d9, '', 0.2)
const glazing = material(0x596c72, '', 0.089, 0.6)
glazing.envMapIntensity = 1.36

// Local (0,0,0) is at the foot of the original theater's entrance.
export function vonLee(scene: T.Scene) {
  const first = scene.children.length
  const oy = level(ox, oz),
    rng = randomSource(517)
  const pos = (x: number, y: number, z: number): Point => [ox + x, oy + y, oz + z]
  const b = (
    mat: Mat,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    bevel = 0,
    tint = 1,
    spin = 0,
  ) => box(mat, ...pos(x, y, z), w, h, d, bevel, tint, spin, mat === m.red ? 3.12 : 1.76)
  const rod = (mat: Mat, p: Point, q: Point, r: number, end = r, n = 10) =>
    rail(mat, pos(...p), pos(...q), r, end, n)
  const sheet = (shape: T.Shape, depth: number, mat: Mat, x: number, y: number, z: number, rotation = 0) =>
    add(
      new T.ExtrudeGeometry(shape, { depth, steps: 1, bevelEnabled: false, curveSegments: 18 }).rotateY(
        rotation,
      ),
      mat,
      pos(x, y, z),
    )
  const diagonal = (
    mat: Mat,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    slope: number,
  ) => add(new T.BoxGeometry(w, h, d).rotateZ(slope), mat, pos(x, y, z))

  // Shared decal atlas for two-sided blade lettering, street-level placards
  // and store names. No remote image loading or photographs in the game.
  const atlas = document.createElement('canvas')
  atlas.width = 2048
  atlas.height = 1280
  const ctx = atlas.getContext('2d')!
  const decal = material(0xffffff, '', 0.48)
  decal.map = new T.CanvasTexture(atlas)
  decal.map.colorSpace = T.SRGBColorSpace
  decal.map.anisotropy = 8
  decal.alphaTest = 0.43
  const sign = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    a: number,
    u: number,
    v: number,
    W: number,
    H: number,
  ) => {
    const g = new T.PlaneGeometry(w, h).rotateY(a),
      uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, (u + uv.getX(i) * W) / atlas.width, 1 - (v + (1 - uv.getY(i)) * H) / atlas.height)
    add(g, decal, pos(x, y, z), 1, 1, false)
  }
  const label = (s: string, x: number, y: number, size: number, color: string, w: number) => {
    ctx.font = '900 ' + size + 'px Arial, sans-serif'
    ctx.fillStyle = color
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(s, x, y, w)
  }
  // Script neon, with a dark mounting channel and raised specular strip.
  ctx.save()
  ctx.scale(1.23, 1.15)
  ctx.translate(6, 12)
  const script = new Path2D(
    'M26 41 H149 C115 65 20 207 82 207 C140 207 240 38 193 28 C171 26 172 58 180 68 M290 122 C283 92 224 119 218 173 S272 211 289 149 C299 111 270 121 274 144 S309 166 335 119 L295 203 C332 144 390 82 378 127 L353 183 Q347 219 399 164 M610 73 C659 19 606 -3 563 36 C518 79 490 213 422 211 C373 211 407 170 444 182 C500 191 547 229 593 210 M587 166 C654 164 650 90 609 117 C581 138 560 213 604 208 C626 207 640 187 655 163 C719 160 715 88 678 116 C638 144 631 260 735 172',
  )
  ctx.lineJoin = ctx.lineCap = 'round'
  for (const [color, width] of [
    ['#311721', 26],
    ['#aaa9a0', 19],
    ['#fff6e5', 12],
  ] as const) {
    ctx.lineWidth = width
    ctx.strokeStyle = color
    ctx.stroke(script)
  }
  ctx.restore()
  label('IU', 1536, 70, 120, '#f4f5e9', 155)
  label('INNOVATES', 1536, 205, 98, '#f4f5e9', 750)
  ctx.fillStyle = '#512d1b'
  ctx.strokeStyle = '#f8b824'
  ctx.lineWidth = 26
  ctx.beginPath()
  ctx.ellipse(508, 575, 482, 218, 0, 0, 2 * Math.PI)
  ctx.fill()
  ctx.stroke()
  label('noodles', 508, 538, 226, '#fff9df', 805)
  label('& company', 508, 688, 100, '#f79e3a', 657)
  ctx.fillStyle = '#221919'
  ctx.strokeStyle = '#e8b170'
  ctx.lineWidth = 12
  ctx.beginPath()
  ctx.roundRect(1036, 400, 1000, 324, 100)
  ctx.fill()
  ctx.stroke()
  ctx.font = 'italic 900 148px Georgia'
  ctx.fillStyle = '#f8c842'
  ctx.fillText('POTBELLY', 1361, 563, 563)
  label('SANDWICH', 1820, 518, 76, '#fff8e4', 350)
  label('SHOP', 1820, 606, 76, '#fff8e4', 308)
  label('517 E. KIRKWOOD', 512, 918, 110, '#fff8ed', 960)
  label('SANDWICHES', 1536, 918, 118, '#ffedc1', 920)
  // Poster cases flank the arch in the historic photo. The contemporary
  // print designs are original and occupy a narrow strip of the same atlas.
  for (let i = 0; i < 2; i++) {
    ctx.save()
    ctx.translate(i * 420 + 12, 1260)
    ctx.rotate(-Math.PI / 2)
    ctx.fillStyle = i ? '#8e2530' : '#b5d9d7'
    ctx.fillRect(0, 0, 224, 396)
    ctx.fillStyle = i ? '#c78c45' : '#fff1d9'
    ctx.beginPath()
    ctx.arc(112, 201, 93, 0, 2 * Math.PI)
    ctx.fill()
    ctx.strokeStyle = i ? '#fff1d9' : '#bc6439'
    ctx.lineWidth = 7
    for (let k = 0; k < 5; k++) {
      ctx.beginPath()
      ctx.moveTo(64, 144 + k * 24)
      ctx.bezierCurveTo(142, 92 + k * 24, 85, 209 + k * 24, 160, 158 + k * 24)
      ctx.stroke()
    }
    const color = i ? '#fff2cc' : '#3a3a30'
    label(i ? 'KIRKWOOD' : 'NOODLES', 112, 51, 40, color, 197)
    label(i ? 'BLOOMINGTON' : '& COMPANY', 112, 340, 29, color, 194)
    ctx.restore()
  }
  decal.map.needsUpdate = true

  // Chamber behind the mansard and the foot of the ground floor.
  b(m.red, -6.175, 6.35, -23.6, 19, 14.3, 32.1)
  b(m.stone, -6.175, 13.55, -23.6, 19.08, 0.14, 32.2, 0.018)
  b(m.red, -6.175, 4.1, -6.83, 19, 9.75, 1.52)
  const bays = [
    [-10.77, 9.75, -6.07],
    [-4.64, 2.5, -6.87],
    [-0.06, 6.75, -6.07],
  ]
  const arch = (width: number, h: number, rise: number) => {
    const s = new T.Shape()
    s.moveTo(-width / 2, 0)
    s.lineTo(-width / 2, h)
    s.quadraticCurveTo(0, h + 2 * rise, width / 2, h)
    s.lineTo(width / 2, 0)
    s.closePath()
    return s
  }
  for (const [x, w, z] of bays) {
    const pitch = -Math.atan2(1.58, 4.42)
    // Tile courses follow the pitched wall. Thin overlaps pick up sunlight.
    const count = Math.round(w / 0.4)
    add(new T.BoxGeometry(w, 4.72, 0.12).rotateX(pitch), m.iron, pos(x, 11.11, z - 0.66))
    for (let j = 0; j < 21; j++) {
      for (let i = 0; i < count + (j % 2); i++) {
        const partial = j % 2 && (i === 0 || i === count)
        const W = (w / count) * (partial ? 0.5 : 1)
        const a = (j + 0.5) / 21
        const X = x - w / 2 + ((i + 0.5 - (j % 2) * 0.5 + (partial ? (i === 0 ? 0.25 : -0.25) : 0)) * w) / count
        add(
          new T.BoxGeometry(W - 0.006, 0.221, 0.048).rotateX(pitch - 0.034),
          slate,
          pos(X, 8.9 + 4.42 * a, z + 0.225 - 1.58 * a),
          0.64 + rng() * 0.61,
        )
      }
    }
    b(m.iron, x, 8.87, z + 0.066, w, 0.078, 0.39)
    b(m.iron, x, 13.33, z - 1.348, w, 0.085, 0.29)
    for (const u of [x - w / 2, x + w / 2]) {
      b(m.red, u, 6.93, z + 0.14, 0.265, 7, 0.49)
      b(m.stone, u, 10.43, z + 0.19, 0.355, 0.104, 0.61, 0.009)
      add(new T.BoxGeometry(0.317, 3.47, 0.46).rotateX(pitch), m.stone, pos(u, 12.05, z - 0.695))
    }
    for (const a of w > 8 ? [x - 2.27, x + 2.27] : [x]) {
      const width = w > 8 ? 3.56 : w > 4 ? 3.98 : 1.54,
        n = w < 4 ? 1 : 3
      const H = 2.14,
        h = 9.32
      sheet(arch(width, H, 0.41), 0.98, m.stone, a, h, z - 0.8)
      sheet(arch(width - 0.29, H - 0.235, 0.39), 0.054, glazing, a, h + 0.123, z + 0.168)
      b(m.stone, a, h, z + 0.14, width + 0.17, 0.12, 0.32, 0.011)
      for (let i = 0; i < n; i++) {
        const u = a + ((i - (n - 1) / 2) * (width - 0.22)) / n
        const drop = 0.38 + rng() * 0.77
        b(slate, u, h + 1.92 - drop / 2, z + 0.228, (width - 0.39) / n, drop, 0.012, 0, 0.23 + rng() * 0.3)
        b(m.iron, u, h + 1.92 - drop, z + 0.248, (width - 0.39) / n, 0.033, 0.037)
        b(m.iron, u, h + 2.03, z + 0.24, 0.023, 0.43, 0.037)
        if (i) b(m.stone, u - (width - 0.22) / (2 * n), h + 1.2, z + 0.228, 0.145, 2.29, 0.139)
      }
      b(m.iron, a, h + 1.88, z + 0.235, width - 0.22, 0.046, 0.067)
      b(m.stone, a, 6.95, z + 0.084, width, 2.85, 0.18, 0.01)
      b(glazing, a, 6.933, z + 0.165, width - 0.43, 2.36, 0.066)
      for (let i = 1; i < n; i++)
        b(m.iron, a + (i / n - 0.5) * (width - 0.4), 6.95, z + 0.229, 0.062, 2.4, 0.11)
      b(m.iron, a, 7.64, z + 0.226, width - 0.41, 0.071, 0.09)
    }
  }
  for (const z of [-12.4, -21.2, -31.8]) {
    b(m.stone, 3.33, 7.48, z, 0.175, 7.34, 5.37)
    for (const y of [5.73, 9.3]) {
      b(glazing, 3.43, y, z, 0.114, 3.13, 4.92)
      for (let k = -1; k <= 1; k++) b(m.stone, 3.515, y, z + 1.22 * k, 0.17, 3.18, 0.156)
      b(m.iron, 3.51, y + 0.81, z, 0.08, 0.07, 4.95)
    }
  }
  b(m.red, 3.21, 1.71, -21, 0.23, 4.7, 35.55)
  b(m.stone, 3.26, 4.06, -22.65, 0.42, 0.15, 32.35, 0.014)
  // Front vestibules. Each pull, kick plate, jamb and transom has depth.
  const foot = (x: number, z: number) => level(ox + x, oz + z) - oy
  function entry(x: number, z: number, w: number, double: boolean) {
    const y = double ? foot(x, z) : threshold() - oy,
      n = double ? 2 : 1
    b(m.stone, x, y + 1.59, z, w + 0.36, 3.36, 0.21, 0.02)
    b(glazing, x, y + 1.55, z + 0.119, w, 3.13, 0.086)
    for (let i = 0; i <= n; i++) b(m.iron, x + (i / n - 0.5) * w, y + 1.6, z + 0.166, 0.075, 3.18, 0.118)
    for (const h of [0.08, 2.22, 2.46, 3.104]) b(m.iron, x, y + h, z + 0.166, w, 0.094, 0.123)
    b(chrome, x, y + 0.16, z + 0.225, w - 0.08, 0.21, 0.012)
    for (const side of [-1, 1]) {
      b(chrome, x + side * (w / 2 - 0.061), y + 1.17, z + 0.229, 0.014, 2.05, 0.014)
      for (const height of [0.361, 1.97])
        rod(
          chrome,
          [x + (side * w) / 2, y + height - 0.062, z + 0.237],
          [x + (side * w) / 2, y + height + 0.062, z + 0.237],
          0.019,
        )
    }
    b(m.iron, x, y + 0.017, z + 0.218, w + 0.125, 0.052, 0.183, 0.008)
    for (let i = 0; i < n; i++) {
      const u = x + (double ? (i ? 0.105 : -0.105) : -0.42 * w)
      b(m.brass, u, y + 1.07, z + 0.247, 0.092, 0.461, 0.037, 0.012)
      rod(chrome, [u, y + 0.91, z + 0.305], [u, y + 1.23, z + 0.305], 0.023)
      for (const h of [0.91, 1.23]) rod(chrome, [u, y + h, z + 0.257], [u, y + h, z + 0.306], 0.022)
    }
  }
  // Shallow west wing and second-floor café terrace.
  const west = -10.77,
    deck = foot(west, -1.36)
  b(m.red, west, deck + 2.42, -3.74, 9.81, 6.23, 4.8)
  for (const h of [0.11, 3.34, 4.99, 5.49]) b(m.stone, west, deck + h, -1.331, 9.84, 0.199, 0.356, 0.018)
  for (const side of [-1, 1]) {
    const x = west + side * 3.01
    b(m.stone, x, deck + 1.81, -1.289, 2.94, 3.02, 0.19)
    b(glazing, x, deck + 1.81, -1.145, 2.65, 2.856, 0.14)
    for (const i of [-1, 1]) b(m.iron, x + 0.505 * i, deck + 1.81, -1.045, 0.066, 2.84, 0.104)
    b(m.iron, x, deck + 2.579, -1.045, 2.72, 0.091, 0.099)
    for (let j = 0; j < (side > 0 ? 9 : 5); j++) {
      b(slate, x, deck + 2.497 - j * 0.054, -1.065, 2.641, 0.047, 0.013, 0, 0.5 - j * 0.017)
    }
    for (const u of [-0.906, 0, 0.906]) {
      b(slate, x + u, deck + 0.751, -1.062, 0.774, 0.029, 0.01, 0, 0.48)
    }
    b(m.red, west + side * 4.527, deck + 5.61, -1.45, 0.784, 1.76, 0.81)
    b(m.stone, west + side * 4.527, deck + 6.5, -1.45, 0.924, 0.183, 0.91, 0.018)
    b(m.iron, west + side * 4.527, deck + 6.05, -3.58, 0.062, 0.069, 4.32)
    for (let j = 0; j < 18; j++)
      b(m.iron, west + side * 4.527, deck + 5.82, -1.89 - j * 0.226, 0.035, 0.51, 0.035)
  }
  entry(west, -1.31, 1.996, true)
  b(m.iron, west, deck + 2.991, -0.763, 9.07, 0.104, 1.29, 0.018)
  for (let i = 0; i < 5; i++) {
    const x = west + (i - 2) * 2.16
    rod(m.iron, [x, deck + 3.776, -1.24], [x, deck + 3.037, -0.144], 0.017)
  }
  for (const h of [5.58, 6.391]) b(m.iron, west, deck + h, -1.36, 8.74, 0.066, 0.067)
  for (let i = 0; i < 30; i++) {
    const a = west - 4.05 + i * 0.272
    for (const k of [-1, 1])
      rod(m.iron, [a - 0.131 * k, deck + 5.581, -1.36], [a + 0.132 * k, deck + 6.4, -1.36], 0.017, 0.017, 6)
  }
  sign(west + 1.81, deck + 4.26, -1.147, 3.59, 1.01, 0, 1024, 352, 1024, 444)
  // The university entrance is recessed into the narrow limestone bay.
  const sill = threshold() - oy
  b(m.rough, -4.61, 2.42, -3.78, 2.62, 6.1, 4.7, 0, 1.1)
  b(m.stone, -4.61, 5.414, -1.36, 2.67, 0.18, 0.31, 0.018)
  entry(-4.636, -1.41, 1.11, false)
  b(m.iron, -4.636, sill + 1.01, -1.16, 1.08, 0.1, 0.074)
  b(chrome, -4.636, sill + 1.01, -1.109, 0.77, 0.077, 0.043, 0.006)
  sign(-4.636, sill + 2.022, -1.183, 0.875, 0.172, 0, 0, 824, 1024, 188)
  sign(-4.636, sill + 1.608, -1.183, 0.578, 0.219, 0, 1024, 0, 1024, 320)
  b(m.iron, -5.56, sill + 1.08, -1.343, 0.092, 0.139, 0.084, 0.01)
  for (let i = 0; i < 2; i++)
    b(m.cast, -4.62, sill - 0.22 - i * 0.142, -0.855 + i * 0.176, 2.6, 0.44, 1.29 + i * 0.36, 0.015, 1.38)
  rod(m.iron, [-5.852, sill + 0.88, -1.38], [-5.852, sill + 0.88, -0.22], 0.024)
  rod(m.iron, [-5.852, sill + 0.88, -0.22], [-5.852, sill, -0.22], 0.024)
  // Bridge the exterior shell to the actual window plane behind the theater.
  const back = doorZ + frontWall - oz + 0.025
  b(m.red, 0, 2.31, (back - 6.1) / 2, 6.65, 6.69, 6.1 + back, 0, 1.24)
  // The opaque envelope is swapped for the cutaway only during an interior visit.
  finish(scene)
  const shell = scene.children.slice(first)
  // Keep the street and the marquee visible from the balcony.
  const pine = material(0x194e38, '', 0.94)
  for (const a of [-13.46, -8.31]) {
    const y = foot(a, 0.415)
    rod(m.iron, [a, y, 0.415], [a, y + 2.66, 0.415], 0.026)
    rod(m.iron, [a, y + 0.73, 0.415], [a, y + 0.79, 0.415], 0.61, 0.61, 28)
    for (let j = 0; j < 8; j++) {
      const side = (j * Math.PI) / 4
      const dx = Math.sin(side),
        dz = Math.cos(side)
      b(pine, a + dx * 1.17, y + 2.13, 0.415 + dz * 1.17, 0.967, 0.16, 0.024, 0, 0.9, side)
      if (j === 0 || j === 1 || j === 7)
        sign(a + dx * 1.19, y + 2.13, 0.415 + dz * 1.19, 0.757, 0.112, side, 1024, 824, 1024, 188)
      rod(m.iron, [a, y + 2.619, 0.415], [a + 1.154 * dx, y + 2.2, 0.415 + 1.154 * dz], 0.009)
    }
    add(new T.ConeGeometry(1.26, 0.465, 8, 1, false, Math.PI / 8), pine, pos(a, y + 2.437, 0.415))
    for (const h of [0.07, 0.88]) b(m.iron, a, y + h, 1.588, 3.67, 0.054, 0.052)
    for (let j = 0; j <= 8; j++) {
      const u = a - 1.81 + j * 0.452
      b(m.iron, u, y + 0.46, 1.588, 0.034, 0.92, 0.034)
      if (j)
        for (const d of [-1, 1])
          rod(
            m.iron,
            [u - 0.431, y + 0.48 - d * 0.385, 1.588 + d * 0.012],
            [u - 0.019, y + 0.48 + d * 0.385, 1.588 + d * 0.012],
            0.012,
          )
    }
  }
  // Keep the Kirkwood eave fixed. Fit the masonry and all four tiled slopes
  // outside the lounge glass, including the radius of the corner caps.
  b(m.red, 0, 2.31, back / 2, 6.65, 6.69, -back, 0, 1.24)
  b(m.cast, 0, 0.119, (back + 0.0165) / 2, 6.72, 0.652, 0.0165 - back)
  b(m.stone, 0, 5.757, (back + 0.07) / 2, 6.77, 0.382, 0.07 - back, 0.025)
  b(m.iron, 0, 5.95, (back + 0.1465) / 2, 6.96, 0.105, 0.1465 - back)
  const rearEave = back + 0.14,
    streetEave = 0.283,
    roofZ = (rearEave + streetEave) / 2,
    depthScale = (streetEave - rearEave) / (2 * 3.433)
  const hip = new T.CylinderGeometry(1.37, 4.84, 1.14, 4, 1, false, Math.PI / 4)
  add(hip.scale(1, 1, depthScale), m.roof, pos(0, 6.524, roofZ))
  for (let s = 0; s < 4; s++) {
    const theta = halfPi * s
    const hpos = (x: number, y: number, z: number): Point => [
      x * Math.cos(theta) + z * Math.sin(theta),
      y,
      roofZ + (x * -Math.sin(theta) + z * Math.cos(theta)) * depthScale,
    ]
    for (let i = -14; i <= 14; i++) {
      const a = i * 0.235,
        cut = Math.max(1.02, Math.abs(a))
      rod(m.roof, hpos(a, 5.956, 3.433), hpos(a, 5.956 + (3.433 - cut) * 0.475, cut), 0.089, 0.071, 8)
    }
    rod(m.roof, hpos(3.413, 5.975, 3.413), hpos(0.923, 7.138, 0.923), 0.123, 0.08)
  }
  sheet(arch(5.06, 3.17, 0.772), 0.167, m.stone, 0, 0.037, 0.005)
  sheet(arch(4.72, 2.99, 0.741), 0.048, glazing, 0, 0.066, 0.176)
  for (const a of [-1, 1]) {
    b(m.brass, 1.672 * a, 1.532, 0.23, 0.075, 2.97, 0.084)
    b(m.brass, 0.635 * a, 3.37, 0.23, 0.065, 0.744, 0.084)
    b(m.brass, 1.66 * a, 3.17, 0.23, 0.065, 0.423, 0.084)
  }
  for (const h of [0.203, 2.48, 3.01]) b(m.brass, 0, h, 0.238, 4.71, 0.081, 0.085)
  entry(0, 0.23, 1.99, true)
  for (const side of [-1, 1]) {
    const x = 2.895 * side
    b(m.iron, x, 1.661, 0.083, 0.732, 1.23, 0.144, 0.014)
    b(chrome, x, 1.661, 0.156, 0.675, 1.168, 0.018, 0.008)
    const poster = new T.PlaneGeometry(1.105, 0.628).rotateZ(-Math.PI / 2)
    const uv = poster.attributes.uv
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(
        i,
        ((side > 0 ? 432 : 12) + uv.getX(i) * 396) / atlas.width,
        1 - (1260 - uv.getY(i) * 224) / atlas.height,
      )
    }
    add(poster, decal, pos(x, 1.661, 0.173), 1, 1, false)
  }
  // Gable canopy with fascia, crest, paired cast iron posts and theater bulbs.
  const eave = 3.825
  b(m.stone, 0, eave, 0.001 + 2.598, 6.737, 0.154, 5.286)
  b(mint, 0, eave + 0.136, 2.6, 6.807, 0.184, 5.399, 0.013)
  b(enamel, 0, eave + 0.024, 2.6, 6.844, 0.048, 5.434)
  const triangle = new T.Shape([new T.Vector2(-3.358, 0), new T.Vector2(3.358, 0), new T.Vector2(0, 0.925)])
  sheet(triangle, 5.296, mint, 0, 4.016, -0.041)
  for (const a of [-1, 1]) {
    const x = a * 2.955,
      z = 4.48,
      g = foot(x, z)
    b(m.iron, x, g + 0.173, z, 0.364, 0.34, 0.364, 0.016)
    rod(m.iron, [x, g + 0.208, z], [x, 3.783, z], 0.103, 0.079, 16)
    for (const h of [0.34, 0.46, 3.196, 3.638])
      rod(m.iron, [x, h - 0.052, z], [x, h + 0.044, z], 0.131, 0.128, 16)
    for (const [dx, dz] of [
      [-a * 0.663, 0],
      [0, -0.676],
      [0, 0.61],
    ]) {
      const curve = new T.QuadraticBezierCurve3(
        new T.Vector3(x, 3.19, z),
        new T.Vector3(x + 0.71 * dx, 3.19, z + 0.71 * dz),
        new T.Vector3(x + dx, 3.771, z + dz),
      )
      add(new T.TubeGeometry(curve, 12, 0.031, 7, false), m.iron, pos(0, 0, 0))
    }
    const angle = -a * Math.atan2(0.925, 3.358)
    diagonal(crimson, a * 1.677, 4.495, 5.281, 3.544, 0.117, 0.095, angle)
    diagonal(m.roof, a * 1.677, 4.546, 2.61, 3.571, 0.107, 5.443, angle)
    b(crimson, a * 1.176, 4.292, 5.284, 0.116, 0.559, 0.103)
    for (let i = 0; i < 17; i++) {
      const u = (i + 0.5) / 17
      rod(
        m.roof,
        [a * u * 3.427, 5.039 - u * 0.933, -0.076],
        [a * u * 3.427, 5.039 - u * 0.933, 5.36],
        0.086,
        0.079,
      )
    }
  }
  b(crimson, 0, 4.073, 5.284, 6.472, 0.109, 0.107)
  sign(0, 4.469, 5.452, 2.32, 1.21, 0, 0, 335, 1024, 482)
  const bulb = (x: number, z: number) => {
    rod(m.iron, [x, 3.769, z], [x, 3.675, z], 0.036, 0.033, 7)
    add(new T.SphereGeometry(0.047, 8, 7), light, pos(x, 3.659, z))
  }
  for (let i = 0; i <= 21; i++) bulb(-3.25 + (i * 6.5) / 21, 5.163)
  for (const s of [-1, 1]) for (let i = 0; i < 16; i++) bulb(3.297 * s, 0.265 + i * 0.307)
  // The blade is perpendicular to the frontage. Both script faces read correctly.
  const blade = new T.Shape()
  blade.moveTo(-1.995, 0)
  blade.lineTo(1.995, 0)
  blade.lineTo(1.995, 1.158)
  blade.lineTo(-0.971, 1.158)
  blade.quadraticCurveTo(-1.995, 1.158, -1.995, 0)
  blade.closePath()
  for (const z of [1.063, 3.89]) b(m.iron, 0, 5.18, z, 0.138, 0.455, 0.142)
  sheet(blade, 0.306, crimson, -0.153, 5.309, 2.537, halfPi)
  b(mint, 0, 6.477, 2.076, 0.322, 0.119, 3.053, 0.043)
  b(enamel, 0, 6.589, 1.823, 0.31, 0.105, 2.547, 0.035)
  for (const s of [-1, 1]) {
    sign(0.161 * s, 5.838, 2.316, 3.36, 1.098, halfPi * s, 0, 0, 972, 308)
    rod(chrome, [0.153 * s, 5.33, 0.543], [0.153 * s, 5.33, 4.532], 0.019)
    rod(chrome, [0.153 * s, 5.33, 0.543], [0.153 * s, 6.454, 0.543], 0.019)
    rod(chrome, [0.153 * s, 6.454, 0.543], [0.153 * s, 6.454, 3.504], 0.019)
    const arc = new T.QuadraticBezierCurve3(
      new T.Vector3(0.153 * s, 5.33, 4.532),
      new T.Vector3(0.153 * s, 6.454, 4.532),
      new T.Vector3(0.153 * s, 6.454, 3.504),
    )
    add(new T.TubeGeometry(arc, 16, 0.019, 7, false), chrome, pos(0, 0, 0))
  }
  return shell
}
