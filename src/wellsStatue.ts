// Herman B Wells on his bench in the Old Crescent, modelled by eye from photos
// of the bronze: open suit jacket, tie caught by the wind, right hand out for
// a shake and left hand resting on his hat. Coordinates are bench-local:
// u along the seat (his left is +u), h up from the ground, v out to the front.
import * as T from 'three/webgpu'
import { add, box, material, m, type Mat, type Point } from './builder'
import { loftGeometry } from './loft'
import { blooms, lamppost } from './flowers'
import { seat } from './crescent'
import { level } from './site'
import { wellsSpot } from './traditionSites'

const paving = 0.06
function world(u: number, h: number, v: number): Point {
  const { x, z, a } = wellsSpot
  return [x + Math.cos(a) * u + Math.sin(a) * v, level(x, z) + paving + h, z + Math.cos(a) * v - Math.sin(a) * u]
}
export const wellsHand = () => world(-0.66, 0.98, 0.45)

function place(g: T.BufferGeometry, mat: Mat, tint = 1) {
  g.rotateY(wellsSpot.a)
  add(g, mat, world(0, 0, 0), tint)
}
const vec = (p: Point) => new T.Vector3(...p)

function loft(mat: Mat, path: Point[], sections: [number, number][], tint = 1) {
  place(loftGeometry(path, sections), mat, tint)
}
function ball(mat: Mat, p: Point, rx: number, ry: number, rz: number, tilt = 0, roll = 0, tint = 1) {
  const g = new T.SphereGeometry(1, 20, 14).scale(rx, ry, rz).rotateX(tilt).rotateZ(roll)
  place(g.translate(...p), mat, tint)
}
function tube(mat: Mat, path: Point[], r: number, tint = 1) {
  const curve = new T.CatmullRomCurve3(path.map(vec))
  place(new T.TubeGeometry(curve, path.length * 6, r, 8, false), mat, tint)
}
// A flat panel of cloth or iron with a little thickness, facing +v.
function panel(mat: Mat, outline: [number, number][], v: number, depth: number, lean = 0, tint = 1) {
  const shape = new T.Shape(outline.map(([u, h]) => new T.Vector2(u, h)))
  const g = new T.ExtrudeGeometry(shape, { depth, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 2 })
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getZ(i) + v + lean * (pos.getY(i) - 0.9))
  g.computeVertexNormals()
  place(g, mat, tint)
}

function bench(iron: Mat) {
  const half = 0.98
  for (let i = 0; i < 6; i++) {
    const g = new T.BoxGeometry(half * 2, 0.022, 0.062).translate(0, 0.44, -0.2 + i * 0.082)
    place(g, iron)
  }
  for (let i = 0; i < 5; i++) {
    const g = new T.BoxGeometry(half * 2, 0.07, 0.022).rotateX(-0.16)
    place(g.translate(0, 0.56 + i * 0.098, -0.25 - i * 0.017), iron)
  }
  for (const u of [-half, half]) {
    // Curved cast end frames with scrolled tops.
    tube(iron, [[u, 0.02, -0.34], [u, 0.24, -0.23], [u, 0.45, -0.25], [u, 0.75, -0.3], [u, 1, -0.35], [u, 1.02, -0.4]], 0.028)
    tube(iron, [[u, 0.02, 0.34], [u, 0.22, 0.25], [u, 0.42, 0.26], [u, 0.45, 0.28]], 0.028)
    tube(iron, [[u, 0.42, -0.25], [u, 0.41, 0], [u, 0.42, 0.27]], 0.025)
    tube(iron, [[u, 0.1, -0.29], [u, 0.21, 0], [u, 0.1, 0.29]], 0.019)
    // The interlocking I and U under each end.
    const side = u < 0 ? -1 : 1
    const bar = (v: number, h: number, w: number, tall: number) =>
      place(new T.BoxGeometry(0.02, tall, w).translate(u + side * 0.012, h, v), iron)
    bar(0, 0.28, 0.028, 0.24)
    bar(0, 0.4, 0.08, 0.026)
    bar(0, 0.16, 0.08, 0.026)
    for (const k of [-1, 1]) {
      bar(k * 0.062, 0.31, 0.024, 0.13)
      bar(k * 0.062, 0.375, 0.05, 0.022)
    }
    bar(0, 0.245, 0.148, 0.026)
  }
}

function legs(bronze: Mat, dark: Mat) {
  for (const side of [-1, 1]) {
    // Knees apart, his right foot planted a little further forward.
    const hip = side * 0.13,
      knee = side * 0.24,
      foot = side * 0.27,
      reach = side < 0 ? 0.62 : 0.53
    loft(bronze, [[hip, 0.57, -0.1], [side * 0.18, 0.585, 0.16], [knee, 0.6, 0.42]], [
      [0.14, 0.13],
      [0.122, 0.108],
      [0.092, 0.092],
    ])
    loft(bronze, [[knee, 0.61, 0.4], [side * 0.255, 0.37, reach - 0.1], [foot, 0.14, reach]], [
      [0.093, 0.092],
      [0.08, 0.07],
      [0.088, 0.082],
    ])
    // Pressed trouser crease.
    tube(bronze, [[hip, 0.7, 0], [knee, 0.7, 0.43], [side * 0.257, 0.4, reach - 0.035], [foot, 0.16, reach + 0.078]], 0.006, 1.2)
    ball(bronze, [foot, 0.07, reach + 0.075], 0.072, 0.056, 0.155)
    ball(bronze, [foot, 0.09, reach - 0.01], 0.064, 0.062, 0.075)
    ball(dark, [foot, 0.022, reach + 0.072], 0.078, 0.022, 0.162)
    for (let i = 0; i < 3; i++)
      tube(dark, [[foot - 0.03, 0.12 - i * 0.007, reach + 0.035 + i * 0.033], [foot + 0.03, 0.12 - i * 0.007, reach + 0.05 + i * 0.033]], 0.006)
  }
}

function torso(bronze: Mat, dark: Mat) {
  // Shirt and waistcoat over a generous middle.
  loft(bronze, [[0, 0.55, -0.08], [0, 0.73, -0.03], [0, 0.92, -0.08], [0, 1.1, -0.13], [0, 1.25, -0.14]], [
    [0.24, 0.17],
    [0.255, 0.235],
    [0.24, 0.175],
    [0.255, 0.14],
    [0.12, 0.09],
  ])
  ball(bronze, [0, 0.745, 0.04], 0.225, 0.17, 0.2)
  // Jacket hanging open: back, then one front half over each side.
  loft(bronze, [[0, 0.54, -0.17], [0, 0.86, -0.18], [0, 1.12, -0.17], [0, 1.23, -0.15]], [
    [0.3, 0.11],
    [0.305, 0.13],
    [0.345, 0.13],
    [0.17, 0.085],
  ])
  for (const s of [-1, 1]) {
    loft(bronze, [[s * 0.25, 0.5, -0.02], [s * 0.25, 0.75, 0.01], [s * 0.21, 1, -0.05], [s * 0.2, 1.16, -0.09]], [
      [0.09, 0.13],
      [0.082, 0.165],
      [0.12, 0.12],
      [0.11, 0.09],
    ])
    loft(bronze, [[s * 0.1, 1.19, -0.14], [s * 0.23, 1.15, -0.14], [s * 0.33, 1.06, -0.13]], [
      [0.075, 0.095],
      [0.085, 0.1],
      [0.07, 0.078],
    ])
    // Lapel, edged so it reads against the chest.
    const lapel: [number, number][] = [[s * 0.075, 1.24], [s * 0.215, 1.15], [s * 0.172, 1.115], [s * 0.2, 1.08], [s * 0.12, 0.86]]
    panel(bronze, lapel, 0.025, 0.016, -0.2, 1.14)
    tube(dark, lapel.map(([u, h]) => [u, h, 0.047 - 0.2 * (h - 0.9)]), 0.0045)
    // Shirt collar points.
    panel(bronze, [[s * 0.004, 1.228], [s * 0.092, 1.248], [s * 0.074, 1.158]], 0.014, 0.014, -0.5, 1.24)
  }
  // Belt, buckle, placket and buttons.
  tube(dark, [[-0.22, 0.86, 0.07], [-0.12, 0.872, 0.165], [0, 0.878, 0.19], [0.12, 0.872, 0.165], [0.22, 0.86, 0.07]], 0.017)
  box(dark, ...world(-0.015, 0.878, 0.21), 0.07, 0.045, 0.012, 0, 1.5, wellsSpot.a)
  tube(dark, [[0, 0.858, 0.194], [0, 0.76, 0.244], [0, 0.64, 0.205]], 0.004)
  for (const h of [0.9, 0.97]) ball(dark, [0, h, 0.105 - 0.55 * (h - 0.9)], 0.012, 0.012, 0.01)
  for (const h of [0.69, 0.79]) ball(dark, [-0.232, h, 0.172], 0.015, 0.015, 0.01)
  // The knot, then the blade blown across toward his left.
  ball(bronze, [0, 1.172, 0.035], 0.024, 0.026, 0.018, 0, 0, 1.05)
  panel(bronze, [[-0.022, 1.15], [0.022, 1.15], [0.055, 1.02], [0.21, 0.915], [0.195, 0.86], [0.125, 0.875], [0.005, 1.005]], 0.085, 0.014, -0.16, 1.2)
  tube(dark, [[0, 1.14, 0.073], [0.035, 1.02, 0.093], [0.17, 0.9, 0.11]], 0.003)
  // Breast pocket and square.
  panel(bronze, [[0.13, 1.035], [0.235, 1.045], [0.232, 1.068], [0.128, 1.058]], 0.035, 0.012, -0.2, 1.2)
  panel(bronze, [[0.15, 1.064], [0.192, 1.11], [0.22, 1.067]], 0.028, 0.01, -0.2, 1.3)
}

function arms(bronze: Mat, polished: Mat) {
  // Right arm: elbow out, forearm raised, hand offered.
  loft(bronze, [[-0.29, 1.12, -0.13], [-0.45, 0.95, -0.08], [-0.48, 0.9, 0.02]], [
    [0.093, 0.093],
    [0.08, 0.08],
    [0.078, 0.078],
  ])
  loft(bronze, [[-0.48, 0.9, 0], [-0.55, 0.94, 0.18], [-0.62, 0.975, 0.33]], [
    [0.082, 0.082],
    [0.066, 0.066],
    [0.052, 0.052],
  ])
  tube(bronze, [[-0.645, 0.99, 0.315], [-0.62, 1.025, 0.33], [-0.585, 0.99, 0.345]], 0.012, 1.2)
  loft(polished, [[-0.62, 0.975, 0.34], [-0.65, 0.98, 0.41], [-0.665, 0.972, 0.45]], [
    [0.038, 0.026],
    [0.048, 0.022],
    [0.046, 0.018],
  ])
  for (let i = 0; i < 4; i++) {
    const u = -0.7 + i * 0.026,
      long = i === 1 || i === 2 ? 0.012 : 0
    tube(polished, [[u, 0.977, 0.445], [u - 0.006, 0.968, 0.492 + long], [u - 0.008, 0.932, 0.512 + long]], 0.0115)
  }
  tube(polished, [[-0.615, 0.965, 0.37], [-0.6, 0.945, 0.43], [-0.617, 0.928, 0.47]], 0.0135)
  // Left arm: down to the hat beside him.
  loft(bronze, [[0.29, 1.12, -0.13], [0.45, 0.9, -0.14], [0.47, 0.82, -0.09]], [
    [0.093, 0.093],
    [0.08, 0.08],
    [0.075, 0.075],
  ])
  loft(bronze, [[0.47, 0.82, -0.11], [0.5, 0.71, 0.05], [0.52, 0.635, 0.17]], [
    [0.078, 0.078],
    [0.064, 0.064],
    [0.047, 0.047],
  ])
  ball(bronze, [0.53, 0.612, 0.215], 0.05, 0.026, 0.058)
  for (let i = 0; i < 4; i++) {
    const u = 0.49 + i * 0.027
    tube(bronze, [[u, 0.615, 0.24], [u + 0.008, 0.6, 0.295], [u + 0.014, 0.562, 0.318]], 0.0115)
  }
  tube(bronze, [[0.49, 0.605, 0.21], [0.462, 0.58, 0.25], [0.46, 0.55, 0.275]], 0.0135)
}

function hat(bronze: Mat, dark: Mat) {
  const at = (g: T.BufferGeometry) => g.translate(0.55, 0, 0.19)
  place(at(new T.CylinderGeometry(0.165, 0.17, 0.016, 36).scale(1, 1, 1.12).translate(0, 0.475, 0)), bronze)
  place(at(new T.CylinderGeometry(0.082, 0.102, 0.095, 32).scale(1, 1, 1.15).translate(0, 0.53, 0)), bronze)
  place(at(new T.CylinderGeometry(0.102, 0.105, 0.026, 32).scale(1, 1, 1.15).translate(0, 0.497, 0)), dark)
  ball(bronze, [0.55, 0.575, 0.19], 0.082, 0.024, 0.094)
}

// The head is one surface: a full, round skull and jaw with the features
// raised and pressed into it, so the light runs across it like cast bronze.
const skull = { wide: 0.143, tall: 0.166, deep: 0.122 }
// A soft bump of `height` centred on (u, h), mirrored when `u` is off the middle.
type Bump = [u: number, h: number, wide: number, tall: number, height: number]
const features: Bump[] = [
  [0.046, 0.046, 0.034, 0.012, 0.012], // brow
  [0.045, 0.022, 0.022, 0.013, -0.014], // eye socket
  [0.045, 0.02, 0.014, 0.007, 0.006], // lid
  [0, 0.008, 0.012, 0.034, 0.017], // bridge of the nose
  [0, -0.02, 0.017, 0.014, 0.027], // tip
  [0.019, -0.027, 0.01, 0.01, 0.013], // nostrils
  [0.066, -0.026, 0.036, 0.032, 0.022], // apple of the cheek
  [0.043, -0.05, 0.007, 0.022, -0.006], // smile line
  [0, -0.043, 0.036, 0.012, 0.006], // upper lip
  [0, -0.066, 0.028, 0.009, -0.015], // open mouth
  [0, -0.082, 0.028, 0.008, 0.008], // lower lip
  [0, -0.096, 0.03, 0.007, -0.006],
  [0, -0.118, 0.036, 0.022, 0.015], // chin
]
function raised(u: number, h: number) {
  let out = 0
  for (const [at, y, wide, tall, height] of features)
    for (const side of at ? [-1, 1] : [1])
      out += height * Math.exp(-(((u - side * at) / wide) ** 2) - ((h - y) / tall) ** 2)
  return out
}
// Fuller through the jowls than at the temples.
const girth = (h: number) => 1 + 0.15 * Math.exp(-(((h + 0.065) / 0.06) ** 2))
// How far forward the face sits at (u, h).
function faceAt(u: number, h: number) {
  const round = 1 - (u / (skull.wide * girth(h))) ** 2 - (h / skull.tall) ** 2
  return skull.deep * Math.sqrt(Math.max(0, round)) + raised(u, h)
}
function shell(shape: (p: T.Vector3) => void) {
  // The seam goes to the back of the head.
  const g = new T.SphereGeometry(1, 144, 108).rotateY(-Math.PI / 2)
  const pos = g.attributes.position,
    p = new T.Vector3()
  for (let i = 0; i < pos.count; i++) {
    shape(p.fromBufferAttribute(pos, i))
    pos.setXYZ(i, p.x, p.y, p.z)
  }
  g.computeVertexNormals()
  return g
}

function head(bronze: Mat, dark: Mat) {
  // Modelled facing +v about the middle of the head, then turned to his right.
  const turn = -0.22,
    middle: Point = [0, 1.405, -0.095]
  const set = (mat: Mat, g: T.BufferGeometry, tint = 1) => place(g.rotateY(turn).translate(...middle), mat, tint)
  const line = (mat: Mat, path: Point[], r: number, tint = 1) => {
    const curve = new T.CatmullRomCurve3(path.map(vec))
    set(mat, new T.TubeGeometry(curve, path.length * 8, r, 8, false), tint)
  }
  const on = (u: number, h: number, lift = 0): Point => [u, h, faceAt(u, h) + lift]
  const blob = (mat: Mat, at: Point, rx: number, ry: number, rz: number, tint = 1) =>
    set(mat, new T.SphereGeometry(1, 20, 14).scale(rx, ry, rz).translate(...at), tint)

  set(bronze, shell((p) => {
    const h = p.y * skull.tall,
      u = p.x * skull.wide * girth(h),
      front = Math.max(0, p.z) ** 0.5
    p.set(u, h, p.z * skull.deep + raised(u, h) * front)
  }))
  // Neck and the soft fold under his chin.
  loft(bronze, [[0, 1.2, -0.11], [0, 1.31, -0.095]], [
    [0.122, 0.098],
    [0.13, 0.105],
  ])
  blob(bronze, [0, -0.122, 0.035], 0.092, 0.045, 0.072)
  // Hair combed back from a high forehead: a second shell that sinks out of
  // sight below the hairline, grooved by the comb.
  set(bronze, shell((p) => {
    const side = T.MathUtils.smoothstep(Math.abs(p.x), 0.62, 0.86)
    const front = T.MathUtils.lerp(0.64 + 0.12 * Math.min(1, Math.abs(p.x) / 0.6), 0.14, side)
    const hairline = T.MathUtils.lerp(-0.34, front, T.MathUtils.smoothstep(p.z, -0.55, 0.3))
    const cover = T.MathUtils.smoothstep(p.y, hairline - 0.05, hairline + 0.05)
    const comb = 0.012 * Math.sin(p.x * 46) + 0.006 * Math.sin(p.x * 113 + p.z * 5)
    const lift = 0.09 * Math.max(0, p.y) ** 2 * (p.z > 0 ? 1 : 0.6) + 0.035 * side
    const grow = T.MathUtils.lerp(0.9, 1.045 + lift + comb, cover)
    p.set(p.x * skull.wide * girth(p.y * skull.tall) * grow, p.y * skull.tall * grow, p.z * skull.deep * grow)
  }), 0.74)

  for (const s of [-1, 1]) {
    // Narrow, smiling eyes.
    line(dark, [on(s * 0.026, 0.019), on(s * 0.045, 0.022, 0.001), on(s * 0.064, 0.02)], 0.0034)
    line(bronze, [on(s * 0.022, 0.026), on(s * 0.045, 0.032, 0.001), on(s * 0.069, 0.025)], 0.0036, 1.05)
    // Heavy brows.
    line(bronze, [on(s * 0.014, 0.043), on(s * 0.044, 0.056, 0.001), on(s * 0.08, 0.044)], 0.0054, 0.72)
    // Nostrils.
    blob(dark, on(s * 0.012, -0.033, -0.003), 0.0052, 0.003, 0.004)
    // Brush moustache.
    line(bronze, [on(s * 0.002, -0.044, 0.003), on(s * 0.022, -0.046, 0.004), on(s * 0.045, -0.058, 0.001)], 0.0098, 0.62)
    // Ears.
    const u = s * skull.wide * 0.995
    set(bronze, new T.TorusGeometry(0.022, 0.008, 10, 24).scale(1, 1.45, 1).rotateY(s * 1.2).translate(u, 0.002, -0.012))
    blob(bronze, [u - s * 0.003, -0.002, -0.014], 0.007, 0.026, 0.017, 0.8)
  }
  // A wide grin with the upper teeth showing.
  const grin = (h: number, sag: number, lift: number, reach: number) =>
    [-1, -0.6, 0, 0.6, 1].map((k) => on(k * reach, h - sag * (1 - k * k), lift))
  line(dark, grin(-0.058, 0.01, 0, 0.041), 0.0072)
  line(bronze, grin(-0.059, 0.006, 0.006, 0.027), 0.0033, 1.55)
  line(bronze, grin(-0.064, 0.018, 0.001, 0.039), 0.0052)
}

// Brick underfoot and the low dry-stacked limestone wall behind the bench.
function setting() {
  for (let i = -5; i <= 5; i++) {
    const [x, y, z] = world(i * 0.29, 0, 0.12)
    box(m.brick, x, y + level(x, z) - level(wellsSpot.x, wellsSpot.z) - 0.04, z, 0.29, 0.08, 2, 0, 1, wellsSpot.a)
  }
  for (let row = 0; row < 5; row++) {
    for (let i = 0; i < 9; i++) {
      const u = -1.6 + i * 0.4 + (row % 2) * 0.14
      const wide = 0.36 + 0.03 * ((i + row) % 2)
      box(m.stone, ...world(u, 0.045 + row * 0.092, -0.72), wide, 0.082, 0.26, 0, 0.86 + 0.07 * ((i * 3 + row) % 4), wellsSpot.a)
    }
  }
}

// Roses behind the wall, red flowers at the ends, a lamp with a basket and
// benches for whoever else wants to stay a while.
function garden() {
  for (let i = -6; i <= 6; i++) {
    const u = i * 0.27
    blooms(world(u, 0.55 + 0.09 * (i % 3), -1.08 - 0.08 * (i % 2)), 0.3, 12, [0xd9457a, 0xee7aa4])
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++) blooms(world(s * (1.75 + 0.1 * (j % 2)), 0.02, -0.4 + j * 0.32), 0.22, 14, [0xbb1a3a, 0xe5455d])
    const [x, , z] = world(s * 2.9, 0, 0.9)
    seat(x, z, wellsSpot.a - s * 0.9)
  }
  const [x, , z] = world(-2.25, 0, -0.75)
  lamppost(x, z)
}

export function wellsStatue() {
  const bronze = material(0x66503a, '', 0.34, 0.55),
    polished = material(0xa27c4a, '', 0.24, 0.7),
    dark = material(0x33261a, '', 0.44, 0.55),
    iron = material(0x1d1c1b, '', 0.5, 0.6)
  setting()
  garden()
  bench(iron)
  legs(bronze, dark)
  torso(bronze, dark)
  arms(bronze, polished)
  hat(bronze, dark)
  head(bronze, dark)
}
