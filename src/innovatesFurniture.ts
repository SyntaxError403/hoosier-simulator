// Von Lee interiors. Local floor coordinates in metres, front at +Z.
// All pieces go into the caller's builder batch, including the contact patches.
import * as T from 'three/webgpu'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { add, box, rail, material, type Mat, type Point } from './builder'

const tau = 2 * Math.PI
const enamel = material(0xf4f3ee, '', 0.48)
const graphite = material(0x26272b, '', 0.43, 0.13)
const alloy = material(0xbac0c6, '', 0.33, 0.52)
const crimson = material(0xb63239, '', 0.45)
const screen = material(0xffffff, '', 0.54)
function desktop() {
  if (screen.map) return screen
  const canvas = document.createElement('canvas')
  canvas.width = 640
  canvas.height = 352
  const c = canvas.getContext('2d')!
  c.fillStyle = '#1f3043'
  c.fillRect(0, 0, 640, 352)
  c.fillStyle = '#354b64'
  c.fillRect(0, 0, 640, 36)
  c.fillStyle = 'white'
  c.font = 'bold 18px Arial'
  c.fillText('LoopCart     /     Pilot dashboard', 16, 24)
  for (let i = 0; i < 18; i++) {
    c.fillStyle = ['#8bdace', '#ffcd98', '#bec7f4'][i % 3]
    c.fillRect(18 + 14 * (i % 4), 58 + 16 * i, 84 + (53 * i) % 124, 5)
  }
  c.fillStyle = '#ecf1fc'
  c.fillRect(302, 52, 320, 280)
  c.fillStyle = '#173147'
  c.font = 'bold 25px Arial'
  c.fillText('Weekly returns', 324, 96)
  for (let i = 0; i < 10; i++) {
    c.fillStyle = i === 9 ? '#d94b49' : '#239789'
    c.fillRect(325 + 28 * i, 304, 21, -46 - 14 * i - 20 * Math.sin(i * 2))
  }
  screen.map = new T.CanvasTexture(canvas)
  screen.map.colorSpace = T.SRGBColorSpace
  screen.emissiveMap = screen.map
  screen.emissive.setScalar(0.65)
  return screen
}
const mesh = material(0x242529, '', 0.91)
const contact = material(0x140f12)
const cloth = new Map<number, Mat>()

function pattern(size: number, gray: (i: number, j: number) => number) {
  const data = new Uint8Array(4 * size * size)
  for (let j = 0; j < size; ++j)
    for (let i = 0; i < size; ++i) {
      const p = (j * size + i) * 4
      data.fill(Math.round(gray(i, j)), p, p + 3)
      data[p + 3] = 255
    }
  const texture = new T.DataTexture(data, size, size)
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.magFilter = T.LinearFilter
  texture.minFilter = T.LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}

// Mesh task chair fabric and a fine, irregular weave for the lounge seating.
mesh.alphaMap = pattern(8, (i, j) => (i < 3 || j < 2 ? 255 : 52))
mesh.alphaMap.repeat.set(76, 85)
mesh.side = T.DoubleSide
mesh.transparent = true
mesh.depthWrite = false
mesh.forceSinglePass = true
const grain = pattern(128, (i, j) => {
  const fleck = Math.sin(i * 87.495 + j * 124.57) * 351.11
  return 186 + 36 * (fleck - Math.floor(fleck)) + (((i >> 1) ^ (j >> 1)) & 1) * 27
})
function upholstery(color: number) {
  let fabric = cloth.get(color)
  if (!fabric) {
    fabric = material(color, '', 0.79)
    fabric.map = grain
    cloth.set(color, fabric)
  }
  return fabric
}

contact.alphaMap = pattern(64, (i, j) => {
  const r = Math.hypot((i - 31.5) / 31.5, (j - 31.5) / 31.5)
  return 255 * Math.max(0, 1 - r * r) ** 2
})
contact.depthWrite = false
contact.transparent = true
contact.opacity = 0.34
contact.polygonOffset = true
contact.polygonOffsetFactor = -1
contact.polygonOffsetUnits = -1

// The tube centreline stays local until after the bends have been formed.
function frame(x: number, z: number, yaw: number) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  const at = (u: number, y: number, v: number): Point => [x + u * c + v * s, y, z + v * c - u * s]
  function part(g: T.BufferGeometry, mat: Mat, u = 0, h = 0, v = 0, tone = 1, project = true) {
    add(g.rotateY(yaw), mat, at(u, h, v), tone, 0.405, project)
  }
  function block(
    mat: Mat,
    u: number,
    h: number,
    v: number,
    w: number,
    dy: number,
    d: number,
    bevel = 0,
    tone = 1,
  ) {
    box(mat, ...at(u, h, v), w, dy, d, bevel, tone, yaw, 0.405)
  }
  function rod(mat: Mat, a: Point, b: Point, r: number, end = r, sides = 8, tone = 1) {
    rail(mat, at(...a), at(...b), r, end, sides, tone)
  }
  function tube(mat: Mat, pts: Point[], r: number, closed = false, segments = pts.length * 2) {
    const path = new T.CatmullRomCurve3(
      pts.map((p) => new T.Vector3(...p)),
      closed,
    )
    part(new T.TubeGeometry(path, segments, r, 6, closed), mat)
  }
  function shade(w: number, d: number, u = 0, v = 0) {
    part(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), contact, u, 0.016, v, 1, false)
  }
  return { part, block, rod, tube, shade }
}
type Frame = ReturnType<typeof frame>

// Pressed laminate with lightly eased edges. Rounding in plan leaves the
// broad horizontal faces flat and keeps the corners soft in silhouette.
function top(f: Frame, w: number, d: number, h: number, t: number, r: number) {
  const a = w / 2,
    b = d / 2,
    arc = new T.Shape()
  arc.moveTo(-a + r, -b)
  arc.lineTo(a - r, -b)
  arc.quadraticCurveTo(a, -b, a, -b + r)
  arc.lineTo(a, b - r)
  arc.quadraticCurveTo(a, b, a - r, b)
  arc.lineTo(-a + r, b)
  arc.quadraticCurveTo(-a, b, -a, b - r)
  arc.lineTo(-a, -b + r)
  arc.quadraticCurveTo(-a, -b, -a + r, -b)
  const edge = 0.0025
  const g = new T.ExtrudeGeometry(arc, {
    depth: t - 2 * edge,
    curveSegments: 3,
    bevelThickness: edge,
    bevelSize: edge,
    bevelSegments: 1,
  })
  f.part(g.rotateX(-Math.PI / 2), enamel, 0, h - t + edge, 0)
}

// The cross sections are ordered front to back (seat), or bottom to top
// (backrest). Rounded shoulders, a shallow saddle and lumbar bow are part of
// the surface itself. The edges return to a second skin underneath.
type Section = [y: number, z: number, halfWidth: number, bow: number]
function shell(f: Frame, mat: Mat, rows: Section[], back = false, thin = false) {
  const v: number[] = [],
    uv: number[] = [],
    idx: number[] = []
  const n = 6,
    m = rows.length - 1,
    side = (n + 1) * (m + 1)
  for (let layer = 0; layer < (thin ? 1 : 2); layer++) {
    for (let j = 0; j <= m; j++) {
      const [h, z, w, bow] = rows[j]
      for (let i = 0; i <= n; i++) {
        const u = (i * 2) / n - 1,
          lip = bow * u * u,
          t = layer * 0.013
        v.push(u * w, h + (back ? 0 : lip - t), z + (back ? lip - t : 0))
        uv.push(i / n, j / m)
        if (i === n || j === m) continue
        const a = j * (n + 1) + i + side * layer,
          b = a + 1,
          c = a + n + 1,
          d = c + 1
        if (layer) idx.push(a, c, b, b, c, d)
        else idx.push(a, b, c, b, d, c)
      }
    }
  }
  function edge(a: number, b: number) {
    idx.push(a, a + side, b, b, a + side, b + side)
  }
  if (!thin) {
    for (let i = 0; i < n; i++) {
      edge(i, i + 1)
      edge(side - 1 - i, side - 2 - i)
    }
    for (let j = 0; j < m; j++) {
      const a = j * (n + 1)
      edge(a + n, a + 2 * n + 1)
      edge(a + n + 1, a)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  f.part(g, mat, 0, 0, 0, 1, false)
}

function stacker(f: Frame, mat: Mat, high: boolean) {
  const h = high ? 0.734 : 0.452
  shell(f, mat, [
    [h - 0.019, 0.237, 0.18, 0.008],
    [h + 0.002, 0.221, 0.208, 0.01],
    [h + 0.008, 0.175, 0.216, 0.014],
    [h - 0.004, 0.015, 0.212, 0.022],
    [h - 0.018, -0.138, 0.201, 0.024],
    [h - 0.006, -0.19, 0.188, 0.018],
  ])
  shell(
    f,
    mat,
    [
      [h + 0.079, -0.183, 0.199, 0.033],
      [h + 0.122, -0.181, 0.205, 0.037],
      [h + 0.214, -0.21, 0.215, 0.037],
      [h + 0.328, -0.245, 0.211, 0.031],
      [h + 0.352, -0.251, 0.202, 0.029],
      [h + 0.362, -0.253, 0.178, 0.028],
    ],
    true,
  )
  for (const s of [-1, 1]) {
    // Slender side bridges leave a real through-grip above the seat.
    f.rod(mat, [s * 0.176, h - 0.005, -0.154], [s * 0.176, h + 0.109, -0.164], 0.022, 0.019)
    const a = 0.222 * s
    f.tube(
      alloy,
      [
        [a, h - 0.014, 0.115],
        [a, h - 0.025, 0.164],
        [a, h - 0.066, 0.18],
        [a, 0.051, 0.217],
        [a, 0.024, 0.209],
        [a, 0.021, 0.185],
        [a, 0.021, -0.191],
        [a, 0.026, -0.217],
        [a, 0.058, -0.221],
        [a, h - 0.066, -0.183],
        [a, h - 0.018, -0.159],
        [a, h - 0.015, -0.124],
      ],
      0.009,
      true,
      17,
    )
    for (const v of [-0.17, 0.17]) f.block(graphite, a, 0.012, v, 0.022, 0.018, 0.042)
  }
  if (high) f.rod(alloy, [-0.22, 0.259, 0.208], [0.22, 0.259, 0.208], 0.011)
  for (const z of [-0.155, 0.154]) f.rod(alloy, [-0.224, h - 0.019, z], [0.224, h - 0.019, z], 0.011)
  f.shade(0.86, 0.79)
}

function swivel(f: Frame) {
  const pad = upholstery(0x303035)
  f.shade(0.85, 0.85)
  for (let i = 0; i < 5; i++) {
    const a = (i * tau) / 5 + 0.12,
      c = Math.cos(a),
      s = Math.sin(a)
    const u = c * 0.295,
      v = s * 0.295
    f.rod(graphite, [c * 0.025, 0.128, s * 0.025], [u, 0.075, v], 0.027, 0.019)
    f.rod(graphite, [u, 0.077, v], [u, 0.038, v], 0.014, 0.013, 6)
    f.rod(graphite, [u - 0.017, 0.04, v], [u + 0.017, 0.04, v], 0.029, 0.029, 8, 0.55)
    f.shade(0.146, 0.128, u, v)
  }
  f.rod(graphite, [0, 0.08, 0], [0, 0.28, 0], 0.045, 0.034, 10)
  f.rod(alloy, [0, 0.268, 0], [0, 0.39, 0], 0.021)
  f.block(graphite, 0, 0.386, 0, 0.27, 0.052, 0.267)
  f.part(new RoundedBoxGeometry(0.477, 0.088, 0.448, 1, 0.042).rotateX(-0.041), pad, 0, 0.45, 0.024)
  f.block(graphite, 0, 0.413, 0.035, 0.454, 0.027, 0.411, 0.013)
  // Suspended, breathable back. The perimeter tube follows the tensioned
  // panel. Twin rear supports fork out below the adjustable lumbar strap.
  shell(
    f,
    mesh,
    [
      [0.521, -0.213, 0.14, 0.034],
      [0.6, -0.205, 0.186, 0.053],
      [0.691, -0.213, 0.195, 0.051],
      [0.812, -0.248, 0.21, 0.047],
      [0.965, -0.301, 0.218, 0.047],
      [1.004, -0.306, 0.168, 0.025],
    ],
    true,
    true,
  )
  const outer: Point[] = [
    [0.135, 0.519, -0.182],
    [0.18, 0.597, -0.153],
    [0.196, 0.69, -0.162],
    [0.221, 0.945, -0.25],
    [0.21, 0.983, -0.265],
    [0.166, 1.005, -0.28],
  ]
  f.tube(
    graphite,
    [
      ...outer,
      [0, 1.004, -0.306],
      ...outer
        .slice()
        .reverse()
        .map(([x, y, z]): Point => [-x, y, z]),
      [0, 0.518, -0.213],
    ],
    0.017,
    true,
    28,
  )
  f.tube(
    graphite,
    [
      [-0.185, 0.651, -0.17],
      [0, 0.65, -0.229],
      [0.185, 0.651, -0.17],
    ],
    0.022,
  )
  for (const s of [-1, 1]) {
    f.tube(
      graphite,
      [
        [0, 0.373, -0.1],
        [s * 0.075, 0.383, -0.205],
        [s * 0.155, 0.463, -0.238],
        [s * 0.168, 0.642, -0.19],
      ],
      0.022,
    )
    f.rod(graphite, [s * 0.122, 0.383, 0], [s * 0.261, 0.43, -0.055], 0.018, 0.02)
    f.block(graphite, s * 0.257, 0.535, -0.055, 0.039, 0.211, 0.055)
    f.block(pad, s * 0.257, 0.65, -0.009, 0.077, 0.037, 0.229, 0.018)
  }
  f.rod(graphite, [0.107, 0.368, 0.036], [0.256, 0.356, 0.085], 0.007, 0.012, 6)
}

export function chair(x: number, z: number, yaw = 0, kind: 'task' | 'red' | 'stool' | 'white' = 'task') {
  const f = frame(x, z, yaw)
  if (kind === 'task') swivel(f)
  else stacker(f, kind === 'red' ? crimson : enamel, kind === 'stool')
}

// A single upholstered panel with softened edges and regularly spaced
// depressions. Recess the buttons into the front face, leaving a smooth rear.
function tufted(f: Frame, mat: Mat, x: number, w: number, h: number, tilt: number, buttons: number) {
  const deep = 0.174,
    height = 0.474,
    radius = 0.05,
    n = buttons * 4
  const g = new T.BoxGeometry(w, height, deep, n, 6, 1)
  const p = g.getAttribute('position')
  const center = new T.Vector3(),
    v = new T.Vector3()
  const limits = new T.Vector3(w * 0.5 - radius, height * 0.5 - radius, deep * 0.5 - radius)
  const min = limits.clone().negate()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    center.copy(v).clamp(min, limits)
    const col = (v.x / w + 0.5) * n
    const tuft = Math.sin(col * Math.PI * 0.25) ** 6
    v.sub(center).setLength(radius).add(center)
    if (v.z > 0) {
      v.z += 0.013 * Math.cos(v.y * 6) - tuft * (0.009 + 0.042 * Math.exp((-v.y * v.y) / 0.0036))
    }
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  f.part(g.rotateX(tilt), mat, x, h, -0.264)
  for (let i = 0; i < buttons; i++) {
    const u = x + w * ((i + 0.5) / buttons - 0.5)
    f.part(
      new T.SphereGeometry(0.014, 8, 5).scale(1, 1, 0.52).rotateX(tilt),
      mat,
      u,
      h - 0.052 * Math.sin(tilt),
      -0.264 + 0.052 * Math.cos(tilt),
      0.76,
    )
  }
}

export function sofa(x: number, z: number, yaw = 0, color = 0x28292b, width = 2.1) {
  const f = frame(x, z, yaw),
    mat = upholstery(color)
  const single = width < 1.15
  const arms = single || color >> 16 > ((color >> 8) & 255) * 1.4
  const arm = arms ? Math.min(0.142, width * 0.16) : 0
  const seats = single ? 1 : width > 2.25 ? 3 : 2
  const seatW = (width - 2 * arm) / seats
  f.shade(width * 1.38, 1.28)
  f.shade(width * 1.08, 0.86)
  // Chrome feet lean away from the recessed frame.
  for (const s of [-1, 1])
    for (const d of [-1, 1]) {
      const u = s * (width / 2 - 0.087),
        v = d * 0.327
      f.rod(alloy, [u, 0.023, v], [u - s * 0.044, 0.25, v - d * 0.065], 0.016, 0.026)
      f.rod(graphite, [u, 0.005, v], [u, 0.025, v], 0.019)
      f.shade(0.22, 0.16, u, v)
    }
  f.block(graphite, 0, 0.217, -0.01, width - 0.13, 0.045, 0.638)
  f.block(mat, 0, 0.267, -0.001, width - 0.025, 0.106, 0.799, 0.038, 0.79)
  for (let i = 0; i < seats; i++) {
    const u = seatW * (i + 0.5 - seats / 2)
    f.part(new RoundedBoxGeometry(seatW - 0.004, 0.146, 0.65, 1, 0.055).rotateX(-0.035), mat, u, 0.37, 0.097)
    f.block(mat, u, 0.36, 0.422, seatW - 0.104, 0.004, 0.004, 0, 0.69)
    tufted(f, mat, u, seatW - 0.004, 0.587, arms ? -0.199 : -0.307, Math.max(2, Math.round(seatW / 0.29)))
  }
  if (arms)
    for (const s of [-1, 1]) {
      const u = (s * (width - arm)) / 2
      f.block(mat, u, 0.461, -0.019, arm - 0.004, 0.423, 0.781, 0.044)
      f.block(mat, u, 0.633, -0.017, arm, 0.091, 0.775, 0.04, 1.08)
    }
}

export function table(x: number, z: number, width = 1.7, depth = 0.82, yaw = 0, height = 0.75) {
  const f = frame(x, z, yaw)
  top(f, width, depth, height, 0.033, 0.053)
  f.shade(width * 1.19, depth * 1.35)
  const span = width * 0.5 - 0.118,
    inset = depth * 0.5 - 0.09
  for (const a of [-1, 1]) {
    f.block(alloy, 0, height - 0.059, inset * a, width - 0.237, 0.044, 0.028, 0, 0.56)
    f.block(alloy, a * span, height - 0.058, 0, 0.038, 0.037, 2 * inset + 0.03, 0, 0.64)
    for (const b of [-1, 1]) {
      const u = span * a,
        v = inset * b
      f.rod(alloy, [u + a * 0.049, 0.036, v], [u, height - 0.038, v], 0.018, 0.024, 10)
      f.rod(graphite, [u + a * 0.049, 0.009, v], [u + a * 0.049, 0.039, v], 0.019, 0.018)
      f.shade(0.25, 0.17, u + a * 0.049, v)
    }
  }
}

// Key spacing and the staggered enter/space rows are a single textured
// surface rather than a separate mesh per key on every workstation.
const caps = material(0x55585e, '', 0.71)
caps.map = pattern(256, (i, j) => {
  const r = Math.min(5, Math.floor((j * 6) / 256))
  const span = (j * 6) % 256
  if (span < 14 || span > 227 || i < 2 || i > 253 || (i > 194 && i < 200)) return 47
  let offset = [0, 5, 8, 11, 0, 0][r]
  if (i > 195) offset = 0
  const key = (i + offset) % 13
  if (r === 0 && i > 51 && i < 130) return 131
  if (key < 2) return 54
  return span > 157 && span < 187 && key >= 4 && key <= 7 ? 246 : 132
})
caps.map.anisotropy = 4

function workstation(f: Frame, offset: number) {
  const u = offset
  // Rectangular stand, telescoping spine, VESA mount and thin display bezel.
  f.block(graphite, u, 0.764, -0.178, 0.271, 0.026, 0.18, 0.008)
  f.block(graphite, u, 0.92, -0.233, 0.059, 0.3, 0.044)
  f.block(alloy, u, 0.948, -0.257, 0.028, 0.184, 0.007, 0, 0.35)
  f.block(graphite, u, 1.079, -0.185, 0.173, 0.136, 0.068)
  f.block(graphite, u, 1.082, -0.145, 0.601, 0.349, 0.039, 0.009)
  f.block(graphite, u, 0.92, -0.124, 0.59, 0.021, 0.005, 0, 0.71)
  f.part(new T.PlaneGeometry(0.585, 0.322), desktop(), u, 1.09, -0.1248, 1, false)
  f.block(alloy, u, 0.918, -0.121, 0.024, 0.004, 0.001)
  f.block(enamel, u + 0.272, 0.918, -0.121, 0.004, 0.002, 0.001)
  f.block(graphite, u, 0.759, 0.189, 0.415, 0.018, 0.141, 0.006)
  f.part(new T.PlaneGeometry(0.407, 0.135).rotateX(-Math.PI / 2), caps, u, 0.7684, 0.189, 1, false)
  f.part(
    new T.SphereGeometry(1, 10, 6, 0, tau, 0, Math.PI * 0.5).scale(0.034, 0.033, 0.056),
    graphite,
    u + 0.267,
    0.752,
    0.172,
  )
  f.block(alloy, u + 0.267, 0.783, 0.155, 0.006, 0.006, 0.016, 0, 0.235)
  f.rod(graphite, [u + 0.176, 0.749, -0.287], [u + 0.176, 0.754, -0.287], 0.031, 0.031, 12)
  f.tube(
    graphite,
    [
      [u, 0.989, -0.196],
      [u + 0.136, 0.935, -0.221],
      [u + 0.189, 0.822, -0.261],
      [u + 0.176, 0.75, -0.287],
    ],
    0.004,
  )
  f.tube(
    graphite,
    [
      [u + 0.176, 0.727, -0.287],
      [u + 0.183, 0.515, -0.292],
      [u + 0.103, 0.448, -0.266],
      [u + 0.015, 0.594, -0.17],
      [u, 0.68, -0.13],
    ],
    0.005,
  )
}

export function desk(x: number, z: number, yaw = 0, width = 1.6, monitor = true) {
  const f = frame(x, z, yaw)
  top(f, width, 0.75, 0.75, 0.037, 0.026)
  f.shade(width * 1.26, 1.03)
  // Sit/stand desks have a pair of telescoping rectangular legs on long,
  // low-profile feet, with a recessed cable tray toward the far edge.
  f.block(alloy, 0, 0.67, -0.087, width - 0.27, 0.062, 0.103, 0, 0.6)
  f.block(graphite, 0, 0.634, -0.183, width - 0.42, 0.032, 0.118)
  for (const s of [-1, 1]) {
    const u = s * (width * 0.5 - 0.145)
    f.shade(0.28, 0.91, u)
    f.block(alloy, u, 0.039, 0, 0.11, 0.04, 0.65, 0.012)
    for (const v of [-0.264, 0.264]) f.rod(graphite, [u, 0.004, v], [u, 0.024, v], 0.034)
    f.block(alloy, u, 0.24, 0, 0.111, 0.389, 0.105)
    f.block(graphite, u, 0.434, 0, 0.114, 0.012, 0.109)
    f.block(alloy, u, 0.562, 0, 0.094, 0.265, 0.091, 0, 0.84)
    f.block(alloy, u, 0.698, 0, 0.085, 0.032, 0.586)
  }
  f.block(graphite, width * 0.5 - 0.208, 0.701, 0.327, 0.135, 0.025, 0.061)
  for (let i = 0; i < 3; i++) f.block(alloy, width * 0.5 - 0.242 + i * 0.033, 0.699, 0.359, 0.02, 0.009, 0.002)
  if (monitor) {
    if (width > 2.51) {
      workstation(f, -0.24 * width)
      workstation(f, 0.24 * width)
    } else workstation(f, 0)
  }
}

export function cafeTable(x: number, z: number, radius = 0.5, height = 0.75) {
  const f = frame(x, z, 0)
  const r = radius * 0.685
  f.shade(radius * 2.39, radius * 2.39)
  f.rod(enamel, [0, height - 0.032, 0], [0, height - 0.004, 0], radius, radius, 36)
  f.rod(enamel, [0, height - 0.004, 0], [0, height, 0], radius, radius - 0.004, 36)
  f.rod(graphite, [0, height - 0.059, 0], [0, height - 0.032, 0], r * 0.43, r * 0.53, 16)
  f.rod(graphite, [0, 0.037, 0], [0, height - 0.056, 0], 0.039, 0.036, 14)
  f.rod(graphite, [0, 0.035, 0], [0, 0.087, 0], 0.069, 0.041, 14)
  for (const d of [-1, 1]) {
    for (const [u, v] of [
      [d * r, 0],
      [0, d * r],
    ]) {
      f.rod(graphite, [0, 0.065, 0], [u, 0.041, v], 0.025, 0.018)
      f.rod(graphite, [u, 0.009, v], [u, 0.043, v], 0.018)
      f.shade(0.165, 0.165, u, v)
    }
  }
}
