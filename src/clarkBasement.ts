import * as T from 'three/webgpu'
import { trident } from './arenaFloor'
import { RoomKit, finish, glowing, paint, pattern, seeded } from './campusFurniture'

// Scale estimated from a 9 ft table. The two references look in opposite
// directions from its near end. Facing the DJ (+Z), the stairs are on the right (-X).
const pi = Math.PI
const red = 0xdb1830,
  ivory = 0xfff6ed,
  steel = 0x544e53

function masonry(brick = false) {
  const random = seeded(873)
  const map = paint(512, 512, (ctx, w, h) => {
    ctx.fillStyle = brick ? '#92584c' : '#989496'
    ctx.fillRect(0, 0, w, h)
    const dy = brick ? 40 : 64,
      dx = 128
    for (let j = 0; j * dy < h; j++) {
      for (let i = -1; i < 4; i++) {
        const x = i * dx + ((j % 2) * dx) / 2,
          y = j * dy
        ctx.fillStyle = brick
          ? ['#ac4831', '#bd533d', '#a23e2f', '#bc624f'][Math.floor(random() * 4)]
          : '#d8d1c9'
        ctx.fillRect(x + 1, y + 1, dx - 2, dy - 2)
        ctx.fillStyle = 'rgba(40,29,32,' + random() * 0.09 + ')'
        ctx.fillRect(x + 1, y + 1, dx - 2, dy - 2)
        ctx.fillStyle = '#fff5da52'
        ctx.fillRect(x + 2, y + 1, dx - 4, 1)
      }
    }
    for (let i = 0; i < 26500; i++) {
      ctx.fillStyle = i % 2 ? '#42303316' : '#fff8ee21'
      ctx.fillRect(random() * w, random() * h, 1 + random() * 2, 1 + random())
    }
  })
  return pattern(map, brick ? 1 : 4, brick ? 2.7 : 1.5)
}

function shell(k: RoomKit) {
  const wall = masonry(),
    brick = masonry(true),
    joist = 0x997461
  const random = seeded(125)
  const floor = pattern(
    paint(512, 512, (c, w, h) => {
      c.fillStyle = '#736f6e'
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 42000; i++) {
        c.fillStyle = i % 3 ? '#281d261a' : '#eddfda1f'
        c.fillRect(random() * w, random() * h, random() * 3 + 1, random() * 2 + 1)
      }
      for (let i = 0; i < 80; i++) {
        const x = random() * w,
          y = random() * h,
          r = random() * 36
        const stain = c.createRadialGradient(x, y, 0, x, y, r)
        stain.addColorStop(0, '#241c232c')
        stain.addColorStop(1, '#241c2300')
        c.fillStyle = stain
        c.fillRect(x - r, y - r, r * 2, r * 2)
      }
    }),
    2,
    2,
    0xeee7ec,
    0.52,
  )
  floor.map!.repeat.y = 3.5
  k.flat(floor, 0, 0, 0, 6.4, 12, 0, -pi / 2)
  k.flat(0x463539, 0, 2.45, -2.25, 6.4, 7.5, 0, pi / 2)
  k.flat(0x634732, 0.7, 2.45, 3.75, 5, 4.5, 0, pi / 2)
  for (const s of [-1, 1]) {
    k.flat(wall, 3.2 * s, 1.23, -2.5, 7, 2.46, (-s * pi) / 2)
    k.flat(wall, 3.2 * s, 1.23, 3.5, 5, 2.46, (-s * pi) / 2)
    k.flat(wall, 0, 1.23, s * 6, 6.4, 2.46, s === 1 ? pi : 0)
  }
  for (let i = -1; i < 18; i++) k.box(joist, 0, 2.33, 0.86 - i * 0.4, 6.4, 0.228, 0.054)
  for (let i = 0; i < 11; i++) k.box(joist, 0.7, 2.33, 1.66 + i * 0.4, 5, 0.228, 0.054)
  k.box(0x836457, -1.46, 2.13, 0, 0.18, 0.18, 12)
  k.box(brick, -2.22, 1.12, -1.85, 0.79, 2.24, 0.66)
  k.block(-2.22, -1.85, 0.79, 0.66)
  k.shade(-2.22, -1.85, 2, 1.8)
  for (const [x, z] of [
    [-1.46, -1.68],
    [0.88, -5.23],
  ]) {
    k.bar(k.silver, [x, 0, z], [x, 2.21, z], 0.051)
    for (const y of [0, 2.13]) k.box(steel, x, y + 0.02, z, 0.18, 0.04, 0.18)
    k.block(x, z, 0.12, 0.12)
    k.shade(x, z, 0.65, 0.65)
  }
  k.bar(0xd6cdc2, [-3.2, 2.07, -0.48], [3.2, 2.07, -0.48], 0.084)
  k.bar(0xb8b1aa, [-2, 2.04, 1.3], [-2, 2.04, -6], 0.099)
  k.bar(0xb8b1aa, [-2, 2.04, 1.3], [-3.2, 2.04, 1.3], 0.099)
  for (const x of [-0.25, 1.84]) {
    k.bar(steel, [x, 2.19, 1], [x, 2.19, -6], 0.014)
    for (let j = 0; j < 8; j++) k.bar(steel, [x, 2.16, 0.6 - j * 0.8], [x, 2.23, 0.6 - j * 0.8], 0.021)
  }
  // Recessed high window in the right-hand block wall.
  k.box(0xaca6a0, 3.18, 1.83, -3.46, 0.09, 0.59, 1.06)
  k.box(0x191d32, 3.12, 1.83, -3.46, 0.04, 0.49, 0.96)
  k.box(0xdcd5cc, 3.05, 1.53, -3.46, 0.28, 0.055, 1.14)
  k.box(0x827d7a, 3.085, 1.83, -3.46, 0.045, 0.49, 0.043)
  k.bar(steel, [3.2, 1.79, -2.44], [3.14, 1.79, -2.44], 0.093)
  k.bar(k.black, [3.14, 1.79, -2.44], [3.13, 1.79, -2.44], 0.069)
  const led = glowing(0xcac1ff, 4)
  for (const s of [-1, 1]) {
    k.box(led, s * 3.15, 2.13, 0, 0.022, 0.022, 12)
    k.box(led, 0, 2.13, s * 5.96, 6.34, 0.022, 0.022)
  }
  k.box(led, -1.36, 2.05, 3.63, 0.024, 0.024, 4.7)
  // Violet strip light with a warm bounce near the brickwork.
  k.point(2.71, 1.99, -3.5, 6, 5.4, 0x9885ff)
  k.point(0.04, 1.98, -5.54, 5, 4.9, 0x998aff)
  k.point(-2.6, 1.75, -0.64, 5.2, 4.2, 0xff3d50)
  k.point(0.95, 2.05, 0.52, 4, 4.7, 0x9f84ff)
}

function table(k: RoomKit) {
  const blue = finish(0x293959, 0.6),
    rim = finish(0xf9eeef)
  k.shade(0, -2.57, 3.5, 5.1)
  k.block(0, -2.57, 1.525, 2.74)
  k.box(steel, 0, 0.708, -2.57, 1.49, 0.058, 2.71)
  k.box(blue, 0, 0.747, -2.57, 1.525, 0.026, 2.74, 0.005)
  for (const s of [-1, 1]) {
    k.box(rim, 0, 0.761, -2.57 + s * 1.358, 1.52, 0.002, 0.02)
    k.box(rim, s * 0.75, 0.761, -2.57, 0.02, 0.002, 2.74)
    for (const z of [-1.46, -3.68]) {
      const x = s * 0.62
      k.box(steel, x, 0.36, z, 0.043, 0.72, 0.044)
      k.box(k.black, x, 0.014, z, 0.058, 0.028, 0.059)
      k.shade(x, z, 0.55, 0.53)
      k.bar(steel, [x, 0.29, z], [0, 0.69, z], 0.013)
    }
  }
  k.box(rim, 0, 0.761, -2.57, 0.006, 0.002, 2.71)
  k.box(k.black, 0, 0.762, -2.57, 1.52, 0.002, 0.008)
  function cup(x: number, z: number) {
    const y = 0.763
    k.shade(x, z, 0.225, 0.24, y)
    k.bar(red, [x, y, z], [x, y + 0.112, z], 0.047, 0.032, 24)
    for (const h of [0.022, 0.036, 0.089])
      k.bar(red, [x, y + h, z], [x, y + h + 0.003, z], 0.033 + h * 0.134, 0.033 + h * 0.134, 24)
    k.bar(ivory, [x, y + 0.111, z], [x, y + 0.116, z], 0.049, 0.049, 24)
    k.bar(0x782321, [x, y + 0.116, z], [x, y + 0.117, z], 0.044, 0.044, 24)
  }
  for (let row = 0; row < 3; row++)
    for (let i = 0; i <= row; i++) cup((i - row / 2) * 0.103, -2.41 - row * 0.092)
  cup(-0.598, -1.42)
  cup(-0.529, -2.1)
  for (const [x, z] of [
    [0.59, -1.6],
    [-0.67, -1.73],
    [-0.584, -1.81],
    [-0.4, -2.35],
  ]) {
    k.bar(ivory, [x, 0.763, z], [x, 0.906, z], 0.031)
    k.bar(red, [x, 0.8, z], [x, 0.83, z], 0.032)
    k.bar(k.silver, [x, 0.905, z], [x, 0.916, z], 0.029, 0.031)
    k.box(steel, x, 0.917, z + 0.009, 0.012, 0.002, 0.017)
  }
  k.bar(k.black, [0.47, 0.764, -1.36], [0.47, 0.782, -1.36], 0.083, 0.083, 28)
  k.box(0xbc905e, 0.57, 0.774, -1.36, 0.12, 0.019, 0.032, 0.006)
}

function backWall(k: RoomKit) {
  const oak = 0x976e52
  for (const y of [0.49, 1.05]) k.box(oak, -0.45, y, -5.74, 3.96, 0.052, 0.5)
  for (const x of [-2.31, -0.5, 1.41]) k.box(0x806656, x, 0.52, -5.85, 0.062, 1.04, 0.12)
  k.block(-0.45, -5.74, 3.96, 0.5)
  k.shade(-0.45, -5.74, 5.6, 1.5)
  k.box(0x17151c, -0.35, 1.48, -5.7, 1.22, 0.715, 0.07, 0.015)
  k.box(finish(0x121529, 0.15), -0.35, 1.48, -5.655, 1.16, 0.65, 0.025)
  for (const x of [-0.73, 0.03]) k.box(k.black, x, 1.11, -5.7, 0.06, 0.079, 0.24)
  for (const [x, y, col] of [
    [-1.53, 1.08, red],
    [0.41, 0.52, 0x4d8392],
    [0.58, 0.52, ivory],
    [-1.7, 0.52, red],
    [1.31, 1.08, ivory],
  ]) {
    k.bar(col, [x, y, -5.66], [x, y + 0.156, -5.66], 0.054)
    k.bar(col, [x, y + 0.156, -5.66], [x, y + 0.21, -5.66], 0.022, 0.054)
    k.bar(col, [x, y + 0.21, -5.66], [x, y + 0.25, -5.66], 0.022)
  }
  k.box(steel, 1, 1.14, -5.72, 0.31, 0.135, 0.18)
  k.box(glowing(0xff4026, 3), 1, 1.17, -5.62, 0.26, 0.03, 0.014)
  k.bar(oak, [2.52, 0.39, -5.4], [2.52, 0.44, -5.4], 0.45, 0.45, 24)
  for (const s of [-1, 1])
    for (const t of [-1, 1])
      k.bar(oak, [2.52 + s * 0.25, 0, -5.4 + t * 0.25], [2.52 + s * 0.18, 0.4, -5.4 + t * 0.18], 0.027)
  k.block(2.52, -5.4, 0.9, 0.9)
  k.shade(2.52, -5.4, 1.7, 1.6)
  k.add(new T.SphereGeometry(0.2, 16, 12), k.black, 2.52, 0.6, -5.4)
}

export function clarkBasement() {
  const k = new RoomKit('LSD', true)
  k.scene.clear()
  k.scene.add(new T.HemisphereLight(0xbdb2ff, 0xbb8092, 1.22))
  shell(k)
  table(k)
  backWall(k)
  djBooth(k)
  stairwell(k)
  k.done()
  return {
    scene: k.scene,
    step(x: number, z: number) {
      if (Math.abs(x) >= 2.95 || Math.abs(z) >= 5.75 || !k.clear(x, z)) return
      if (z < stairStart || x > -1.8) return 0
      return Math.min(1, (z - stairStart) / (steps * run)) * rise
    },
    update() {},
    leave() {},
  }
}

const stairStart = 1.78,
  run = 0.246,
  rise = 2.62,
  steps = 14

function stairwell(k: RoomKit) {
  const rail = 0xad6c41,
    wall = 0xe4d8c3
  const end = stairStart + steps * run
  // The upstairs layout isn't shown. Finish the flight at a closed landing.
  // Open lower treads. The partition carrying the banner starts partway up.
  const partition = 3.65
  k.box(wall, -1.8, 2.5, (6 + partition) / 2, 0.14, 5, 6 - partition)
  k.box(wall, -1.8, 3.7, (1.5 + partition) / 2, 0.14, 2.6, partition - 1.5)
  k.block(-1.8, (6 + stairStart) / 2, 0.14, 6 - stairStart)
  const banner = paint(384, 512, (c, w, h) => {
    c.fillStyle = '#fff6ed'
    c.fillRect(0, 0, w, h)
    trident(c, w / 2, 132, 202, '#b11930')
    c.font = 'bold 62px Arial'
    c.fillStyle = '#201c1a'
    c.textAlign = 'center'
    c.fillText('WELCOME', w / 2, 326, w - 26)
    c.fillStyle = '#b11930'
    c.fillRect(0, h - 72, w, 72)
    for (let i = 0; i < w; i++) {
      c.fillStyle = 'rgba(61,26,20,' + (0.06 + 0.05 * Math.sin(i / 13) + 0.01 * Math.sin(i / 3)) + ')'
      c.fillRect(i, 0, 1, h)
    }
  })
  k.flat(pattern(banner, 1, 1), -1.71, 1.21, 4.55, 1.38, 1.84, pi / 2)
  k.bar(k.silver, [-1.69, 2.15, 3.77], [-1.69, 2.15, 5.34], 0.019)
  k.box(wall, -3.24, 3.73, 3.75, 0.09, 2.56, 4.5)
  k.box(wall, -2.5, 3.73, 6.04, 1.4, 2.56, 0.09)
  k.box(wall, -2.5, 3.73, 1.46, 1.4, 2.56, 0.09)
  k.box(wall, -2.5, 4.97, 3.75, 1.4, 0.11, 4.5)
  for (let i = 0; i < steps; i++) {
    const z = stairStart + (i + 0.5) * run,
      y = ((i + 1) * rise) / steps
    k.box(rail, -2.5, y - 0.134, z, 1.38, 0.231, run)
    if (z < partition) k.box(0xa53b25, -1.81, y / 2, z, 0.095, y, run)
    k.box(0xd4cbaf, -2.5, y - 0.019, z - 0.012, 1.38, 0.038, run + 0.024, 0.006)
  }
  k.box(rail, -2.5, rise / 2, (6 + end) / 2, 1.38, rise, 6 - end)
  k.bar(rail, [-3.09, 0.89, stairStart], [-3.09, rise + 0.89, end], 0.032)
  k.box(rail, -2.5, rise + 1.06, 5.96, 1.02, 2.12, 0.07)
  k.box(wall, -2.5, rise + 1.03, 5.91, 0.91, 2.06, 0.05)
  k.add(new T.SphereGeometry(0.043), k.silver, -2.84, rise + 1, 5.85)
  k.box(k.lamp, -2.5, 4.87, 5.38, 0.35, 0.06, 0.35)
  k.point(-2.5, 4.6, 5.3, 4, 3.8)
  k.point(-2.5, 2, 2.68, 5, 3.5, 0x37ff8a)
}

function djBooth(k: RoomKit) {
  const wood = 0xb37842,
    black = 0x191922,
    blue = glowing(0x4fb1f4, 2),
    orange = glowing(0xff7a32, 2)
  const z = 3.15
  k.shade(0, z, 3.9, 2.1)
  k.block(0, z, 1.6, 0.98)
  // Folding cart and the lower equipment shelf.
  k.box(wood, 0, 0.85, z, 1.55, 0.05, 0.94, 0.012)
  k.box(wood, 0, 0.15, z, 0.81, 0.036, 0.74)
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      k.box(wood, s * 0.38, 0.44, z + t * 0.34, 0.038, 0.8, 0.038)
      k.bar(k.black, [s * 0.38 - 0.021, 0.05, z + t * 0.34], [s * 0.38 + 0.021, 0.05, z + t * 0.34], 0.047)
    }
    k.bar(wood, [0.32 * s, 0.38, z], [0.74 * s, 0.84, z], 0.029)
  }
  // Mixer, jog wheels, level meters, sliders and a half-open laptop.
  k.box(black, 0, 0.914, z + 0.14, 0.78, 0.078, 0.37, 0.013)
  for (const s of [-1, 1]) {
    const x = s * 0.244
    k.bar(k.silver, [x, 0.95, z + 0.13], [x, 0.966, z + 0.13], 0.108, 0.108, 32)
    k.bar(k.black, [x, 0.966, z + 0.13], [x, 0.975, z + 0.13], 0.096, 0.096, 32)
    for (let i = 0; i < 5; i++) {
      k.box(i < 3 ? blue : orange, x - 0.084 + i * 0.042, 0.956, z + 0.277, 0.03, 0.01, 0.027)
      k.box(steel, s * 0.049, 0.96, z + 0.07 + i * 0.038, 0.044, 0.015, 0.021)
      k.bar(black, [x - 0.09 + i * 0.045, 0.947, z + 0.005], [x - 0.09 + i * 0.045, 0.978, z + 0.005], 0.012)
    }
  }
  k.box(k.silver, -0.36, 0.888, z - 0.26, 0.41, 0.021, 0.269, 0.004)
  k.box(black, -0.36, 0.997, z - 0.433, 0.41, 0.24, 0.015, 0.006, 0, -0.34)
  for (const x of [0.36, 0.57, 0.62]) {
    const d = x === 0.57 ? z - 0.01 : z - 0.31
    k.bar(ivory, [x, 0.875, d], [x, 1.016, d], 0.035)
    k.bar(red, [x, 0.922, d], [x, 0.965, d], 0.036)
    k.bar(k.silver, [x, 1.016, d], [x, 1.022, d], 0.033)
  }
  function wire(points: number[][], color: number, r = 0.006) {
    const curve = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)))
    k.add(new T.TubeGeometry(curve, 32, r, 5), color, 0, 0, 0)
  }
  for (const s of [-1, 1]) {
    const x = s * 1.08
    k.block(x, z, 0.49, 0.58)
    k.shade(x, z, 1.12, 1.12)
    if (s > 0) {
      for (const u of [-0.16, 0.16])
        for (const d of [-0.16, 0.16]) k.box(wood, x + u, 0.327, z + d, 0.031, 0.654, 0.031)
      k.box(wood, x, 0.64, z, 0.42, 0.041, 0.42)
    } else {
      for (let i = 0; i < 3; i++) {
        const a = (i * 2 * pi) / 3
        k.bar(black, [x, 0.66, z], [x + 0.35 * Math.cos(a), 0, z + 0.35 * Math.sin(a)], 0.02)
      }
    }
    k.box(black, x, 0.894, z, 0.46, 0.48, 0.52, 0.014)
    k.bar(steel, [x, 0.894, z - 0.256], [x, 0.894, z - 0.272], 0.194, 0.194, 32)
    k.bar(k.black, [x, 0.894, z - 0.272], [x, 0.894, z - 0.282], 0.173, 0.173, 32)
    k.add(new T.SphereGeometry(0.073, 16, 12), steel, x, 0.894, z - 0.251)
    wire(
      [
        [x, 0.89, z + 0.23],
        [x, 0.05, z + 0.42],
        [x * 0.57, 0.02, z + 0.6],
        [x * 0.35, 0.9, z + 0.41],
        [s * 0.22, 0.933, z + 0.31],
      ],
      black,
    )
  }
  // Utility panel, reflective panel and frosted window behind the booth.
  k.box(0x878482, 2.1, 1.55, 5.94, 0.54, 0.8, 0.12)
  k.box(steel, 2.25, 1.49, 5.87, 0.036, 0.095, 0.014)
  for (const x of [1.97, 2.21]) k.bar(steel, [x, 1.9, 5.94], [x, 2.42, 5.94], 0.019)
  k.box(wood, 0.63, 0.86, 5.93, 1.43, 1.72, 0.075)
  k.box(finish(0x728e9c, 0.19), 0.63, 0.86, 5.88, 1.36, 1.64, 0.025)
  k.box(wood, 0.5, 1.97, 5.94, 1.18, 0.44, 0.08)
  k.box(glowing(0xa6b5d9, 0.89), 0.5, 1.97, 5.88, 1.12, 0.39, 0.03)
  wire(
    [
      [2.7, 2.27, 0.23],
      [1.55, 2.06, 1.35],
      [0.7, 2.33, 2.2],
      [-0.5, 2.16, 3.76],
      [-1.39, 2.18, 4.22],
    ],
    ivory,
    0.008,
  )
  wire(
    [
      [2.1, 2.28, 5.91],
      [1.46, 2.01, 4.2],
      [0.86, 2.14, 3.55],
      [-0.6, 2.21, 3.7],
    ],
    black,
  )
  k.bar(steel, [-0.6, 2.31, 3.7], [-0.6, 2.03, 3.7], 0.036)
  k.add(new T.SphereGeometry(0.064), glowing(0xff331f, 7), -0.6, 2, 3.7)
  k.point(-0.6, 1.97, 3.7, 5.7, 4.5, 0xff3024)
  k.point(1.9, 1.93, 4.87, 3.7, 4.4, 0x94acff)
}
