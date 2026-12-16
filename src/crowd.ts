import * as T from 'three/webgpu'
import {
  attribute,
  normalGeometry,
  modelWorldMatrix,
  vec4,
  positionGeometry,
  uniform,
  varying,
  vec3,
  mix,
  sin,
  cos,
  float,
} from 'three/tsl'

type Pair = [number, number]
type Rand = () => number
type Row = { a: Pair; b: Pair; y: number; section: number; row: number; north: boolean }
const pi = Math.PI
const lerp = (a: Pair, b: Pair, t: number): Pair => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

// Match the plank centres of stadium.ts sector(). Do not fill the expansion
// strips at the ends of the rows, the tunnel mouths or the west press box.
export function benchRows() {
  const rows: Row[] = []
  let section = 0
  const sector = (
    a: Pair,
    b: Pair,
    c: Pair,
    d: Pair,
    count: number,
    height: number,
    rise: number,
    north = false,
  ) => {
    for (let row = 0; row < count; row++) {
      const v = (row + 0.5) / count,
        A = lerp(a, c, v),
        B = lerp(b, d, v)
      const length = Math.hypot(B[0] - A[0], B[1] - A[1])
      const portal = north ? row >= 12 && row < 17 : (row >= 24 && row < 29) || (row >= 61 && row < 66)
      const clearance = portal ? 2.05 : 0.72
      if (length < 2 * clearance + 0.48) continue
      rows.push({
        a: lerp(A, B, clearance / length),
        b: lerp(B, A, clearance / length),
        y: height + row * rise + 0.307,
        section,
        row,
        north,
      })
    }
    section++
  }
  for (const side of [-1, 1]) {
    const west = side < 0
    const inner = (z: number): Pair => [side * (35.6 - 0.00139 * z * z), z]
    const outer = (z: number): Pair => [
      side * ((west ? 108.7 : 83.45) - (west ? 0.0039 : 0.0033) * z * z),
      z * (west ? 1.348 : 1.258),
    ]
    for (let k = 0; k < 12; k++) {
      const a = -68 + (k * 136) / 12,
        b = a + 136 / 12
      sector(inner(a), inner(b), outer(a), outer(b), west ? 82 : 60, 2.4, 0.387)
    }
  }
  const polar = (t: number, r: number): Pair => [Math.sin(t) * r, -Math.cos(t) * r]
  for (let i = -5; i < 5; i++) {
    const a = i * 0.082,
      b = a + 0.082
    sector(polar(a, 74), polar(b, 74), polar(a, 97), polar(b, 97), 28, 4, 0.391, true)
    if (i >= 1 || i < -1) {
      const s = i < 0 ? a : Math.max(a, 0.127),
        e = i < 0 ? Math.min(b, -0.127) : b
      sector(polar(s, 101), polar(e, 101), polar(s, 117), polar(e, 117), 19, 17.3, 0.403, true)
    }
  }
  for (const s of [-1, 1])
    sector(
      [s * 29.5, -68],
      [s * 30, -68],
      [s * 46.6, -107.3],
      [s * (s < 0 ? 90.6 : 68.18), -68 * (s < 0 ? 1.348 : 1.258)],
      48,
      3.8,
      0.43,
    )
  return rows
}

type Colour = [number, number, number, number]
const cloth: Colour = [1, 0, 0, 0],
  skin: Colour = [0, 1, 0, 0],
  trim: Colour = [0, 0, 1, 0],
  hair: Colour = [0, 0, 0, 1],
  jeans: Colour = [0, 0, 0, 0],
  ink: Colour = [0, 0, 0, 0]
// A profile is height, half breadth, half depth, forward offset, fabric, occlusion.
type Ring = [number, number, number, number, Colour, number]
function spectator(lod: number) {
  const close = lod === 0,
    far = lod === 2
  const vertices: number[] = [],
    index: number[] = [],
    fabric: number[] = [],
    parts: number[] = []
  // Joining successive cross-sections keeps the head, shirt, limbs and raised
  // hands volumetric even for the distant version. All sizes are in metres.
  function loft(
    x: number,
    steps: number,
    profile: Ring[],
    arm = 0,
    visor = false,
    skull = false,
    detail = 0,
  ) {
    const start = vertices.length / 3
    for (let j = 0; j < profile.length; j++) {
      const [h, rx, rz, z, material, ao] = profile[j]
      for (let i = 0; i < steps; i++) {
        const a = i * ((2 * pi) / steps),
          front = Math.cos(a)
        const region = skull && h > 0.675 && front < -0.07 ? hair : material
        vertices.push(x + Math.sin(a) * rx, h, z + front * rz)
        for (const coefficient of region) fabric.push(coefficient * ao)
        parts.push(arm, region === jeans ? ao : 0, visor ? 1 : 0, detail)
        if (!j) continue
        const k = start + (j - 1) * steps + i,
          l = k + 1 - (i === steps - 1 ? steps : 0)
        index.push(k, l, k + steps, l, l + steps, k + steps)
      }
    }
  }
  const tube = close ? 12 : far ? 5 : 7
  if (far) {
    loft(0, 4, [
      [-0.237, 0.155, 0.057, 0.316, jeans, 0.29],
      [0.021, 0.192, 0.269, 0.203, jeans, 0.55],
      [0.127, 0.185, 0.197, 0.151, jeans, 0.84],
    ])
  } else {
    for (const s of [-1, 1]) {
      const x = 0.104 * s,
        n = close ? 9 : 5
      loft(x, n, [
        [-0.341, 0.044, 0.046, 0.326, jeans, 0.31],
        [-0.154, 0.068, 0.072, 0.341, jeans, 0.51],
        [0.043, 0.087, 0.099, 0.372, jeans, 0.68],
        [0.112, 0.082, 0.079, 0.366, jeans, 0.96],
      ])
      loft(x, n, [
        [-0.009, 0.091, 0.212, 0.183, jeans, 0.39],
        [0.066, 0.099, 0.235, 0.183, jeans, 0.59],
        [0.141, 0.071, 0.18, 0.175, jeans, 0.85],
      ])
      loft(x, n, [
        [-0.389, 0.056, 0.111, 0.39, hair, 0.48],
        [-0.365, 0.061, 0.121, 0.391, trim, 0.63],
        [-0.307, 0.05, 0.082, 0.368, hair, 0.88],
      ])
    }
  }
  const chest: Ring[] = [
    [0.035, 0.174, 0.116, 0, cloth, 0.44],
    [0.451, 0.205, 0.126, 0.054, cloth, 1],
    [0.583, 0.086, 0.085, 0.05, cloth, 0.72],
  ]
  if (!far)
    chest.splice(1, 0, [0.157, 0.18, 0.129, 0.011, cloth, 0.71], [0.284, 0.166, 0.116, 0.036, cloth, 0.86])
  if (close)
    chest.splice(
      -1,
      0,
      [0.513, 0.196, 0.105, 0.051, cloth, 0.99],
      [0.554, 0.136, 0.086, 0.051, cloth, 0.8],
      [0.561, 0.127, 0.084, 0.051, trim, 0.87],
    )
  loft(0, tube, chest)
  if (!far)
    loft(0, close ? 10 : 5, [
      [0.545, 0.072, 0.069, 0.047, skin, 0.53],
      [0.672, 0.063, 0.067, 0.059, skin, 0.76],
    ])
  const head: Ring[] = [
    [0.58, 0.064, 0.069, 0.076, skin, 0.51],
    [0.745, 0.102, 0.112, 0.069, skin, 0.85],
    [0.902, 0.048, 0.051, 0.062, hair, 0.97],
  ]
  if (!far)
    head.splice(
      2,
      0,
      [0.794, 0.103, 0.117, 0.063, skin, 0.7],
      [0.81, 0.111, 0.12, 0.06, hair, 0.88],
      [0.86, 0.101, 0.102, 0.06, hair, 0.9],
    )
  if (close) {
    head.splice(1, 0, [0.622, 0.077, 0.097, 0.081, skin, 0.76], [0.687, 0.1, 0.109, 0.076, skin, 0.93])
    head.push([0.912, 0.004, 0.004, 0.06, hair, 1])
  }
  loft(0, close ? 16 : tube, head, 0, false, true)
  if (!far) {
    loft(
      0,
      close ? 12 : 6,
      [
        [0.781, 0.112, 0.073, 0.199, hair, 0.62],
        [0.797, 0.112, 0.073, 0.199, hair, 1],
      ],
      0,
      true,
    )
  }
  if (close) {
    for (const s of [-1, 1]) {
      loft(0.099 * s, 6, [
        [0.667, 0.004, 0.007, 0.049, skin, 0.56],
        [0.706, 0.017, 0.021, 0.049, skin, 0.81],
        [0.75, 0.003, 0.009, 0.05, skin, 0.88],
      ])
      loft(0.038 * s, 7, [
        [0.717, 0.015, 0.005, 0.177, ink, 0.31],
        [0.725, 0.019, 0.006, 0.177, ink, 0.39],
        [0.729, 0.013, 0.004, 0.177, ink, 0.28],
      ])
      loft(0.038 * s, 7, [
        [0.747, 0.019, 0.005, 0.174, ink, 0.29],
        [0.754, 0.025, 0.006, 0.174, ink, 0.33],
      ])
      loft(
        0.092 * s,
        6,
        [
          [0.534, 0.025, 0.042, 0.06, hair, 0.49],
          [0.647, 0.028, 0.064, 0.061, hair, 0.65],
          [0.779, 0.023, 0.065, 0.06, hair, 0.79],
          [0.849, 0.007, 0.029, 0.051, hair, 0.91],
        ],
        0,
        false,
        false,
        -1,
      )
    }
    // Sewn chest marks, fitted to the slope of the shirt. Numbered, striped
    // and unmarked shirts share one mesh without any character textures.
    function stitch(style: number, x: number, y: number, w: number, h: number) {
      const first = vertices.length / 3
      for (const [dx, dy] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        const a = x + dx * w * 0.5,
          b = y + dy * h * 0.5
        vertices.push(a, b, 0.157 + (b - 0.284) * 0.17 - Math.abs(a) * 0.16)
        fabric.push(0, 0, 0.92, 0)
        parts.push(0, 0, 0, style)
      }
      index.push(first, first + 1, first + 2, first + 2, first + 3, first)
    }
    for (const side of [-1, 1]) {
      stitch(1, 0.036 * side, 0.39, 0.016, 0.108)
      stitch(2, 0, 0.393 + side * 0.018, 0.233, 0.013)
      stitch(3, 0.037 * side, 0.401, 0.015, 0.063)
    }
    stitch(3, 0, 0.397, 0.018, 0.112)
    stitch(3, 0, 0.361, 0.087, 0.016)
    stitch(3, 0, 0.345, 0.043, 0.012)
    stitch(3, 0, 0.456, 0.043, 0.01)
    loft(0, 7, [
      [0.672, 0.015, 0.011, 0.178, skin, 0.63],
      [0.683, 0.018, 0.017, 0.187, skin, 0.97],
      [0.731, 0.009, 0.009, 0.176, skin, 0.84],
    ])
    loft(0, 6, [
      [0.641, 0.014, 0.007, 0.181, ink, 0.43],
      [0.652, 0.022, 0.007, 0.181, ink, 0.51],
    ])
  }
  for (const s of [-1, 1]) {
    // Arms start straight and are bent at both shoulder and elbow by the vertex shader.
    const arm: Ring[] = [
      [-0.135, 0.034, 0.042, 0.052, skin, 0.9],
      [0.221, 0.047, 0.05, 0.052, skin, 0.83],
      [0.527, 0.064, 0.074, 0.052, cloth, 0.96],
    ]
    if (!far) {
      arm.splice(1, 0, [-0.091, 0.045, 0.048, 0.052, skin, 0.99], [-0.045, 0.034, 0.032, 0.052, skin, 0.83])
      arm.splice(
        -1,
        0,
        [0.342, 0.056, 0.058, 0.052, skin, 0.74],
        [0.349, 0.065, 0.067, 0.052, trim, 0.9],
        [0.381, 0.068, 0.068, 0.052, cloth, 0.93],
      )
      arm.push([0.553, 0.039, 0.047, 0.052, cloth, 0.96])
    }
    if (close) {
      arm.splice(3, 0, [0.148, 0.053, 0.051, 0.052, skin, 0.91])
      arm.unshift([-0.149, 0.006, 0.009, 0.052, skin, 0.84])
      arm.push([0.569, 0.006, 0.011, 0.052, cloth, 0.95])
    }
    loft(0.186 * s, close ? 9 : far ? 3 : 5, arm, s)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setAttribute('fabric', new T.Float32BufferAttribute(fabric, 4))
  g.setAttribute('limb', new T.Float32BufferAttribute(parts, 4))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

export const crowdSun = uniform(new T.Vector3(-0.532,0.798,0.282))
function crowdMaterial(indoor: boolean) {
  const time = uniform(0)
  const seat = attribute('seat', 'vec4'),
    body = attribute('body', 'vec4')
  const clothing = attribute('jersey', 'vec4'),
    face = attribute('complexion', 'vec4'),
    top = attribute('headColor', 'vec4')
  const limb = attribute('limb', 'vec4'),
    dye = attribute('fabric', 'vec4')
  const pos = positionGeometry
  // Spectators react in patches as a cheer moves around the bowl. The small
  // independent phase controls breathing, not the timing of adjacent sections.
  const cycle = time.mul(0.72).sub(seat.w).sin().mul(0.5).add(0.5)
  const wave = cycle.mul(cycle).mul(cycle).mul(cycle)
  const phase = time.mul(face.w.mul(0.61).add(1.67)).add(top.w)
  const idle = sin(phase)
  const arm = limb.x,
    weight = arm.abs()
  const applause = sin(phase.mul(2.77).add(arm.mul(0.46)))
  const excitement = clothing.w.mul(wave.mul(0.48).add(0.54)).add(applause.mul(0.038)).clamp(0, 1)
  const lift = excitement.mul(2.62).add(0.225).mul(weight)
  const bend = float(1.065).sub(excitement.mul(0.872)).mul(weight).mul(pos.y.lessThan(0.221).select(1, 0))
  const cs = cos(lift),
    ss = sin(lift),
    cb = cos(bend),
    sb = sin(bend)
  // Two rigid rotations about the elbow and shoulder, with no stretching.
  const elbowY = pos.y.sub(0.221),
    localZ = pos.z.sub(0.052)
  const foreY = elbowY.mul(cb).add(localZ.mul(sb)).sub(0.306)
  const foreZ = localZ.mul(cb).sub(elbowY.mul(sb))
  const lock = limb.w.lessThan(0).select(1, 0)
  const y = foreY
    .mul(cs)
    .add(foreZ.mul(ss))
    .add(0.527)
    .add(lock.mul(pos.y.sub(0.842)).mul(face.w.mul(1.14).sub(0.72)))
  const amount = pos.y.max(0).mul(0.019)
  const x = pos.x
    .add(arm.mul(elbowY.negate().max(0)).mul(excitement.mul(0.38).sub(0.247)))
    .add(idle.mul(amount))
  const jerseyStyle = face.w.mul(5).floor()
  const hideMark = limb.w.greaterThan(0).and(limb.w.notEqual(jerseyStyle)).select(-0.046, 0)
  const z = foreZ
    .mul(cs)
    .sub(foreY.mul(ss))
    .add(0.052)
    .add(amount.mul(cos(phase.mul(0.87))))
    .add(limb.z.mul(top.w.lessThan(3.31).select(-0.125, 0)))
    .add(hideMark)
  const turn = (x: T.Node<'float'>, y: T.Node<'float'>, z: T.Node<'float'>) =>
    vec3(x.mul(body.y).add(z.mul(body.x)), y, z.mul(body.y).sub(x.mul(body.x)))
  const mat = new T.MeshBasicNodeMaterial()
  mat.positionNode = seat.xyz.add(turn(x.mul(body.z), y.mul(body.w), z.mul(body.z)))
  // A single interpolated colour avoids dozens of tiny fragment lights. Use
  // the same warm sun direction as the field and an ambient term per fabric.
  const normal = normalGeometry
  const ny = normal.y.mul(cb).add(normal.z.mul(sb))
  const nz = normal.z.mul(cb).sub(normal.y.mul(sb))
  const n = turn(normal.x, ny.mul(cs).add(nz.mul(ss)), nz.mul(cs).sub(ny.mul(ss)))
  const sunlight = modelWorldMatrix.mul(vec4(n,0)).xyz.dot(crowdSun).max(0)
  const illumination = indoor ? vec3(0.58,0.53,0.5).add(n.y.mul(0.39)).add(n.z.mul(0.12)) : vec3(0.51, 0.53, 0.59)
    .add(n.y.mul(0.135))
    .add(vec3(1.49, 1.31, 1.081).mul(sunlight))
  const trim = mix(
    vec3(0.926, 0.89, 0.81),
    vec3(0.44, 0.014, 0.039),
    clothing.g.greaterThan(0.35).select(1, 0),
  )
  const base = clothing.rgb
    .mul(dye.r)
    .add(face.rgb.mul(dye.g))
    .add(trim.mul(dye.b))
    .add(top.rgb.mul(dye.a))
    .add(vec3(0.058, 0.084, 0.127).mul(limb.y))
  mat.colorNode = varying(base.mul(illumination))
  return { mat, time }
}

const palette = (colors: number[]) => colors.map((code) => new T.Color(code))
const shirts = palette([
  0x9b1021, 0xb4102c, 0xc41432, 0xbe2b38, 0x971326, 0x75132b, 0xcd2b3a, 0xa5132a, 0xb9172a, 0xb1102c,
  0xd21f34, 0xa41b22, 0xfbede2, 0xf4f3e9, 0xede9db, 0x45464b, 0x24262c, 0xaaacad, 0x1c2b45,
])
const skinTones = palette([
  0x966142, 0xb88061, 0xce946e, 0xe2ac89, 0xdba27a, 0xe5ae87, 0xebc3a1, 0xeab895, 0xca825b, 0x794630,
  0xa66a4a,
])
const headwear = palette([
  0x231913, 0x3a251a, 0x764324, 0xb18854, 0x1c1510, 0x372619, 0x947047, 0x634125, 0x342622, 0x33251c,
  0xc0aba0,
])
type Bank = {
  bounds: T.Box3
  seat: number[]
  body: number[]
  jersey: number[]
  complexion: number[]
  headColor: number[]
}
function sit(spectators:Bank, rng:Rand, x:number,y:number,z:number,yaw:number,students:boolean,light:number,calm=false){
      const faceAngle = yaw + (rng() - 0.5) * 0.428
      const tone = skinTones[Math.floor(rng() * skinTones.length)]
      const kit = shirts[Math.floor(rng() * (students ? 15 : shirts.length))]
      const cap = rng() < (students ? 0.53 : 0.39)
      const hat = cap ? (rng() < 0.84 ? kit : shirts[13]) : headwear[Math.floor(rng() * headwear.length)]
      const enthusiastic = !calm && rng() < (students ? 0.39 : 0.129)
      const gesture = rng()
      const activity = enthusiastic
        ? 0.72 + 0.28 * gesture
        : gesture < 0.71
          ? 0.009 + 0.088 * gesture
          : 0.257 + 0.47 * (gesture - 0.71)
      const shade = (0.69 + rng() * 0.39) * light
      const width = 0.827 + 0.187 * rng(),
        height = 0.915 + 0.19 * rng()
      spectators.bounds.expandByPoint(new T.Vector3(x, y, z))
      spectators.seat.push(x, y, z, Math.atan2(z, x) * 2 + (rng() - 0.5) * 0.94)
      spectators.body.push(Math.sin(faceAngle), Math.cos(faceAngle), width, height)
      spectators.jersey.push(kit.r * shade, kit.g * shade, kit.b * shade, calm ? 0.015 : activity)
      spectators.complexion.push(tone.r * shade, tone.g * shade, tone.b * shade, rng())
      spectators.headColor.push(hat.r, hat.g, hat.b, (cap ? 3.31 : 0) + rng() * 3.29)
}

// The bowl and terraces provide actual seat positions, so aisle gaps and
// changes in tier elevation are shared by the furniture and the audience.
export function audience(group:T.Group,rng:Rand,indoor=true,cheer=false){
 const sections=new Map<number,Bank>()
 const place=(x:number,y:number,z:number,yaw:number,light=1,students=false)=>{
   const key=Math.floor(x/11)+Math.floor(z/11)*64
   let bank=sections.get(key)
   if(!bank){
    bank={bounds:new T.Box3(),seat:[],body:[],jersey:[],complexion:[],headColor:[]}
    sections.set(key,bank)
   }
   sit(bank,rng,x,y,z,yaw,students,light,!indoor&&!cheer)
 }
 const finish=()=>{
   const root=new T.Group()
   root.name=indoor?'Assembly Hall crowd':cheer?'Little 500 crowd':'Upstairs Pub patrons'
   group.add(root)
   return animateBanks(root,[...sections.values()],indoor?'arena':cheer?'track':'pub')
 }
 return {place,finish}
}
export function seatFans(rng: Rand) {
  const groups = new Map<number, Bank>()
  for (const row of benchRows()) {
    const { a, b, y, section } = row
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      size = Math.hypot(dx, dz)
    const seats = Math.floor(size / 0.486)
    const sign = dz * a[0] - dx * a[1] > 0 ? -1 : 1
    const yaw = Math.atan2(sign * dz, -sign * dx)
    const band = row.north
      ? row.row < 10
        ? 0
        : 1
      : row.row < 7
        ? 0
        : row.row < 20
          ? 1
          : row.row < 42
            ? 2
            : 3
    const id = section * 4 + band
    let spectators = groups.get(id)
    if (!spectators) {
      spectators = { bounds: new T.Box3(), seat: [], body: [], jersey: [], complexion: [], headColor: [] }
      groups.set(id, spectators)
    }
    // Pockets of louder student support with more red, raised arms and ball caps.
    const students = section >= 12 && section < 18 && row.row < 32
    const vacancy = 0.009 + rng() * 0.031 + (row.row > 66 ? 0.022 : 0)
    for (let i = 0; i < seats; i++) {
      if (rng() < vacancy) continue
      const [x, z] = lerp(a, b, (i + 0.5 + (rng() - 0.5) * 0.083) / seats)
      if (x < -97.43 && Math.abs(z) < 23.7) continue
      // Preserve a buffer around the centre tower, field portals and their roof.
      if (Math.abs(x) < 15.45 && z < -102.65) continue
      if (Math.abs(z) > 51.2 && Math.abs(z) < 63.15 && Math.abs(x) < 33.41 && section < 24) continue
      sit(spectators, rng, x, y, z, yaw, students, row.row === 0 ? 1 : 0.93)
    }
  }
  return [...groups.values()].filter((b) => b.seat.length > 0)
}

// The three shapes share per-section instance attributes. Switching detail
// swaps only a small static index/vertex binding. Fans never get reallocated.
export function crowd(group: T.Object3D, field: number[], rng: Rand) {
  const root = new T.Group()
  root.name = 'Memorial Stadium crowd'
  root.position.set(field[0], field[2], field[1])
  group.add(root)
  return animateBanks(root,seatFans(rng),'field')
}
function animateBanks(root:T.Group, rows:Bank[], venue:'field'|'arena'|'pub'|'track'){
  const people = [spectator(0), spectator(1), spectator(2)]
  const { mat, time } = crowdMaterial(venue==='arena')
  const local = new T.Vector3()
  const banks = rows.map((bank, j) => {
    // One instance buffer beside four vertex buffers fits WebGPU's eight-slot baseline.
    const attrs: Record<string, T.InterleavedBufferAttribute> = {}
    const keys = ['seat', 'body', 'jersey', 'complexion', 'headColor'] as const
    const packed = new T.InstancedInterleavedBuffer(new Float32Array(bank.seat.length * keys.length), 20)
    for (const [slot, key] of keys.entries()) {
      const column = bank[key]
      const attribute = new T.InterleavedBufferAttribute(packed, 4, slot * 4)
      for (let i = 0; i < column.length; i += 4)
        attribute.setXYZW(i / 4, column[i], column[i + 1], column[i + 2], column[i + 3])
      attrs[key] = attribute
    }
    const bounds = bank.bounds.expandByScalar(1.52)
    const geometry = people.map((base) => {
      const g = new T.InstancedBufferGeometry()
      g.index = base.index
      g.attributes = { ...base.attributes, ...attrs }
      g.instanceCount = bank.seat.length / 4
      g.boundingBox = bounds
      g.boundingSphere = bounds.getBoundingSphere(new T.Sphere())
      return g
    })
    const mesh = new T.Mesh(geometry[2], mat)
    mesh.name = 'Fan bank ' + j
    root.add(mesh)
    return { mesh, bounds, geometry, tier: 2 }
  })
  root.userData.fans = banks.reduce((n, b) => n + b.mesh.geometry.instanceCount, 0)
  function update(dt: number, camera?: T.PerspectiveCamera) {
    if (camera){
    if(venue==='field') local.copy(camera.position).sub(root.position)
    else root.worldToLocal(local.copy(camera.position))
    }
    // The outer shell hides the bowl during the walk up to the stadium.
    root.visible = venue !== 'field' || (Math.abs(local.x) < 122 && Math.abs(local.z) < 150)
    if (!root.visible) return
    if (dt > 0) time.value += Math.min(dt, 0.1)
    for (const bank of banks) {
      const distance = bank.bounds.distanceToPoint(local)
      // A narrow hysteresis band avoids swapping geometry during stationary head motion.
      const tier = venue==='arena' ? (distance < 5 ? 0 : distance < 19 ? 1 : 2) : distance < (bank.tier === 0 ? 14 : 13) ? 0 : distance < (bank.tier <= 1 ? 34 : 32) ? 1 : 2
      if (tier !== bank.tier) {
        bank.tier = tier
        bank.mesh.geometry = bank.geometry[tier]
      }
    }
  }
  update(0)
  return update
}
