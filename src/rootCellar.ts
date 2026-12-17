import * as T from 'three/webgpu'
import { RoomKit, finish, glowing, paint, pattern, seeded, wood } from './campusFurniture'

const pi = Math.PI
const floor = -2.8
const stairDepth = 0.35
const stairRise = 0.175
const foot = -5.6

function masonry() {
  const rnd = seeded(108)
  return pattern(paint(256, 256, (ctx) => {
    ctx.fillStyle = '#30272c'
    ctx.fillRect(0, 0, 256, 256)
    for (let row = 0; row < 8; row++) {
      for (let col = -1; col < 5; col++) {
        const x = col * 64 + (row % 2) * 32
        const y = row * 32
        ctx.fillStyle = ['#773d35', '#684039', '#784637', '#794841'][Math.floor(rnd() * 4)]
        ctx.fillRect(x, y, 61, 29)
        for (let n = 0; n < 45; n++) {
          ctx.fillStyle = n % 2 ? '#1a111324' : '#dc895e29'
          ctx.fillRect(x + rnd() * 57, y + rnd() * 26, 2 + rnd() * 3, 1)
        }
      }
    }
  }), 9, 2)
}

function mirrorBall() {
  const rnd = seeded(110)
  const map = paint(512, 256, (ctx) => {
    const colors = ['#e0ced5', '#343250', '#8a79c2', '#774354', '#e6b670', '#5b86b7', '#b1a8c6']
    ctx.fillStyle = '#21162e'
    ctx.fillRect(0, 0, 512, 256)
    for (let y = 0; y < 256; y += 8) {
      for (let x = 0; x < 512; x += 8) {
        ctx.fillStyle = colors[Math.floor(rnd() * colors.length)]
        ctx.fillRect(x, y, 7, 7)
      }
    }
  })
  return new T.Mesh(
    new T.SphereGeometry(0.44, 32, 20),
    new T.MeshStandardMaterial({ map, roughness: 0.27, metalness: 0.24, emissiveMap: map, emissive: 0xaba0e5, emissiveIntensity: 0.43 }),
  )
}

// Interior proportions are adapted for walking. Details reference FARMbloomington's
// photos and description at https://www.farm-bloomington.com/root-cellar/.
export function rootCellar() {
  const k = new RoomKit('The Root Cellar · 108 E Kirkwood', true)
  const { scene, black } = k
  const rnd = seeded(108)
  const brick = masonry()
  const oak = wood(0xa4673e, 11, 0.52)
  const plank = wood(0x664941, 20, 0.53, 2, 4)
  const iron = finish(0x212026, 0.46, 0.38)
  const brass = finish(0xb6884b, 0.33, 0.35)
  const leather = finish(0x72332d, 0.68)
  const bulb = glowing(0xffbe63, 3.4)
  const colors = [0xa0253b, 0xdab154, 0x3b8186, 0x743658, 0xd9d1ad, 0x3e4c7c]
  const palette = [0xf64467, 0x6751ff, 0x36c79c]
  scene.background = new T.Color(0x1c1120)
  const sun = scene.children.find((o): o is T.DirectionalLight => o instanceof T.DirectionalLight)!
  const ambient = scene.children.find((o): o is T.HemisphereLight => o instanceof T.HemisphereLight)!
  sun.intensity = 0.24
  ambient.color.setHex(0xb5a6db)
  ambient.groundColor.setHex(0xe19d83)
  ambient.intensity = 1.15

  k.flat(plank, 0, floor, -12.3, 10.6, 13.4, 0, -pi / 2)
  k.flat(brick, 0, -1.39, -19, 10.6, 2.83)
  k.box(iron, 0, 0.25, -12.43, 10.6, 0.2, 13.14)
  for (const side of [-1, 1]) {
    k.flat(brick, side * 5.3, -1.37, -12.2, 13.6, 2.86, -side * pi / 2)
    k.box(oak, side * 5.21, floor + 0.35, -12.2, 0.13, 0.7, 13.6)
    k.flat(brick, side * 3.29, -1.39, -5.54, 4.02, 2.83, pi)
    k.box(black, side * 1.28, 0.31, -2.72, 0.22, 4.98, 5.82)
    k.bar(brass, [side * 1.12, 0.9, 0.34], [side * 1.12, -1.91, -5.66], 0.032)
    for (let i = 0; i < 5; i++) {
      const z = 0.25 - i * 1.38
      const y = Math.min(0, z * 0.5)
      k.bar(iron, [side * 1.12, y, z], [side * 1.12, y + 0.85, z], 0.021)
    }
  }
  k.box(iron, 0, 2.69, -2.72, 2.6, 0.2, 5.82)
  k.flat(brick, 0, 1.34, 0.51, 2.59, 2.69, pi)
  k.box(oak, 0, -0.088, 0.16, 2.56, 0.176, 0.7)
  for (let i = 1; i <= 16; i++) {
    const z = -(i - 0.5) * stairDepth
    const y = -i * stairRise
    k.box(oak, 0, y - stairRise / 2, z, 2.55, stairRise, stairDepth)
    k.box(brass, 0, y - 0.007, z - 0.159, 2.49, 0.014, 0.025)
  }
  k.label('EXIT', 0, 2.13, 0.497, 0.59, 0.24, pi, '#6f1925', '#ffdbb0')
  k.point(0, 1.37, -1.4, 10, 6, 0xffaa63)
  for (let z = -18.65; z < -5.55; z += 0.95) k.box(iron, 0, 0.08, z, 10.6, 0.24, 0.155)
  k.bar(iron, [4.66, -0.18, -18.9], [4.66, -0.18, -5.7], 0.078)

  // Bar counter and individually stocked backbar.
  k.box(oak, -3.55, floor + 0.51, -10.6, 0.77, 1.02, 8.5)
  k.box(oak, -3.55, floor + 1.05, -10.6, 0.96, 0.13, 8.69)
  k.bar(brass, [-3.07, floor + 0.26, -14.7], [-3.07, floor + 0.26, -6.5], 0.035)
  k.block(-4.19, -10.6, 2.14, 8.68)
  k.box(black, -5.15, floor + 1.39, -10.6, 0.19, 2.75, 8.55)
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = floor + 0.91 + shelf * 0.54
    k.box(oak, -4.95, y, -10.6, 0.57, 0.052, 8.55)
    for (let i = 0; i < 32; i++) {
      const z = -14.68 + i * 0.258
      const h = 0.18 + rnd() * 0.16
      const glass = [0x4d6444, 0x734321, 0x80572f, 0x473a57][Math.floor(rnd() * 4)]
      k.bar(glass, [-4.89, y + 0.03, z], [-4.89, y + h, z], 0.062, 0.062, 8)
      k.bar(glass, [-4.89, y + h, z], [-4.89, y + h + 0.09, z], 0.029, 0.037, 8)
      k.box(0xceae7e, -4.829, y + 0.12, z, 0.007, 0.064, 0.092)
    }
  }
  for (const z of [-7.55, -10.1, -12.65, -14.19]) {
    k.bar(iron, [-2.79, floor, z], [-2.79, floor + 0.73, z], 0.045, 0.19)
    k.bar(leather, [-2.79, floor + 0.73, z], [-2.79, floor + 0.82, z], 0.21)
    k.block(-2.79, z, 0.42, 0.42, 0.12)
  }
  for (const z of [-7.05, -7.24, -7.43, -7.62]) {
    k.bar(brass, [-3.61, floor + 1.12, z], [-3.61, floor + 1.47, z], 0.024)
    k.bar(black, [-3.61, floor + 1.42, z], [-3.61, floor + 1.58, z], 0.03)
  }

  // A display of vintage cans, separate from the bottles behind the bar.
  k.box(oak, 5.15, floor + 1.61, -9.2, 0.26, 1.73, 4.72)
  k.box(black, 4.999, floor + 1.61, -9.2, 0.06, 1.53, 4.52)
  for (let row = 0; row < 5; row++) {
    const y = floor + 0.88 + 0.29 * row
    k.box(oak, 4.85, y, -9.2, 0.32, 0.039, 4.53)
    for (let col = 0; col < 22; col++) {
      const z = -11.28 + col * 0.199
      const band = colors[Math.floor(rnd() * colors.length)]
      k.bar(band, [4.85, y + 0.027, z], [4.85, y + 0.237, z], 0.063, 0.065, 10)
      k.bar(k.silver, [4.85, y + 0.237, z], [4.85, y + 0.25, z], 0.066)
      k.bar(k.silver, [4.85, y + 0.022, z], [4.85, y + 0.032, z], 0.065)
      k.box(colors[(row + col + 1) % colors.length], 4.789, y + 0.109, z, 0.009, 0.056, 0.096)
    }
  }

  // Lounge seating tucks against the side wall and leaves the center open.
  k.box(oak, 4.84, floor + 0.2, -15.34, 0.85, 0.4, 5.9)
  k.box(leather, 4.92, floor + 0.85, -15.34, 0.36, 0.8, 5.9)
  for (let i = 0; i < 6; i++) k.box(leather, 4.67, floor + 0.44, -17.78 + i * 0.98, 0.91, 0.13, 0.94, 0.03)
  k.block(4.72, -15.34, 1.17, 5.9)
  for (const z of [-13.1, -15.36, -17.53]) {
    k.bar(iron, [3.96, floor, z], [3.96, floor + 0.72, z], 0.055, 0.24)
    k.bar(oak, [3.96, floor + 0.72, z], [3.96, floor + 0.79, z], 0.42, 0.42, 18)
    k.block(3.96, z, 0.84, 0.84, 0.14)
    k.shade(3.96, z, 1.35, 1.35, floor + 0.009)
  }
  for (let i = 0; i < 6; i++) {
    const z = -17.7 + i * 1.02
    k.box(oak, 5.18, -0.89, z, 0.09, 0.32, 0.82)
    k.label(['IND 54', '794-A', '19  •  68', 'M-925', '716-A', 'MONROE'][i], 5.125, -0.89, z, 0.77, 0.27, -pi / 2,
      i % 2 ? '#a98b60' : '#4d535a', i % 2 ? '#3b271a' : '#d1c1a2')
  }

  // Mixer, turntables, and loudspeakers at the far end of the dance floor.
  k.box(oak, 0.62, floor + 0.58, -17.72, 2.74, 1.16, 1.10)
  k.box(black, 0.62, floor + 1.19, -17.72, 2.86, 0.11, 1.15)
  k.block(0.62, -17.72, 2.86, 1.15)
  for (const x of [-0.27, 1.52]) {
    k.box(iron, x, floor + 1.28, -17.67, 0.69, 0.08, 0.62)
    k.bar(black, [x, floor + 1.32, -17.67], [x, floor + 1.34, -17.67], 0.25, 0.25, 24)
    k.bar(brass, [x, floor + 1.34, -17.67], [x, floor + 1.35, -17.67], 0.055)
  }
  k.box(iron, 0.62, floor + 1.28, -17.67, 0.72, 0.09, 0.62)
  const signal = glowing(0xa4da94)
  for (let i = 0; i < 6; i++) {
    const x = 0.36 + i * 0.103
    k.box(signal, x, floor + 1.333, -17.82, 0.031, 0.008, 0.036)
    k.box(black, x, floor + 1.335, -17.53 - (i % 3) * 0.056, 0.047, 0.031, 0.037)
  }
  for (const x of [-1.21, 2.46]) {
    k.box(black, x, floor + 0.8, -17.83, 0.64, 1.6, 0.61)
    for (const h of [0.73, 1.24]) {
      k.add(new T.CircleGeometry(0.235, 16), iron, x, floor + h, -17.518)
      k.add(new T.CircleGeometry(0.093, 12), black, x, floor + h, -17.516)
    }
    k.block(x, -17.83, 0.64, 0.61)
  }
  k.label('THE ROOT CELLAR', 0.62, -0.72, -18.963, 3.0, 0.46, 0, '#392338', '#f1cab2')
  k.label('KARAOKE  /  DJ NIGHTS', 0.62, -1.12, -18.96, 2.14, 0.25, 0, '#392338', '#d9a46c')
  k.box(oak, -3.48, -1.36, -18.79, 2.26, 1.62, 0.37)
  k.box(black, -3.48, -1.36, -18.586, 2.08, 1.44, 0.047)
  for (const y of [-1.98, -1.31]) {
    k.box(oak, -3.48, y, -18.49, 2.17, 0.06, 0.25)
    for (let i = 0; i < 8; i++) {
      const x = -4.37 + i * 0.252
      const bottle = i % 3 ? 0x473d38 : 0x555f3f
      k.bar(bottle, [x, y + 0.035, -18.49], [x, y + 0.38, -18.49], 0.071, 0.074)
      k.bar(bottle, [x, y + 0.38, -18.49], [x, y + 0.54, -18.49], 0.028, 0.042)
      k.box(0xd3b790, x, y + 0.23, -18.421, 0.094, 0.126, 0.014)
      k.bar(colors[i % colors.length], [x, y + 0.53, -18.49], [x, y + 0.59, -18.49], 0.032)
    }
  }
  k.label('ORR FAMILY WINES', -3.48, -0.68, -18.575, 1.72, 0.19, 0, '#432e2a', '#c8ae7a')
  k.block(-3.48, -18.79, 2.26, 0.37)

  for (const [x, z] of [[-3.65, -7.1], [-3.65, -9.7], [-3.65, -12.3], [-3.65, -14.5], [4.25, -9.2], [4.41, -15.4]]) {
    k.bar(iron, [x, -0.31, z], [x, 0.08, z], 0.015)
    k.bar(brass, [x, -0.34, z], [x, -0.28, z], 0.042)
    k.add(new T.SphereGeometry(0.069, 10, 7), bulb, x, -0.39, z)
  }
  k.point(-3.13, -0.72, -10.87, 35, 10, 0xffaa58)
  k.point(4.44, -0.78, -9.45, 15, 7, 0xf6a367)
  const stageLights = palette.map((color, i) => {
    const x = -2.55 + i * 2.55
    k.box(iron, x, -0.24, -15.85, 0.24, 0.24, 0.26, 0, 0, -0.2)
    k.add(new T.CircleGeometry(0.078, 12), glowing(color, 3), x, -0.24, -15.708)
    return k.point(x, -0.43, -15.34, 26, 10, color)
  })
  k.bar(iron, [0, -0.23, -12], [0, 0.12, -12], 0.026)
  const ball = mirrorBall()
  ball.position.set(0, -0.69, -12)
  scene.add(ball)

  let time = 0
  k.done()
  return {
    scene,
    step(x: number, z: number, y: number) {
      if (z > 0.34 || z <= -18.69) return
      if (z >= foot) {
        if (Math.abs(x) > 1.02) return
        const height = z < 0 ? z * stairRise / stairDepth : 0
        if (Math.abs(y - height) < 0.23) return height
        return
      }
      if (Math.abs(x) < 5.01 && Math.abs(y - floor) < 0.23 && k.clear(x, z)) return floor
    },
    update(dt: number, _camera: T.PerspectiveCamera, still: boolean) {
      if (still) return
      time += dt
      ball.rotation.y = 0.39 * time
      for (const [i, light] of stageLights.entries()) light.intensity = 29 + 13 * Math.sin(1.7 * time + i * 2.1)
    },
    leave() {
      time = 0
      ball.rotation.y = 0
      for (const light of stageLights) light.intensity = 26
    },
  }
}
