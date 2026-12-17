import * as T from 'three/webgpu'
import { RoomKit, paint, pattern, seeded, wood } from './campusFurniture'
import { guests, litPrint, small, storefront } from './walnutDining'
import { brickwork } from './walnutKit'

// Original 421 E Third shop. Entry neon, convex mirror, seating, wire racks,
// track lighting and counter observed in the Dec 2022 IDS photo essay:
// https://specials.idsnews.com/gabels-bagels-ed-schwartzman-son-memory-bloomington-buffalouies/
// https://gablesbagels.com/ for menu. Dimensions and unseen returns are estimates.
const pi = Math.PI

function neon(k: RoomKit) {
  const sign = litPrint(768, 640, (c) => {
    c.textAlign = 'center'
    c.shadowBlur = 18
    c.lineWidth = 5
    c.shadowColor = c.strokeStyle = '#ffb435'
    c.beginPath()
    c.arc(384, 262, 232, 0, pi * 2)
    c.stroke()
    c.beginPath()
    c.arc(384, 262, 94, 0, pi * 2)
    c.stroke()
    const rnd = seeded(22)
    for (let i = 0; i < 72; i++) {
      const a = rnd() * pi * 2,
        r = 119 + rnd() * 87
      c.fillStyle = '#ffdf89'
      c.fillRect(384 + Math.cos(a) * r, 262 + Math.sin(a) * r, 9, 4)
    }
    c.save()
    c.translate(384, 268)
    c.rotate(-0.2)
    c.shadowColor = c.strokeStyle = '#ff1745'
    c.fillStyle = '#fff1bd'
    c.font = 'italic bold 158px Georgia'
    c.lineWidth = 10
    for (const [i, word] of ['Gables', 'Bagels'].entries()) {
      c.strokeText(word, 0, i * 145 - 16)
      c.fillText(word, 0, i * 145 - 16)
    }
    c.restore()
    c.fillStyle = '#700f24'
    c.fillRect(48, 490, 672, 94)
    c.strokeRect(48, 490, 672, 94)
    c.font = 'bold 33px Arial'
    c.fillStyle = '#ffe2ca'
    c.fillText('NEW YORK TASTE • BLOOMINGTON BAKED', 384, 550, 635)
  })
  sign.transparent = true
  k.flat(sign, -1.29, 1.76, 0.25, 1.72, 1.43, pi / 2)
  if (!small) k.point(-1.01, 1.84, 0.25, 2, 2.1, 0xff4826)
  // Tinted round mirror with a small reflection of the sign across the room.
  const mirror = litPrint(384, 384, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 384)
    g.addColorStop(0, '#25202a')
    g.addColorStop(0.55, '#654739')
    g.addColorStop(1, '#281918')
    c.fillStyle = g
    c.fillRect(0, 0, 384, 384)
    c.translate(244, 165)
    c.scale(-0.28, 0.28)
    c.drawImage(sign.map!.image as HTMLCanvasElement, 0, 0)
    c.fillStyle = '#fff3cd'
    c.beginPath()
    c.ellipse(34, -290, 221, 31, 0, 0, pi * 2)
    c.fill()
  })
  k.bar(k.black, [5.25, 1.95, 0.28], [5.3, 1.95, 0.28], 0.45, 0.45, 48)
  k.add(new T.CircleGeometry(0.428, 48), mirror, 5.246, 1.95, 0.28, -pi / 2)
}

function counter(k: RoomKit) {
  const timber = wood(0x875139),
    crust = [0xbc6627, 0xf3ad4d, 0x974c1d, 0xd8872c],
    rnd = seeded(915)
  k.box(timber, 1.97, 0.49, -4, 6.62, 0.98, 0.77)
  k.box(k.black, 1.97, 0.065, -3.604, 6.61, 0.13, 0.043)
  k.box(0x3d3332, 1.97, 1.003, -4, 6.64, 0.083, 0.89, 0.018)
  for (const x of [-1.25, 0.7, 2.64]) k.box(k.silver, x, 1.52, -3.78, 0.035, 0.96, 0.035)
  const glass = new T.MeshStandardMaterial({
    transparent: true,
    opacity: 0.08,
    depthWrite: false,
    color: 0xeeffff,
  })
  k.box(glass, 0.7, 1.53, -3.78, 3.89, 0.93, 0.011)
  for (const [i, name] of [
    'PLAIN',
    'EVERYTHING',
    'ASIAGO',
    'SESAME',
    'BLUEBERRY',
    'ONION',
    'SALT',
    'CINNAMON',
  ].entries()) {
    const x = -0.79 + (i % 4) * 0.91,
      y = i < 4 ? 1.53 : 0.85
    k.bar(k.silver, [x - 0.39, y + 0.34, -5.98], [x + 0.39, y + 0.34, -5.98], 0.015)
    for (const s of [-1, 1])
      k.bar(k.silver, [x + s * 0.36, y + 0.34, -6.12], [x + s * 0.36, y + 0.34, -5.95], 0.026)
    k.label(name, x, y + 0.414, -5.88, 0.402, 0.106, 0, '#171513', '#fff8da', 'bold 74px Arial')
    for (let j = 0; j < 10; j++) {
      const u = x + (j - 4.5) * 0.071
      k.bar(k.black, [u, y, -5.7], [u, y + 0.3, -5.67], 0.005)
      k.bar(k.black, [u, y, -5.7], [u, y, -6.02], 0.005)
      k.bar(k.black, [u, y, -6.02], [u, y + 0.34, -5.98], 0.005)
    }
    for (const h of [0, 0.12, 0.22, 0.3])
      k.bar(k.black, [x - 0.34, y + h, -5.7 + h * 0.1], [x + 0.34, y + h, -5.7 + h * 0.1], 0.007)
    for (let j = 0; j < 15; j++) {
      const u = x + ((j % 5) - 2) * 0.127,
        h = y + 0.064 + Math.floor(j / 5) * 0.111
      k.add(
        new T.TorusGeometry(0.043, 0.027, 7, 15),
        crust[(i + Math.floor(rnd() * 2)) % 4],
        u,
        h,
        -5.81 - rnd() * 0.056,
        rnd() * 0.5,
        -0.25 + rnd() * 0.54,
      )
    }
  }
  const headings = ['Bagels', 'Schmears', 'Sandwiches']
  const items = [
    ['Plain', 'Everything', 'Sesame', 'Asiago'],
    ['Chive', 'Strawberry', 'Jalapeño', 'Maple Bacon'],
    ['Jersey Shore', 'Egg & Cheese', 'Smoked Salmon', 'Roast Pork'],
  ]
  for (let i = 0; i < 3; i++) {
    const board = litPrint(384, 208, (c) => {
      c.fillStyle = '#e5bb87'
      c.fillRect(0, 0, 384, 208)
      c.textAlign = 'center'
      c.fillStyle = '#492c20'
      c.font = 'italic bold 42px Georgia'
      c.fillText(headings[i], 192, 49)
      c.font = '24px Georgia'
      items[i].forEach((s, j) => c.fillText(s, 192, 84 + j * 33))
    })
    k.box(timber, -0.63 + i * 1.18, 2.38, -6.057, 1.153, 0.621, 0.08)
    k.flat(board, -0.63 + i * 1.18, 2.38, -6.01, 1.112, 0.593)
  }
  const menu = litPrint(768, 420, (c) => {
    c.fillStyle = '#fff6ed'
    c.fillRect(0, 0, 768, 420)
    c.fillStyle = '#9d1a27'
    c.fillRect(0, 0, 768, 80)
    c.fillStyle = '#fff'
    c.textAlign = 'center'
    c.font = 'bold 43px Georgia'
    c.fillText('Gables Bagels', 384, 55)
    for (let i = 0; i < 3; i++) {
      c.fillStyle = '#9d1a27'
      c.font = 'bold 32px Arial'
      c.fillText(headings[i], 128 + i * 256, 151)
      c.font = '26px Arial'
      c.fillStyle = '#462322'
      items[i].forEach((s, j) => c.fillText(s, 128 + i * 256, 209 + j * 51))
    }
  })
  k.box(k.black, 3.15, 2, -6, 1.56, 0.88, 0.14)
  k.flat(menu, 3.15, 2, -5.923, 1.49, 0.81)
  k.box(k.black, 3.25, 1.16, -4, 0.1, 0.24, 0.11)
  k.box(k.black, 3.25, 1.33, -4, 0.48, 0.32, 0.046, 0.018, 0, -0.16)
  k.label('Gables Bagels', 3.25, 1.33, -3.94, 0.4, 0.12)
  for (let i = 0; i < 5; i++) {
    const x = 3.84 + i * 0.15
    k.bar(0xfff1dd, [x, 1.04, -3.78], [x, 1.25 + i * 0.018, -3.78], 0.062, 0.046)
    k.bar(0xab1c2b, [x, 1.11, -3.78], [x, 1.17, -3.78], 0.055)
  }
  k.box(k.silver, 4.62, 1.16, -6, 1.11, 2.32, 0.2)
  k.box(k.black, 4.25, 1.1, -5.86, 0.045, 0.54, 0.078)
  for (let i = 0; i < 3; i++) {
    const x = 4.45 + i * 0.22,
      y = 1.86 - 0.22 * (i % 2)
    k.box(0xffebc8, x, y, -5.88, 0.19, 0.25, 0.008, 0, 0, 0, 0.15 - i * 0.14)
    k.bar(0xb11f26, [x, y + 0.086, -5.88], [x, y + 0.086, -5.85], 0.019)
  }
}

export function gablesBagels() {
  const k = new RoomKit('Gables Bagels · 421 E Third', true),
    people = guests(k)
  const brick = brickwork(),
    oak = wood(0x8d5338)
  brick.map!.repeat.set(5, 4)
  // Looking along the pickup aisle from the front door:
  // https://www.restaurantji.com/in/bloomington/gables-bagels-/photos/
  const tiles = pattern(
    paint(512, 512, (c) => {
      const rnd = seeded(28)
      c.fillStyle = '#19181b'
      c.fillRect(0, 0, 512, 512)
      for (let j = 0; j < 64; j++) {
        c.fillStyle = ['#764a35', '#674936', '#584d40', '#474647', '#774e36'][Math.floor(rnd() * 5)]
        c.fillRect((j % 8) * 64 + 1, Math.floor(j / 8) * 64 + 1, 62, 62)
      }
    }),
    1.4,
    2.25,
    0xffffff,
  )
  k.flat(wood(0xb17a49, 26, 0.54, 2, 4), 1.975, 0, -3.9, 6.65, 10.8, 0, -pi / 2)
  k.flat(tiles, 1.975, 2.85, -3.9, 6.65, 10.8, 0, pi / 2)
  k.flat(brick, -1.35, 1.425, 0.24, 2.52, 2.85, pi / 2)
  k.flat(0xf7f1dc, -1.35, 1.425, -5.16, 8.28, 2.85, pi / 2)
  k.flat(brick, 5.3, 1.425, -3.9, 10.8, 2.85, -pi / 2)
  k.flat(brick, 1.975, 1.425, -9.3, 6.65, 2.85)
  k.flat(0xfff4e4, 1.975, 1.425, 1.5, 6.65, 2.85, pi)
  k.label(
    'If a seagull flies over the sea,',
    -1.336,
    2.12,
    -3.8,
    4.24,
    0.33,
    pi / 2,
    '#eee8d6',
    '#953626',
    '66px Georgia',
  )
  k.label(
    'what flies over the bay?',
    -1.336,
    1.74,
    -4.12,
    3.58,
    0.33,
    pi / 2,
    '#eee8d6',
    '#953626',
    '66px Georgia',
  )
  k.box(k.silver, -1.13, 1.06, -4.2, 0.45, 0.074, 5.92)
  k.block(-1.13, -4.2, 0.45, 5.92)
  for (const z of [-1.62, -3.14, -4.66, -6.18]) {
    k.box(oak, -1.21, 0.86, z, 0.28, 0.34, 0.057)
    k.bar(k.black, [-1.35, 2.44, z], [-1.04, 2.44, z], 0.025)
    k.bar(k.black, [-1.04, 2.34, z], [-1.04, 2.46, z], 0.133, 0.052)
    k.bar(k.lamp, [-1.04, 2.31, z], [-1.04, 2.34, z], 0.09)
    k.bar(0xfff8ee, [-1.12, 1.1, z], [-1.12, 1.34, z], 0.061)
  }
  k.box(k.black, 0.72, 0.49, -8.9, 3.47, 0.98, 0.75)
  k.box(k.silver, 0.72, 1, -8.9, 3.55, 0.07, 0.78)
  k.block(0.72, -8.9, 3.55, 0.78)
  for (const x of [-0.46, 0.13]) {
    k.bar(k.black, [x, 1.04, -8.77], [x, 1.68, -8.77], 0.185)
    k.bar(k.silver, [x, 1.66, -8.77], [x, 1.75, -8.77], 0.196)
    k.label('COFFEE', x, 1.47, -8.58, 0.32, 0.09)
  }
  k.box(k.black, 1.56, 1.89, -9.24, 1.99, 1.37, 0.06)
  k.flat(0x9aafae, 1.56, 1.89, -9.19, 1.89, 1.26)
  k.box(k.silver, 1.56, 1.89, -9.14, 0.047, 1.27, 0.044)
  storefront(k, 2, 1.48, 5.92, 2.3, 4, pi)
  k.box(k.black, -0.75, 1.21, 1.34, 0.063, 2.42, 0.08)
  k.box(k.black, 0.46, 1.21, 1.34, 0.063, 2.42, 0.08)
  k.box(k.silver, -0.15, 1.1, 1.29, 1.25, 0.05, 0.042)
  k.label('EXIT', -0.15, 2.6, 1.34, 0.43, 0.19, pi, '#211110', '#ff4141')
  for (const x of [0.04, 2.21, 4.43])
    for (const z of [0.52, -2.04]) {
      k.bar(k.black, [x, 2.735, z], [x, 2.84, z], 0.193, 0.193, 20)
      k.bar(k.lamp, [x, 2.728, z], [x, 2.737, z], 0.168, 0.168, 20)
    }
  // Rotate the entire display run together, keeping text facing the queue.
  const display = new RoomKit('Bagel counter', true)
  counter(display)
  display.done()
  const run = new T.Group()
  run.add(...display.scene.children.filter((child) => child instanceof T.Mesh))
  run.rotation.y = -pi / 2
  run.position.set(-0.8, 0, -7.01)
  k.scene.add(run)
  k.block(4.18, -5.04, 2.95, 6.68)
  k.box(brick, 4.19, 1.42, -1.69, 2.22, 2.84, 0.12)
  k.box(k.black, 4.39, 2.78, -5.04, 0.07, 0.043, 6.65)
  for (let i = 0; i < 7; i++) {
    const z = -8 + i * 0.94
    k.bar(k.black, [4.39, 2.78, z], [4.52, 2.54, z], 0.07)
    k.bar(k.lamp, [4.52, 2.54, z], [4.53, 2.52, z], 0.058)
  }
  if (!small) k.point(3.9, 2.32, -5.56, 6, 5)
  k.point(1.23, 2.45, -3, 7, 6, 0xfff4e0)
  neon(k)
  people.seat(4.03, 0.83, -3.78, -pi / 2, true)
  for (const x of [1.77, 4.05]) {
    k.shade(x, 0.61, 2.23, 1.58)
    k.block(x, 0.61, 1.93, 0.98)
    k.box(k.black, x, 0.035, 0.61, 0.51, 0.065, 0.51)
    k.bar(k.black, [x, 0.03, 0.61], [x, 0.74, 0.61], 0.053)
    k.box(oak, x, 0.753, 0.61, 1.1, 0.059, 0.79, 0.016)
    k.bar(0xfff5ed, [x, 0.786, 0.61], [x, 0.926, 0.61], 0.049, 0.036)
    k.bar(k.black, [x, 0.926, 0.61], [x, 0.94, 0.61], 0.051)
    for (const s of [-1, 1]) {
      const u = x + s * 0.706
      k.box(oak, u, 0.452, 0.61, 0.413, 0.055, 0.442, 0.014)
      k.box(oak, u + s * 0.19, 0.74, 0.61, 0.052, 0.46, 0.438, 0.022)
      for (const a of [-1, 1])
        for (const b of [-1, 1]) k.box(k.black, u + a * 0.165, 0.216, 0.61 + b * 0.169, 0.035, 0.43, 0.035)
      if (x > 3) people.seat(u, 0.47, 0.61, (-s * pi) / 2)
    }
  }
  k.done()
  return {
    scene: k.scene,
    allowed: (x: number, z: number) => x > -1.09 && x < 5.02 && z > -8.48 && z < 1.06 && k.clear(x, z),
    update: people.update,
    leave: people.leave,
  }
}
