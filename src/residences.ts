import * as T from 'three/webgpu'
import { add, box, m, material, rail, type Mat, type Point } from './builder'
import { lettering } from './lettering'
import { level } from './site'
import type { MapData, Poly } from './world'
import type { HousingSite } from './housingSite'

type Building = MapData['buildings'][number]
// Codes are grouped by residence center, including attached lounges and commons.
// First code is the approach side. Storeys exclude the mechanical penthouses.
type Hall = [string, string, number[], number, number, number, number, number]
const halls: Hall[] = [
  // name, footprints, approach, storeys, bay spacing, sash width, sash height, atlas column
  ['Ashton Center', '272 275 276 277 280 278 279 282', [1226.1, -389.8, 55, 17], 3, 3.3, 1.22, 2.39, 0],
  ['Briscoe Quadrangle', '433', [641.8, -1299.2, 255, 14], 11, 4.3, 2.85, 1.72, 2],
  ['Collins LLC', '043 045 047', [224.6, -505.8, 289, 17], 4, 4.1, 2.1, 1.62, 3],
  ['Eigenmann Hall', '313', [1500.3, -540, 133, 23], 14, 5.68, 4.18, 2.84, 4],
  ['Forest Quadrangle', '257', [1224.8, 236.8, 342, 14], 11, 4.16, 2.34, 1.65, 2],
  ['Foster Quadrangle', '453 455 456 461 462 454', [702.9, -963.5, 114, 18], 4, 4.1, 2.74, 1.57, 2],
  ['McNutt Quadrangle', '439 437 441', [640, -1100, 266, 4], 4, 4.62, 2.3, 2.14, 5],
  ['Read Hall', '227', [1013.7, 112.8, 359, 14], 6, 3.48, 1.83, 1.64, 1],
  ['Spruce Hall', '298', [1227.1, 82.6, 42, 17], 4, 3.58, 1.25, 1.84, 1],
  ['Teter Quadrangle', '243', [1162, -512.9, 170, 19], 5, 3.3, 1.23, 2.03, 0],
  ['Walnut Grove', '436 440', [527.4, -1184.4, 238, 17], 4, 4.5, 2.07, 2.36, 1],
  ['Wells Quadrangle', '141 109', [598.7, 230.4, 0, 15], 4, 4.2, 2.33, 1.73, 3],
  ['Willkie Quadrangle', '301 297 299', [1349.3, -36.2, 63, 21], 11, 4.25, 2.53, 1.68, 2],
  ['Wright Quadrangle', '237', [1017.5, -427.1, 87, 13], 4, 3.54, 1.36, 1.61, 1],
  ['Campus View Apartments', '529', [1470.1, -737.3, 36, 17], 10, 5.14, 3.59, 1.69, 2],
  ['Tulip Tree Apartments', '555', [1887.6, -680.5, 82, 19], 11, 4.35, 3.62, 3.03, 6],
  ['University East', '223', [1076.8, 235.7, 1, 15], 4, 3.62, 1.92, 1.65, 1],
  [
    'Union Street Center',
    '276C 276A 276B 276D 276E 276F 276G',
    [1490.3, -457.7, 276, 17],
    4,
    3.23,
    1.52,
    1.95,
    1,
  ],
  ['3rd and Union', '296', [1411.6, 251.5, 1, 15], 4, 3.75, 1.42, 1.88, 1],
  ['Mason Hall', '304', [1436.7, -185.3, 179, 14], 3, 3.6, 1.67, 1.78, 1],
  ['Hillcrest Apartments', '401', [60.77, -605.23, 247, 13], 3, 3.7, 1.7, 1.54, 2],
]

// One shared sash atlas. Different glazing bars, transoms, shades and reflection
// gradients per style. A room needs only two triangles plus its projecting sill.
function windowAtlas() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const ctx = canvas.getContext('2d')!
  for (let row = 0; row < 4; row++)
    for (let col = 0; col < 8; col++) {
      ctx.save()
      ctx.translate(col * 128, row * 128)
      const light = col === 3 || col === 5
      const fill = (color: string, x: number, y: number, w: number, h: number) => {
        ctx.fillStyle = color
        ctx.fillRect(x, y, w, h)
      }
      fill('#363b3a', 0, 0, 128, 128)
      fill(light ? '#dfd6be' : '#858783', 4, 5, 120, 120)
      const glass = ctx.createLinearGradient(0, 0, 0, 128)
      glass.addColorStop(0, '#1c2e36')
      glass.addColorStop(0.24, ['#619193', '#68848f', '#45656a', '#526e77'][row])
      glass.addColorStop(0.8, '#273c42')
      glass.addColorStop(1, '#1c3036')
      ctx.fillStyle = glass
      ctx.fillRect(8, 9, 112, 111)
      const bars = [1, 2, 3, 3, 6, 3, 4, 4][col]
      for (let j = 0; j < bars; j++) {
        const x = 8 + (j * 112) / bars
        const drop = [0, 14, 58, 97][(row + (j === 0 ? 1 : 0)) % 4]
        fill('#bbb49b70', x, 9, 112 / bars, drop)
        for (let k = 11; k < 9 + drop; k += 4) fill('#30333035', x, k, 112 / bars, 1)
        if (j) {
          const w = col === 5 ? 12 : light ? 6 : 3
          fill('#202a2a', x - w / 2 - 1, 9, w + 2, 111)
          fill(light ? '#e2d8be' : '#758484', x - w / 2, 9, w, 111)
        }
      }
      for (const y of [[69], [84], [40], [38, 67, 95], [85], [65], [30, 79], [26, 98]][col]) {
        fill('#1b2224', 8, y, 112, 4)
        fill(light ? '#e9e1cb' : '#9ba6a2', 8, y, 112, 2)
      }
      fill('#14161754', 7, 7, 115, 7)
      fill('#171d2145', 7, 7, 4, 115)
      fill('#f8ebd5', 2, 123, 124, 3)
      ctx.restore()
    }
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 8
  const mat = material(0xffffff, '', 0.32, 0.12)
  mat.map = tex
  return mat
}
let glazing: Mat
let print: ReturnType<typeof lettering>

function wall(a: number[], b: number[]) {
  const x = (a[0] + b[0]) / 2,
    z = (a[1] + b[1]) / 2
  const yaw = Math.atan2(b[1] - a[1], a[0] - b[0])
  const length = Math.hypot(b[1] - a[1], a[0] - b[0])
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  const at = (u: number, y: number, d: number): Point => [x + c * u + s * d, y, z - s * u + c * d]
  function block(mat: Mat, u: number, y: number, d: number, w: number, h: number, depth: number, tint = 1) {
    box(mat, ...at(u, y, d), w, h, depth, 0, tint, yaw, 2.2)
  }
  return { at, block, length, yaw, x, z }
}
type Face = ReturnType<typeof wall>

function perimeter(points: Poly, inside = false) {
  const p = points.slice()
  const area = p.reduce((v, [x, z], i) => v + x * p[(i + 1) % p.length][1] - z * p[(i + 1) % p.length][0], 0)
  if (area < 0 !== inside) p.reverse()
  return p.map((a, i) => wall(a, p[(i + 1) % p.length])).filter((f) => f.length > 0.018)
}

// The campus footprint often represents a whole complex at grade. Follow
// the individual tower returns above its low central dining / lobby roof.
function masses(b: Building, storeys: number) {
  const p = b.p
  const parts: { p: Poly; bottom: number; top: number; holes?: Poly[] }[] = []
  let podium = storeys
  function upper(points: Poly, top = storeys) {
    parts.push({ p: points, bottom: podium, top })
  }
  switch (b.code) {
    case 'BL433':
      podium = 2
      upper([...p.slice(18, 33), [578, -1289]])
      upper([...p.slice(53), ...p.slice(0, 3), [597, -1326]])
      break
    case 'BL257':
      podium = 2
      upper([...p.slice(11, 27), [1243.6, 188.7], [1232, 176.3], [1248, 160]])
      upper([...p.slice(33, 49), [1198, 160], [1214, 176.3], [1203, 188.5]])
      break
    case 'BL313':
      podium = 2
      upper([...p.slice(62), ...p.slice(0, 7), [1553, -491]])
      break
    case 'BL227':
      podium = 2
      upper([
        p[0],
        p[2],
        p[7],
        p[13],
        [1026, 39],
        p[35],
        p[43],
        p[50],
        p[52],
        [1013, 51],
        p[66],
        p[68],
        p[77],
        p[79],
        [1000, 39],
        p[93],
        p[95],
        p[104],
        p[106],
        [1013, 26],
      ])
      break
    case 'BL243':
      if (p.length > 80) {
        podium = 2
        upper([...p.slice(94), ...p.slice(0, 15)])
        upper([...p.slice(55, 76)])
        upper(p.slice(22, 48), 9)
      }
      break
    case 'BL439':
      podium = p.length < 15 ? 1 : 2
      break
    case 'BL453':
      podium = 9
      break
    case 'BL454':
    case 'BL299':
      podium = 2
      break
    case 'BL278':
    case 'BL279':
    case 'BL282':
      podium = 1
      break
  }
  parts.unshift({ p, bottom: 0, top: podium, holes: b.holes })
  return parts
}

function deck(points: Poly, y: number, holes: Poly[] = []) {
  const ring = (p: Poly) => p.map(([x, z]) => new T.Vector2(x, -z))
  const shape = new T.Shape(ring(points))
  shape.holes = holes.map((h) => new T.Path(ring(h)))
  add(new T.ShapeGeometry(shape).rotateX(-Math.PI / 2), m.cast, [0, y, 0], 0.39, 4)
}

function ridge(x: number, z: number, y: number, w: number, d: number, northSouth = false) {
  const g = new T.Shape()
  g.moveTo(-d / 2, 0)
  g.lineTo(0, d * 0.36)
  g.lineTo(d / 2, 0)
  g.closePath()
  const roof = new T.ExtrudeGeometry(g, { depth: w, bevelEnabled: false })
  roof.translate(0, 0, -w / 2)
  if (!northSouth) roof.rotateY(Math.PI / 2)
  add(roof, m.cast, [x, y - 0.1, z], 0.24, 2)
}

// A projecting gate, stepped coping and cut-stone voussoirs for the two
// collegiate Gothic quadrangles. The entry is a closed exterior.
function gate(f: Face, base: number, twins: boolean) {
  const { block, at } = f
  const h = twins ? 21 : 18
  block(m.stone, 0, base + h / 2, 0.27, 10, h, 1.05)
  for (const y of [6.9, 13.3, h - 0.6, h]) block(m.white, 0, base + y, 0.43, 10.3, 0.23, 1.14)
  for (let j = -4; j <= 4; j++) block(m.stone, j * 1.15, base + h + 0.33, 0.33, 0.82, 0.75, 1)
  for (const sign of [-1, 1]) {
    if (twins) {
      const x = sign * 4.65
      rail(m.stone, at(x, base, 0.96), at(x, base + h + 1.2, 0.96), 1.56, 1.56, 8)
      for (const y of [6.8, 15.3, h + 0.95])
        rail(m.white, at(x, base + y, 0.96), at(x, base + y + 0.27, 0.96), 1.69, 1.69, 8)
      for (let j = 0; j < 8; j++)
        block(
          m.stone,
          x + 1.22 * Math.cos((j * Math.PI) / 4),
          base + h + 1.6,
          0.96 + 1.22 * Math.sin((j * Math.PI) / 4),
          0.67,
          0.87,
          0.72,
        )
    }
    block(m.white, sign * 2.62, base + 1.96, 0.99, 0.47, 4, 0.65)
  }
  block(m.iron, 0, base + 1.91, 0.88, 4.8, 3.92, 0.15)
  for (let j = 0; j < 24; j++) {
    const a = ((j + 0.5) * Math.PI) / 24
    const r = 2.62
    const stone = new T.BoxGeometry(0.37, 0.52, 0.6).rotateZ(a + Math.PI / 2).rotateY(f.yaw)
    add(stone, m.white, at(r * Math.cos(a), base + 3.87 + r * Math.sin(a), 1), j % 2 ? 0.95 : 1.05)
  }
  add(new T.CircleGeometry(2.44, 32, 0, Math.PI).rotateY(f.yaw), m.iron, at(0, base + 3.87, 0.92))
  for (const y of [9, 11.8, 15.6]) {
    block(m.white, 0, base + y, 0.88, 3.5, 2.25, 0.54)
    for (let j = -1; j <= 1; j++) block(m.pane, j, base + y, 1.18, 0.82, 1.9, 0.1)
    block(m.white, 0, base + y + 0.09, 1.25, 3.2, 0.095, 0.09)
  }
}

function entry(f: Face, title: string, cathedral: boolean, colonnade: boolean) {
  const { block, at } = f
  const ground = level(f.x, f.z) + 0.09
  const depth = cathedral ? 1 : 0
  const span = cathedral ? 4.2 : Math.min(5.8, f.length - 0.25)
  block(m.cast, 0, ground - 0.2, depth + 0.65, span + 0.25, 0.4, 1.8, 0.78)
  block(m.iron, 0, ground + 1.54, depth + 0.1, span, 3.15, 0.19)
  for (const sign of [-1, 1]) {
    block(m.pane, 0.58 * sign, ground + 1.25, depth + 0.21, 1.08, 2.38, 0.09, 1.39)
    block(m.pane, (span / 4 + 0.59) * sign, ground + 1.44, depth + 0.21, span / 2 - 1.32, 2.66, 0.08, 1.88)
    block(m.iron, 0.59 * sign, ground + 0.22, depth + 0.27, 1.08, 0.3, 0.08)
    block(m.brass, 0.18 * sign, ground + 1.24, depth + 0.32, 0.045, 0.73, 0.07)
    block(m.lamp, (span / 2 + 0.36) * sign, ground + 2.22, depth + 0.23, 0.18, 0.48, 0.23)
  }
  block(m.pane, 0, ground + 2.77, depth + 0.21, 2.27, 0.44, 0.1, 1.4)
  if (!cathedral) {
    const canopy = colonnade ? 6 : 2.45
    const width = colonnade ? 12 : span + 0.94
    block(m.iron, 0, ground + 3.38, canopy / 2 - 0.12, width, 0.2, canopy + 0.5)
    block(m.white, 0, ground + 3.51, canopy / 2 - 0.12, width + 0.14, 0.13, canopy + 0.64)
    for (const sign of [-1, 1]) {
      const x = sign * (width / 2 - 0.47)
      const [px, , pz] = at(x, 0, canopy - 0.36)
      const foot = Math.min(ground, level(px, pz)) - 0.2
      const postHeight = ground + 3.3 - foot
      block(m.iron, x, foot + postHeight / 2, canopy - 0.36, 0.16, postHeight, 0.16)
      if (colonnade) {
        const pierHeight = ground + 2 - foot
        block(m.stone, x, foot + pierHeight / 2, canopy - 0.36, 0.87, pierHeight, 0.87)
        for (const r of [-1, 1])
          rail(
            m.iron,
            at(x, ground + 1.96, canopy - 0.36),
            at(x + r * 1.44, ground + 3.31, canopy - 0.36),
            0.077,
          )
      }
    }
  }
  const signDepth = cathedral ? 1.39 : colonnade ? 6.3 : 2.76
  const w = Math.min(span, 0.183 * title.length + 0.56)
  block(m.iron, 0, ground + 3.43, signDepth - 0.07, w + 0.1, 0.57, 0.12)
  print(
    title,
    ...at(0, ground + 3.43, signDepth + 0.013),
    w,
    0.48,
    f.yaw,
    '#850d22',
    '#fffaf1',
    'bold 84px Georgia',
  )
}

function mainFace(faces: Face[], view: number[]) {
  const [x, z, heading] = view,
    a = (heading * Math.PI) / 180
  let best = -Infinity,
    selected = faces[0]
  for (const f of faces) {
    if (f.length < 5) continue
    const dx = x - f.x,
      dz = z - f.z
    const distance = Math.hypot(dx, dz)
    const facing = (dx * Math.sin(f.yaw) + dz * Math.cos(f.yaw)) / distance
    const aim = (-dx * Math.sin(a) + dz * Math.cos(a)) / distance
    const score = facing + aim * 3 - distance * 0.025
    if (score > best) {
      best = score
      selected = f
    }
  }
  return selected
}

function model(b: Building, hall: Hall, primary: boolean) {
  const [name, , view, floors, bay, width, height, column] = hall
  const id = b.code!.slice(2)
  const gothic = column === 3
  const ornate = id === '043' || id === '141'
  const banded = ['237', '227', '223'].includes(id)
  const rubble = banded || ['296', '298', '436', '440'].includes(id)
  const step = gothic ? 3.67 : column === 4 ? 3.22 : column === 6 ? 3.18 : column === 5 ? 3.44 : 3.31
  const grades = b.p.map(([x, z]) => level(x, z)).sort((a, b) => a - b)
  const base = grades[grades.length >> 1] + 0.22
  const low = grades[0] - 1.3
  const main = perimeter(b.p)
  // Explicit tower entrances on the east of Edmondson and south of Memorial.
  let door = mainFace(main, view)
  if (id === '298') door = wall([1240.9, 71.1], [1240.9, 63.1])
  if (id === '401') door = wall([42, -608.5], [42, -602.5])
  if (id === '141') door = wall([604.2, 197.45], [594.2, 197.45])
  if (id === '043') door = wall([200.79, -518.9], [200.79, -508.9])
  if (id === '227') door = wall([1016.6, 68.14], [1010, 68.14])
  if (id === '433') door = wall([584.6, -1313.6], [580.7, -1307.9])
  if (id === '301' || id === '297') {
    const z = id === '301' ? -49 : 121,
      x = id === '301' ? 1373.8 : 1374.8
    door = wall([x, z + 3], [x, z - 3])
  }
  const threshold = level(door.x, door.z)
  const coords: number[] = [],
    uvs: number[] = []
  function pane(f: Face, u: number, y: number, w: number, h: number, col: number, d: number) {
    const a = f.at(u - w / 2, y - h / 2, d),
      c = f.at(u + w / 2, y + h / 2, d)
    const row = Math.floor(Math.abs(a[0] * 13 + a[2] * 17 + y * 11)) % 4
    const left = (col + 0.015) / 8,
      right = (col + 0.985) / 8,
      top = 1 - (row + 0.015) / 4,
      bottom = 1 - (row + 0.985) / 4
    coords.push(...a, c[0], a[1], c[2], ...c, ...a, ...c, a[0], c[1], a[2])
    uvs.push(left, bottom, right, bottom, right, top, left, bottom, right, top, left, top)
  }
  const parts = masses(b, floors)
  for (const { p, holes, bottom, top } of parts) {
    const y = base + top * step + 0.46
    const start = bottom ? base + bottom * step + 0.46 : base
    deck(p, y, holes)
    const faces = bottom ? perimeter(p) : main.slice()
    for (const h of holes ?? []) faces.push(...perimeter(h, true))
    for (const f of faces) {
      const { block, at, length } = f
      const mat = rubble ? m.rough : m.stone
      const surface = (mat: Mat, from: number, to: number, d: number, tint: number) => {
        if (to <= from) return
        const g = new T.PlaneGeometry(length, to - from).rotateY(f.yaw)
        const uv = g.attributes.uv
        const scale = mat === m.rough ? 3.3 : mat === m.brick ? 2.2 : 3.1
        for (let i = 0; i < 4; i++)
          uv.setXY(i, (uv.getX(i) * length) / scale, (uv.getY(i) * (to - from)) / scale)
        add(g, mat, at(0, (from + to) / 2, d), tint, 1, false)
      }
      if (!bottom) surface(m.rough, low, base, 0, 0.83)
      surface(mat, start, y, 0, id === '436' || id === '440' ? 0.88 : 1)
      if (banded && top > 2) surface(m.brick, y - step - 0.45, y - 0.83, 0.024, 1.8)
      if (!bottom && !gothic) surface(m.rough, base, base + 0.54, 0.027, 0.95)
      block(m.white, 0, y + 0.06, 0, length + 0.14, 0.18, 0.32, 1.05)
      if (length < 0.84) continue
      if (length > 4) {
        block(m.cast, 0, y - 0.28, 0, length, 0.12, 0.21, 0.64)
        if (gothic || rubble || column === 5) block(m.white, 0, start + step, 0.01, length, 0.19, 0.31)
      }
      const shortCurve = ['227', '313', '301', '297', '299', '298', '439'].includes(id) && length < 3.5
      if (length < 2.5 && !shortCurve) continue
      const tower = top >= 9
      const lobby = top <= 2
      const curtain =
        (id === '298' && length > 7 && length < 10) ||
        ((id === '436' || id === '440') && length > 8 && length < 15) ||
        (id === '243' && tower && length < 9) ||
        (id === '529' && length < 16) ||
        shortCurve
      const count = curtain ? 1 : Math.max(1, Math.round((length - 0.48) / (lobby ? 3.58 : bay)))
      const pitch = length / count
      const pier = tower && ['433', '257', '313', '301', '297', '555'].includes(id)
      if (pier && length > 7) {
        for (let j = 0; j <= count; j++)
          block(
            m.white,
            -length / 2 + pitch * j,
            (y + start) / 2,
            0.05,
            id === '555' ? 0.24 : 0.45,
            y - start,
            0.38,
            0.96,
          )
      }
      if (curtain || column === 6) {
        surface(m.pane, start, y - 0.2, 0.044, 1.08)
        for (const s of [-1, 1])
          block(m.white, s * (length / 2 - 0.14), (y + start) / 2, 0.1, 0.26, y - start, 0.42)
      }
      for (let j = 0; j < count; j++) {
        const u = pitch * (j + 0.5) - length / 2
        const [x, , z] = at(u, 0, 0.1)
        const grade = level(x, z)
        const distance = Math.hypot(x - door.x, z - door.z)
        if (ornate && distance < 5.68) continue
        const modernBay = (id === '296' || id === '276C' || id === '529') && j % 5 === 2
        const strip = curtain || modernBay
        if (modernBay) block(m.iron, u, (y + start) / 2, 0.03, pitch * 0.92, y - start, 0.16)
        if (column === 0 && name === 'Ashton Center' && !lobby)
          block(m.cast, u, (y + start) / 2, 0.016, Math.min(pitch * 0.75, 1.44), y - start, 0.12, 0.54)
        if (gothic && j % 3 === 1) {
          const peak = new T.Shape()
          peak.moveTo(-1.86, 0)
          peak.lineTo(0, 2.29)
          peak.lineTo(1.86, 0)
          peak.closePath()
          const g = new T.ExtrudeGeometry(peak, { depth: 1.8, bevelEnabled: false })
            .translate(0, 0, -1.44)
            .rotateY(f.yaw)
          add(g, m.stone, at(u, y, 0))
          for (const s of [-1, 1]) rail(m.white, at(u + s * 1.94, y, 0.38), at(u, y + 2.36, 0.38), 0.115)
        }
        for (let story = bottom; story < top; story++) {
          const wide = lobby || strip || column === 6
          const w = wide ? pitch * (strip ? 0.88 : 0.85) : Math.min(width, pitch * 0.78)
          const h = wide ? step * 0.86 : height
          const cy = base + step * (story + 0.55)
          if (cy - h / 2 < grade + 0.22 || (distance < w / 2 + 3.04 && cy - h / 2 < threshold + 3.65)) continue
          const offset = modernBay ? 0.144 : 0.101
          pane(f, u, cy, w, h, strip || lobby ? 7 : column, offset)
          if (!wide) {
            // Upright return on the sill casts a real narrow shadow, even
            // on the most distant repeated rooms.
            const sill = new T.PlaneGeometry(w + 0.16, 0.21).rotateX(-Math.PI / 2).rotateY(f.yaw)
            add(sill, m.white, at(u, cy - h / 2, 0.108))
            if (story === 0 || gothic) block(m.white, u, cy - h / 2 - 0.05, 0.115, w + 0.16, 0.103, 0.23)
          }
          if ((id === '223' || name === 'Ashton Center') && !lobby && j % 3 !== 1) {
            block(m.cast, u, cy - h / 2 + 0.22, 0.28, 0.74, 0.44, 0.48)
            block(m.iron, u, cy - h / 2 + 0.22, 0.53, 0.6, 0.26, 0.024, 1.9)
          }
        }
      }
    }
    if (top >= 8 && (bottom || parts.length === 1)) {
      // Recessed lift housing over the elbow of each tower.
      const loc: Record<string, number[][]> = {
        '313': [[1540, -502]],
        '257': [
          [1250, 191],
          [1196, 191],
        ],
        '433': [
          [574, -1279],
          [602, -1333],
        ],
        '243': [[1167, -445]],
        '301': [[1390, -49]],
        '297': [[1391, 121]],
        '529': [[1518, -785]],
        '453': [[733, -951]],
        '555': [[1923, -682]],
      }
      const [x, z] = loc[id][parts.filter((t) => t.top >= 8).findIndex((t) => t.p === p)]
      box(m.stone, x, y + 1.55, z, 9, 3.1, 7)
      box(m.cast, x, y + 3.16, z, 9.54, 0.28, 7.5)
      for (const s of [-1, 1])
        for (let k = 0; k < 6; k++) box(m.iron, x, y + 1 + k * 0.28, z + 3.52 * s, 6.4, 0.13, 0.12)
      if (id === '313') rail(m.iron, [x, y + 3, z], [x, y + 9, z], 0.079)
    }
  }
  if (coords.length) {
    const windows = new T.BufferGeometry()
    windows.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
    windows.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2))
    windows.computeVertexNormals()
    add(windows, glazing, [0, 0, 0], 1, 1, false)
  }
  const roofY = base + floors * step + 0.46
  // Thin stair towers stand slightly proud of the room grid. The return
  // faces stay solid and the narrow borrowed-light strip faces the court.
  function stair(x: number, z: number, yaw: number, h: number) {
    const w = 4.45
    box(m.rough, x, base + h / 2, z, w, h, 4.1, 0, 1, yaw, 2.4)
    box(m.white, x, base + h, z, w + 0.14, 0.26, 4.3, 0, 1, yaw)
    const f = wall(
      [x + Math.cos(yaw) * 2, z - Math.sin(yaw) * 2],
      [x - Math.cos(yaw) * 2, z + Math.sin(yaw) * 2],
    )
    f.block(m.pane, 0, base + h / 2, 2.06, 1.2, h - 1.2, 0.1)
    for (let i = 1; i < h / step; i++) f.block(m.white, 0, base + i * step, 2.14, 1.28, 0.31, 0.08)
  }
  if (id === '257' || id === '301' || id === '297') {
    for (const z of id === '257' ? [168, 216] : id === '301' ? [-74, -25] : [97, 145]) {
      const side = z < (id === '257' ? 192 : id === '301' ? -49 : 121) ? -1 : 1
      stair(
        id === '257' ? 1272 : id === '301' ? 1406 : 1407,
        z,
        Math.PI / 2 - (side * Math.PI) / 4,
        floors * step + 3.26,
      )
      if (id === '257') stair(1174, z, -Math.PI / 2 + (side * Math.PI) / 4, floors * step + 3.26)
    }
  }
  if (id === '313') {
    stair(1499.6, -501.98, -Math.PI / 2, floors * step + 3.7)
    stair(1539.5, -543.39, Math.PI, floors * step + 3.7)
  }
  if (id === '227') {
    for (const [x, z, angle] of [
      [955, -12, -3],
      [1071, -16, 3],
      [955, 93, -1],
      [1072, 92, 1],
    ]) {
      const yaw = (angle * Math.PI) / 4
      box(m.brick, x, roofY - step * 1.25, z, 5, step * 2.7, 4.6, 0, 1.94, yaw)
      stair(x, z, yaw, floors * step + 1.64)
    }
  }
  switch (id) {
    case '141':
      ridge(599, 191, roofY, 78, 12.7)
      break
    case '109':
      ridge(536, 148, roofY, 52, 11, true)
      ridge(543, 113, roofY, 41, 25)
      break
    case '043':
      ridge(184.6, -518, roofY, 72, 13, true)
      break
    case '045':
      ridge(222, -548, roofY, 55, 13)
      break
    case '047':
      ridge(223, -467, roofY, 46, 10)
      break
    case '296':
      ridge(1410, 219, roofY, 63, 16)
      ridge(1436.6, 200, roofY, 54, 15, true)
      break
    case '276C':
      for (const z of [-496, -425]) {
        ridge(1454, z, roofY, 14, 13)
        box(m.white, 1461.2, roofY + 1.8, z, 0.3, 3.78, 4.8)
      }
      break
    case '436':
    case '440': {
      const x = id === '436' ? 503.9 : 507.6,
        z = id === '436' ? -1173.6 : -1028.4
      box(m.pane, x, roofY + 0.7, z, 0.8, 1.9, 11.9)
      for (let i = -5; i <= 5; i += 2) box(m.cast, x + 0.49, roofY + 0.72, z + i, 0.16, 1.97, 0.09)
      box(m.cast, x, roofY + 1.71, z, 1.26, 0.14, 12.1)
      break
    }
    case '298': {
      box(m.rough, 1245, roofY + 1.5, 67, 8.4, 3.15, 8.3)
      box(m.white, 1245, roofY + 3.12, 67, 8.7, 0.23, 8.6)
      box(m.pane, 1240.63, base + 9.47, 67, 0.12, 10.84, 5.41)
      for (let i = -2; i <= 2; i++) box(m.white, 1240.53, base + 9.47, 67 + i, 0.12, 10.84, 0.07)
      for (let i = 0; i < 9; i++) box(m.white, 1240.53, base + 4.2 + i * 1.29, 67, 0.12, 0.079, 5.6)
      break
    }
  }
  if (ornate) gate(door, threshold, id === '141')
  const label = primary ? name : b.name.split(' (')[0].split(' - ')[0]
  if (door.length >= 5) entry(door, label, ornate, ['433', '257', '313'].includes(id))
}

export function residenceSites(buildings: MapData['buildings']): HousingSite[] {
  const byCode = new Map<string, Building[]>()
  for (const b of buildings) {
    if (!b.code) continue
    let matches = byCode.get(b.code)
    if (!matches) byCode.set(b.code, (matches = []))
    matches.push(b)
  }
  return halls
    .map((hall) => {
      const [name, ids, view] = hall
      const codes = ids
        .split(' ')
        .map((code) => 'BL' + code)
        .filter((code) => byCode.has(code))
      const blocks = codes.flatMap((code) => byCode.get(code)!)
      if (codes[0] === 'BL439') blocks.sort((a, b) => Number(b.p.length < 15) - Number(a.p.length < 15))
      return {
        name,
        kind: 'Residence hall' as const,
        codes,
        view,
        draw() {
          glazing ??= windowAtlas()
          print ??= lettering(8)
          blocks.forEach((b, i) => model(b, hall, i === 0))
        },
      }
    })
    .filter((site) => site.codes.length > 0)
}
