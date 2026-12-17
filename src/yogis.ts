import * as T from 'three/webgpu'
import { RoomKit, paint, pattern, seeded, wood } from './campusFurniture'
import { guests, litPrint, small, storefront } from './walnutDining'
import { trident } from './arenaFloor'

// 302 N Walnut, the post-2019 room. Rubicon's construction photos show
// the court mural, marquee, license-plate surrounds and display bicycle.
// https://www.rubiconcm.com/yogis — dimensions inferred from table spacing.
const pi = Math.PI,
  red = 0xb71c2d,
  cream = 0xffedd2,
  slate = 0x2b2a30

function marquee(k: RoomKit) {
  // Bend a dimensional red channel and place individual light bulbs at even
  // distances along the downstrokes of the Indiana script.
  const strokes = [
    [0, 1, 0.35, 1.4, 1, 1.6, 0.55, 0.35, 0.18, 0.09, -0.03, 0.15, -0.03, 0.25],
    [0.79, 0.45, 1.04, 1.12, 0.92, 0.65, 1.4, 1.12, 1.36, 0.48, 1.56, 0.6],
    [
      2.18, 1.05, 1.93, 1.14, 1.62, 0.8, 1.66, 0.54, 1.93, 0.57, 2.36, 1.52, 2.28, 1.78, 2.04, 1.45, 2.1,
      0.55, 2.4, 0.76,
    ],
    [2.62, 1.12, 2.43, 0.55, 2.76, 0.65],
    [2.64, 1.45, 2.65, 1.48],
    [3.31, 0.99, 3.09, 1.12, 2.81, 0.8, 2.86, 0.53, 3.17, 0.7, 3.4, 1.14, 3.31, 0.52, 3.6, 0.63],
    [3.62, 0.51, 3.77, 1.13, 3.69, 0.65, 4.2, 1.13, 4.18, 0.49, 4.4, 0.64],
    [4.97, 1.02, 4.7, 1.11, 4.43, 0.76, 4.49, 0.5, 4.8, 0.68, 5.03, 1.12, 4.96, 0.55, 5.23, 0.61],
    [5.25, 0.59, 5.22, 0.34, 4, 0.27, 2.3, 0.22, 0.91, -0.03],
  ]
  for (const line of strokes) {
    const p = []
    for (let i = 0; i < line.length; i += 2) p.push(new T.Vector3(line[i] - 1.48, line[i + 1] + 1.27, -16.82))
    const curve = new T.CatmullRomCurve3(p),
      l = curve.getLength()
    k.add(new T.TubeGeometry(curve, Math.max(4, Math.ceil(l * 16)), 0.094, 8, false), red, 0, 0, 0)
    for (const b of curve.getSpacedPoints(Math.max(1, Math.round(l / 0.26))))
      k.add(new T.SphereGeometry(0.041, 8, 5), k.lamp, b.x, b.y, b.z + 0.091)
  }
  const champions = litPrint(1024, 236, (c) => {
    for (const [i, year] of [1940, 1953, 1976, 1981, 1987].entries()) {
      const x = 206 * i
      c.fillStyle = '#b61524'
      c.fillRect(x, 0, 193, 236)
      c.textAlign = 'center'
      c.fillStyle = '#fff7eb'
      c.font = 'bold 26px sans-serif'
      c.fillText('INDIANA', x + 96, 33)
      c.fillText('UNIVERSITY', x + 96, 60)
      c.font = '900 42px sans-serif'
      c.fillText('NCAA', x + 96, 110)
      c.font = 'bold 23px sans-serif'
      c.fillText('BASKETBALL', x + 96, 139)
      c.fillText('CHAMPIONS', x + 96, 165)
      c.font = 'bold 40px sans-serif'
      c.fillText(String(year), x + 96, 211)
    }
  })
  k.flat(champions, 1.1, 3.76, -16.92, 4.4, 1.01)
  k.point(1.1, 2.16, -16.29, 8, 4, 0xff7839)
}

function sports(k: RoomKit) {
  const coverage = litPrint(512, 288, (c, w, h) => {
    c.fillStyle = '#518344'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 10; i++) {
      c.fillStyle = '#ffffff17'
      c.fillRect(i * 72 - 20, 0, 36, h)
      c.fillStyle = '#eef3dc'
      c.fillRect(i * 72 - 20, 0, 2, h)
      for (let y = 0; y < 9; y++) c.fillRect(i * 72 - 22, y * 30, 6, 1)
    }
    trident(c, 256, 125, 145, '#b3142d')
    const rnd = seeded(76)
    for (const s of [-1, 1])
      for (let n = 0; n < 11; n++) {
        const x = 230 + s * (12 + (n < 5 ? 4 : 85) * rnd()),
          y = n < 5 ? 90 + n * 18 : rnd() * 221
        c.fillStyle = '#34332380'
        c.beginPath()
        c.ellipse(x, y + 5, 10, 5, 0, 0, pi * 2)
        c.fill()
        c.fillStyle = s < 0 ? '#b51428' : '#fff'
        c.fillRect(x - 5, y - 9, 10, 14)
        c.fillStyle = s > 0 ? '#352d32' : '#fff'
        c.beginPath()
        c.arc(x, y - 10, 5, 0, pi * 2)
        c.fill()
      }
    c.fillStyle = '#111524'
    c.fillRect(0, 246, w, 42)
    c.fillStyle = '#a60e1a'
    c.fillRect(0, 246, 187, 42)
    c.fillStyle = '#fff'
    c.font = 'bold 22px sans-serif'
    c.fillText('INDIANA   28     VISITOR   14     4th    02:15', 24, 275)
  })
  const tv = (x: number, z: number, yaw: number) => {
    k.box(k.black, x, 3.22, z, 2.32, 1.37, 0.12, 0, yaw, 0.12)
    k.flat(coverage, x + Math.sin(yaw) * 0.069, 3.21, z + Math.cos(yaw) * 0.069, 2.23, 1.26, yaw, 0.12)
  }
  for (const x of [-3.45, 5.65]) tv(x, -16.5, 0)
  for (const z of [-14.7, -10.7, -6.7, -2.7, 1.3]) tv(7.66, z, -pi / 2)
  for (const z of [-13.3, -9.9, -2.8, 0.4]) tv(-9.5, z, pi / 2)
}

function bar(k: RoomKit, oak: T.Material) {
  const rand = seeded(9012)
  k.box(k.black, -7.7, 0.53, -6.4, 1.04, 1.06, 14.8)
  k.box(oak, -7.7, 1.08, -6.4, 1.19, 0.092, 14.94, 0.025)
  k.box(k.silver, -7.03, 0.21, -6.4, 0.045, 0.048, 14.78)
  for (let j = 0; j < 85; j++) k.box(j % 2 ? red : cream, -7.17, 0.62, j * 0.173 - 13.68, 0.037, 0.77, 0.172)
  k.block(-8.17, -6.4, 4.02, 14.94)
  k.shade(-7.3, -6.4, 5.56, 17)
  // Back bar, mirrored sign and the red steel bridge.
  k.box(k.black, -9.79, 1.9, -6.38, 0.23, 2.77, 4.45)
  const logo = litPrint(768, 320, (c, w, h) => {
    const mirror = c.createLinearGradient(0, h, w, 0)
    for (let i = 0; i <= 8; i++) mirror.addColorStop(i / 8, i === 1 || i === 5 ? '#5f5550' : '#241f1f')
    c.fillStyle = mirror
    c.fillRect(0, 0, w, h)
    c.textAlign = 'center'
    c.font = 'italic 900 228px Georgia'
    c.lineJoin = 'round'
    c.strokeStyle = '#d31e16'
    c.lineWidth = 26
    c.strokeText('Yogi’s', 384, 194, 699)
    c.fillStyle = '#fff9d9'
    c.fillText('Yogi’s', 384, 194, 699)
    c.strokeStyle = '#fff9d9'
    c.lineWidth = 11
    c.beginPath()
    c.moveTo(113, 279)
    c.quadraticCurveTo(237, 236, 621, 217)
    c.stroke()
  })
  k.flat(logo, -9.65, 2.139, -6.38, 4.12, 1.25, pi / 2)
  k.label('B L O O M I N G T O N', -9.5, 3.28, -6.38, 4.22, 0.42, pi / 2)
  k.label('I N D I A N A', -9.47, 2.96, -6.38, 2.16, 0.23, pi / 2)
  for (const y of [2.79, 3.09]) k.box(red, -9.54, y, -6.38, 0.12, 0.057, 4.56)
  for (let j = 0; j < 14; j++)
    k.box(red, -9.55, 2.93, -8.48 + j * 0.32, 0.056, 0.043, 0.448, 0, 0, ((j % 2 ? 1 : -1) * pi) / 4)
  for (let j = 0; j < 2; j++) {
    const y = 1.09 + j * 0.49
    k.box(oak, -9.63, y, -6.4, 0.63, 0.06, 14.55)
    k.box(k.lamp, -9.36, y + 0.05, -6.4, 0.024, 0.028, 14.4)
    for (let i = 0; i < 76; i++) {
      const z = i * 0.186 - 13.35
      if (j && Math.abs(z + 6.38) < 2.3) continue
      const h = 0.19 + rand() * 0.11,
        m = [0x5e4623, 0x29402c, red, k.silver][Math.floor(rand() * 4)]
      k.bar(m, [-9.5, y + 0.04, z], [-9.5, y + h, z], 0.06, 0.065, 7)
      k.bar(m, [-9.5, y + h, z], [-9.5, y + h + 0.103, z], 0.022, 0.038, 7)
      k.box(cream, -9.44, y + 0.13, z, 0.01, 0.093, 0.074)
    }
  }
  k.box(k.silver, -8.08, 1.31, -6.4, 0.18, 0.36, 4.25)
  for (let j = 0; j < 27; j++) {
    const z = -8.4 + j * 0.154
    k.bar(k.silver, [-8.08, 1.5, z], [-8.08, 1.59, z], 0.023)
    k.box([red, k.black, cream, oak][j % 4], -8.08, 1.68 + rand() * 0.043, z, 0.057, 0.231, 0.062)
  }
  k.point(-8.94, 2.33, -6.4, 12, 5)
  // Little 500 bike above the tap row
  const a = -9.14
  for (const z of [-6.93, -5.83]) {
    k.box(k.black, -9.54, 3.62, z, 0.92, 0.052, 0.23)
    k.box(k.black, -9.54, 4.01, z, 0.91, 0.031, 0.025)
    k.add(new T.TorusGeometry(0.327, 0.023, 6, 32), k.black, a, 3.96, z, pi / 2)
    for (let j = 0; j < 9; j++) k.box(k.silver, a, 3.96, z, 0.006, 0.625, 0.006, 0, 0, (pi * j) / 9)
  }
  const frame = [
    [-6.93, 3.96],
    [-6.54, 4.46],
    [-5.99, 4.45],
    [-5.83, 3.96],
    [-5.99, 4.45],
    [-6.4, 3.93],
    [-6.93, 3.96],
    [-6.4, 3.93],
    [-6.58, 4.55],
  ]
  frame
    .slice(1)
    .forEach(([z, y], i) => k.bar(i === 1 ? cream : red, [a, frame[i][1], frame[i][0]], [a, y, z], 0.022))
  k.box(k.black, a, 4.55, -6.58, 0.089, 0.062, 0.23)
  k.box(k.silver, a, 4.52, -6, 0.38, 0.03, 0.041)
  k.bar(cream, [a, 4.52, -6], [a, 4.37, -5.946], 0.015)
  k.add(new T.TorusGeometry(0.091, 0.012, 6, 15), k.silver, a, 3.93, -6.4, pi / 2)
  for (const s of [-1, 1]) {
    k.bar(k.silver, [a + 0.051 * s, 3.93, -6.4], [a + 0.051 * s, 3.94 + 0.114 * s, -6.38], 0.009)
    k.box(k.black, a + 0.107 * s, 3.94 + 0.114 * s, -6.38, 0.096, 0.028, 0.061)
  }
}

function seating(k: RoomKit, oak: T.Material, people: ReturnType<typeof guests>) {
  const plates = pattern(
    paint(1024, 512, (c) => {
      const r = seeded(541)
      for (let j = 0; j < 5; j++)
        for (let i = 0; i < 5; i++) {
          const x = i * 205,
            y = j * 103
          c.fillStyle = ['#ece6d8', '#edd6aa', '#dae7ec', '#e2e4db', '#e5e1d3'][Math.floor(r() * 5)]
          c.beginPath()
          c.roundRect(x + 2, y + 2, 201, 99, 8)
          c.fill()
          c.fillStyle = '#99321b'
          c.textAlign = 'center'
          c.font = 'bold 18px Georgia'
          c.fillText('INDIANA', x + 102, y + 23)
          c.fillStyle = ['#374572', '#1b5c36', '#af271b', '#443526'][Math.floor(r() * 4)]
          c.font = 'bold 65px monospace'
          c.fillText(
            Math.floor(10 + r() * 80) + ' ' + Math.floor(100 + r() * 900) + 'A',
            x + 102,
            y + 84,
            184,
          )
          for (const p of [27, 176]) c.fillRect(x + p, y + 9, 10, 5)
        }
    }),
    3,
    1,
  )
  function condiments(x: number, y: number, z: number) {
    k.box(k.black, x, y + 0.069, z, 0.183, 0.138, 0.1)
    k.box(cream, x, y + 0.128, z, 0.14, 0.063, 0.106)
    k.bar(red, [x + 0.143, y, z], [x + 0.143, y + 0.17, z], 0.032, 0.041, 8)
    k.bar(cream, [x + 0.143, y + 0.17, z], [x + 0.143, y + 0.19, z], 0.019)
  }
  // Two islands of curved black leather horseshoe booths, wrapped in license plates.
  for (const z of [-5.31, -11.41]) {
    const x = -2.97
    k.shade(x, z, 6.4, 6.4)
    k.block(x, z, 3.9, 3.92)
    for (const s of [-1, 1]) {
      k.box(k.black, x + s * 1.92, 0.63, z, 0.117, 1.26, 3.95)
      k.flat(plates, x + s * 1.983, 0.645, z, 3.83, 1.06, (s * pi) / 2)
      k.box(k.lamp, x + s * 1.985, 0.077, z, 0.029, 0.032, 3.82)
      k.box(k.black, x, 0.63, z + s * 1.92, 3.8, 1.26, 0.12)
      k.flat(plates, x, 0.645, z + s * 1.984, 3.8, 1.06, s === 1 ? 0 : pi)
      k.box(k.lamp, x, 0.077, z + s * 1.985, 3.8, 0.032, 0.031)
      for (const t of [-1, 1]) {
        const u = x + s * 0.918,
          v = z + t * 0.918,
          angle = Math.atan2(s, t)
        k.add(
          new T.CylinderGeometry(0.83, 0.83, 0.47, 18, 1, false, angle - pi * 0.71, pi * 1.42),
          k.black,
          u,
          0.235,
          v,
        )
        k.add(
          new T.TorusGeometry(0.76, 0.107, 8, 20, pi * 1.42).scale(1, 1, 2.98),
          k.black,
          u,
          0.745,
          v,
          angle + 0.21 * pi,
          pi / 2,
        )
        k.bar(k.black, [u, 0, v], [u, 0.749, v], 0.062)
        k.bar(oak, [u, 0.735, v], [u, 0.8, v], 0.52, 0.52, 24)
        condiments(u - 0.07, 0.801, v)
      }
    }
  }
  function stool(x: number, z: number, s: number, mat: T.Material) {
    k.shade(x, z, 1.05, 0.93)
    k.box(mat, x, 0.735, z, 0.415, 0.064, 0.42)
    for (const i of [-1, 1]) {
      for (const j of [-1, 1]) k.box(mat, x + i * 0.18, 0.354, z + j * 0.18, 0.036, 0.71, 0.036)
      k.box(mat, x, 0.289, z + i * 0.18, 0.381, 0.036, 0.036)
      k.box(mat, x + i * 0.18, 0.286, z, 0.036, 0.036, 0.38)
      k.box(mat, x + s * 0.178, 0.932, z + i * 0.175, 0.04, 0.388, 0.04)
    }
    for (const y of [0.918, 1.036, 1.143]) k.box(mat, x + s * 0.18, y, z, 0.032, 0.056, 0.429)
  }
  for (let i = 0; i < 16; i++) stool(-6.65, 0.37 - i * 0.9, 1, k.black)
  for (let i = 0; i < 5; i++) {
    const z = -14 + i * 3.49,
      x = 5.67
    k.block(x, z, 2.24, 1.82)
    k.shade(x, z, 3.81, 2.97)
    k.box(oak, x, 1.037, z, 1.09, 0.083, 1.85, 0.015)
    condiments(x, 1.079, z)
    for (const s of [-1, 1]) {
      k.bar(k.black, [x, 0, z + s * 0.51], [x, 1, z + s * 0.51], 0.05)
      k.bar(k.black, [x, 0, z + s * 0.51], [x, 0.042, z + s * 0.51], 0.23, 0.27)
      for (const t of [-1, 1]) stool(x + s * 0.791, z + t * 0.475, s, oak)
    }
    if (i === 1 || i === 3)
      for (const s of [-1, 1]) people.seat(x + s * 0.791, 0.766, z + 0.475, (-s * pi) / 2)
  }
  people.seat(-8.716, 0.84, -5.4, pi / 2, true)
  for (const z of [-7.73, -6.83]) people.seat(-6.65, 0.76, z, -pi / 2)
}

export function yogis() {
  const k = new RoomKit('Yogi’s · 302 N Walnut', true),
    people = guests(k),
    oak = wood(0xe1ae78, 6)
  const rnd = seeded(36)
  const brick = pattern(
    paint(384, 384, (c) => {
      c.fillStyle = '#55494a'
      c.fillRect(0, 0, 384, 384)
      for (let i = 0; i < 12; i++)
        for (let j = -1; j < 5; j++) {
          c.fillStyle = ['#282429', '#2a272c', '#302a2e'][Math.floor(rnd() * 3)]
          c.fillRect(j * 96 + (i % 2) * 48, i * 32, 94, 30)
        }
    }),
    7,
    1.9,
  )
  const floor = pattern(
    paint(512, 512, (c) => {
      c.fillStyle = '#a2644b'
      c.fillRect(0, 0, 512, 512)
      for (let i = 0; i < 7400; i++) {
        c.fillStyle = i % 3 ? '#63362413' : '#eba56f20'
        const n = rnd() ** 5 * 38
        c.fillRect(rnd() * 512, rnd() * 512, n, 1 + n * 0.6)
      }
      c.strokeStyle = '#724638'
      c.strokeRect(0, 0, 512, 512)
    }),
    6,
    7,
    0xffffff,
    0.43,
  )
  k.flat(floor, -1, 0, -7, 18, 20, 0, -pi / 2)
  k.box(slate, -1, 4.91, -7, 18, 0.2, 20)
  k.flat(brick, -1, 2.45, -17, 18, 4.9)
  k.flat(brick, -10, 2.45, -7, 20, 4.9, pi / 2)
  k.flat(brick, 8, 2.45, -7, 20, 4.9, -pi / 2)
  k.flat(brick, -1, 2.45, 3, 18, 4.9, pi)
  storefront(k, 7.97, -7, 19.5, 3.63, 11, -pi / 2)
  storefront(k, 0, 2.96, 3.7, 2.65, 2, pi)
  k.label('EXIT', 0, 3.11, 2.91, 0.62, 0.27, pi)
  k.box(k.black, -6.02, 1.87, 2.86, 6.82, 3.74, 0.16)
  k.box(oak, -6.02, 1.87, 2.74, 6.65, 3.62, 0.13)
  k.label('IU', -6.02, 2.03, 2.66, 2.04, 2.04, pi, '#fff8df', '#ad1129')
  for (const s of [-1, 1])
    k.add(new T.TorusGeometry(1.46, 0.014, 4, 40, pi), red, -6 + s * 3.18, 1.88, 2.638, 0, 0, (s * pi) / 2)
  k.box(red, -6.02, 0.57, 1.57, 5.73, 1.14, 0.151)
  k.label('GO BIG RED', -6.02, 0.57, 1.49, 5.5, 0.88, pi)
  k.block(-6.02, 2.21, 5.78, 1.43)
  for (let j = 0; j < 6; j++) k.box(k.black, -1, 4.68, -16 + j * 3.45, 18, 0.266, 0.163)
  for (const x of [-5.62, 3.75]) {
    k.bar(k.silver, [x, 4.33, -17], [x, 4.33, 3], 0.293, 0.293, 22)
    for (let z = -15; z < 3; z += 1.67) k.add(new T.TorusGeometry(0.296, 0.012, 5, 18), slate, x, 4.33, z)
  }
  for (const x of [-7, -2.5, 2, 5.71])
    for (const z of [-14.2, -10.45, -6.3, -2.05]) {
      k.bar(k.black, [x, 3.74, z], [x, 4.85, z], 0.014)
      k.bar(slate, [x, 3.61, z], [x, 3.84, z], 0.077, 0.282, 14)
      k.bar(k.lamp, [x, 3.594, z], [x, 3.619, z], 0.256, 0.256, 14)
    }
  for (const z of [-12.2, -4.45]) {
    for (let i = 0; i < 33; i++) {
      const x = -9.78 + i * 0.54,
        y = 4.66 - 0.53 * Math.sin((pi * i) / 32)
      k.bar(k.black, [x, y, z], [x + 0.54, 4.66 - 0.53 * Math.sin((pi * (i + 1)) / 32), z], 0.01)
      k.bar(i % 2 ? cream : red, [x, y - 0.334, z], [x, y, z], 0.195, 0.002, 3)
    }
  }
  marquee(k)
  sports(k)
  bar(k, oak)
  seating(k, oak, people)
  if (!small) for (const z of [-11, -4]) k.point(7.4, 2.18, z, 15, 6.78, 0xd5ebff)
  // The large industrial fan is one moving part, with a static hub.
  const fan = new T.Group()
  k.bar(k.silver, [0.81, 3.846, -8.33], [0.81, 4.83, -8.33], 0.053)
  k.bar(slate, [0.81, 3.737, -8.33], [0.81, 3.947, -8.33], 0.194)
  for (let i = 0; i < 3; i++) {
    const blade = new T.Mesh(new T.BoxGeometry(3.77, 0.043, 0.153), k.silver)
    blade.rotation.y = (i * pi) / 3
    fan.add(blade)
  }
  fan.position.set(0.81, 3.82, -8.33)
  k.scene.add(fan)
  // Banquette below the marquee, flanked by individual cafe tables.
  for (const x of [-3.24, 5.55]) {
    k.box(k.black, x, 0.226, -16.42, 2.71, 0.452, 0.74, 0.062)
    k.box(k.black, x, 0.76, -16.729, 2.71, 0.739, 0.147, 0.045)
    k.shade(x, -16.16, 4.4, 1.93)
    for (const s of [-1, 1]) {
      const u = x + s * 0.649
      k.bar(k.black, [u, 0, -15.79], [u, 0.736, -15.79], 0.065)
      k.box(oak, u, 0.754, -15.79, 0.959, 0.067, 0.67, 0.016)
      k.box(k.black, u, 0.847, -15.8, 0.149, 0.112, 0.087)
      k.box(cream, u, 0.916, -15.8, 0.13, 0.054, 0.046)
    }
    k.block(x, -16.255, 2.72, 1.56)
  }
  k.done()
  return {
    scene: k.scene,
    allowed: (x: number, z: number) => x > -9.6 && x < 7.54 && z > -16.5 && z < 2.58 && k.clear(x, z),
    update(dt: number, camera: T.PerspectiveCamera, still: boolean) {
      if (!still) fan.rotation.y += 0.7 * dt
      people.update(dt, camera, still)
    },
    leave: people.leave,
  }
}
