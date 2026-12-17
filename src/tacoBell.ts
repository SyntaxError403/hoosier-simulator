import { RoomKit, finish, paint, pattern, seeded, wood } from './campusFurniture'
import { guests, litPrint, small, storefront } from './walnutDining'

// 309 N Walnut, not the Cantina on Kirkwood. Layout estimated from the
// customer shots of the service line and blue booth alcove in this gallery:
// https://www.restaurantji.com/in/bloomington/taco-bell-/photos/
const pi = Math.PI,
  navy = 0x24334b,
  plum = 0x442437,
  terracotta = 0xa23933,
  orange = 0xd18137,
  steel = 0x322e2a,
  cream = 0xfff4df

function finishes(k: RoomKit) {
  const rnd = seeded(9)
  function tile(tone: number, scale: number) {
    return pattern(
      paint(384, 384, (c, w, h) => {
        c.fillStyle = '#46372f'
        c.fillRect(0, 0, w, h)
        for (let i = 0; i < 6; i++)
          for (let j = 0; j < 6; j++) {
            const q = 205 + 44 * rnd()
            c.fillStyle = 'rgb(' + q + ',' + q + ',' + q + ')'
            c.fillRect(i * 64 + 1, j * 64 + 1, 63, 63)
            c.fillStyle = '#fff3cf75'
            c.fillRect(i * 64 + 1, j * 64 + 1, 62, 0.8)
          }
        for (let i = 0; i < 6700; i++) {
          c.fillStyle = i % 2 ? '#4d362516' : '#ffffff23'
          c.fillRect(rnd() * 384, rnd() * 384, rnd() * 7, rnd() * 4)
        }
      }),
      scale,
      scale,
      tone,
      0.61,
    )
  }
  k.flat(tile(0xe2c09d, 5), 0, 0, -5, 13, 14, 0, -pi / 2)
  k.flat(tile(0x37373a, 3.55), 0, 3.6, -5, 13, 14, 0, pi / 2)
  k.flat(navy, -6.5, 1.81, -5, 14, 3.62, pi / 2)
  k.flat(orange, 6.5, 1.81, -5, 14, 3.62, -pi / 2)
  k.flat(orange, 0, 1.81, 2, 13, 3.62, pi)
  k.flat(cream, 0, 1.81, -12, 13, 3.62)
  for (const x of [-3, 3]) k.box(0x667e64, x, 3.39, -5, 0.21, 0.42, 14)
  for (const z of [-6.4, -1.15]) k.box(0x667e64, 0, 3.45, z, 13, 0.285, 0.22)
  for (const x of [-5, -1, 1.83, 4.73])
    for (const z of [-8.26, -4.61, -2, 0.81]) {
      k.bar(steel, [x, 3.56, z], [x, 3.6, z], 0.154, 0.154, 16)
      k.bar(k.lamp, [x, 3.54, z], [x, 3.57, z], 0.116, 0.12, 18)
    }
  k.box(navy, -5.08, 3.21, -3.3, 2.85, 0.8, 10.6)
  k.box(0x62324e, -3.65, 3.14, -3.3, 0.22, 0.94, 10.6)
  k.box(0x62324e, -3.65, 1.45, -6.27, 0.22, 2.9, 0.26)
  k.box(0x62324e, -3.65, 1.45, 0.79, 0.22, 2.9, 0.26)
  for (const z of [-6.27, 0.79]) k.block(-3.65, z, 0.24, 0.26)
  k.box(navy, -6.36, 0.53, -2.6, 0.22, 1.06, 9)
  k.box(orange, -6.23, 1.07, -2.6, 0.09, 0.066, 9)
  k.box(orange, -5.14, 1.56, -7.72, 2.8, 3.14, 0.13)
  k.block(-5.14, -7.72, 2.8, 0.13)
  k.box(steel, -5.19, 1.18, -7.6, 1.31, 2.36, 0.075)
  k.box(0xb96825, -5.19, 1.14, -7.55, 1.2, 2.28, 0.067)
  k.box(k.silver, -5.19, 0.172, -7.51, 1.2, 0.344, 0.023)
  k.box(k.silver, -4.77, 1, -7.481, 0.114, 0.29, 0.043)
  k.box(k.silver, -4.86, 1, -7.41, 0.21, 0.034, 0.078)
  k.label('RESTROOM', -5.19, 1.58, -7.509, 0.49, 0.16, 0, '#212134', '#ffeed6', 'bold 62px sans-serif')
  storefront(k, 6.45, -2.73, 8.92, 2.69, 5, -pi / 2)
  storefront(k, 1, 1.96, 9.79, 2.7, 6, pi)
  k.label('EXIT', 0.13, 3.09, 1.89, 0.55, 0.25, pi)
  k.box(steel, 0.14, 1.02, 1.8, 1.39, 0.057, 0.084)
  k.box(0x242936, 0, 0.005, 0.73, 2.52, 0.01, 1.65)
  if (!small) k.point(5.91, 2.53, -3.66, 17, 6.88, 0xceebff)
}

// Original screen print with the bold outlines and exclamation bursts of
// the dining room's Mexican wrestling posters.
function mural(k: RoomKit) {
  const poster = litPrint(336, 572, (c, w, h) => {
    const r = seeded(119)
    c.fillStyle = '#32233b'
    c.fillRect(0, 0, w, h)
    function burst(x: number, y: number, a: number, b: number, tint: string) {
      c.save()
      c.translate(x, y)
      c.scale(a, b)
      c.fillStyle = tint
      c.beginPath()
      for (let i = 0; i < 36; i++) {
        const v = (i % 2 ? 0.55 : 0.9) + 0.2 * r()
        c.lineTo(Math.cos((i * pi) / 18) * v, Math.sin((i * pi) / 18) * v)
      }
      c.closePath()
      c.fill()
      c.restore()
    }
    for (let i = 0; i < 90; i++) burst(w * r(), h * r(), r() * 15, r() * 14, i % 2 ? '#e09d22' : '#f8e4c5')
    burst(170, 277, 176, 224, '#df641f')
    c.strokeStyle = '#120d28'
    c.lineWidth = 9
    c.fillStyle = '#c8d990'
    c.beginPath()
    c.ellipse(168, 287, 99, 114, 0.13, 0, 2 * pi)
    c.fill()
    c.stroke()
    for (const s of [-1, 1]) {
      c.fillStyle = '#261b31'
      c.beginPath()
      c.ellipse(168 + 41 * s, 273, 28, 17, -s * 0.36, 0, 2 * pi)
      c.fill()
      c.fillStyle = '#ffe7d2'
      c.beginPath()
      c.arc(168 + 37 * s, 276, 6, 0, pi * 2)
      c.fill()
    }
    c.fillStyle = '#a82828'
    c.fillRect(137, 334, 62, 17)
    c.textAlign = 'center'
    c.font = '900 63px sans-serif'
    for (const [n, y] of [93, 476].entries()) {
      burst(168, y, 160, 98, '#bf3828')
      c.fillStyle = '#f6d58e'
      c.fillRect(63, y - 36, 210, 73)
      c.fillStyle = '#a11d2e'
      c.fillText(n ? 'BELL' : 'TACO', 168, y + 20, 190)
    }
    for (let i = 0; i < 2300; i++) {
      c.fillStyle = '#fce9cd44'
      c.fillRect(w * r(), h * r(), 2, 2)
    }
  })
  for (const z of [-4.43, -1.35]) {
    k.box(steel, -6.424, 1.928, z, 0.141, 1.56, 0.94)
    k.flat(poster, -6.347, 1.928, z, 0.9, 1.515, pi / 2)
  }
}

function menuBoards() {
  return litPrint(small ? 1024 : 2048, small ? 212 : 424, (c, w, h) => {
    c.scale(w / 2048, h / 424)
    const items = [
      ['TACOS', 'Crunchy Taco', 'Soft Taco', 'Supreme', 'Chalupa'],
      ['BURRITOS', 'Bean Burrito', 'Beefy 5-Layer', 'Grilled Cheese', 'Burrito Supreme'],
      ['FAVORITES', 'Crunchwrap', 'Mexican Pizza', 'Quesadilla', 'Cheesy Roll Up'],
      ['COMBOS', '3 Tacos', 'Burrito & Taco', '2 Chalupas', 'Chicken Combo'],
      ['SIDES', 'Nachos', 'Fiesta Potatoes', 'Chips & Cheese', 'Cinnamon Twists'],
      ['DRINKS', 'Baja Blast', 'Freeze', 'Pepsi', 'Starry'],
    ]
    const rand = seeded(227)
    c.fillStyle = '#1c2026'
    c.fillRect(0, 0, 2048, 424)
    for (let j = 0; j < 6; j++) {
      c.save()
      c.translate(341 * j + 7, 9)
      c.fillStyle = '#fff3d7'
      c.fillRect(0, 0, 327, 406)
      c.fillStyle = ['#6c286b', '#ad243a', '#c03c24'][j % 3]
      c.fillRect(0, 0, 327, 79)
      c.fillStyle = '#fffaff'
      c.font = '900 41px sans-serif'
      c.textAlign = 'center'
      c.fillText(items[j][0], 162, 55)
      for (let a = 0; a < 4; a++) {
        const y = 126 + a * 77
        c.fillStyle = '#26182a'
        c.font = 'bold 23px sans-serif'
        c.textAlign = 'left'
        c.fillText(items[j][a + 1], 100, y + 8, 213)
        c.fillStyle = '#844b4160'
        c.fillRect(12, y + 39, 299, 1)
        if (j === 5) {
          c.fillStyle = ['#21c6bb', '#db427f', '#684433', '#e2e5ba'][a]
          c.fillRect(38, y - 22, 34, 44)
          c.fillStyle = '#543b67'
          c.fillRect(34, y - 25, 42, 5)
        } else {
          c.fillStyle = '#bd6518'
          c.beginPath()
          c.ellipse(51, y + 4, 39, 26, 0, 0, pi * 2)
          c.fill()
          for (let n = 0; n < 81; n++) {
            c.fillStyle = ['#ffc03b', '#94aa38', '#cf4824', '#fffadc', '#91441c'][n % 5]
            c.fillRect(18 + rand() * 58, y - 19 + rand() * 26, 10, 7)
          }
          c.fillStyle = j === 1 ? '#eac38b' : '#e4982a'
          c.beginPath()
          c.ellipse(50, y + 14, 38, 15, 0, 0, pi * 2)
          c.fill()
        }
      }
      c.restore()
    }
  })
}

function service(k: RoomKit) {
  // Low red order counter bends toward the drinks station at its right end.
  k.box(terracotta, 0.57, 0.476, -7.93, 7.76, 0.954, 1.04)
  k.box(steel, 0.57, 0.104, -7.91, 7.78, 0.208, 1.11)
  k.box(k.silver, 0.57, 0.98, -7.93, 7.91, 0.079, 1.17, 0.018)
  k.box(terracotta, 5.4, 0.478, -7.38, 2.09, 0.956, 1.09, 0, -0.54)
  k.box(k.silver, 5.4, 0.979, -7.38, 2.15, 0.078, 1.12, 0.018, -0.54)
  k.block(0.57, -7.91, 7.91, 1.18)
  k.block(5.43, -7.37, 2.46, 1.94)
  k.shade(0.57, -7.48, 10.5, 2.71)
  k.box(orange, 0.07, 3.06, -8.44, 12.82, 1.079, 0.12)
  k.box(steel, 1.39, 2.78, -8.12, 7.71, 1.624, 0.15, 0, 0, 0.087)
  k.flat(menuBoards(), 1.39, 2.77, -8.036, 7.65, 1.568, 0, 0.087)
  for (const x of [-2.77, 2.87]) {
    k.box(navy, x, 1.69, -8.03, 0.103, 3.38, 0.109)
    k.bar(steel, [x + 0.26, 2.5, -7.58], [x + 0.26, 3.52, -7.58], 0.012)
    k.bar(k.lamp, [x + 0.26, 2.22, -7.58], [x + 0.26, 2.5, -7.58], 0.038, 0.103, 16)
  }
  for (const x of [-2.01, -0.28, 1.47]) {
    k.box(steel, x, 1.098, -7.828, 0.564, 0.167, 0.437, 0.019)
    k.box(steel, x, 1.392, -7.825, 0.079, 0.531, 0.065)
    k.box(steel, x, 1.496, -7.824, 0.489, 0.32, 0.062, 0.019, 0, 0.13)
    k.label('LIVE MÁS', x, 1.49, -7.768, 0.421, 0.214, 0, '#63278e', '#fffbf8', 'italic 900 54px sans-serif')
    k.box(steel, x + 0.396, 1.128, -7.55, 0.128, 0.194, 0.088, 0.014, 0, -0.198)
    k.box(navy, x + 0.397, 1.162, -7.506, 0.079, 0.077, 0.018)
  }
  k.label('PICK UP', 3.65, 0.638, -7.404, 1.02, 0.303, 0, '#80382e', '#fff7df', 'bold 75px sans-serif')
  for (let i = 0; i < 3; i++) {
    const x = 3.26 + i * 0.341
    k.box(0xe3b580, x, 1.19, -7.77, 0.253, 0.342, 0.216)
    k.box(0xe3b580, x, 1.38, -7.77, 0.254, 0.05, 0.121)
    k.label('TACO BELL', x, 1.19, -7.659, 0.211, 0.082, 0, '#deb68a', '#6e2777', '900 49px sans-serif')
  }
  k.box(k.silver, -1.97, 0.6, -10.75, 7.61, 1.2, 1.17)
  k.box(steel, -1.97, 1.23, -10.75, 7.6, 0.071, 1.2)
  for (let i = 0; i < 4; i++) {
    const x = -5.05 + i * 1.51
    k.box(k.silver, x, 1.66, -10.81, 1.334, 0.895, 1.1)
    k.box(steel, x, 1.646, -10.23, 1.13, 0.662, 0.032)
    k.box(k.silver, x, 1.71, -10.189, 1.076, 0.057, 0.074)
    k.box(k.lamp, x, 2.59, -10.74, 1.34, 0.068, 0.36)
  }
  k.box(navy, 3.98, 1.5, -10.81, 4.51, 3, 0.26)
  k.box(steel, 5.27, 1.73, -7.62, 1.727, 1.399, 0.714)
  k.box(k.silver, 5.27, 1.182, -7.18, 1.731, 0.092, 0.931)
  k.label(
    'BAJA BLAST',
    5.27,
    2.215,
    -7.244,
    1.693,
    0.326,
    0,
    '#038b92',
    '#f2fff1',
    'italic 900 84px sans-serif',
  )
  for (let i = 0; i < 7; i++) {
    const x = 4.589 + i * 0.226
    k.box([0x44bbae, 0xba2131, navy, orange][i % 4], x, 1.884, -7.217, 0.196, 0.221, 0.095)
    k.bar(k.silver, [x, 1.57, -7.19], [x, 1.798, -7.19], 0.021)
  }
  k.block(5.29, -7.19, 1.79, 0.927)
  k.point(-3.79, 1.97, -9.4, 12, 6, 0xe9f8ff)
  k.point(1.44, 2.01, -7.16, 4.5, 3.84, 0xffe5d2)
  // Sauce bins and napkin caddy on the pick-up counter.
  for (let i = 0; i < 4; i++) {
    const x = 2.037 + i * 0.177
    k.box(steel, x, 1.065, -7.636, 0.172, 0.096, 0.24)
    for (let j = 0; j < 5; j++)
      k.box(
        [orange, terracotta, plum, navy][i],
        x + ((j % 3) - 1) * 0.039,
        1.127,
        -7.661 + j * 0.025,
        0.043,
        0.094,
        0.011,
        0,
        0,
        0.29,
        j * 0.07,
      )
  }
  k.box(steel, -1.11, 1.12, -7.572, 0.278, 0.202, 0.149)
  k.box(cream, -1.11, 1.208, -7.55, 0.248, 0.084, 0.032)
  k.label(
    'HAPPIER HOUR',
    6.285,
    1.913,
    -1.05,
    1.252,
    0.804,
    -pi / 2,
    '#5f2693',
    '#faed55',
    'italic 900 69px sans-serif',
  )
}

function tables(k: RoomKit, people: ReturnType<typeof guests>) {
  const top = finish(0xd74c30, 0.36),
    chair = wood(0xffb959, 4)
  const rnd = seeded(125)
  const weave = pattern(
    paint(128, 128, (c) => {
      c.fillStyle = '#aa815b'
      c.fillRect(0, 0, 128, 128)
      for (let i = 0; i < 1040; i++) {
        c.fillStyle = ['#ffd897', '#edcb9e', '#a46653', '#704c39'][i % 4]
        c.fillRect(rnd() * 128, rnd() * 128, rnd() * 6, 4)
      }
    }),
    3,
    1,
  )
  function snack(x: number, z: number) {
    k.box(cream, x, 0.795, z, 0.27, 0.008, 0.24, 0, 0.11)
    k.bar(0xe3ad55, [x - 0.076, 0.82, z], [x + 0.076, 0.82, z], 0.033, 0.033, 10)
    for (let i = 0; i < 4; i++)
      k.box(
        i % 2 ? orange : terracotta,
        x - 0.087 + i * 0.046,
        0.812,
        z + 0.083,
        0.027,
        0.008,
        0.067,
        0,
        rnd() * 0.35,
      )
    k.bar(cream, [x + 0.214, 0.79, z], [x + 0.214, 0.965, z], 0.052, 0.036, 13)
    k.bar(plum, [x + 0.214, 0.907, z], [x + 0.214, 0.936, z], 0.05, 0.046, 13)
    k.bar(cream, [x + 0.214, 0.961, z], [x + 0.214, 0.97, z], 0.056, 0.056, 13)
    k.bar(cream, [x + 0.214, 0.969, z], [x + 0.229, 1.07, z], 0.005)
  }
  // A freestanding round cafe table between the entrance and the booths.
  const u = -2.01,
    v = -1.92
  k.shade(u, v, 2.97, 2.87)
  k.block(u, v, 1.55, 2.34)
  k.bar(steel, [u, 0, v], [u, 0.05, v], 0.33, 0.34, 18)
  k.bar(steel, [u, 0.05, v], [u, 0.76, v], 0.066)
  k.bar(steel, [u, 0.739, v], [u, 0.782, v], 0.674, 0.674, 28)
  k.bar(top, [u, 0.782, v], [u, 0.793, v], 0.669, 0.669, 28)
  for (const s of [-1, 1]) {
    const z = v + s * 0.917
    k.bar(chair, [u, 0.432, z], [u, 0.472, z], 0.222, 0.222, 20)
    for (const t of [-1, 1]) {
      k.box(steel, u + t * 0.173, 0.439, z + s * 0.174, 0.031, 0.88, 0.031)
      k.box(steel, u + t * 0.173, 0.218, z - s * 0.141, 0.031, 0.436, 0.031)
    }
    for (const y of [0.65, 0.816]) k.box(steel, u, y, z + s * 0.173, 0.396, 0.056, 0.033)
  }
  snack(u, v + 0.17)
  for (const z of [-4.42, -1.38]) {
    const x = -5.24
    k.shade(x, z, 3.65, 3.77)
    k.block(x, z, 1.96, 2.704)
    k.box(steel, x, 0.38, z, 0.176, 0.76, 0.18)
    k.box(steel, x, 0.749, z, 1.588, 0.061, 0.922, 0.018)
    k.box(top, x, 0.782, z, 1.579, 0.011, 0.915)
    for (const s of [-1, 1]) {
      k.box(plum, x, 0.23, z + s * 0.932, 1.867, 0.459, 0.663, 0.065)
      k.box(steel, x, 0.749, z + s * 1.211, 1.856, 0.681, 0.16, 0.036, 0, s * 0.09)
      k.box(weave, x, 0.829, z + s * 1.143, 1.838, 0.492, 0.112, 0.029, 0, s * 0.08)
      if (z < -3) people.seat(x + 0.294, 0.46, z + s * 0.864, s > 0 ? pi : 0)
    }
    snack(x + 0.033, z)
    k.bar(steel, [x, 2.381, z], [x, 2.82, z], 0.014)
    k.bar(k.lamp, [x, 2.142, z], [x, 2.391, z], 0.046, 0.121, 14)
    if (!small) k.point(x, 2.129, z, 4.7, 2.95)
  }
  for (let i = 0; i < 4; i++) {
    const z = -5.11 + i * 1.87,
      x = 4.69
    k.shade(x, z, 2.97, 2.4)
    k.block(x, z, 2.54, 1.216)
    k.box(steel, x, 0.374, z, 0.122, 0.756, 0.122)
    k.box(steel, x, 0.032, z, 0.672, 0.054, 0.574)
    k.box(steel, x, 0.752, z, 1.44, 0.049, 0.931, 0.02)
    k.box(top, x, 0.781, z, 1.43, 0.012, 0.925)
    for (const s of [-1, 1]) {
      const u = x + s * 0.945
      k.bar(chair, [u, 0.432, z], [u, 0.472, z], 0.222, 0.222, 20)
      for (const t of [-1, 1]) {
        k.box(steel, u + s * 0.174, 0.439, z + t * 0.173, 0.031, 0.88, 0.031)
        k.box(steel, u - s * 0.141, 0.218, z + t * 0.173, 0.031, 0.436, 0.031)
      }
      for (const y of [0.65, 0.816]) k.box(steel, u + s * 0.173, y, z, 0.033, 0.056, 0.396)
      if (i === 1) people.seat(u, 0.469, z, (-s * pi) / 2)
    }
    if (i < 3) snack(x, z)
  }
}

export function tacoBell() {
  const k = new RoomKit('Taco Bell · 309 N Walnut', true),
    people = guests(k)
  finishes(k)
  mural(k)
  service(k)
  people.seat(0.23, 0.83, -8.76, -0.37, true)
  tables(k, people)
  k.done()
  return {
    scene: k.scene,
    allowed: (x: number, z: number) => x > -5.98 && x < 6.08 && z > -7.095 && z < 1.534 && k.clear(x, z),
    update: people.update,
    leave: people.leave,
  }
}
