// North entrance to the Jesse H. and Beulah Chanley Cox Arboretum.
// The two openings are reconstructed from the south-facing street photo.
// The roof outline, brick apron and wall turns follow the county orthophoto.
import * as T from 'three/webgpu'
import { add, box, material, m, rail, type Point } from './builder'
import {
  gateX as X,
  gateZ as Z,
  gatePiers,
  wallRuns,
  wallSeats,
  parkLamps,
  gardenTrees,
  towerPiers,
  towerX,
  towerZ,
} from './arboretumSite'
import { level, randomSource } from './site'
import { woodline } from './woodline'
import { lettering } from './lettering'
import { spray, vegetation } from './canopy'

const pi = Math.PI
const bronze = material(0x4d4232, '', 0.6, 0.42)
const green = material(0x204438, '', 0.54, 0.38)
const limestone = material(0xf7f1e6, 'limestone', 0.98, 0, 0.53)
const fieldstone = material(0xbab3a7, 'wall', 1, 0, 1.1)
const tile = material(0xb46241, 'concrete', 0.92, 0, 0.24)
const base = 12.12
const course = 2.39 / 7

function roof() {
  const rand = randomSource(7481)
  const half = 4.03,
    run = 2.33,
    eave = 2.985,
    rise = 0.69
  const at = (x: number, h: number, z: number): Point => [X + x, base + h, Z + z]
  box(bronze, X, base + 2.945, Z, half * 2, 0.1, run * 2)
  box(m.stone, X, base + 2.885, Z, 7.69, 0.099, 4.34)
  // A hipped roof with separate hip caps, half-round rolls and tile laps.
  // Lay the same slope on all faces so each cut tile meets its hip.
  for (const side of [-1, 1])
    for (const end of [false, true]) {
      const w = end ? run : half
      function p(across: number, up: number, lift = 0): Point {
        const h = eave + (rise * up) / run + lift
        return end ? at(side * (half - up), h, across) : at(across, h, side * (run - up))
      }
      const points = [p(-w, 0), p(w, 0), p(w - run, run), p(-w + run, run)]
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(points.flat(), 3))
      g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(8), 2))
      g.setIndex((end ? side < 0 : side > 0) ? [0, 1, 2, 2, 3, 0] : [0, 2, 1, 0, 3, 2])
      g.computeVertexNormals()
      add(g, tile, [0, 0, 0], 0.65)
      for (let j = 0; j < 7; j++) {
        const h = (run * j) / 7
        rail(tile, p(-w + h, h), p(w - h, h), 0.022, 0.022, 6, 0.72)
      }
      for (let i = -Math.floor(w / 0.17); i <= w / 0.17; i++) {
        const u = i * 0.17,
          length = Math.min(w - Math.abs(u), run)
        for (let j = 0; j < 7; j++) {
          const start = (j * run) / 7
          if (start >= length - 0.014) break
          rail(
            tile,
            p(u, start - 0.026, 0.008),
            p(u, Math.min(length, start + run / 7), 0.008),
            0.064,
            0.052,
            8,
            0.74 + rand() * 0.43,
          )
        }
      }
      if (end) continue
      rail(tile, p(-w, 0, 0.052), p(-w + run, run, 0.052), 0.106, 0.093, 12)
      rail(tile, p(w, 0, 0.052), p(w - run, run, 0.052), 0.106, 0.093, 12)
    }
  for (let i = -5; i < 5; i++)
    rail(
      tile,
      at(i * 0.34, eave + rise + 0.044, 0),
      at(i * 0.34 + 0.354, eave + rise + 0.044, 0),
      0.104,
      0.089,
      12,
      0.88 + rand() * 0.23,
    )
}

function gateway() {
  const rand = randomSource(161)
  const print = lettering()
  for (const [u, v] of gatePiers) {
    const x = X + u,
      z = Z + v
    // A recessed mortar core behind quarried blocks and projecting caps.
    box(m.cast, x, base + 1.2, z, 0.815, 2.54, 0.815, 0, 0.49)
    for (let j = 0; j < 7; j++) {
      const w = 0.86 + rand() * 0.007
      box(
        limestone,
        x,
        base + course * (j + 0.5),
        z,
        w,
        course - 0.006,
        w,
        0.008,
        0.82 + rand() * 0.16,
        0,
        1.34,
      )
    }
    for (const [h, w, d] of [
      [0.09, 1.025, 0.258],
      [0.287, 0.947, 0.136],
      [0.374, 0.898, 0.044],
      [2.275, 0.903, 0.061],
      [2.365, 1, 0.124],
    ]) {
      box(limestone, x, base + h, z, w, d, w, 0.011, 0.95)
    }
  }
  for (const side of [-1, 1]) {
    const z = Z + side * 1.39
    box(m.cast, X, base + 2.583, z, 7.18, 0.354, 0.878, 0, 0.59)
    for (let j = -3; j <= 3; j++)
      box(limestone, X + j * 1.026, base + 2.582, z, 1.019, 0.338, 0.918, 0.008, 0.87 + rand() * 0.11)
    box(limestone, X, base + 2.79, z, 7.49, 0.112, 1.125, 0.013)
    box(limestone, X + 3.1 * side, base + 2.583, Z, 0.918, 0.34, 1.861, 0.012)
    box(limestone, X + 3.1 * side, base + 2.79, Z, 1.125, 0.112, 1.68, 0.01)
    box(limestone, X, base + 2.587, Z + side * 0.913, 0.88, 0.36, 0.97)
    // Bronze inset on the central pier, deliberately simple at close range.
    box(bronze, X, base + 1.435, Z + side * 0.445, 0.517, 0.682, 0.055, 0.016)
    box(m.brass, X, base + 1.435, Z + side * 0.474, 0.473, 0.642, 0.012)
    box(bronze, X, base + 1.435, Z + side * 0.483, 0.456, 0.619, 0.011)
    const face = side > 0 ? 0 : pi
    print(
      'IU',
      X,
      base + 1.545,
      Z + side * 0.492,
      0.187,
      0.184,
      face,
      '#352e25',
      '#d3b880',
      'bold 94px Georgia',
    )
    print(
      'COX ARBORETUM',
      X,
      base + 1.374,
      Z + side * 0.492,
      0.379,
      0.058,
      face,
      '#352e25',
      '#dfc690',
      'bold 80px Georgia',
    )
    for (const d of [-1, 1])
      for (const h of [1.17, 1.7])
        add(new T.SphereGeometry(0.014, 7, 5), m.brass, [X + 0.182 * d, base + h, Z + side * 0.494])
    for (let i = -2; i <= 2; i++)
      box(bronze, X + 1.578 * side, base + 2.797, Z + i * 0.359, 2.03, 0.142, 0.105, 0.008, 0.72)
    rail(bronze, [X + 1.56 * side, base + 2.827, Z], [X + 1.56 * side, base + 2.645, Z], 0.032)
    rail(bronze, [X + 1.56 * side, base + 2.65, Z], [X + 1.56 * side, base + 2.596, Z], 0.13, 0.207, 18)
  }
  roof()
}

function landscape(root: T.Group) {
  const rand = randomSource(1991)
  // Side walls follow the ramp down into the park, including the two
  // short, splayed ends where the sidewalks join the plaza.
  for (const [x, z, u, v] of wallRuns) {
    const length = Math.hypot(u - x, v - z),
      yaw = Math.atan2(u - x, v - z)
    for (let row = 0; row < 5; row++) {
      let start = 0
      while (start < length - 0.01) {
        let width = Math.min(length - start, 0.32 + rand() * 0.47)
        if (length - start - width < 0.17) width = length - start
        const t = (start + width * 0.5) / length,
          a = x + (u - x) * t,
          b = z + (v - z) * t
        const cap = row === 4
        box(
          cap ? m.white : fieldstone,
          a,
          level(a, b) + row * 0.111 + 0.009,
          b,
          cap ? 0.506 : 0.43 + rand() * 0.035,
          cap ? 0.083 : 0.109,
          width - 0.007,
          0.012,
          cap ? 0.63 + rand() * 0.14 : 0.54 + rand() * 0.44,
          yaw,
          0.86,
        )
        start += width
      }
    }
  }
  // Fixed at the centre in front of the two passages.
  const z = -545.18,
    h = level(X, z) + 0.023
  const profile = [
    [0.388, 0],
    [0.424, 0.032],
    [0.429, 0.091],
    [0.568, 0.75],
    [0.608, 0.782],
    [0.608, 0.863],
    [0.542, 0.863],
    [0.527, 0.752],
  ]
  add(
    new T.LatheGeometry(
      profile.map(([a, b]) => new T.Vector2(a, b)),
      32,
    ),
    m.cast,
    [X, h, z],
    0.76,
  )
  rail(m.earth, [X, h + 0.71, z], [X, h + 0.81, z], 0.542, 0.531, 32)
  const foliage = new T.InstancedMesh(spray(true), vegetation(true), 92)
  const obj = new T.Object3D()
  for (let i = 0; i < 92; i++) {
    const a = i * 2.4,
      r = Math.sqrt(rand()) * 0.464
    const u = X + Math.cos(a) * r,
      v = z + Math.sin(a) * r
    obj.position.set(u, h + 0.798, v)
    obj.rotation.set(rand() * 0.6, a, rand() * 0.55)
    obj.scale.setScalar(0.09 + 0.113 * rand())
    obj.updateMatrix()
    foliage.setMatrixAt(i, obj.matrix)
    foliage.setColorAt(i, new T.Color(i % 2 ? 0x7d9e38 : 0x587d28))
    if (i % 2 === 0)
      add(new T.SphereGeometry(0.038, 7, 5), i % 6 ? m.brass : m.white, [u, h + 0.973 + rand() * 0.079, v])
  }
  foliage.receiveShadow = foliage.castShadow = true
  root.add(foliage)
  for (const side of [-1, 1]) {
    const x = X + side * 2.77,
      z = -533.98,
      y = level(x, z)
    for (const k of [-1, 1]) box(limestone, x, y + 0.188, z + k * 0.87, 0.69, 0.5, 0.37, 0.03)
    box(limestone, x, y + 0.457, z, 0.97, 0.151, 2.5, 0.033)
  }
  for (const [k, [x, z]] of wallSeats.entries()) {
    const i = k - 4
    box(limestone, x, level(x, z) + 0.328, z, 0.756, 0.81, 0.423, 0.017, 0.95, Math.atan(i * 0.138))
    box(m.white, x, level(x, z) + 0.77, z, 0.789, 0.104, 0.515, 0.015, 0.91, Math.atan(i * 0.138))
  }
  for (const [x, z] of parkLamps) {
    const y = level(x, z)
    rail(green, [x, y - 0.1, z], [x, y + 4.32, z], 0.093, 0.051, 16)
    for (const [low, high, r, t] of [
      [0, 0.21, 0.23, 0.2],
      [0.14, 0.877, 0.18, 0.106],
      [0.88, 0.94, 0.144, 0.144],
      [4.22, 4.42, 0.129, 0.205],
      [4.98, 5.14, 0.241, 0.052],
    ]) {
      rail(green, [x, y + low, z], [x, y + high, z], r, t, 16)
    }
    rail(m.lamp, [x, y + 4.415, z], [x, y + 4.98, z], 0.148, 0.215, 8)
    for (let i = 0; i < 4; i++) {
      const a = (i * pi) / 2 + 0.42
      rail(
        green,
        [x + 0.15 * Math.cos(a), y + 4.4, z + 0.15 * Math.sin(a)],
        [x + 0.22 * Math.cos(a), y + 5, z + 0.22 * Math.sin(a)],
        0.016,
      )
    }
  }
  woodline(root, gardenTrees)
}

function paving() {
  const clay = material(0xfbc7bd, 'apron', 0.92, 0, 0.5)

  function surface(z: number, end: number, from: number, to: number, brick: boolean) {
    const g = new T.PlaneGeometry(1, 1, 34, Math.ceil((end - z) * 3)).toNonIndexed().rotateX(-pi / 2)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const t = p.getZ(i) + 0.5
      const a = X + p.getX(i) * (from + t * (to - from)),
        b = z + t * (end - z)
      p.setXYZ(i, a, level(a, b) + 0.038, b)
      g.attributes.uv.setXY(i, a / 1.81, -b / 1.81)
    }
    g.computeVertexNormals()
    add(g, brick ? clay : limestone, [0, 0, 0], brick ? 1.67 : 0.88, 1, false)
    if (brick) {
      const color = g.getAttribute('color')
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i) - X,
          z = p.getZ(i)
        const variation = 0.95 + 0.053 * Math.sin(x * 1.53 + z * 0.51) + 0.054 * Math.cos(z * 1.52 - x * 0.44)
        const rim = Math.min(1, Math.abs(Math.abs(x) - 5.93) * 1.4)
        const occ = z > -554 && z < -537 ? 0.61 + 0.39 * rim : 1
        const wear = z < -560.58 ? 1.15 + 0.061 * Math.sin(z * 2.3) : 1
        const planter = 0.61 + 0.39 * Math.min(1, Math.hypot(x, z + 545.18))
        const v = 1.65 * variation * occ * wear * planter
        color.setXYZ(i, v, v * wear, v * wear)
      }
    }
  }
  // Running-bond intersection between the zebra crossings on 10th.
  surface(-574.63, -560.57, 13.23, 13.23, true)
  surface(-560.57, -554.42, 17.99, 11.966, true)
  surface(-554.42, -543.87, 11.966, 11.966, true)
  surface(-543.87, -538.84, 11.966, 11.966, false)
  surface(-538.84, -537, 11.966, 11.966, true)
  surface(-537, -530.47, 4.4, 4.4, true)
  for (const s of [-1, 1]) {
    const x = X + 3.69 * s,
      z = -541.36
    for (let i = 0; i < 6; i++) {
      const u = x + s * (i + 0.5) * 0.371
      box(m.white, u, level(u, z) + 0.005, z, 0.364, 0.09, 4.96, 0.008)
    }
  }
}

export function arboretum(root: T.Group) {
  root.name = 'Cox Arboretum • north gate'
  paving()
  gateway()
  landscape(root)
}

// The architect's elevation locates the three screened tiers above the
// open stair and the six main piers alternating with the narrower fins.
export function carillon(root: T.Group) {
  root.name = 'Metz Bicentennial Carillon'
  const X = towerX,
    Z = towerZ,
    h = level(X, Z)
  const steel = material(0x9c9c91, 'concrete', 0.54, 0.29, 0.12)
  const screen = material(0x515049, 'concrete', 0.79, 0.26, 0.14)
  const point = (r: number, y: number, a: number): Point => [X + r * Math.cos(a), h + y, Z + r * Math.sin(a)]
  function drum(y: number, t: number, r: number, mat = steel, n = 12) {
    rail(mat, [X, h + y, Z], [X, h + y + t, Z], r, r, n)
  }
  function ring(y: number, r: number, d: number, t: number, mat = steel) {
    const w = 2 * r * Math.tan(pi / 12)
    for (let j = 0; j < 12; j++) {
      const a = ((j + 0.5) * pi) / 6
      box(mat, ...point(r, y, a), d, t, w + 0.004, 0, 1, -a)
    }
  }
  // A circular stone plinth slopes gently to meet the three paths.
  const apron = new T.RingGeometry(0.018, 4.6, 60, 8).rotateX(-pi / 2)
  const positions = apron.attributes.position
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i),
      z = positions.getZ(i)
    positions.setY(i, level(X + x, Z + z) - h + 0.047)
  }
  apron.computeVertexNormals()
  add(apron, limestone, [X, h, Z])
  drum(-0.32, 8.31, 1.54, m.cast, 6)
  drum(7.85, 0.28, 3.17)
  drum(8.12, 5.85, 0.8, m.pane)
  drum(13.97, 0.49, 3.11)
  drum(14.4, 18.14, 2.764, screen)
  for (let i = 0; i < 6; i++) {
    const a = ((i + 0.5) * pi) / 3
    box(m.iron, ...point(1.347, 1.23, a), 0.08, 2.5, 1.09, 0, 1, -a)
    box(screen, ...point(1.395, 1.21, a), 0.045, 2.36, 0.984, 0, 1, -a)
    for (const y of [2.92, 4.28, 5.64, 7]) box(bronze, ...point(1.342, y, a), 0.025, 0.027, 1.51, 0, 1, -a)
  }
  // The visible spiral staircase wraps the glass shaft above the entry.
  for (let i = 0; i < 36; i++) {
    const a = (i * pi) / 18,
      y = 8.12 + i * 0.164
    box(steel, ...point(1.79, y, a), 1.83, 0.084, 0.444, 0, 0.75, -a)
    rail(bronze, point(2.61, y, a), point(2.61, y + 1.06, a), 0.022)
    rail(steel, point(2.61, y + 1.06, a), point(2.61, y + 1.224, a + pi / 18), 0.034)
  }
  for (const [x, z, a] of towerPiers) {
    const shaft = new T.BoxGeometry(1.28, 39.26, 0.69, 1, 1, 1)
    const p = shaft.attributes.position
    for (let i = 0; i < p.count; i++) {
      if (p.getY(i) > 0) p.setX(i, p.getX(i) * 0.38 - 0.39)
      else p.setX(i, p.getX(i) * 1.18 + 0.088)
    }
    shaft.computeVertexNormals()
    add(shaft.rotateY(-a), limestone, [x, h + 19.38, z], 0.97, 2.61)
    const b = a + pi / 6
    box(limestone, ...point(3.13, 23.1, b), 0.693, 30.39, 0.263, 0, 0.94, -b)
    for (let k = 1; k < 23; k++) {
      box(m.cast, ...point(4.565 - k * 0.061, 1.66 * k, a), 0.021, 0.018, 0.688, 0, 0.6, -a)
    }
    const p1 = point(3.16, 37.42, a),
      p2 = point(3.16, 37.42, a + pi)
    if (a < pi) rail(steel, p1, p2, 0.151, 0.151, 6)
  }
  for (const y of [8, 14.24, 20.36, 26.51, 32.65, 37.43]) ring(y, 2.98, 0.265, 0.388)
  for (let k = 0; k < 3; k++)
    for (let j = 0; j < 32; j++) ring(14.57 + k * 6.12 + j * 0.181, 2.815, 0.149, 0.069)
  ring(33.72, 2.83, 0.068, 0.094)
  for (let i = 0; i < 36; i++)
    rail(steel, point(2.83, 32.64, (i * pi) / 18), point(2.83, 33.72, (i * pi) / 18), 0.022)
}
