import * as T from 'three/webgpu'
import { cameraPosition, positionWorld, texture, smoothstep, vec2 } from 'three/tsl'
import { trident } from './arenaFloor'
import { RoomKit, paint, finish, glowing, wood, rug, seeded } from './campusFurniture'
import { rack } from './tenPin'
import { bowling } from './bowling'

const pi = Math.PI
const width = 1.68
const line = -4.55
const left = -9.92,
  right = 11.6,
  back = 4.6
const crimson = 0x9b2130
const ivory = 0xf3eee3

// Reflected pinsetters on the varnished maple. Intersect the camera's reflected
// eye ray with the actual masking wall so the tridents move with the viewer.
// The hall may sit translated inside a larger scene: (ox, oz) is its origin.
function maple(mask: T.CanvasTexture, ox: number, oz: number) {
  const finish = wood(0xedbe80, 13, 0.31, 3, 7)
  const m = new T.MeshStandardNodeMaterial()
  m.map = finish.map
  m.color.copy(finish.color)
  m.roughness = 0.34
  const ray = positionWorld.sub(cameraPosition)
  const t = positionWorld.z.sub(oz).add(23.89).div(ray.z.negate().max(0.01))
  const x = positionWorld.x.sub(ox).add(ray.x.mul(t))
  const y = cameraPosition.y.mul(t)
  const coords = vec2(
    x
      .add(width * 0.5)
      .div(width * 2)
      .fract(),
    y.sub(0.61).div(2.42),
  )
  const reflect = texture(mask, coords)
  const blend = smoothstep(0.5, 1, y)
    .mul(smoothstep(2.8, 3.2, y).oneMinus())
    .mul(0.46)
  m.emissiveNode = reflect.rgb.mul(blend)
  return m
}

function scoreDisplay() {
  const map = paint(512, 256, () => {})
  const ctx = map.image.getContext('2d')!
  function set(totals: (number | undefined)[], frame: number, result: string) {
    const bg = ctx.createLinearGradient(0, 0, 0, 256)
    bg.addColorStop(0, '#1b2854')
    bg.addColorStop(0.65, '#6f1229')
    bg.addColorStop(1, '#190d28')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, 512, 256)
    ctx.textAlign = 'center'
    ctx.fillStyle = '#fff3e1'
    ctx.font = 'italic bold 72px Georgia'
    ctx.fillText('Indiana', 256, 84)
    ctx.font = 'bold 19px Arial'
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i + 1 === frame ? '#e3ae4b' : '#222d58'
      ctx.fillRect(16 + 48 * i, 118, 46, 26)
      ctx.fillStyle = '#ffffff'
      ctx.fillText(String(i + 1), 39 + 48 * i, 138)
      ctx.fillText(String(totals[i] ?? '–'), 39 + 48 * i, 177)
      ctx.strokeStyle = '#d9bcb277'
      ctx.strokeRect(16 + 48 * i, 118, 48, 70)
    }
    ctx.font = 'bold 24px Arial'
    ctx.fillText(result || 'IMU    /    BOWLING & BILLIARDS', 256, 233, 485)
    map.needsUpdate = true
  }
  set([], 0, '')
  return { mat: new T.MeshBasicMaterial({ map }), set }
}

function pairReturn(k: RoomKit, x: number, display: T.Material, rand: () => number) {
  const { black, silver } = k
  const red = 0x8d1321
  k.box(black, x, 0.1, -0.39, 0.47, 0.18, 1.87, 0.07)
  k.box(red, x, 0.255, -0.39, 0.51, 0.16, 1.93, 0.076)
  k.box(black, x, 0.336, -0.5, 0.486, 0.07, 1.61, 0.033)
  k.box(black, x, 0.48, -1.62, 0.53, 0.82, 0.92, 0.21)
  k.box(0x49443d, x, 0.51, -1.62, 0.46, 0.72, 0.87, 0.18)
  k.label('IMU', x, 0.742, -1.14, 0.182, 0.087, 0, '#26252a', '#f0ece7', 'bold 61px Arial')
  k.bar(0x100e0f, [x, 0.55, -1.21], [x, 0.55, -1.136], 0.17, 0.16, 32)
  for (const s of [-1, 1]) {
    k.bar(silver, [x + 0.148 * s, 0.39, -1.3], [x + 0.148 * s, 0.39, 0.29], 0.018)
    k.box(black, x + s * 0.128, 2.81, -3.68, 0.036, 0.65, 0.04)
  }
  for (let i = 0; i < 4; i++) {
    const y = 0.458,
      z = -0.895 + i * 0.252
    const color = [0x254777, 0x871931, 0x192225, 0x178174, 0x5d3c85][Math.floor(rand() * 5)]
    k.add(new T.SphereGeometry(0.109, 22, 14), color, x, y, z)
    for (const [dx, dz] of [
      [-0.027, 0.019],
      [0.027, 0.013],
      [0.006, -0.054],
    ])
      k.add(new T.SphereGeometry(0.012, 9, 6), 0x120c0f, x + dx, y + 0.098, z + dz)
  }
  k.bar(silver, [x, 0.01, 0.89], [x, 0.91, 0.89], 0.043)
  k.box(black, x, 0.06, 0.89, 0.42, 0.07, 0.33, 0.03)
  k.box(black, x, 0.93, 0.89, 0.48, 0.295, 0.057, 0.015, 0, -0.67)
  k.flat(display, x, 0.952, 0.919, 0.441, 0.252, 0, -0.67)
  k.block(x, -0.45, 0.53, 3.05)
  k.shade(x, -0.44, 1.2, 4)
}

function poolHall(k: RoomKit) {
  const { black, lamp } = k
  const rng = seeded(876)
  const walnut = wood(0x773e23, 9, 0.46, 2, 3)
  const oak = wood(0x975633, 13, 0.49, 3, 2)
  const rail = wood(0x714229, 7, 0.36)
  const felt = rug(0xeb1040, 3, 5)
  const warm = glowing(0xffbb6a, 2.2)
  const roomWidth = 10.8,
    end = 27.5
  const trim = 0x542414
  k.flat(rug(0x746456, 18, 39), 0, 0.002, 16.05, roomWidth, 22.9, 0, -pi / 2)
  k.box(walnut, 0, 4.04, 16, 10.9, 0.18, 23)
  k.box(oak, 0, 2, end, 10.9, 4, 0.15)
  k.label('IU', 0, 2, end - 0.08, 1.42, 1.6, pi)
  for (const side of [-1, 1]) {
    k.box(oak, 5.45 * side, 2, 16, 0.12, 4, 23)
    for (const h of [0.15, 0.8, 1.08, 3.08]) {
      k.box(trim, 5.347 * side, h, 16, 0.108, 0.085, 23)
      k.box(trim, 0, h, end - 0.113, 10.7, 0.076, 0.082)
    }
    for (let j = 0; j < 6; j++) {
      const z = 5.04 + j * 4.39
      k.box(trim, side * 5.27, 1.97, z, 0.21, 3.94, 0.19, 0.014)
      for (let i = 0; i < 7; i++) {
        const a = (i * pi) / 14,
          b = ((i + 1) * pi) / 14
        const point = (t: number) =>
          [side * (4 + 1.29 * Math.cos(t)), 2.58 + 1.29 * Math.sin(t), z] as [number, number, number]
        k.bar(trim, point(a), point(b), 0.101, 0.101, 8)
      }
      if (side === 1) k.box(trim, 0, 3.91, z, 10.8, 0.16, 0.2)
      if (j > 4) continue
      k.box(black, side * 5.351, 2.06, z + 1.8, 0.037, 1.28, 1.65)
      k.label(
        j % 2 ? 'INDIANA' : 'HOOSIERS',
        side * 5.327,
        2.06,
        z + 1.8,
        1.55,
        1.2,
        (-side * pi) / 2,
        '#811528',
        '#f7eacf',
        'bold 49px Georgia',
      )
      for (let i = 0; i < 5; i++) {
        const dz = z + 3.1 + i * 0.1
        k.bar(0xd29e5d, [side * 5.21, 0.47, dz], [side * 5.25, 1.91, dz], 0.009, 0.018)
      }
      for (const h of [0.44, 1.57]) k.box(trim, side * 5.21, h, z + 3.31, 0.23, 0.08, 0.69)
      if (side === 1 && j === 4) continue
      const x = 2.32 * side,
        v = z + 1.97
      k.shade(x, v, 3.6, 5.4)
      k.block(x, v, 1.57, 2.82)
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) {
          k.bar(
            rail,
            [x + 0.56 * sx, 0, v + 1.08 * sz],
            [x + 0.56 * sx, 0.58, v + 1.08 * sz],
            0.111,
            0.093,
            12,
          )
          k.box(0xbd894b, x + sx * 0.721, 0.725, v + sz * 1.341, 0.13, 0.12, 0.14, 0.045)
        }
      k.box(rail, x, 0.597, v, 1.488, 0.278, 2.766, 0.057)
      k.box(felt, x, 0.738, v, 1.355, 0.062, 2.609)
      for (const s of [-1, 1]) {
        k.box(rail, x + 0.708 * s, 0.779, v, 0.104, 0.09, 2.71, 0.018)
        k.box(rail, x, 0.779, v + 1.33 * s, 1.44, 0.09, 0.101, 0.015)
        for (const d of [-1, 0, 1]) {
          k.bar(
            black,
            [x + 0.652 * s, 0.757, v + 1.267 * d],
            [x + 0.652 * s, 0.825, v + 1.267 * d],
            0.064,
            0.055,
            20,
          )
        }
        for (let i = -3; i <= 3; i++)
          if (i) k.box(ivory, x + 0.71 * s, 0.825, v + i * 0.32, 0.011, 0.002, 0.023)
        k.bar(black, [x, 2.64, v + s * 0.54], [x, 3.93, v + s * 0.54], 0.009)
      }
      const colors = [
        0xffffff, 0x240e18, 0xf0a019, 0xfc634f, 0xa2be44, 0x2867ba, 0x0e8751, 0xff6c0c, 0xfffce4,
      ]
      for (let i = 0; i < colors.length; i++) {
        const a = x + (rng() - 0.5) * 1.08,
          b = v + (i - 4) * 0.26
        k.add(new T.SphereGeometry(0.029, 10, 8), colors[i], a, 0.798, b)
        k.shade(a, b, 0.108, 0.108, 0.77)
      }
      k.bar(0xffc581, [x - 0.47, 0.833, v - 0.56], [x - 0.322, 0.833, v + 0.86], 0.007, 0.015)
      k.box(black, x, 2.65, v, 0.36, 0.08, 1.48, 0.013)
      k.box(warm, x, 2.455, v, 0.533, 0.33, 1.61, 0.035)
      k.box(black, x, 2.266, v, 0.56, 0.039, 1.65)
      k.box(lamp, x, 2.245, v, 0.48, 0.011, 1.55)
      for (const s of [-1, 1]) {
        k.label(
          'HOOSIERS',
          x + s * 0.269,
          2.451,
          v,
          1.51,
          0.295,
          (s * pi) / 2,
          '#ce280f',
          '#fff3ad',
          'italic bold 85px Georgia',
        )
        k.label('IU', x, 2.451, v + s * 0.807, 0.45, 0.308, s === 1 ? 0 : pi, '#cb2209', '#fff0c7')
      }
    }
  }
  k.point(-2.3, 2.2, 7, 5.6, 4, 0xff9041)
  k.point(2.3, 2.2, 11.4, 5.6, 4, 0xff8141)
}

// Bowling & Billiards, built in its own frame (lanes toward −z, foul line at
// z −4.55) and placed by the IMU interior at (ox, oz) on the main level. The
// east wall opens at z −1.6…1.6 onto the food court.
export function bowlingHall(ox: number, oz: number) {
  const k = new RoomKit('Indiana Memorial Union · Bowling & Billiards', true)
  const { black, lamp, scene } = k
  const rand = seeded(1968)
  const stripe = finish(0x95404a, 0.49)
  const walls = 0xe8dfcd
  k.box(walls, 0.84, 3.29, -10.32, 21.6, 0.21, 30)
  k.box(walls, 0.84, 1.6, -24.88, 21.6, 3.2, 0.2)
  k.box(black, 0.84, -0.213, -14.4, 21.6, 0.18, 20.4)
  k.box(walls, 0.84, 2.87, back, 21.6, 0.72, 0.17)
  k.label('BILLIARDS   ›', 0, 2.853, back - 0.09, 2.68, 0.366, pi)
  k.label('BOWLING   ›', 0, 2.853, back + 0.09, 2.68, 0.366)
  k.flat(rug(0x73504a, 18, 4), 0.84, 0, 3, 21.52, 3.2, 0, -pi / 2)
  k.flat(wood(0xffda99, 19, 0.49, 17, 3), 0.84, 0, -1.575, 21.52, 5.95, 0, -pi / 2)
  for (const s of [-1, 1]) {
    // The east wall leaves a doorway at z −1.6…1.6 to the food court.
    const runs = s > 0 ? [[-25.02, -1.6], [1.6, 4.68]] : [[-25.02, 4.68]]
    for (const [a, b] of runs) {
      const c = (a + b) / 2,
        n = b - a
      k.box(walls, 0.84 + s * 10.835, 1.6, c, 0.15, 3.23, n)
      k.box(stripe, 0.84 + s * 10.735, 1.62, c, 0.075, 0.33, n)
      k.box(black, 0.84 + s * 10.735, 0.14, c, 0.075, 0.28, n)
    }
    if (s > 0) {
      k.box(0x5a3424, 0.84 + s * 10.835, 2.55, 0, 0.2, 0.3, 3.4)
      k.label('FOOD COURT   ›', right - 0.12, 2.25, 0, 2.6, 0.34, -pi / 2)
    }
    const x = s > 0 ? right : left
    k.box(walls, (x + 1.85 * s) / 2, 1.4, back, Math.abs(x) - 1.85, 2.78, 0.16)
    k.label('INDIANA MEMORIAL UNION', s * 4.37, 1.7, back - 0.083, 3.84, 0.51, pi)
    for (let j = 0; j < 5; j++) {
      const z = -2 - j * 4.6
      k.box(black, x - s * 0.048, 2.6, z, 0.13, 0.35, 0.32, 0.019)
      k.label('IU', x - s * 0.151, 1.62, z, 0.58, 0.71, (-s * pi) / 2)
    }
  }
  for (let i = 0; i <= 25; i++) {
    const z = 4.4 - 1.12 * i
    k.box(0xc3b9a9, 0.84, 3.17, z, 21.4, 0.024, 0.024)
    if (i % 2 === 0) {
      k.box(0x827464, 0.84, 3.108, z, 21.4, 0.085, 0.175)
      k.box(lamp, 0.84, 3.05, z, 21.4, 0.041, 0.14)
    }
  }
  for (let j = 0; j < 18; j++) k.box(0xc3b9a9, left + j * 1.23, 3.174, -10.17, 0.026, 0.024, 29.7)
  for (let j = 0; j < 7; j++) {
    const x = width * (2 * j - 5.5)
    k.box(black, x, 0.048, -14.54, 0.242, 0.181, 19.95, 0.024)
    for (const z of [-7.9, -15.84, -22.1]) {
      k.box(stripe, x, 1.655, z, 0.327, 3.31, 0.432)
      k.box(0x482727, x, 0.201, z, 0.36, 0.129, 0.46)
      k.box(lamp, x, 3.024, z, 0.395, 0.048, 0.489)
    }
  }
  const mask = paint(512, 384, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#681b25')
    g.addColorStop(0.59, '#ad363c')
    g.addColorStop(1, '#7b1820')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#3c141299'
    c.fillRect(0, 164, w, 3)
    trident(c, w * 0.5, h * 0.5, 205, '#fff8e9')
  })
  const tridents = new T.MeshBasicMaterial({ map: mask })
  const lane = maple(mask, ox, oz)
  const strip = paint(256, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0)
    g.addColorStop(0, '#fff5c300')
    g.addColorStop(0.1, '#fff5c323')
    g.addColorStop(0.86, '#fff5c323')
    g.addColorStop(1, '#fff5c300')
    c.fillStyle = g
    for (let i = 0; i < 8; i++) {
      c.filter = 'blur(5px)'
      c.fillRect(0, 6 + i * 32, w, 12)
    }
  })
  const gloss = new T.MeshBasicMaterial({
    map: strip,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  const display = scoreDisplay(),
    activeDisplay = scoreDisplay()
  const pinGeometry = new T.LatheGeometry(
    [
      [0, 0],
      [0.026, 0.001],
      [0.045, 0.031],
      [0.059, 0.097],
      [0.06, 0.13],
      [0.051, 0.162],
      [0.033, 0.221],
      [0.025, 0.264],
      [0.026, 0.299],
      [0.033, 0.329],
      [0.031, 0.355],
      [0.023, 0.371],
      [0, 0.381],
    ].map(([x, y]) => new T.Vector2(x, y)),
    16,
  )
  const pinWhite = finish(0xfbfbff, 0.27)
  pinWhite.emissive.set(0x86868b)
  const rims = [0.246, 0.274].map((h) => new T.CylinderGeometry(0.029, 0.031, 0.011, 16).translate(0, h, 0))
  const pins = rack().map(() => {
    const p = new T.Group()
    p.add(new T.Mesh(pinGeometry, pinWhite))
    for (const ring of rims) p.add(new T.Mesh(ring, stripe))
    scene.add(p)
    return p
  })
  for (let pair = 0; pair < 6; pair++) {
    const mid = (pair * 2 - 4.5) * width
    k.flat(tridents, mid, 1.82, -23.89, width * 2 - 0.038, 2.42)
    k.box(0x130d12, mid, 0.344, -24.62, width * 2, 0.68, 0.13)
    k.box(black, mid, 0.61, -23.86, width * 2, 0.11, 0.14)
    k.box(black, mid, 0.042, -14.43, 0.099, 0.082, 19.78, 0.026)
    for (const z of [-7.9, -15.84, -22.1]) {
      k.shade(mid - width, z, 2.2, 2.1, 0.005)
    }
    pairReturn(k, mid, display.mat, rand)
    for (let j = 0; j < 2; j++) {
      const i = pair * 2 + j,
        x = (i - 5) * width
      k.flat(lane, x, 0, -14.53, 1.068, 19.96, 0, -pi / 2)
      k.flat(gloss, x, 0.0003, -14.53, 1.05, 19.96, 0, -pi / 2)
      k.label(String(i + 1), x, 0.623, -23.785, 0.17, 0.144, 0, '#191419')
      k.box(black, x, 0.002, line, 1.061, 0.004, 0.028)
      k.box(black, mid + (j - 0.5) * 1.044, 2.549, -3.65, 1.033, 0.607, 0.104, 0.023)
      k.flat(i === 5 ? activeDisplay.mat : display.mat, mid + (j - 0.5) * 1.044, 2.549, -3.595, 0.973, 0.509)
      for (const s of [-1, 1]) {
        const channel = new T.CylinderGeometry(0.123, 0.123, 19.9, 15, 1, true, pi / 2, pi)
        channel.scale(-1, 0.999, 1)
        channel.rotateX(pi / 2)
        k.add(channel, black, x + s * 0.659, 0, -14.5)
      }
      for (let arrow = -3; arrow <= 3; arrow++) {
        const a = x + 0.135 * arrow
        k.box(0x54311c, a, 0.002, line + 1.47, 0.024, 0.002, 0.024, 0, pi / 4)
        k.add(
          new T.ConeGeometry(0.025, 0.158, 3).rotateX(-pi / 2),
          0x593925,
          a,
          0.001,
          line - 4.59 + Math.abs(arrow) * 0.26,
        )
      }
      if (i === 5) continue
      for (const pin of rack()) {
        k.add(pinGeometry.clone(), pinWhite, x + pin.x, 0, line - pin.z)
        for (const ring of rims) k.add(ring.clone(), stripe, x + pin.x, 0, line - pin.z)
      }
    }
  }
  for (const x of [-7, 0, 7]) {
    k.point(x, 2.86, -2.94, 6.2, 8)
    k.point(x, 2.66, -19.34, 8, 11)
  }
  poolHall(k)
  k.done()
  // Hand the meshes, pins and lamps to a group placed in the IMU; the IMU
  // supplies the ambient light.
  const group = new T.Group()
  group.name = scene.name
  group.position.set(ox, 0, oz)
  group.add(...scene.children.filter((c) => !(c instanceof T.DirectionalLight || c instanceof T.HemisphereLight)))
  const game = bowling(group as unknown as T.Scene, pins, line, activeDisplay.set)
  function allowed(x: number, z: number) {
    return (
      z > line + 0.23 &&
      z < 27.02 &&
      (z < back - 0.3
        ? x > left + 0.28 && x < right - 0.28
        : z < back + 0.3
          ? Math.abs(x) < 1.57
          : Math.abs(x) < 4.99) &&
      k.clear(x, z)
    )
  }
  // The bowling game reads the camera in the hall's own frame.
  const local = new T.Vector3()
  const view = {
    position: local,
    getWorldDirection: (v: T.Vector3) => cameraRef!.getWorldDirection(v),
  }
  let cameraRef: T.PerspectiveCamera | undefined
  function update(dt: number, camera: T.PerspectiveCamera) {
    cameraRef = camera
    local.copy(camera.position).sub(group.position)
    game.update(dt, view as unknown as T.PerspectiveCamera)
  }
  return { group, allowed, update, leave: game.leave }
}
