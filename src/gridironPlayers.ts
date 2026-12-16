import * as T from 'three/webgpu'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { sunPosition } from './site'
import type { GameFrame } from './footballPlays'

// Build one uniform per team and animate each segment as a batch. Coordinates
// are metres in a forward-facing (+Z) player frame with the origin at the hips.
function parts() {
  const pieces: T.BufferGeometry[] = []
  function paint(g: T.BufferGeometry, ink: number) {
    const c = new T.Color(ink)
    const attr = new T.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3)
    for (let i = 0; i < attr.count; i++) attr.setXYZ(i, c.r, c.g, c.b)
    g.setAttribute('color', attr)
    pieces.push(g)
  }
  function oval(ink: number, x: number, y: number, z: number, a: number, b: number, c: number, res = 10) {
    paint(
      new T.SphereGeometry(1, res, Math.max(5, Math.round(res * 0.66))).scale(a, b, c).translate(x, y, z),
      ink,
    )
  }
  function band(ink: number, y: number, top: number, bottom: number, h: number, depth = 1) {
    paint(new T.CylinderGeometry(top, bottom, h, 14).scale(1, 1, depth).translate(0, y, 0), ink)
  }
  function pipe(ink: number, r: number, ps: number[][]) {
    paint(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(ps.map(([x, y, z]) => new T.Vector3(x, y, z))),
        Math.max(3, ps.length * 2),
        r,
        5,
      ),
      ink,
    )
  }
  return { oval, pipe, band, finish: () => mergeGeometries(pieces.splice(0)) }
}

const white = 0xfff8ed,
  black = 0x14141b,
  red = 0xa30823,
  navy = 0x152342,
  gold = 0xffb846
const skin = [
  0x784534, 0xaa664a, 0x613b31, 0xd58d69, 0x643e31, 0xbb7454, 0xe7a67e, 0x8b4c38, 0xc17e5d, 0x5c362b,
  0xb86d4c,
]
const numbers = [72, 64, 55, 73, 61, 12, 24, 11, 8, 17, 87, 93, 98, 91, 45, 32, 52, 28, 7, 21, 2, 4]
const unit = new T.Vector3(0, 1, 0)
const axis = new T.Vector3(),
  quat = new T.Quaternion(),
  scale = new T.Vector3(),
  matrix = new T.Matrix4()
const partMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 })
const shellMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.24, metalness: 0.17 })
function batch(
  root: T.Group,
  geo: T.BufferGeometry,
  count: number,
  mat: T.Material = partMat,
  side?: number,
) {
  const mesh = new T.InstancedMesh(geo, mat, count)
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.receiveShadow = true
  root.add(mesh)
  if (side !== undefined)
    for (let i = 0; i < count; i++)
      mesh.setColorAt(i, new T.Color(skin[(Math.floor(i / 2) + side) % skin.length]))
  return mesh
}
function limb(mesh: T.InstancedMesh, i: number, a: T.Vector3, b: T.Vector3, r = 1) {
  axis.subVectors(b, a)
  const length = axis.length()
  if (length > 0) axis.divideScalar(length)
  quat.setFromUnitVectors(unit, axis)
  mesh.setMatrixAt(i, matrix.compose(a, quat, scale.set(r, length, r)))
}
function mounted(
  mesh: T.InstancedMesh,
  i: number,
  parent: T.Matrix4,
  x: number,
  y: number,
  z: number,
  pitch = 0,
  size = 1,
) {
  matrix
    .makeRotationX(pitch)
    .scale(scale.set(size, size, size))
    .setPosition(x, y, z)
  mesh.setMatrixAt(i, matrix.premultiply(parent))
}

function uniform(root: T.Group, home: boolean) {
  const { oval, pipe, band, finish } = parts()
  const cloth = home ? red : white,
    helmetInk = home ? red : navy,
    trim = home ? white : gold,
    pants = home ? white : navy
  const clothes = home ? 0x650719 : 0xd8d9d5
  // Tapered jersey, belt, padded shoulders and collar.
  band(cloth, 0.29, 0.273, 0.191, 0.44, 0.672)
  band(clothes, 0.091, 0.205, 0.202, 0.045, 0.698)
  band(pants, 0.04, 0.203, 0.197, 0.086, 0.7)
  band(helmetInk, 0.062, 0.208, 0.208, 0.024, 0.714)
  oval(cloth, 0, 0.519, 0, 0.292, 0.108, 0.176)
  band(trim, 0.601, 0.123, 0.149, 0.026, 0.88)
  band(black, 0.624, 0.094, 0.11, 0.075)
  for (const s of [-1, 1]) {
    oval(cloth, s * 0.249, 0.485, 0, 0.13, 0.119, 0.168)
    pipe(trim, 0.011, [
      [s * 0.32, 0.53, -0.117],
      [s * 0.317, 0.571, -0.055],
      [s * 0.317, 0.574, 0.065],
      [s * 0.32, 0.53, 0.115],
    ])
    pipe(home ? red : navy, 0.017, [
      [s * 0.201, 0.105, 0],
      [s * 0.233, 0.293, 0],
      [s * 0.258, 0.391, 0],
    ])
  }
  const jersey = batch(root, finish(), 11)
  oval(pants, 0, 0.005, 0, 0.23, 0.176, 0.156)
  const hips = batch(root, finish(), 11)

  // Rounded shell, ear guards, center stripe, visor, cage and chin cup.
  oval(helmetInk, 0, 0.02, -0.016, 0.166, 0.182, 0.185, 18)
  oval(black, 0, -0.017, 0.117, 0.144, 0.108, 0.082, 14)
  oval(0x283344, 0, 0.007, 0.151, 0.137, 0.051, 0.056, 14)
  oval(white, 0, -0.118, 0.134, 0.082, 0.033, 0.058)
  pipe(trim, 0.013, [
    [0, 0.062, -0.197],
    [0, 0.162, -0.134],
    [0, 0.203, -0.016],
    [0, 0.172, 0.087],
    [0, 0.084, 0.159],
  ])
  for (const s of [-1, 1]) {
    oval(helmetInk, s * 0.12, -0.04, 0.014, 0.048, 0.081, 0.099)
    oval(trim, s * 0.166, 0.037, 0.004, 0.006, 0.047, 0.018)
    for (const y of [0.077, -0.004]) oval(trim, s * 0.166, y, 0.003, 0.007, 0.009, 0.041)
    oval(black, s * 0.163, -0.041, 0.022, 0.008, 0.018, 0.018)
    pipe(white, 0.009, [
      [s * 0.139, -0.052, 0.084],
      [s * 0.104, -0.105, 0.145],
      [s * 0.055, -0.116, 0.176],
    ])
    pipe(0xbabcc2, 0.007, [
      [s * 0.15, -0.007, 0.091],
      [s * 0.151, -0.026, 0.171],
      [s * 0.088, -0.04, 0.224],
      [s * 0.076, -0.113, 0.198],
    ])
  }
  for (const y of [-0.036, -0.089])
    pipe(0xbabcc2, 0.007, [
      [-0.15, y, 0.115],
      [-0.134, y, 0.189],
      [0, y, 0.223],
      [0.134, y, 0.189],
      [0.15, y, 0.115],
    ])
  const helmet = batch(root, finish(), 11, shellMat)
  oval(pants, 0, 0.453, 0, 0.126, 0.635, 0.131)
  oval(pants, 0, 0.887, 0.019, 0.102, 0.174, 0.111)
  band(pants, 0.763, 0.116, 0.109, 0.25)
  for (const s of [-1, 1])
    pipe(home ? red : gold, 0.012, [
      [s * 0.115, 0.17, 0],
      [s * 0.127, 0.433, 0],
      [s * 0.115, 0.827, 0],
    ])
  const thigh = batch(root, finish(), 22)
  oval(white, 0, 0.393, 0, 0.082, 0.627, 0.088)
  band(helmetInk, 0.79, 0.065, 0.082, 0.35)
  band(trim, 0.666, 0.082, 0.083, 0.056)
  const calf = batch(root, finish(), 22)
  oval(black, 0, 0, 0.054, 0.084, 0.074, 0.172)
  oval(white, 0, -0.041, 0.067, 0.086, 0.034, 0.168)
  oval(helmetInk, 0, 0.006, -0.037, 0.081, 0.068, 0.078)
  const shoe = batch(root, finish(), 22)
  oval(cloth, 0, 0.367, 0, 0.109, 0.672, 0.11)
  band(home ? white : navy, 0.564, 0.11, 0.11, 0.073)
  band(trim, 0.691, 0.102, 0.105, 0.044)
  band(helmetInk, 0.85, 0.078, 0.096, 0.17)
  const sleeve = batch(root, finish(), 22)
  oval(0xffffff, 0, 0.419, 0, 0.076, 0.673, 0.077)
  const arm = batch(root, finish(), 22, partMat, home ? 0 : 3)
  oval(white, 0, 0, 0.012, 0.061, 0.058, 0.092)
  oval(helmetInk, 0, 0.014, -0.037, 0.064, 0.058, 0.056)
  const glove = batch(root, finish(), 22)
  return { hips, jersey, helmet, thigh, calf, shoe, sleeve, arm, glove }
}

// Both faces of each jersey use a single atlas and draw call.
function uniforms(root: T.Group) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const ctx = canvas.getContext('2d')!
  ctx.font = '900 104px Arial, sans-serif'
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'center'
  const geometry = new T.BufferGeometry()
  const xy = new T.BufferAttribute(new Float32Array(22 * 2 * 4 * 3), 3).setUsage(T.DynamicDrawUsage)
  const tex: number[] = [],
    indices: number[] = []
  for (let i = 0; i < 22; i++) {
    const x = i % 8,
      y = Math.floor(i / 8)
    ctx.fillStyle = i < 11 ? '#fffbe9' : '#172344'
    ctx.fillText(String(numbers[i]), x * 128 + 64, y * 128 + 70, 115)
    for (let j = 0; j < 2; j++) {
      const k = i * 8 + j * 4
      tex.push(x / 8, 1 - y / 4, x / 8, 0.75 - y / 4, (x + 1) / 8, 0.75 - y / 4, (x + 1) / 8, 1 - y / 4)
      indices.push(k, k + 1, k + 2, k, k + 2, k + 3)
    }
  }
  geometry.setAttribute('position', xy)
  geometry.setAttribute('uv', new T.Float32BufferAttribute(tex, 2))
  geometry.setIndex(indices)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  const decals = new T.Mesh(geometry, new T.MeshBasicMaterial({ map: texture, alphaTest: 0.34 }))
  decals.frustumCulled = false
  root.add(decals)
  const p = new T.Vector3()
  return (id: number, m: T.Matrix4) => {
    for (let i = 0; i < 8; i++) {
      const s = i < 4 ? 1 : -1,
        top = i % 4 === 0 || i % 4 === 3
      p.set((i % 4 < 2 ? -1 : 1) * s * 0.154, top ? 0.499 : 0.182, (top ? 0.185 : 0.149) * s).applyMatrix4(m)
      xy.setXYZ(id * 8 + i, p.x, p.y, p.z)
    }
    if (id === 21) xy.needsUpdate = true
  }
}
function contact(root: T.Group) {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!,
    shade = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  shade.addColorStop(0, '#08060ce6')
  shade.addColorStop(0.59, '#0c0b0dcf')
  shade.addColorStop(1, '#0e0a1100')
  g.fillStyle = shade
  g.fillRect(0, 0, 64, 64)
  const stamps = batch(
    root,
    new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    66,
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(c),
      transparent: true,
      depthWrite: false,
      opacity: 0.59,
    }),
  )
  const m = new T.Matrix4()
  return (id: number, x: number, z: number) => {
    const [u, y, v] = sunPosition,
      ratio = 1 / Math.max(y, 23)
    const dx = -u * ratio,
      dz = -v * ratio
    m.makeRotationY(Math.atan2(dx, dz)).scale(scale.set(0.89, 1, Math.hypot(dx, dz) * 1.94 + 0.7))
    stamps.setMatrixAt(id * 3, m.setPosition(x + 0.81 * dx, 0.045, z + 0.81 * dz))
    for (let i = 0; i < 2; i++)
      stamps.setMatrixAt(
        id * 3 + 1 + i,
        m.makeScale(0.76, 1, 0.59).setPosition(x + (i - 0.5) * 0.22, 0.047, z),
      )
    if (id === 21) stamps.instanceMatrix.needsUpdate = true
  }
}

export function footballPlayers(root: T.Group) {
  const teams = [uniform(root, true), uniform(root, false)]
  const number = uniforms(root),
    shadow = contact(root)
  const base = new T.Matrix4(),
    chest = new T.Matrix4(),
    pivot = new T.Matrix4()
  const hip = new T.Vector3(),
    ankle = new T.Vector3(),
    knee = new T.Vector3()
  const shoulder = new T.Vector3(),
    elbow = new T.Vector3(),
    hand = new T.Vector3()
  const stride = numbers.map((_, i) => i * 1.89)
  return (game: GameFrame, dt: number) => {
    for (const a of game.players) {
      const id = a.id,
        j = id % 11,
        kit = teams[id < 11 ? 0 : 1]
      const build = a.lineman ? 1.12 : 0.96 + 0.033 * (id % 4)
      const pace = Math.min(1, a.speed / 5) * (1 - a.down)
      stride[id] += Math.min(16, a.speed * 2.96) * dt
      const phase = stride[id],
        standing = 0.013 * Math.sin(game.t * 2.35 + id)
      const h =
        0.96 -
        0.244 * a.crouch -
        0.078 * pace +
        standing +
        pace * 0.048 * Math.cos(phase * 2) -
        0.624 * a.down -
        (a.engaged ? 0.136 : 0)
      const lean = 0.077 + 0.91 * a.crouch + 0.19 * pace + 0.16 * (a.engaged ? 2.53 : 0) + a.down * 1.1
      base.makeRotationY(a.yaw).setPosition(a.x, h, a.z)
      mounted(kit.hips, j, base, 0, 0, 0, 0, build)
      chest
        .makeRotationX(lean)
        .multiply(pivot.makeRotationY(0.16 * pace * Math.sin(phase) + 0.48 * a.throwArm))
        .premultiply(base)
      chest.scale(scale.set(build, 1, build))
      kit.jersey.setMatrixAt(j, chest)
      mounted(kit.helmet, j, chest, 0, 0.799, 0.046, -lean * 0.75, 1 / build ** 0.4)
      number(id, chest)
      shadow(id, a.x, a.z)
      for (let side = 0; side < 2; side++) {
        const k = j * 2 + side,
          s = side * 2 - 1
        const cycle = phase + side * Math.PI
        const swing = Math.sin(cycle) * pace
        const lift = Math.max(0, Math.cos(cycle)) * pace
        const outward = s * (0.144 + 0.082 * a.crouch)
        // Two-link leg with a planted stance and a raised heel on recovery.
        const footZ = 0.452 * swing + s * 0.147 * (a.crouch + 0.26) - a.down * 0.78
        const footY = 0.082 + 0.348 * lift ** 1.5
        hip.set(s * 0.123, 0, 0).applyMatrix4(base)
        ankle.set(outward, footY - h, footZ).applyMatrix4(base)
        const dist = Math.hypot(h - footY, footZ)
        const bend = Math.sqrt(Math.max(0, 0.469 ** 2 - (dist * 0.5) ** 2))
        knee
          .set(outward, (footY - h) / 2 + (bend * footZ) / dist, footZ / 2 + (bend * (h - footY)) / dist)
          .applyMatrix4(base)
        limb(kit.thigh, k, hip, knee, build)
        limb(kit.calf, k, knee, ankle)
        mounted(kit.shoe, k, base, outward, footY - h, footZ, 0.91 * lift)
        shoulder.set(s * 0.281, 0.48, 0).applyMatrix4(chest)
        const tuck = a.holding && side === 1 ? 1 : 0,
          reach = Math.max(a.raising, a.engaged ? 1 : 0, tuck)
        const wind = side === 1 ? a.throwArm : 0
        const liftArm = Math.max(a.celebrate, a.raising, wind)
        const travel = -0.268 * swing * (1 - reach)
        elbow
          .set(
            s * 0.343,
            0.183 + travel * 0.38 + liftArm * 0.39,
            -0.036 + travel + 0.297 * reach - wind * 0.217,
          )
          .applyMatrix4(chest)
        hand
          .set(
            s * (0.34 - 0.216 * reach),
            0.011 + 0.178 * pace + 0.187 * reach + 0.663 * liftArm - 0.12 * tuck,
            0.185 + travel * 1.32 + 0.378 * reach - 0.26 * tuck - 0.396 * liftArm + 0.18 * a.raising,
          )
          .applyMatrix4(chest)
        limb(kit.sleeve, k, shoulder, elbow)
        limb(kit.arm, k, elbow, hand)
        kit.glove.setMatrixAt(k, matrix.makeRotationY(a.yaw).setPosition(hand))
      }
    }
    for (const team of teams) for (const mesh of Object.values(team)) mesh.instanceMatrix.needsUpdate = true
  }
}
