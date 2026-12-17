import { m, material, rail } from './builder'
import { facade, glassPane } from './walnutFronts'
import { lettering } from './lettering'

// The GIS shell labelled The Tap spans several tenants. The Alley Bar's
// individual OSM outline is 6.75 m wide at the Gentry end of the row.
export function alleyFront() {
  const { block: b, windowBay, text, gooseneck } = facade(lettering(2), glassPane(), -766.18, -13.72, 0)
  const siding = material(0xd0cbb8),
    dark = material(0x362d2a),
    red = material(0x84252b)
  b(siding, 0, 2.37, 0.025, 6.82, 5.04, 0.39)
  for (let i = 0; i < 34; i++) b(m.cast, i * 0.2 - 3.3, 2.41, 0.223, 0.018, 4.88, 0.024, 0.84)
  for (const s of [-1, 1]) b(m.white, 3.34 * s, 2.4, 0.26, 0.147, 4.95, 0.17)
  b(m.iron, 0, 4.91, 0.23, 6.91, 0.139, 0.39)
  b(m.stone, 0, 2.19, 0.27, 5.82, 2.72, 0.13)
  windowBay(-0.85, 0.66, 3.78, 2.72, 3, 0.39)
  windowBay(1.84, 2.55, 1.49, 0.83, 1, 0.39)
  b(red, 1.84, 1.18, 0.39, 1.19, 2.45, 0.2)
  b(m.pane, 1.84, 1.68, 0.499, 0.99, 1.07, 0.046)
  b(m.brass, 1.38, 1.12, 0.537, 0.044, 0.31, 0.089)
  b(dark, 0, 4.13, 0.34, 4.58, 0.75, 0.197)
  text('ALLEY  BAR', 0, 4.14, 0.448, 4.42, 0.666, '#302621', '#ffd388', 'bold 92px Georgia')
  for (const u of [-1.45, 0, 1.45]) gooseneck(u, 4.739)
  text('OPEN', 1.839, 2.976, 0.59, 0.95, 0.312, '#231c23', '#ff817a')
  text('210', 1.84, 2.276, 0.528, 0.451, 0.174)
  text('13’s', -0.85, 2.91, 0.567, 0.56, 0.39, '#19242e', '#e76a54', 'italic bold 106px Georgia')
  for (let i = 0; i < 4; i++) b(m.cast, -1.172 + 0.61 * i, 0.335, 0.26, 0.071, 0.575, 0.063)
}

// Tall metal-framed glazing, a projecting marquee, neon and patio rails
// at FARM. The cellar door is an interpretation at the Kirkwood entrance.
export function cellarFront() {
  const {
    block: b,
    text,
    windowBay,
    door,
    at,
  } = facade(lettering(3), glassPane(), -559.75, 10.99, Math.PI - 0.008)
  const dark = material(0x30292a),
    red = material(0x6d2625)
  b(m.red, 0, 6.935, -0.086, 14.21, 14.55, 0.356)
  for (const y of [5.12, 9.39, 13.81, 14.13]) b(m.cast, 0, y, 0.141, 14.24, 0.194, 0.319)
  for (const u of [-6.77, -2.35, 2.35, 6.77]) {
    b(m.red, u, 6.925, 0.142, 0.55, 14.24, 0.34)
    for (const y of [4.86, 9.2, 13.55]) b(m.stone, u, y, 0.166, 0.686, 0.27, 0.395)
  }
  for (let i = -1; i <= 1; i++) {
    for (const y of [6.19, 10.4]) {
      windowBay(i * 4.5, y, 3.32, 2.42, 3, 0.183)
      b(m.stone, i * 4.5, y + 2.57, 0.204, 3.64, 0.248, 0.27)
    }
    if (i) windowBay(i * 4.5, 0.41, 3.89, 4.07, 3, 0.214)
  }
  door(0.78, 0, 1.91, 0.212, dark)
  door(-1.315, 0, 1.23, 0.208, red)
  b(dark, 0.71, 3.54, 0.757, 2.62, 0.46, 1.46)
  text('FARMbloomington', 0.71, 3.537, 1.509, 2.55, 0.342, '#182036', '#77ebff')
  text('ROOT CELLAR', -1.35, 3.007, 0.42, 1.67, 0.35, '#2b2222', '#ffd9a0', 'bold 88px Georgia')
  text('↓  108', -1.315, 1.69, 0.331, 0.668, 0.241, '#3e2a24', '#ffd48c')
  text('FarmBar', 4.48, 2.731, 0.421, 1.56, 0.445, '#122821', '#64ffc6', 'bold 86px Arial')
  text('Cocktails', -4.58, 2.761, 0.427, 1.87, 0.435, '#2a1b26', '#ff879f', 'italic bold 96px Georgia')
  for (const s of [-1, 1]) {
    for (const u of [2.57, 4.5, 6.43]) rail(m.iron, at(s * u, 0.011, 1.27), at(s * u, 1.06, 1.27), 0.029)
    for (const y of [0.347, 1.034]) {
      rail(m.iron, at(s * 2.57, y, 1.27), at(s * 6.43, y, 1.27), 0.033)
      rail(m.iron, at(s * 6.43, y, 0.33), at(s * 6.43, y, 1.27), 0.033)
    }
    for (let i = 0; i < 14; i++) b(m.brass, s * (2.61 + i * 0.284), 0.988, 1.286, 0.053, 0.077, 0.066)
  }
}
