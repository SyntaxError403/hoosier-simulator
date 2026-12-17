// Small planting and street furniture shared by the tradition sites.
import * as T from 'three/webgpu'
import { add, material, rail, type Mat, type Point } from './builder'
import { level } from './site'
import { randomSource } from './site'

const rng = randomSource(1820)
const cache = new Map<number, Mat>()
const tint = (color: number) => {
  let mat = cache.get(color)
  if (!mat) cache.set(color, (mat = material(color)))
  return mat
}

export function blooms(p: Point, r: number, n: number, colors: number[]) {
  add(new T.IcosahedronGeometry(r, 0).scale(1, 0.65, 1), tint(0x40622c), p)
  for (let i = 0; i < n; i++) {
    const t = i * 2.4,
      y = (i + 0.5) / n,
      f = r * Math.sqrt(1 - y * y)
    add(
      new T.OctahedronGeometry(r * (0.135 + 0.144 * rng()), 0),
      tint(colors[i % colors.length]),
      [p[0] + Math.cos(t) * f, p[1] + y * r * 0.67, p[2] + Math.sin(t) * f],
    )
  }
}

// The campus green lamppost with a hanging basket.
export function lamppost(x: number, z: number) {
  const green = tint(0x205342),
    y = level(x, z)
  const p = (h: number, u = 0): Point => [x + u, y + h, z]
  rail(green, p(0), p(0.4), 0.14, 0.11)
  rail(green, p(0.4), p(3.4), 0.075, 0.055)
  rail(tint(0xffe3ae), p(3.4), p(3.85), 0.13, 0.2, 6)
  rail(green, p(3.85), p(4.1), 0.23, 0.03, 6)
  rail(green, p(2.8), p(2.8, 0.55), 0.022)
  rail(green, p(2.8, 0.5), p(2.35, 0.5), 0.01)
  rail(green, p(2.12, 0.5), p(2.32, 0.5), 0.1, 0.2)
  blooms(p(2.33, 0.5), 0.26, 18, [0xbb1a3a, 0xe5455d, 0xfff5dc])
}
