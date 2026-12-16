import { audience } from './crowd'
import { randomSource } from './site'
import { type Kit, type XYZ, pi, iron, chalk, pearl, crimson, enamel } from './arenaKit'

// Six radial seating sections on each main bank with the suspended balcony
// above them. The shallow bow in plan and the ascending front edge are separate.
export function bowl(k: Kit, rng: () => number) {
  const { box, pole, chair, glints, glazing, graphics: g } = k
  const half = 31.8
  const fans=audience(k.group,randomSource(1987))
  for (const side of [-1, 1]) {
    const yaw = (-side * pi) / 2
    box(0x575058, side * 51.4, 18, 0, 1.1, 39, 69)
    for (const upper of [false, true]) {
      const rows = upper ? 16 : 46,
        step = upper ? 0.807 : 0.758
      const X = (r: number, z: number) =>
        side * ((upper ? 36.9 : 13.47) + step * r + (upper ? 0.92 : 1.68) * (z / half) ** 2)
      const Y = (r: number, z: number) =>
        upper
          ? 24.6 + 0.495 * r + 0.71 * (z / half) ** 2
          : 1.64 + 0.299 * r + 0.00304 * r * r + (4.61 - 0.076 * r) * (z / half) ** 2
      const angle = (z: number) => side * Math.atan(((upper ? 1.84 : 3.36) * z) / (half * half))
      // The lower seat decks are visibly stepped, with the tread shadow darkening
      // toward the upper rows under the balcony.
      for (let j = 0; j < rows; j++) {
        const tone = upper ? 0.86 - 0.031 * j : 1.03 - 0.009 * j - (j > 30 ? 0.023 * (j - 30) : 0)
        for (let l = 0; l < 18; l++) {
          const z = ((l - 8.5) * half) / 9
          const pitch = -Math.atan((Y(j, z + 1) - Y(j, z - 1)) * 0.5)
          box(
            0x827773,
            X(j, z),
            Y(j, z) - 0.307,
            z,
            step + 0.09,
            0.614,
            half / 9 + 0.081,
            angle(z),
            tone,
            k.solid,
            pitch,
          )
        }
        for (let sector = -3; sector < 3; sector++) {
          const center = ((sector + 0.5) * half) / 3
          for (let i = 0; i < 19; i++) {
            const z = center + (i - 9) * 0.496
            const gap = Math.abs(i - 9) > 7 && j >= (upper ? 7 : 24) && j < (upper ? 11 : 29)
            if (gap) continue
            const direction=yaw+angle(z)
            chair(X(j, z), Y(j, z), z, direction, tone * (0.82 + 0.26 * rng()))
            fans.place(X(j,z)+0.095*Math.sin(direction),Y(j,z)+0.412,z+0.095*Math.cos(direction),direction,tone*1.15)
          }
        }
      }
      // Aisle stairs, landings, and repeated handrail sections.
      for (let l = -2; l <= 2; l++) {
        const z = (l * half) / 3
        const loc = (r: number, h: number): XYZ => [X(r, z), Y(r, z) + h, z]
        for (let j = 1; j < rows; j++) {
          const mid = (Y(j, z) + Y(j - 1, z)) * 0.5
          box(0xc0ac98, X(j - 0.75, z), mid - 0.125, z, 0.385, 0.25, 1.09, angle(z), 0.69)
          if (j % 4 === 0) {
            const a = j - 3.85,
              b = j - 0.43
            pole(iron, loc(a, 0), loc(a, 0.83), 0.032)
            pole(iron, loc(b, 0), loc(b, 0.83), 0.032)
            pole(iron, loc(a, 0.83), loc(b, 0.83), 0.033)
            pole(iron, loc(a, 0.41), loc(b, 0.41), 0.017)
          }
        }
        const j = upper ? 8 : 25
        box(iron, X(j, z), Y(j, z) + 1, z, 0.61, 2.15, 2.48, angle(z))
        box(enamel, X(j, z) - side * 0.04, Y(j, z) + 2.15, z, 0.81, 0.48, 2.78, angle(z))
        g.sign(g.exit, X(j, z) - side * 0.456, Y(j, z) + 2.15, z, 0.93, 0.24, yaw)
      }
      for (let i = 0; i < 36; i++) {
        const z = ((i - 17.5) * half) / 18
        const xx = X(-0.53, z),
          hy = Y(0, z)
        const slope = -Math.atan((Y(0, z + 1) - Y(0, z - 1)) * 0.5)
        if (upper) {
          box(0xd5c8b9, xx, hy - 0.43, z, 0.38, 1.28, 1.84, angle(z), 1, k.solid, slope)
          box(iron, xx - side * 0.203, hy - 0.3, z, 0.04, 0.144, 0.42, angle(z))
          box(0x554f53, xx + side * 6.03, hy - 1.12, z, 12.18, 0.26, 1.94, angle(z))
          box(iron, xx + side * 5.74, hy - 1.42, z, 11.4, 0.35, 0.14, angle(z))
        } else {
          box(0xe9decd, xx, hy / 2 - 0.22, z, 0.48, hy + 0.43, 1.89, angle(z))
          box(glassTint, xx - side * 0.12, hy + 0.43, z, 0.061, 0.88, 1.82, angle(z), 1, glazing, slope)
          box(enamel, xx - side * 0.165, hy + 0.89, z, 0.103, 0.085, 1.85, angle(z), 1, glints, slope)
          box(iron, xx - side * 0.158, hy + 0.456, z + 0.86, 0.041, 0.86, 0.04)
        }
      }
    }
    // Retractable wood benches and a pair of entrances either side of each
    // scorer's table. Rear bulkheads follow the lower bowl's rise.
    for (let n = 0; n < 6; n++) {
      const h = 0.187 + n * 0.226,
        x = side * (10.02 + n * 0.56)
      for(let i=-23;i<=23;i++) fans.place(x,h+0.091,i*0.55,yaw,1.28,true)
      box(0x625048, x, h / 2, 0, 0.57, h, 26.3)
      box(0xbb8153, x, h + 0.038, 0, 0.6, 0.095, 26.35)
      box(0x601a26, x - side * 0.29, h + 0.022, 0, 0.049, 0.08, 26.34)
    }
    for (const end of [-1, 1]) {
      const z = end * 16.11,
        x = side * 12.83
      box(iron, x, 1.38, z, 0.91, 2.78, 3.38)
      for (const a of [-1, 1]) {
        box(0xb8aa9c, x - side * 0.32, 1.52, z + 1.77 * a, 0.9, 3.04, 0.24)
        pole(chalk, [x - side * 0.59, 0.56, z + a * 1.47], [x - side * 2.56, 0.56, z + a * 1.47], 0.043)
      }
      box(enamel, x - side * 0.31, 3.04, z, 0.92, 0.76, 4.07)
      g.sign(g.aux, x - side * 0.788, 3.03, z, 2.81, 0.668, yaw)
    }
  }
  // Two contrasting end zones. Flat timber bleachers flank the elevated loges.
  for (const end of [-1, 1]) {
    const az = end < 0 ? 0 : pi
    const face = (d: number) => end * d
    box(0xb0a79c, 0, 16, face(33.43), 104, 40, 1.16)
    for (let a = -29; a <= 29; a++) {
      const x = a * 1.736
      for (let j = 0; j < 6; j++) {
        const y = 4.65 + j * 5.8
        const wash = 0.65 + 0.49 * Math.max(0, 1 - Math.abs(x) / 24) + rng() * 0.125
        box(0xcbbdae, x, y, face(32.784), 1.719, 5.774, 0.148, 0, wash, k.acoustic)
      }
    }
    box(0xc7bba9, 0, 6.65, face(31.33), 32, 0.41, 4.02)
    for (let j = 0; j < 19; j++) {
      const y = (j + 1) * 0.344,
        z = face(19.16 + j * 0.58)
      box(0x594538, 0, y - 0.245, z, 30.36, 0.49, 0.608)
      for (const [x, w] of [
        [-12.01, 6.15],
        [-4.145, 7.17],
        [4.145, 7.17],
        [12.01, 6.15],
      ]) {
        const spots=Math.floor(w/0.535)
        for(let i=0;i<spots;i++) fans.place(x+(i+0.5-spots/2)*0.535,y+0.05,z-end*0.13,az,1.16,true)
        box(0xbb8542, x, y - 0.161, z - end * 0.201, w, 0.303, 0.22, 0, 0.93 + rng() * 0.117)
        box(0x915124, x, y - 0.05, z - end * 0.315, w, 0.043, 0.012)
        for (let i = 0; i < Math.floor(w / 0.547); i++)
          box(0x71452c, x - w * 0.5 + 0.266 + 0.547 * i, y - 0.17, z - end * 0.316, 0.05, 0.028, 0.009)
        box(0xe6b466, x, y + 0.006, z - end * 0.082, w, 0.063, 0.47, 0, 0.97 + rng() * 0.15)
        box(0x805229, x, y - 0.027, z - end * 0.311, w, 0.037, 0.034)
      }
      for (const x of [-8.335, 0, 8.335]) {
        box(0x878585, x, y - 0.223, z - end * 0.167, 1.13, 0.365, 0.47)
        if (j % 4 === 0 && j < 17) {
          const rise = 1.02 + Math.min(3, 18 - j) * 0.344
          const A: XYZ = [x, y + 0.94, z],
            B: XYZ = [x, y + rise, z + end * 1.73]
          pole(iron, A, B, 0.033)
          pole(iron, A, [x, y, z], 0.03)
          pole(iron, B, [x, y + rise - 0.94, z + end * 1.73], 0.03)
        }
      }
    }
    for (const side of [-1, 1]) {
      const x = side * 15.44
      box(chalk, x, 3.02, face(25.2), 0.43, 6.89, 12.67)
      box(iron, x, 1.48, face(18.79), 2.26, 2.94, 0.42)
      box(enamel, x, 3.17, face(18.6), 2.47, 0.49, 0.18)
      g.sign(g.exit, x, 3.17, face(18.49), 1.14, 0.32, az)
    }
    for (let j = -11; j <= 11; j++) {
      const x = j * 1.29
      box(glassTint, x, 7.21, face(29.32), 1.24, 0.94, 0.029, 0, 1, glazing)
      box(iron, x + 0.63, 7.23, face(29.32), 0.037, 0.99, 0.041)
    }
    pole(iron, [-14.82, 7.71, face(29.32)], [14.82, 7.71, face(29.32)], 0.037)
    if (end < 0) {
      box(chalk, 0, 12.2, -32.45, 31.2, 11.82, 0.52)
      for (let j = -2; j <= 2; j++) {
        const x = j * 5.43
        box(0x77122b, x, 12.33, -32.11, 2.64, 11.07, 0.178)
        if (j % 2 === 0) {
          box(0x3b1c22, x, 7.98, -31.96, 1.35, 2.33, 0.16)
          g.sign(g.exit, x, 9.33, -31.94, 0.69, 0.211)
        }
      }
      box(chalk, 0, 18.31, -30.48, 32, 0.79, 4.8)
      for (const y of [17.36, 17.71]) pole(pearl, [-10.25, y, -29.6], [10.25, y, -29.6], 0.044)
      for (let i = 0; i < 53; i++) {
        const x = -10.25 + i * 0.386
        pole(pearl, [x, i % 2 ? 17.71 : 17.36, -29.6], [x + 0.386, i % 2 ? 17.36 : 17.71, -29.6], 0.022)
      }
      // The five championship years read left-to-right from the hardwood.
      g.championships.forEach((rect, i) => {
        const x = 3.386 * (i - 2)
        g.sign(rect, x, 13.98, -29.47, 2.783, 6.78, 0, 'fabric')
        box(iron, x, 17.42, -29.51, 2.87, 0.082, 0.104)
        box(pearl, x, 17.89, -29.44, 0.74, 0.09, 0.27, 0, 2.5, k.bulbs)
        box(0xffffff, x + 0.18, 13.69, -31.96, 4.03, 8.46, 1, 0, 1, k.shades)
      })
    } else {
      // South club suite windows and conference championship wall.
      box(0x292834, 0, 12.11, 32.29, 30.9, 11.74, 0.77)
      for (let j = -9; j <= 9; j++) {
        box(0x415057, j * 1.58, 10.51, 31.77, 1.56, 6.79, 0.14, 0, 0.71 + rng() * 0.83)
        box(iron, j * 1.58 + 0.76, 10.52, 31.52, 0.074, 6.8, 0.42)
        box(0xb39879, j * 1.58, 9.99, 31.58, 0.88, 0.061, 0.08)
      }
      box(chalk, 0, 11.52, 30.85, 31, 0.67, 3.62)
      g.sign(g.club, 0, 11.52, 28.988, 7.82, 0.625, pi)
      for (let j = -18; j <= 18; j++){
       chair(j * 0.61, 11.91, 30.28, pi, 1.2)
       fans.place(j*0.61,12.322,30.18,pi)
      }
      box(chalk, 0, 15.56, 31.12, 31.7, 0.68, 3.25)
      g.accolades.forEach((rect, i) => g.sign(rect, (3 - i) * 3.9, 20.26, 30.09, 3.49, 8.251, pi, 'fabric'))
      g.sign(g.flag, 19.24, 20.26, 32.27, 5.39, 3.38, pi, 'fabric')
    }
    for (let i = -12; i <= 12; i++) box(iron, i * 1.264, 21.94, face(32.62), 0.691, 0.16, 0.11)
    for (const side of [-1, 1]) {
      // The raised center bay is framed by the two raking walls.
      box(0x8f8579, side * 22.77, 24.226, face(32.54), 0.222, 27.2, 0.343, 0, 1, k.solid, 0, -side * 0.684)
      box(0x726457, side * 18.02, 22.41, face(32.28), 1.37, 3.62, 0.47, 0, 0.62, k.solid, 0, -side * 0.684)
      box(0x413d41, side * 17.9, 22.55, face(31.98), 1.05, 3.21, 0.44, 0, 0.58, k.solid, 0, -side * 0.684)
      for (let n = 0; n < 11; n++) {
        const y = 21.23 + n * 0.243
        box(iron, side * (16.88 + 0.198 * n), y, face(31.72), 1.29, 0.052, 0.37)
      }
      box(0x787173, side * 17.28, 20.62, face(31.33), 2.51, 0.18, 2.72)
      for (const x of [16.04, 18.52])
        pole(iron, [side * x, 20.71, face(29.97)], [side * x, 21.64, face(29.97)])
      pole(iron, [side * 16.04, 21.64, face(29.97)], [side * 18.52, 21.64, face(29.97)])
    }
  }
  return fans.finish()
}
const glassTint = 0x94a7ac
