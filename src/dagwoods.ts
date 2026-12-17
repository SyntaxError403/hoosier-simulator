import { RoomKit, wood, paint, pattern, seeded, glowing, rug } from './campusFurniture'
import { guests, litPrint, small, storefront } from './walnutDining'

// 116½ S Indiana, looking toward the order counter and back toward campus.
// https://www.restaurantji.com/in/bloomington/dagwoods-deli-sub-shop-/gallery/#id=NLSxYvA5uX.jpg
// https://www.restaurantji.com/in/bloomington/dagwoods-deli-sub-shop-/gallery/#id=JvcKGR5ZVU.jpg
// Estimates from floor tile and chair spacing. Back of house is scenery.
const red = 0xa63430,
  ivory = 0xffedbe,
  wall = 0xe8d686,
  sage = 0xb6b6a0
const pi = Math.PI
function newspaper(seed: number, tint: string) {
  const r = seeded(seed)
  return pattern(
    paint(512, 512, (c) => {
      c.fillStyle = tint
      c.fillRect(0, 0, 512, 512)
      for (let i = 0; i < 20; i++) {
        c.save()
        c.translate(9 + 125 * (i % 4) + 8 * r(), 7 + 99 * Math.floor(i / 4) + 7 * r())
        c.rotate((r() - 0.5) * 0.12)
        c.fillStyle = ['#f2e4ca', '#cdae82', '#d0cbbe', '#fffbec'][Math.floor(4 * r())]
        c.fillRect(0, 0, 112, 90)
        c.fillStyle = '#372a24'
        c.font = 'bold 14px Georgia'
        c.fillText(
          ['BLOOMINGTON', 'The Daily', 'DAGWOOD’S', 'INDIANA', 'SUB SHOP'][Math.floor(r() * 5)],
          5,
          16,
          100,
        )
        if (r() > 0.42) c.fillRect(5, 21, 48, 37)
        for (let j = 0; j < 16; j++)
          for (let a = 0; a < 2; a++) c.fillRect(5 + a * 53, j * 4 + 22, 33 + r() * 17, 1.6)
        c.restore()
      }
    }),
    1,
    1,
    0xffffff,
    0.2,
  )
}
export function dagwoods() {
  const k = new RoomKit('Dagwood’s Deli & Sub Shop', true),
    people = guests(k)
  const oak = wood(0xbe7542, 3),
    cherry = wood(0xb33d29, 1)
  const r = seeded(19)
  const tile = pattern(
    paint(256, 256, (c) => {
      c.fillStyle = '#6a5552'
      c.fillRect(0, 0, 256, 256)
      for (let i = 0; i < 16; i++) {
        c.fillStyle = ['#e3d8c9', '#ded4c6', '#d9c9bc'][i % 3]
        c.fillRect(64 * (i % 4) + 1, 64 * Math.floor(i / 4) + 1, 62, 62)
      }
      for (let i = 0; i < 3200; i++) {
        c.fillStyle = '#60432f0f'
        c.fillRect(r() * 256, r() * 256, 2, 2)
      }
    }),
    7,
    11,
  )
  k.box(tile, -2, -0.07, -5, 8, 0.14, 13)
  k.box(0x25242a, -2, 3.82, -5, 8, 0.12, 13)
  for (const x of [-6, 2]) {
    k.box(wall, x, 1.86, -5, 0.15, 3.8, 13)
    k.box(sage, x, 0.51, -5, 0.17, 1.02, 13)
    k.box(k.black, x, 0.05, -5, 0.19, 0.1, 13)
  }
  k.box(wall, -2, 1.88, 1.5, 8, 3.8, 0.14)
  storefront(k, -0.14, 1.37, 3.82, 2.94, 3, pi)
  storefront(k, -4.04, 1.37, 3.27, 2.94, 3, pi)
  k.box(k.black, 0, 1.17, 1.2, 1.12, 0.057, 0.07)
  k.flat(rug(0x54504c), 0, 0.012, 0.77, 1.12, 1.03, 0, -pi / 2)
  k.label('EXIT', 0, 3.29, 1.33, 0.44, 0.215, pi, '#472d2d', '#ff3931')
  k.label('DAGWOOD’S', -0.96, 2.6, 1.2, 1.27, 0.31, pi, '#382026', '#ffe369')
  const news = [newspaper(3, '#32221e'), newspaper(17, '#963527'), newspaper(26, '#473333')]
  const shade = glowing(0xec261e, 1.18)
  for (let i = 0; i < 4; i++) {
    const z = -0.62 - 1.96 * i
    k.box(k.black, 1.89, 2.06, z, 0.062, 1.21, 1.42)
    k.flat(news[i % 3], 1.85, 2.06, z, 1.35, 1.14, -pi / 2)
    for (const x of [1.43, -5.35]) {
      k.bar(k.black, [x, 2.47, z], [x, 3.8, z], 0.009)
      k.bar(shade, [x, 2.22, z], [x, 2.53, z], 0.038, 0.13, 18)
      k.bar(k.lamp, [x, 2.21, z], [x, 2.23, z], 0.12)
    }
  }
  function table(x: number, z: number, index: number, pair = false) {
    const w = pair ? 0.7 : 1.02
    k.block(x, z, w, 1.78, 0.17)
    k.shade(x, z, w + 1, 2.27)
    k.bar(k.black, [x, 0, z], [x, 0.052, z], 0.31, 0.31, 16)
    k.bar(k.black, [x, 0.044, z], [x, 0.74, z], 0.065)
    k.box(k.black, x, 0.75, z, w, 0.061, 0.85, 0.02)
    k.flat(news[index % 3], x, 0.782, z, w - 0.045, 0.81, 0, -pi / 2)
    for (const s of [-1, 1]) {
      const v = z + s * 0.68
      k.box(oak, x, 0.45, v, 0.445, 0.044, 0.43, 0.018)
      for (const side of [-1, 1]) {
        const a = x + side * 0.187
        k.bar(k.black, [a, 0, v - s * 0.17], [a, 0.45, v - s * 0.17], 0.021)
        k.bar(k.black, [a, 0, v + s * 0.15], [a, 0.87, v + s * 0.25], 0.021)
      }
      k.box(oak, x, 0.799, v + s * 0.25, 0.437, 0.188, 0.039, 0.016, 0, s * 0.1)
      k.box(k.black, x, 0.82, v + s * 0.25, 0.077, 0.048, 0.052, 0.018)
    }
    if (index === 1 || index === 5) {
      people.seat(x, 0.47, z - 0.68, 0)
      k.box(ivory, x, 0.792, z, 0.34, 0.014, 0.25)
      for (const [j, color] of [0xd48f39, 0x80a738, 0xaa5332, 0xf4ca57, 0xdf9944].entries())
        k.box(color, x, 0.809 + j * 0.017, z, 0.23, 0.022, 0.099, 0.01)
      k.bar(0xffce19, [x + 0.21, 0.788, z + 0.16], [x + 0.21, 0.954, z + 0.16], 0.054, 0.04)
      k.bar(ivory, [x + 0.21, 0.951, z + 0.16], [x + 0.21, 0.963, z + 0.16], 0.056)
    }
  }
  for (let i = 0; i < 3; i++) {
    table(1.41, -0.57 - i * 2.04, i, true)
    table(-1.65, -0.57 - i * 2.04, i + 3)
    table(-4.95, -0.57 - i * 2.04, i + 6)
  }
  // Red post and soffit, rear preparation opening and register.
  k.box(red, -3.38, 1.9, -5.62, 0.41, 3.8, 0.42)
  k.block(-3.38, -5.62, 0.41, 0.42)
  k.box(red, -2, 3.4, -8.03, 8, 0.72, 0.46)
  k.box(ivory, -2, 3.35, -9.82, 8, 0.14, 3.55)
  k.box(ivory, -2, 1.78, -11.5, 8, 3.56, 0.19)
  k.box(0xe3cbab, -2.87, 0.5, -8.46, 5.94, 1, 0.83)
  k.box(red, -2.87, 1.014, -8.46, 6.03, 0.06, 0.94)
  k.box(k.black, -2.87, 0.066, -8.025, 5.93, 0.13, 0.034)
  k.box(k.silver, -2.82, 0.49, -10.96, 5.97, 0.98, 0.74)
  for (let i = 0; i < 8; i++)
    k.box(i % 2 ? k.silver : 0xb3aaa7, -5.43 + i * 0.75, 0.54, -10.57, 0.72, 0.84, 0.036)
  k.box(k.black, -3.65, 1.1, -8.47, 0.47, 0.1, 0.39)
  k.box(k.black, -3.65, 1.31, -8.52, 0.43, 0.32, 0.076, 0.02, 0, -0.15)
  k.label('ORDER HERE', -3.64, 1.32, -8.44, 0.4, 0.121, 0, '#211923', '#fff3d7')
  for (const x of [-2.27, -0.89]) {
    k.bar(k.silver, [x, 1.04, -8.2], [x, 1.55, -8.2], 0.019)
    k.box(k.silver, x, 1.54, -8.29, 1.39, 0.033, 0.32)
    for (let j = 0; j < 3; j++) {
      k.box(k.silver, x - 0.45 + j * 0.45, 1.063, -8.48, 0.39, 0.056, 0.28)
      k.box([0x7ead52, 0xb94632, 0xe1bd5c][j], x - 0.45 + j * 0.45, 1.098, -8.48, 0.32, 0.023, 0.22)
    }
  }
  people.seat(-2.17, 0.84, -9.53, 0.03, true)
  const menu = litPrint(1024, 256, (c) => {
    const names = [
      'Dagwood Supreme',
      'Ultimate Turkey',
      'The Italian',
      'The Club',
      'Roast Beef',
      'Chicken Salad',
    ]
    for (let i = 0; i < 6; i++) {
      const u = 170 * i
      c.fillStyle = '#40291e'
      c.fillRect(u, 0, 172, 256)
      c.fillStyle = '#f5d687'
      c.fillRect(u + 3, 3, 165, 250)
      c.fillStyle = '#972c1c'
      c.font = 'bold 18px Georgia'
      c.fillText(['DAGWOOD’S', 'DELI SUBS', 'SPECIALS', 'CLASSICS', 'SIDES', 'DRINKS'][i], u + 11, 28, 148)
      c.fillStyle = '#3b2517'
      c.font = 'bold 13px Georgia'
      for (let j = 0; j < 6; j++) {
        c.fillText(
          i < 4
            ? names[(i + j) % 6]
            : (i === 4
                ? ['Chips', 'Pickle', 'Soup', 'Potato Salad', 'Cookies', 'Brownie']
                : ['Pepsi', 'Tea', 'Lemonade', 'Water', 'Coffee', 'Soda'])[j],
          u + 12,
          53 + 34 * j,
        )
        for (let n = 0; n < 2; n++) c.fillRect(u + 12, 59 + 34 * j + n * 5, 78 + r() * 61, 1.2)
      }
    }
  })
  k.flat(menu, -2.72, 2.39, -10.41, 5.45, 1.29)
  // Right-side drink station and cold case
  k.box(cherry, 1.41, 0.49, -7.06, 0.99, 0.98, 2.83)
  k.box(k.black, 1.4, 1, -7.06, 1.08, 0.07, 2.89)
  k.block(1.41, -7.06, 1.05, 2.89)
  k.box(k.black, 1.57, 1.55, -6.58, 0.62, 1.04, 1.29, 0.042)
  k.label('pepsi', 1.24, 1.89, -6.58, 1.21, 0.31, -pi / 2, '#064894', '#ffffff', 'bold 80px Arial')
  for (let i = 0; i < 7; i++) {
    const z = -7.06 + i * 0.16
    k.box(k.silver, 1.18, 1.57, z, 0.19, 0.114, 0.118)
    k.bar(k.black, [1.12, 1.39, z], [1.12, 1.53, z], 0.023)
  }
  k.box(k.black, 0.91, 1.14, -9.5, 1.31, 2.28, 0.89)
  for (let j = 0; j < 5; j++) {
    const y = 0.25 + j * 0.334
    k.box(k.silver, 0.91, y, -9.01, 1.19, 0.035, 0.19)
    for (let i = 0; i < 7; i++) {
      const x = 0.41 + i * 0.164
      k.bar([0x813b1a, 0x679e53, 0x3472ab][(j + i) % 3], [x, y + 0.025, -9], [x, y + 0.22, -9], 0.058)
      k.bar(ivory, [x, y + 0.22, -9], [x, y + 0.27, -9], 0.024, 0.057)
    }
  }
  for (const x of [-4.7, -2, 0.3]) k.box(k.lamp, x, 3.233, -9.29, 1.31, 0.036, 0.35)
  if (!small) {
    k.point(-2.28, 2.79, -8.69, 15, 6)
    k.point(-1.79, 2.72, 0.6, 13, 6, 0xe6f4ff)
  }
  k.done()
  return {
    scene: k.scene,
    allowed: (x: number, z: number) => x > -5.68 && x < 1.68 && z > -7.77 && z < 1.03 && k.clear(x, z),
    update: people.update,
    leave: people.leave,
  }
}
