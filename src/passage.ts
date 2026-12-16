import * as T from 'three/webgpu'
import { materialColor } from 'three/tsl'
import { m, material, add, box, rail } from './builder'
import { stepCount, stepRun, topX, bottomX, deckHeight, stairRails, railRadius } from './pubSite'
import { lettering } from './lettering'
import { randomSource } from './site'

export function passage() {
  const signs = lettering(),
    pi = Math.PI,
    rand = randomSource(1976)
  const black = material(0x31272a, '', 0.41, 0.37),
    walnut = material(0x8a5536, 'bark', 0.68, 0, 0.08)
  const plaster = material(0xe3d7c1, 'concrete', 0.82, 0, 0.28)
  const amber = material(0xffde9f)
  amber.emissiveNode = materialColor.rgb.mul(4.3)
  const red = material(0xaf1430)
  const linen = material(0xf8edd7)
  // Through arcade and the exposed services at the back of the square.
  box(plaster, 13.15, 3.128, -16, 3.92, 0.32, 14)
  box(m.rough, 14.83, 1.46, -16, 0.56, 3.52, 14, 0, 0.74)
  box(m.rough, 11.47, 1.46, -17.15, 0.56, 3.52, 11.7, 0, 0.68)
  box(m.cast, 13.15, -0.007, -15.5, 2.84, 0.043, 15, 0, 0.63)
  for (const x of [11.82, 14.48]) {
    rail(black, [x, 2.77, -9], [x, 2.77, -23], 0.069)
    for (let i = 0; i < 9; i++) {
      const z = -9.49 - 1.57 * i
      if (x < 12 && z > -11.36) continue
      box(m.cast, x, 0.154, z, 0.068, 0.303, 1.54)
      rail(black, [x, 2.765, z], [x, 3, z], 0.035)
    }
  }
  for (const z of [-10.18, -13.8, -17.52, -21.3]) {
    box(black, 13.15, 2.942, z, 1.11, 0.088, 0.291)
    box(amber, 13.15, 2.888, z, 0.973, 0.033, 0.185)
  }
  for (const z of [-13.31, -16.9, -20.45]) {
    box(black, 14.48, 1.16, z, 0.159, 2.34, 1.74)
    box(m.pane, 14.363, 1.44, z, 0.09, 1.51, 1.56)
    box(walnut, 14.369, 0.31, z, 0.129, 0.532, 1.52)
    for (const side of [-1, 1])
      rail(m.brass, [14.234, 0.94, z + side * 0.654], [14.234, 1.37, z + side * 0.654], 0.023)
  }
  signs('RAMEN    •    YATAGARASU', 14.362, 2.478, -16.9, 3.23, 0.396, -pi / 2, '#211d20')
  signs('KIRKWOOD   ↑', 13.15, 2.672, -22.91, 1.95, 0.297, pi, '#281f20')
  box(black, 13.15, 2.673, -22.88, 2.04, 0.353, 0.054)
  // Sign is visible from the street where the masonry arch used to dead-end.
  box(black, 12.775, 2.49, -10.2, 1.829, 0.473, 0.083)
  rail(black, [12.01, 2.51, -10.2], [12.01, 3, -10.2], 0.022)
  rail(black, [13.5, 2.51, -10.2], [13.5, 3, -10.2], 0.022)
  signs(
    '←  THE UPSTAIRS PUB',
    12.775,
    2.49,
    -10.154,
    1.788,
    0.387,
    0,
    '#891629',
    '#fff3df',
    'bold 82px Georgia',
  )
  signs(
    'THE UPSTAIRS PUB  →',
    12.775,
    2.49,
    -10.246,
    1.788,
    0.387,
    pi,
    '#891629',
    '#fff3df',
    'bold 82px Georgia',
  )
  // Cut into the Jimmy John's side of the arcade. The stairs are 21 separate
  // treads over a continuous walking surface with a broad landing at the top.
  const height = deckHeight / stepCount
  for (let i = 0; i < stepCount; i++) {
    const x = bottomX - (i + 0.5) * stepRun,
      y = height * (i + 1)
    box(m.cast, x, y * 0.5, -10.17, stepRun + 0.001, y, 2.2)
    box(black, x + 0.007, y, -10.17, stepRun + 0.021, 0.046, 2.18)
    box(m.brass, x + stepRun * 0.41, y + 0.024, -10.17, 0.025, 0.009, 2.138)
  }
  box(m.red, 7.93, 4.89, -11.35, 7.84, 3.35, 0.171)
  box(plaster, 8.816, 4.89, -9.01, 5.923, 3.35, 0.141)
  for (const z of stairRails) {
    rail(black, [bottomX, 0.974, z], [topX, 4.526, z], railRadius)
    for (let i = 0; i < stepCount; i += 2) {
      const x = bottomX - (i + 0.5) * stepRun
      rail(black, [x, height * i, z], [x, height * (i + 0.5) + 0.97, z], 0.021)
    }
  }
  for (const z of [-9.04, -11.3])
    for (const x of [5.13, 7.07, 9.01]) {
      const facing = z > -10 ? pi : 0
      if (x < 5.8 && z > -10) continue
      const y = 5.26 - (x - 5.13) * 0.55
      const k = z > -10 ? -1 : 1
      box(black, x, y, z + k * 0.081, 1.24, 1.01, 0.096)
      signs(
        x < 6 ? 'UPSTAIRS' : x < 8 ? 'BLOOMINGTON' : 'KIRKWOOD',
        x,
        y,
        z + k * 0.136,
        1.15,
        0.902,
        facing,
        '#831e23',
      )
    }
  for (const x of [4.84, 6.63, 8.42, 10.21]) {
    rail(black, [x, 6.47, -10.17], [x, 6.243, -10.17], 0.022)
    add(new T.SphereGeometry(0.095, 12, 7), amber, [x, 6.21, -10.17])
  }
  // Upper bar, glass-front coolers, trophy shelves and open patio doorway.
  box(walnut, 8.888, 4.028, -8.545, 5.75, 0.96, 0.7)
  box(black, 8.888, 4.558, -8.545, 5.94, 0.128, 0.964, 0.026)
  for (const y of [4.636, 5.134, 5.632]) {
    box(walnut, 9.02, y, -8.78, 5.351, 0.043, 0.259)
    for (let j = 0; j < 24; j++) {
      const x = 6.53 + j * 0.211
      const tint = [m.brass, black, red, linen][Math.floor(rand() * 4)]
      const high = y + 0.168 + rand() * 0.09
      rail(tint, [x, y, -8.76], [x, high, -8.76], 0.058, 0.053)
      rail(tint, [x, high, -8.76], [x, high + 0.112, -8.76], 0.021)
    }
  }
  for (const x of [4.7, 6.8, 9, 10.91]) {
    rail(black, [x, 6.54, -7.47], [x, 6.02, -7.47], 0.023)
    rail(black, [x, 6.029, -7.47], [x, 5.818, -7.47], 0.063, 0.216)
    rail(amber, [x, 5.816, -7.47], [x, 5.787, -7.47], 0.172)
  }
  for (const z of [-5.042, -7.242]) box(walnut, 11.88, 4.828, z, 0.347, 2.575, 0.107)
  signs('P A T I O    →', 11.745, 5.998, -6.13, 1.41, 0.261, -pi / 2, '#301919')
  signs('EXIT', 12.045, 6.123, -6.13, 0.581, 0.24, pi / 2, '#761323')
}
