// Indiana Memorial Union, from Dunn Meadow to the Biddle Hotel. Dimensions in
// campus coordinates traced from the 2026 Monroe County orthophoto.
// Exterior references https://www.iubiddlehotel.com/gallery (photos 22, 31,
// 60 and 68–72), https://imu.indiana.edu/maps-parking/floor-directory.html.
import * as T from 'three/webgpu'
import { materialColor } from 'three/tsl'
import { box, add, m, material, rail, type Mat, type Point } from './builder'
import { randomSource } from './site'



const pi = Math.PI
const front = pi,
  east = pi / 2
type Rect = [number, number, number, number]
function canvas(w: number, h: number) {
  const p = document.createElement('canvas')
  p.width = w
  p.height = h
  return p.getContext('2d')!
}
function painted(c: CanvasRenderingContext2D, rough = 0.89, metal = 0) {
  const mat = material(0xffffff, '', rough, metal)
  mat.map = new T.CanvasTexture(c.canvas)
  mat.map.colorSpace = T.SRGBColorSpace
  mat.map.wrapS = mat.map.wrapT = T.RepeatWrapping
  mat.map.anisotropy = 8
  return mat
}
function materials(rand: () => number) {
  // Thin horizontal beds of local limestone and smaller mixed blue slate tabs.
  const surface = (roof = false) => {
    const c = canvas(1024, 1024)
    c.fillStyle = roof ? '#343134' : '#8e877e'
    c.fillRect(0, 0, 1024, 1024)
    const row = roof ? 32 : 64
    for (let y = 0; y < 1024; y += row) {
      let x = roof ? (y % 64 ? -32 : 0) : 0
      while (x < 1024) {
        let w = roof ? 64 : 85 + Math.floor(rand() * 162)
        if (!roof && x + w + 56 > 1024) w = 1024 - x
        const r = Math.round(rand() * 29),
          t = Math.round(rand() * 9)
        c.fillStyle = roof
          ? 'rgb(' + (63 + r) + ',' + (66 + r) + ',' + (70 + r + t) + ')'
          : 'rgb(' + (175 + r + t) + ',' + (167 + r) + ',' + (153 + r + t) + ')'
        c.fillRect(x + 1, y + 1, w - 2, row - 2)
        c.fillStyle = roof ? '#25232888' : '#ffffff46'
        c.fillRect(x + 1, y + 1, w - 2, roof ? 4 : 2)
        c.fillStyle = roof ? '#fffbf32b' : '#2c241e20'
        c.fillRect(x + 1, y + row - 3, w - 2, 2)
        x += w
      }
    }
    const data = c.getImageData(0, 0, 1024, 1024)
    for (let i = 0; i < data.data.length; i += 4) {
      const n = (rand() - 0.5) * (roof ? 35 : 19)
      data.data[i] += n
      data.data[i + 1] += n
      data.data[i + 2] += n
    }
    c.putImageData(data, 0, 0)
    const mat = painted(c)
    mat.normalMap = m.stone.normalMap
    mat.normalScale.setScalar(0.32)
    return mat
  }
  const panes = canvas(128, 256)
  const tint = panes.createLinearGradient(0, 0, 0, 256)
  tint.addColorStop(0, '#66798b')
  tint.addColorStop(0.57, '#35465a')
  tint.addColorStop(1, '#16222c')
  panes.fillStyle = tint
  panes.fillRect(0, 0, 128, 256)
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 5; j++) {
      panes.fillStyle = rand() < 0.13 ? '#b5bed229' : '#17213024'
      panes.fillRect(i * 64, j * 51, 64, 51)
      panes.strokeStyle = '#1a1818'
      panes.lineWidth = 5
      panes.strokeRect(i * 64, j * 51, 64, 51)
    }
  panes.lineWidth = 16
  panes.strokeRect(0, 0, 128, 256)
  const sash = painted(panes, 0.153, 0.31)
  sash.envMapIntensity = 0.75
  const stone = surface(),
    slate = surface(true)
  return { stone, slate, sash }
}

function decorations() {
  const c = canvas(1024, 1024)
  const red = '#9b122f',
    ivory = '#fffbf6'
  const fill = (color: string, ...r: Rect) => {
    c.fillStyle = color
    c.fillRect(...r)
  }
  function words(s: string, x: number, y: number, w: number, h: number, color = ivory) {
    c.save()
    c.translate(x, y)
    c.font = '900 100px Arial, sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'alphabetic'
    const size = c.measureText(s)
    c.scale(w / size.width, h / (size.actualBoundingBoxAscent + size.actualBoundingBoxDescent))
    c.fillStyle = color
    c.fillText(s, 0, (size.actualBoundingBoxAscent - size.actualBoundingBoxDescent) / 2)
    c.restore()
  }
  function iu(x: number, y: number, h: number, color: string) {
    c.save()
    c.translate(x, y)
    c.scale(h / 100, h / 100)
    fill(color, -7, -50, 14, 100)
    for (const j of [-50, 40]) fill(color, -16, j, 32, 10)
    for (const s of [-1, 1]) {
      c.save()
      c.scale(s, 1)
      c.beginPath()
      c.moveTo(0, 8)
      c.lineTo(19, 8)
      c.lineTo(22, 5)
      c.lineTo(22, -26)
      c.lineTo(16, -26)
      c.lineTo(16, -36)
      c.lineTo(41, -36)
      c.lineTo(41, -26)
      c.lineTo(35, -26)
      c.lineTo(35, 12)
      c.lineTo(26, 21)
      c.lineTo(0, 21)
      c.closePath()
      c.fillStyle = color
      c.fill()
      c.restore()
    }
    c.restore()
  }
  const welcome: Rect = [4, 4, 247, 1008],
    sign: Rect = [259, 4, 284, 487],
    flag: Rect = [259, 505, 757, 398]
  fill(red, ...welcome)
  fill(ivory, 83, 4, 92, 167)
  iu(129, 114, 91, red)
  c.save()
  c.translate(126, 580)
  c.rotate(-pi / 2)
  words('WELCOME HOME', 0, 0, 756, 86)
  c.restore()
  fill('#80102a', ...sign)
  iu(401, 142, 133, ivory)
  words('INDIANA', 401, 293, 215, 43)
  words('MEMORIAL', 401, 353, 225, 37)
  words('UNION', 401, 418, 224, 59)
  fill(ivory, ...flag)
  for (let i = 0; i < 13; i += 2) fill('#ad1c34', 259, 505 + (i * 398) / 13, 757, 398 / 13)
  fill('#20375c', 259, 505, 309, (7 * 398) / 13)
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 6 - (i % 2); j++) {
      c.fillStyle = ivory
      c.beginPath()
      c.arc(285 + j * 51 + (i % 2) * 25, 521 + i * 22.6, 5.94, 0, 2 * pi)
      c.fill()
    }
  const hotel: Rect = [556, 6, 460, 240],
    seal: Rect = [666, 265, 221, 222],
    label: Rect = [260, 917, 748, 95]
  fill('#3a3732', ...hotel)
  iu(786, 79, 95, ivory)
  words('BIDDLE HOTEL', 786, 176, 401, 46)
  fill('#cebda2', ...seal)
  iu(780, 378, 168, '#83755f')
  iu(774, 371, 168, '#f9e8c9')
  fill('#70162a', ...label)
  words('INDIANA MEMORIAL UNION', 634, 967, 701, 48)
  const mat = painted(c, 0.73)
  mat.side = T.DoubleSide
  mat.emissiveNode = materialColor.rgb.mul(0.093)
  function banner(r: Rect, p: Point, w: number, h: number, yaw: number, wave = 0) {
    const g = new T.PlaneGeometry(w, h, wave ? 20 : 1, 1)
    const uv = g.attributes.uv,
      v = g.attributes.position
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i)
      if (wave) {
        v.setZ(i, wave * Math.sin(u * pi * 4) * (0.24 + u))
        v.setY(i, v.getY(i) - 0.36 * u + 0.139 * Math.sin(u * pi * 3))
      }
      uv.setXY(i, (r[0] + u * r[2]) / 1024, 1 - (r[1] + (1 - uv.getY(i)) * r[3]) / 1024)
    }
    if (wave) g.computeVertexNormals()
    add(g.rotateY(yaw), mat, p, 1, 1, false)
  }
  return { banner, sign, welcome, flag, seal, hotel, label }
}

export function union(group: T.Group) {
  group.name = 'Indiana Memorial Union'
  const rand = randomSource(1932)
  const { stone, slate, sash } = materials(rand)
  const a = decorations(),
    { banner } = a
  const crimson = material(0x9a162b)
  const green = material(0x254641, '', 0.53, 0.43)
  const lamp = material(0xffecc1, '', 0.41)
  lamp.emissiveNode = materialColor.rgb.mul(0.57)
  const aluminum = material(0xc8c5bf, '', 0.41, 0.58)
  function block(
    x1: number,
    x2: number,
    z1: number,
    z2: number,
    top: number,
    bottom = -5,
    mat = stone,
    t = 1,
  ) {
    box(
      mat,
      (x1 + x2) * 0.5,
      (top + bottom) * 0.5,
      (z1 + z2) * 0.5,
      x2 - x1,
      top - bottom,
      z2 - z1,
      0,
      t,
      0,
      5.26,
    )
  }
  function wall(x: number, z: number, yaw = 0) {
    const u = Math.cos(yaw),
      v = Math.sin(yaw)
    const pos = (d: number, y: number, k = 0): Point => [x + d * u + k * v, y, z - d * v + k * u]
    function b(mat: Mat, d: number, y: number, k: number, w: number, h: number, t: number, light = 1) {
      box(mat, ...pos(d, y, k), w, h, t, 0, light, yaw, mat === stone ? 5.26 : 1.98)
    }
    function panel(shape: T.Shape, mat: Mat, d: number, y: number, k: number, depth: number, t = 1) {
      const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 10 }).rotateY(yaw)
      add(g, mat, pos(d, y, k), t, mat === stone ? 5.26 : 1.78)
    }
    // One repeated leaded sash can stay a single plane. Recess and projecting
    // pale sill are physical so the sun casts a fine line below every window.
    function window(d: number, y: number, w = 0.702, h = 1.73, n = 2, k = 0, gap = 0.125) {
      const total = w * n + (n - 1) * gap
      b(m.stone, d, y, k + 0.021, total + 0.298, h + 0.283, 0.121, 1.24)
      b(m.stone, d, y - h * 0.5 - 0.054, k + 0.099, total + 0.229, 0.118, 0.281, 1.36)
      for (let j = 0; j < n; j++) {
        const s = d + (j - (n - 1) * 0.5) * (w + gap)
        b(m.iron, s, y, k + 0.098, w + 0.039, h + 0.033, 0.067, 0.835)
        const g = new T.PlaneGeometry(w, h).rotateY(yaw)
        add(g, sash, pos(s, y, k + 0.14), 0.671 + rand() * 0.643, 1, false)
      }
    }
    function gable(d: number, y: number, k: number, w: number, h: number, depth: number) {
      const s = new T.Shape()
      s.moveTo(-w / 2, 0)
      s.lineTo(0, h)
      s.lineTo(w / 2, 0)
      s.closePath()
      panel(s, stone, d, y, k - depth, depth)
      for (const t of [-1, 1]) {
        const span = w * 0.5 + 0.165,
          length = Math.hypot(h, span)
        const g = new T.BoxGeometry(length + 0.078, 0.167, depth + 0.218)
          .rotateZ(-t * Math.atan2(h, span))
          .rotateY(yaw)
        add(g, slate, pos(d + t * span * 0.5, y + h * 0.5 + 0.095, k - depth * 0.5), 0.947, 2.278)
      }
    }
    function arch(
      d: number,
      floor: number,
      k: number,
      w: number,
      jamb: number,
      rise: number,
      outer = 0.34,
      open = false,
    ) {
      const curve = (half: number, r: number, dir: number, n: number) => {
        const t = n / 7
        const px = (1 - t * t) * half,
          py = t * (2 - t) * r * 0.813 + t * t * r * 0.187
        return [d + dir * px, floor + jamb + py]
      }
      if (!open) {
        const s = new T.Shape()
        s.moveTo(d - w / 2, floor)
        s.lineTo(d - w / 2, floor + jamb)
        for (const dir of [-1, 1])
          for (let j = 0; j <= 7; j++) {
            const [x, y] = curve(w / 2, rise, dir, dir < 0 ? j : 7 - j)
            s.lineTo(x, y)
          }
        s.lineTo(d + w / 2, floor)
        s.closePath()
        panel(s, m.iron, 0, 0, k + 0.021, 0.071, 0.722)
      }
      for (const dir of [-1, 1]) {
        b(m.stone, d + dir * (w / 2 + outer / 2), floor + jamb / 2, k + 0.141, outer, jamb, 0.263, 1.22)
        for (let j = 0; j < 7; j++) {
          const s = new T.Shape()
          const [x1, y1] = curve(w / 2, rise, dir, j),
            [x2, y2] = curve(w / 2, rise, dir, j + 1)
          const [x3, y3] = curve(w / 2 + outer, rise + outer, dir, j + 1),
            [x4, y4] = curve(w / 2 + outer, rise + outer, dir, j)
          s.moveTo(x1, y1)
          s.lineTo(x2, y2)
          s.lineTo(x3, y3)
          s.lineTo(x4, y4)
          s.closePath()
          panel(s, m.stone, 0, 0, k + 0.041, 0.233, 1.061 + rand() * 0.304)
          rail(m.stone, pos(x1, y1, k + 0.283), pos(x2, y2, k + 0.283), 0.054, 0.054, 6, 1.334)
        }
      }
    }
    function door(d: number, floor: number, k: number, w = 2.56) {
      b(m.iron, d, floor + 1.584, k + 0.152, w, 3.138, 0.116)
      for (const t of [-1, 1]) {
        b(m.pane, d + t * w * 0.246, floor + 1.336, k + 0.229, w * 0.425, 2.17, 0.092, 0.65)
        b(m.pane, d + t * w * 0.246, floor + 2.797, k + 0.227, w * 0.434, 0.489, 0.067)
        rail(
          m.brass,
          pos(d + t * 0.101, floor + 0.794, k + 0.339),
          pos(d + t * 0.101, floor + 1.424, k + 0.339),
          0.024,
        )
        b(m.brass, d + t * w * 0.251, floor + 0.096, k + 0.211, w * 0.436, 0.126, 0.051, 0.76)
      }
    }
    return { pos, b, panel, window, gable, arch, door }
  }
  function roof(x: number, z: number, length: number, width: number, base: number, rise: number, angle = 0) {
    const pitch = Math.atan2(rise, width * 0.5)
    const half = Math.hypot(rise, width * 0.5)
    for (const s of [-1, 1]) {
      const g = new T.BoxGeometry(length + 0.385, 0.212, half + 0.345).rotateX(s * pitch).rotateY(angle)
      const uv = g.attributes.uv
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * length) / 6, (uv.getY(i) * half) / 6)
      add(
        g,
        slate,
        [x + s * Math.sin(angle) * width * 0.25, base + rise / 2, z + s * Math.cos(angle) * width * 0.25],
        1,
        1,
        false,
      )
      const face = wall(
        x + s * Math.cos(angle) * length * 0.5,
        z - s * Math.sin(angle) * length * 0.5,
        angle + east * s,
      )
      face.gable(0, base, 0, width, rise, 0.224)
      box(
        m.iron,
        x + s * Math.sin(angle) * width * 0.502,
        base - 0.122,
        z + s * Math.cos(angle) * width * 0.502,
        length + 0.351,
        0.145,
        0.184,
        0,
        1,
        angle,
      )
    }
    box(m.lamp, x, base + rise + 0.081, z, length + 0.241, 0.169, 0.193, 0, 0.595, angle)
  }
  function shade(x: number, y: number, z: number, r = 1.41) {
    rail(m.iron, [x, y, z], [x, y + 2.31, z], 0.033)
    rail(crimson, [x, y + 2.231, z], [x, y + 2.731, z], r, 0.129, 8)
    rail(m.lamp, [x, y + 0.825, z], [x, y + 0.891, z], 0.635, 0.635, 14, 0.715)
    rail(m.iron, [x, y, z], [x, y + 0.827, z], 0.087)
    for (const s of [-1, 1]) {
      box(m.iron, x + s * 0.826, y + 0.429, z, 0.449, 0.051, 0.471)
      box(m.iron, x + s * 1.037, y + 0.653, z, 0.053, 0.496, 0.471)
      for (const k of [-1, 1]) box(m.iron, x + s * 0.833, y + 0.21, z + k * 0.18, 0.042, 0.422, 0.043)
    }
  }
  function post(x: number, y: number, z: number, s = 1) {
    rail(green, [x, y, z], [x, y + 0.693 * s, z], 0.18 * s, 0.107 * s)
    rail(green, [x, y + 0.638 * s, z], [x, y + 3.421 * s, z], 0.084 * s, 0.063 * s)
    for (const h of [0.725, 3.271, 3.421])
      rail(green, [x, y + h * s, z], [x, y + (h + 0.081) * s, z], 0.139 * s, 0.147 * s)
    add(new T.SphereGeometry(0.244 * s, 12, 10).scale(1, 1.313, 1), lamp, [x, y + 3.761 * s, z])
    rail(green, [x, y + 4.005 * s, z], [x, y + 4.124 * s, z], 0.129 * s, 0.026 * s)
    for (const h of [1.537, 2.957])
      rail(aluminum, [x - 0.764 * s, y + h * s, z], [x, y + h * s, z], 0.017 * s)
    banner(a.sign, [x - 0.428 * s, y + 2.244 * s, z], 0.641 * s, 1.38 * s, front)
  }
  // Student Activities Tower, upper clerestory and stepped parapets.
  const X = 206.8
  const tower = wall(X, -146.224, front)
  block(198.611, 214.989, -146.224, -131.025, 33.534)
  block(198.421, 215.179, -150.642, -145.976, 19.059)
  block(198.316, 215.284, -153.619, -150.522, 15.765)
  for (const [z, cap, bottom] of [
    [-146.224, 33.534, 19.059],
    [-131.025, 33.534, 19.059],
    [-150.642, 19.059, 15.728],
    [-153.619, 15.765, 5.729],
  ]) {
    const t = wall(X, z, z === -131.025 ? 0 : front)
    const ht = cap - bottom
    for (const s of [-1, 1]) {
      t.b(stone, s * 5.329, (cap + bottom) / 2, 0.134, 5.482, ht + 0.44, 0.315, 0.941)
      t.b(m.stone, s * 5.329, cap + 0.21, 0.19, 5.581, 0.179, 0.521, 1.203)
    }
    t.b(m.stone, 0, cap - 0.161, 0.092, 16.721, 0.156, 0.347)
    if (cap > 30) {
      for (let j = 0; j < 3; j++)
        for (const s of [-1, 1]) {
          t.window(s * 5.437, 20.871 + 3.529 * j, 0.615, 1.771, 2, 0.292, 0.498)
          t.window(s * 1.102, 20.871 + 3.529 * j, 0.579, 1.771)
        }
      for (const s of [-1, 1]) {
        t.window(s * 5.421, 30.66, 0.638, 1.717, 1, 0.317)
        t.arch(s * 5.421, 29.643, 0.273, 0.841, 1.655, 0.716, 0.115, true)
      }
      for (let i = -2; i <= 2; i++) {
        t.window(i * 0.853, 30.472, 0.591, 1.737, 1)
        t.arch(i * 0.853, 29.672, 0, 0.656, 1.467, 0.628, 0.104, true)
      }
      t.b(m.stone, 0, 31.871, 0.079, 16.573, 0.217, 0.44, 0.82)
    } else {
      for (const s of [-1, 1]) {
        t.window(s * 5.56, cap - 2.054, 0.582, 1.627, 2, 0.297)
        t.window(s * 1.133, cap - 2.054, 0.592, 1.627)
        if (cap < 18) {
          t.window(s * 5.56, 9.766, 0.562, 2.297, 2, 0.311)
          t.b(m.stone, s * 5.56, 9.813, 0.417, 1.396, 0.145, 0.233)
          const p = t.pos(s * 3.741, 12.285, 0.403)
          banner(a.welcome, p, 1.728, 6.718, front)
          t.b(aluminum, s * 3.741, 15.659, 0.383, 1.936, 0.047, 0.056)
          t.b(aluminum, s * 3.741, 8.913, 0.383, 1.936, 0.047, 0.056)
        }
      }
    }
  }
  for (const s of [-1, 1]) {
    const side = wall(X + s * 8.189, -138.624, s * east)
    for (let j = 0; j < 4; j++)
      for (const dx of [-4.638, 0, 4.638]) side.window(dx, 20.871 + 3.509 * j, 0.616, 1.758, dx === 0 ? 2 : 1)
    side.b(m.stone, 0, 31.872, 0.061, 15.191, 0.164, 0.375, 0.822)
    side.b(m.stone, 0, 33.629, 0.044, 15.193, 0.165, 0.388)
    for (const z of [-143.81, -133.35]) box(stone, X + s * 8.015, 33.947, z, 0.461, 1.479, 4.851)
  }
  box(m.iron, X, 33.532, -138.612, 15.375, 0.127, 14.227)
  block(211.031, 214.832, -140.702, -136.224, 35.461, 33.562, m.iron)
  roof(212.933, -138.459, 4.076, 4.741, 35.421, 0.664)
  rail(aluminum, [X, 33.495, -139.404], [X, 43.173, -139.404], 0.093, 0.054, 12)
  add(new T.SphereGeometry(0.141, 9, 7), m.brass, [X, 43.282, -139.404])
  banner(a.flag, [X + 1.705, 41.899, -139.404], 3.431, 1.81, front, 0.269)
  for (const z of [-142, -136]) {
    rail(m.iron, [202.19, 33.551, z], [202.19, 36.925, z], 0.042)
    rail(m.iron, [201.482, 36.934, z], [202.907, 36.934, z], 0.027)
  }
  // The carved upper arch stands behind the stair landing. Alternating small
  // pinnacles, shafts, round bosses and capstones break up the tracery.
  const portal = wall(X, -153.619, front)
  portal.arch(0, 5.994, 0.021, 4.418, 2.251, 2.075, 0.412)
  portal.door(0, 5.993, 0.044, 2.493)
  for (let i = -3; i <= 3; i++) {
    portal.b(m.stone, i * 0.711, 11.205, 0.083, 0.647, 0.508, 0.197, 1.195)
    rail(m.cast, portal.pos(i * 0.711, 11.21, 0.151), portal.pos(i * 0.711, 11.21, 0.279), 0.174, 0.108, 8)
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const d = s * (2.271 + 0.131 * i)
      rail(m.stone, portal.pos(d, 6.102, 0.31), portal.pos(d, 11.481, 0.31), 0.079, 0.079, 6, 1.312)
    }
    portal.b(m.stone, 2.482 * s, 8.261, 0.284, 0.534, 0.253, 0.435)
    rail(
      m.stone,
      portal.pos(s * 2.478, 11.465, 0.297),
      portal.pos(s * 2.478, 11.844, 0.297),
      0.206,
      0.029,
      6,
      1.422,
    )
  }
  portal.b(m.stone, 0, 11.563, 0.168, 5.411, 0.157, 0.359, 1.229)
  // Lower plaza, vault and the stairs either side of the rounded balcony.
  block(198.782, 214.818, -159.104, -153.451, 5.859, -4.281)
  block(198.646, 214.954, -159.266, -153.469, 6.016, 5.847, m.cast)
  const lower = wall(X, -159.104, front)
  lower.arch(0, 1.17, 0.005, 3.58, 2.161, 1.037, 0.424)
  lower.door(0, 1.17, 0.036, 2.68)
  for (const [h, r1, r2, mat] of [
    [5.15, 0.256, 0.471, m.cast],
    [5.231, 0.471, 0.734, m.stone],
    [5.423, 0.734, 0.954, m.stone],
    [5.653, 0.954, 1.075, m.cast],
    [5.862, 1.076, 1.126, m.stone],
    [6.082, 1.125, 1.176, m.stone],
  ] as const)
    rail(mat, [X, h, -159.394], [X, h + 0.255, -159.394], r1, r2, 18)
  rail(m.stone, [X, 6.327, -159.394], [X, 6.462, -159.394], 1.236, 1.236, 20, 1.246)
  banner(a.seal, [X, 5.899, -160.557], 0.593, 0.594, front)
  block(195.417, 218.18, -163.683, -159.039, 1.17, -3, m.cast)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 26; j++) {
      const x = X + s * (9.24 - j * 0.241),
        y = 1.171 + (j + 1) * 0.1863
      box(m.cast, x, y - 2.796, -158.631, 0.25, 5.59, 2.616, 0, 0.856)
      box(m.stone, x, y - 1.396, -160.041, 0.248, 4.197, 0.278, 0, 1.025)
    }
    const trim = new T.BoxGeometry(8.147, 0.152, 0.416).rotateZ(-s * 0.659)
    add(trim, m.stone, [X + s * 6.192, 4.435, -160.016], 1.254)
    lower.b(m.stone, s * 2.705, 3.029, 0.304, 0.59, 1.321, 0.514, 1.207)
    lower.b(m.iron, s * 2.705, 3.091, 0.565, 0.267, 0.687, 0.161)
    lower.b(lamp, s * 2.705, 3.091, 0.674, 0.179, 0.535, 0.063)
    for (let j = 0; j < 3; j++) lower.b(m.iron, s * 2.705, 2.891 + j * 0.19, 0.714, 0.231, 0.034, 0.079)
    shade(X + s * 5.634, 1.164, -162.114, 1.287)
    shade(X + s * 5.617, 6.015, -155.743, 1.176)
    post(X + s * 3.187, 1.17, -163.262, 0.872)
    box(m.stone, X + s * 7.803, 6.313, -156.564, 0.333, 0.664, 6.426)
  }
  for (let j = 0; j < 21; j++) {
    const z = -171.8 + j * 0.4,
      y = -2.49 + ((j + 1) * 3.66) / 21
    box(m.cast, X, y - 1.076, z, 4.061, 2.154, 0.409, 0, 0.827 + rand() * 0.125)
    for (const s of [-1, 1]) box(m.rough, X + s * 2.042, y - 1.11, z, 0.441, 3.361, 0.409, 0, 0.921)
    if (j % 5 === 0) rail(aluminum, [X, y, z], [X, y + 0.912, z], 0.027)
  }
  rail(aluminum, [X, -1.439, -171.837], [X, 2.082, -163.789], 0.039)
  for (const s of [-1, 1]) {
    const g = new T.BoxGeometry(0.533, 0.113, 9.238).rotateX(-0.411)
    add(g, m.stone, [X + s * 2.04, -0.026, -167.801], 1.291)
    rail(m.stone, [X + s * 2.067, -2.788, -171.863], [X + s * 2.067, -1.511, -171.863], 0.297, 0.307, 12)
  }
  // Crossing over the Campus River on the Dunn Meadow axis.
  block(205.034, 208.566, -194, -171.996, -2.491, -2.803, m.cast)
  for (let i = 0; i < 36; i++)
    box(m.stone, X, -2.49, -193.717 + i * 0.608, 3.479, 0.004, 0.596, 0, 0.855 + rand() * 0.18)
  for (const s of [-1, 1]) {
    const x = X + s * 1.781
    for (const y of [-2.301, -1.44]) box(m.iron, x, y, -183, 0.083, 0.071, 21.927)
    for (let j = 0; j < 92; j++) box(m.iron, x, -1.886, -193.924 + j * 0.24, 0.029, 0.884, 0.031)
    for (let j = 0; j < 8; j++) {
      const z = -193.781 + j * 3.057
      box(m.stone, x, -2.128, z, 0.251, 1.536, 0.298)
      box(m.stone, x, -1.329, z, 0.318, 0.11, 0.342, 0, 1.32)
    }
    post(X + s * 1.986, -2.507, -193.65, 1.038)
  }
  // West terrace. The tall Collegiate Gothic window bays are set behind the
  // glass-fronted cafe and its outdoor dining space.
  block(154.28, 198.861, -158.454, -129.645, 5.956)
  block(154.682, 198.558, -149.584, -129.468, 10.406, 5.946)
  block(154.445, 198.354, -149.953, -129.127, 10.682, 10.392, m.cast)
  block(155.764, 197.224, -149.748, -130.693, 10.74, 10.657, m.iron, 0.541)
  const cafe = wall(176.458, -149.588, front)
  for (let j = -10; j <= 10; j++) {
    cafe.b(m.pane, j * 1.967, 7.92, 0.076, 1.923, 3.693, 0.221, 0.824)
    cafe.b(aluminum, j * 1.967, 7.92, 0.2, 0.069, 3.761, 0.077)
  }
  cafe.b(aluminum, 0, 8.953, 0.216, 41.481, 0.088, 0.094)
  cafe.b(m.stone, 0, 9.957, 0.156, 42.637, 0.308, 0.66)
  for (const x of [157.31, 163.21, 169.11, 175.01, 180.91, 186.81, 192.71]) shade(x, 5.971, -153.609, 1.812)
  block(154.275, 197.631, -158.752, -158.286, 6.655, 5.925)
  block(154.189, 197.681, -158.853, -158.115, 6.787, 6.627, m.stone, 1.287)
  const terrace = wall(175.731, -158.452, front)
  for (let j = -4; j <= 4; j++) {
    terrace.b(stone, j * 4.761, 0.609, 0.138, 0.623, 10.716, 0.519, 0.865)
    terrace.b(m.stone, j * 4.761, 5.799, 0.151, 0.867, 0.35, 0.523)
  }
  block(154.473, 163.941, -130.629, -110.031, 19.293)
  block(154.321, 164.021, -130.736, -109.837, 19.492, 19.277, m.stone, 1.246)
  block(163.41, 199.125, -129.742, -112.134, 16.329)
  roof(181.36, -120.938, 35.51, 17.609, 16.312, 7.789)
  const hall = wall(181.363, -129.741, front)
  const commons = wall(181.363, -112.137)
  for (let j = -3; j <= 3; j++) {
    const d = j * 4.94
    hall.arch(d, 10.552, 0.029, 2.964, 3.106, 1.583, 0.278)
    for (const s of [-1, 1]) {
      hall.window(d + s * 0.551, 12.432, 0.769, 3.42, 1, 0.101)
      rail(
        m.stone,
        hall.pos(d + s * 0.551, 14.27, 0.217),
        hall.pos(d + s * 0.551, 14.27, 0.34),
        0.294,
        0.229,
        8,
      )
      hall.b(stone, d + s * 2.142, 13.172, 0.243, 0.411, 5.456, 0.792)
      hall.b(m.stone, d + s * 2.142, 15.922, 0.236, 0.454, 0.279, 0.837, 1.283)
    }
    commons.arch(d, 6.204, 0.015, 3.172, 7.474, 1.724, 0.292)
    commons.window(d, 10.12, 0.887, 7.427, 3, 0.073)
    for (const h of [8.801, 11.764]) commons.b(m.stone, d, h, 0.232, 3.18, 0.152, 0.194)
    commons.b(stone, d + 2.349, 10.086, 0.178, 0.572, 11.879, 0.697)
  }
  const west = wall(154.473, -120.33, -east)
  for (let j = 0; j < 4; j++) for (const d of [-5.876, 0, 5.876]) west.window(d, 3.336 + j * 4.011)
  for (const s of [-1, 1]) {
    const f = wall(159.148, s > 0 ? -110.031 : -130.629, s > 0 ? 0 : front)
    for (let j = 0; j < 3; j++) f.window(0, 8.182 + j * 3.966)
    f.b(m.cast, 0, 17.644, 0.041, 9.571, 0.191, 0.218)
  }
  // Terrace behind the tower, south doors and curved-down Campus Road approach.
  block(198.616, 215.998, -131.327, -108.98, 10.017)
  block(198.761, 215.913, -131.329, -118.479, 15.733)
  const towerRear = wall(206.966, -108.975)
  towerRear.arch(0, 5.113, 0.101, 3.068, 2.787, 1.348)
  towerRear.door(0, 5.209, 0.108)
  for (const s of [-1, 1]) {
    towerRear.window(s * 5.252, 7.42, 0.707, 2.293, 3)
    towerRear.b(stone, s * 7.619, 6.034, 0.307, 0.774, 8.415, 0.739)
    post(206.971 + s * 4.694, 5.326, -104.361, 0.931)
  }
  banner(a.label, towerRear.pos(0, 9.619, 0.171), 6.019, 0.756, 0)
  for (let j = 0; j < 3; j++)
    for (const d of [-5.51, -1.077, 1.077, 5.51]) {
      const f = wall(X, j === 0 ? -118.479 : -131.025)
      f.window(d, 13.426 + j * 1.881)
    }

  // Gabled east range and its paired gable windows and dormers.
  block(215.212, 243.559, -154.711, -112.694, 6.024)
  block(214.614, 243.622, -145.598, -128.199, 16.077, 5.583)
  roof(229.111, -136.906, 28.992, 17.414, 16.014, 7.012)
  block(215.906, 244.191, -128.498, -112.603, 14.747)
  roof(230.103, -120.551, 28.482, 15.933, 14.748, 5.383)
  const eastFacing = wall(229.146, -145.594, front)
  const southFacing = wall(230.114, -112.598)
  for (let j = -3; j <= 3; j++) {
    const d = j * 3.812
    for (const f of [eastFacing, southFacing]) {
      const r = f === eastFacing ? 16.033 : 14.74
      f.window(d, r - 2.05, 0.616, 1.934)
      f.window(d, r - 5.675, 0.61, 2.422)
      f.b(m.stone, d, r - 5.82, 0.129, 1.516, 0.138, 0.228, 1.217)
      if (j % 2 === 0) {
        f.gable(d, r - 0.086, 0.212, 3.267, 2.341, 3.128)
        f.window(d, r + 0.257, 0.573, 1.27, 2, 0.242)
      } else {
        f.b(stone, d, r + 1.644, -1.924, 1.866, 2.042, 2.131)
        f.b(slate, d, r + 2.732, -1.91, 2.078, 0.188, 2.39)
        f.window(d, r + 1.833, 0.632, 1.374, 2, -0.872)
      }
    }
  }
  block(228.709, 238.982, -149.711, -145.383, 14.727)
  roof(233.847, -147.635, 4.312, 10.308, 14.712, 4.891, east)
  const gableFace = wall(233.847, -149.717, front)
  for (const s of [-1, 1]) {
    gableFace.window(s * 1.943, 12.7, 0.673, 1.731)
    gableFace.window(s * 1.943, 8.835, 0.593, 2.539, 3)
  }
  gableFace.window(0, 16.378, 0.683, 1.335, 1)
  // The large meeting hall encloses a flat-roofed center. Six skylights sit
  // between its pitched perimeter roofs. North end towers open toward 7th.
  block(243.292, 314.227, -145.746, -115.093, 14.526)
  block(248.829, 309.921, -139.835, -120.203, 14.945, 14.439, m.iron, 0.479)
  for (const s of [-1, 1]) {
    const x = 281.841 + s * 14.242
    for (let i = -1; i <= 1; i++) {
      box(aluminum, x + i * 5.212, 15.211, -129.746, 4.686, 0.593, 4.622)
      box(m.pane, x + i * 5.212, 15.537, -129.746, 4.364, 0.106, 4.312)
      box(aluminum, x + i * 5.212, 15.607, -129.746, 0.072, 0.083, 4.424)
    }
    const z = s < 0 ? -145.736 : -115.095
    const g = new T.BoxGeometry(52.654, 0.218, 8.496).rotateX(s * 0.748)
    add(g, slate, [282.713, 17.359, z - s * 3.101], 0.917, 5.729)
    const side = wall(282.674, z, s < 0 ? pi : 0)
    for (let j = -5; j <= 5; j++) {
      const d = j * 4.686
      if (s > 0) side.window(d, 10.26, 0.843, 3.682, 3)
      else if (j % 3 === 0) side.window(d, 6.242, 0.543, 1.876, 2)
      side.b(stone, d + 2.229, 7.228, 0.189, 0.416, 13.661, 0.751, 0.962)
    }
    side.b(m.stone, 0, 13.781, 0.122, 52.721, 0.177, 0.328)
  }
  for (const [x, w, z1, z2, h] of [
    [254.239, 14.458, -162.518, -105.128, 15.919],
    [309.021, 13.577, -152.42, -102.438, 15.686],
  ]) {
    const l = x - w * 0.5,
      r = x + w * 0.5
    block(l, r, z1, z2, h)
    roof(x, (z1 + z2) * 0.5, z2 - z1, w, h, 6.456, east)
    for (const s of [-1, 1]) {
      const f = wall(x, s < 0 ? z1 : z2, s < 0 ? front : 0)
      f.window(0, h + 2.018, 0.579, 2.246, 2)
      for (const k of [-1, 1]) {
        f.b(stone, k * w * 0.455, h * 0.5, 0.149, 0.695, h + 0.72, 0.687)
        f.b(m.stone, k * w * 0.455, h + 0.443, 0.161, 0.756, 0.247, 0.734)
      }
      f.arch(0, h - 9.59, 0.013, 7.667, 7.351, 2.493, 0.493)
      f.window(0, h - 6.135, 1.091, 6.315, 6, 0.137, 0.198)
      for (const dy of [-7.523, -5.331]) f.b(m.stone, 0, h + dy, 0.317, 7.778, 0.186, 0.218, 1.174)
      f.door(0, s < 0 ? 0.123 : 5.899, 0.175)
    }
    const side = wall(l, z1 + 10.921, -east)
    for (let i = 0; i <= 3; i++) side.window((i - 1.5) * 3.147, 8.866, 0.692, 3.049, 3)
  }

  // Biddle Hotel. The eastern tower has a separate metal pyramid with a
  // continuous louvered lantern and finial above its stone crown.
  block(311.768, 327.86, -132.247, -96.637, 15.765)
  roof(319.844, -114.406, 35.591, 16.111, 15.751, 6.352, east)
  block(319.735, 338.268, -131.226, -112.968, 26.768)
  block(319.481, 338.523, -131.558, -112.689, 27.024, 26.639, m.iron)
  for (let i = 0; i < 5; i++)
    box(aluminum, 329, 27.103 + 0.293 * i, -122.094, 19.119, 0.144, 18.647, 0, 0.775 + i * 0.04)
  const pyramid = new T.ConeGeometry(1, 1, 4).rotateY(pi / 4).scale(13.878, 3.651, 13.428)
  add(pyramid, aluminum, [328.991, 30.194, -122.057])
  rail(m.iron, [329, 31.877, -122.043], [329, 34.24, -122.043], 0.096, 0.043)
  add(new T.SphereGeometry(0.218, 8, 6), m.brass, [329, 33.539, -122.043])
  for (const dir of [-1, 1]) {
    const f = wall(329, dir < 0 ? -131.221 : -112.975, dir < 0 ? front : 0)
    for (const off of [-6.161, -2.105, 2.105, 6.161]) {
      f.b(stone, off, 16.961, 0.085, 3.512, 15.817, 0.174)
      for (let j = 0; j < 5; j++) f.window(off, 10.133 + 3.118 * j, 0.606, 1.527, 2, 0.174)
    }
    f.b(m.cast, 0, 24.791, 0.137, 18.576, 0.216, 0.212, 0.741)
    f.b(m.stone, 0, 26.59, 0.171, 18.696, 0.23, 0.218, 1.244)
  }
  // Long hotel wing with alternating high cross gables and paired casements.
  block(337.831, 370.606, -130.411, -113.429, 17.527)
  roof(354.242, -121.921, 32.739, 16.982, 17.536, 6.624)
  block(352.104, 370.603, -129.462, -44.277, 17.61)
  roof(361.348, -86.891, 84.876, 18.612, 17.6, 7.594, east)
  function hotelBay(f: ReturnType<typeof wall>, d: number, large: boolean, low: number) {
    const h = 17.599
    const width = large ? 8.299 : 4.812
    f.gable(d, h - 0.026, 0.286, width, large ? 4.739 : 2.726, large ? 6.446 : 3.686)
    f.window(d, h + 0.627, 0.692, 1.612, 2, 0.291)
    for (let y = 15.543; y > low; y -= 3.161) {
      if (large) for (const s of [-1, 1]) f.window(d + s * 1.666, y, 0.716, 1.517, y < 5 ? 3 : 2)
      else f.window(d, y, 0.668, 1.476, y < 5 ? 3 : 2)
    }
    f.b(stone, d - width * 0.503, 10.216, 0.087, 0.341, 14.871, 0.346)
    f.b(m.stone, d, 6.348, 0.054, width, 0.148, 0.321, 1.256)
  }
  for (const s of [-1, 1]) {
    const f = wall(s > 0 ? 370.604 : 352.108, -86.91, s * east)
    for (let j = 0; j < 14; j++) {
      const d = -38.932 + j * 5.972
      if (s < 0 && d < -26.409) continue
      hotelBay(f, d, j === 0 || j === 6 || j === 13, s < 0 ? 4.251 : 1.265)
    }
  }
  for (let j = 0; j < 5; j++)
    hotelBay(wall(354.489, -130.413, pi), -12.256 + j * 6.412, j === 0 || j === 4, 1.123)
  const end = wall(361.313, -44.269)
  for (let i = -2; i <= 2; i++)
    for (let j = 0; j < 4; j++) end.window(i * 3.282, 6.866 + j * 3.093, 0.657, 1.557)
  end.window(0, 20.252, 0.645, 2.137)
  block(319.492, 338.167, -145.786, -131.154, 7.576)
  block(319.362, 338.366, -146.011, -130.792, 7.846, 7.563, m.iron, 0.735)
  const lobby = wall(328.917, -145.792, pi)
  for (let j = -3; j <= 3; j++) lobby.window(j * 2.532, 5.066, 0.691, 2.039, 2)
  for (const d of [-7.651, -4.841, 4.841, 7.651]) lobby.window(d, 1.438, 0.664, 2.256, 2)
  lobby.arch(0, -0.721, 0.02, 3.719, 2.966, 1.348, 0.375)
  lobby.door(0, -0.695, 0.057, 3.36)
  banner(a.hotel, lobby.pos(0, 5.195, 0.383), 3.713, 1.951, front)

  // Faceted porte-cochère. The spandrel is a true opening so the covered
  // arcade stays open between the drop-off, the lobby and the hotel.
  function arcade(x: number, z: number, yaw: number, count: number) {
    const t = wall(x, z, yaw),
      w = 4.348
    const shape = new T.Shape()
    shape.moveTo(-w * 0.5, 1.873)
    shape.lineTo(-1.797, 1.873)
    shape.quadraticCurveTo(0, 3.621, 1.797, 1.873)
    shape.lineTo(w * 0.5, 1.873)
    shape.lineTo(w * 0.5, 3.331)
    shape.lineTo(-w * 0.5, 3.331)
    shape.closePath()
    for (let j = 0; j <= count; j++) {
      const d = (j - count * 0.5) * w
      for (const k of [0, -3.732]) {
        t.b(m.stone, d, 0.61, k - 0.129, 0.744, 2.818, 0.692, 1.208)
        t.b(m.cast, d, -0.431, k - 0.124, 0.877, 0.741, 0.816)
        t.b(m.stone, d, 1.876, k - 0.128, 0.841, 0.225, 0.792, 1.414)
        if (j !== count) t.panel(shape, m.stone, d + w * 0.5, 0, k - 0.44, 0.642, 1.231)
      }
    }
    t.b(m.stone, 0, 3.206, -1.979, count * w + 0.62, 0.297, 4.316, 1.25)
    for (let j = 0; j < 2; j++) {
      const g = new T.BoxGeometry(count * w + 0.971, 0.127, 2.653).rotateX((j ? 1 : -1) * 0.267).rotateY(yaw)
      add(g, aluminum, t.pos(0, 3.754, j ? -0.748 : -3.244), 0.61)
    }
    for (let j = 0; j <= count * 5; j++) {
      const u = (j - count * 2.5) * w * 0.2
      rail(m.iron, t.pos(u, 3.457, 0.54), t.pos(u, 4.169, -1.98), 0.016, 0.016, 5)
    }
  }
  arcade(344.871, -139.155, pi * 0.715, 4)
  arcade(356.697, -133.747, pi, 3)
  function planter(x: number, y: number, z: number) {
    rail(m.iron, [x, y, z], [x, y + 0.593, z], 0.357, 0.563, 12)
    rail(m.cast, [x, y + 0.522, z], [x, y + 0.618, z], 0.581, 0.581, 12)
    add(new T.SphereGeometry(0.711, 8, 5).scale(1, 0.64, 1), green, [x, y + 0.687, z])
    for (let j = 0; j < 12; j++) {
      const r = 0.545 * rand() + 0.218,
        t = (pi * j) / 6
      add(
        new T.IcosahedronGeometry(0.123, 0),
        j % 3 ? crimson : m.white,
        [x + Math.cos(t) * r, y + 1.271 - r * 0.496, z + Math.sin(t) * r],
        1.443,
      )
    }
  }
  for (const x of [325.593, 332.411]) planter(x, -0.747, -146.632)
  for (const s of [-1, 1]) {
    planter(X + s * 2.752, 6.002, -154.984)
    planter(X + s * 3.417, 1.169, -160.526)
    post(331 + s * 13.187, -0.711, -152.619)
  }
}
