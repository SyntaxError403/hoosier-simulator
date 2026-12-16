import * as T from 'three/webgpu'
import { pi, type Kit, iron, crimson, pearl } from './arenaKit'
import { foot } from './arenaFloor'

export function overhead(k: Kit) {
  const { group, box, pole, graphics: g, glints, bulbs, glow } = k
  // Main acoustic ceiling, suspended elliptical rigging deck and maintenance grid.
  box(0x948779, 0, 36.42, 0, 105, 0.72, 68)
  for (let i = -27; i <= 27; i++) {
    const x = i * 1.86,
      h = 35.76 - 0.00099 * x * x
    box(0xaea397, x, h, 0, 1.852, 0.39, 66, 0, 0.95 + 0.054 * Math.sin(i), k.solid, 0, -0.00198 * x)
    box(0x70675d, x + 0.875, h - 0.28, 0, 0.07, 0.22, 66)
  }
  const grid = new T.Mesh(
    new T.CylinderGeometry(1, 1, 1, 96).scale(10.65, 2.2, 24.51),
    new T.MeshStandardMaterial({ color: 0x17161c, roughness: 0.78 }),
  )
  grid.position.y = 30.86
  group.add(grid)
  for (let x = -10; x <= 10; x++) {
    const length = 24.65 * Math.sqrt(1 - (x / 10.66) ** 2)
    box(0x37353b, x, 29.53, 0, 0.094, 0.37, length * 2)
  }
  for (let z = -24; z <= 24; z++) {
    const length = 10.64 * Math.sqrt(1 - (z / 24.55) ** 2)
    box(0x34323c, 0, 29.47, z, 2 * length, 0.29, 0.079)
  }
  for (let i = 0; i < 160; i++) {
    const theta = (2 * pi * i) / 160
    pole(
      iron,
      [10.69 * Math.cos(theta), 29.68, 24.57 * Math.sin(theta)],
      [10.69 * Math.cos(theta), 31.89, 24.57 * Math.sin(theta)],
      0.043,
    )
  }
  for (const side of [-1, 1]) {
    for (const u of [13.15, 14.07]) {
      for (const y of [26.69, 27.79]) pole(0xaba5a3, [side * u, y, -24], [side * u, y, 24], 0.082)
      for (let j = -20; j < 20; j++) {
        pole(
          0xa4a4a3,
          [side * u, 26.69 + (j % 2 ? 1.1 : 0), j * 1.2],
          [side * u, 26.69 + (j % 2 ? 0 : 1.1), (j + 1) * 1.2],
          0.053,
        )
      }
    }
    for (let i = -4; i <= 4; i++) {
      const z = i * 5.6
      pole(iron, [side * 13.53, 27.31, z], [side * 14.77, 35.83, z], 0.07)
      box(0x9b9384, side * 13.58, 27.26, z, 1.36, 0.57, 0.36)
    }
    // Long ranks of lamps at the catwalk, with local spill on the lenses.
    for (let i = -25; i <= 25; i++) {
      if (i % 13 === 0) continue
      const z = 0.897 * i
      box(iron, side * 13.49, 26.66, z, 0.91, 0.674, 0.784, 0, 1, glints, 0, -side * 0.45)
      box(0xeaf5ff, side * 13.29, 26.31, z, 0.77, 0.124, 0.686, 0, 5.8, bulbs, 0, -side * 0.45)
      box(0xb9dcff, side * 13.21, 26.1, z, 5.6, 5.6, 1, 0, 1, glow, -pi / 2, -side * 0.45)
    }
    for (const end of [-1, 1]) {
      // Separate, slightly splayed speaker arrays.
      for (let i = 0; i < 8; i++) {
        const t = i * 0.115
        box(
          0x1b1a21,
          side * (9.8 - 0.22 * t),
          27.93 - i * 0.389,
          end * (12.8 - 0.83 * t * t),
          1.04,
          0.38,
          0.76,
          side * 0.39,
          1,
          glints,
          -end * t,
        )
        box(
          0x38363c,
          side * (9.78 - 0.22 * t),
          27.88 - i * 0.389,
          end * (12.39 - 0.83 * t * t),
          1.05,
          0.302,
          0.04,
          side * 0.39,
          1,
          glints,
          -end * t,
        )
      }
      for (const y of [26.93, 28.11]) pole(pearl, [-13.6, y, end * 22.83], [13.6, y, end * 22.83], 0.058)
      for (let i = 0; i <= 14; i++) {
        const x = (i - 7) * 0.921
        box(iron, x, 26.77, end * 22.83, 0.74, 0.61, 0.71)
        box(0xfff9ee, x, 26.415, end * 22.7, 0.639, 0.122, 0.533, 0, 4.23, bulbs, end * 0.4)
        box(0xc6defc, x, 26.19, end * 22.55, 3.61, 3.61, 1, 0, 0.86, glow, -pi / 2)
      }
    }
  }
  // Four video faces and the lighter triangular truss between them. Dimensions
  // are from the IU Athletics 2016 dedication release. Supports tilt the screens
  // down so the court-level view sees the complete face.
  const bigW = 31.2 * foot,
    bigH = 17.7 * foot,
    smallW = 19.8 * foot,
    smallH = 10.4 * foot
  const Y = 10.56,
    tilt = 0.165
  box(0x15131a, 0, Y, 0, 5.57, 4.94, 8.62)
  for (const side of [-1, 1]) {
    const yaw = (side * pi) / 2,
      az = side < 0 ? pi : 0
    box(0x17161c, side * 3.53, Y, 0, bigW + 0.37, bigH + 0.35, 0.51, yaw, 1, k.solid, tilt)
    g.sign(g.main, side * 3.806, Y - 0.043, 0, bigW, bigH, yaw, 'screen', tilt)
    box(0x18141b, side * 4.04, Y + 3.1, 0, 9.62, 0.649, 0.25, yaw)
    g.sign(g.title, side * 4.183, Y + 3.1, 0, 9.57, 0.598, yaw)
    box(iron, 0, Y + 0.29, side * 5.14, smallW + 0.27, smallH + 0.263, 0.57, az, 1, k.solid, tilt)
    g.sign(g.main, 0, Y + 0.248, side * 5.448, smallW, smallH, az, 'screen', tilt)
    box(crimson, 0, Y - 1.97, side * 4.628, 5.66, 1.18, 0.48)
    g.sign(g.endmark, 0, Y - 1.96, side * 4.884, 4.73, 1.08, az)
    box(iron, 0, Y + 2.349, side * 5.37, 6.23, 0.51, 0.31)
    g.sign(g.title, 0, Y + 2.349, side * 5.536, 6.14, 0.397, az)
    for (const end of [-1, 1]) {
      const anchor: [number, number, number] = [side * 3.47, 13.15, end * 4.26]
      pole(iron, anchor, [side * 4.88, 29.7, end * 6.04], 0.039)
      pole(iron, anchor, [side * 2.35, 29.8, end * 3.9], 0.028)
      for (let j = 0; j < 5; j++) {
        const y = 8.6 + j * 1.01
        pole(pearl, [side * 3.15, y, end * 5.07], [side * (3.35 + 0.16 * j), y + 0.875, end * 4.71], 0.074)
        pole(pearl, [side * 3.15, y + 0.875, end * 5.07], [side * (3.35 + 0.16 * j), y, end * 4.71], 0.074)
      }
    }
  }
  const bottom = new T.Mesh(
    new T.CylinderGeometry(2.92, 2.73, 0.56, 60),
    new T.MeshStandardMaterial({ color: 0x28252c }),
  )
  bottom.position.y = 7.96
  group.add(bottom)
  const accent = new T.Mesh(
    new T.TorusGeometry(2.57, 0.072, 8, 72).rotateX(pi / 2),
    new T.MeshBasicMaterial({ color: 0xfff3c6 }),
  )
  accent.position.y = 7.64
  group.add(accent)
  g.sign(g.logo, 0, 7.628, 0, 3.9, 2.26, 0, 'screen', pi / 2)
}
