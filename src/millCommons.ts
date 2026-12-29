import * as T from 'three/webgpu'
import { add, box, rail, material, type Mat } from './builder'
import type { lettering } from './lettering'
import { loft as y, receptionDesk } from './tradesSite'

const felt = material(0x214253),
  linen = material(0xada79e),
  porcelain = material(0xf6efe4),
  charcoal = material(0x212024),
  stainless = material(0x959998, '', 0.29, 0.56),
  rust = material(0xb85328)
type Print = ReturnType<typeof lettering>

// The internal corridor follows the brick wall from reception to the café.
// Closed doors sit behind timber reveals, on the opposite side from the booths.
export function commons(print: Print, oak: Mat, light: Mat, brass: Mat) {
  const west = -910.48
  box(porcelain, -909, y + 1.525, -665.8, 2.77, 3.05, 6.48)
  box(oak, -908.08, y + 3.075, -665.8, 4.65, 0.144, 6.48)
  box(charcoal, west + 0.042, y + 0.069, -665.8, 0.113, 0.138, 6.48)
  for (const [i, name] of ['RESTROOM', 'RESTROOM', 'FAMILY'].entries()) {
    const z = -667.96 + i * 2.16
    box(charcoal, west + 0.046, y + 1.13, z, 0.064, 2.26, 1.13)
    box(oak, west + 0.038, y + 1.104, z, 0.078, 2.208, 1.065, 0, 0.72)
    for (const side of [-1, 1]) {
      box(oak, west - 0.03, y + 1.17, z + side * 0.613, 0.211, 2.34, 0.084)
      box(porcelain, west + 0.03, y + 1.515, z + side * 0.849, 0.19, 3.03, 0.381)
      for (const h of [0.27, 1.1, 1.96])
        box(stainless, west - 0.015, y + h, z + side * 0.545, 0.033, 0.087, 0.028)
    }
    box(oak, west - 0.03, y + 2.316, z, 0.21, 0.094, 1.17)
    box(porcelain, west + 0.03, y + 2.699, z, 0.19, 0.672, 1.32)
    box(stainless, west - 0.025, y + 1.01, z + 0.436, 0.046, 0.207, 0.058, 0.01)
    rail(stainless, [west - 0.032, y + 1.04, z + 0.436], [west - 0.092, y + 1.04, z + 0.436], 0.019)
    rail(stainless, [west - 0.092, y + 1.04, z + 0.436], [west - 0.092, y + 1.04, z + 0.291], 0.018)
    print(name, west - 0.009, y + 1.54, z, 0.63, 0.147, -Math.PI / 2, '#243640')
    box(charcoal, west - 0.072, y + 2.65, z, 0.052, 0.11, 0.61)
    box(light, west - 0.081, y + 2.59, z, 0.051, 0.018, 0.56)
    box(charcoal, -911.5, y + 3.2, z, 0.093, 0.06, 1.8)
    box(light, -911.5, y + 3.16, z, 0.075, 0.024, 1.77)
  }
  print('RESTROOMS   →', -908.72, y + 1.65, -669.053, 1.54, 0.24, Math.PI, '#243640')
  print('←   RESTROOMS', -908.72, y + 1.65, -662.546, 1.54, 0.24, 0, '#243640')
  // Recessed two-sided banquettes, from the open-work reference on AIA p.12.
  for (const z of [-667.42, -664.18]) {
    box(felt, -907.55, y + 1.25, z, 0.15, 2.5, 3.21)
    box(felt, -906.63, y + 2.46, z, 1.82, 0.12, 3.2)
    for (const s of [-1, 1]) {
      box(felt, -906.63, y + 1.21, z + s * 1.533, 1.82, 2.42, 0.137)
      box(oak, -905.696, y + 1.265, z + s * 1.529, 0.095, 2.53, 0.156)
      box(oak, -906.66, y + 0.18, z + s * 1.06, 1.53, 0.36, 0.69)
      box(linen, -906.66, y + 0.408, z + s * 1.06, 1.57, 0.135, 0.71, 0.049)
      box(linen, -906.66, y + 0.748, z + s * 1.341, 1.57, 0.612, 0.168, 0.041)
      box(oak, -906.66, y + 1.081, z + s * 1.341, 1.58, 0.055, 0.192)
      box(charcoal, -906.64, y + 0.35, z + s * 0.25, 0.09, 0.7, 0.048)
    }
    box(oak, -906.61, y + 0.738, z, 1.48, 0.073, 0.824, 0.013)
    box(oak, -905.698, y + 2.47, z, 0.11, 0.127, 2.932)
    rail(charcoal, [-906.57, y + 1.87, z], [-906.57, y + 2.43, z], 0.012)
    rail(brass, [-906.57, y + 1.76, z], [-906.57, y + 1.97, z], 0.171, 0.058, 16)
    add(new T.SphereGeometry(0.077, 12, 8), light, [-906.57, y + 1.751, z])
    box(rust, -906.36, y + 0.798, z + 0.147, 0.279, 0.042, 0.2, 0.006, 1, 0.19)
    rail(porcelain, [-906.92, y + 0.779, z], [-906.92, y + 0.91, z], 0.046, 0.052, 12)
  }
  // Face the west entry aisle, opposite the classroom doors.
  const { x, z, width, depth } = receptionDesk
  box(charcoal, x, y + 0.49, z, 3.43, 0.98, 0.72)
  for (let j = -27; j <= 27; j++)
    box(oak, x + j * 0.062, y + 0.54, z - 0.393, 0.045, 0.89, 0.061, 0, 0.63 + ((j+27) % 4) * 0.1)
  box(porcelain, x, y + 1.009, z, width, 0.072, depth, 0.016)
  box(brass, x, y + 0.566, z - 0.44, 2.47, 0.385, 0.061)
  print('Amplify Bloomington', x, y + 0.566, z - 0.478, 2.43, 0.35, Math.PI, '#51348a')
  box(stainless, x + 0.77, y + 1.22, z + 0.07, 0.06, 0.35, 0.051)
  box(charcoal, x + 0.77, y + 1.39, z + 0.07, 0.648, 0.39, 0.055, 0.019)
  for (let j = 0; j < 4; j++)
    box(
      j % 2 ? rust : porcelain,
      x - 0.93,
      y + 1.06 + j * 0.025,
      z - 0.05,
      0.267,
      0.024,
      0.192,
      0,
      1,
      j * 0.076,
    )
}

export function coffeeDetails(oak: Mat, light: Mat) {
  // Staggered charcoal subway tiles and a continuous under-cabinet strip.
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 30; i++)
      box(
        charcoal,
        -899.67 + i * 0.242 + (j % 2) * 0.121,
        y + 1.06 + j * 0.116,
        -653.25,
        0.238,
        0.112,
        0.024,
        0,
        0.78 + ((i * 7 + j * 3) % 9) * 0.054,
      )
  box(light, -896.15, y + 1.8, -653.61, 7.21, 0.018, 0.028)
  for (const x of [-899.29, -898.55]) {
    box(charcoal, x, y + 1.515, -653.989, 0.558, 0.106, 0.028)
    for (let j = 0; j < 4; j++)
      rail(
        stainless,
        [x - 0.154 + j * 0.102, y + 1.52, -654.022],
        [x - 0.154 + j * 0.102, y + 1.52, -654.002],
        0.02,
      )
    box(stainless, x, y + 1.036, -654.045, 0.54, 0.033, 0.254)
    for (const s of [-1, 1])
      rail(stainless, [x + s * 0.047, y + 1.326, -654.043], [x + s * 0.047, y + 1.433, -654.043], 0.017)
    rail(charcoal, [x, y + 1.423, -654.046], [x + 0.161, y + 1.423, -654.165], 0.023)
  }
  for (let j = 0; j < 4; j++) {
    const x = -893.14 - j * 0.216
    rail(j % 2 ? porcelain : rust, [x, y + 1, -653.76], [x, y + 1.214, -653.76], 0.082, 0.082, 16)
    rail(oak, [x, y + 1.214, -653.76], [x, y + 1.246, -653.76], 0.086, 0.086, 16)
  }
  for (let j = 0; j < 7; j++) {
    const x = -899.12 + j * 1.1
    for (const s of [-1, 1])
      rail(charcoal, [x, y, -657.23 + s * 0.194], [x, y + 0.66, -657.23 + s * 0.105], 0.021)
    add(new T.TorusGeometry(0.159, 0.014, 6, 20).rotateX(Math.PI / 2), stainless, [x, y + 0.246, -657.23])
  }
}
