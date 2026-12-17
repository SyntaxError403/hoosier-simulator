import * as T from 'three/webgpu'
import { RoomKit, seeded, wood, pattern, paint } from './campusFurniture'
import { guests, litPrint, small, storefront } from './walnutDining'
import { brickwork } from './walnutKit'
import { sportsBroadcast } from './brothers'

// Bloomington dining room, rail, pendants, glass and memorabilia reference:
// https://buffalouies.com/wp-content/uploads/2025/03/PhotoFunia-1710579575c.jpg
// https://bloomington.buffalouies.com/about-the-gables/
// Match the Indiana Shops shell. The split level, counter and seating plan are estimates.
const pi = Math.PI,
  rise = 2.88,
  red = 0x9a1422
function scrapbook(seed: number) {
  const rnd = seeded(seed + 261)
  return litPrint(512, 320, (c, w, h) => {
    c.fillStyle = '#ebd8b2'
    c.fillRect(0, 0, w, h)
    c.fillStyle = seed % 2 ? '#541620' : '#323031'
    c.fillRect(10, 10, 492, 300)
    c.textAlign = 'center'
    c.fillStyle = '#ffecc2'
    c.font = 'bold 25px Georgia'
    c.fillText(
      [
        'INDIANA    •    1976',
        'HOOSIERS',
        'THE GABLES',
        'BLOOMINGTON',
        'INDIANA    •    1987',
        'STARDUST   •   1927',
      ][seed],
      256,
      47,
    )
    if (seed % 3 === 1) {
      c.fillStyle = '#fff4da'
      c.beginPath()
      for (const [x, y] of [
        [114, 112],
        [196, 73],
        [256, 102],
        [316, 73],
        [398, 112],
        [360, 157],
        [341, 142],
        [341, 284],
        [171, 284],
        [171, 142],
        [152, 157],
      ])
        c.lineTo(x, y)
      c.fill()
      c.fillStyle = '#92142d'
      c.font = 'bold 27px Georgia'
      c.fillText('INDIANA', 256, 150)
      c.font = '900 125px Georgia'
      c.fillText(seed === 1 ? '32' : '11', 256, 260)
    } else {
      c.fillStyle = '#baa481'
      c.fillRect(24, 65, 464, 224)
      for (let i = 0; i < 350; i++) {
        c.fillStyle = rnd() > 0.5 ? '#29272445' : '#efe8d376'
        c.fillRect(24 + rnd() * 455, 67 + rnd() * 124, 7, 8)
      }
      for (let row = 0; row < 2; row++)
        for (let j = 0; j < 9 - row; j++) {
          const x = 52 + j * 50 + row * 24,
            y = 120 + row * 72
          c.fillStyle = seed === 5 ? '#383131' : row ? '#e4d7b7' : '#842831'
          c.beginPath()
          c.roundRect(x - 21, y + 12, 42, 77, 10)
          c.fill()
          c.fillStyle = '#39251a'
          c.beginPath()
          c.arc(x, y - 4, 15, 0, pi * 2)
          c.fill()
          c.fillStyle = rnd() > 0.5 ? '#a67351' : '#d1aa83'
          c.beginPath()
          c.ellipse(x, y + 2, 13, 15, 0, 0, pi * 2)
          c.fill()
          c.fillStyle = row ? '#721520' : '#ecd9ba'
          c.font = 'bold 19px Georgia'
          c.fillText(String(11 + j + row * 12), x, y + 49)
        }
    }
  })
}
export function buffaLouies() {
  const k = new RoomKit('BuffaLouie’s at the Gables', true),
    people = guests(k)
  const oak = wood(0xb47542, 5),
    walnut = wood(0x66371f, 5),
    floor = wood(0x8a5437, 15, 0.55, 6, 9)
  const brick = brickwork(),
    { board, replay } = sportsBroadcast(),
    art = Array.from({ length: 6 }, (_, i) => scrapbook(i))
  const random = seeded(114)
  // Looking down the aisle and back toward the entry balcony:
  // https://cdn4.localdatacdn.com/in/bloomington/6122721/original/FeEFB3zP4S.jpg
  // https://cdn6.localdatacdn.com/in/bloomington/6122721/original/h5CUQjcmZI.jpg
  // Stair rail and gallery: https://bloomingtononline.com/wp-content/uploads/buffalouies-photo-2.jpg
  const tile = pattern(
    paint(128, 128, (c) => {
      c.fillStyle = '#402721'
      c.fillRect(0, 0, 128, 128)
      for (let i = 0; i < 4; i++) {
        c.fillStyle = ['#ac5741', '#a75039', '#984c39', '#ae5d44'][i]
        c.fillRect(1 + (i % 2) * 64, 1 + Math.floor(i / 2) * 64, 62, 62)
      }
    }),
    19,
    32,
    0xffffff,
  )
  k.flat(tile, 0, 0, -8, 11.76, 19.8, 0, -pi / 2)
  k.box(0x292526, 0, 5.95, -8, 11.76, 0.2, 19.8)
  k.box(brick, 0, 2.95, -17.84, 11.76, 6, 0.16)
  k.box(walnut, 0, 2.95, 1.88, 11.76, 6, 0.16)
  storefront(k, 0, 1.77, 10.8, 2.38, 9, pi)
  k.label('EXIT', 0, 2.58, 1.53, 0.64, 0.22, pi)
  const glass = litPrint(512, 128, (c) => {
    c.fillStyle = '#fee7b9'
    c.fillRect(0, 0, 512, 128)
    for (let x = 0; x <= 512; x += 64) {
      c.fillStyle = '#3b2523'
      c.fillRect(x, 0, 3, 128)
      c.fillRect(0, 62, 512, 3)
      c.save()
      c.translate(x, 64)
      c.rotate(pi / 4)
      c.fillStyle = x % 128 ? '#9f3b22' : '#c89044'
      c.fillRect(-11, -11, 22, 22)
      c.strokeRect(-11, -11, 22, 22)
      c.restore()
    }
  })
  for (const x of [-3.7, 0, 3.7]) {
    k.flat(glass, x, 3.38, 1.75, 3.23, 1.12, pi)
    k.box(oak, x, 2.76, 1.7, 3.39, 0.12, 0.19)
  }
  for (let i = 0; i < 7; i++) {
    const z = 0.85 - i * 2.84
    k.box(walnut, 0, 5.65, z, 11.72, 0.52, 0.27)
    for (const s of [-1, 1]) k.box(oak, s * 5.07, 5.19, z, 0.2, 2.16, 0.22, 0, 0, 0, (-s * pi) / 4)
  }
  for (const s of [-1, 1]) {
    const yaw = (-s * pi) / 2
    k.box(brick, s * 5.87, 2.94, -8, 0.19, 6, 19.8)
    k.box(walnut, s * 5.72, 0.54, -8, 0.15, 1.08, 19.7)
    k.box(oak, s * 5.67, 1.12, -8, 0.21, 0.1, 19.7)
    for (let i = 0; i < 10; i++) {
      const z = 0.5 - i * 1.84
      for (let row = 0; row < 4; row++) {
        const y = [1.69, 2.64, 3.89, 4.89][row]
        const tv = row === 1 && i % 3 === 1
        const width = tv ? 1.69 : 1.14 + random() * 0.49
        k.box(tv ? k.black : walnut, s * 5.69, y, z, 0.15, 0.95, width + 0.087)
        k.flat(tv ? board : art[(i + row * 2 + (s > 0 ? 2 : 0)) % 6], s * 5.608, y, z, width, 0.856, yaw)
      }
    }
  }
  // Open gallery wraps above the front doors. The stair climbs toward the windows.
  const edge = -1.34,
    left = -3.18,
    landing = -7.8,
    foot = -12.6
  const steps = 18,
    tread = (landing - foot) / steps
  k.box(floor, -3.56, rise - 0.13, -3.02, 4.44, 0.26, 9.56)
  k.box(floor, 0.21, rise - 0.13, 0.03, 3.1, 0.26, 3.46)
  k.box(floor, -4.48, rise - 0.13, -10.25, 2.6, 0.26, 4.9)
  for (let i = 0; i < steps; i++) {
    const z = foot + (i + 0.5) * tread,
      y = (rise * (i + 1)) / steps
    k.box(oak, -2.26, y / 2, z, 1.84, y, tread)
    k.box(walnut, -2.26, y - 0.025, z - tread / 2, 1.86, 0.05, 0.046)
    for (const x of [left, edge]) k.box(oak, x, y + 0.48, z, 0.073, 0.99, 0.073)
  }
  for (const x of [left, edge]) {
    k.bar(oak, [x, 1.06, foot], [x, rise + 1.06, landing], 0.065)
    k.block(x, -10.2, 0.1, 4.8, 0.12)
  }
  function railing(x: number, z: number, length: number, across = false) {
    const w = across ? length : 0.15,
      d = across ? 0.15 : length
    k.box(walnut, x, rise - 0.16, z, w, 0.34, d)
    k.box(red, x, rise + 1.1, z, w + 0.07, 0.12, d + 0.07, 0.018)
    const count = Math.ceil(length / 0.165)
    for (let i = 0; i <= count; i++) {
      const u = length * (i / count - 0.5)
      k.box(oak, x + (across ? u : 0), rise + 0.45, z + (across ? 0 : u), 0.069, 1.29, 0.069)
    }
  }
  railing(edge, -4.75, 6.1)
  railing(0.21, -1.7, 3.1, true)
  railing(1.76, 0.03, 3.46)
  railing(-4.48, -12.7, 2.6, true)
  railing(left, -10.25, 4.9)
  for (const z of [-1.7, -4.65, -7.8]) {
    k.box(oak, edge, 1.43, z, 0.18, 2.86, 0.18)
    k.block(edge, z, 0.18, 0.18)
  }
  for (let i = 0; i < 5; i++) {
    const z = -2.36 - i * 1.19
    k.box(walnut, -1.23, 3.21, z, 0.09, 1.13, 1.14)
    k.flat(art[i], -1.18, 3.21, z, 1.06, 1.05, pi / 2)
  }
  k.box(k.black, 0.17, 3.32, -1.82, 1.94, 1.14, 0.12)
  k.flat(board, 0.17, 3.32, -1.89, 1.84, 1.04, pi)
  for (const x of [-0.98, 1.38]) k.flat(art[4], x, 3.31, -1.81, 0.65, 1.04, pi)
  for (let i = 0; i < 6; i++) k.box(oak, -3.55, 2.54, -0.35 - i * 1.41, 4.4, 0.15, 0.11)
  const upperTables: number[][] = []
  const names = ['1940', '1953', '1976', '1981', '1987']
  for (let i = 0; i < 5; i++) {
    const x = -3.58 + i * 1.79
    k.box(red, x, 3.87, -13.44, 1.05, 1.22, 0.057)
    k.label('INDIANA', x, 4.22, -13.4, 1, 0.25)
    k.label('NCAA', x, 3.93, -13.4, 0.92, 0.29)
    k.label(names[i], x, 3.55, -13.4, 0.91, 0.34)
  }
  k.box(walnut, 0, 4.6, -13.44, 11.7, 0.33, 0.23)
  function table(x: number, z: number, y: number, occupied: boolean) {
    if (y) upperTables.push([x, z])
    else k.block(x, z, 1.65, 2.12)
    k.shade(x, z, 3, 3.4, y + 0.01)
    k.bar(k.black, [x, y, z], [x, y + 0.76, z], 0.083)
    k.box(oak, x, y + 0.764, z, 1.56, 0.08, 0.86, 0.024)
    for (const s of [-1, 1])
      for (const side of [-1, 1]) {
        const u = x + side * 0.393,
          v = z + s * 0.78
        k.box(oak, u, y + 0.44, v, 0.44, 0.06, 0.46, 0.022)
        for (const sign of [-1, 1]) {
          k.box(walnut, u + 0.185 * sign, y + 0.47, v + s * 0.19, 0.04, 0.94, 0.045)
          k.box(walnut, u + 0.185 * sign, y + 0.22, v - s * 0.19, 0.04, 0.44, 0.04)
        }
        for (let j = 0; j < 3; j++) k.box(oak, u, y + 0.63 + j * 0.133, v + s * 0.194, 0.42, 0.063, 0.045)
        if (occupied && side === s) people.seat(u, 0.47, v, s > 0 ? pi : 0, false, y)
      }
    k.box(k.silver, x, 0.89 + y, z, 0.15, 0.17, 0.114, 0.02)
    k.box(0xfff4da, x, 0.99 + y, z, 0.104, 0.05, 0.013)
    if (occupied) {
      for (const s of [-1, 1]) {
        const u = x + 0.39 * s
        k.bar(red, [u, y + 0.805, z], [u, y + 0.86, z], 0.182, 0.15, 16)
        for (let j = 0; j < 6; j++)
          k.add(
            new T.SphereGeometry(0.049, 8, 6),
            0xba4615,
            u + Math.sin(j) * 0.094,
            y + 0.878,
            z + Math.cos(j) * 0.094,
            j,
          )
        k.bar(0xfff6dd, [u + 0.22, y + 0.805, z], [u + 0.22, y + 0.98, z], 0.048, 0.035)
        k.bar(red, [u + 0.22, y + 0.975, z], [u + 0.23, y + 1.073, z], 0.006)
      }
    }
    const top = y + 2.19
    k.bar(k.black, [x, top, z], [x, y > 0 ? 5.85 : 2.62, z], 0.012)
    k.bar(k.lamp, [x, top, z], [x, top + 0.22, z], 0.29, 0.08, 18)
    for (let j = 0; j < 10; j++) {
      const a = (j * pi) / 5
      k.bar(
        walnut,
        [x + 0.294 * Math.sin(a), top, z + 0.294 * Math.cos(a)],
        [x + 0.082 * Math.sin(a), top + 0.22, z + 0.082 * Math.cos(a)],
        0.009,
      )
    }
    k.bar(walnut, [x, top - 0.019, z], [x, top + 0.012, z], 0.302, 0.301, 20)
    k.bar(k.lamp, [x, top - 0.023, z], [x, top - 0.02, z], 0.279, 0.279, 20)
  }
  for (const z of [-0.15, -3.12, -6.11, -9.64]) table(-4.37, z, rise, z === -0.15 || z === -6.11)
  table(0.37, 0.31, rise, true)
  // Ground floor oak booths and the long red counter facing the aisle.
  for (const x of [-4.34, 4.37]) {
    for (let i = 0; i < 3; i++) {
      const z = -0.65 - i * 2.62
      k.block(x, z, 1.94, 2.24)
      k.box(oak, x, 0.76, z, 1.83, 0.08, 0.82, 0.025)
      k.bar(k.black, [x, 0, z], [x, 0.76, z], 0.081)
      for (const side of [-1, 1]) {
        k.box(oak, x, 0.24, z + side * 0.84, 1.9, 0.48, 0.53, 0.045)
        k.box(walnut, x, 0.64, z + side * 1.088, 1.9, 1.22, 0.105, 0.03)
        k.box(oak, x, 1.26, z + side * 1.088, 1.98, 0.083, 0.153, 0.02)
      }
      if (i === 1) people.seat(x, 0.48, z - 0.84, 0)
    }
  }
  k.box(red, 2.95, 1.05, -10.31, 0.76, 0.095, 5.2, 0.026)
  k.box(walnut, 3.16, 0.5, -10.31, 0.26, 1, 5.12)
  k.block(3.06, -10.31, 1.87, 5.25)
  function stool(x: number, z: number) {
    k.bar(k.black, [x, 0, z], [x, 0.72, z], 0.05)
    k.bar(k.black, [x, 0.01, z], [x, 0.055, z], 0.21)
    k.bar(walnut, [x, 0.71, z], [x, 0.79, z], 0.207, 0.207, 20)
  }
  for (let i = 0; i < 6; i++) stool(2.18, -8.13 - i * 0.86)
  for (const z of [-3.3, -5.32, -7.34]) {
    k.bar(k.black, [-0.26, 0, z], [-0.26, 1, z], 0.078)
    k.bar(oak, [-0.26, 1, z], [-0.26, 1.058, z], 0.39, 0.39, 24)
    k.box(red, -0.26, 1.16, z, 0.13, 0.21, 0.11)
    stool(-0.63, z + 0.51)
    k.block(-0.35, z, 1.14, 1.4)
  }
  // Rear order counter, kitchen pass, till and hand-lettered menu.
  k.box(walnut, 1.73, 0.53, -14.66, 7.88, 1.06, 0.72)
  k.box(red, 1.73, 1.085, -14.66, 8.04, 0.096, 0.92, 0.025)
  k.block(1.73, -14.66, 8.04, 0.92)
  k.box(k.black, 0.24, 1.32, -14.63, 0.5, 0.36, 0.085, 0.02, 0, 0.19)
  k.box(k.silver, 0.24, 1.15, -14.63, 0.43, 0.06, 0.27)
  people.seat(1.1, 0.84, -15.48, 0, true)
  k.label('BuffaLouie’s', 1.45, 3.97, -17.69, 5.9, 1.12, 0, '#661021', '#ffedc5', 'bold italic 95px Georgia')
  for (const [i, s] of ['TRADITIONAL WINGS', 'BONELESS WINGS', 'CURLY FRIES'].entries()) {
    k.label(s, -1.48 + i * 2.89, 2.95, -17.69, 2.75, 0.55, 0, '#292223', '#fff4d0')
    k.box(k.silver, -1.48 + i * 2.89, 1.76, -17.58, 2.72, 1.47, 0.2)
    k.box(k.black, -1.48 + i * 2.89, 1.76, -17.46, 2.58, 1.29, 0.1)
    k.box(k.lamp, -1.48 + i * 2.89, 2.28, -17.38, 2.52, 0.052, 0.11)
  }
  for (const [i, s] of ['ORDER HERE', 'PICK UP'].entries())
    k.label(s, 0.16 + i * 3.95, 2.52, -14.61, 1.68, 0.43)
  for (const x of [-0.58, 0.9, 3.37, 4.85]) k.bar(k.black, [x, 2.72, -14.61], [x, 5, -14.61], 0.011)
  k.label('THE BOOK NOOK   •   STARDUST   •   1927', -4.16, 2.39, -17.69, 3.01, 0.38, 0, '#271618', '#e7bd76')
  k.flat(art[5], -4.16, 1.37, -17.69, 2.63, 1.57)
  if (!small) {
    k.point(-3.9, 4.96, -6.7, 13, 5)
    k.point(1.31, 2.93, -13.7, 17, 6)
  }
  k.done()
  let time = 0
  return {
    scene: k.scene,
    step(x: number, z: number, y: number) {
      if (Math.abs(x) > 5.38 || z > 1.4 || z < -14.17) return
      if (z >= foot && z < landing && x >= left && x <= edge) {
        if (x < left + 0.18 || x > edge - 0.18) return
        const height = (rise * Math.min(steps, 1 + Math.floor((z - foot) / tread))) / steps
        if (Math.abs(y - height) < 0.18) return height
        return
      }
      if (y > rise - 0.18) {
        if (z < -12.39 || x > 1.48 || (z < -1.42 && x > edge - 0.27)) return
        if (z < landing && x > left - 0.25) return
        if (upperTables.some(([u, v]) => Math.abs(x - u) < 1.02 && Math.abs(z - v) < 1.25)) return
        return rise
      }
      if (y > 0.18 || !k.clear(x, z)) return
      return 0
    },
    update(dt: number, camera: T.PerspectiveCamera, still: boolean) {
      if (!still) replay((time += dt))
      people.update(dt, camera, still)
    },
    leave: people.leave,
  }
}
