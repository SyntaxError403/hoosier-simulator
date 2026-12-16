import * as T from 'three/webgpu'
import { level, randomSource, smooth } from './site'
import { walkLift } from './world'
import { parts } from './streetParts'
const V = T.Vector3,
  pi = Math.PI
const coat = new T.MeshStandardMaterial({ roughness: 0.93, vertexColors: true })
const grey = 0x866d5a,
  rust = 0xa46a42,
  cream = 0xe1ceb1,
  ear = 0x774735,
  paw = 0x6c4837

// A tapered brush with a dark center and pale guard hairs. Sweep the rings
// along an S curve and incline the strands toward its tip.
function brush() {
  const path = new T.CatmullRomCurve3(
    [
      [0, 0, 0],
      [0, 0.037, -0.061],
      [0.008, 0.122, -0.114],
      [0.005, 0.119, -0.217],
      [0, 0.082, -0.283],
      [0, 0.052, -0.32],
    ].map((p) => new V(...p)),
  )
  const pos: number[] = [],
    colors: number[] = [],
    ids: number[] = []
  const rand = randomSource(7134)
  const vertex = (v: T.Vector3, c: number, k: number) => {
    pos.push(v.x, v.y, v.z)
    new T.Color(c).multiplyScalar(k).toArray(colors, colors.length)
    return pos.length / 3 - 1
  }
  const rows = 28,
    n = 26
  for (let i = 0; i <= rows; i++) {
    const t = i / rows,
      center = path.getPoint(t),
      axis = path.getTangent(t)
    const up = new V(1, 0, 0).cross(axis).normalize()
    const r = 0.002 + 0.012 * (1 - t) + 0.039 * Math.pow(Math.sin(pi * t), 0.64)
    for (let j = 0; j < n; j++) {
      const a = (2 * pi * (j + 0.35 * (i % 2))) / n,
        b = Math.cos(a)
      const radial = new V(Math.sin(a) * 0.82, 0, 0).addScaledVector(up, b)
      const start = center.clone().addScaledVector(radial, r)
      const id = vertex(start, b > 0 ? 0x6a5143 : 0x94816e, 0.65 + rand() * 0.66)
      if (i) {
        const left = j === 0 ? id + n - 1 : id - 1
        ids.push(id, left, id - n, left, left - n, id - n)
      }
    }
  }
  for (let i = 0; i < 1020; i++) {
    const t = rand() * 0.978,
      center = path.getPoint(t),
      axis = path.getTangent(t),
      a = rand() * 2 * pi
    const up = new V(1, 0, 0).cross(axis).normalize()
    const radial = new V(Math.sin(a) * 0.82, 0, 0).addScaledVector(up, Math.cos(a))
    const r = 0.002 + 0.012 * (1 - t) + 0.039 * Math.pow(Math.sin(pi * t), 0.64)
    const start = center.addScaledVector(radial, r * 0.93)
    const rim = radial
      .clone()
      .cross(axis)
      .normalize()
      .multiplyScalar(0.001 + rand() * 0.0027)
    const end = start
      .clone()
      .addScaledVector(axis, 0.02 + rand() * 0.036)
      .addScaledVector(radial, 0.008 + rand() * 0.018)
    const shade = rand() * 0.65 + 0.55
    const id = vertex(start.clone().add(rim), grey, shade)
    vertex(start.sub(rim), grey, shade)
    vertex(end, rand() < 0.55 ? 0xddceb2 : 0x4c3c34, shade)
    ids.push(id, id + 1, id + 2)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setIndex(ids)
  g.computeVertexNormals()
  return new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.DoubleSide }))
}

function model() {
  const root = new T.Group()
  root.name = 'Grey squirrel'
  const body = new T.Group(),
    head = new T.Group(),
    tail = brush()
  const lump = (
    g: ReturnType<typeof parts>,
    c: number,
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    d: number,
    tilt = 0,
  ) => g.add(new T.SphereGeometry(1, 16, 11).scale(a, b, d).rotateX(tilt).translate(x, y, z), c)
  const trunk = parts(body, coat)
  lump(trunk, grey, 0, 0.002, 0.065, 0.058, 0.06, 0.115)
  lump(trunk, rust, 0, 0.01, 0.136, 0.045, 0.048, 0.067)
  lump(trunk, cream, 0, -0.034, 0.088, 0.044, 0.031, 0.088, -0.12)
  trunk.done()
  const mask = parts(head, coat)
  lump(mask, rust, 0, 0, 0, 0.042, 0.039, 0.047)
  lump(mask, 0xb97e50, 0, -0.006, 0.032, 0.031, 0.025, 0.034)
  lump(mask, cream, 0, -0.021, 0.03, 0.025, 0.013, 0.032)
  lump(mask, 0x35251d, 0, -0.003, 0.065, 0.009, 0.006, 0.005)
  for (const s of [-1, 1]) {
    lump(mask, ear, 0.024 * s, 0.035, -0.014, 0.012, 0.026, 0.009, -0.22)
    lump(mask, 0xbe8667, 0.024 * s, 0.038, -0.009, 0.009, 0.017, 0.005, -0.22)
    lump(mask, cream, s * 0.036, 0.006, 0.02, 0.007, 0.013, 0.012)
    lump(mask, 0x160e0b, s * 0.038, 0.006, 0.021, 0.007, 0.011, 0.011)
    lump(mask, 0xfff8ec, s * 0.044, 0.011, 0.024, 0.002, 0.002, 0.002)
    for (let j = 0; j < 3; j++)
      mask.rail(
        [s * 0.021, -0.009, 0.047],
        [s * 0.074, 0.011 * j - 0.021, 0.055 - j * 0.007],
        0.00053,
        0x3f352d,
      )
  }
  mask.done()
  head.position.set(0, 0.04, 0.193)
  body.add(head)
  const haunches = parts(root, coat)
  for (const s of [-1, 1]) {
    lump(haunches, grey, s * 0.038, 0.066, 0.021, 0.035, 0.05, 0.048, -0.38)
    lump(haunches, paw, s * 0.043, 0.012, 0.042, 0.017, 0.011, 0.045)
  }
  haunches.done()
  const arms = parts(body, coat)
  for (const s of [-1, 1]) {
    arms.rail([s * 0.036, 0, 0.125], [s * 0.043, -0.053, 0.11], 0.013, rust)
    arms.rail([s * 0.043, -0.053, 0.11], [s * 0.018, -0.072, 0.17], 0.011, grey)
    lump(arms, paw, s * 0.016, -0.072, 0.175, 0.011, 0.009, 0.016)
  }
  arms.done()
  root.add(body, tail)
  return root
}

const runs = [
  [
    [-12.65, -1.46],
    [-16.15, -0.85],
    [-16.86, 6.54],
    [-17.72, -6.23],
  ],
  [
    [26.59, -1.58],
    [28.65, 6.13],
    [28.77, -6.36],
    [25.93, -8.81],
  ],
  [
    [42.49, 3.4],
    [45.4, -5.32],
    [41, -4.51],
  ],
  [
    [-53.29, -6.52],
    [-46.71, -6.56],
    [-41.73, -6.74],
  ],
  [
    [-99.52, 6.64],
    [-110.4, 7.38],
    [-116.51, 6.27],
  ],
  [
    [-173.82, -6.89],
    [-166.76, -6.23],
    [-157.54, -6.7],
  ],
  [
    [98, -155.53],
    [89.62, -152.19],
    [95.62, -150.36],
  ],
  [
    [647.23, -526.7],
    [658.53, -524.4],
    [653.5, -522.31],
  ],
  [
    [633, -552],
    [640.24, -554.18],
    [638.9, -546.34],
  ],
  [
    [90.11, 1.57],
    [95.71, 6.22],
    [88.5, 12],
  ],
  [
    [194.6, 5.73],
    [199.83, 7.35],
    [201.61, 1.21],
  ],
  [
    [849, -438.91],
    [837.38, -440.3],
    [841.03, -435.2],
  ],
  [
    [649.51, -205],
    [657, -201],
    [664, -204],
  ],
]
const turn = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
export function squirrels(parent: T.Group, shadow: T.Material, patch: T.BufferGeometry, seed = 1895) {
  const base = model()
  const all = runs.map((path, index) => {
    const random = randomSource(seed + 137 * index)
    const root = base.clone()
    const [legs, body, tail] = root.children,
      head = body.children[1]
    const size = 0.95 + random() * 0.13
    root.scale.setScalar(size)
    const contact = new T.Mesh(patch, shadow)
    contact.scale.set(0.286, 1, 0.442)
    contact.position.set(0, 0.009, 0.045)
    root.add(contact)
    const bounds = new T.Sphere(root.position, 0.54)
    let [x, z] = path[0],
      fromX = x,
      fromZ = z,
      target = 0,
      arc = 0
    let distance = 0,
      progress = 0,
      rest = 0.9 + random() * 3.1,
      time = random() * 6,
      yaw = 1.8 + random() * 2.7
    // At the front of Sample Gates, round the end of the planting bed
    // before crossing the side path. A straight shortcut hits the curb.
    const neighbors = path.map((_, j) =>
      path
        .map((_, k) => k)
        .filter((k) => j !== k && (index !== 0 || (j !== 0 && k !== 0) || j === 1 || k === 1)),
    )
    let fleeing = false,
      sit = 0.78
    root.visible = false
    parent.add(root)
    return (dt: number, camera: T.PerspectiveCamera, frustum: T.Frustum, max: number) => {
      const dx = camera.position.x - x,
        dz = camera.position.z - z,
        d = dx * dx + dz * dz
      if (d > max * max) {
        root.visible = false
        return
      }
      time += dt
      rest -= dt
      if (dt > 0 && !distance && (rest <= 0 || d < 2.05 ** 2)) {
        fleeing = d < 2.05 ** 2
        const choices = neighbors[target]
        let choice = choices[Math.floor(random() * choices.length)]
        if (fleeing) {
          let best = -Infinity
          for (const i of choices) {
            const [u, v] = path[i]
            const score = -((u - x) * dx + (v - z) * dz) / Math.hypot(u - x, v - z)
            if (score > best) {
              choice = i
              best = score
            }
          }
        }
        target = choice
        fromX = x
        fromZ = z
        distance = Math.hypot(path[target][0] - x, path[target][1] - z)
        arc = (random() - 0.5) * 0.79
        progress = 0
      }
      let stride = 0,
        pace = 0
      if (distance) {
        const [u, v] = path[target],
          a = (u - fromX) / distance,
          b = (v - fromZ) / distance
        const aim = Math.atan2(a, b) + Math.atan((arc * pi * Math.cos((pi * progress) / distance)) / distance)
        const delta = turn(yaw, aim)
        yaw += Math.sign(delta) * Math.min(Math.abs(delta), dt * 13)
        if (Math.abs(delta) < 0.68) {
          pace = 0.21 + 0.79 * smooth(Math.min(progress, distance - progress) / 0.64)
          progress = Math.min(distance, progress + dt * (fleeing ? 4.85 : 3.18) * pace)
          const sway = arc * Math.sin((pi * progress) / distance)
          x = fromX + a * progress + b * sway
          z = fromZ + b * progress - a * sway
          stride = (progress * 2 * pi) / 0.67
          if (progress === distance) {
            distance = 0
            rest = 1.8 + random() * 7.44
          }
        }
      }
      const onLawn = x >= -18.7 && x <= 28 && Math.abs(z) > 8.74 && Math.abs(z) < 16
      root.position.set(x, level(x, z) + (onLawn ? 0.05 : walkLift(x, z)) + 0.008, z)
      root.visible = frustum.intersectsSphere(bounds)
      if (!root.visible) return
      root.rotation.y = yaw
      const alert = distance ? 0 : smooth((time + index) % 4) * smooth((4 - ((time + index) % 4)) / 0.6)
      sit += (alert - sit) * (1 - Math.exp(-dt * (distance ? 19 : 8)))
      const leap = pace * Math.max(0, Math.sin(stride))
      const busy = 0.5 + 0.5 * Math.sin(time * 13.7)
      legs.position.set(0, leap * 0.059, Math.cos(stride) * 0.036 * pace)
      body.position.y = 0.083 + leap * 0.05
      body.rotation.x = -sit * 1.07 + Math.cos(stride) * 0.136 * pace
      head.rotation.x = 0.27 + sit * 1.02 + busy * 0.089
      head.rotation.y = distance ? 0 : 0.36 * Math.sin(time * 2) + 0.13 * Math.sin(time * 6)
      tail.position.y = 0.082 + leap * 0.05
      tail.rotation.set(
        0.25 + sit * 0.84 + Math.sin(stride - 0.9) * pace * 0.17,
        0.24 * Math.sin(time * 3.98),
        0.13 * Math.cos(time * 2.24),
      )
    }
  })
  return (dt: number, camera: T.PerspectiveCamera, frustum: T.Frustum, max: number) => {
    for (const update of all) update(dt, camera, frustum, max)
  }
}
