// BL452. Plan and bay locations from IU GIS, roof transitions from tenth.jpg.
// Front elevation scaled to the 30.07 m portal using the IU dedication photograph.
// https://news.iu.edu/live/news/23550-iu-dedicates-new-paul-h-oneill-graduate-center-at
import * as T from 'three/webgpu'
import { add, box, material, m, rail, type Mat, type Point } from './builder'
import { trident } from './arenaFloor'
import { spray, vegetation } from './canopy'
import { level, randomSource } from './site'

const landing = 16.44
const pi = Math.PI
function painted(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, glazed = false) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  draw(el.getContext('2d')!)
  const mat = material(0xffffff, '', glazed ? 0.105 : 0.68, glazed ? 0.39 : 0.07)
  mat.map = new T.CanvasTexture(el)
  mat.map.colorSpace = T.SRGBColorSpace
  mat.map.anisotropy = 8
  if (glazed) mat.envMapIntensity = 1.48
  return mat
}

function curtain(glass: boolean) {
  return painted(
    256,
    512,
    (c) => {
      const grad = c.createLinearGradient(34, 0, 104, 512)
      grad.addColorStop(0, glass ? '#566f82' : '#7b958d')
      grad.addColorStop(0.54, glass ? '#30424f' : '#4a6963')
      grad.addColorStop(0.545, glass ? '#293b47' : '#324649')
      grad.addColorStop(1, '#132129')
      c.fillStyle = grad
      c.fillRect(0, 0, 256, 512)
      if (!glass) {
        c.fillStyle = '#caebdd26'
        for (let i = 0; i < 274; i += 6) c.fillRect(0, i, 256, 2)
        c.fillStyle = '#dcf6ed40'
        c.fillRect(0, 271, 256, 4)
      }
      c.strokeStyle = '#0f1519'
      c.lineWidth = 9
      c.strokeRect(0, 0, 256, 512)
      c.fillStyle = '#19242d66'
      c.fillRect(0, 0, 256, 22)
      c.fillRect(0, 0, 13, 512)
    },
    true,
  )
}

export function oneill(_root: T.Group) {
  const rnd = randomSource(452)
  const bronze = material(0x474745, '', 0.38, 0.66)
  const frame = material(0xc7c2b9, '', 0.33, 0.62)
  const enamel = material(0x164e3c, '', 0.36, 0.44)
  const red = material(0x990f21)
  const leaf = material(0x6c823a)
  leaf.map = vegetation(true).map
  leaf.alphaTest = 0.3
  leaf.side = T.DoubleSide
  const glass = curtain(true),
    shade = curtain(false)
  let vertical = 1
  const B = (a: Mat, x: number, y: number, z: number, w: number, h: number, d: number, t = 1, rot = 0) =>
    box(a, x, landing + y * vertical, z, w, h * vertical, d, 0, t, rot, 3.35)
  const pane = (x: number, y: number, z: number, w: number, h: number, blind = false, rot = 0, t = 1) => {
    const g = new T.PlaneGeometry(w, h * vertical)
    if (rot) g.rotateY(rot)
    add(g, blind ? shade : glass, [x, landing + (y + h / 2) * vertical, z], t, 1, false)
  }
  // Older SPEA wing, shared angled party wall with Kelley to the west.
  const old = [
    [758.69, -616.9],
    [758.8, -636.5],
    [763.14, -636.56],
    [763.22, -660.13],
    [751.76, -671.6],
    [734.22, -671.66],
    [734.25, -700.81],
    [789.06, -700.59],
    [788.94, -616.97],
  ]
  function prism(p: number[][], a: Mat, y: number, h: number, t: number) {
    const s = new T.Shape(p.map(([x, z]) => new T.Vector2(x, -z)))
    const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false })
    add(g.rotateX(-pi / 2), a, [0, landing + y, 0], t, 4)
  }
  prism(old, m.cast, -2.35, 19.23, 0.81)
  prism(old, m.cast, 16.88, 0.19, 0.42)
  B(m.cast, 775.3, 17.55, -661, 18.75, 1.17, 66.36, 0.84)
  B(m.cast, 759, 17.55, -690, 25, 1.17, 15, 0.76)
  for (let i = 0; i < 5; i++) {
    const z = -637 - i * 11
    B(frame, 775, 18.61, z, 1.94, 1, 2.8)
    for (let k = 0; k < 5; k++) B(bronze, 775, 18.28 + k * 0.14, z + 1.42, 1.89, 0.082, 0.04)
  }
  // Five levels including the partially below-grade storey. The old wing has
  // continuous dark glazing with deep, horizontal projecting concrete bands.
  function ribbon(x: number, z: number, angle: number, width: number, n: number) {
    const u = Math.cos(angle),
      v = Math.sin(angle)
    function at(mat: Mat, a: number, y: number, o: number, w: number, h: number, d: number, t = 1) {
      B(mat, x + u * a + v * o, y, z - v * a + u * o, w, h, d, t, angle)
    }
    for (let k = 0; k < 5; k++) {
      const y = k * 3.68 - 1.87
      at(bronze, 0, y + 1.92, 0.158, width, 2.56, 0.55)
      at(m.cast, 0, y + 3.63, 0.4, width + 0.27, 1.15, 1.12, 0.947)
      at(m.white, 0, y + 4.15, 0.51, width + 0.275, 0.14, 1.22)
      const w = width / n
      for (let j = 0; j < n; j++) {
        const a = (j + 0.5) * w - width / 2
        pane(
          x + u * a + v * 0.455,
          y + 0.78,
          z - v * a + u * 0.455,
          w - 0.041,
          2.34,
          rnd() < 0.22,
          angle,
          0.73 + rnd() * 0.3,
        )
        at(frame, a - w / 2, y + 1.92, 0.5, 0.065, 2.46, 0.173)
        if (j % 4 === 0) at(m.cast, a - w / 2, y + 1.98, 0.68, 0.37, 2.56, 0.61)
      }
    }
  }
  ribbon(789, -658.85, pi / 2, 83.5, 52)
  ribbon(761.65, -700.69, pi, 54.85, 34)
  ribbon(734.24, -688.89, -pi / 2, 23.76, 16)
  // Three-storey south addition. The full height east and west curtains
  // terminate in the folded stone jambs of the projecting limestone surround.
  // Fit the photographed 15.28 m apparent height to the lidar parapet return.
  vertical = (31.1 - landing) / 15.28
  B(m.stone, 773.755, 6.44, -603.48, 29.29, 17.36, 27.05, 0.93)
  B(m.cast, 773.75, 15.07, -603.05, 29.76, 0.18, 27.81, 0.99)
  B(m.cast, 773.75, 15.235, -603.28, 23.95, 0.20, 21, 0.99)
  for (const side of [-1, 1]) {
    const x = 773.75 + side * 14.72
    const angle = (side * pi) / 2
    for (let i = 0; i < 9; i++) {
      const z = -591.38 - i * 3.02
      for (const [y, h] of [
        [0.17, 3.06],
        [4.96, 4.17],
        [10.03, 3.39],
      ]) {
        pane(x, y, z, 2.49, h, i % 3 === 0, angle)
        B(frame, x + side * 0.06, y + h / 2, z, 0.16, h, 0.07)
        B(frame, x + side * 0.05, y + h * 0.33, z, 0.13, 0.06, 2.51)
        B(m.white, x + side * 0.074, y - 0.11, z, 0.19, 0.2, 2.51)
      }
      B(m.stone, x + side * 0.05, 7.3, z + 1.51, 0.54, 14.99, 0.56)
    }
    B(m.stone, x, 14.88, -603.35, 0.6, 0.74, 27.53)
  }
  for (const [x, z, w, d] of [
    [758.99, -589.3, 0.59, 2.4],
    [788.49, -589.3, 0.59, 2.4],
  ]) {
    B(m.stone, x, 7.56, z, w, 15.4, d)
    for (let k = 1; k <= 14; k++) B(bronze, x, k * 1.054, z, w + 0.004, 0.009, d + 0.002, 0.65)
  }
  B(m.stone, 773.74, 15, -589.27, 30.07, 0.45, 2.31)
  B(m.white, 773.74, 15.23, -589.24, 30.12, 0.098, 2.33)
  for (let i = 0; i < 30; i++) B(bronze, 759.23 + i, 15, -589.265, 0.01, 0.449, 2.32)
  for (let i = 0; i < 6; i++)
    rail(frame, [759 + i * 5.85, 31.02, -588.3], [759 + i * 5.85, 31.39, -588.3], 0.008)
  // BL452 south face. Each pier consists of paired fins split along
  // their centreline with full-depth bed joints every 1.04 metres.
  for (let i = 0; i <= 6; i++) {
    const x = 766.875 + i * 3.047
    B(bronze, x, 7.37, -589.58, 0.397, 14.74, 1.057)
    for (let j = 0; j < 14; j++)
      for (const d of [-1, 1])
        B(m.stone, x + 0.104 * d, j * 1.054 + 0.527, -589.54, 0.196, 1.044, 1.021, 0.926 + rnd() * 0.118)
    if (i === 6) break
    const mid = x + 1.5235
    for (const [h, y] of [
      [0.94, 3.33],
      [0.66, 4.61],
      [0.8, 9.54],
      [0.96, 14.04],
    ]) {
      B(m.stone, mid, y, -589.81, 2.672, h, 0.438)
      B(m.white, mid, y - h / 2, -589.74, 2.665, 0.063, 0.59)
    }
    for (const d of [-1, 1]) {
      const xx = mid + d * 0.659
      pane(xx, 0.08, -589.903, 1.318, 2.93, i % 3 !== 1 && d === 1)
      pane(xx, 9.951, -589.896, 1.318, 3.61, d === 1)
      const tall = mid + d * 0.609
      B(bronze, tall, 7.04, -589.765, 1.155, 4.18, 0.54)
      pane(tall, 5.01, -589.48, 1.08, 4.043, i % 3 === 2 && d === 1)
      for (const h of [5.86, 8.18]) B(frame, tall, h, -589.46, 1.11, 0.058, 0.081)
      B(frame, tall + d * 0.55, 7.03, -589.444, 0.047, 4.1, 0.103)
    }
    B(frame, mid, 1.53, -589.828, 0.061, 2.97, 0.166)
    B(frame, mid, 11.77, -589.828, 0.062, 3.62, 0.167)
    B(frame, mid, 0.781, -589.82, 2.64, 0.071, 0.158)
    B(m.stone, mid, 7.04, -589.494, 0.168, 4.19, 0.433)
    B(m.white, mid, 4.962, -589.476, 2.613, 0.089, 0.36)
    B(bronze, mid, 4.33, -589.588, 2.63, 0.012, 0.028)
  }
  for (const [a, w, n] of [
    [759.29, 7.38, 7],
    [785.37, 2.823, 3],
  ]) {
    B(bronze, a + w / 2, 7.38, -589.945, w, 14.76, 0.18)
    for (let j = 0; j < n; j++) {
      const x = a + ((j + 0.5) * w) / n
      pane(x, 0, -589.842, w / n, 3.1, false, 0, 0.7)
      pane(x, 3.1, -589.843, w / n, 7.15, false, 0, 0.94)
      pane(x, 10.25, -589.843, w / n, 4.47)
      B(frame, x - (w / n) * 0.5, 7.35, -589.789, 0.064, 14.7, 0.109)
      if (n === 7 && j >= 2) B(bronze, x - (w / n) * 0.5, 6.673, -589.54, 0.056, 7.13, 0.569)
    }
    for (const h of [0.7, 3.1, 4.27, 5.03, 8.4, 9.15, 10.25, 13.55])
      B(frame, a + w / 2, h, -589.761, w, 0.061, 0.154)
  }
  // Aluminium vestibule, panic rails, transoms and the shallow glass hood.
  for (const centre of [761.37, 764.51, 787.06]) {
    const leaves = centre > 786 ? [0] : [-1, 1]
    for (const d of leaves) {
      const x = centre + d * 0.516
      B(frame, x, 1.28, -589.677, 1.033, 2.56, 0.129)
      pane(x, 0.28, -589.591, 0.845, 0.547, false, 0, 0.48)
      pane(x, 1.06, -589.591, 0.845, 1.372, false, 0, 0.62)
      B(frame, x, 0.989, -589.561, 0.979, 0.099, 0.089)
      const xx = x - (d || -1) * 0.394
      rail(frame, [xx, landing + 0.92, -589.433], [xx, landing + 1.242, -589.433], 0.023)
      for (const h of [0.92, 1.242])
        rail(frame, [xx, landing + h, -589.433], [xx, landing + h, -589.62], 0.023)
    }
  }
  B(m.lamp, 762.989, 3.081, -589.178, 7.3, 0.036, 1.366)
  B(frame, 762.989, 3.062, -588.501, 7.3, 0.071, 0.069)
  for (let k = 0; k < 8; k++) B(bronze, 759.34 + k * 1.044, 3.024, -589.143, 0.066, 0.083, 1.465)
  forecourt(frame, enamel, red, leaf, rnd)
}

function forecourt(frame: Mat, enamel: Mat, red: Mat, leaf: Mat, rnd: () => number) {
  const sign = painted(1536, 384, (c) => {
    c.fillStyle = '#9b1029'
    c.fillRect(0, 0, 1536, 384)
    trident(c, 175, 192, 242, '#fffdfa')
    c.fillStyle = '#fffdfa'
    c.fillRect(349, 54, 3, 274)
    c.font = 'bold 58px Georgia, serif'
    c.fillText('PAUL H. O’NEILL SCHOOL', 408, 127)
    c.font = '50px Georgia, serif'
    c.fillText('OF PUBLIC AND ENVIRONMENTAL', 410, 213)
    c.fillText('AFFAIRS', 410, 292)
  })
  const banner = painted(256, 640, (c) => {
    c.fillStyle = '#a11129'
    c.fillRect(0, 0, 256, 640)
    trident(c, 128, 157, 190, 'white')
    c.fillStyle = 'white'
    c.textAlign = 'center'
    c.font = 'bold 45px Georgia, serif'
    c.fillText('O’Neill', 128, 436)
    c.font = '25px Georgia, serif'
    c.fillText('S C H O O L', 128, 485)
  })
  // Main landing, broad sidewalk flight and the west approach to the raised
  // terrace. Stepping the east end down a little accommodates the cross slope.
  box(m.cast, 771.42, landing - 0.833, -587.6, 34.96, 1.62, 5.0, 0, 0.94)
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 20; i++)
      box(
        m.cast,
        754.83 + i * 1.746,
        landing - 0.038,
        -589.471 + j * 1.247,
        1.737,
        0.076,
        1.237,
        0,
        0.923 + rnd() * 0.11,
      )
  function stairs(x: number, z: number, w: number, n: number, dz: number, h: number, rails: number[]) {
    for (let i = 0; i < n; i++) {
      const y = landing + h * (i + (h < 0 ? 1 : 0)),
        z0 = z + (i + 0.5) * dz
      const height = Math.max(1.29, y - 14.45)
      box(m.cast, x, y - height / 2, z0, w, height, Math.abs(dz) + 0.008)
      box(m.white, x, y - 0.044, z0 + dz * 0.439, w + 0.025, 0.087, 0.093)
    }
    for (const dx of rails) {
      const xx = x + dx
      const start = landing + 0.896
      rail(frame, [xx, start, z], [xx, start + n * h, z + dz * n], 0.027)
      for (let i = 0; i <= (n >= 20 ? 4 : 1); i++) {
        const k = (i * n) / (n >= 20 ? 4 : 1),
          z0 = z + k * dz
        rail(frame, [xx, start + k * h - 1.112, z0], [xx, start + k * h, z0], 0.024)
        if (!i || k === n) {
          const end = z0 + Math.sign(dz) * (i ? 0.31 : -0.31)
          rail(frame, [xx, start + k * h, z0], [xx, start + k * h, end], 0.027)
          rail(frame, [xx, start + k * h, end], [xx, start + k * h - 0.17, end], 0.026)
        }
      }
    }
  }
  stairs(761.995, -585.09, 8.26, 8, 0.368, -0.17, [-3.872, 0, 3.872])
  stairs(756.32, -588.12, 4.57, 24, -0.474, 0.1683, [-2.037, 2.037])
  box(m.cast, 756.32, landing + 1.084, -599.67, 4.57, 5.91, 0.36)
  stairs(785.39, -585.11, 6.84, 5, 0.398, -0.133, [-3.253])
  stairs(767.071, -585.11, 1.906, 7, 0.393, -0.169, [])
  // Raised strips of hardy shrubs frame the cut through the broad stairs.
  const crown = spray(true)
  for (const [x, w, z, d] of [
    [775.016, 13.883, -581.61, 6.911],
    [755.835, 3.938, -582.033, 5.973],
  ]) {
    box(m.stone, x, landing - 0.733, z, w, 1.412, d)
    box(m.white, x, landing - 0.062, z, w + 0.123, 0.167, d + 0.108)
    box(m.earth, x, landing + 0.03, z, w - 0.47, 0.062, d - 0.451)
    for (let i = 0; i < w * 6.85; i++) {
      const px = x + (rnd() - 0.5) * (w - 0.745)
      const pz = z + (rnd() - 0.5) * (d - 1.01)
      const f = 0.195 + rnd() * 0.344
      const theta = rnd() * pi
      for (let k = 0; k < 3; k++) {
        const az = theta + k * 2.08
        add(
          crown.clone().scale(f * 1.29, f, f * 1.2).rotateZ(0.45).rotateY(az),
          leaf,
          [px - Math.cos(az) * f * 0.24, landing + 0.056, pz + Math.sin(az) * f * 0.24],
          0.61 + 0.25 * k, 1, false,
        )
      }
    }
  }
  // Crimson campus wayfinding panel faces 10th. Leave the glazed façade open.
  const sx = 774.2,
    sz = -578.412
  box(m.stone, sx, landing + 0.37, sz, 5.03, 0.917, 0.376, 0.015)
  box(m.white, sx, landing + 0.851, sz, 5.18, 0.153, 0.41, 0.018)
  box(red, sx, landing + 1.533, sz, 4.927, 1.252, 0.246, 0.013)
  add(new T.PlaneGeometry(4.89, 1.218), sign, [sx, landing + 1.533, sz + 0.125], 1, 1, false)
  const lens = material(0xcad4ba, '', 0.25, 0.09)
  for (const x of [768.45, 781.614, 757.5]) {
    const z = x === 757.5 ? -585.46 : -584.475
    const y = landing
    rail(enamel, [x, y - 0.25, z], [x, y + 0.081, z], 0.208, 0.201, 12)
    rail(enamel, [x, y + 0.081, z], [x, y + 0.681, z], 0.167, 0.114, 12)
    rail(enamel, [x, y + 0.681, z], [x, y + 3.474, z], 0.079, 0.058, 12)
    for (const h of [0.18, 0.69, 3.21, 3.44, 4.084])
      rail(enamel, [x, y + h, z], [x, y + h + 0.068, z], h === 4.084 ? 0.306 : 0.112)
    rail(lens, [x, y + 3.48, z], [x, y + 4.12, z], 0.14, 0.266, 6)
    for (let i = 0; i < 6; i++) {
      const u = Math.sin((i * pi) / 3),
        v = Math.cos((i * pi) / 3)
      rail(
        enamel,
        [x + u * 0.146, y + 3.48, z + v * 0.146],
        [x + u * 0.272, y + 4.12, z + v * 0.272],
        0.021,
        0.021,
        6,
      )
    }
    rail(enamel, [x, y + 4.13, z], [x, y + 4.364, z], 0.35, 0.07, 6)
    rail(enamel, [x, y + 4.36, z], [x, y + 4.52, z], 0.062, 0.015, 8)
    if (x !== 757.5) {
      const dir = x < 770 ? 1 : -1
      for (const h of [1.753, 3.177]) rail(enamel, [x, y + h, z], [x + dir * 0.76, y + h, z], 0.019)
      const g = new T.PlaneGeometry(0.562, 1.402)
      add(g, banner, [x + dir * 0.426, y + 2.464, z], 1, 1, false)
    }
  }
  // Bike parking east of the small entrance in the university aerial.
  for (let i = 0; i < 6; i++) {
    const x = 789.391 + i * 0.82,
      z = -584.862,
      y = level(x, z) + 0.053
    for (const s of [-1, 1]) {
      const a = z + s * 0.437
      rail(frame, [x, y - 0.226, a], [x, y + 0.82, a], 0.028)
      rail(frame, [x, y - 0.029, a], [x, y + 0.052, a], 0.082)
    }
    rail(frame, [x, y + 0.821, z - 0.437], [x, y + 0.821, z + 0.437], 0.028)
    if (i !== 2) bicycle(x - 0.126, y, z, i % 3 === 0 ? red : i % 3 === 1 ? enamel : frame, frame)
  }
}

function bicycle(x: number, y: number, z: number, tube: Mat, chrome: Mat) {
  const A = (dy: number, dz: number, t = 0): Point => [x + t, y + dy, z + dz]
  const tubeRail = (a: Point, b: Point, r = 0.019, mat = tube) => rail(mat, a, b, r, r, 7)
  const crank = A(0.317, -0.093),
    seat = A(0.792, -0.216),
    head = A(0.797, 0.352)
  for (const s of [-1, 1]) {
    const hub = A(0.34, 0.546 * s)
    for (const [r, t, mat] of [
      [0.318, 0.023, m.iron],
      [0.291, 0.01, chrome],
    ] as const) {
      add(new T.TorusGeometry(r, t, 5, 24).rotateY(pi / 2), mat, hub)
    }
    for (let i = 0; i < 12; i++) {
      const a = (pi * i) / 12
      tubeRail(
        A(0.34 + 0.292 * Math.cos(a), s * 0.546 + 0.292 * Math.sin(a)),
        A(0.34 - 0.292 * Math.cos(a), s * 0.546 - 0.292 * Math.sin(a)),
        0.003,
        chrome,
      )
    }
    for (const side of [-0.051, 0.051]) {
      const spoke = A(0.34, 0.546 * s, side)
      tubeRail(spoke, s === 1 ? A(0.67, 0.377) : crank, 0.013)
      if (s === -1) tubeRail(spoke, seat, 0.014)
    }
    tubeRail(A(0.34, 0.546 * s, -0.069), A(0.34, 0.546 * s, 0.069), 0.021, chrome)
  }
  tubeRail(crank, seat)
  tubeRail(crank, A(0.676, 0.38), 0.024)
  tubeRail(head, A(0.676, 0.38), 0.025)
  tubeRail(head, seat)
  tubeRail(seat, A(0.948, -0.264), 0.015, chrome)
  tubeRail(head, A(0.938, 0.321), 0.017, chrome)
  tubeRail(A(0.937, 0.32), A(0.947, 0.408), 0.017, chrome)
  tubeRail(A(0.947, 0.408, -0.278), A(0.947, 0.408, 0.278), 0.017, chrome)
  for (const s of [-1, 1]) tubeRail(A(0.947, 0.408, 0.27 * s), A(0.947, 0.408, 0.144 * s), 0.021, m.iron)
  box(m.iron, x, y + 0.975, z - 0.255, 0.133, 0.062, 0.242, 0.021)
  add(new T.TorusGeometry(0.085, 0.014, 5, 16).rotateY(pi / 2), m.iron, A(0.317, -0.093, 0.056))
}
