import * as T from 'three/webgpu'
import { level, clamp, smooth } from './site'
import { parts } from './streetParts'
import type { Stop } from './vehicleRoutes'

// Flat launch patch north of the meadow path, away from the picnic blankets.
export const balloonView = [96.5, -176.2, 39, 22]
const home: [number, number] = [111, -194]
export const atBalloon = (x: number, z: number) => Math.hypot(x - home[0], z - home[1]) < 25
const exit: Stop['exit'] = [103, -185, 42, 25]
export const flights: Stop[] = [
  {
    name: 'Old Crescent',
    via: 'Sample Gates · Kirkwood · Square',
    path: [
      home,
      [67, -40],
      [-67, 52],
      [-402, 72],
      [-707, 56],
      [-837, -65],
      [-705, -211],
      [-362, -171],
      [-66, -146],
      home,
    ],
    exit,
  },
  {
    name: 'Arts & music',
    via: 'IMU · Showalter · Jacobs',
    path: [home, [303, -269], [586, -297], [784, -230], [940, -52], [865, 162], [564, 148], [235, 31], home],
    exit,
  },
  {
    name: 'Game day',
    via: 'Memorial Stadium · Assembly Hall · Little 500',
    path: [
      home,
      [-50, -557],
      [-97, -1330],
      [66, -1663],
      [386, -1661],
      [749, -1530],
      [1012, -1630],
      [1121, -1501],
      [841, -726],
      [568, -494],
      home,
    ],
    exit,
  },
  {
    name: 'Campus circuit',
    via: 'Luddy · Kelley · Arboretum · Wells',
    path: [
      home,
      [113, -373],
      [245, -648],
      [475, -672],
      [760, -639],
      [981, -498],
      [907, -293],
      [478, -323],
      home,
    ],
    exit,
  },
]

// Tailored gores bow out between vertical load tapes. The fabric has tighter
// gathers toward the throat and crown, with two rows of racing checks.
function envelope() {
  const shape = new T.SplineCurve(
    [
      [1.27, 3.78],
      [1.53, 5],
      [3.14, 7.21],
      [5.9, 10.3],
      [7.63, 13.3],
      [8.25, 16.5],
      [7.77, 19.3],
      [6.35, 21.5],
      [4.08, 23.27],
      [1.73, 24.04],
      [0, 24.08],
    ].map(([r, h]) => new T.Vector2(r, h)),
  )
  const grid = 20 * 6,
    rows = 64,
    p: number[] = [],
    uv: number[] = [],
    ids: number[] = []
  for (let j = 0; j <= rows; j++) {
    const { x: r, y } = shape.getPoint(j / rows)
    for (let i = 0; i <= grid; i++) {
      const a = (i / grid) * Math.PI * 2
      const radius = r * (1 + 0.023 * Math.sin((Math.PI * (i % 6)) / 6) ** 0.64)
      p.push(radius * Math.sin(a), y, radius * Math.cos(a))
      uv.push(i / grid, j / rows)
      const k = j * (grid + 1) + i
      if (i < grid && j < rows) ids.push(k, k + 1, k + grid + 1, k + 1, k + grid + 2, k + grid + 1)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(ids)
  g.computeVertexNormals()
  const canvas = document.createElement('canvas')
  canvas.width = 1600
  canvas.height = 768
  const ctx = canvas.getContext('2d')!
  for (let i = 0; i < 20; i++) {
    const a = i * 80
    ctx.fillStyle = ['#951327', '#b31327', '#fff0ca', '#c0182a', '#92132a'][i % 5]
    ctx.fillRect(a, 0, 80, 768)
    ctx.fillStyle = '#871025'
    ctx.fillRect(a, 0, 80, 119)
    ctx.fillRect(a, 588, 80, 180)
    ctx.fillStyle = '#3e2021'
    ctx.fillRect(a, 715, 80, 53)
    ctx.fillStyle = '#ecb04c'
    for (const y of [110, 302, 432, 590, 712]) ctx.fillRect(a, y, 80, 7)
    for (let j = 0; j < 2; j++) {
      ctx.fillStyle = (i + j) % 2 ? '#fff4d9' : '#961127'
      ctx.fillRect(a, 309 + j * 62, 80, 62)
    }
    const seam = ctx.createLinearGradient(a, 0, a + 80, 0)
    for (const [v, c] of [
      [0, '#370c1666'],
      [0.11, '#35070f11'],
      [0.62, '#fff7ca10'],
      [1, '#3c0d1850'],
    ] as const)
      seam.addColorStop(v, c)
    ctx.fillStyle = seam
    ctx.fillRect(a, 0, 80, 768)
    ctx.fillStyle = '#fffadc57'
    ctx.fillRect(a + 2, 0, 1, 768)
  }
  for (let i = 0; i < 768; i += 24) {
    ctx.fillStyle = '#2b0c141f'
    ctx.fillRect(0, i, 1600, 1)
    ctx.fillStyle = '#ffefdb18'
    ctx.fillRect(0, i + 1, 1600, 1)
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const mesh = new T.Mesh(
    g,
    new T.MeshStandardMaterial({
      map,
      emissiveMap: map,
      emissive: 0x656161,
      side: T.DoubleSide,
      roughness: 0.93,
    }),
  )
  return mesh
}

function build() {
  const root = new T.Group()
  root.name = 'Dunn Meadow · Hot air balloon'
  const silk = envelope()
  root.add(silk)
  const basket = parts(root, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 }))
  const leather = 0x542819,
    brass = 0xcb924b,
    steel = 0x615c58
  basket.box(0x523425, 0, 0.085, 0, 1.86, 0.16, 1.62, 0.045)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 19; i++) {
      const y = 0.146 + i * 0.044
      const c = [0xaf6b39, 0xc48548, 0xd7a568, 0xbc7f4a, 0xcb904d][i % 5]
      basket.box(c, 0, y, s * 0.736, 1.81, 0.045, 0.117)
      basket.box(c, s * 0.848, y, 0, 0.117, 0.045, 1.51)
    }
    for (let i = -4; i <= 4; i++) {
      basket.box(0x916037, i * 0.2, 0.53, s * 0.74, 0.031, 0.84, 0.124)
      basket.box(0x916037, s * 0.85, 0.53, i * 0.175, 0.124, 0.84, 0.031)
    }
    for (const y of [0.17, 0.93]) {
      basket.box(leather, 0, y, s * 0.744, 1.86, 0.135, 0.157, 0.053)
      basket.box(leather, s * 0.855, y, 0, 0.157, 0.135, 1.52, 0.053)
    }
    for (const t of [-1, 1]) {
      const x = s * 0.81,
        z = t * 0.701
      basket.rail([x, 0.13, z], [x, 2.43, z], 0.039, steel)
      basket.rail([x, 0.94, z], [x, 2.23, z], 0.057, leather)
      basket.rail([x, 2.34, z], [0, 2.46, 0], 0.023, steel)
      for (const d of [-0.15, 0.15])
        basket.rail([x, 2.18, z], [s * (0.95 + d), 3.82, t * (0.85 - d)], 0.013, 0x342b26)
      for (const h of [0.98, 1.07, 2.15]) basket.rail([x, h, z], [x, h + 0.032, z], 0.061, brass)
    }
    const x = 0.178 * s
    basket.rail([x, 2.38, 0], [x, 2.69, 0], 0.14, steel)
    for (let i = 0; i < 6; i++) basket.rail([x, 2.49 + i * 0.044, 0], [x, 2.511 + i * 0.044, 0], 0.164, brass)
  }
  basket.add(new T.TorusGeometry(1.275, 0.035, 6, 60).rotateX(Math.PI / 2).translate(0, 3.8, 0), steel)
  const gondola = basket.done()
  const flame = new T.Mesh(new T.ConeGeometry(0.24, 1.32, 14), new T.MeshBasicMaterial({ color: 0xffc33e }))
  root.add(flame)
  return { root, silk, flame, gondola }
}

export function balloon(scene: T.Scene) {
  let model: ReturnType<typeof build> | undefined,
    time = 0
  const ground = level(...home) + 0.013
  function show(x: number, z: number, y: number, yaw: number, dt: number, flying: boolean) {
    if (!model) {
      model = build()
      scene.add(model.root)
    }
    const { root, silk, flame, gondola } = model
    time += dt
    root.visible = true
    root.position.set(x, y, z)
    root.rotation.y = -yaw
    silk.rotation.z = 0.009 * Math.sin(time * 0.65)
    const burn = flying && (y < ground + 47 || Math.sin(time * 0.83) > 0.62)
    flame.visible = burn
    flame.scale.y = 0.85 + 0.15 * Math.sin(time * 24)
    flame.position.set(0, 2.74 + 0.67 * flame.scale.y, 0)
    silk.material.emissiveIntensity = burn ? 1.65 : 1
    gondola.visible = true
  }
  function idle(cam: T.Camera, dt: number) {
    const d = Math.hypot(cam.position.x - home[0], cam.position.z - home[1])
    if (d > 288) {
      if (model) model.root.visible = false
      return
    }
    show(home[0], home[1], ground, 0, dt, false)
    model!.gondola.visible = d < 109
  }
  function launch(stop: Stop) {
    const arc = new T.CatmullRomCurve3(stop.path.map(([x, z]) => new T.Vector3(x, 0, z)))
    arc.arcLengthDivisions = 768
    const distance = arc.getLength()
    const takeoff = 11,
      travel = distance / 13.5,
      duration = takeoff * 2 + travel
    const point = new T.Vector3(),
      forward = new T.Vector3()
    // Smooth out terrain relief over ~100 m. Clearance is maintained above
    // tree crowns, the stadium floodlights and the downtown roofline.
    const heights = arc.getSpacedPoints(Math.ceil(distance / 48)).map((p) => level(p.x, p.z))
    const profile = new T.SplineCurve(
      heights.map((_, i) => {
        const zone = heights.slice(Math.max(0, i - 2), i + 3)
        return new T.Vector2(i, Math.max(...zone) + 60)
      }),
    )
    function sample(t: number, camera: T.Camera, look: number, pitch: number, dt: number) {
      const lift = smooth(Math.min(t, duration - t) / takeoff)
      const u = clamp((t - takeoff) / travel, 0, 1)
      // Ramp horizontal velocity at each end without changing cruise time.
      const ramp = 3 / travel
      const v =
        (u < ramp
          ? (u * u) / (2 * ramp)
          : u > 1 - ramp
            ? 1 - ramp - (1 - u) ** 2 / (2 * ramp)
            : u - ramp * 0.5) /
        (1 - ramp)
      arc.getPointAt(v, point)
      arc.getTangentAt(v, forward)
      const yaw = Math.atan2(forward.x, -forward.z),
        heading = yaw + look
      const y = ground + (profile.getPoint(v).y - ground) * lift
      show(point.x, point.z, y, yaw, dt, true)
      const tilt = clamp(pitch - 0.42 * lift, -1.31, 1.35)
      // Lean toward the edge only when the passenger looks straight down.
      const lean = 0.04 + 0.57 * smooth((-tilt - 0.54) / 0.58)
      camera.position.set(point.x + Math.sin(heading) * lean, y + 1.798, point.z - Math.cos(heading) * lean)
      camera.rotation.set(tilt, -heading, 0, 'YXZ')
      const altitude = Math.max(0, Math.round(y - level(point.x, point.z)))
      return { x: point.x, z: point.z, heading, pitch: tilt, altitude }
    }
    return { duration, sample, descent: duration - takeoff }
  }
  return { idle, launch }
}
