import { parts } from './streetParts'
import { phone } from './resources'
import * as T from 'three/webgpu'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// All three characters have a single packed atlas. Some eye islands in the
// source occupy fewer than ten pixels. Give each eye an independent, front-
// projected iris and leave the packed normal and roughness maps off the eyes.
function iris() {
  const c = document.createElement('canvas')
  const s = (c.width = c.height = 256)
  const ctx = c.getContext('2d')!
  const stops = ctx.createRadialGradient(128, 132, 0, 128, 132, 128)
  for (const [r, color] of [
    [0, '#080606'],
    [0.145, '#0c0806'],
    [0.16, '#291b14'],
    [0.29, '#523723'],
    [0.4, '#332319'],
    [0.454, '#181313'],
    [0.477, '#25201f'],
    [0.5, '#aca39a'],
    [0.73, '#9e938d'],
    [1, '#796765'],
  ] as const)
    stops.addColorStop(r, color)
  ctx.fillStyle = stops
  ctx.fillRect(0, 0, s, s)
  const lid = ctx.createLinearGradient(0, 0, 0, s)
  lid.addColorStop(0, '#1c0d0ae0')
  lid.addColorStop(0.5, '#31171223')
  lid.addColorStop(1, '#150d0925')
  ctx.fillStyle = lid
  ctx.fillRect(0, 0, s, s)
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.flipY = false
  return new T.MeshStandardMaterial({ map: tex, roughness: 0.27, metalness: 0, envMapIntensity: 0.64 })
}
type RigStyle = { geometry: T.BufferGeometry; eyes: T.Material; cloth: Uint8Array }
const models = new WeakMap<T.BufferGeometry, RigStyle>()
type Profile = 'hiker' | 'hoodie' | 'cyclist'
export function person(mesh: T.SkinnedMesh, profile: Profile = 'cyclist') {
  const existing = models.get(mesh.geometry)
  if (existing) return existing
  const geometry = mesh.geometry.clone()
  const { position, uv, skinIndex } = geometry.attributes
  const bone = mesh.skeleton.bones.map((b) => b.name)
  const eyes = bone.map((n) => /^eye_[LR]$/.test(n))
  const fabric = bone.map((n) => /^(chest|spine|shoulder_|upperarm_|forearm_|hips|thigh_|neck)/.test(n))
  const centers = bone.map(() => new T.Box3())
  const point = new T.Vector3()
  const type = (i: number) => skinIndex.getX(i)
  for (let i = 0; i < position.count; i++)
    if (eyes[type(i)]) centers[type(i)].expandByPoint(point.fromBufferAttribute(position, i))
  const center = centers[bone.indexOf('eye_L')].getCenter(new T.Vector3())
  const diameter = centers[bone.indexOf('eye_L')].getSize(new T.Vector3()).x
  // Rasterize mask scanlines directly. A combined canvas path for thousands
  // of UV islands can monopolize the main thread for over a second.
  const size = phone ? 512 : 1024
  const cloth = new Uint8Array(size * size)
  const sx = (i: number) => uv.getX(i) * size,
    sy = (i: number) => uv.getY(i) * size
  function span(a: number, b: number, d: number) {
    const ay = sy(a),
      by = sy(b),
      dy = sy(d)
    if (dy - ay < 1e-6) return
    for (let y = Math.max(0, Math.floor(ay) - 1); y <= Math.min(size - 1, Math.ceil(dy)); y++) {
      const v = Math.min(dy, Math.max(ay, y + 0.5))
      const left = sx(a) + ((sx(d) - sx(a)) * (v - ay)) / (dy - ay)
      const right =
        v < by
          ? sx(a) + ((sx(b) - sx(a)) * (v - ay)) / (by - ay)
          : by === dy
            ? sx(d)
            : sx(b) + ((sx(d) - sx(b)) * (v - by)) / (dy - by)
      cloth.fill(
        1,
        y * size + Math.max(0, Math.floor(Math.min(left, right)) - 1),
        y * size + Math.min(size, Math.ceil(Math.max(left, right)) + 1),
      )
    }
  }
  const ids = geometry.index!.array,
    body: number[] = [],
    eye: number[] = []

  for (let j = 0; j < ids.length; j += 3) {
    const a = ids[j],
      b = ids[j + 1],
      d = ids[j + 2]
    if (eyes[type(a)] && eyes[type(b)] && eyes[type(d)]) {
      eye.push(a, b, d)
      continue
    }
    body.push(a, b, d)
    if (!(fabric[type(a)] || fabric[type(b)] || fabric[type(d)])) continue
    if (sy(a) < sy(b)) {
      if (sy(d) < sy(a)) span(d, a, b)
      else if (sy(d) < sy(b)) span(a, d, b)
      else span(a, b, d)
    } else if (sy(d) < sy(b)) span(d, b, a)
    else if (sy(d) < sy(a)) span(b, d, a)
    else span(b, a, d)
  }
  const blink = new Float32Array(position.count * 3)
  // Suppress the overly bright solid-color skin and add localized soft
  // occlusion beneath the brow, chin and hairline in bind coordinates.
  const col = new Float32Array(position.count * 3)
  // All dimensions are in bind space. The hiker leans forward and has a
  // different head origin. Measure from the eyes, including along Z.
  const [lipY, lipWidth, cornerLift, tip, jawWidth, throat] = {
    hoodie: [0.072, 0.44, 0.0028, 0.013, 0.11, 0.29],
    hiker: [0.073, 0.32, 0.0019, 0.005, 0.085, 0.21],
    cyclist: [0.071, 0.24, 0.0014, 0.004, 0.055, 0.22],
  }[profile]
  for (let i = 0; i < position.count; i++) {
    point.fromBufferAttribute(position, i)
    const k = type(i)
    if (eyes[k]) {
      // The packed eye is a sphere. The closed lids meet across a flatter
      // chord, so move the corneal cap behind them at full closure.
      const cap = T.MathUtils.smoothstep((point.z - center.z) / diameter, 0.03, 0.5)
      blink[3 * i + 2] = -diameter * 0.245 * cap
      const side = point.x > 0 ? 1 : -1
      const u = (point.x - center.x * side) / diameter
      const v = (center.y - point.y) / diameter
      // Pull the visible rim inside the socket as the eyelid folds at
      // the outer corners, where a Z-only adjustment leaves glints.
      blink[3 * i] = -0.22 * u * diameter
      blink[3 * i + 1] = 0.24 * v * diameter
      uv.setXY(i, T.MathUtils.clamp(0.5 + u, 0.002, 0.998), T.MathUtils.clamp(0.5 + v, 0.002, 0.998))
    }
    // Ease the upper eyelids down over the sclera and follow the globe
    // during a blink. Only the skin immediately framing the eye deforms.
    if (bone[k] === 'head') {
      const x = (Math.abs(point.x) - center.x) / diameter
      const y = (point.y - center.y) / diameter
      const z = (point.z - center.z) / diameter
      if (Math.abs(x) < 0.72 && Math.abs(y) < 0.59 && z > 0.12) {
        const mask = Math.exp(-Math.pow(x / 0.47, 4)) * T.MathUtils.smoothstep(0.52 - Math.abs(y), 0, 0.23)
        const close =
          T.MathUtils.smoothstep(0.72 - Math.abs(x), 0, 0.34) *
          T.MathUtils.smoothstep(0.59 - Math.abs(y), 0, 0.29)
        const down = (y > 0 ? -0.106 : 0.047) * mask
        position.setY(i, point.y + down * diameter)
        position.setZ(i, point.z + 0.052 * diameter * mask)
        blink[3 * i + 1] = (-0.074 + 0.12 * x * x - y - down) * close * diameter
        blink[3 * i + 2] = 0.095 * close * diameter
      }
    }
    // Soften the high, square shoulders on the shared character rig.
    if (!eyes[k] && point.y < center.y - 0.09 && point.y > center.y - 0.46) {
      const slope = Math.exp(
        -(((Math.abs(point.x) - 0.204) / 0.108) ** 2) - ((point.y - center.y + 0.18) / 0.11) ** 2,
      )
      const padded = profile === 'hiker'
      position.setY(i, point.y - (padded ? 0.044 : profile === 'hoodie' ? 0.037 : 0.031) * slope)
      if (padded) position.setX(i, point.x * (1 - 0.066 * slope))
    }
    // Taper the neck toward the jaw. Blend the shading across bone
    // boundaries so the throat doesn't pick up the brighter jacket tint.
    const relative = point.y - center.y
    const neck = Math.exp(-(((relative + 0.135) / 0.054) ** 2) - (point.x / 0.114) ** 6)
    const frontFace = T.MathUtils.smoothstep(point.z - center.z, -0.004, 0.024)
    const jaw = Math.exp(-(((relative + 0.093) / 0.032) ** 2))
    const mouth = Math.exp(-(((relative + lipY) / 0.015) ** 2) - (point.x / 0.027) ** 4) * frontFace
    const nose = Math.exp(-(((relative + 0.038) / 0.018) ** 2) - (point.x / 0.021) ** 4) * frontFace
    if (!eyes[k] && Math.abs(point.x) < 0.16 && Math.abs(relative) < 0.25) {
      // Preserve the full chin above the throat. The original broad taper
      // pinched the corners of the mouth and narrowed the entire jaw.
      const taper = neck * throat * (1 - 0.85 * frontFace)
      const lower = jaw * jawWidth * frontFace * Math.exp(-((point.x / 0.067) ** 4))
      position.setX(i, position.getX(i) * (1 - taper + lower + mouth * lipWidth))
      position.setY(
        i,
        position.getY(i) + cornerLift * mouth * T.MathUtils.smoothstep(Math.abs(point.x), 0.005, 0.018),
      )
      position.setZ(i, position.getZ(i) - nose * tip + 0.002 * mouth)
    }
    let b = 1,
      beard = 0,
      cheeks = 0
    const skin = /^(head|neck|jaw|thumb|hand|index|middle|ring|pinky)/.test(bone[k])
    if (skin) {
      const y = (point.y - center.y) / diameter,
        x = (Math.abs(point.x) - center.x) / diameter
      const nearEye = Math.exp(-x * x * 1.96 - y * y * 4.5)
      const chin = Math.exp(-((y + 3.14) ** 2) * 1.25)
      // A little color in the cheeks and a cooler jaw break up the uniform
      // source skin. Attenuate both behind the ears and below the chin.
      const front = T.MathUtils.smoothstep((point.z - center.z) / diameter, -1.3, 0.4)
      cheeks = front * Math.exp(-((x - 0.26) ** 2) * 1.8 - (y + 1.18) ** 2 * 1.6)
      beard =
        (profile === 'hoodie' ? 1.2 : 0) *
        front *
        Math.exp(-((y + 2.66) ** 2) * 1.24) *
        T.MathUtils.smoothstep(-y + Math.abs(point.x) * 19, 1.64, 2.54)
      b = 0.65 * (1 - 0.31 * nearEye - 0.14 * chin)
    }
    // Separate the helmet rim, jacket collar and knitted hood from the neck.
    const hood = profile === 'hoodie'
    const collar =
      Math.exp(-(((relative + (hood ? 0.17 : 0.14)) / 0.034) ** 2)) * Math.exp(-((point.x / 0.12) ** 4))
    if (skin) b *= 1 - 0.26 * collar
    if (profile === 'cyclist' && skin && relative > 0.012) b *= 0.88
    const shade = skin ? 1 : neck
    if (!skin) b *= 1 - 0.32 * neck
    col[i * 3] = b * (1 + cheeks * 0.066 - beard * 0.24)
    col[i * 3 + 1] = b * (1 - 0.17 * shade - cheeks * 0.056 - mouth * 0.115 - beard * 0.125)
    col[i * 3 + 2] = b * (1 - 0.26 * shade - cheeks * 0.03 - mouth * 0.078 - beard * 0.06)
  }
  geometry.morphTargetsRelative = true
  geometry.morphAttributes.position = [new T.BufferAttribute(blink, 3)]
  geometry.setAttribute('color', new T.BufferAttribute(col, 3))
  geometry.setIndex(body.concat(eye))
  geometry.clearGroups()
  geometry.addGroup(0, body.length, 0)
  geometry.addGroup(body.length, eye.length, 1)
  const result = { geometry, eyes: iris(), cloth }
  models.set(mesh.geometry, result)
  return result
}

// Fit eyewear to the actual eye spacing so the bridge follows the head
// through both the walk cycle and the lower riding position.
let frames: T.Group | undefined
export function sunglasses(model: T.Object3D, clear = false) {
  const head = model.getObjectByName('head')!
  const eye = model.getObjectByName('eye_L')!.position
  if (!frames) {
    const frame: T.BufferGeometry[] = [],
      lenses: T.BufferGeometry[] = []
    for (const side of [-1, 1]) {
      const rim: T.Vector3[] = []
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * Math.PI * 2,
          y = Math.sin(a),
          x = Math.cos(a)
        rim.push(
          new T.Vector3(side * (0.033 + 0.027 * x * (1 + 0.07 * y)), 0.019 * y - 0.002, 0.029 - 0.005 * x),
        )
      }
      const curve = new T.CatmullRomCurve3(rim, true)
      frame.push(new T.TubeGeometry(curve, 40, 0.00225, 7, true))
      frame.push(
        new T.TubeGeometry(
          new T.CatmullRomCurve3([
            new T.Vector3(side * 0.058, 0.006, 0.024),
            new T.Vector3(side * 0.069, 0.006, 0.012),
            new T.Vector3(side * 0.075, 0.003, -0.073),
            new T.Vector3(side * 0.074, -0.012, -0.091),
          ]),
          18,
          0.0022,
          6,
        ),
      )
      lenses.push(
        new T.SphereGeometry(1, 28, 14)
          .scale(0.0268, 0.019, 0.00185)
          .rotateY(side * 0.184)
          .translate(side * 0.033, -0.002, 0.029),
      )
    }
    frame.push(
      new T.TubeGeometry(
        new T.QuadraticBezierCurve3(
          new T.Vector3(-0.007, 0.002, 0.034),
          new T.Vector3(0, 0.009, 0.037),
          new T.Vector3(0.007, 0.002, 0.034),
        ),
        10,
        0.0018,
        7,
      ),
    )
    frames = new T.Group()
    frames.add(
      new T.Mesh(mergeGeometries(frame), new T.MeshStandardMaterial({ color: 0x251818, roughness: 0.38 })),
      new T.Mesh(
        mergeGeometries(lenses),
        new T.MeshStandardMaterial({ color: 0x182527, roughness: 0.149, metalness: 0.32 }),
      ),
    )
  }
  const pair = frames.clone()
  if (clear) pair.children[1].visible = false
  pair.position.set(0, eye.y, eye.z)
  pair.scale.setScalar(eye.x / 0.03186)
  head.add(pair)
}

// Street cyclists have a helmet in the source mesh. Add its retention system
// once per head and let the existing neck pose carry it through the ride.
let straps: T.Group | undefined
export function helmetStraps(rig: T.Object3D) {
  const head = rig.getObjectByName('head')
  if (!head || phone) return
  if (!straps) {
    straps = new T.Group()
    const kit = parts(straps, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.77 }))
    for (const k of [-1, 1]) {
      const band = new T.CatmullRomCurve3(
        [
          [0.068, 0.099, 0.045],
          [0.071, 0.074, 0.037],
          [0.069, 0.009, 0.034],
          [0.057, -0.014, 0.044],
          [0.049, -0.04, 0.055],
          [0.037, -0.066, 0.061],
          [0, -0.081, 0.066],
        ].map(([x, y, z]) => new T.Vector3(k * x, y, z)),
      )
      kit.add(new T.TubeGeometry(band, 16, 0.0048, 5, false), 0x24252a)
      // Run the rear branch behind the ear, then bend under the lobe.
      const rear = new T.CatmullRomCurve3([
        new T.Vector3(k * 0.074, 0.09, -0.05),
        new T.Vector3(k * 0.078, 0.034, -0.029),
        new T.Vector3(k * 0.08, 0.006, -0.004),
        new T.Vector3(k * 0.069, 0.009, 0.034),
      ])
      kit.add(new T.TubeGeometry(rear, 12, 0.0042, 5), 0x26282d)
      kit.box(0x424248, k * 0.069, 0.009, 0.034, 0.009, 0.018, 0.015)
    }
    kit.box(0x391f20, 0.028, -0.074, 0.062, 0.024, 0.013, 0.014)
    kit.done()
  }
  head.add(straps.clone())
}
