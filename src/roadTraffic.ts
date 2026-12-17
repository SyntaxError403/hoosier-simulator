import { Vector3 } from 'three/webgpu'
import { carLengths } from './parkingData'
import { width } from './paths'
import { clamp, level, walkable } from './site'
import type { Vehicle } from './trafficAudio'
import type { MapData } from './world'

// All distances are metres on the same east / south grid as campus.json.
// A node belongs to all the ways sharing that survey point, including points
// in the middle of a way. Never infer an intersection from a visual crossing.
type Node = {
  x: number
  z: number
  out: Lane[]
  degree: number
  control: number
  occupiedUntil: number
}
type Lane = {
  from: Node
  to: Node
  dx: number
  dz: number
  length: number
  offset: number
  limit: number
}
type Spawn = { lane: Lane; distance: number; x: number; z: number; rank: number }
type Point = {
  x: number
  z: number
  at: number
  incoming: Lane
  next?: Lane
  limit: number
  passed: boolean
}
type Driver = Vehicle & {
  model: number
  // IUPD cruiser: a white sedan or SUV in IU Police livery.
  police: boolean
  seed: number
  path: Point[]
  at: number
  checked: number
  end: number
  wait: number
  stopped: number
}

const budgets = [
  { cars: 32, radius: 214 },
  { cars: 24, radius: 185 },
  { cars: 14, radius: 147 },
]
const limits: Record<string, number> = {
  trunk: 13.4,
  primary: 11.8,
  secondary: 10.9,
  tertiary: 9.8,
  trunk_link: 8,
  primary_link: 8,
  secondary_link: 8,
  residential: 7.7,
  unclassified: 6.2,
  living_street: 4,
  service: 4.3,
}
const tile = 64
const cell = (x: number, z: number) => x + 256 * z
const gapSq = (a: { x: number; z: number }, b: { x: number; z: number }) =>
  (a.x - b.x) ** 2 + (a.z - b.z) ** 2

// Offset the surveyed centreline to the right. At a four-way junction, join
// the two offset lines before rounding the corner. Limit the miter on short
// lane fragments (roundabouts, slip lanes and very tightly sampled curves).
function corner(incoming: Lane, next: Lane | undefined, previous: Point): Point {
  const { to, dx, dz, offset } = incoming
  const out = next ?? incoming
  const dot = clamp(dx * out.dx + dz * out.dz, -1, 1)
  const scale = 1 / Math.max(1.12, 1 + dot)
  const x = to.x - (dz * offset + out.dz * out.offset) * scale
  const z = to.z + (dx * offset + out.dx * out.offset) * scale
  return {
    x,
    z,
    at: previous.at + Math.max(0.05, Math.hypot(x - previous.x, z - previous.z)),
    incoming,
    next,
    limit: Math.min(incoming.limit, out.limit, 4.25 + 9 * Math.max(0, dot) ** 3),
    passed: false,
  }
}

// Sample the small rolling route instead of rebuilding a curve for every
// actor every frame. A triangular filter keeps both position and heading
// continuous when the axle passes a node, even on consecutive short bends.
function sample(path: Point[], at: number, dest: Vector3) {
  let i = 1
  while (i < path.length - 1 && path[i].at < at) i++
  const a = path[i - 1],
    b = path[i],
    f = clamp((at - a.at) / (b.at - a.at), 0, 1)
  dest.set(a.x + f * (b.x - a.x), 0, a.z + f * (b.z - a.z))
}

// Separating axes of two vehicle footprints. A last check when rotating
// through a corner catches the inside rear quarter of a slower turning car.
function intersects(a: Vehicle, b: Vehicle) {
  const dx = a.p.x - b.p.x,
    dz = a.p.z - b.p.z
  const cos = Math.abs(a.dir.dot(b.dir)),
    sin = Math.abs(a.dir.x * b.dir.z - a.dir.z * b.dir.x)
  const la = a.length / 2,
    lb = b.length / 2
  const wa = 0.91,
    wb = b.length > 8 ? 1.24 : 0.91
  return (
    Math.abs(dx * a.dir.x + dz * a.dir.z) < la + lb * cos + wb * sin &&
    Math.abs(dx * a.dir.z - dz * a.dir.x) < wa + wb * cos + lb * sin &&
    Math.abs(dx * b.dir.x + dz * b.dir.z) < lb + la * cos + wa * sin &&
    Math.abs(dx * b.dir.z - dz * b.dir.x) < wb + wa * cos + la * sin
  )
}

export class RoadTraffic {
  readonly active: Driver[] = []
  private cells = new Map<number, Spawn[]>()
  private candidates: Spawn[] = []
  private before = new Vector3()
  private after = new Vector3()
  private probe = new Vector3()
  private lastEye = new Vector3(Infinity, 0, Infinity)
  private time = 0
  private refill = 0
  private loading = false
  private nextRecovery = 0
  private seed = 48105

  constructor(
    data: MapData,
    private traffic: Vehicle[],
  ) {
    const nodes = new Map<number, Node>()
    // Coordinates are rounded to centimetres by the survey. This numeric
    // key avoids allocating a string and a separate point per direction.
    function node([x, z]: number[]) {
      const key = Math.round(x * 100) + 1_000_000 * Math.round(z * 100)
      let n = nodes.get(key)
      if (!n) {
        // The hand-built block between Dunn and the Gates is centred on
        // z=0. Align its lanes with the curbside cars in kirkwoodSite.ts.
        if (x >= -143 && x < -27 && Math.abs(z) < 0.65) z = 0
        n = { x, z, out: [], degree: 0, control: 0, occupiedUntil: 0 }
        nodes.set(key, n)
      }
      return n
    }
    // links contains only motor-accessible public ways. No fallback to all
    // roads: the latter also includes pedestrian paths and private drives.
    for (const [index, oneWay, controls] of data.links ?? []) {
      const way = data.roads[index]
      const limit = limits[way.type]
      if (!limit) continue
      for (const [i, kind] of controls) {
        const n = node(way.p[i])
        n.control = Math.max(n.control, kind)
      }
      const gates = way.name === 'East Kirkwood Avenue' && way.p.every(([x]) => x >= -143 && x <= -27)
      const offset = gates
        ? 1.2
        : oneWay
          ? way.type === 'service'
            ? 0
            : 0.62
          : Math.min(2.1, width(way) * 0.24)
      const path = way.p
      let a = node(path[0])
      for (let j = 1; j < path.length; j++) {
        const b = node(path[j])
        if (a === b) continue
        const length = Math.hypot(b.x - a.x, b.z - a.z)
        const dx = (b.x - a.x) / length,
          dz = (b.z - a.z) / length
        a.degree++
        b.degree++
        if (oneWay >= 0) a.out.push({ from: a, to: b, dx, dz, length, offset, limit })
        if (oneWay <= 0) b.out.push({ from: b, to: a, dx: -dx, dz: -dz, length, offset, limit })
        a = b
      }
    }
    for (const n of nodes.values()) {
      for (const lane of n.out) {
        if (lane.length < 8) continue
        const spacing = lane.limit < 5 ? 55 : lane.limit < 9 ? 27 : 19
        const count = 1 + Math.floor((lane.length - 8) / spacing)
        for (let i = 0; i < count; i++) {
          const distance = ((i + 0.5) * lane.length) / count
          const x = n.x + lane.dx * distance - lane.dz * lane.offset
          const z = n.z + lane.dz * distance + lane.dx * lane.offset
          const key = cell(Math.floor(x / tile), Math.floor(z / tile))
          let list = this.cells.get(key)
          if (!list) this.cells.set(key, (list = []))
          list.push({ lane, x, z, distance, rank: 0 })
        }
      }
    }
  }

  private random() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0
    return this.seed / 4294967296
  }

  private next(lane: Lane) {
    let choice: Lane | undefined,
      weight = 0
    for (const out of lane.to.out) {
      if (out.to === lane.from) continue
      const dot = lane.dx * out.dx + lane.dz * out.dz
      if (dot < -0.69) continue
      // Prefer continuing along a through street over diving into an
      // alley, but allow side streets to feed cars into the main stream.
      const w = (dot > 0.85 ? 4 : 1) * (out.limit < 5 ? 0.14 : 1) * (out.to.degree === 1 ? 0.04 : 1)
      weight += w
      if (this.random() * weight < w) choice = out
    }
    return choice
  }

  private extend(c: Driver) {
    const path = c.path
    while (path.length > 2 && path[1].at < c.at - 5) path.shift()
    let last = path[path.length - 1]
    while (last.next && last.at < c.at + 46 && path.length < 96) {
      const edge = last.next
      last = corner(edge, this.next(edge), last)
      path.push(last)
      if (!last.next) c.end = Math.min(c.end, last.at)
    }
  }

  private pose(c: Driver) {
    sample(c.path, c.at - 4, this.before)
    sample(c.path, c.at + 4, this.after)
    sample(c.path, c.at, c.p)
    c.p.multiplyScalar(0.5).addScaledVector(this.before, 0.25).addScaledVector(this.after, 0.25)
    c.dir.subVectors(this.after, this.before).normalize()
    c.p.y = level(c.p.x, c.p.z) + 0.03
  }

  // The authored scenery can cover a section of an otherwise legal OSM
  // lane. Test the centre and both shoulders a short distance ahead. Cache
  // each check until the car advances, including while queued at a light.
  private clearance(c: Driver) {
    while (c.checked < Math.min(c.at + 15, c.end)) {
      sample(c.path, c.checked, this.probe)
      sample(c.path, c.checked + 1, this.after)
      this.after.sub(this.probe).normalize()
      const { x, z } = this.probe,
        u = 0.84 * this.after.z,
        v = -0.84 * this.after.x
      if (!walkable(x, z) || !walkable(x + u, z + v) || !walkable(x - u, z - v)) {
        c.end = c.checked
        break
      }
      c.checked += 1.55
    }
  }

  private spawn(site: Spawn) {
    for (const other of this.traffic) {
      if (gapSq(site, other.p) < (other.length > 8 ? 16 : other.car ? 10 : 5) ** 2) return
    }
    const lane = site.lane
    const at = site.distance
    const seed = Math.floor(this.random() * 32767)
    // Now and then an IUPD cruiser joins the traffic; at most two at once.
    const police =
      seed % 12 === 5 && this.active.reduce((n, d) => n + Number(d.police), 0) < 2
    const model = police ? 1 : seed % carLengths.length
    const c: Driver = {
      police,
      p: new Vector3(),
      dir: new Vector3(),
      length: carLengths[model],
      car: true,
      model,
      seed,
      speed: 0,
      path: [
        {
          x: lane.from.x - lane.dz * lane.offset,
          z: lane.from.z + lane.dx * lane.offset,
          at: 0,
          incoming: lane,
          next: lane,
          limit: lane.limit,
          passed: true,
        },
      ],
      at,
      checked: at - 2.3,
      end: Infinity,
      wait: 0,
      stopped: 0,
    }
    this.extend(c)
    if (c.end - at < 12) return
    this.clearance(c)
    if (c.end - at < 12) return
    this.pose(c)
    if (c.dir.lengthSq() < 0.99 || !walkable(c.p.x, c.p.z)) return
    let room = Infinity
    for (const p of c.path) {
      if (p.at <= at) continue
      if (p.incoming.to.control || p.incoming.to.degree > 2) {
        room = p.at - at - 6
        break
      }
    }
    if (room < 1) return
    c.speed = Math.min(lane.limit * (0.45 + this.random() * 0.34), Math.sqrt(6 * room))
    this.active.push(c)
    this.traffic.push(c)
  }

  private populate(eye: Vector3, count: number, radius: number, initial: boolean) {
    const sites = this.candidates
    sites.length = 0
    const near = initial ? 34 : radius * 0.59
    for (let x = Math.floor((eye.x - radius) / tile); x <= Math.floor((eye.x + radius) / tile); x++) {
      for (let z = Math.floor((eye.z - radius) / tile); z <= Math.floor((eye.z + radius) / tile); z++) {
        const bucket = this.cells.get(cell(x, z))
        if (!bucket) continue
        for (const site of bucket) {
          const d2 = gapSq(site, eye)
          if (d2 < near * near || d2 > radius * radius) continue
          const lane = site.lane
          const approaching = (eye.x - site.x) * lane.dx + (eye.z - site.z) * lane.dz > 0
          const local = lane.limit < 5 ? 0.27 : lane.limit < 9 ? 0.7 : 1
          site.rank =
            ((0.35 + this.random()) * local * (approaching ? 1.6 : 1)) / (1 + (2 * d2) / (radius * radius))
          sites.push(site)
        }
      }
    }
    sites.sort((a, b) => b.rank - a.rank)
    // Distribute collision checks across the first frames on arrival.
    const budget = initial ? Math.min(count, this.active.length + 6) : count
    const limit = initial ? 18 : 6
    for (let i = 0; i < Math.min(limit, sites.length) && this.active.length < budget; i++)
      this.spawn(sites[i])
    this.loading = initial && this.active.length < count && this.active.length === budget
  }

  private remove(i: number) {
    const car = this.active[i]
    const j = this.traffic.indexOf(car)
    if (j >= 0) this.traffic.splice(j, 1)
    this.active.splice(i, 1)
  }

  // Remove only network drivers. The shared list also contains shuttles and cyclists.
  clearTraffic() {
    while (this.active.length) this.remove(this.active.length - 1)
    this.loading = false
    this.refill = 1.5
  }

  private drive(c: Driver, dt: number, eye: Vector3) {
    this.extend(c)
    this.clearance(c)
    const { p, dir } = c
    const half = c.length * 0.5
    const u = eye.x - p.x,
      v = eye.z - p.z
    const ahead = u * dir.x + v * dir.z
    let gap = c.end - c.at - half - 0.48
    if (Math.abs(eye.y - p.y) < 4 && ahead > 0 && Math.abs(u * dir.z - v * dir.x) < 1.63)
      gap = Math.min(gap, ahead - half - 1.35)
    let limit = Infinity
    let crossing: Point | undefined
    for (const q of c.path) {
      if (q.at <= c.at) continue
      const d = q.at - c.at
      if (limit === Infinity) limit = q.incoming.limit * (0.86 + (c.seed % 17) * 0.01)
      limit = Math.min(limit, Math.sqrt(q.limit * q.limit + 5.5 * Math.max(0, d - 3)))
      const node = q.incoming.to
      if (!q.passed && (node.control || node.degree > 2)) {
        crossing = q
        break
      }
    }
    // Keep the shared list authoritative: parked traffic is covered by
    // walkable(), while buses, bikes and riders move independently of us.
    let nearby = false
    for (const other of this.traffic) {
      if (other === c) continue
      const x = other.p.x - p.x,
        z = other.p.z - p.z
      if (x * x + z * z > 40 * 40) continue
      if (other.car && x * x + z * z < (other.length > 8 ? 12 ** 2 : 7 ** 2)) nearby = true
      const front = x * dir.x + z * dir.z
      const side = Math.abs(x * dir.z - z * dir.x)
      const bus = other.length > 8
      const alignment = dir.x * other.dir.x + dir.z * other.dir.z
      if (front > 0 && side < (bus ? 2.42 : other.car ? 2.04 : 1.61) && alignment > -0.57) {
        const room = front - half - other.length * 0.5 - (bus ? 1.95 : 1.22)
        gap = Math.min(gap, room)
        const leader = Math.max(0, other.speed * alignment)
        limit = Math.min(limit, Math.max(0, leader + 0.75 * (room - c.speed * 0.85)))
      }
      if (bus && crossing) {
        const dx = crossing.x - other.p.x,
          dz = crossing.z - other.p.z
        const along = dx * other.dir.x + dz * other.dir.z
        if (
          along > -7 &&
          along < 8 + 1.65 * other.speed &&
          Math.abs(dx * other.dir.z - dz * other.dir.x) < 4.4 &&
          Math.abs(alignment) < 0.8
        ) {
          gap = Math.min(gap, crossing.at - c.at - half - 3.8)
        }
      }
    }
    if (crossing) {
      const lane = crossing.incoming,
        node = lane.to
      const line = crossing.at - c.at - half - 3.45
      // A shared phase for both approaches, with a brief all-red interval.
      const phase =
        (this.time +
          Math.abs(Math.floor(node.x * 0.1 + node.z * 0.1)) +
          (Math.abs(lane.dx) > Math.abs(lane.dz) ? 0 : 11)) %
        22
      const red = node.control === 2 && phase >= 10
      if (line < 0.11 && c.speed < 0.2 && node.control === 1) c.wait += dt
      const stopping = node.control === 1 && c.wait < 0.82
      const busy = node.occupiedUntil > this.time
      if (red || stopping || busy) gap = Math.min(gap, line)
      else if (line < Math.max(0.2, c.speed * 0.57) && gap > line + 1) {
        // Reserve the crossing only when the car can actually enter.
        node.occupiedUntil = this.time + clamp((line + 10) / Math.max(c.speed, 2), 1.45, 3.65)
        crossing.passed = true
        c.wait = 0
      }
    }
    gap = Math.max(0, gap)
    const target = Math.min(limit, Math.sqrt(gap * 6.6))
    c.speed = clamp(target, Math.max(0, c.speed - 5 * dt), c.speed + 2.35 * dt)
    const travel = Math.min(gap, c.speed * dt)
    c.speed = travel / dt
    c.at += travel
    if (travel) {
      this.pose(c)
      if (nearby)
        for (const other of this.traffic) {
          if (other !== c && other.car && gapSq(other.p, c.p) < 100 && intersects(c, other)) {
            c.at -= travel
            c.speed = 0
            this.pose(c)
            break
          }
        }
    }
    c.stopped = c.speed < 0.05 ? c.stopped + dt : 0
  }

  update(dt: number, eye: Vector3, tier: number, indoors: boolean) {
    const { cars, radius } = budgets[tier] ?? budgets[2]
    const initial = gapSq(eye, this.lastEye) > radius * radius
    this.time += dt
    // Allow a full 22-second light cycle. Release one obstruction at a time
    // so the rest of a nearby queue can continue under its own power.
    let stalled = -1
    for (let i = this.active.length - 1; i >= 0; i--) {
      const car = this.active[i]
      const d2 = gapSq(eye, car.p)
      if (indoors || d2 > (radius + 28) ** 2 || (car.stopped > 17 && d2 > 64 ** 2)) this.remove(i)
    }
    if (dt > 0 && this.time >= this.nextRecovery) {
      for (let i = 0; i < this.active.length; i++) {
        const car = this.active[i]
        if (car.stopped > 26 && (stalled < 0 || car.stopped > this.active[stalled].stopped)) stalled = i
      }
      if (stalled >= 0) {
        this.remove(stalled)
        this.nextRecovery = this.time + 3
      }
    }
    if (indoors) {
      this.lastEye.set(Infinity, 0, Infinity)
      return
    }
    while (this.active.length > cars) {
      let far = 0
      for (let i = 1; i < this.active.length; i++)
        if (gapSq(this.active[i].p, eye) > gapSq(this.active[far].p, eye)) far = i
      this.remove(far)
    }
    this.refill -= dt
    if ((initial || this.loading || this.refill <= 0) && this.active.length < cars) {
      this.populate(eye, cars, radius, initial || this.loading)
      this.refill = 0.46
    }
    this.lastEye.copy(eye)
    for (const car of this.active) {
      if (dt > 0) this.drive(car, dt, eye)
      else car.speed = 0
    }
  }
}
