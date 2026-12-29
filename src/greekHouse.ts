import * as T from 'three/webgpu'
import { add, box, m, material, rail, type Mat, type Point } from './builder'
import { lettering } from './lettering'
import { clamp, level } from './site'
import type { MapData, Poly } from './world'
import type { HousingSite } from './housingSite'

export type HouseSpec = {
  letters: string
  name?: string
  entry: [number, number]
  view: number[]
  wall: 'brick' | 'stone' | 'white' | 'tan' | 'red'
  roof: 'hip' | 'gable' | 'flat' | 'mansard'
  porch: 'pediment' | 'colonnade' | 'arched' | 'canopy' | 'tudor' | 'balcony'
  floors: 2 | 3 | 4
  colors: [string, string]
  columns?: number
  dormers?: number
  shutters?: boolean
  chimney?: boolean
  gables?: number
  roofTint?: 'slate' | 'brown' | 'tile' | 'green'
  bay?: number
  porchWidth?: number
  pitch?: number
  battlements?: boolean
  base?: 'brick' | 'stone'
}

type Building = MapData['buildings'][number]
const walls = {
  brick: material(0xe3a889, 'brick'),
  stone: m.stone,
  white: material(0xfff7ed, 'concrete'),
  tan: material(0xffedc9, 'limestone'),
  red: material(0xe88063, 'brick'),
}
const roofs = {
  slate: material(0x414553, 'concrete'),
  brown: material(0x664d42, 'concrete'),
  green: material(0x497368, 'concrete'),
  tile: m.roof,
}
const trim = material(0xfff9ec),
  timber = material(0x49342d),
  shutter = material(0x233e38)
let ink: ReturnType<typeof lettering> | undefined

// Faces advance to the viewer's right, with local +Z out of the building.
// Flip court rings independently. The campus data mixes both winding orders.
function sides(poly: Poly, court: boolean) {
  const area = poly.reduce((sum, [x, z], i) => {
    const [a, b] = poly[(i + 1) % poly.length]
    return sum + x * b - z * a
  }, 0)
  const p = area > 0 !== court ? poly.slice().reverse() : poly
  return p
    .map(([x, z], i) => {
      const [a, b] = p[(i + 1) % p.length]
      const w = Math.hypot(a - x, b - z),
        c = (a - x) / (w || 1),
        s = (b - z) / (w || 1)
      const point = (u: number, y: number, v: number): Point => [x + u * c - v * s, y, z + u * s + v * c]
      const yaw = Math.atan2(-s, c)
      const along = (a: number, b: number) => clamp((a - x) * c + (b - z) * s, 0, w)
      function distance(a: number, b: number) {
        const u = along(a, b)
        return Math.hypot(a - x - u * c, b - z - u * s)
      }
      function block(
        mat: Mat,
        u: number,
        y: number,
        v: number,
        width: number,
        h: number,
        d: number,
        tint = 1,
      ) {
        box(mat, ...point(u, y, v), width, h, d, 0, tint, yaw)
      }
      return { point, yaw, w, distance, along, block, court }
    })
    .filter((e) => e.w > 0.015)
}
type Side = ReturnType<typeof sides>[number]

// Follow each wing and reentrant corner of the survey. A shared edge always
// bisects at the same length on both adjacent triangles, even around courts.
function pitchRoof(
  contour: T.Vector2[],
  holes: T.Vector2[][],
  edges: Side[],
  y: number,
  rise: number,
  mat: Mat,
  steep: boolean,
) {
  const vertices: number[] = []
  const height = new Map<T.Vector2, number>()
  function emit(v: T.Vector2) {
    if (!height.has(v)) {
      let d = Infinity
      for (const e of edges) d = Math.min(d, e.distance(v.x, -v.y))
      height.set(v, y + rise * Math.min(1, d / (steep ? 2.2 : 6.3)))
    }
    vertices.push(v.x, height.get(v)!, -v.y)
  }
  function triangle(a: T.Vector2, b: T.Vector2, c: T.Vector2) {
    const ab = a.distanceToSquared(b),
      bc = b.distanceToSquared(c),
      ca = c.distanceToSquared(a)
    const max = Math.max(ab, bc, ca)
    if (max < 3.6) {
      emit(a)
      emit(b)
      emit(c)
      return
    }
    if (max === bc) [a, b, c] = [b, c, a]
    else if (max === ca) [a, b, c] = [c, a, b]
    const mid = a.clone().lerp(b, 0.5)
    triangle(a, mid, c)
    triangle(mid, b, c)
  }
  const faces = T.ShapeUtils.triangulateShape(contour, holes)
  const all = contour.concat(...holes)
  for (const [a, b, c] of faces) triangle(all[a], all[b], all[c])
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((vertices.length / 3) * 2), 2))
  g.computeVertexNormals()
  add(g, mat, [0, 0, 0], 1, 3)
}

// North Eagleson, 1440. The survey includes the courtyard and the two
// stepped wings. Project the street arcade from the long southwest wall.
function thetaChi(front: Side, edges: Side[], y: number, top: number, low: number, brick: Mat, roof: Mat) {
  const { point, block, yaw } = front
  const center = front.w / 2
  const print = lettering(1)
  for (const e of edges) {
    const d = e.w / 2
    e.block(m.cast, d, (low + y) / 2, 0, e.w, y - low, 0.06)
    e.block(roof, d, top + 0.42, 0.04, e.w + 0.23, 1.02, 0.32)
    for (let i = 0; i <= 5; i++) e.block(m.iron, d, top - 0.08 + i * 0.2, 0.213, e.w + 0.26, 0.023, 0.04)
    if (e.w < 2.7) continue
    const n = e === front ? 7 : Math.max(1, Math.round(e.w / 3.85))
    for (let j = 0; j < n; j++) {
      if (e === front && (j === 0 || j === n - 1)) continue
      const u = ((j + 0.5) * e.w) / n
      for (let f = 0; f < 2; f++) {
        const door = !f && e === front && j === 3
        const h = door ? 2.48 : f ? 1.47 : 1.96
        const mid = y + (f * (top - y)) / 2 + (door ? h / 2 : 1.56)
        const w = door ? 2.42 : 1.74
        e.block(timber, u, mid, 0.032, w + 0.2, h + 0.17, 0.135)
        for (const k of [-1, 1]) {
          e.block(m.pane, u + k * w * 0.25, mid, 0.112, w * 0.5 - 0.07, h, 0.05)
          if (door) e.block(m.brass, u + k * 0.105, y + 1.1, 0.17, 0.04, 0.56, 0.085)
        }
        if (!door) e.block(m.cast, u, mid - h * 0.5 - 0.09, 0.093, w + 0.26, 0.1, 0.22)
      }
    }
  }
  const span = 3.68,
    depth = 3.1
  block(m.cast, center, (low + y) / 2, depth / 2, 19.3, y - low, depth)
  block(m.stone, center, y - 0.04, depth / 2, 19.38, 0.09, depth + 0.07)
  block(m.cast, center, top - 0.12, depth / 2, span * 5 + 0.6, 0.21, depth)
  block(roof, center, top + 0.42, depth, span * 5 + 0.72, 1.02, 0.42)
  for (let i = 0; i <= 5; i++)
    block(m.iron, center, top - 0.08 + i * 0.2, depth + 0.22, span * 5 + 0.74, 0.024, 0.048)
  for (const k of [-1, 1])
    block(roof, center + k * (span * 2.5 + 0.25), top + 0.42, depth / 2, 0.22, 1.02, depth + 0.2)
  for (let i = 0; i <= 5; i++) {
    const u = center + (i - 2.5) * span
    block(brick, u, (top + y) / 2, depth - 0.29, 0.49, top - y, 0.56)
    if (i === 5) break
    const arch = new T.Shape()
    arch.moveTo(0, 0)
    arch.quadraticCurveTo(span / 2, 1.52, span, 0)
    arch.lineTo(span, 1.1)
    arch.lineTo(0, 1.1)
    add(
      new T.ExtrudeGeometry(arch, { depth: 0.34, bevelEnabled: false }).rotateY(yaw),
      m.cast,
      point(u, top - 1.07, depth - 0.46),
    )
  }
  const ground = (u: number, v: number) => {
    const [x, , z] = point(u, 0, v)
    return level(x, z)
  }
  const base = ground(center, depth + 1.44)
  for (let i = 0; i < 5; i++) {
    const h = y + ((base - y) * (i + 1)) / 6
    block(m.stone, center, (low + h) / 2, depth + 0.16 + i * 0.32, 3.25, h - low, 0.325)
  }
  const cypress = material(0x546526, 'ground')
  for (const k of [-1, 1]) {
    const u = center + 1.56 * k
    rail(m.iron, point(u, y + 0.9, depth), point(u, base + 0.9, depth + 1.5), 0.035)
    for (const v of [depth, depth + 1.5]) {
      const h = v === depth ? y : base
      block(m.iron, u, h + 0.44, v, 0.05, 0.96, 0.05)
    }
    for (let i = 0; i < 17; i++) block(m.iron, u + k * i * 0.49, y + 0.45, depth, 0.038, 0.91, 0.038)
    block(m.iron, u + k * 3.92, y + 0.9, depth, 7.9, 0.05, 0.06)
    for (const d of [2.36, 8.9]) {
      const v = depth + 0.83,
        a = center + k * d,
        h = ground(a, v)
      for (let j = 0; j < 5; j++)
        add(
          new T.IcosahedronGeometry(1, 1).scale(0.63 - j * 0.09, 0.99, 0.59 - j * 0.08).rotateY(j * 2),
          cypress,
          point(a, h + 0.76 + j * 0.52, v),
          0.71 + j * 0.086,
        )
    }
  }
  const u = center - 10.82,
    v = 8.5,
    h = ground(u, v)
  block(m.stone, u, h + 0.81, v, 2.12, 1.85, 0.34)
  for (const k of [-1, 1]) block(m.cast, u + k * 1.12, h + 0.85, v, 0.2, 2, 0.49)
  for (const [text, dy, w, size] of [
    ['1440', 1.53, 0.65, 0.22],
    ['Theta Chi', 1.07, 1.94, 0.46],
    ['ΘΧ', 0.63, 0.77, 0.37],
    ['ALPHA IOTA • 1921', 0.29, 1.76, 0.16],
  ] as const)
    print(text, ...point(u, h + dy, v + 0.18), w, size, yaw, '#cabea7', '#231f1d', 'bold 98px Georgia')
  // Individual dark metal letters mounted on the exposed brick return.
  const cy = top - 1.1
  add(
    new T.TorusGeometry(0.34, 0.056, 8, 36).scale(0.86, 1, 1).rotateY(yaw),
    m.iron,
    point(center - 11.8, cy, 0.102),
  )
  block(m.iron, center - 11.8, cy, 0.102, 0.34, 0.083, 0.092)
  for (const k of [-1, 1]) {
    add(
      new T.BoxGeometry(0.104, 0.92, 0.105).rotateZ(0.65 * k).rotateY(yaw),
      m.iron,
      point(center - 10.96, cy, 0.106),
    )
    for (const j of [-1, 1])
      block(m.iron, center - 10.96 + 0.26 * k, cy + 0.36 * j, 0.106, 0.24, 0.065, 0.112)
  }
  // Two bistro sets under the outer arches.
  for (const side of [-1, 1]) {
    const a = center + side * 7.32
    rail(m.iron, point(a, y, 1.44), point(a, y + 0.74, 1.44), 0.052)
    rail(m.iron, point(a, y + 0.735, 1.44), point(a, y + 0.79, 1.44), 0.45, 0.45, 24)
    for (const k of [-1, 1]) {
      const seat = a + k * 0.8
      block(m.iron, seat, y + 0.46, 1.44, 0.48, 0.05, 0.48)
      block(m.iron, seat + k * 0.22, y + 0.76, 1.44, 0.055, 0.29, 0.46)
      for (const dx of [-0.2, 0.2])
        for (const v of [1.24, 1.64]) {
          const h = dx * k > 0 ? 0.83 : 0.46
          rail(m.iron, point(seat + dx, y, v), point(seat + dx, y + h, v), 0.019)
        }
    }
  }
}

function exterior(b: Building, s: HouseSpec) {
  const edges = [...sides(b.p, false), ...(b.holes ?? []).flatMap((h) => sides(h, true))]
  const score = (e: Side) => e.distance(...s.entry) + Math.max(0, 3 - e.w) * 0.42
  const front = edges.filter((e) => !e.court).reduce((best, e) => (score(e) < score(best) ? e : best))
  const door = front.along(...s.entry)
  const theta = b.code === 'BL991P'
  const wall = theta ? material(0xffe0c2, 'red', 0.9, 0, 0.45) : walls[s.wall],
    roof = roofs[s.roofTint ?? 'slate']
  const plinth = level(...s.entry) + 0.78
  const low = Math.min(...b.p.map(([x, z]) => level(x, z)), plinth) - 0.85
  const rise = s.roof === 'flat' ? 0 : (s.pitch ?? 3.4)
  const story = clamp(((b.h ?? 10) - 0.7 - rise * 0.5) / s.floors, 3.02, 3.96)
  const top = plinth + story * s.floors
  const polygon = (p: Poly) => p.map(([x, z]) => new T.Vector2(x, -z))
  const outline = polygon(b.p),
    holes = (b.holes ?? []).map(polygon)
  const shape = new T.Shape(outline)
  shape.holes = holes.map((h) => new T.Path(h))
  const shell = new T.ExtrudeGeometry(shape, { depth: top - low, bevelEnabled: false })
  add(shell.rotateX(-Math.PI / 2), wall, [0, low, 0], 1, 2.6)
  if (rise) pitchRoof(outline, holes, edges, top + 0.035, rise, roof, s.roof === 'mansard')
  else add(new T.ShapeGeometry(shape).rotateX(-Math.PI / 2), roof, [0, top + 0.035, 0], 1, 4)

  if (theta) return thetaChi(front, edges, plinth, top, low, wall, roof)

  // Collect the many planar lights, glazing bars and reveals by finish.
  const sheets = new Map<Mat, number[]>()
  function panel(e: Side, mat: Mat, u: number, y: number, v: number, w: number, h: number) {
    let out = sheets.get(mat)
    if (!out) {
      out = []
      sheets.set(mat, out)
    }
    const a = e.point(u - w / 2, y - h / 2, v),
      c = e.point(u + w / 2, y + h / 2, v)
    out.push(...a, ...e.point(u + w / 2, y - h / 2, v), ...c, ...a, ...c, ...e.point(u - w / 2, y + h / 2, v))
  }
  function sash(e: Side, u: number, y: number, v: number, w: number, h: number, fancy: boolean) {
    panel(e, m.iron, u, y, v, w + 0.18, h + 0.21)
    panel(e, trim, u, y, v + 0.014, w + 0.1, h + 0.12)
    panel(e, m.pane, u, y, v + 0.026, w - 0.05, h - 0.05)
    panel(e, trim, u, y, v + 0.039, w, 0.055)
    if (fancy) {
      panel(e, trim, u, y, v + 0.04, 0.038, h)
      for (const sign of [-1, 1]) panel(e, trim, u, y + h * sign * 0.255, v + 0.041, w, 0.024)
      e.block(m.white, u, y - h * 0.5 - 0.102, v + 0.045, w + 0.32, 0.1, 0.22)
      e.block(m.white, u, y + h * 0.5 + 0.12, v + 0.018, w + 0.29, 0.13, 0.16)
    }
  }
  // A folded roof and closed tympanum for each dormer, cross gable and portico.
  function gable(e: Side, u: number, y: number, v: number, w: number, h: number, d: number, face: Mat) {
    const tri = new T.Shape([new T.Vector2(-w / 2, 0), new T.Vector2(w / 2, 0), new T.Vector2(0, h)])
    const geo = new T.ExtrudeGeometry(tri, { depth: d, bevelEnabled: false })
      .translate(0, 0, -d)
      .rotateY(e.yaw)
    add(geo, face, e.point(u, y, v), 1, 2.6)
    for (const sign of [-1, 1]) {
      const angle = -sign * Math.atan2(h, w / 2)
      const slab = new T.BoxGeometry(Math.hypot(h, w / 2) + 0.22, 0.14, d + 0.26)
        .rotateZ(angle)
        .rotateY(e.yaw)
      add(slab, roof, e.point(u + (sign * w) / 4, y + h / 2 + 0.065, v - d / 2))
      const rake = new T.BoxGeometry(Math.hypot(h, w / 2) + 0.24, 0.15, 0.105).rotateZ(angle).rotateY(e.yaw)
      add(rake, trim, e.point(u + (sign * w) / 4, y + h / 2 + 0.02, v + 0.14))
    }
  }
  const width = s.porchWidth ?? (s.porch === 'canopy' ? 4.1 : 7.9)
  const forward = edges.filter((e) => !e.court && Math.cos(e.yaw - front.yaw) > 0.82 && e.w > 3.3)
  for (const e of edges) {
    const { w, block } = e,
      mid = w / 2
    const street = forward.includes(e) || front === e
    block(m.cast, mid, (low + plinth) / 2, 0, w, plinth - low, 0.085, 0.81)
    if (s.base) {
      block(walls[s.base], mid, plinth + story / 2, 0, w, story, 0.035)
      block(m.white, mid, plinth + story, 0.028, w, 0.16, 0.14)
    }
    block(m.white, mid, plinth, 0.04, w, 0.16, 0.18)
    block(trim, mid, top - 0.15, 0.04, w, 0.19, 0.32, 0.85)
    block(roof, mid, top + 0.012, 0.075, w, 0.14, 0.48)
    if (!rise) block(wall, mid, top + 0.21, -0.07, w, 0.36, 0.22)
    if (w < 2.1) continue
    const count = Math.max(1, Math.floor(w / (s.bay ?? 3.1) + 0.35))
    const bay = w / count,
      ww = Math.min(bay * 0.52, 1.43)
    for (let j = 0; j < count; j++) {
      const u = bay * (j + 0.5)
      for (let i = 0; i < s.floors; i++) {
        if (e === front && Math.abs(u - door) < 1.65 + ww * 0.5 && i === 0) continue
        const y = plinth + story * (i + 0.505),
          h = Math.min(1.9, story * 0.57)
        sash(e, u, y, 0.026, ww, h, street)
        if (s.shutters && bay > 2.5 && (street || !e.court))
          for (const k of [-1, 1]) panel(e, shutter, u + k * (ww * 0.5 + 0.295), y, 0.05, 0.36, h + 0.11)
      }
    }
    if (w > 5.5) block(m.iron, 0.24, (top + plinth) / 2, 0.105, 0.085, top - plinth, 0.1)
  }
  for (const [total, large] of [
    [s.gables ?? (s.roof === 'gable' ? 2 : 0), true],
    [s.dormers ?? 0, false],
  ] as const) {
    if (!total || !rise) continue
    const slots = forward
      .flatMap((e) => {
        const n = Math.max(1, Math.floor(e.w / (large ? 5 : 2.65)))
        return Array.from({ length: n }, (_, i) => ({ e, u: (e.w * (i + 0.5)) / n }))
      })
      .filter(({ e, u }) => e !== front || Math.abs(door - u) > width * 0.45 || s.porch === 'canopy')
    const n = Math.min(total, slots.length)
    for (let i = 0; i < n; i++) {
      const { e, u } = slots[Math.floor(((i + 0.5) * slots.length) / n)]
      if (large) {
        const w = Math.min(6.7, e.w)
        const halfTimber = s.porch === 'tudor' || s.battlements
        const h = Math.min(rise, 3.45)
        gable(e, u, top, 0.25, w, h, 4.4, halfTimber ? trim : wall)
        if (halfTimber) {
          for (const t of [-0.36, -0.21, 0.21, 0.36]) {
            const height = (1 - 2 * Math.abs(t)) * h
            e.block(timber, u + t * w, top + height * 0.5, 0.31, 0.135, height, 0.12)
          }
          e.block(timber, u, top + 0.1, 0.31, w, 0.2, 0.12)
        }
        sash(e, u, top + 1, 0.29, 0.82, 0.99, false)
      } else {
        e.block(trim, u, top + 0.74, -1.48, 1.58, 1.45, 2.74)
        gable(e, u, top + 1.45, -0.08, 1.73, 0.78, 2.87, trim)
        sash(e, u, top + 0.77, -0.071, 0.9, 1.09, false)
      }
    }
  }
  if (s.chimney) {
    const e = forward.reduce((a, b) => (a.w > b.w ? a : b), front)
    const y = top + rise + 0.72
    e.block(wall, 1.62, top + rise * 0.5, -2.1, 1.6, rise + 1.52, 0.97)
    e.block(m.white, 1.62, y, -2.1, 1.86, 0.23, 1.2)
    for (const k of [-1, 1]) e.block(m.roof, 1.62 + k * 0.39, y + 0.28, -2.1, 0.41, 0.4, 0.44)
  }
  const { block, point } = front
  const high = s.porch === 'pediment' || s.porch === 'colonnade'
  const tall = high ? story * 2 - 0.32 : 3.05
  const depth = s.porch === 'canopy' ? 1.45 : 2.58
  const lintel = plinth + tall
  const step = point(door, 0, depth + 1.72)
  const ground = level(step[0], step[2])
  const steps = clamp(Math.ceil((plinth - ground) / 0.166), 2, 10)
  block(m.cast, door, (plinth + low) / 2, depth / 2, width, plinth - low, depth)
  for (let i = 0; i < steps; i++) {
    const y = plinth - ((i + 1) * (plinth - ground)) / (steps + 1)
    block(m.stone, door, (y + low) / 2, depth + 0.16 + i * 0.32, Math.min(width, 4.7), y - low, 0.33)
  }
  block(trim, door, plinth + 1.36, 0.072, 2.77, 2.72, 0.215)
  block(m.iron, door, plinth + 1.29, 0.178, 2.43, 2.55, 0.076)
  block(m.pane, door, plinth + 2.32, 0.229, 2.19, 0.35, 0.048)
  for (const k of [-1, 1]) {
    const u = door + k * 0.48
    block(timber, u, plinth + 1.05, 0.245, 0.93, 2.1, 0.08)
    block(m.pane, u, plinth + 1.44, 0.294, 0.68, 0.92, 0.026)
    block(timber, u, plinth + 0.49, 0.294, 0.68, 0.64, 0.04, 1.34)
    block(m.brass, door + k * 0.112, plinth + 1.02, 0.332, 0.046, 0.37, 0.065)
    block(m.iron, door + k * 1.58, plinth + 1.94, 0.18, 0.24, 0.52, 0.31)
    block(m.lamp, door + k * 1.58, plinth + 1.94, 0.267, 0.176, 0.36, 0.21)
    const edge = Math.min(width, 4.7) * 0.5 - 0.14
    const end = depth + 0.32 * (steps - 0.5)
    rail(
      m.iron,
      point(door + k * edge, plinth + 0.84, depth),
      point(door + k * edge, ground + 0.91, end),
      0.035,
    )
    for (const [v, y] of [
      [depth, plinth],
      [end, ground],
    ])
      block(m.iron, door + k * edge, y + 0.418, v, 0.063, 0.93, 0.063)
  }
  const n = s.columns ?? (high ? 4 : 2)
  for (let j = 0; j < n; j++) {
    const u = door + (width - 0.91) * (j / Math.max(n - 1, 1) - 0.5),
      v = depth - 0.34
    if (high || s.porch === 'balcony')
      rail(trim, point(u, plinth + 0.25, v), point(u, lintel - 0.23, v), 0.285, 0.235, 14)
    else block(s.porch === 'tudor' ? timber : wall, u, (plinth + lintel) / 2, v, 0.5, tall, 0.52)
    for (const y of [plinth + 0.14, lintel - 0.12]) block(trim, u, y, v, 0.69, 0.26, 0.69)
  }
  block(trim, door, lintel + 0.18, depth * 0.5, width + 0.33, 0.42, depth + 0.22)
  block(roof, door, lintel + 0.43, depth * 0.5, width + 0.54, 0.13, depth + 0.44)
  if (s.porch === 'pediment' || s.porch === 'tudor') {
    gable(
      front,
      door,
      lintel + 0.5,
      depth + 0.135,
      width + 0.33,
      width * (high ? 0.24 : 0.39),
      depth + 0.52,
      trim,
    )
    if (!high)
      for (let i = -2; i <= 2; i++) {
        const h = width * 0.39 * (1 - Math.abs(i) * 0.32)
        block(timber, door + i * width * 0.16, lintel + 0.5 + h / 2, depth + 0.17, 0.15, h, 0.092)
      }
  }
  if (s.porch === 'arched') {
    const spans = Math.max(n - 1, 1),
      spacing = (width - 0.91) / spans
    const r = Math.min(2.27, spacing * 0.5)
    for (let j = 0; j < spans; j++) {
      const center = door + (j - (spans - 1) * 0.5) * spacing
      const arch = new T.TorusGeometry(r, 0.17, 6, 22, Math.PI).scale(1, 0.57, 1).rotateY(front.yaw)
      add(arch, m.stone, point(center, lintel + 0.04 - 0.57 * r, depth - 0.02))
      for (const k of [-1, 1])
        if (k > 0 || j === 0 || r < spacing * 0.5)
          block(
            m.stone,
            center + k * r,
            plinth + (tall - r * 0.57) / 2,
            depth - 0.02,
            0.35,
            tall - r * 0.57,
            0.36,
          )
    }
  }
  if (s.battlements) {
    block(wall, door, lintel + 0.8, depth - 0.1, width, 0.64, 0.5)
    for (let i = -3; i <= 3; i++)
      block(wall, door + (i * (width - 0.52)) / 6, lintel + 1.38, depth - 0.1, 0.52, 0.53, 0.5)
    for (const k of [-1, 1]) {
      block(wall, door + k * width * 0.5, plinth + 2.4, depth - 0.19, 0.81, 4.8, 0.88)
      block(m.white, door + k * width * 0.5, plinth + 4.82, depth - 0.19, 0.96, 0.22, 1.04)
    }
  }
  if (s.porch === 'balcony') {
    block(trim, door, lintel + 1.37, depth, width, 0.12, 0.16)
    const posts = Math.floor(width / 0.24)
    for (let i = 0; i <= posts; i++)
      block(trim, door + width * (i / posts - 0.5), lintel + 0.915, depth, 0.073, 0.87, 0.073)
  }
  const signW = Math.min(width - 0.5, s.letters.length * 0.81 + 0.45)
  const signY = lintel + (s.porch === 'pediment' ? 0.99 : 0.17)
  block(m.brass, door, signY, depth + 0.243, signW + 0.12, 1.01, 0.112)
  ink ??= lettering(6)
  ink(
    s.letters,
    ...point(door, signY, depth + 0.312),
    signW,
    0.921,
    front.yaw,
    ...s.colors,
    'bold 102px Georgia, serif',
  )
  for (const [mat, vertices] of sheets) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((vertices.length / 3) * 2), 2))
    g.computeVertexNormals()
    add(g, mat)
  }
}

export function greekHouse(b: Building, s: HouseSpec, kind: HousingSite['kind']): HousingSite {
  return {
    name: s.name ?? b.name.replace(/\s+/g, ' ').trim(),
    kind,
    codes: [b.code || b.name],
    view: s.view,
    entry: s.entry,
    draw: () => exterior(b, s),
  }
}
