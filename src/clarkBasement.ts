import * as T from 'three/webgpu'
import { RoomKit, finish, glowing, paint, pattern, seeded } from './campusFurniture'

// Only the basement is visible in the supplied clip. Scale from a 9 ft table.
// The camera starts at the near end. The unseen wall behind it is estimated.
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
  k.flat(floor, 0, 0, -2.5, 6.4, 7, 0, -pi / 2)
  k.flat(0x463539, 0, 2.45, -2.5, 6.4, 7, 0, pi / 2)
  for (const s of [-1, 1]) {
    k.flat(wall, 3.2 * s, 1.23, -2.5, 7, 2.46, (-s * pi) / 2)
    k.flat(wall, 0, 1.23, -2.5 + s * 3.5, 6.4, 2.46, s === 1 ? pi : 0)
  }
  for (let i = 0; i < 18; i++) k.box(joist, 0, 2.33, 0.86 - i * 0.4, 6.4, 0.228, 0.054)
  k.box(0x836457, -1.46, 2.13, -2.5, 0.18, 0.18, 7)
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
  k.bar(0xb8b1aa, [-2, 2.04, 1], [-2, 2.04, -6], 0.099)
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
    k.box(led, s * 3.15, 2.13, -2.5, 0.022, 0.022, 7)
    k.box(led, 0, 2.13, -2.5 + s * 3.46, 6.34, 0.022, 0.022)
  }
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
  k.done()
  return {
    scene: k.scene,
    allowed: (x: number, z: number) => Math.abs(x) < 2.95 && z > -5.75 && z < 0.75 && k.clear(x, z),
    update() {},
    leave() {},
  }
}
