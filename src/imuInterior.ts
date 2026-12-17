// Indiana Memorial Union interior: Biddle Hotel lobby, main level and first
// floor, laid out from the registered IMU Building Directory (imuPlan.ts) and
// finished after the IMU accessible virtual tour photographs:
// https://imu.indiana.edu/maps-parking/accessible-tour.html
//
// Local coordinates are campus metres shifted by (OX, OZ), and local y is
// metres above the main level (campus y ≈ 2.9). The plan's rooms are kept in
// place and size; corridors are simplified, the upper patio, offices and
// hotel rooms stay closed, and the floor heights are 3.6 m apart.
import * as T from 'three/webgpu'
import { RoomKit, wood, rug, finish, glowing, paint, seeded } from './campusFurniture'
import { trident } from './arenaFloor'
import { bowlingHall } from './backAlley'
import { southLounge } from './imuLounge'
import { patrons } from './walnutKit'
import { phone } from './resources'
import { entrances, type Entrance, type Level } from './imuPlan'

const pi = Math.PI
export const OX = 262,
  OZ = -120
const Y: Record<Level, number> = { lobby: -3.6, main: 0, first: 3.6 }
type Coating = T.Material | number
type Pt = [number, number, number]
type Rect = { x0: number; x1: number; z0: number; z1: number }
type Space = Rect & {
  name: string
  level: Level
  h: number
  floor: Coating
  wall: Coating
  ceiling: Coating | null
  // Door openings: walkable, but they draw nothing.
  open?: boolean
}
type Stair = Rect & {
  axis: 'x' | 'z'
  rising: 1 | -1
  low: Level
  high: Level
  kind: 'stair' | 'escalator'
  name: string
}

const inside = (r: Rect, x: number, z: number) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1
const overlaps = (a: Rect, b: Rect) => a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0
// Rectangle minus another, as up to four rectangles.
function subtract(r: Rect, h: Rect): Rect[] {
  if (!overlaps(r, h)) return [r]
  const out: Rect[] = []
  if (h.z0 > r.z0) out.push({ x0: r.x0, x1: r.x1, z0: r.z0, z1: h.z0 })
  if (h.z1 < r.z1) out.push({ x0: r.x0, x1: r.x1, z0: h.z1, z1: r.z1 })
  const z0 = Math.max(r.z0, h.z0),
    z1 = Math.min(r.z1, h.z1)
  if (h.x0 > r.x0) out.push({ x0: r.x0, x1: h.x0, z0, z1 })
  if (h.x1 < r.x1) out.push({ x0: h.x1, x1: r.x1, z0, z1 })
  return out
}

function tiled(base: string, line: string, n: number, w: number, d: number, size = 0.6) {
  const map = paint(256, 256, (c, p) => {
    c.fillStyle = base
    c.fillRect(0, 0, p, p)
    const rand = seeded(n)
    const s = p / 4
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        c.fillStyle = `rgba(255,255,255,${0.03 + rand() * 0.06})`
        c.fillRect(i * s + 1, j * s + 1, s - 2, s - 2)
      }
    c.strokeStyle = line
    c.lineWidth = 2
    for (let i = 0; i <= 4; i++) {
      c.beginPath()
      c.moveTo(i * s, 0)
      c.lineTo(i * s, p)
      c.moveTo(0, i * s)
      c.lineTo(p, i * s)
      c.stroke()
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(w / (4 * size), d / (4 * size))
  const m = new T.MeshStandardMaterial({ map, roughness: 0.42 })
  return m
}
function sign(w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  return new T.MeshBasicMaterial({ map: paint(w, h, draw), toneMapped: false })
}
function stainedGlass(seed: number) {
  const rand = seeded(seed)
  return sign(256, 512, (c, w, h) => {
    const hues = ['#c8102e', '#1f5fae', '#e7b53b', '#2f8f4e', '#7b3fa0', '#e9e2c8']
    for (let y = 0; y < h; y += 32)
      for (let x = 0; x < w; x += 32) {
        c.fillStyle = hues[Math.floor(rand() * hues.length)]
        c.fillRect(x, y, 32, 32)
      }
    c.fillStyle = '#f1e7c9'
    c.beginPath()
    c.arc(w / 2, h * 0.42, w * 0.28, 0, pi * 2)
    c.fill()
    trident(c, w / 2, h * 0.42, 70, '#9b1b2e')
    c.strokeStyle = '#1c1612'
    c.lineWidth = 5
    for (let y = 0; y <= h; y += 32) (c.beginPath(), c.moveTo(0, y), c.lineTo(w, y), c.stroke())
    for (let x = 0; x <= w; x += 32) (c.beginPath(), c.moveTo(x, 0), c.lineTo(x, h), c.stroke())
    c.lineWidth = 16
    c.strokeRect(0, 0, w, h)
  })
}

export function imuInterior() {
  const k = new RoomKit('Indiana Memorial Union', true)
  for (const light of k.scene.children) if (light instanceof T.HemisphereLight) light.intensity *= 1.12
  // Campus-coordinate drawing helpers.
  const L = (x: number, z: number): [number, number] => [x - OX, z - OZ]
  const box = (m: Coating, x: number, y: number, z: number, w: number, h: number, d: number, r = 0, yaw = 0) =>
    k.box(m, x - OX, y, z - OZ, w, h, d, r, yaw)
  const flat = (m: Coating, x: number, y: number, z: number, w: number, h: number, yaw = 0, tilt = 0) =>
    k.flat(m, x - OX, y, z - OZ, w, h, yaw, tilt)
  const label = (s: string, x: number, y: number, z: number, w: number, h: number, yaw = 0, bg?: string, fg?: string, font?: string) =>
    k.label(s, x - OX, y, z - OZ, w, h, yaw, bg, fg, font)
  const bar = (m: Coating, a: Pt, b: Pt, r: number, base = r, sides = 10) =>
    k.bar(m, [a[0] - OX, a[1], a[2] - OZ], [b[0] - OX, b[1], b[2] - OZ], r, base, sides)
  const add = (g: T.BufferGeometry, m: Coating, x: number, y: number, z: number, yaw = 0) => k.add(g, m, x - OX, y, z - OZ, yaw)
  // Phones get fewer, stronger lamps.
  let lamps = 0
  const lamp = (x: number, y: number, z: number, s: number, range: number, color = 0xffe6c4) => {
    if (phone && lamps++ % 2) return
    k.point(x - OX, y, z - OZ, phone ? s * 1.4 : s, phone ? range * 1.3 : range, color)
  }

  // ---- Finishes.
  const plaster = 0xebe5d8,
    cream = 0xf1ead9,
    crimson = 0x9b1b2e,
    walnut = wood(0x6b4430, 14, 0.5, 2, 1),
    oak = wood(0x9c6a43, 12, 0.45, 2, 1),
    panel = wood(0x5a3a28, 9, 0.55, 3, 1),
    acoustic = finish(0xf2f0ea, 0.95),
    dark = finish(0x2b2422, 0.6),
    steel = finish(0xa9aeb2, 0.3, 0.6),
    glass = new T.MeshBasicMaterial({
      color: 0xbcd6de,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      side: T.DoubleSide,
    }),
    pane = glowing(0xdbeaf2, 1.1),
    leather = finish(0x8e2a24, 0.5),
    green = finish(0x2f4b3a, 0.55),
    linen = finish(0xf4f1ea, 0.8)

  // ---- Spaces, in campus metres (x east, z south).
  const S = (
    name: string,
    level: Level,
    x0: number,
    x1: number,
    z0: number,
    z1: number,
    floor: Coating,
    wall: Coating = plaster,
    h = 3.35,
    ceiling: Coating | null = acoustic,
  ): Space => ({ name, level, x0, x1, z0, z1, floor, wall, h, ceiling })
  const D = (level: Level, x0: number, x1: number, z0: number, z1: number, name = ''): Space => ({
    ...S(name, level, x0, x1, z0, z1, 0, plaster, 2.6, null),
    open: true,
  })
  const terrazzo = (w: number, d: number, n = 1) => tiled('#cfc4b2', '#a99a82', n, w, d, 0.9)
  const greyTile = (w: number, d: number, n = 2) => tiled('#b5b3ad', '#8f8c86', n, w, d, 0.6)
  const whiteTile = (w: number, d: number) => tiled('#ecebe6', '#c9c6bf', 3, w, d, 0.6)
  const carpet = (tint: number, w: number, d: number) => rug(tint, w / 3, d / 3)

  const spaces: Space[] = [
    // Lobby level: Biddle Hotel lobby and front desk, visitor center, escalator hall.
    S('Biddle Hotel Lobby', 'lobby', 318.5, 339.5, -145.8, -131.2, terrazzo(21, 14.6), cream, 3.6),
    S('Lobby Level · Escalator to Main Level', 'lobby', 298, 318.5, -136.2, -131.2, terrazzo(20, 5, 3), plaster, 3.3),
    S('IU Visitor Information Center', 'lobby', 309.5, 318.2, -145.8, -136.5, carpet(0x5a2a2a, 9, 9), panel, 3.3),
    D('lobby', 311, 317, -136.6, -136.1),

    // Main level.
    S('North Doors', 'main', 202.5, 212.5, -157, -147.9, greyTile(10, 9)),
    S('Food Court · Quarry Pie Co. · Whitfield Grill', 'main', 199.3, 242.3, -147.9, -102.5, greyTile(43, 45)),
    D('main', 196, 199.6, -135.2, -132, 'Bowling & Billiards'),
    S('Main Level · West Hall', 'main', 154.6, 199.6, -105.8, -102.6, greyTile(45, 3.2, 4)),
    S('Lantern · The Globe · The Mix', 'main', 242.3, 268.5, -152.2, -124.2, greyTile(26, 28, 5)),
    S('IU Bookstore', 'main', 242.6, 266, -123.9, -95, whiteTile(23.4, 28.9)),
    D('main', 242, 242.9, -117.5, -112.5, 'IU Bookstore'),
    D('main', 265.9, 268.6, -120, -116, 'IU Bookstore'),
    S('Sugar & Spice · Chocolate Moose', 'main', 268.5, 297, -131.6, -112, terrazzo(28.5, 19.6, 4)),
    S('Escalator from the Lobby', 'main', 276, 286, -135, -131.6, terrazzo(10, 3.4, 5)),
    S('Main Level · East Hall', 'main', 297, 324, -131, -112, terrazzo(27, 19, 6)),
    S('Frangipani Room', 'main', 298.3, 323.7, -150.7, -131.3, wood(0xb9875a, 30, 0.35, 8, 6), cream, 3.35),
    D('main', 307, 313, -131.4, -130.9),
    S('East Lounge', 'main', 324, 338.4, -142.6, -112, carpet(0x7b2f30, 14.4, 30.6), panel, 3.8, walnut),
    S('Charter Room', 'main', 338.7, 350, -123, -113.8, carpet(0x6a2b2c, 11.3, 9.2), panel, 3.35),
    D('main', 338.3, 338.8, -120, -118),
    S('Union Market', 'main', 303, 315, -111.7, -100.5, whiteTile(12, 11.2)),
    D('main', 307.5, 310.5, -112.1, -111.6),
    S('Tree Suites Lounge', 'main', 329.6, 345.2, -111.7, -102.4, carpet(0x3d4a3c, 15.6, 9.3), cream),
    D('main', 333, 337, -112.1, -111.6),
    S('Escalator to First Floor', 'main', 268.5, 276, -112, -100.5, terrazzo(7.5, 11.5, 7)),

    // First floor.
    S('First Floor Corridor', 'first', 203, 300.5, -129, -125.5, terrazzo(97.5, 3.5, 8), cream, 3.4),
    S('First Floor · South Stair', 'first', 207.5, 213.8, -125.5, -101.5, terrazzo(6.3, 24, 9), cream, 3.4),
    S('Starbucks', 'first', 214.1, 225.7, -125.2, -117, wood(0x7a5236, 14, 0.4, 4, 3), cream, 3.4),
    D('first', 217, 222, -125.6, -125.1),
    S('Memorial Room', 'first', 214.1, 226, -116.5, -104, carpet(0x2d2a3e, 12, 12.5), panel, 3.4, walnut),
    D('first', 213.7, 214.2, -116.3, -114.7),
    D('first', 227.35, 229.6, -125.6, -125.0),
    S('IU Bookstore · Upper Level', 'first', 244.3, 272.9, -125.2, -95, whiteTile(28.6, 30.2)),
    D('first', 248, 252, -125.6, -125.1),
    S('Tudor Room', 'first', 242.3, 278.8, -149.4, -129.3, carpet(0x5b2430, 36.5, 20), panel, 5, walnut),
    D('first', 255, 259, -129.4, -128.9),
    S('Alumni Hall', 'first', 154.2, 200.7, -156, -103, wood(0xc49464, 40, 0.3, 12, 14), cream, 8, finish(0xd8c7a5, 0.8)),
    D('first', 200.6, 203.1, -128.5, -126),
    S('Georgian Room', 'first', 278.8, 294, -125.2, -113, wood(0xb27e52, 18, 0.35, 5, 4), cream, 3.4),
    D('first', 283, 287, -125.6, -125.1),
    S('First Floor · East Hall', 'first', 294.5, 300.5, -125.5, -100.5, terrazzo(6, 25, 10), cream, 3.4),
    S('Escalator from the Main Level', 'first', 292, 294.5, -107.5, -101.5, terrazzo(2.5, 6, 11), cream, 3.4),
    S('Whittenberger Auditorium', 'first', 300.8, 324, -156, -119.3, carpet(0x3a2b4a, 23, 37), finish(0x5b4a3e, 0.7), 5.5, dark),
    D('first', 300.4, 300.9, -124, -120),
  ]
  const stairs: Stair[] = [
    {
      name: 'Escalator · Lobby to Main Level',
      kind: 'escalator',
      x0: 286,
      x1: 298,
      z0: -134.8,
      z1: -131.8,
      axis: 'x',
      rising: -1,
      low: 'lobby',
      high: 'main',
    },
    {
      name: 'Escalator · Main Level to First Floor',
      kind: 'escalator',
      x0: 276,
      x1: 292,
      z0: -107.5,
      z1: -101.5,
      axis: 'x',
      rising: 1,
      low: 'main',
      high: 'first',
    },
    {
      name: 'IU Bookstore stair',
      kind: 'stair',
      x0: 256.5,
      x1: 259.5,
      z0: -118,
      z1: -106,
      axis: 'z',
      rising: -1,
      low: 'main',
      high: 'first',
    },
    {
      name: 'Student Involvement Tower stair',
      kind: 'stair',
      x0: 210.7,
      x1: 213.5,
      z0: -114.5,
      z1: -103,
      axis: 'z',
      rising: -1,
      low: 'main',
      high: 'first',
    },
  ]
  const stairY = (s: Stair, x: number, z: number) => {
    let t = s.axis === 'x' ? (x - s.x0) / (s.x1 - s.x0) : (z - s.z0) / (s.z1 - s.z0)
    if (s.rising < 0) t = 1 - t
    return Y[s.low] + T.MathUtils.clamp(t, 0, 1) * (Y[s.high] - Y[s.low])
  }

  // ---- Embedded rooms: Bowling & Billiards and the South Lounge.
  const [hx, hz] = L(184.7, -133.6)
  const hall = bowlingHall(hx, hz)
  k.scene.add(hall.group)
  const hallBox: Rect = { x0: 174.7, x1: 196.4, z0: -158.6, z1: -106.1 }
  const [lx, lz] = L(234, -125.2)
  const lounge = southLounge(k.scene, lx, Y.first, lz, k)
  const loungeBox: Rect = { x0: 226, x1: 242, z0: -125.2, z1: -107.2 }

  // ---- Furniture collisions, per level.
  const solids: Record<Level, Rect[]> = { lobby: [], main: [], first: [] }
  const solid = (level: Level, x: number, z: number, w: number, d: number, pad = 0.18) =>
    solids[level].push({
      x0: x - w / 2 - pad,
      x1: x + w / 2 + pad,
      z0: z - d / 2 - pad,
      z1: z + d / 2 + pad,
    })

  // ---- Walking.
  function floorAt(x: number, z: number, y: number): number | undefined {
    let best: number | undefined,
      gap = 0.45
    const offer = (f: number) => {
      const g = Math.abs(f - y)
      if (g < gap) ((gap = g), (best = f))
    }
    let onStair = false
    for (const s of stairs)
      if (inside(s, x, z)) {
        onStair = true
        offer(stairY(s, x, z))
      }
    if (!onStair) for (const s of spaces) if (inside(s, x, z)) offer(Y[s.level])
    if (Math.abs(y) < 0.45 && inside(hallBox, x, z) && hall.allowed(x - OX - hx, z - OZ - hz)) offer(0)
    const nearLounge = inside(loungeBox, x, z) || (z > -125.6 && z <= -125.2 && x > 226 && x < 242)
    if (Math.abs(y - Y.first) < 0.45 && nearLounge && lounge.inside(x - 234, z + 125.2)) offer(Y.first)
    return best
  }
  const levelOf = (y: number): Level => (y < -1.8 ? 'lobby' : y < 1.8 ? 'main' : 'first')
  const ring: [number, number][] = [
    [0.24, 0],
    [-0.24, 0],
    [0, 0.24],
    [0, -0.24],
  ]
  function step(lxp: number, lzp: number, ly: number) {
    const x = lxp + OX,
      z = lzp + OZ
    const f = floorAt(x, z, ly)
    if (f === undefined) return
    const inHall = Math.abs(f) < 0.3 && inside(hallBox, x, z)
    if (!inHall)
      for (const [dx, dz] of ring) {
        const g = floorAt(x + dx, z + dz, f)
        if (g === undefined || Math.abs(g - f) > 0.3) return
      }
    if (solids[levelOf(f)].some((r) => inside(r, x, z))) return
    return f
  }

  // ---- Shell: floors, ceilings and walls generated from the plan.
  const holesFor = (s: Space, which: 'floor' | 'ceiling') =>
    stairs.filter((st) => (which === 'floor' ? st.high === s.level || st.low === s.level : st.low === s.level))
  for (const s of spaces) {
    if (s.open) continue
    const y = Y[s.level]
    let parts: Rect[] = [s]
    for (const st of holesFor(s, 'floor')) parts = parts.flatMap((r) => subtract(r, st))
    for (const r of parts) {
      const w = r.x1 - r.x0,
        d = r.z1 - r.z0
      flat(s.floor, (r.x0 + r.x1) / 2, y + 0.002, (r.z0 + r.z1) / 2, w, d, 0, -pi / 2)
      if (s.level !== 'lobby') box(0xd8d2c6, (r.x0 + r.x1) / 2, y - 0.14, (r.z0 + r.z1) / 2, w, 0.27, d)
    }
    if (!s.ceiling) continue
    let top: Rect[] = [s]
    for (const st of holesFor(s, 'ceiling')) top = top.flatMap((r) => subtract(r, st))
    for (const r of top) flat(s.ceiling, (r.x0 + r.x1) / 2, y + s.h, (r.z0 + r.z1) / 2, r.x1 - r.x0, r.z1 - r.z0, 0, pi / 2)
    // Ceiling light panels on a grid.
    if (s.h < 4.5 && s.ceiling === acoustic)
      for (let px = s.x0 + 2; px < s.x1 - 1; px += 4)
        for (let pz = s.z0 + 2; pz < s.z1 - 1; pz += 4)
          if (!stairs.some((st) => inside(st, px, pz))) box(k.lamp, px, y + s.h - 0.02, pz, 1.1, 0.03, 0.55)
  }
  function walkableFor(level: Level, x: number, z: number) {
    if (spaces.some((s) => s.level === level && inside(s, x, z))) return true
    if (stairs.some((st) => (st.low === level || st.high === level) && inside(st, x, z))) return true
    if (level === 'main' && inside(hallBox, x, z)) return true
    if (level === 'first' && inside(loungeBox, x, z)) return true
    return false
  }
  for (const s of spaces) {
    if (s.open) continue
    const y = Y[s.level]
    const edges: [boolean, number, number, number, number][] = [
      // axis-x?, fixed, from, to, outward sign
      [true, s.z0, s.x0, s.x1, -1],
      [true, s.z1, s.x0, s.x1, 1],
      [false, s.x0, s.z0, s.z1, -1],
      [false, s.x1, s.z0, s.z1, 1],
    ]
    for (const [alongX, fixed, a, b, out] of edges) {
      const runs: [number, number][] = []
      let start: number | undefined
      for (let t = a + 0.1; t <= b; t += 0.2) {
        const px = alongX ? t : fixed + out * 0.15,
          pz = alongX ? fixed + out * 0.15 : t
        const wall = !walkableFor(s.level, px, pz)
        if (wall && start === undefined) start = t - 0.1
        if (!wall && start !== undefined) (runs.push([start, t - 0.1]), (start = undefined))
      }
      if (start !== undefined) runs.push([start, b])
      for (const [p, q] of runs) {
        const len = q - p + 0.2,
          c = (p + q) / 2
        const [cx, cz] = alongX ? [c, fixed + out * 0.1] : [fixed + out * 0.1, c]
        const [w, d] = alongX ? [len, 0.2] : [0.2, len]
        box(s.wall, cx, y + s.h / 2, cz, w, s.h, d)
        box(
          0x3a2a20,
          cx - (alongX ? 0 : out * 0.11),
          y + 0.06,
          cz - (alongX ? out * 0.11 : 0),
          alongX ? len : 0.03,
          0.12,
          alongX ? 0.03 : len,
        )
      }
    }
  }
  // Door frames over the openings.
  for (const s of spaces)
    if (s.open) {
      const y = Y[s.level]
      const wide = s.x1 - s.x0 > s.z1 - s.z0
      const cx = (s.x0 + s.x1) / 2,
        cz = (s.z0 + s.z1) / 2
      box(walnut, cx, y + 2.65, cz, wide ? s.x1 - s.x0 + 0.3 : 0.32, 0.2, wide ? 0.32 : s.z1 - s.z0 + 0.3)
      box(0xe2dccf, cx, y + 2.75 + 0.3, cz, wide ? s.x1 - s.x0 : 0.2, 0.6, wide ? 0.2 : s.z1 - s.z0)
    }

  // ---- Stairs and escalators.
  const stairSide = wood(0x5a3a28, 9, 0.55, 3, 1)
  stairSide.side = T.DoubleSide
  const tread = finish(0x6d6a66, 0.6, 0.2),
    comb = finish(0x2a2a2c, 0.4, 0.6)
  for (const s of stairs) {
    const yl = Y[s.low],
      yh = Y[s.high],
      n = Math.round((yh - yl) / 0.18)
    const along = s.axis === 'x' ? s.x1 - s.x0 : s.z1 - s.z0
    const across = s.axis === 'x' ? s.z1 - s.z0 : s.x1 - s.x0
    const start = s.rising > 0 ? (s.axis === 'x' ? s.x0 : s.z0) : s.axis === 'x' ? s.x1 : s.z1
    const mid = s.axis === 'x' ? (s.z0 + s.z1) / 2 : (s.x0 + s.x1) / 2
    const at = (u: number, v: number): [number, number] => (s.axis === 'x' ? [u, v] : [v, u])
    for (let i = 0; i < n; i++) {
      const u = start + (s.rising * ((i + 0.5) * along)) / n
      const top = yl + ((i + 1) * (yh - yl)) / n
      const [cx, cz] = at(u, mid)
      const [w, d] = s.axis === 'x' ? [along / n, across] : [across, along / n]
      box(s.kind === 'escalator' ? comb : tread, cx, (yl + top) / 2 - 0.02, cz, w, top - yl, d)
      if (s.kind === 'stair') {
        const [nx, nz] = at(start + s.rising * (((i + 1) * along) / n - 0.02), mid)
        box(0xa38d66, nx, top + 0.005, nz, s.axis === 'x' ? 0.05 : across, 0.012, s.axis === 'x' ? across : 0.05)
      }
    }
    // Sides: glass balustrades and black handrails on escalators, oak rails on stairs.
    const lip = 0.06
    for (const side of [-1, 1]) {
      const v = mid + side * (across / 2 - lip)
      const a0 = start,
        a1 = start + s.rising * along
      const [ax, az] = at(a0, v),
        [bx, bz] = at(a1, v)
      bar(s.kind === 'escalator' ? dark : oak, [ax, yl + 1, az], [bx, yh + 1, bz], 0.035)
      const g = new T.PlaneGeometry(along, 0.95)
      // Balustrade panel: a sheared plane along the slope.
      const p = g.attributes.position
      for (let i = 0; i < p.count; i++) {
        const u = p.getX(i)
        p.setY(i, p.getY(i) + 0.5 + (u / along + 0.5) * (yh - yl))
      }
      g.computeVertexNormals()
      const [cx, cz] = at(start + (s.rising * along) / 2, v)
      const yaw = s.axis === 'x' ? (s.rising > 0 ? 0 : pi) : s.rising > 0 ? -pi / 2 : pi / 2
      add(g, s.kind === 'escalator' ? glass : stairSide, cx, yl, cz, yaw)
      if (s.kind === 'escalator') bar(steel, [ax, yl + 0.04, az], [bx, yh + 0.04, bz], 0.06)
    }
    if (s.kind === 'escalator') {
      // Divider between the up and down runs.
      const [ax, az] = at(start, mid),
        [bx, bz] = at(start + s.rising * along, mid)
      bar(steel, [ax, yl + 0.5, az], [bx, yh + 0.5, bz], 0.09)
      bar(dark, [ax, yl + 1, az], [bx, yh + 1, bz], 0.035)
    }
    // Guard rails around the opening on the upper floor.
    for (const side of [-1, 1]) {
      const v = mid + side * (across / 2 + 0.05)
      const [p0x, p0z] = at(start, v),
        [p1x, p1z] = at(start + s.rising * (along - 0.2), v)
      bar(oak, [p0x, yh + 1.02, p0z], [p1x, yh + 1.02, p1z], 0.035)
      box(glass, (p0x + p1x) / 2, yh + 0.5, (p0z + p1z) / 2, s.axis === 'x' ? along : 0.03, 0.95, s.axis === 'x' ? 0.03 : along)
    }
    const [bx0, bz0] = at(start - s.rising * 0.05, mid)
    box(glass, bx0, yh + 0.5, bz0, s.axis === 'x' ? 0.03 : across, 0.95, s.axis === 'x' ? across : 0.03)
  }

  // ---- Furniture helpers.
  const chairWood = wood(0x8a5a35, 4, 0.5)
  function table(level: Level, x: number, z: number, r = 0.42, top: Coating = oak, seat: Coating = chairWood, chairs = 4) {
    const y = Y[level]
    bar(top, [x, y + 0.72, z], [x, y + 0.75, z], r, r, 18)
    bar(dark, [x, y, z], [x, y + 0.72, z], 0.04)
    bar(dark, [x, y, z], [x, y + 0.03, z], 0.22, 0.22, 12)
    for (let i = 0; i < chairs; i++) {
      const a = (i / chairs) * pi * 2 + pi / 4
      const cx = x + Math.cos(a) * (r + 0.32),
        cz = z + Math.sin(a) * (r + 0.32)
      box(seat, cx, y + 0.45, cz, 0.42, 0.05, 0.42, 0, -a)
      box(seat, cx + Math.cos(a) * 0.2, y + 0.72, cz + Math.sin(a) * 0.2, 0.42, 0.5, 0.04, 0, pi / 2 - a)
      for (const [p, q] of [
        [-0.17, -0.17],
        [0.17, -0.17],
        [-0.17, 0.17],
        [0.17, 0.17],
      ])
        bar(dark, [cx + p, y, cz + q], [cx + p, y + 0.44, cz + q], 0.012)
    }
    solid(level, x, z, 2 * r + 0.5, 2 * r + 0.5, 0.05)
  }
  function longTable(level: Level, x: number, z: number, w: number, d: number, top: Coating = walnut, seat: Coating = leather) {
    const y = Y[level]
    box(top, x, y + 0.74, z, w, 0.06, d)
    for (const [p, q] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ])
      box(dark, x + p * (w / 2 - 0.12), y + 0.36, z + q * (d / 2 - 0.12), 0.08, 0.72, 0.08)
    const along = w > d
    const n = Math.floor((along ? w : d) / 0.75)
    for (let i = 0; i < n; i++) {
      const t = -((along ? w : d) / 2) + 0.375 + i * 0.75
      for (const side of [-1, 1]) {
        const cx = along ? x + t : x + side * (w / 2 + 0.35),
          cz = along ? z + side * (d / 2 + 0.35) : z + t
        box(seat, cx, y + 0.47, cz, 0.5, 0.08, 0.5)
        box(seat, along ? cx : cx + side * 0.24, y + 0.85, along ? cz + side * 0.24 : cz, along ? 0.5 : 0.06, 0.7, along ? 0.06 : 0.5)
      }
    }
    solid(level, x, z, w + (along ? 0 : 1.3), d + (along ? 1.3 : 0))
  }
  function sofa(level: Level, x: number, z: number, yaw: number, m: Coating = leather, len = 2) {
    const y = Y[level]
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    // Local: back toward −z when yaw = 0.
    const put = (u: number, v: number, h: number, w: number, hh: number, d: number) =>
      box(m, x + u * c + v * s, y + h, z - u * s + v * c, w, hh, d, 0.04, yaw)
    put(0, 0, 0.25, len, 0.42, 0.9)
    put(0, -0.38, 0.62, len, 0.6, 0.18)
    for (const e of [-1, 1]) put((e * len) / 2, 0, 0.4, 0.18, 0.6, 0.9)
    const ax = Math.abs(c) > 0.5 ? len : 0.95,
      az = Math.abs(c) > 0.5 ? 0.95 : len
    solid(level, x, z, ax, az, 0.08)
  }
  function counter(
    level: Level,
    x: number,
    z: number,
    w: number,
    d: number,
    front: Coating,
    top: Coating = finish(0x2f2b28, 0.25, 0.1),
    h = 1.05,
  ) {
    const y = Y[level]
    box(front, x, y + h / 2, z, w, h, d)
    box(top, x, y + h + 0.025, z, w + 0.06, 0.05, d + 0.06)
    solid(level, x, z, w, d, 0.15)
  }
  function plant(level: Level, x: number, z: number, s = 1) {
    const y = Y[level]
    bar(finish(0x3b3a36, 0.6), [x, y, z], [x, y + 0.55 * s, z], 0.28 * s, 0.22 * s, 14)
    add(new T.IcosahedronGeometry(0.55 * s, 1), finish(0x3f6b3a, 0.8), x, y + 1.05 * s, z)
    add(new T.IcosahedronGeometry(0.38 * s, 1), finish(0x4f7d43, 0.8), x + 0.2 * s, y + 1.45 * s, z - 0.1 * s)
    solid(level, x, z, 0.6 * s, 0.6 * s, 0.05)
  }
  const bulb = glowing(0xffe2a8, 3)
  function chandelier(x: number, y: number, z: number, r = 0.7) {
    bar(dark, [x, y + 1.2, z], [x, y + 0.25, z], 0.015)
    const g = new T.TorusGeometry(r, 0.025, 6, 28).rotateX(pi / 2)
    add(g, finish(0xb48949, 0.34, 0.37), x, y, z)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * pi * 2
      add(new T.SphereGeometry(0.06, 8, 6), bulb, x + Math.cos(a) * r, y + 0.1, z + Math.sin(a) * r)
    }
    add(new T.SphereGeometry(0.12, 10, 8), bulb, x, y - 0.1, z)
  }
  function shelf(level: Level, x: number, z: number, w: number, yaw: number, h = 2, seed = 1) {
    const y = Y[level]
    const r = seeded(seed)
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    box(walnut, x, y + h / 2, z, w, h, 0.4, 0, yaw)
    const spines = [0x9b1b2e, 0x1f3f6e, 0x2f5a3a, 0xd9c79a, 0x5a3a28, 0x2b2b2b, 0xe8e2d4, 0x7a2a5a]
    // Stocked from both faces, so aisles read from either side.
    for (const face of [1, -1])
      for (let row = 0; row < 4; row++) {
        const yy = y + 0.25 + row * (h / 4.3)
        let u = -w / 2 + 0.06
        while (u < w / 2 - 0.08) {
          const bw = 0.035 + r() * 0.05,
            bh = 0.22 + r() * 0.12
          const px = x + (u + bw / 2) * c + face * 0.16 * s,
            pz = z - (u + bw / 2) * s + face * 0.16 * c
          box(spines[Math.floor(r() * spines.length)], px, yy + bh / 2, pz, bw, bh, 0.16, 0, yaw)
          u += bw + 0.004
        }
      }
    solid(level, x, z, Math.abs(c) > 0.5 ? w : 0.45, Math.abs(c) > 0.5 ? 0.45 : w)
  }
  function rack(level: Level, x: number, z: number, len: number, alongX: boolean, seed: number) {
    const y = Y[level]
    const r = seeded(seed)
    const [ax, az] = alongX ? [len / 2, 0] : [0, len / 2]
    for (const e of [-1, 1]) bar(steel, [x + e * ax, y, z + e * az], [x + e * ax, y + 1.55, z + e * az], 0.02)
    bar(steel, [x - ax, y + 1.55, z - az], [x + ax, y + 1.55, z + az], 0.016)
    const shirts = [0x9b1b2e, 0x9b1b2e, 0xf1ece1, 0x2b2b2b, 0x6e6e72, 0x9b1b2e]
    for (let t = -len / 2 + 0.1; t < len / 2 - 0.05; t += 0.09) {
      const m = shirts[Math.floor(r() * shirts.length)]
      box(m, x + (alongX ? t : 0), y + 1.15, z + (alongX ? 0 : t), alongX ? 0.04 : 0.5, 0.72, alongX ? 0.5 : 0.04)
    }
    solid(level, x, z, alongX ? len : 0.55, alongX ? 0.55 : len)
  }
  function frame(x: number, y: number, z: number, w: number, h: number, yaw: number, art: T.Material) {
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    box(finish(0xa07a3a, 0.4, 0.4), x - 0.02 * s, y, z - 0.02 * c, w + 0.12, h + 0.12, 0.04, 0, yaw)
    flat(art, x + 0.01 * s, y, z + 0.01 * c, w, h, yaw)
  }
  const portraits = Array.from(
    { length: 6 },
    (_, i) =>
      new T.MeshStandardMaterial({
        roughness: 0.7,
        map: paint(128, 160, (c, w, h) => {
          const r = seeded(40 + i)
          const g = c.createLinearGradient(0, 0, 0, h)
          g.addColorStop(0, ['#3b2a22', '#26323b', '#3a3226'][i % 3])
          g.addColorStop(1, '#14100e')
          c.fillStyle = g
          c.fillRect(0, 0, w, h)
          c.fillStyle = ['#d8b49a', '#9a6b4f', '#e2c2a6', '#c79a7c'][i % 4]
          c.beginPath()
          c.ellipse(w / 2, h * 0.38, w * 0.17, h * 0.17, 0, 0, pi * 2)
          c.fill()
          c.fillStyle = ['#1d1d2a', '#5a1a24', '#2a3a2a', '#3a3a3a'][Math.floor(r() * 4)]
          c.beginPath()
          c.ellipse(w / 2, h * 0.95, w * 0.42, h * 0.38, 0, pi, 0)
          c.fill()
        }),
      }),
  )
  const landscapes = Array.from(
    { length: 4 },
    (_, i) =>
      new T.MeshStandardMaterial({
        roughness: 0.7,
        map: paint(192, 128, (c, w, h) => {
          const g = c.createLinearGradient(0, 0, 0, h)
          g.addColorStop(0, ['#9fc0d8', '#e8c08a', '#c8d6e0', '#b9cfa0'][i])
          g.addColorStop(1, ['#4d6b3a', '#7a4a2a', '#e9edf0', '#5a7a3a'][i])
          c.fillStyle = g
          c.fillRect(0, 0, w, h)
          c.fillStyle = '#2c3a24'
          for (let j = 0; j < 6; j++) c.fillRect(j * 34 + 8, h * 0.45 - (j % 3) * 8, 10, h * 0.4)
        }),
      }),
  )

  // ======== LOBBY LEVEL ========
  {
    const y = Y.lobby
    // Glass entry from the porte-cochère, north wall.
    for (const x of [327.2, 329.4, 331.6, 333.8]) {
      box(steel, x, y + 1.3, -145.72, 0.06, 2.6, 0.08)
    }
    flat(pane, 330.5, y + 1.3, -145.68, 6.6, 2.5)
    box(steel, 330.5, y + 2.62, -145.7, 6.8, 0.08, 0.1)
    label('BIDDLE HOTEL & CONFERENCE CENTER', 330.5, y + 3.05, -145.6, 6.2, 0.38, 0, '#7d1424', '#fff7e8', 'bold 64px Georgia')
    // Front desk with the crimson welcome fascia, east side facing west.
    counter('lobby', 336.6, -138.5, 1.1, 7.2, walnut, finish(0x2a201c, 0.3))
    box(crimson, 338.9, y + 2.7, -138.5, 0.6, 0.6, 8)
    flat(
      sign(1024, 96, (c, w, h) => {
        c.fillStyle = '#9b1b2e'
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#ffffff'
        c.fillRect(0, 6, w, 4)
        c.fillRect(0, h - 10, w, 4)
        c.font = 'bold 50px Georgia'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillText('WELCOME TO THE BIDDLE HOTEL', w / 2 - 40, h / 2 + 2, w - 160)
        trident(c, w - 60, h / 2, 34, '#ffffff')
      }),
      338.58,
      y + 2.7,
      -138.5,
      7.8,
      0.6,
      -pi / 2,
    )
    for (const z of [-141, -138.5, -136]) box(bulb, 338.4, y + 2.3, z, 0.1, 0.1, 0.1)
    // Red leather club chairs around low tables on a rug.
    flat(rug(0x7b2a2a, 3, 2), 327, y + 0.006, -138.6, 8, 6, 0, -pi / 2)
    for (const [x, z] of [
      [324.5, -140.5],
      [329.5, -140.5],
      [324.5, -136.8],
      [329.5, -136.8],
    ]) {
      box(walnut, x, y + 0.22, z, 1.1, 0.44, 0.7)
      solid('lobby', x, z, 1.1, 0.7, 0.05)
      sofa('lobby', x - 1.15, z, pi / 2, leather, 0.9)
      sofa('lobby', x + 1.15, z, -pi / 2, leather, 0.9)
    }
    plant('lobby', 319.6, -144.6)
    plant('lobby', 338.4, -144.6)
    // Elevator lobby (BHE) on the south wall.
    for (const x of [322.5, 325.2]) {
      box(steel, x, y + 1.15, -131.33, 1.2, 2.3, 0.06)
      box(dark, x, y + 1.15, -131.3, 0.02, 2.3, 0.07)
      box(glowing(0xffb24a, 1.5), x + 0.75, y + 1.2, -131.32, 0.06, 0.12, 0.04)
    }
    label('BIDDLE HOTEL ELEVATORS', 323.85, y + 2.65, -131.3, 3.2, 0.3, pi, '#2c2522', '#f0e3c4', 'bold 60px Arial')
    label('TO MAIN LEVEL  ←  ESCALATOR', 318.3, y + 2.6, -133.7, 3.4, 0.32, -pi / 2, '#7d1424', '#fff7e8', 'bold 60px Arial')
    for (const x of [322, 330, 337]) box(steel, x, y + 3.55, -138.5, 0.5, 0.05, 0.5)
    chandelier(329, y + 2.9, -138.5, 0.9)
    lamp(329, y + 2.6, -138.5, 9, 16)
    // Visitor center: Tudor arch front and information desk.
    for (const x of [311.4, 314.2, 316.9]) box(walnut, x, y + 1.4, -136.4, 0.3, 2.8, 0.3)
    box(walnut, 314.2, y + 2.95, -136.4, 6.4, 0.5, 0.3)
    label('IU VISITOR INFORMATION CENTER', 314.2, y + 2.95, -136.23, 5.4, 0.36, 0, '#2a1d16', '#f3e6c8', 'bold 56px Georgia')
    counter('lobby', 314, -141.5, 4, 0.8, walnut)
    for (const x of [310.4, 317.6]) {
      box(walnut, x, y + 0.9, -145.3, 1.2, 1.8, 0.3)
      for (let j = 0; j < 4; j++) box([0x9b1b2e, 0xe9e2c8, 0x2d5a87, 0xe7b53b][j], x, y + 0.5 + j * 0.35, -145.1, 1, 0.25, 0.05)
    }
    flat(landscapes[0], 314, y + 1.9, -145.62, 2.2, 1.4)
    // Escalator hall decor.
    label('THE UPS STORE', 306, y + 2.4, -131.33, 3, 0.4, pi, '#3b2a1a', '#f4c21a', 'bold 60px Arial')
    box(pane, 306, y + 1.2, -131.32, 3.6, 2, 0.02)
    label('ESCALATOR TO MAIN LEVEL', 299.5, y + 2.85, -133.7, 3.4, 0.34, pi / 2, '#7d1424', '#fff7e8', 'bold 58px Arial')
  }

  // ======== MAIN LEVEL ========
  {
    const y = Y.main
    // North vestibule: glass doors to 7th Street.
    flat(pane, 207.5, y + 1.3, -156.88, 6, 2.5)
    for (const x of [204.5, 206.5, 208.5, 210.5]) box(steel, x, y + 1.3, -156.9, 0.06, 2.6, 0.08)
    label('INDIANA MEMORIAL UNION', 207.5, y + 2.9, -156.85, 6.4, 0.42, 0, '#7d1424', '#fff7e8', 'bold 64px Georgia')
    // Stained glass windows from the old Commons along the north wall.
    for (let i = 0; i < 7; i++) {
      const x = 215 + i * 3.6
      box(dark, x, y + 1.75, -147.82, 1.5, 2.1, 0.08)
      flat(stainedGlass(10 + i), x, y + 1.75, -147.76, 1.3, 1.9)
    }
    // Quarry Pie Co.: fire oven on the west wall, north end.
    counter('main', 200.6, -142, 1.1, 7, finish(0x6b5a4a, 0.8))
    add(new T.SphereGeometry(1.2, 20, 12, 0, pi * 2, 0, pi / 2).scale(1, 0.8, 1), finish(0x8a5a3a, 0.9), 199.9, y + 1.1, -144.6)
    box(glowing(0xff7a2a, 2.2), 200.9, y + 1.45, -144.6, 0.05, 0.45, 0.8)
    label('QUARRY PIE CO.', 199.45, y + 2.75, -142, 4.4, 0.5, pi / 2, '#2b2421', '#f2e7d0', 'bold 66px Georgia')
    for (const z of [-144.5, -142, -139.5]) {
      box(steel, 201.3, y + 1.12, z, 0.5, 0.06, 0.5)
      bar(finish(0xd9a24a, 0.6), [201.3, y + 1.16, z], [201.3, y + 1.18, z], 0.22, 0.22, 16)
    }
    // Bowling & Billiards doorway.
    label('BOWLING & BILLIARDS', 199.45, y + 2.95, -133.6, 3.3, 0.38, pi / 2, '#9b1b2e', '#fff7e8', 'bold 60px Arial')
    // Whitfield Grill: diner counter with script sign on the west wall.
    counter('main', 200.8, -124, 1.2, 9, finish(0xe9e6df, 0.4), finish(0x9b1b2e, 0.3))
    flat(
      sign(512, 160, (c, w, h) => {
        c.fillStyle = '#f4f1ea'
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#c8102e'
        c.font = 'italic bold 96px Georgia'
        c.textAlign = 'center'
        c.fillText('Whit’s', w / 2, h * 0.62, w * 0.8)
        c.font = 'bold 24px Arial'
        c.fillStyle = '#2b2421'
        c.fillText('WHITFIELD GRILL', w / 2, h * 0.9)
      }),
      199.45,
      y + 2.55,
      -124,
      3.2,
      1,
      pi / 2,
    )
    for (let i = 0; i < 4; i++) box(dark, 199.42, y + 1.9, -128 + i * 2.6, 0.03, 0.55, 1.1)
    // The retired 7th Street marquee sign stands in the seating.
    box(crimson, 229.5, y + 1.6, -135, 0.6, 3.2, 1.6)
    for (const s of [-1, 1])
      flat(
        sign(128, 384, (c, w, h) => {
          c.fillStyle = '#9b1b2e'
          c.fillRect(0, 0, w, h)
          c.fillStyle = '#fff7e8'
          c.font = 'bold 40px Georgia'
          c.textAlign = 'center'
          ;['INDIANA', 'MEMORIAL', 'UNION'].forEach((t, i) => c.fillText(t, w / 2, 110 + i * 80, w - 12))
          trident(c, w / 2, 40, 22, '#fff7e8')
        }),
        229.5 + s * 0.31,
        y + 1.8,
        -135,
        1.4,
        2.6,
        s * (pi / 2),
      )
    solid('main', 229.5, -135, 0.6, 1.6)
    // Seating: round tables across the court, booths along the stage side.
    for (let x = 205; x < 241; x += 3.1)
      for (let z = -144; z < -114; z += 3.2) {
        if (Math.abs(x - 229.5) < 1.6 && Math.abs(z + 135) < 2.2) continue
        if (x < 208 && z > -137 && z < -130) continue
        table('main', x, z, 0.45, oak, chairWood, z < -130 ? 4 : 2)
      }
    // Main Stage: low riser and black curtain against the south wall.
    box(finish(0x4a4a4e, 0.7), 225, y + 0.2, -104.8, 12, 0.4, 4)
    solid('main', 225, -104.8, 12, 4, 0.05)
    flat(finish(0x0e0e10, 0.95), 225, y + 1.7, -102.72, 12, 3.2, pi)
    label('MAIN STAGE', 225, y + 3.05, -102.75, 3, 0.36, pi, '#151515', '#f3e6c8', 'bold 60px Arial')
    // Student Involvement Tower stair, south-west.
    label('FIRST FLOOR  ·  SOUTH LOUNGE  ↑', 212.1, y + 3.05, -102.7, 3.6, 0.32, pi, '#2a1d16', '#f3e6c8', 'bold 56px Arial')
    lamp(232, y + 3, -140, 7, 16)

    // West hall: Crimson Card Office and Dean of Students glass fronts.
    for (const [x, name] of [
      [160, 'CRIMSON CARD OFFICE'],
      [171, 'OFFICE OF THE DEAN OF STUDENTS'],
    ] as const) {
      box(walnut, x, y + 1.3, -105.72, 6, 2.6, 0.1)
      flat(pane, x, y + 1.2, -105.65, 5.4, 2.2)
      box(walnut, x, y + 1.2, -105.6, 0.08, 2.2, 0.04)
      label(name, x, y + 2.85, -105.65, 5.4, 0.36, 0, '#2a1d16', '#f3e6c8', 'bold 54px Arial')
    }
    label('BOWLING & BILLIARDS  ·  FOOD COURT  →', 186, y + 2.7, -105.66, 5, 0.34, 0, '#9b1b2e', '#fff7e8', 'bold 54px Arial')
    for (const x of [178, 192]) plant('main', x, -103.2, 0.8)

    // Servery: The Mix, Lantern and The Globe.
    const stations = [
      { x: 247.5, z: -151.9, name: 'mix' },
      { x: 255.4, z: -151.9, name: 'lantern' },
      { x: 263.3, z: -151.9, name: 'globe' },
    ]
    for (const st of stations) {
      counter('main', st.x, st.z + 2.2, 6.4, 0.9, finish(0xd9d4c8, 0.5), steel)
      box(glass, st.x, y + 1.35, st.z + 2.05, 6.2, 0.5, 0.03)
      box(steel, st.x, y + 1.0, st.z + 0.6, 6.4, 2, 0.8)
      for (let i = 0; i < 6; i++)
        bar(
          finish([0xc8b27a, 0x7a9a4a, 0xa04a2a, 0xe0d4b0][i % 4], 0.7),
          [st.x - 2.6 + i, y + 1.1, st.z + 2.2],
          [st.x - 2.6 + i, y + 1.14, st.z + 2.2],
          0.28,
          0.28,
          12,
        )
    }
    flat(
      sign(512, 128, (c, w, h) => {
        c.fillStyle = '#efe9dc'
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#7aa63a'
        c.font = 'bold 80px Georgia'
        c.textAlign = 'center'
        c.fillText('THE MIX', w / 2, h * 0.66)
        c.font = 'bold 18px Arial'
        c.fillStyle = '#4a4a4a'
        c.fillText('FRESH · FAST · REAL', w / 2, h * 0.92)
      }),
      247.5,
      y + 2.75,
      -152.08,
      4,
      1,
    )
    for (const s of [-1, 1]) box(walnut, 247.5 + s * 3.1, y + 1.2, -150.5, 0.15, 2.4, 0.15)
    flat(
      sign(512, 128, (c, w, h) => {
        c.fillStyle = '#2a2c2c'
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#d6343a'
        c.font = 'bold 72px Arial'
        c.textAlign = 'center'
        c.fillText('LANTERN', w / 2, h * 0.62)
        c.fillStyle = '#f2e8d4'
        c.font = 'bold 18px Arial'
        c.fillText('PAN-ASIAN STREET KITCHEN', w / 2, h * 0.88)
      }),
      255.4,
      y + 2.75,
      -152.08,
      4.2,
      1,
    )
    flat(
      sign(512, 128, (c, w, h) => {
        c.fillStyle = '#6b4a33'
        c.fillRect(0, 0, w, h)
        c.strokeStyle = '#f1e2c4'
        c.lineWidth = 4
        c.strokeRect(10, 10, w - 20, h - 20)
        c.fillStyle = '#f1e2c4'
        c.font = 'bold 72px Georgia'
        c.textAlign = 'center'
        c.fillText('THE GLOBE', w / 2, h * 0.68)
      }),
      263.3,
      y + 2.75,
      -152.08,
      4,
      1,
    )
    for (const x of [261.5, 265.1]) box(glowing(0x3a7ac8, 1.4), x, y + 2.05, -152.05, 1.2, 0.6, 0.04)
    for (let x = 246; x < 267; x += 3.2) for (let z = -144; z < -126; z += 3.4) table('main', x, z, 0.45, oak, finish(0x9b1b2e, 0.5), 4)
    lamp(255, y + 3, -138, 7, 16)

    // IU Bookstore, main level: glass doors and black header with the trident.
    flat(
      sign(1024, 128, (c, w, h) => {
        c.fillStyle = '#111111'
        c.fillRect(0, 0, w, h)
        trident(c, 70, h / 2, 40, '#c8102e')
        c.fillStyle = '#ffffff'
        c.font = 'bold 76px Arial'
        c.textAlign = 'center'
        c.fillText('BOOKSTORE', w / 2 + 40, h * 0.7)
      }),
      242.12,
      y + 2.8,
      -115,
      6.4,
      0.8,
      -pi / 2,
    )
    for (const z of [-118.8, -111.2]) box(walnut, 242.3, y + 1.3, z, 0.3, 2.6, 2.4)
    for (const z of [-117.5, -112.5]) box(walnut, 242.3, y + 1.3, z, 0.12, 2.6, 0.1)
    box(pane, 242.4, y + 1.3, -121.4, 0.04, 2.4, 2.8)
    box(pane, 242.4, y + 1.3, -108.4, 0.04, 2.4, 2.8)
    for (let i = 0; i < 4; i++) rack('main', 246 + i * 2.6, -103, 2, false, 70 + i)
    for (let i = 0; i < 3; i++) rack('main', 246 + i * 3.4, -120.5, 2.6, true, 80 + i)
    for (const [x, z] of [
      [247, -113],
      [251.5, -113],
      [247, -108.5],
      [251.5, -108.5],
    ]) {
      box(walnut, x, Y.main + 0.45, z, 2.2, 0.9, 1.2)
      solid('main', x, z, 2.2, 1.2, 0.1)
      for (let j = 0; j < 5; j++) box([0x9b1b2e, 0xf1ece1, 0x6e6e72][j % 3], x - 0.8 + j * 0.4, Y.main + 0.95, z, 0.36, 0.1, 0.9)
    }
    for (let i = 0; i < 4; i++) shelf('main', 265.7, -110 + i * 3, 2.6, -pi / 2, 2.1, 90 + i)
    counter('main', 262, -98, 5, 0.9, walnut)
    label('CHECKOUT', 262, Y.main + 2.6, -95.15, 2.2, 0.32, pi, '#111111', '#ffffff', 'bold 60px Arial')
    label('TEXTBOOKS · SUPPLIES · TECH  ↑  UPPER LEVEL', 258, Y.main + 2.95, -118.6, 4.6, 0.32, 0, '#111111', '#ffffff', 'bold 50px Arial')
    lamp(254, Y.main + 3, -110, 7, 15, 0xffffff)

    // Concourse: Sugar & Spice and Chocolate Moose counters.
    counter('main', 291.5, -130.6, 9, 1, finish(0xf3e3e6, 0.5), finish(0x6a3a3e, 0.3))
    box(glass, 291.5, Y.main + 1.4, -130.15, 8.6, 0.6, 0.03)
    for (let i = 0; i < 12; i++)
      add(
        new T.SphereGeometry(0.09, 8, 6),
        finish([0xe8b07a, 0xc77a8e, 0x7a4a2a, 0xf1e6c8][i % 4], 0.6),
        287.5 + i * 0.7,
        Y.main + 1.15,
        -130.5,
      )
    label('SUGAR & SPICE', 291.5, Y.main + 2.75, -131.45, 4.6, 0.5, 0, '#f3e3e6', '#9b1b2e', 'italic bold 70px Georgia')
    counter('main', 302, -130.5, 6, 0.9, finish(0x5a3a28, 0.5), finish(0x2a1d16, 0.3))
    label('CHOCOLATE MOOSE', 302, Y.main + 2.75, -130.85, 4.2, 0.5, 0, '#3b2416', '#f4e3c4', 'bold 62px Arial')
    label('FRANGIPANI ROOM', 310, Y.main + 2.95, -131.1, 3.6, 0.32, 0, '#2a1d16', '#f3e6c8', 'bold 56px Georgia')
    for (let x = 271; x < 296; x += 3.6) table('main', x, -116.5, 0.42, oak, chairWood, 2)
    for (let x = 300; x < 322; x += 3.6) table('main', x, -116.5, 0.42, oak, chairWood, 2)
    label('UNION MARKET', 309, Y.main + 2.85, -112.1, 3.4, 0.4, pi, '#2a1d16', '#f3e6c8', 'bold 60px Arial')
    label('ESCALATOR TO FIRST FLOOR', 272.2, Y.main + 2.9, -100.68, 4, 0.34, pi, '#7d1424', '#fff7e8', 'bold 56px Arial')
    label('BIDDLE HOTEL  ·  LOBBY LEVEL  ↓', 281, Y.main + 2.9, -134.82, 4.4, 0.34, 0, '#7d1424', '#fff7e8', 'bold 52px Arial')

    // Frangipani Room: ballroom with chandeliers and a low stage.
    for (const x of [304, 311, 318]) for (const z of [-145, -137]) chandelier(x, Y.main + 2.75, z, 0.8)
    box(walnut, 311, Y.main + 0.3, -149.2, 12, 0.6, 3)
    solid('main', 311, -149.2, 12, 3, 0.05)
    flat(carpet(0x5b2430, 26, 2), 311, Y.main + 0.004, -132.5, 25.4, 2, 0, -pi / 2)
    for (let x = 301; x < 322; x += 5) for (const z of [-143, -137]) table('main', x, z, 0.8, linen, finish(0xd8c7a5, 0.6), 8)

    // East Lounge: paneled, beamed, the big red "U" and the planter.
    for (let z = -141.5; z < -112; z += 2.4) box(walnut, 331.2, Y.main + 3.65, z, 14.4, 0.25, 0.3)
    for (const z of [-137, -128, -119]) chandelier(331.2, Y.main + 2.9, z, 0.9)
    const U = finish(0xc8102e, 0.45)
    box(U, 327.8, Y.main + 1.05, -126, 0.6, 2.1, 0.6)
    box(U, 329.6, Y.main + 1.05, -126, 0.6, 2.1, 0.6)
    box(U, 328.7, Y.main + 0.3, -126, 2.4, 0.6, 0.6)
    solid('main', 328.7, -126, 2.4, 0.6)
    box(walnut, 327, Y.main + 0.4, -116.5, 3.2, 0.8, 0.9)
    solid('main', 327, -116.5, 3.2, 0.9)
    label('Welcome to the Heart of Campus', 327, Y.main + 0.45, -116.04, 3, 0.4, 0, '#9b1b2e', '#fff7e8', 'italic bold 56px Georgia')
    for (let i = 0; i < 6; i++) add(new T.IcosahedronGeometry(0.32, 1), finish(0x4f7d43, 0.8), 325.8 + i * 0.48, Y.main + 0.95, -116.5)
    for (const [x, z, yaw] of [
      [333.5, -139, 0],
      [333.5, -135, pi],
      [333.5, -121, 0],
      [333.5, -117, pi],
    ] as const)
      sofa('main', x, z, yaw, leather, 2.2)
    for (const z of [-137, -119]) {
      box(walnut, 333.5, Y.main + 0.22, z, 1.4, 0.44, 0.8)
      solid('main', 333.5, z, 1.4, 0.8, 0.05)
    }
    // Study tables with reading lamps.
    for (const z of [-131, -128]) {
      longTable('main', 334.5, z, 2.6, 1, oak, chairWood)
      for (const dx of [-0.7, 0.7]) {
        bar(finish(0xb48949, 0.3, 0.5), [334.5 + dx, Y.main + 0.77, z], [334.5 + dx, Y.main + 1.15, z], 0.01)
        add(new T.ConeGeometry(0.14, 0.14, 12, 1, true), finish(0x2f4b3a, 0.5), 334.5 + dx, Y.main + 1.18, z)
      }
    }
    // Portraits hang on the closed walls: the west wall north of the concourse and the east wall.
    frame(324.15, Y.main + 1.9, -139.5, 0.9, 1.15, pi / 2, portraits[0])
    frame(324.15, Y.main + 1.9, -134.5, 0.9, 1.15, pi / 2, portraits[1])
    ;[-140, -135.5, -131, -126.5].forEach((z, i) => frame(338.25, Y.main + 1.9, z, 0.9, 1.15, -pi / 2, portraits[i + 2]))
    label('WOMEN OF INDIANA UNIVERSITY', 338.25, Y.main + 2.85, -133.25, 4, 0.3, -pi / 2, '#2a1d16', '#f3e6c8', 'bold 48px Georgia')
    lamp(331, Y.main + 3.2, -128, 7, 16)
    // Charter Room: long table and director portraits.
    longTable('main', 344.4, -118.4, 6, 1.4)
    for (let i = 0; i < 8; i++) frame(339 + i * 1.4, Y.main + 2, -122.88, 0.7, 0.9, 0, portraits[i % 6])
    for (const z of [-121, -118, -115.5]) flat(pane, 349.88, Y.main + 1.8, z, 1.2, 2, -pi / 2)
    label('CHARTER ROOM', 338.22, Y.main + 2.6, -119, 2.4, 0.3, pi / 2, '#2a1d16', '#f3e6c8', 'bold 56px Georgia')
    // Union Market: coolers and shelves.
    flat(
      sign(512, 96, (c, w, h) => {
        c.fillStyle = '#efe6d4'
        c.fillRect(0, 0, w, h)
        c.font = 'bold 64px Arial'
        c.textBaseline = 'middle'
        c.fillStyle = '#3a3a3a'
        c.fillText('UNION', 30, h / 2)
        c.fillStyle = '#c8102e'
        c.fillText('MARKET', 30 + c.measureText('UNION').width, h / 2)
      }),
      309,
      Y.main + 2.85,
      -111.58,
      3.6,
      0.68,
    )
    for (let i = 0; i < 5; i++) {
      const x = 304.4 + i * 2.2
      box(dark, x, Y.main + 1.05, -100.85, 2.1, 2.1, 0.6)
      box(glowing(0xeaf6ff, 1.2), x, Y.main + 1.1, -101.17, 1.9, 1.8, 0.02)
      for (let j = 0; j < 4; j++)
        for (let q = 0; q < 8; q++)
          box([0xc8102e, 0x2d7a3a, 0xf0b52a, 0x2d5a87][(q + j) % 4], x - 0.8 + q * 0.23, Y.main + 0.45 + j * 0.42, -101.05, 0.1, 0.28, 0.1)
      solid('main', x, -100.85, 2.1, 0.6)
    }
    for (const x of [306, 310.5]) shelf('main', x, -106, 3.4, 0, 1.6, 120 + x)
    counter('main', 313.5, -109.5, 1, 2.4, walnut)
    // Tree Suites Lounge and the garden doors.
    for (const [x, z, yaw] of [
      [332, -107, pi / 2],
      [342, -107, -pi / 2],
      [337, -110, 0],
    ] as const)
      sofa('main', x, z, yaw, green, 2)
    flat(pane, 335.4, Y.main + 1.3, -102.48, 4.2, 2.5, pi)
    label('IMU GARDEN', 335.4, Y.main + 2.9, -102.5, 2.6, 0.34, pi, '#2a1d16', '#f3e6c8', 'bold 56px Georgia')
    plant('main', 330.6, -103.4)
    plant('main', 344.2, -103.4)
  }

  // ======== FIRST FLOOR ========
  {
    const y = Y.first
    // Corridor wainscot and doors.
    box(walnut, 251.75, y + 0.55, -128.88, 97, 1.1, 0.05)
    label('STARBUCKS', 219.5, y + 2.95, -125.4, 3, 0.4, pi, '#1e3932', '#ffffff', 'bold 64px Arial')
    for (const x of [217.2, 221.8]) box(walnut, x, y + 1.3, -125.35, 0.2, 2.6, 0.25)
    label('SOUTH LOUNGE', 228.5, y + 2.95, -125.4, 3, 0.36, pi, '#2a1d16', '#f3e6c8', 'bold 58px Georgia')
    label('IU BOOKSTORE', 250, y + 2.95, -125.4, 3, 0.36, pi, '#111111', '#ffffff', 'bold 58px Arial')
    label('TUDOR ROOM', 257, y + 2.95, -129.0, 3, 0.36, 0, '#2a1d16', '#f3e6c8', 'bold 58px Georgia')
    label('ALUMNI HALL', 202, y + 2.95, -125.7, 2.6, 0.34, pi, '#2a1d16', '#f3e6c8', 'bold 58px Georgia')
    label('GEORGIAN ROOM', 285, y + 2.95, -125.4, 3, 0.34, pi, '#2a1d16', '#f3e6c8', 'bold 56px Georgia')
    label('WHITTENBERGER AUDITORIUM', 300.38, y + 2.95, -122, 4, 0.32, -pi / 2, '#2a1d16', '#f3e6c8', 'bold 50px Georgia')
    label('ESCALATORS ↓  ·  MAIN LEVEL', 297.5, y + 2.95, -108, 3.6, 0.32, 0, '#7d1424', '#fff7e8', 'bold 52px Arial')
    label('MEMORIAL ROOM', 213.68, y + 2.6, -115.5, 2.6, 0.3, -pi / 2, '#2a1d16', '#f3e6c8', 'bold 52px Georgia')
    for (let x = 206; x < 300; x += 6) chandelier(x, y + 3.05, -127.25, 0.35)
    for (const x of [233, 266]) for (const s of [-1, 1]) sofa('first', x + s * 1.5, -128.2, 0, green, 1.6)
    lamp(232, y + 3, -127.2, 5, 14)

    // Starbucks: counter, pastry case, menu boards, small tables.
    counter('first', 219.9, -118.2, 9, 0.9, finish(0x3a2a1e, 0.5), finish(0x1b1b1b, 0.3))
    box(glass, 223, y + 1.35, -118.65, 2.6, 0.55, 0.03)
    for (let i = 0; i < 3; i++) box(dark, 216.5 + i * 3.2, y + 2.4, -117.12, 2.8, 1.1, 0.05)
    for (let i = 0; i < 3; i++)
      label(
        ['COFFEE', 'ESPRESSO', 'TEA · FOOD'][i],
        216.5 + i * 3.2,
        y + 2.75,
        -117.18,
        2.4,
        0.26,
        pi,
        '#1b1b1b',
        '#e9e2c8',
        'bold 52px Arial',
      )
    for (const [x, z] of [
      [216.5, -123.3],
      [220, -123.3],
      [223.5, -123.3],
    ])
      table('first', x, z, 0.38, walnut, chairWood, 2)
    lamp(220, y + 3, -121, 5, 10)

    // Memorial Room: Golden Book, stained glass and flag.
    counter('first', 220, -110, 2.4, 1.2, walnut)
    flat(
      sign(256, 128, (c, w, h) => {
        c.fillStyle = '#d9b44a'
        c.fillRect(0, 0, w, h)
        c.strokeStyle = '#7a5a1a'
        c.lineWidth = 4
        c.strokeRect(6, 6, w - 12, h - 12)
        c.fillStyle = '#5a3f10'
        for (let i = 0; i < 9; i++) (c.fillRect(22, 18 + i * 11, w / 2 - 34, 3), c.fillRect(w / 2 + 12, 18 + i * 11, w / 2 - 34, 3))
      }),
      220,
      y + 1.09,
      -110,
      2,
      1,
      0,
      -pi / 2 + 0.25,
    )
    label('THE GOLDEN BOOK', 220, y + 1.25, -110.62, 2, 0.24, pi, '#2a1d16', '#e9c86a', 'bold 48px Georgia')
    for (const x of [217, 223]) {
      box(dark, x, y + 2, -104.1, 1.4, 2.6, 0.08)
      flat(stainedGlass(60 + x), x, y + 2, -104.16, 1.2, 2.4, pi)
    }
    bar(finish(0xb48949, 0.3, 0.5), [225.2, y, -114.5], [225.2, y + 2.4, -114.5], 0.02)
    box(finish(0xe8e2d4, 0.8), 225.2, y + 2.05, -114.0, 0.02, 0.6, 1)
    box(crimson, 225.18, y + 2.25, -114.0, 0.03, 0.12, 1)
    solid('first', 225.2, -114.5, 0.4, 0.4)

    // IU Bookstore, upper level: textbooks, supplies and tech.
    for (let i = 0; i < 5; i++) shelf('first', 247 + i * 4.6, -102, 3.6, 0, 2.1, 140 + i)
    for (let i = 0; i < 4; i++) shelf('first', 266.5, -122 + i * 3.2, 2.8, 0, 2.1, 150 + i)
    for (let i = 0; i < 3; i++) rack('first', 247 + i * 3, -114.5, 2.2, true, 160 + i)
    counter('first', 268, -97.5, 7, 0.9, finish(0x1b1b1b, 0.4), steel)
    for (let i = 0; i < 6; i++) box(glowing(0xbcd6f2, 1.1), 265.4 + i * 1.05, y + 1.2, -97.5, 0.5, 0.32, 0.03)
    label('TECHNOLOGY', 268, y + 2.7, -95.15, 3, 0.36, pi, '#111111', '#ffffff', 'bold 58px Arial')
    label('TEXTBOOKS', 256, y + 2.7, -95.15, 3, 0.36, pi, '#111111', '#ffffff', 'bold 58px Arial')

    // Tudor Room: beams, leaded windows, buffet and white tablecloths.
    for (let x = 244; x < 278.5; x += 2.6) box(walnut, x, y + 4.8, -139.35, 0.3, 0.35, 20)
    for (let x = 246; x < 278; x += 4.2) {
      box(dark, x, y + 2.6, -149.32, 2, 3.2, 0.06)
      flat(pane, x, y + 2.6, -149.27, 1.8, 3)
      for (let j = 1; j < 4; j++) box(dark, x, y + 1 + j * 0.8, -149.25, 1.8, 0.03, 0.02)
      box(dark, x, y + 2.6, -149.25, 0.03, 3, 0.02)
    }
    for (const x of [253, 262]) {
      counter('first', x, -133, 6, 1.1, walnut, finish(0xd8d2c6, 0.3))
      for (let i = 0; i < 5; i++) box(steel, x - 2.4 + i * 1.2, y + 1.2, -133, 0.9, 0.12, 0.6)
    }
    for (let x = 246; x < 277; x += 3.4) for (const z of [-146, -142.5, -139]) table('first', x, z, 0.55, linen, chairWood, 4)
    // Grand piano.
    add(new T.CylinderGeometry(0.9, 0.9, 0.3, 24, 1, false, 0, pi).scale(1.4, 1, 1), dark, 275, y + 0.85, -135)
    box(dark, 275, y + 0.85, -135.6, 2.5, 0.3, 0.4)
    solid('first', 275, -135.3, 2.6, 1.6)
    for (const x of [250, 260, 270]) chandelier(x, y + 4.1, -141, 0.8)
    lamp(260, y + 4.2, -140, 7, 18)

    // Alumni Hall: painted vaulted ceiling, wood wainscot, organ on the west wall.
    const vault = sign(512, 256, (c, w, h) => {
      c.fillStyle = '#e6d6b4'
      c.fillRect(0, 0, w, h)
      c.strokeStyle = '#9b1b2e'
      c.lineWidth = 10
      for (let x = 0; x < w; x += 64) (c.beginPath(), c.moveTo(x, 0), c.lineTo(x + 32, h / 2), c.lineTo(x, h), c.stroke())
      c.strokeStyle = '#2d5a87'
      c.lineWidth = 4
      c.strokeRect(8, 8, w - 16, h - 16)
    })
    vault.color = new T.Color(0.85, 0.82, 0.78)
    for (let z = -154; z < -104; z += 5) {
      flat(vault, 177.45, y + 7.92, z + 2.5, 46, 4.9, 0, pi / 2)
      box(walnut, 177.45, y + 7.6, z, 46.3, 0.4, 0.4)
    }
    box(walnut, 177.45, y + 0.9, -155.85, 46, 1.8, 0.08)
    box(walnut, 177.45, y + 0.9, -103.15, 46, 1.8, 0.08)
    for (let x = 158; x < 200; x += 5) {
      for (const [z, yaw] of [
        [-155.84, 0],
        [-103.16, pi],
      ] as const) {
        box(dark, x, y + 4.6, z, 1.9, 4.4, 0.06)
        flat(pane, x, y + 4.6, z + (yaw ? -0.04 : 0.04), 1.7, 4.2, yaw)
      }
    }
    // The Webb-Ehrlich organ: case and pipes.
    box(walnut, 155.2, y + 3.5, -129.5, 1.8, 7, 6.5)
    solid('first', 155.2, -129.5, 1.8, 6.5)
    for (let i = 0; i < 21; i++) {
      const z = -132.4 + i * 0.29,
        hgt = 2.4 + 2.6 * Math.sin((i / 20) * pi)
      bar(finish(0xd4cfc4, 0.25, 0.85), [156.2, y + 2.6, z], [156.2, y + 2.6 + hgt, z], 0.1, 0.1, 10)
    }
    box(dark, 156.9, y + 1, -129.5, 1, 1.1, 1.8)
    solid('first', 157, -129.5, 1.2, 2)
    for (const x of [166, 177.5, 189])
      for (const z of [-145, -129.5, -114]) {
        bar(dark, [x, y + 7.6, z], [x, y + 5.6, z], 0.015)
        box(glowing(0xffd7a0, 2), x, y + 5.3, z, 0.5, 0.7, 0.5)
      }
    lamp(177, y + 6, -129.5, 9, 30)

    // Georgian Room: chandeliers and landscapes.
    for (const x of [282.5, 290]) chandelier(x, y + 2.95, -119, 0.6)
    for (let i = 0; i < 3; i++) frame(280 + i * 5.5, y + 1.8, -113.12, 1.8, 1.2, pi, landscapes[(i + 1) % 4])
    for (const x of [282, 290]) table('first', x, -118, 0.7, linen, finish(0xd8c7a5, 0.6), 6)

    // Whittenberger Auditorium: rows of seats facing the stage to the north.
    box(finish(0x2a2a2e, 0.6), 312.4, y + 0.5, -153.5, 21, 1, 5)
    solid('first', 312.4, -153.5, 21, 5, 0.05)
    flat(glowing(0x2d4f8f, 0.9), 312.4, y + 3.2, -155.88, 14, 4)
    flat(finish(0x0e1a3a, 0.9), 312.4, y + 3.2, -155.9, 20, 5)
    const seat = finish(0x9c7a4e, 0.6)
    for (let row = 0; row < 11; row++) {
      const z = -148 + row * 2.3
      for (const [a, b] of [
        [302.5, 311.4],
        [313.4, 322.3],
      ]) {
        for (let x = a; x < b; x += 0.62) {
          box(seat, x, y + 0.45, z, 0.54, 0.08, 0.5)
          box(seat, x, y + 0.8, z + 0.24, 0.54, 0.62, 0.06)
        }
        solid('first', (a + b) / 2, z, b - a, 0.6, 0.05)
      }
    }
    label('UNION BOARD FILMS', 312.4, y + 4.9, -155.85, 5, 0.4, 0, '#0e1a3a', '#f3e6c8', 'bold 60px Georgia')
    lamp(312, y + 4.8, -140, 5, 20, 0xffe0b0)
  }

  // A few people at the counters and tables.
  const people = patrons(
    k,
    [
      [201.9 - OX, 0, -142 - OZ, -pi / 2, 3],
      [247.5 - OX, 0, -148.6 - OZ, 0, 5],
      [336 - OX, Y.lobby, -138.5 - OZ, -pi / 2, 7],
      [220 - OX, Y.first, -119.4 - OZ, 0, 9],
      [314 - OX, Y.lobby, -142.3 - OZ, 0, 11],
      [229 - OX, 0, -131 - OZ, pi / 2, 2],
      [268 - OX, Y.first, -98.5 - OZ, 0, 6],
    ],
    false,
  )
  k.done()

  function area(lxp: number, ly: number, lzp: number) {
    const x = lxp + OX,
      z = lzp + OZ,
      level = levelOf(ly)
    if (level === 'main' && inside(hallBox, x, z)) return 'Bowling & Billiards'
    if (level === 'first' && inside(loungeBox, x, z)) return 'South Lounge'
    const st = stairs.find((s) => inside(s, x, z))
    if (st) return st.name
    return spaces.find((s) => s.level === level && inside(s, x, z) && s.name)?.name ?? 'Indiana Memorial Union'
  }
  const levelName = (ly: number) => ({ lobby: 'Lobby level', main: 'Main level', first: 'First floor' })[levelOf(ly)]
  function spawn(e: Entrance) {
    const [x, z, level, heading] = e.in
    return { x: x - OX, y: Y[level], z: z - OZ, heading }
  }
  function nearestExit(lxp: number, ly: number, lzp: number) {
    let best = entrances[0],
      d = Infinity
    for (const e of entrances) {
      const s = spawn(e)
      const r = Math.hypot(s.x - lxp, s.z - lzp) + Math.abs(s.y - ly) * 12
      if (r < d) ((d = r), (best = e))
    }
    return best
  }
  return {
    scene: k.scene,
    step,
    spawn,
    nearestExit,
    area,
    levelName,
    update(dt: number, camera: T.PerspectiveCamera, still: boolean) {
      hall.update(dt, camera)
      lounge.update(dt, camera, still)
      people(still ? 0 : dt, camera)
    },
    leave() {
      hall.leave()
    },
  }
}
export type ImuInterior = ReturnType<typeof imuInterior>
