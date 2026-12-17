import { pubHall } from './pubHall'
import { scoreboardRoom } from './scoreboardRoom'
import { dunnkirkLibrary } from './dunnkirkLibrary'
import * as T from 'three/webgpu'
import { materialColor } from 'three/tsl'
import { add, box, rail, m, material, type Point } from './builder'
import { audience } from './crowd'
import { lemons } from './lemons'
import { passage } from './passage'
import { pubGround } from './pubGround'
import { pubRoof } from './pubRoof'
import { randomSource } from './site'
import { tables, railLine } from './pubSite'

export function pub(group: T.Group) {
  const rand = randomSource(2025)
  const patrons = audience(group, rand, false)
  pubGround()
  pubRoof()
  passage()
  const steel = material(0x25252a, '', 0.45, 0.38),
    red = material(0xcc1828, '', 0.37, 0.26),
    wood = material(0xb8653c, 'concrete', 0.68, 0, 0.12)
  const orange = material(0xcb5220),
    bulb = material(0xffdb98)
  bulb.emissiveNode = materialColor.rgb.mul(3.7)
  const floor = 3.55
  // Cut the deck around the recessed court. The mitered link at the left
  // passes over the entrance and becomes the walkway behind the pub sign.
  const outline = new T.Shape()
  outline.moveTo(0, 7.6)
  for (const [x, z] of [[0, 0], ...railLine, [32.5, 0], [32.5, -7.6]]) outline.lineTo(x, -z)
  outline.closePath()
  const slab = new T.ExtrudeGeometry(outline, { depth: 0.26, bevelEnabled: false })
  add(slab.rotateX(-Math.PI / 2), steel, [0, 3.29, 0], 1.18)
  const walk = new T.ShapeGeometry(outline).rotateX(-Math.PI / 2)
  add(walk, m.cast, [0, floor + 0.004, 0], 0.41, 3.4)
  box(m.cast, 16.25, -0.15, -10.4, 32.52, 0.3, 21.9, 0, 0.61, 0, 4.25)
  for (let i = 1; i < railLine.length; i++) {
    const [x, z] = railLine[i - 1],
      [u, v] = railLine[i]
    const w = Math.hypot(u - x, v - z)
    const angle = Math.atan2(z - v, u - x)
    function beam(t: number, dy: number, width: number, h: number, d: number, mat = steel) {
      box(mat, x + t * (u - x), floor + dy, z + t * (v - z), width, h, d, 0, 1, angle)
    }
    beam(0.5, -0.095, w, 0.14, 0.172)
    for (const h of [0.055, 0.19, 0.864, 1.11]) beam(0.5, h, w, 0.058, 0.081)
    beam(0.5, 1.156, w, 0.043, 0.128, wood)
    const n = Math.ceil(w / 1.7)
    for (let j = 0; j <= n; j++) beam(j / n, 0.53, 0.086, 1.21, 0.095)
    const pickets = Math.round(w / 0.138)
    for (let j = 0; j < pickets; j++) beam((j + 0.5) / pickets, 0.51, 0.022, 0.72, 0.031)
    const loops = Math.round(w / 0.26)
    for (let j = 0; j < loops; j++) {
      const t = (j + 0.5) / loops
      add(new T.TorusGeometry(0.101, 0.013, 4, 12).scale(w / loops / 0.235, 1, 1).rotateY(angle), steel, [
        x + t * (u - x),
        floor + 0.984,
        z + t * (v - z),
      ])
    }
  }
  for (const [j, [x, z]] of tables.entries()) {
    const tabletop = j % 3 === 0 ? orange : j % 2 === 1 ? red : wood
    rail(tabletop, [x, 4.593, z], [x, 4.648, z], 0.42, 0.41, 28)
    rail(steel, [x, floor, z], [x, 4.597, z], 0.066)
    rail(steel, [x, floor + 0.016, z], [x, floor + 0.056, z], 0.292, 0.263, 16)
    for (let k = 0; k < 3; k++) {
      const theta = j * 2.21 + 2.0944 * k
      const dx = Math.cos(theta),
        dz = Math.sin(theta)
      const a = x + dx * 0.688,
        b = z + dz * 0.688
      const mat = j < 4 ? steel : red
      rail(mat, [a, 4.235, b], [a, 4.281, b], 0.202, 0.2, 16)
      for (const p of [-1, 1])
        for (const q of [-1, 1]) {
          rail(
            mat,
            [a + 0.171 * p, floor, b + 0.171 * q],
            [a + 0.114 * p, 4.24, b + 0.114 * q],
            0.017,
            0.014,
            6,
          )
          rail(
            mat,
            [a + 0.149 * p, 3.782, b + 0.149 * q],
            [a + 0.149 * q, 3.782, b - 0.149 * p],
            0.012,
            0.012,
            5,
          )
        }
      if (rand() < 0.74) patrons.place(a, 4.285, b, Math.atan2(-dx, -dz), j < 4 ? 0.76 : 0.92, true)
      const xx = x + dx * 0.31,
        zz = z + dz * 0.31
      rail(rand() > 0.5 ? m.white : red, [xx, 4.65, zz], [xx, 4.783, zz], 0.035, 0.047)
      rail(steel, [xx, 4.7834, zz], [xx, 4.785, zz], 0.04)
    }
  }
  // Lampposts carry the festoon wires. Each strand follows a parabola.
  for (const x of [9.8, 22.4, 25.71]) {
    rail(steel, [x, floor, -0.3], [x, 7.24, -0.3], 0.047, 0.033)
    rail(steel, [x, 7.14, -0.3], [x, 7.243, -0.3], 0.069, 0.099)
    add(new T.SphereGeometry(0.148, 12, 10).scale(1, 1.44, 1), bulb, [x, 7.42, -0.3])
  }
  const strand = (a: Point, b: Point) => {
    let prev = a
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.4)
    for (let i = 1; i <= n; i++) {
      const t = i / n
      const p: Point = [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t - 1.41 * t * (1 - t),
        a[2] + (b[2] - a[2]) * t,
      ]
      rail(steel, prev, p, 0.008, 0.008, 4)
      const [x, y, z] = p
      rail(steel, p, [x, y - 0.058, z], 0.019, 0.019, 5)
      add(new T.SphereGeometry(0.032, 7, 5).scale(1, 1.31, 1), bulb, [x, y - 0.081, z])
      prev = p
    }
  }
  for (const x of [9.8, 22.4, 25.71]) {
    const left = x === 9.8
    for (const beam of left ? [3.82, 7, 10.8, 13.61] : x < 24 ? [15.28, 18.14, 21.9, 24.55] : [24.67, 25.6]) {
      strand([x, 6.76, -0.3], [beam, 6.41, left && beam < 12 ? -4.26 : -7.61])
    }
  }
  strand([9.8, 6.95, -0.3], [22.4, 6.95, -0.3])
  for (const x of [2.86, 13.74, 22.8, 26.08]) {
    const z = 5.4
    rail(steel, [x, -0.36, z], [x, 0.54, z], 0.201, 0.16, 16)
    rail(steel, [x, 0.54, z], [x, 0.64, z], 0.2, 0.14, 16)
    for (let k = 0; k < 18; k++) {
      const a = (k * Math.PI) / 9
      box(steel, x + Math.sin(a) * 0.276, 0.211, z + Math.cos(a) * 0.276, 0.063, 0.88, 0.053, 0, 1, a)
    }
    for (const h of [0.012, 0.635])
      add(new T.TorusGeometry(0.272, 0.035, 6, 20).rotateX(Math.PI * 0.5), steel, [x, h, z])
    if (x !== 13.74) continue
    const v = z - 0.78
    rail(steel, [x, -0.28, v], [x, 4.98, v], 0.105, 0.051, 16)
    rail(steel, [x, 4.91, v], [x, 5.11, v], 0.102, 0.22, 16)
    add(new T.SphereGeometry(0.238, 18, 12).scale(1, 1.44, 1), m.white, [x, 5.38, v])
    rail(steel, [x, 5.65, v], [x, 5.96, v], 0.161, 0.017, 14)
  }
  // High tops in the tap room and seats at the Library bar.
  for (const [x,z] of [[6.63,-5.096],[9.137,-5.114],[1.39,-5.667],[1.39,-11.995]])
    for (const a of [0,2.15]) patrons.place(x+.64*Math.sin(a),4.319,z+.64*Math.cos(a),a+Math.PI,.8,true)
  for (const i of [1,2,5]) patrons.place(17.381,4.36,-15.041-i*.915,-Math.PI/2,.68,true)
  scoreboardRoom(patrons)
  dunnkirkLibrary()
  return { hall: pubHall(group), update: patrons.finish(), toss: lemons(group) }
}
