// Herman B Wells Library. World axes and elevations are in metres.
// Survey and photographic references, including limitations, in docs/wells.md.
import * as T from 'three/webgpu'
import { add, box, m, material, rail, type Mat, type Point } from './builder'
import { level, randomSource } from './site'
import { spray, vegetation } from './canopy'

const pi = Math.PI
const marble = material(0xceb5aa, 'concrete', 0.67, 0, 0.26)
const bronze = material(0x634d37, '', 0.38, 0.51)
const steel = material(0xbfc3bb, '', 0.34, 0.54)
const green = material(0x22624c, '', 0.41, 0.29)
const warm = material(0xffecb8, '', 0.26)
warm.emissive.set(0xffd683)
warm.emissiveIntensity = 0.42

// Facing outward along local +Z, X runs to the viewer's right. Use
// quarter turns for all four sides of each tower and the podium.
function elevation(x: number, z: number, angle: number) {
  const cs = Math.cos(angle),
    sn = Math.sin(angle)
  const world = (u: number, y: number, out: number): Point => [
    x + u * cs + out * sn,
    y,
    z + out * cs - u * sn,
  ]
  function block(
    mat: Mat,
    u: number,
    y: number,
    out: number,
    w: number,
    h: number,
    d: number,
    tint = 1,
    bevel = 0,
  ) {
    box(mat, ...world(u, y, out), w, h, d, bevel, tint, angle, mat === m.stone ? 2.15 : 1.84)
  }
  return { world, block }
}

// The upper walls are not ordinary running bond. Individual panels have
// different numbers of stone courses, staggered at the module joints.
// Bake their returns and underside shading into tile-sized chunks instead
// of creating a scene object and material per stone.
function relief(w: number, y0: number, y1: number, at: Point, angle: number, random: () => number) {
  const cols = Math.round(w / 2.02),
    rows = Math.round((y1 - y0) / 1.77)
  const dx = w / cols,
    dy = (y1 - y0) / rows
  for (let top = 0; top < rows; top += 5)
    for (let left = 0; left < cols; left += 5) {
      const pos: number[] = [],
        shades: number[] = []
      function quad(a: Point, b: Point, c: Point, d: Point, tone: number) {
        pos.push(...a, ...b, ...c, ...a, ...c, ...d)
        for (let i = 0; i < 6; i++) shades.push(tone)
      }
      function stone(x0: number, x1: number, b: number, t: number) {
        const f = 0.047 + Math.floor(random() * 5) * 0.039
        const light = (0.869 + random() * 0.103) * (0.895 + f * 0.93)
        const a: Point = [x0, b, f],
          v: Point = [x1, b, f],
          c: Point = [x1, t, f],
          d: Point = [x0, t, f]
        const back: Point = [x0, b, 0],
          end: Point = [x1, b, 0],
          upper: Point = [x1, t, 0],
          start: Point = [x0, t, 0]
        quad(a, v, c, d, light)
        quad(back, a, d, start, light * 0.78)
        quad(v, end, upper, c, light * 0.81)
        quad(back, end, v, a, light * 0.48)
        quad(d, c, upper, start, light * 0.93)
      }
      for (let j = top; j < Math.min(rows, top + 5); j++)
        for (let i = left; i < Math.min(cols, left + 5); i++) {
          const a = -w / 2 + i * dx + 0.006,
            b = y0 + j * dy + 0.006
          const courses = 4 + Math.floor(random() * 3)
          const heights = Array.from({ length: courses }, () => 0.43 + random() * 1.12)
          const total = heights.reduce((s, h) => s + h, 0)
          let y = b
          for (const h of heights) {
            const next = y + (h / total) * dy
            const stop = a + dx - 0.012
            if (random() < 0.174) {
              const split = a + (0.28 + 0.44 * random()) * dx
              stone(a, split - 0.004, y, next - 0.012)
              stone(split + 0.006, stop, y, next - 0.012)
            } else stone(a, stop, y, next - 0.012)
            y = next
          }
        }
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(shades.length * 2), 2))
      g.rotateY(angle)
      g.computeVertexNormals()
      add(g, m.stone, at, 1, 2.48)
      const color = g.attributes.color
      for (let k = 0; k < shades.length; k++) color.setXYZ(k, shades[k], shades[k] * 0.986, shades[k] * 0.959)
    }
}

function tower(cx: number, cz: number, w: number, d: number, cap: number, random: () => number) {
  const bottom = 30.62,
    lo = bottom + 1.23,
    hi = cap - 1.35
  box(m.cast, cx, (cap + bottom) / 2, cz, w - 0.45, cap - bottom, d - 0.45, 0, 0.57)
  box(m.cast, cx, bottom + 0.048, cz, w, 0.096, d, 0, 0.84)
  box(m.cast, cx, cap + 0.039, cz, w, 0.078, d, 0, 0.87)
  for (let side = 0; side < 4; side++) {
    const angle = (pi / 2) * side
    const span = side % 2 ? d : w
    const center: Point = [cx + (Math.sin(angle) * w) / 2, 0, cz + (Math.cos(angle) * d) / 2]
    const { block } = elevation(center[0], center[2], angle)
    const edge = 1.46
    relief(
      span - 2 * edge,
      lo,
      hi,
      [center[0] - Math.sin(angle) * 0.233, 0, center[2] - Math.cos(angle) * 0.233],
      angle,
      random,
    )
    // Flush quoin panels and broad smooth top and bottom margins.
    for (const s of [-1, 1]) {
      const count = Math.round((hi - lo) / 2.05),
        h = (hi - lo) / count
      for (let k = 0; k < count; k++)
        block(
          m.stone,
          (s * (span - edge)) / 2,
          lo + (k + 0.5) * h,
          -0.147,
          edge,
          h - 0.008,
          0.296,
          0.972 + random() * 0.058,
        )
      const n = Math.round(span / 2.21)
      for (let i = 0; i < n; i++) {
        const x = -span / 2 + (span / n) * (i + 0.5)
        block(
          m.stone,
          x,
          s < 0 ? (bottom + lo) / 2 : (hi + cap) / 2,
          -0.155,
          span / n - 0.011,
          s < 0 ? 1.225 : 1.344,
          0.315,
          0.936 + random() * 0.083,
        )
      }
    }
    // A continuous recessed clerestory separates the stacks from the podium.
    const count = Math.round((span - 3.3) / 1.62),
      step = (span - 3.3) / count
    block(m.iron, 0, 29.7, -2.08, span - 3.2, 1.85, 0.29)
    for (let i = 0; i < count; i++) {
      const x = (i - (count - 1) / 2) * step
      block(m.pane, x, 29.72, -1.887, step - 0.08, 1.73, 0.1, 0.37 + random() * 0.32)
      block(m.stone, x - step / 2, 29.69, -1.705, i % 4 === 0 ? 0.61 : 0.272, 1.89, 0.74, 0.79)
    }
    block(m.stone, 0, 28.67, -0.568, span, 1.046, 1.135, 0.96)
    block(m.stone, 0, 29.214, -0.604, span, 0.054, 1.19, 0.812)
    block(m.cast, 0, cap + 0.26, -0.1, span, 0.418, 0.218, 0.92)
    block(m.white, 0, cap + 0.484, -0.1, span, 0.077, 0.275, 1.14)
  }
  box(m.cast, cx, 28.31, cz, w, 0.278, d, 0, 0.77)
  box(m.iron, cx, 29.27, cz, w - 4.05, 1.55, d - 4.05)
  // Roof lanterns, elevator overruns, vents, parapets and service paths.
  for (const s of [-1, 1]) {
    const x = cx + s * (w > 40 ? 19 : 8)
    box(m.cast, x, cap + 0.391, cz - 12, 7.82, 0.676, 3.97, 0, 0.74)
    box(m.iron, x, cap + 0.74, cz - 12, 7.53, 0.063, 3.62)
    for (let j = -3; j <= 3; j++) box(steel, x + j, cap + 0.788, cz - 12, 0.059, 0.05, 3.62)
  }
  if (w < 40) {
    box(m.cast, cx, cap + 0.824, cz + 26, 24.9, 1.51, 7.75)
    box(m.iron, cx, cap + 1.62, cz + 26, 25.23, 0.104, 7.97)
    for (let i = 0; i < 9; i++) box(steel, cx - 10 + i * 2.4, cap + 1.79, cz + 28, 0.845, 0.319, 0.56)
  }
}

// The podium follows the actual library outline, including the service
// wing, west reading room and the two deep entry recesses.
function bay(a: number, b: number, c: number, d: number, random: () => number, loading = false) {
  const width = Math.hypot(c - a, d - b)
  const yaw = Math.atan2(b - d, c - a)
  const { block } = elevation((a + c) / 2, (b + d) / 2, yaw)
  const count = Math.max(1, Math.round(width / 2.35)),
    step = width / count
  const sill = 20.64,
    top = 24.04
  block(m.cast, 0, 19.43, -2.358, width, 12.38, 1.236, 0.73)
  block(m.cast, 0, 24.024, -0.926, width, 0.206, 2.05, 0.727)
  for (let i = 0; i < count; i++) {
    const u = step * (i + 0.5) - width / 2
    const major = i % 4 === 0
    const tint = 0.884 + random() * 0.112
    block(m.stone, u, 24.982, -0.303, step - 0.01, 1.77, 0.655, tint)
    block(m.white, u, 25.93, -0.367, step - 0.01, 0.124, 0.754, 0.975)
    block(
      m.stone,
      u - step / 2 + 0.14,
      19.03,
      major ? -0.496 : -1.12,
      major ? 0.65 : 0.344,
      10.06,
      major ? 1.136 : 0.625,
      tint,
    )
    block(m.stone, u, 20.134, -1.28, step - 0.014, 1.123, 0.817, tint * 0.863)
    block(m.stone, u, 15.78, -1.382, step - 0.016, 3.31, 0.797, tint * 0.82)
    if (loading) {
      block(m.iron, u, 18.655, -1.04, step - 0.265, 2.7, 0.165, 0.9)
      for (let j = 0; j < 14; j++)
        block(steel, u, 17.386 + j * 0.195, -0.908, step - 0.37, 0.175, 0.164, 0.78)
    } else {
      block(m.pane, u + 0.148, 18.45, -1.237, step - 0.252, 2.18, 0.104, 0.5 + random() * 0.31)
    }
    const h = top - sill
    block(m.pane, u + 0.122, sill + h / 2, -1.245, step - 0.133, h, 0.105, 0.578 + random() * 0.352)
    block(bronze, u + 0.059, top - 0.485, -1.151, step - 0.304, 0.056, 0.078)
    block(m.white, u + 0.043, sill - 0.021, -0.985, step - 0.144, 0.105, 0.517, 0.92)
  }
}

function engraving() {
  const sheet = document.createElement('canvas')
  sheet.width = 2048
  sheet.height = 512
  const c = sheet.getContext('2d')!
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = '157px "Times New Roman", Georgia, serif'
  function inscription(text: string, y: number) {
    const w = c.measureText(text).width + 11 * (text.length - 1)
    let x = (sheet.width - w) / 2
    for (const char of text) {
      const l = c.measureText(char).width
      for (const [offset, color] of [
        [5, '#ebe0ce'],
        [-4, '#4e4234'],
        [0, '#86765e'],
      ] as const) {
        c.fillStyle = color
        c.fillText(char, x + offset + l / 2, y + offset)
      }
      x += l + 11
    }
  }
  inscription('HERMAN B WELLS', 165)
  inscription('LIBRARY', 359)
  const mat = material(0xffffff, '', 0.83)
  mat.map = new T.CanvasTexture(sheet)
  mat.map.colorSpace = T.SRGBColorSpace
  mat.map.anisotropy = 8
  mat.alphaTest = 0.4
  return mat
}

function vestibule(x: number, z: number, side: number, mat: Mat) {
  const angle = side > 0 ? 0 : pi
  const { block, world } = elevation(x, z, angle)
  const floor = level(x, z) + 0.116
  const lintel = floor + 3.61,
    upper = lintel + 1.99
  const width = 20.32
  // Soffit coffers, set-back bronze framing and paired glass doors.
  block(m.cast, 0, floor - 0.07, -2.67, width, 0.15, 6.5, 0.995)
  block(m.stone, 0, lintel + 0.198, -2.655, width, 0.402, 5.36, 0.814)
  block(m.cast, 0, (upper + lintel) / 2, -0.253, width, upper - lintel, 0.431, 0.711)
  for (let i = -4; i <= 4; i++) {
    block(
      m.stone,
      (i * width) / 9,
      lintel + 0.984,
      -0.116,
      width / 9 - 0.008,
      1.963,
      0.268,
      0.99 + 0.014 * Math.cos(i * 2.52),
    )
    block(m.white, (i * width) / 9, upper + 0.093, -0.162, width / 9 - 0.012, 0.18, 0.312, 0.853)
  }
  add(new T.PlaneGeometry(6.46, 1.52).rotateY(angle), mat, world(0, lintel + 1.012, 0.036), 1, 1, false)
  for (const s of [-1, 1]) {
    block(m.stone, s * 4.91, floor + 1.808, -1.17, 0.874, 3.615, 1.21, 0.931, 0.027)
    block(m.stone, s * 9.88, floor + 1.8, -2.811, 0.684, 3.67, 5.783, 0.845)
    block(m.stone, s * 8.92, floor + 1.8, -4.63, 2.445, 3.67, 0.646, 0.747)
    block(m.stone, s * 10.047, floor - 0.188, -2.936, 0.35, 0.502, 5.66, 0.914)
  }
  block(m.iron, 0, floor + 1.84, -5.101, 17.63, 3.76, 0.273)
  for (let i = -8; i <= 8; i++) {
    const u = i * 0.955,
      door = Math.abs(i) < 5
    block(m.pane, u, floor + 1.17, -4.864, 0.894, 2.28, 0.094, door ? 1.16 : 0.747)
    block(bronze, u - 0.475, floor + 1.72, -4.766, 0.077, 3.47, 0.168)
    block(m.pane, u, floor + 2.917, -4.85, 0.893, 1.023, 0.077, 0.872)
    if (door) {
      block(bronze, u, floor + 0.148, -4.74, 0.905, 0.283, 0.097)
      block(steel, u, floor + 1.066, -4.724, 0.904, 0.051, 0.044)
      const p = u + (i % 2 === 0 ? 0.336 : -0.336)
      rail(steel, world(p, floor + 0.921, -4.591), world(p, floor + 1.326, -4.591), 0.021)
      for (const h of [0.921, 1.326])
        rail(steel, world(p, floor + h, -4.591), world(p, floor + h, -4.727), 0.019)
    }
  }
  block(bronze, 0, floor + 2.341, -4.728, 16.22, 0.134, 0.182)
  block(bronze, 0, floor + 3.471, -4.712, 16.22, 0.091, 0.125)
  block(m.iron, 0, floor + 0.026, -3.848, 8.82, 0.031, 1.48)
  for (let j = 0; j < 4; j++)
    for (let i = -7; i <= 7; i++) {
      const u = i * 1.178,
        d = -0.561 - j * 1.029
      add(new T.CylinderGeometry(0.092, 0.092, 0.032, 10), bronze, world(u, lintel - 0.021, d))
      add(new T.CylinderGeometry(0.071, 0.071, 0.01, 10), warm, world(u, lintel - 0.039, d))
    }
  // South roof runs flat above the portico. North has a window ribbon.
  const h = 30.62 - upper - 0.159
  if (side > 0) {
    block(m.stone, 0, upper + 0.732, -0.412, width, 1.046, 0.805, 0.88)
    block(m.cast, 0, upper + 0.295, -5.604, width, 0.315, 10.72)
  } else {
    block(m.iron, 0, upper + h / 2, -1.238, width, h, 0.145)
    for (let j = 0; j < 13; j++) {
      const u = ((j - 6) * width) / 13
      block(m.pane, u, upper + h * 0.511, -0.971, width / 13 - 0.081, h * 0.81, 0.14, 0.62)
      block(m.stone, u - width / 26, upper + h * 0.5, -0.719, j % 3 ? 0.257 : 0.555, h, 0.612, 0.912)
    }
    block(m.stone, 0, upper + 0.524, -0.533, width, 0.716, 1.028, 0.952)
    block(m.stone, 0, 30.282, -0.583, width, 1.068, 1.168, 0.938)
  }
}

// Terrace paving is tessellated against the sampled ground, which drops
// several metres from the Tenth Street entrance to the arboretum side.
function terrace(x1: number, x2: number, z1: number, z2: number) {
  const w = x2 - x1,
    d = z2 - z1
  const g = new T.PlaneGeometry(w, d, Math.ceil(w / 1.35), Math.ceil(d / 1.35)).rotateX(-pi / 2)
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + (x1 + x2) / 2,
      z = pos.getZ(i) + (z1 + z2) / 2
    pos.setXYZ(i, x, level(x, z) + 0.067, z)
    g.attributes.uv.setXY(i, x / 9.6, -z / 9.6)
  }
  g.computeVertexNormals()
  add(g, m.paving, [0, 0, 0], 0.985, 9.6, false)
}

function staircase(x: number, start: number, end: number, w: number, count: number) {
  const q = (end - start) / count
  const at = (i: number) => start + i * q
  const y = (i: number) => level(x, at(i)) + 0.173
  // Treads follow the accessible terrain. Slightly overhang their risers.
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count
    const h = y(i + 1)
    box(marble, x, h - 0.377, at(i + 0.5), w, 0.752, Math.abs(q) + 0.003, 0, 0.82 + 0.117 * t)
    box(m.white, x, h - 0.023, at(i + 0.026), w + 0.006, 0.041, 0.064, 0, 0.916)
  }
  for (const offset of [-w / 2 + 0.124, 0, w / 2 - 0.124]) {
    const side = offset === 0 ? 1 : 0.92
    const post = (i: number): Point => [x + offset, y(i) + 0.934, at(i)]
    for (let i = 0; i <= count; i += count / 2) {
      rail(steel, [x + offset, y(i) - 0.154, at(i)], post(i), 0.031, 0.031, 8, side)
      if (i < count) rail(steel, post(i), post(i + count / 2), 0.032, 0.032, 9, side)
      const base = y(i) - (i === 0 ? 0.06 : 0.01)
      add(new T.CylinderGeometry(0.083, 0.089, 0.049, 10), steel, [x + offset, base, at(i)])
    }
  }
  for (const s of [-1, 1]) {
    const a = x + s * (w / 2 + 0.26)
    for (let k = 0; k < 3; k++) {
      const z = at(((k + 0.5) * count) / 3)
      const ground = level(a, z)
      box(m.stone, a, ground + 0.067, z, 0.475, 1.087, Math.abs(end - start) / 3 + 0.005, 0, 0.88)
      box(m.white, a, ground + 0.652, z, 0.532, 0.091, Math.abs(end - start) / 3 + 0.002)
    }
  }
}
function lamp(x: number, z: number) {
  const y = level(x, z) + 0.072
  function section(h: number, a: number, b: number, d: number, mat = green, n = 12) {
    add(new T.CylinderGeometry(a, b, d, n), mat, [x, y + h, z])
  }
  section(0.099, 0.173, 0.215, 0.198)
  section(0.375, 0.088, 0.144, 0.357)
  section(1.848, 0.049, 0.081, 2.737)
  for (const h of [0.631, 3.184, 3.325]) section(h, 0.094, 0.092, 0.044)
  section(3.278, 0.141, 0.07, 0.225)
  section(3.642, 0.217, 0.124, 0.521, warm, 8)
  section(3.943, 0.236, 0.247, 0.094)
  section(4.061, 0.061, 0.247, 0.175)
  section(4.186, 0.017, 0.064, 0.113)
  for (let k = 0; k < 8; k++) {
    const a = (k * pi) / 4,
      v = Math.cos(a),
      w = Math.sin(a)
    rail(
      green,
      [x + v * 0.125, y + 3.37, z + w * 0.125],
      [x + v * 0.22, y + 3.938, z + w * 0.22],
      0.014,
      0.011,
      5,
    )
  }
}

function table(x: number, z: number) {
  const y = level(x, z) + 0.046
  add(new T.CylinderGeometry(0.51, 0.49, 0.061, 28), m.iron, [x, y + 0.787, z])
  rail(m.iron, [x, y - 0.072, z], [x, y + 0.756, z], 0.08)
  for (const side of [-1, 1])
    for (const sign of [-1, 1]) {
      const a = (side * pi) / 4 + (sign * pi) / 2
      const { block, world } = elevation(x, z, a)
      rail(m.iron, world(0, y + 0.14, 0), world(0, y + 0.14, 0.779), 0.036)
      rail(m.iron, world(0, y + 0.14, 0.779), world(0, y + 0.446, 0.779), 0.035)
      block(m.iron, 0, y + 0.442, 0.755, 0.461, 0.053, 0.411)
      for (const s of [-1, 1])
        rail(m.iron, world(s * 0.18, y + 0.443, 0.924), world(s * 0.18, y + 0.773, 1.017), 0.018)
      for (let i = 0; i < 4; i++)
        block(m.iron, 0, y + 0.593 + i * 0.059, 0.975 + i * 0.014, 0.417, 0.04, 0.02)
    }
}
function racks(x: number, z: number) {
  for (let j = -2; j <= 2; j++) {
    const u = x + j * 0.816
    const ground = level(u, z)
    const path = new T.CatmullRomCurve3(
      [
        [-0.443, -0.055],
        [-0.443, 0.561],
        [-0.421, 0.733],
        [-0.305, 0.785],
        [0.305, 0.785],
        [0.421, 0.733],
        [0.443, 0.561],
        [0.443, -0.055],
      ].map(([dz, h]) => new T.Vector3(0, h, dz)),
    )
    add(new T.TubeGeometry(path, 19, 0.024, 6, false), m.iron, [u, ground, z])
  }
}

export function wells(group: T.Group) {
  const random = randomSource(1969)
  group.name = 'Herman B Wells Library'
  const mat = engraving()
  // Partition the irregular plan into the low reading rooms and terraces.
  function base(a: number, b: number, c: number, d: number, y: number) {
    box(m.cast, (a + c) * 0.5, (y + 12) / 2, (b + d) * 0.5, c - a, y - 12, d - b, 0, 0.617)
    box(m.cast, (a + c) * 0.5, y + 0.048, (b + d) * 0.5, c - a, 0.093, d - b, 0, 0.856)
  }
  base(772.89, -521.68, 838.1, -479.36, 25.692)
  base(814.36, -483.55, 836.455, -466.46, 25.734)
  base(836.44, -518.42, 857.28, -469.76, 25.783)
  base(858.42, -534.21, 898.35, -466.325, 25.699)
  base(857.06, -518.51, 860.02, -469.771, 25.714)
  base(856.77, -479.29, 869.43, -466.482, 25.766)
  base(892.68, -533.231, 906.95, -491.841, 25.784)
  base(866.21, -543.848, 893.09, -529.183, 25.821)
  const walls = [
    [770.98, -477.47, 770.98, -523.56],
    [770.98, -523.56, 838.15, -523.56],
    [812.477, -477.47, 770.98, -477.47],
    [812.477, -464.576, 812.477, -477.47],
    [836.457, -464.576, 812.477, -464.576],
    [900.19, -464.576, 856.77, -464.576],
    [900.19, -489.931, 900.19, -464.576],
    [908.792, -489.931, 900.19, -489.931],
    [908.792, -535.163, 908.792, -489.931],
    [900.19, -535.163, 908.792, -535.163],
    [895.05, -535.163, 900.19, -535.163],
    [895.05, -545.839, 895.05, -535.163],
    [864.296, -545.839, 895.05, -545.839],
    [864.296, -535.163, 864.296, -545.839],
    [856.613, -535.163, 864.296, -535.163],
    [856.613, -523.56, 856.613, -535.163],
  ]
  // Ordered clockwise on the site plan. Reverse each edge so local +Z
  // points outside, with the glazing set behind the floating fascia.
  for (const [a, b, c, d] of walls) bay(c, d, a, b, random, a === 908.792 && d === -489.931)
  vestibule(846.61, -464.576, 1, mat)
  vestibule(848.31, -523.56, -1, mat)
  // Connect the clerestory above the north entrance, stopping short of
  // the lower south entrance so both stack façades read separately.
  box(m.cast, 851.13, 27.663, -505.5, 26.4, 3.69, 27.994, 0, 0.783)
  box(m.white, 851.13, 30.114, -505.34, 26.52, 1.236, 28.49, 0, 0.965)
  box(m.iron, 851.11, 30.78, -505.34, 26.41, 0.063, 28.44, 0, 1.63)
  for (const s of [-1, 1]) {
    const side = elevation(851.21, -505.428 + s * 14.105, s < 0 ? pi : 0)
    side.block(m.white, 0, 28.334, 0, 26.38, 0.834, 0.61)
    for (let i = -7; i <= 7; i++) {
      side.block(m.pane, 1.68 * i, 29.162, 0.055, 1.462, 1.422, 0.21, 0.692)
      side.block(m.stone, 1.68 * i - 0.813, 29.014, 0.231, 0.251, 1.77, 0.65, 0.881)
    }
  }
  // Parallax-corrected centres compared with the raw ortho roof pixels.
  tower(807.94, -503.814, 59.92, 30.23, 46.13, random)
  tower(879.599, -505.47, 30.63, 80.273, 61.338, random)
  // West roof antenna mast, reinforcing stays and lift machinery.
  rail(steel, [780.32, 46.124, -515.667], [780.32, 50.78, -515.667], 0.063, 0.028)
  for (const s of [-1, 1]) {
    rail(steel, [780.32, 46.199, -515.667 + s * 1.94], [780.32, 49.438, -515.667], 0.018, 0.016)
    box(m.white, 780.32, 49.798, -515.667 + s * 0.196, 0.136, 1.05, 0.25)
  }
  // South ceremonial entrance, Tenth Street terrace and split stair.
  terrace(812.39, 900.11, -464.71, -455.19)
  terrace(811.7, 897.04, -455.19, -442.99)
  terrace(839.58, 853.79, -442.99, -440.384)
  terrace(833.23, 856.59, -539.762, -523.417)
  terrace(842.22, 854.48, -558.36, -539.762)
  terrace(777.68, 833.23, -537.26, -523.491)
  staircase(846.61, -443.742, -446.985, 10.7, 7)
  staircase(846.61, -451.483, -455.139, 10.7, 7)
  staircase(848.31, -546.961, -543.972, 9.04, 8)
  staircase(848.31, -542.384, -539.284, 9.04, 8)
  for (const s of [-1, 1]) {
    lamp(846.61 + s * 5.81, -457.146)
    lamp(846.61 + s * 5.81, -442.93)
    lamp(848.31 + s * 5.34, -538.21)
    lamp(848.31 + s * 5.34, -549.251)
  }
  // Long stone-edged beds leave the walking route and stair landings open.
  const shrubs = new T.InstancedMesh(spray(), vegetation(true), 768)
  shrubs.name = 'Wells south terrace planting'
  const leaf = new T.Object3D()
  let foliage = 0
  for (const [a, b] of [
    [814, 840.63],
    [852.59, 896.56],
  ]) {
    const n = Math.round((b - a) / 2.45),
      w = (b - a) / n
    for (let i = 0; i < n; i++)
      for (const z of [-453.877, -445.462]) {
        const x = a + w * (i + 0.5),
          y = level(x, z) + 0.092
        box(m.stone, x, y - 0.063, z, w - 0.018, 0.912, 2.153, 0, 0.849 + random() * 0.112)
        box(m.white, x, y + 0.409, z, w - 0.013, 0.113, 2.193)
        box(m.earth, x, y + 0.472, z, w - 0.012, 0.037, 1.751)
        for (let j = 0; j < 12; j++) {
          leaf.position.set(
            x + (((j % 4) - 1.5) * w) / 4 + (random() - 0.5) * 0.33,
            y + 0.477,
            z + (Math.floor(j / 4) - 1) * 0.51 + (random() - 0.5) * 0.23,
          )
          leaf.scale.set(0.78 + random() * 0.37, 0.31 + 0.212 * random(), 0.68 + random() * 0.38)
          leaf.rotation.y = random() * 2 * pi
          leaf.updateMatrix()
          shrubs.setColorAt(foliage, new T.Color(0x537338).multiplyScalar(0.75 + random() * 0.63))
          shrubs.setMatrixAt(foliage++, leaf.matrix)
        }
      }
  }
  shrubs.count = foliage
  shrubs.receiveShadow = true
  group.add(shrubs)
  for (const [x, z] of [
    [837.153, -531.25],
    [837.412, -527.28],
    [854.611, -533.87],
    [816.065, -460.784],
    [820.039, -460.486],
  ])
    table(x, z)
  racks(824.38, -535.18)
  racks(807.67, -535.18)
  racks(882.411, -460.09)
}
