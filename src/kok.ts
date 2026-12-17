import * as T from 'three/webgpu'
import { RoomKit, wood, seeded } from './campusFurniture'
import { guests, litPrint, small, storefront } from './walnutDining'
import { backbar, brickwork } from './walnutKit'
import { sportsBroadcast } from './brothers'
import { kokEmblem } from './dunnFront'
import { cupTray } from './kokCup'

// https://www.restaurantji.com/in/bloomington/kilroys-on-kirkwood-/photos/
// Two levels fitted to the Dunn frontage. Stair run and booth count estimated.
const pi = Math.PI,
  rise = 3.4,
  red = 0xa21924,
  foot = -5,
  run = 6.3,
  landing = foot - run,
  edge = -7.1
function memorabilia() {
  const random = seeded(502)
  return litPrint(1024, 256, (c, w, h) => {
    c.fillStyle = '#192825'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 16; i++) {
      const x = (i % 8) * 128,
        y = Math.floor(i / 8) * 128
      c.fillStyle = '#d8bb89'
      c.fillRect(x + 4, y + 5, 120, 118)
      c.fillStyle = ['#634934', '#302725', '#883224', '#233745'][i % 4]
      c.fillRect(x + 9, y + 10, 110, 108)
      for (let j = 0; j < 4; j++) {
        const u = x + 24 + j * 26,
          v = y + 41 + random() * 21
        c.fillStyle = ['#ce3731', '#dac9b0', '#151b21', '#ebdfc9'][Math.floor(random() * 4)]
        c.fillRect(u - 13, v + 10, 26, y + 117 - v - 10)
        c.fillStyle = ['#e9b386', '#995d41', '#c98661'][j % 3]
        c.beginPath()
        c.ellipse(u, v, 11, 15, 0, 0, 2 * pi)
        c.fill()
        c.fillStyle = '#472921'
        c.fillRect(u - 11, v - 15, 22, 7)
      }
    }
  })
}
export function kok() {
  const k = new RoomKit('Kilroy’s on Kirkwood', true),
    upper = new RoomKit('Booths', true)
  const oak = wood(0xb76d34, 6),
    floor = wood(0x69412c, 20, 0.46, 8, 12),
    brick = brickwork()
  const { board, replay } = sportsBroadcast(),
    people = guests(k),
    tray = cupTray(k.scene),
    logo = kokEmblem(),
    photos = memorabilia()
  for (const room of [k, upper]) {
    const up = room === upper
    room.box(brick, 0, 1.66, -24.6, 18.6, 3.4, 0.2)
    room.box(0x244232, 0, 1.66, 1.94, 18.6, 3.4, 0.2)
    storefront(room, 0, 1.76, 17, 2.4, 12, pi)
    for (const s of [-1, 1]) {
      room.box(up ? 0xf1dfbf : 0x174134, s * 9.3, 1.67, -11.35, 0.2, 3.4, 26.5)
      if (up) for (let j = 0; j < 51; j++) room.box(red, s * 9.19, 2.11, 1.64 - j * 0.52, 0.023, 2.12, 0.23)
      room.box(oak, s * 9.14, 0.55, -11.35, 0.13, 1.1, 26.5)
      room.box(oak, s * 9.05, 1.11, -11.35, 0.21, 0.09, 26.5, 0.017)
      for (let j = 0; j < 95; j++) room.box(0x744023, s * 9.07, 0.55, 1.65 - j * 0.276, 0.022, 1.09, 0.015)
    }
    for (let j = 0; j < 16; j++) {
      const z = 1.4 - j * 1.65
      room.box(room.black, up ? 0 : 1.05, 3.11, z, up ? 18.4 : 16.3, 0.16, 0.13)
      for (const x of [-4.8, 3.7]) {
        room.box(room.silver, x, 2.95, z, 0.73, 0.38, 0.048)
        if (j % 2 === 1) {
          room.bar(room.black, [x + 1, 2.62, z], [x + 1, 3.12, z], 0.015)
          room.bar(room.black, [x + 1, 2.51, z], [x + 1, 2.68, z], 0.083, 0.26, 20)
          room.bar(room.lamp, [x + 1, 2.49, z], [x + 1, 2.52, z], 0.195)
        }
      }
    }
    for (const x of [-4.8, 3.7]) room.box(room.silver, x, 2.95, -11.35, 0.7, 0.35, 26.4)
    for (const x of [-5.5, 5.5]) {
      room.box(k.black, x, 2, -24.39, 3.22, 1.84, 0.14)
      room.flat(board, x, 2, -24.308, 3.12, 1.75)
    }
    room.add(new T.CircleGeometry(1.04, 56), logo, up ? 0 : -2.2, 1.79, -24.36)
  }
  k.box(floor, 0, -0.1, -11.35, 18.5, 0.2, 26.5)
  upper.box(k.black, 0, 3.27, -11.35, 18.5, 0.18, 26.5)
  upper.box(floor, 1.05, -0.1, -11.35, 16.3, 0.2, 26.5)
  for (const [a, b] of [
    [-24.6, landing],
    [foot, 1.9],
  ])
    upper.box(floor, -8.15, -0.1, (a + b) / 2, 2.1, 0.2, b - a)
  backbar(k, 8.96, -10, 10)
  for (let i = 0; i < 10; i++) {
    const z = -17.2 + i * 1.6
    tray.cup(6.61, 1.11, z + 0.38, -1.35)
    if (i === 2 || i === 6 || i === 7) people.seat(5.87, 0.795, z + 0.38, pi / 2)
    if (i % 2 === 0) {
      k.box(k.black, 8.31, 2.35, z + 0.8, 0.16, 1.18, 2.05)
      k.flat(board, 8.22, 2.35, z + 0.8, 1.98, 1.11, -pi / 2)
    }
  }
  k.box(k.black, 1.3, 1.2, -24.39, 1.6, 2.4, 0.14)
  k.box(0x416369, 1.48, 1.52, -24.3, 1.1, 1.3, 0.04)
  k.box(k.silver, 0.73, 1.04, -24.23, 0.06, 0.38, 0.07)
  k.label('BACKYARD', 1.3, 2.63, -24.26, 1.61, 0.38, 0, '#183d2e', '#fff7da')
  for (const z of [-1.7, -14.2, -19.2]) k.flat(photos, -9.03, 1.99, z, 4.85, 1.44, pi / 2)
  for (const room of [k, upper]) {
    room.box(k.black, 9.01, 2, -21, 0.13, 1.25, 3.82)
    room.label('K O K', 8.93, 2, -21, 3.62, 1.1, -pi / 2, '#150d0d', '#5eff94')
    for (const y of [1.46, 2.54]) room.box(red, 8.89, y, -21, 0.05, 0.05, 3.66)
  }
  // Continuous rail, twenty physical treads and a clear top landing.
  for (let i = 0; i < 20; i++) {
    const z = foot - ((i + 0.5) * run) / 20,
      h = ((i + 1) * rise) / 20
    k.box(oak, -8.15, h / 2, z, 2.1, h, run / 20)
    k.box(k.black, -8.15, h - 0.02, z + 0.144, 2.1, 0.04, 0.033)
    k.bar(red, [-7.18, h, z], [-7.18, h + 0.98, z], 0.024)
    if (i % 4 === 1) {
      k.box(k.black, -9.08, h + 1.68, z, 0.14, 1.13, 0.97)
      k.label('INDIANA', -8.99, h + 1.98, z, 0.86, 0.24, pi / 2)
      k.label(String([11, 24, 23, 5, 40][(i - 1) / 4]), -8.99, h + 1.48, z, 0.86, 0.76, pi / 2)
    }
  }
  for (const x of [-7.18, -8.93]) k.bar(red, [x, 1.05, foot], [x, rise + 1.05, landing], 0.049)
  for (const [a, b, c, d] of [
    [edge, foot, edge, landing],
    [-9.2, foot, edge, foot],
  ]) {
    upper.bar(red, [a, 1, b], [c, 1, d], 0.047)
    const n = Math.ceil(Math.hypot(c - a, d - b) / 0.18)
    for (let i = 0; i <= n; i++) {
      const x = a + ((c - a) * i) / n,
        z = b + ((d - b) * i) / n
      upper.bar(red, [x, 0, z], [x, 1, z], 0.019)
    }
  }
  for (const room of [k, upper]) {
    const up = room === upper,
      base = up ? rise : 0
    for (const x of up ? [-7.7, 7.7] : [-7.7]) {
      for (const z of x < 0 ? [-14, -17, -20, -23] : [-1, -4, -7, -10, -13, -16]) {
        room.block(x, z, 2.55, 2.54)
        for (const s of [-1, 1]) {
          room.box(oak, x, 0.2, z + s * 0.94, 2.52, 0.4, 0.68)
          room.box(red, x, 0.455, z + s * 0.94, 2.49, 0.12, 0.66, 0.046)
          room.box(red, x, 0.87, z + s * 1.22, 2.5, 1, 0.19, 0.057)
          tray.cup(x + s * 0.57, base + 0.81, z + s * 0.21, x < 0 ? 1.7 : -1.3)
        }
        room.box(oak, x, 0.76, z, 2.16, 0.1, 0.89, 0.024)
        room.box(k.black, x, 0.36, z, 0.81, 0.72, 0.46)
        if (z === -14 || z === -7) people.seat(x, 0.51, z - 0.92, 0, false, base)
      }
    }
    for (const x of [-3, 2.8])
      for (const z of [-4, -9, -14, -19]) {
        room.block(x, z, 1.5, 2.22)
        room.shade(x, z, 2.7, 3.1)
        room.bar(k.black, [x, 0, z], [x, 1, z], 0.085)
        room.bar(oak, [x, 1, z], [x, 1.09, z], 0.65, 0.65, 32)
        for (const s of [-1, 1]) {
          const v = z + s * 0.89
          room.bar(red, [x, 0.71, v], [x, 0.79, v], 0.24, 0.24, 18)
          for (const dx of [-0.14, 0.14])
            for (const dz of [-0.14, 0.14])
              room.bar(room.silver, [x + dx * 1.35, 0, v + dz * 1.35], [x + dx, 0.73, v + dz], 0.021)
          room.add(new T.TorusGeometry(0.215, 0.015, 5, 16), room.silver, x, 0.26, v, 0, pi / 2)
          tray.cup(x + s * 0.22, base + 1.09, z + s * 0.3, s > 0 ? -0.32 : 2.83)
        }
      }
  }
  tray.finish()
  upper.done()
  const deck = new T.Group()
  deck.add(...upper.scene.children.filter((c) => c instanceof T.Mesh))
  deck.position.y = rise
  k.scene.add(deck)
  if (!small) {
    k.point(6, 2.44, -7, 16, 6)
    k.point(-7.6, 4.89, -10, 12, 5)
    k.point(0, 5.6, -22, 13, 6, 0xff7045)
  }
  k.done()
  let time = 0
  return {
    scene: k.scene,
    step(x: number, z: number, y: number) {
      if (Math.abs(x) > 8.77 || z > 1.36 || z < -23.92) return
      if (z <= foot && z > landing && x < edge + 0.2) {
        if (x > edge - 0.3) return
        const h = (rise * Math.min(20, 1 + Math.floor(((foot - z) * 20) / run))) / 20
        return Math.abs(y - h) < 0.18 ? h : undefined
      }
      if (y >= rise - 0.18) {
        if (x < edge + 0.2 && z > foot && z < foot + 0.24) return
        return upper.clear(x, z) ? rise : undefined
      }
      if (y > 0.18 || !k.clear(x, z) || (x < edge + 0.2 && z <= landing && z > landing - 0.21)) return
      return 0
    },
    update(dt: number, camera: T.PerspectiveCamera, still: boolean) {
      if (!still) replay((time += dt))
      people.update(dt, camera, still)
    },
    leave: people.leave,
  }
}
