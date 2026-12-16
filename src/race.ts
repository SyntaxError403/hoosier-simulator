import * as T from 'three/webgpu'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
// @ts-expect-error Three ships the WebAssembly simplifier without declarations.
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js'
import { fit } from './life'
import { person } from './people'
import { clamp, sunPosition } from './site'
import { trackAngle } from './trackSite'
import { radius, route, type Sprint } from './sprint'

const V = T.Vector3,
  pi = Math.PI,
  tau = 2 * pi
const tire = 0.343
type Point = [number, number, number]

// The 2025 IU photo essay shows the yellow/white break, pink Cutters jersey,
// white frames with narrow bands of the rainbow, and numbered top-tube cards.
// https://experience.iu.edu/2025-little-500
const yellow = 0xffd41f,
  white = 0xf2f2eb,
  dark = 0x18191e,
  blue = 0x1979c6,
  rose = 0xe5266c,
  red = 0xd42d30
const kits = [
  yellow,
  white,
  blue,
  rose,
  0x8cc6ed,
  0xf5751b,
  0x039f82,
  red,
  0x39bbcd,
  0x5b378e,
  0x0e8440,
  0xc31b3f,
  0x497cc8,
  0xec9462,
  0x572e72,
  0x1b444e,
  0xf1d23a,
  0x4bbfb1,
  0x981a36,
  0x793bb4,
  white,
  0x93d7eb,
  0x1b9927,
  0xa65069,
  red,
  0xefba16,
  0x144e88,
  0xe75996,
  0x099bba,
  0xe44122,
  0x616268,
  0xf39434,
  0x1f2d73,
]
const helmets = [white, dark, white, rose, white, dark, white, white, dark, white]
const packs = [
  // Station of the leader, then [gap in metres, file] pairs.
  [5, 0, 0, 1.12, 1, 2.55, 0],
  [-6, 0, 1, 0.45, 0, 1.2, 2, 3.1, 0, 3.8, 1, 4.25, 2, 5.34, 3, 6.75, 0, 7.31, 2, 8.7, 1, 10.8, 0],
  [-68, 0, 0, 1.6, 1, 3.2, 0, 4.1, 2, 5.27, 1],
  [-130, 0, 0, 2.58, 0, 3.7, 1],
  [-184, 0, 1, 1.46, 0, 2.63, 2, 4.05, 1],
  [-245, 0, 0, 1.2, 1, 2.83, 0],
  [-300, 0, 2, 0.75, 0, 3.27, 1],
  [-357, 0, 0],
]
const grid = packs.flatMap(([leader, ...entries], pack) =>
  Array.from({ length: entries.length / 2 }, (_, i) => ({
    station: leader - entries[2 * i],
    lane: entries[2 * i + 1],
    pack,
  })),
)

function slot(index: number, t: number) {
  const { station, lane, pack } = grid[index]
  // A small surge by a whole file facilitates real passes. Isolated rider
  // jitter stays below the minimum wheel-to-wheel clearance in that file.
  const shift = 1.28 * Math.sin(t * 0.4 + lane * 2.52 + pack * 3.1) + 0.207 * Math.sin(t * 0.82 + index * 9.77)
  const cruise = t * 10.51 + 1.89 * Math.sin(t * 0.25 + pack * 1.34) + 3.4 * Math.sin(t * 0.162 + pack * 0.481)
  const s = station + cruise + shift
  const width =
    40.63 + 1.068 * lane + 0.139 * Math.sin(t * 0.93 + index * 2.77) + 0.128 * Math.sin(t * 0.43 + pack)
  const p = route(s, width)
  const steering = 0.0124 * Math.cos(t * 0.93 + index * 2.77) + 0.0052 * Math.cos(t * 0.43 + pack)
  p.yaw -= steering
  return { ...p, width, station: s }
}

// Batches contain only visible riders. Every moving component shares its
// geometry across all 33 teams, including the crank and spinning wheels.
function builder() {
  const pieces: T.BufferGeometry[] = []
  const up = new V(0, 1, 0)
  function add(g: T.BufferGeometry, c: number) {
    const rgb = new Float32Array(3 * g.attributes.position.count)
    const color = new T.Color(c)
    for (let i = 0; i < rgb.length; i += 3) color.toArray(rgb, i)
    g.setAttribute('color', new T.BufferAttribute(rgb, 3))
    pieces.push(g)
  }
  function bar(a: Point, b: Point, r: number, c: number, n = 8) {
    const v = new V(...b).sub(new V(...a))
    const g = new T.CylinderGeometry(r, r, v.length(), n, 1, true)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up, v.normalize()))
    add(g.translate((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5), c)
  }
  function hoop(y: number, z: number, r: number, w: number, c: number, n = 40, m = 7, x = 0) {
    add(new T.TorusGeometry(r, w, m, n).rotateY(pi / 2).translate(x, y, z), c)
  }
  function braid(points: Point[], r: number, c: number, n = 14) {
    const curve = new T.CatmullRomCurve3(points.map((p) => new V(...p)))
    add(new T.TubeGeometry(curve, n, r, 7, false), c)
  }
  return { add, bar, hoop, braid, end: () => mergeGeometries(pieces) }
}

const black = 0x1b191c,
  chrome = 0xc5c9d4
function wheel() {
  const g = builder()
  g.hoop(0, 0, 0.327, 0.016, black, 48, 9)
  g.hoop(0, 0, 0.317, 0.007, 0x935735, 48, 6)
  g.hoop(0, 0, 0.305, 0.01, 0x373335, 48, 7)
  g.bar([-0.06, 0, 0], [0.06, 0, 0], 0.015, chrome)
  for (let i = 0; i < 32; i++) {
    const a = (i * tau) / 32
    g.bar(
      [0.037 * (i % 2 ? 1 : -1), 0.017 * Math.cos(a + 0.43), 0.017 * Math.sin(a + 0.43)],
      [0, 0.303 * Math.cos(a), 0.303 * Math.sin(a)],
      0.00115,
      chrome,
      4,
    )
  }
  return g.end()
}
function crank() {
  const g = builder()
  g.hoop(0, 0, 0.086, 0.007, chrome, 28, 7, -0.066)
  for (let i = 0; i < 5; i++) {
    const a = (i * tau) / 5
    g.bar([-0.066, 0, 0], [-0.066, 0.087 * Math.cos(a), 0.087 * Math.sin(a)], 0.007, chrome)
  }
  for (const s of [-1, 1]) {
    g.bar([s * 0.074, 0, 0], [s * 0.106, s * 0.164, 0], 0.014, black)
    g.bar([s * 0.1, s * 0.164, 0], [s * 0.171, s * 0.164, 0], 0.014, dark)
  }
  return g.end()
}
function frame(near: boolean) {
  const g = builder(),
    hub: Point = [0, 0.293, 0],
    seat: Point = [0, 0.79, -0.134],
    stem: Point = [0, 0.792, 0.396]
  const stripe = [dark, red, yellow, 0x16823d, 0x1369af, white]
  function tube(a: Point, b: Point, r: number, split: number) {
    if (!near) {
      g.bar(a, b, r, white, 5)
      return
    }
    const lengths = [0, split, split + 0.028, split + 0.056, split + 0.084, split + 0.112, 1]
    const at = (t: number): Point => [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t,
    ]
    stripe.forEach((c, j) => g.bar(at(lengths[j]), at(lengths[j + 1]), r, c, 10))
  }
  tube(hub, seat, 0.016, 0.56)
  tube(hub, [0, 0.66, 0.438], 0.017, 0.61)
  g.bar(seat, stem, 0.014, white)
  g.bar(stem, [0, 0.645, 0.444], 0.019, white)
  g.bar(seat, [0, 0.897, -0.164], 0.013, black)
  g.add(
    new T.SphereGeometry(1, near ? 16 : 7, near ? 9 : 4).scale(0.071, 0.025, 0.133).translate(0, 0.893, -0.14),
    black,
  )
  g.bar(stem, [0, 0.909, 0.362], 0.013, dark)
  g.bar([0, 0.909, 0.362], [0, 0.909, 0.48], 0.014, dark)
  g.bar([-0.19, 0.909, 0.48], [0.19, 0.909, 0.48], 0.014, black)
  for (const s of [-1, 1]) {
    const axle: Point = [s * 0.05, 0.343, -0.407]
    tube(axle, seat, 0.009, 0.57)
    g.bar(hub, axle, 0.011, dark)
    tube([s * 0.051, 0.343, 0.593], [s * 0.028, 0.669, 0.436], 0.012, 0.59)
    if (near) {
      g.braid(
        [
          [s * 0.128, 0.909, 0.48],
          [s * 0.19, 0.909, 0.496],
          [s * 0.196, 0.896, 0.55],
          [s * 0.196, 0.827, 0.574],
          [s * 0.196, 0.788, 0.532],
          [s * 0.196, 0.777, 0.42],
        ],
        0.015,
        black,
      )
      g.bar([-0.066, 0.343 + s * 0.035, -0.407], [-0.066, 0.293 + s * 0.086, 0], 0.004, black, 5)
    }
  }
  if (near) g.hoop(0.343, -0.407, 0.035, 0.008, dark, 20, 6, -0.066)
  else {
    g.hoop(0.343, -0.407, 0.323, 0.021, dark, 22, 4)
    g.hoop(0.343, 0.593, 0.323, 0.021, dark, 22, 4)
    g.bar([-0.074, 0.293, 0], [0.074, 0.293, 0], 0.038, dark, 6)
  }
  return g.end()
}
function helmet(near: boolean) {
  const g = builder()
  // Open the shell at the brow. Vent shadows follow the curvature of
  // the crown and the chin straps sit behind the tinted wraparound lens.
  const cap = new T.SphereGeometry(1, near ? 28 : 14, near ? 14 : 6, 0, tau, 0, pi * 0.56)
  cap.scale(0.101, 0.094, 0.146).rotateX(-0.11).translate(0, 0.095, -0.019)
  g.add(cap, 0xffffff)
  g.add(new T.SphereGeometry(1, 16, 6).scale(0.078, 0.032, 0.016).translate(0, 0.046, 0.106), 0x222133)
  if (near) {
    for (const s of [-1, 1]) {
      g.braid(
        [
          [s * 0.073, 0.097, 0.039],
          [s * 0.085, 0.023, 0.025],
          [s * 0.063, -0.033, 0.031],
          [s * 0.031, -0.062, 0.066],
          [0, -0.064, 0.074],
        ],
        0.0053,
        black,
      )
      g.bar([s * 0.078, 0.086, -0.071], [s * 0.081, 0.016, 0.024], 0.0044, black)
      g.bar([s * 0.064, 0.063, 0.105], [s * 0.081, 0.04, -0.039], 0.0048, dark)
      for (const q of [0.24, 0.59]) {
        const points: Point[] = []
        for (let j = 0; j < 13; j++) {
          const a = -1.3 + j * 0.212,
            r = Math.sqrt(1 - q * q)
          const y = 0.094 * r * Math.cos(a),
            z = 0.146 * r * Math.sin(a)
          points.push([
            s * q * 0.101,
            0.095 + y * Math.cos(0.11) + z * Math.sin(0.11),
            -0.019 + z * Math.cos(0.11) - y * Math.sin(0.11),
          ])
        }
        g.braid(points, 0.0065, 0x272633)
      }
    }
  }
  return g.end()
}

// The authored jersey is blue. Neutralize only the blue fabric and tint
// those vertices for each team. Keep a single 1K albedo and normal map.
function uniform(model: T.Group) {
  const mesh = model.getObjectByProperty('isSkinnedMesh', true) as T.SkinnedMesh
  const { geometry, cloth } = person(mesh)
  const mat = (mesh.material as T.MeshStandardMaterial).clone()
  const canvas = document.createElement('canvas')
  const w = (canvas.width = canvas.height = 1024)
  const c = canvas.getContext('2d')!
  c.drawImage(mat.map!.image as CanvasImageSource, 0, 0, w, w)
  const atlas = c.getImageData(0, 0, w, w)
  const data = atlas.data
  const blue = new Uint8Array(w * w)
  for (let i = 0; i < blue.length; i++)
    if (cloth[i] && data[i * 4 + 2] - data[i * 4] > 44 && data[i * 4 + 2] - data[i * 4 + 1] > 33) {
      blue[i] = 1
      const shade = data[4 * i + 2] * 1.5
      data[4 * i] = data[4 * i + 1] = data[4 * i + 2] = shade
    }
  c.putImageData(atlas, 0, 0)
  mat.map = new T.CanvasTexture(canvas)
  mat.map.flipY = false
  mat.map.colorSpace = T.SRGBColorSpace
  mat.map.anisotropy = 4
  mat.roughnessMap = null
  mat.roughness = 0.75
  mat.vertexColors = true
  mat.normalScale.setScalar(0.42)
  const { position, uv, color } = geometry.attributes
  const xy = new Float32Array(position.count * 3),
    types = new Uint8Array(position.count)
  const v = new V()
  for (let i = 0; i < position.count; i++) {
    const p = clamp(Math.floor(uv.getX(i) * w), 0, w - 1) + clamp(Math.floor(uv.getY(i) * w), 0, w - 1) * w
    types[i] = blue[p] ? 1 : data[4 * p] > data[4 * p + 2] * 1.3 ? 2 : 0
    v.fromBufferAttribute(position, i).toArray(xy, 3 * i)
  }
  const original = geometry.index!
  let compact = original
  if (MeshoptSimplifier.supported) {
    const [indices] = MeshoptSimplifier.simplify(new Uint32Array(original.array), xy, 3, 9000, 0.025, [
      'Permissive',
    ])
    compact = new T.BufferAttribute(new Uint16Array(indices), 1)
  }
  return (skin: T.SkinnedMesh, index: number) => {
    const tint = new T.Color(kits[index])
    const shade = [0.92, 0.81, 1, 0.94, 0.72, 1, 0.68, 0.94, 0.86, 0.44, 0.96, 0.8][index % 12]
    const colors = color.clone()
    for (let j = 0; j < types.length; j++) {
      if (types[j] === 1) colors.setXYZ(j, tint.r, tint.g, tint.b)
      else if (types[j] === 2)
        colors.setXYZ(j, colors.getX(j) * shade, colors.getY(j) * shade ** 1.17, colors.getZ(j) * shade ** 1.28)
    }
    function make(indices: T.BufferAttribute) {
      const g = new T.BufferGeometry()
      for (const [key, attr] of Object.entries(geometry.attributes)) g.setAttribute(key, attr)
      g.setAttribute('color', colors)
      g.setIndex(indices)
      return g
    }
    const near = make(original),
      far = make(compact)
    skin.material = mat
    skin.frustumCulled = false
    skin.receiveShadow = true
    skin.geometry = near
    return (close: boolean) => {
      skin.geometry = close ? near : far
    }
  }
}

function panels(group: T.Group, n: number) {
  const sheet = document.createElement('canvas')
  sheet.width = sheet.height = 1024
  const c = sheet.getContext('2d')!
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  for (let i = 0; i < n; i++) {
    const x = (i % 8) * 128,
      y = Math.floor(i / 8) * 128
    c.fillStyle = '#f8f6ec'
    c.fillRect(x, y, 128, 128)
    c.fillStyle = '#92132a'
    c.font = 'bold 17px Helvetica'
    c.fillText('LITTLE 500', x + 64, y + 19)
    c.fillStyle = '#16161b'
    c.font = 'bold 84px Helvetica'
    c.fillText(String(i + 1), x + 64, y + 80)
  }
  const tex = new T.CanvasTexture(sheet)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  const g = new T.BufferGeometry()
  const p = new T.BufferAttribute(new Float32Array(36 * n), 3)
  const uv = new T.BufferAttribute(new Float32Array(24 * n), 2)
  const indices: number[] = []
  for (let i = 0; i < n * 3; i++) {
    const k = 4 * i
    indices.push(k, k + 1, k + 2, k, k + 2, k + 3)
    const id = Math.floor(i / 3),
      x = id % 8,
      y = Math.floor(id / 8)
    for (let j = 0; j < 4; j++)
      uv.setXY(k + j, (x + [0.02, 0.98, 0.98, 0.02][j]) / 8, 1 - (y + (j > 1 ? 0.02 : 0.98)) / 8)
  }
  g.setAttribute('position', p)
  g.setAttribute('uv', uv)
  g.setIndex(indices)
  const mesh = new T.Mesh(g, new T.MeshStandardMaterial({ map: tex, roughness: 0.8, side: T.DoubleSide }))
  mesh.frustumCulled = false
  group.add(mesh)
  const v = new V()
  return (i: number, bike: T.Matrix4, back: T.Matrix4, visible: boolean) => {
    for (let j = 0; j < 4; j++) {
      const u = [-1, 1, 1, -1][j],
        h = j > 1 ? 1 : -1
      for (const s of [-1, 1]) {
        v.set(0.019 * s, 0.715 + 0.042 * h, 0.229 - u * s * 0.078).applyMatrix4(bike)
        if (!visible) v.set(0, 0, 0)
        p.setXYZ(i * 12 + j + (s > 0 ? 0 : 4), v.x, v.y, v.z)
      }
      v.set(-u * 0.087, 0.025 + 0.065 * h, -0.0965).applyMatrix4(back)
      if (!visible) v.set(0, 0, 0)
      p.setXYZ(i * 12 + j + 8, v.x, v.y, v.z)
    }
    p.needsUpdate = true
  }
}

// Preproject the silhouette at several headings and crank positions, leaving
// the cached campus sun shadow untouched while all 33 cycles move.
function shadows(group: T.Group, n: number) {
  const sheet = document.createElement('canvas')
  const size = 96,
    angles = 20,
    steps = 6,
    span = 5.85
  sheet.width = angles * size
  sheet.height = steps * size
  const c = sheet.getContext('2d')!
  c.strokeStyle = '#fff'
  c.lineCap = 'round'
  c.lineJoin = 'round'
  let lastSun = Infinity
  const map = new T.CanvasTexture(sheet)
  function project() {
    const [sx, sy, sz] = sunPosition
    lastSun = sx
    const dx = (Math.cos(trackAngle) * sx - Math.sin(trackAngle) * sz) / sy,
      dz = (Math.sin(trackAngle) * sx + Math.cos(trackAngle) * sz) / sy
    c.resetTransform()
    c.clearRect(0, 0, sheet.width, sheet.height)
    for (let i = 0; i < angles; i++)
      for (let j = 0; j < steps; j++) {
        const a = (i * tau) / angles,
          f = (j * tau) / steps
        c.setTransform(size / span, 0, 0, size / span, (i + 0.5) * size, (j + 0.5) * size)
        function line(r: number, ...pts: Point[]) {
          c.lineWidth = r
          c.beginPath()
          for (const [x, y, z] of pts)
            c.lineTo(x * Math.cos(a) + z * Math.sin(a) - y * dx, -x * Math.sin(a) + z * Math.cos(a) - y * dz)
          c.stroke()
        }
        for (const z of [-0.407, 0.593]) {
          const pts: Point[] = []
          for (let k = 0; k <= 28; k++)
            pts.push([0, 0.343 + 0.334 * Math.sin((k * tau) / 28), z + 0.334 * Math.cos((k * tau) / 28)])
          line(0.032, ...pts)
          line(0.034, [0, 0.342, z], [0, 0.294, 0])
          line(0.035, [0, 0.342, z], [0, 0.91, z * 0.65])
          line(0.12, [0, 0, z - 0.129], [0, 0, z + 0.129])
        }
        line(0.36, [0, 0.986, -0.13], [0, 1.324, 0.245])
        line(0.233, [0, 1.43, 0.312], [0, 1.465, 0.395])
        for (const s of [-1, 1]) {
          line(
            0.139,
            [s * 0.1, 0.914, -0.127],
            [s * 0.142, 0.616 + Math.cos(f) * s * 0.079, 0.166 + Math.sin(f) * s * 0.064],
          )
          line(
            0.092,
            [s * 0.142, 0.616 + Math.cos(f) * s * 0.079, 0.166 + Math.sin(f) * s * 0.064],
            [s * 0.11, 0.39 + Math.cos(f) * s * 0.164, -0.105 + Math.sin(f) * s * 0.164],
          )
          line(0.095, [s * 0.151, 1.317, 0.224], [s * 0.21, 1.114, 0.289], [s * 0.187, 0.941, 0.491])
        }
      }
    map.needsUpdate = true
  }
  const material = new T.MeshBasicMaterial({
    map,
    color: 0x1b1311,
    opacity: 0.48,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2,
  })
  const pool = Array.from({ length: n }, () => {
    const g = new T.PlaneGeometry(span, span).rotateX(-pi / 2)
    const mesh = new T.Mesh(g, material)
    group.add(mesh)
    return mesh
  })
  return (index: number, visible: boolean, x: number, z: number, yaw: number, phase: number) => {
    if (visible && lastSun !== sunPosition[0]) project()
    const mesh = pool[index]
    mesh.visible = visible
    if (!visible) return
    const a = T.MathUtils.euclideanModulo(Math.round((angles * yaw) / tau), angles)
    const f = T.MathUtils.euclideanModulo(Math.round((steps * phase) / tau), steps)
    const uv = mesh.geometry.attributes.uv
    for (let k = 0; k < 4; k++) uv.setXY(k, (a + (k % 2)) / angles, 1 - (f + (k > 1 ? 1 : 0)) / steps)
    uv.needsUpdate = true
    mesh.position.set(x, 0.071, z)
  }
}

function batch(group: T.Group, geom: T.BufferGeometry, material: T.Material, n: number) {
  const mesh = new T.InstancedMesh(geom, material, n)
  mesh.frustumCulled = false
  mesh.receiveShadow = true
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  group.add(mesh)
  let count = 0
  return {
    put(matrix: T.Matrix4, color?: T.Color) {
      mesh.setMatrixAt(count, matrix)
      if (color) mesh.setColorAt(count, color)
      count++
    },
    finish() {
      mesh.count = count
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      count = 0
    },
  }
}

function peloton(parent: T.Group, source: T.Group) {
  const group = new T.Group()
  group.name = 'Little 500 · 33 teams'
  const n = grid.length
  const steel = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.49, metalness: 0.32 })
  const coat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.36 })
  const bikes = batch(group, frame(true), steel, n),
    distant = batch(group, frame(false), steel, n)
  const wheels = batch(group, wheel(), steel, 2 * n),
    pedals = batch(group, crank(), steel, n)
  const helmetsNear = batch(group, helmet(true), coat, n),
    helmetsFar = batch(group, helmet(false), coat, n)
  const batches = [bikes, distant, wheels, pedals, helmetsNear, helmetsFar]
  const plate = panels(group, n),
    shade = shadows(group, n)
  const color = uniform(source)
  const rigs = grid.map((_, index) => {
    const rider = clone(source)
    const skin = rider.getObjectByProperty('isSkinnedMesh', true) as T.SkinnedMesh
    const quality = color(skin, index)
    const animate = fit(rider)
    const actor = new T.Group()
    actor.name = 'Team ' + String(index + 1)
    actor.add(rider)
    group.add(actor)
    const head = rider.getObjectByName('head')!,
      chest = rider.getObjectByName('chest')!,
      hips = rider.getObjectByName('hips')!
    const neutral = head.quaternion.clone()
    const tint = new T.Color(helmets[index % helmets.length])
    return {
      actor,
      animate,
      quality,
      head,
      chest,
      hips,
      neutral,
      tint,
      distance: index * 0.916,
      last: slot(index, 0).station,
    }
  })
  const sphere = new T.Sphere(new V(), 1.64),
    frustum = new T.Frustum()
  const move = new T.Matrix4(),
    view = new T.Matrix4(),
    turn = new T.Quaternion(),
    pose = new T.Euler()
  let time = 0,
    previous: Sprint | undefined
  parent.add(group)
  return (dt: number, camera: T.PerspectiveCamera, ride?: Sprint) => {
    time += dt
    group.updateWorldMatrix(true, false)
    view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(view, camera.coordinateSystem)
    for (const [i, rig] of rigs.entries()) {
      const { actor, animate, quality, head, chest, hips, neutral, tint } = rig
      const bike = ride?.field[i]
      const p = bike
        ? { ...route(bike.station, bike.width), station: bike.station, width: bike.width }
        : slot(i, time)
      if (bike) p.yaw -= Math.atan2(bike.lateral, Math.max(4, bike.speed))
      const travel = previous !== ride ? 0 : (p.station - rig.last) * (1 + (p.width / radius - 1) * p.bend)
      rig.distance += travel
      rig.last = p.station
      const speed = bike?.speed ?? (dt > 0 ? travel / dt : 10.5)
      const theta = rig.distance / tire,
        phase = (theta * 18) / 46
      sphere.center.set(p.x, 0.84, p.z).applyMatrix4(group.matrixWorld)
      const distance = sphere.center.distanceToSquared(camera.position)
      actor.visible = distance < 196 ** 2 && frustum.intersectsSphere(sphere)
      const close = actor.visible && distance < 26 ** 2
      shade(i, actor.visible && distance < 96 ** 2, p.x, p.z, p.yaw, phase)
      if (!actor.visible) {
        plate(i, actor.matrix, actor.matrix, false)
        continue
      }
      actor.position.set(p.x, 0.065, p.z)
      const bank = Math.atan((speed * speed) / (9.81 * p.width)) * p.bend
      actor.rotation.set(0, p.yaw, -bank + 0.023 * Math.sin(phase - 0.33), 'YXZ')
      hips.position.x = 0.009 * Math.sin(phase + 0.18)
      hips.position.y = 0.985 + 0.003 * Math.cos(phase * 2)
      head.quaternion
        .copy(neutral)
        .multiply(
          turn.setFromEuler(
            pose.set(0.027 * Math.sin(2 * phase), 0.061 * Math.sin(time * 1.6 + i) + bank * 0.313, bank * 0.52),
          ),
        )
      quality(close)
      animate(phase)
      actor.updateMatrix()
      // Keep all instances in track coordinates, even when the stadium is rotated.
      actor.matrixWorld.copy(actor.matrix)
      for (const child of actor.children) child.updateMatrixWorld(true)
      plate(i, actor.matrix, chest.matrixWorld, close)
      if (close) {
        bikes.put(actor.matrix)
        for (const z of [-0.407, 0.593])
          wheels.put(move.makeRotationX(theta).setPosition(0, 0.343, z).premultiply(actor.matrix))
        pedals.put(move.makeRotationX(phase).setPosition(0, 0.293, 0).premultiply(actor.matrix))
        helmetsNear.put(head.matrixWorld, tint)
      } else {
        distant.put(actor.matrix)
        helmetsFar.put(head.matrixWorld, tint)
      }
    }
    previous = ride
    for (const m of batches) m.finish()
  }
}

export function race(group: T.Group, status: (ready: boolean) => void) {
  let tick: ReturnType<typeof peloton> | undefined
  void Promise.all([new GLTFLoader().loadAsync('/life/cyclist.glb'), MeshoptSimplifier.ready])
    .then(([gltf]) => {
      tick = peloton(group, gltf.scene)
      status(true)
    })
    .catch((err) => {
      status(false)
      console.warn('Unable to load the Little 500 field', err)
    })
  return (dt: number, camera: T.PerspectiveCamera, ride?: Sprint) => tick?.(dt, camera, ride)
}
