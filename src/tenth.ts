import * as T from 'three/webgpu'
import { materialColor } from 'three/tsl'
import { add, box, m, rail, material, type Point } from './builder'
import { lettering } from './lettering'
import { level } from './site'

// Approximate span wire positions. The T junction, stop bars and the two
// crossings refer to the same points in the Tenth Street orthophoto.
export function tenthStreet() {
  const print = lettering()
  const post = material(0x292b2b, '', 0.64, 0.36),
    casework = material(0x312d29)
  const red = material(0xb5080d),
    green = material(0x10b277)
  red.emissiveNode = materialColor.rgb.mul(3.6)
  green.emissiveNode = materialColor.rgb.mul(5)
  const poles: Point[] = []
  for (const [x, z] of [
    [642.13, -575.04],
    [663.46, -576.55],
    [642.72, -559.22],
    [662.3, -559.04],
  ]) {
    const y = level(x, z)
    rail(post, [x, y - 0.25, z], [x, y + 8.26, z], 0.146, 0.085, 18)
    rail(post, [x, y - 0.1, z], [x, y + 0.718, z], 0.25, 0.197, 18)
    for (const h of [0.71, 0.82, 4.95, 7.95, 8.27])
      rail(post, [x, y + h, z], [x, y + h + 0.064, z], h > 1 ? 0.144 : 0.222)
    poles.push([x, y + 8, z])
    const angle = x < 650 ? Math.PI * 0.5 : -Math.PI * 0.5
    box(post, x, y + 2.8, z, 0.54, 0.565, 0.342, 0.033, 1, angle)
    print('✋︎', x + Math.sin(angle) * 0.18, y + 2.8, z, 0.293, 0.377, angle, '#0d1010', '#ff8152')
  }
  function lights(x: number, y: number, z: number, a: number, go: boolean) {
    const right = Math.cos(a),
      front = Math.sin(a)
    box(casework, x, y - 0.738, z, 0.51, 1.393, 0.326, 0.035, 1, a)
    for (let j = 0; j < 3; j++) {
      const h = y - 0.311 - j * 0.419
      const point = (d: number): Point => [x + front * d, h, z + right * d]
      rail(go && j === 2 ? green : !go && j === 0 ? red : m.iron, point(0.169), point(0.194), 0.15, 0.15, 20)
      const hood = new T.CylinderGeometry(0.166, 0.178, 0.248, 16, 1, true, -Math.PI / 2, Math.PI)
        .rotateX(Math.PI / 2)
        .rotateY(a)
      add(hood, casework, point(0.3))
    }
  }
  function span(i: number, j: number, a: number, heads: number[], text = '') {
    const line = (t: number, down = 0): Point =>
      [0, 1, 2].map(
        (k) =>
          poles[i][k] * (1 - t) +
          poles[j][k] * t -
          (k === 1 ? 3.2 * t * (1 - t) + down + (i === 2 ? 0.61 : 0) : 0),
      ) as Point
    for (let k = 0; k < 19; k++)
      for (const h of [0, 0.206]) rail(post, line(k / 19, h), line((k + 1) / 19, h), 0.013, 0.013, 5)
    for (const t of heads) lights(...line(t, 0.2), a, i !== 2)
    if (i === 2) {
      const sign = (t: number, w: number, h: number, offset: number, color: number) => {
        const [x, y, z] = line(t, offset)
        box(material(color), x, y, z, w, h, 0.046, 0.013)
        for (const k of [-1, 1]) {
          const u = t + (k * w * 0.36) / (poles[j][0] - poles[i][0])
          rail(post, line(u), [x + k * w * 0.36, y + h * 0.42, z], 0.014)
        }
        return [x, y, z - 0.026]
      }
      const [x, y, z] = sign(0.154, 0.674, 0.942, 1.02, 0x232523)
      for (const [k, word] of ['NO', 'TURN', 'ON', 'RED'].entries())
        print(word, x, y + 0.323 - k * 0.215, z, 0.617, 0.221, a, '#eeeae0', '#1b2222', 'bold 98px Arial')
      const [sx, sy, sz] = sign(0.066, 1.54, 0.544, 1.08, 0xe2e3d9)
      for (const [k, word] of ['1200', 'E'].entries())
        print(word, sx + 0.51, sy + 0.12 - k * 0.239, sz, 0.468, 0.24, a, '#08634d', '#f6fff9')
      print('10ᵗʰ St', sx - 0.247, sy, sz, 0.981, 0.478, a, '#08634d', '#f6fff9', 'bold 88px Arial')
      for (const t of [0.281, 0.332, 0.453]) {
        const [u, h, v] = line(t, 0.324)
        add(new T.TorusGeometry(0.197, 0.016, 5, 22), post, [u, h, v])
      }
      box(casework, ...line(0.306, 0.226), 0.26, 0.23, 0.253, 0.036)
    }
    if (text) print(text, ...line(0.697, 0.572), 2.049, 0.495, a, '#075440', '#f5fff2')
  }
  span(0, 2, Math.PI / 2, [0.241, 0.48], 'Fee Ln')
  span(1, 3, -Math.PI / 2, [0.515, 0.775])
  span(2, 3, Math.PI, [0.204, 0.435])
  for (const [x, z] of [
    [664, -575.9],
    [637.43, -577.37],
  ]) {
    const y = level(x, z)
    box(m.lamp, x, y + 0.731, z, 0.743, 1.48, 0.51, 0.014)
    for (let k = 0; k < 9; k++) box(m.iron, x, y + 0.212 + 0.034 * k, z + 0.256, 0.41, 0.014, 0.019)
    box(m.cast, x, y + 0.037, z, 0.948, 0.118, 0.74)
  }
}
