// References used for proportion, finishes and street orientation (no photo textures).
// https://engagement.iu.edu/tradesdistrict/trades-mural-rfp.pdf pp. 8–11
// https://www.dimensionmill.org/hs-fs/hubfs/_MG_0031.jpg
// https://npr.brightspotcdn.com/legacy/images/news-images/the-mill.jpg
// https://engagement.iu.edu/tradesdistrict/ccc-images/617-madison-st-bloomington-in-building-photo-3-large-768x512.webp
// https://www.iheartsoma.com/contact
// https://uplandbeer.com/locations/bloomington/
import { recordScore } from './journalScore'
import { spray, vegetation } from './canopy'
import * as T from 'three/webgpu'
import { m, material, add, box, rail, type Mat, type Point } from './builder'
import { lettering } from './lettering'
import { level, randomSource } from './site'
import { fixtures, racks, planters, tradeName, tradePins, millFloor, door, desks, patios } from './tradesSite'

const pi = Math.PI
const steel = material(0x25282b, '', 0.54, 0.25),
  zinc = material(0x90999f, '', 0.48, 0.36)
const brick = material(0xcfa595, 'red', 0.96, 0, 0.62),
  brown = material(0x8a4936, 'red')
const oak = material(0xd99a61, '', 0.68),
  rust = material(0x844735, '', 0.72),
  chalk = material(0xece9de)
const glass = material(0xb9c8cf, '', 0.16, 0.29),
  blue = material(0x7197a7, '', 0.15, 0.32)
const black = material(0x0f1316),
  plant = material(0x698046, 'ground')
const light = material(0xfff4df),
  glow = material(0xb4d0df),
  green = material(0x12664c)
light.emissiveNode = glow.emissiveNode = null
light.emissive.setRGB(2.1, 1.85, 1.38)
glow.emissive.setRGB(0.58, 0.69, 0.74)
type Print = ReturnType<typeof lettering>
const wall = (x: number, z: number, a: number) => {
  const c = Math.cos(a),
    s = Math.sin(a)
  const pos = (u: number, y: number, d = 0): Point => [x + c * u + s * d, y, z - s * u + c * d]
  function block(mat: Mat, u: number, y: number, d: number, w: number, h: number, depth: number, tint = 1) {
    box(mat, ...pos(u, y, d), w, h, depth, 0, tint, a)
  }
  function sign(
    print: Print,
    txt: string,
    u: number,
    y: number,
    d: number,
    w: number,
    h: number,
    bg = '#202328',
    fg = '#fff6e7',
    font?: string,
  ) {
    print(txt, ...pos(u, y, d), w, h, a, bg, fg, font)
  }
  // Recessed frames, header, sill and divided lights. Different glass
  // reflectances break up the long strip bays on the Forge and kiln.
  function sash(u: number, y: number, w: number, h: number, cols = 3, rows = 4, mat = glass, d = 0.03) {
    block(steel, u, y, d, w + 0.12, h + 0.13, 0.13)
    if (mat === glass || mat === blue) {
      const pane = new T.PlaneGeometry(w, h).rotateY(a)
      const slot = mat === blue ? 3 : Math.floor(Math.abs(Math.sin(u * 4.3 + y * 3.43)) * 4) % 4
      const uv = pane.attributes.uv
      for (let i = 0; i < 4; i++)
        uv.setXY(
          i,
          0.5 * (slot % 2) + 0.005 + uv.getX(i) * 0.49,
          0.5 * Math.floor(slot / 2) + 0.005 + uv.getY(i) * 0.49,
        )
      add(pane, mat, pos(u, y, d + 0.093), 0.91 + 0.09 * Math.sin(u * 12.3 + y), 1, false)
    } else block(mat, u, y, d + 0.074, w, h, 0.024)
    for (let i = 1; i < cols; i++) block(steel, u - w / 2 + (w * i) / cols, y, d + 0.104, 0.041, h, 0.052)
    for (let j = 1; j < rows; j++) block(steel, u, y - h / 2 + (h * j) / rows, d + 0.111, w, 0.041, 0.048)
    block(steel, u, y + h / 2 + 0.085, d + 0.02, w + 0.26, 0.109, 0.21)
    block(steel, u, y - h / 2 - 0.073, d + 0.072, w + 0.24, 0.097, 0.246)
  }
  function gooseneck(u: number, y: number) {
    rail(steel, pos(u, y), pos(u, y + 0.27, 0.34), 0.029)
    rail(steel, pos(u, y + 0.27, 0.34), pos(u, y + 0.26, 0.54), 0.029)
    rail(steel, pos(u, y + 0.26, 0.54), pos(u, y + 0.12, 0.62), 0.029)
    rail(steel, pos(u, y + 0.12, 0.62), pos(u, y - 0.04, 0.62), 0.068, 0.204, 16)
    add(new T.SphereGeometry(0.083, 10, 6), light, pos(u, y - 0.04, 0.62))
  }
  return { pos, block, sign, sash, gooseneck }
}

function cafe(x: number, z: number, parasol = false) {
  const y = level(x, z) + 0.032
  rail(steel, [x, y - 0.28, z], [x, y + 0.77, z], 0.065)
  rail(oak, [x, y + 0.73, z], [x, y + 0.79, z], 0.524, 0.524, 22)
  if (parasol) {
    rail(steel, [x, y + 0.76, z], [x, y + 2.95, z], 0.034)
    rail(green, [x, y + 2.36, z], [x, y + 2.91, z], 1.54, 0.077, 8)
    rail(green, [x, y + 2.24, z], [x, y + 2.36, z], 1.54, 1.54, 8)
  }
  for (const d of [-1, 1]) {
    const u = x + 0.76 * d
    box(steel, u, y + 0.462, z, 0.436, 0.045, 0.45, 0.012)
    for (let k = 0; k < 3; k++) box(steel, u + 0.19 * d, y + 0.58 + 0.113 * k, z, 0.042, 0.082, 0.43)
    for (const l of [-1, 1])
      for (const j of [-1, 1])
        rail(
          steel,
          [u + l * 0.19, y - 0.14, z + j * 0.191],
          [u + l * 0.171, y + (d === l ? 0.88 : 0.45), z + 0.17 * j],
          0.023,
        )
  }
}

function mill(print: Print) {
  const floor = millFloor
  const front = wall(0, -638.68, 0),
    left = wall(-903.36, -638.68, -pi / 2 + 0.384),
    east = wall(-879.14, -663.38, pi / 2)
  // Open south doorway. The triangular remainder follows the diagonal city wall.
  for (const [a, b] of [
    [-903.36, door - 1.47],
    [door + 1.47, -879.12],
  ]) {
    front.block(brick, (a + b) / 2, 10.39, -0.215, b - a, 5.32, 0.43)
    front.block(m.stone, (a + b) / 2, 9.67, -0.195, b - a, 2, 0.47)
  }
  front.block(brick, -891.24, 15.27, -0.215, 24.24, 4.44, 0.43)
  front.block(steel, -891.24, 17.5, -0.12, 24.4, 0.179, 0.45)
  front.block(brown, -891.24, 13.78, -0.12, 24.32, 0.15, 0.34)
  box(brick, -916, 14, -678.75, 0.4, 7.5, 18.3)
  box(brick, -897.6, 14, -687.74, 37.2, 7.5, 0.4)
  left.block(brick, -16.84, 12.86, -0.213, 33.95, 9.26, 0.426)
  east.block(brick, 0, 12.86, -0.216, 49.32, 9.26, 0.432)
  for (let i = 0; i < 8; i++) {
    const x = -901.9 + 3.02 * i
    if (Math.abs(x - door) > 2.21) front.sash(x, 11.78, 1.17, 1.92)
    front.sash(x, 15.61, 1.22, 2.24)
    if (i % 2 === 1) front.gooseneck(x - 1.46, 16.88)
  }
  for (let i = 0; i < 11; i++) {
    const u = -1.55 - 3.045 * i
    left.sash(u, 15.635, 1.27, 2.34)
    left.sash(u, 11.76, 1.15, 1.89)
    if (i % 3 === 0) left.gooseneck(u - 1.52, 16.84)
  }
  left.block(brown, -16.81, 13.86, 0.046, 33.7, 0.184, 0.14)
  left.block(m.stone, -16.81, 10.23, 0.02, 33.7, 0.58, 0.1)
  const upper = wall(-916.2, -678.72, -pi / 2)
  for (let k = -2; k <= 2; k++) if (k !== -1) upper.sash(3.43 * k, 13.92, 1.47, 2.33)
  upper.sash(-3.43, 13.88, 2.88, 3.04, 2, 2)
  upper.block(steel, -3.43, 15.63, 0.67, 4.82, 0.17, 1.64)
  upper.sign(print, 'T H E   M I L L', -3.43, 15.99, 1.488, 4.24, 0.63)
  for (let i = 0; i < 6; i++)
    upper.block(m.cast, -3.43, 11.53 + 0.151 * i, 2.22 - i * 0.2, 6, 0.19 * (i + 1), 2.1 - i * 0.36)
  for (let i = 0; i < 15; i++) {
    const u = -22.86 + i * 3.24
    east.sash(u, 15.65, 1.26, 2.27)
    east.sash(u, 11.85, 1.13, 1.97)
  }
  for (let k = 0; k < 2; k++)
    for (let i = 0; i < 6; i++)
      wall(-897.53, -687.94, pi).sash((i - 2.5) * 6.03, 12.09 + k * 3.64, 1.38, 1.93)
  // Eight east/west roof monitors with directional glazing and standing seams.
  for (let i = 0; i < 8; i++) {
    const south = -638.68 - i * 6.15,
      north = south - 6.15,
      ridge = south - 4.72
    const edge = (z: number) => Math.max(-916.18, -903.35 + (z + 638.68) * 0.405)
    for (const [za, zb, ya, yb, mat] of [
      [south, ridge, 17.54, 19.13, zinc],
      [ridge, north, 19.13, 17.54, glass],
    ] as const) {
      const g = new T.PlaneGeometry(1, 1)
      const pos = g.attributes.position
      for (let j = 0; j < 4; j++) {
        const z = j < 2 ? zb : za
        pos.setXYZ(j, j % 2 ? -879 : edge(z), j < 2 ? yb : ya, z)
      }
      g.computeVertexNormals()
      add(g, mat, [0, 0, 0], 1, 1, false)
      const length = Math.hypot(za - zb, ya - yb)
      for (let x = -879.12; x >= Math.max(edge(za), edge(zb)); x -= 2.98) {
        const r = new T.BoxGeometry(0.065, 0.148, length).rotateX(Math.atan2(yb - ya, za - zb))
        add(r, steel, [x, (ya + yb) / 2, (za + zb) / 2])
      }
      rail(steel, [edge(za), ya, za], [edge(zb), yb, zb], 0.101)
    }
    const triangle = new T.Shape([
      new T.Vector2(-3.075, 0),
      new T.Vector2(3.075, 0),
      new T.Vector2(-1.645, 1.615),
    ])
    const side = new T.ExtrudeGeometry(triangle, { depth: 0.24, bevelEnabled: false })
    side.rotateY(-pi / 2)
    for (let j = 0; j < side.attributes.position.count; j++) {
      const p = side.attributes.position
      p.setX(j, p.getX(j) + edge(p.getZ(j) + south - 3.075))
    }
    side.computeVertexNormals()
    add(side, brick, [0, 17.48, south - 3.075])
    add(new T.ExtrudeGeometry(triangle, { depth: 0.24, bevelEnabled: false }).rotateY(-pi / 2), brick, [
      -879,
      17.48,
      south - 3.075,
    ])
  }

  // Entry landing, exterior sign frame, return stair and cable balustrade.
  box(m.brick, -891.29, floor - 0.88, -637.52, 24.28, 1.76, 2.34)
  for (let i = 0; i < 8; i++)
    box(m.brick, -891.29, floor - 1.525 - 0.081 * i, -636.175 + i * 0.35, 24.28, 2.726 - 0.162 * i, 0.351)
  for (const x of [door - 1.45, door + 1.45]) {
    box(steel, x, 11.74, -638.6, 0.15, 2.73, 0.22)
    box(steel, x, 11.74, -638.1, 0.067, 2.73, 1.08)
    box(glass, x, 11.74, -638.1, 0.074, 2.53, 0.932)
    box(zinc, x + Math.sign(door - x) * 0.082, 11.46, -637.81, 0.036, 0.682, 0.064)
  }
  front.sign(print, 'EVENT HALL', door, 13.27, 0.118, 2.16, 0.36)
  for (const x of [-903.29, -900.76, -895.24, -889.8, -884.4, -879.3])
    box(steel, x, 12.08, -636.73, 0.15, 4.68, 0.151)
  front.block(steel, -891.25, 13.92, 1.12, 24.32, 0.274, 2.29)
  front.block(steel, -891.25, 15.07, 2.21, 24.32, 0.09, 0.115)
  for (let i = 0; i < 7; i++) front.block(steel, -891.25, 14.16 + 0.13 * i, 2.19, 24.31, 0.024, 0.031)
  for (let i = 0; i <= 16; i++) front.block(steel, -903.29 + i * 1.5, 14.58, 2.19, 0.059, 1.09, 0.059)
  for (const x of [-903.29, -900.76]) box(steel, x, 16.28, -636.73, 0.161, 4.84, 0.161)
  front.block(steel, -902.03, 18.16, 1.93, 2.6, 1.05, 0.194)
  front.sign(print, 'T H E   M I L L', -902.03, 18.16, 2.031, 2.43, 0.594)
  // Run along west return, terminating at the brick forecourt.
  for (let i = 0; i < 20; i++)
    box(steel, -904.12 - i * 0.082, 13.89 - i * 0.192, -637.28 - i * 0.329, 1.66, 0.098, 0.33)
  for (const d of [-1, 1]) {
    const a = -904.12 + 0.779 * d
    for (const y of [0, 0.44, 1])
      rail(steel, [a, 13.89 + y, -637.28], [a - 1.558, 10.242 + y, -643.531], 0.041)
    for (let i = 0; i < 20; i += 3)
      box(steel, a - i * 0.082, 14.38 - i * 0.192, -637.28 - i * 0.329, 0.057, 1.05, 0.057)
  }
  box(steel, -904.17, 13.85, -637.49, 1.84, 0.21, 1.98)
  box(m.brick, -905.27, 9.21, -644.31, 3.87, 1.81, 2.32)
  for (let i = 0; i < 5; i++)
    box(m.brick, -907.36 - i * 0.359, 9.14 - i * 0.08, -644.31, 0.362, 1.64 - i * 0.16, 2.32)
  for (const u of [-901.26, -893.17, -886.33, -881.1]) {
    rail(steel, [u, 10.46, -636.12], [u, 11.32, -636.12], 0.031)
    rail(steel, [u, 9.06, -633.69], [u, 10.06, -633.69], 0.031)
    rail(steel, [u, 10.06, -633.69], [u, 11.32, -636.12], 0.036)
  }
  hall(print)
}

function hall(print: Print) {
  const y = millFloor
  box(m.paving, -891.37, y - 0.131, -645.76, 23.871, 0.26, 14.28, 0, 0.71, 0, 8)
  box(brick, -891.29, 13.43, -652.74, 35.75, 8.11, 0.4)
  box(chalk, -891.4, 17.34, -645.9, 23.8, 0.18, 13.84)
  box(m.stone, -903.31, 13.84, -645.8, 0.19, 7.01, 14.2)
  const rear = wall(-891.49, -652.54, 0)
  const event = 'T H E   M I L L'
  rear.block(steel, -2.52, 12.81, 0.072, 6.58, 3.4, 0.14)
  rear.sign(print, event, -2.52, 13.54, 0.15, 5.86, 1.13)
  rear.sign(print, 'BLOOMINGTON    /    DEMO DAY', -2.52, 12.34, 0.15, 4.59, 0.42, '#202328', '#f7bc53')
  for (let i = 0; i < 5; i++) {
    const x = -899 + 4.19 * i
    box(steel, x, 14.83, -645.82, 0.14, 0.35, 13.6)
    for (let j = 0; j < 5; j++) box(chalk, x + 0.82 * j, 17.14, -645.82, 0.084, 0.22, 13.6)
    for (const z of [-641.79, -649.1]) {
      rail(steel, [x, 15.09, z], [x, 17.27, z], 0.012)
      add(new T.TorusGeometry(0.64, 0.095, 8, 30).rotateX(pi / 2), light, [x, 15.1, z])
    }
  }
  for (const z of [-643.87, -648.17]) {
    rail(chalk, [-903.39, 16.29, z], [-879.48, 16.29, z], 0.36, 0.36, 20)
    for (let i = 0; i < 12; i++)
      rail(zinc, [-903 + i * 2, 16.29, z], [-902.97 + i * 2, 16.29, z], 0.377, 0.377, 20)
  }
  box(steel, -891.59, 14.73, -646, 23.66, 0.42, 0.172)
  box(steel, -894, 13.89, -646, 0.204, 7.02, 0.204)
  box(m.cast, -894, 10.72, -646, 0.32, 0.703, 0.32, 0.03)
  // Sash reveals facing the room rather than the street.
  for (const s of [-1, 1]) {
    const w = s === 1 ? wall(-903.21, -646, pi / 2) : wall(-879.6, -646, -pi / 2)
    for (const x of [-4.53, -1.5, 1.5, 4.53])
      for (let i = 0; i < 2; i++) w.sash(x, 11.86 + i * 3.7, 1.27, 2.18, 3, 4, glow)
  }
  const south = wall(-891.54, -639.13, pi)
  for (let i = 0; i < 7; i++) {
    const u = -10 + 3.12 * i
    if (Math.abs(u - 6.46) > 2.01) south.sash(u, 11.89, 1.16, 1.93, 3, 4, glow)
    south.sash(u, 15.61, 1.23, 2.26, 3, 4, glow)
  }
  for (let i = 0; i < 19; i++) {
    box(oak, -901.26, y + 0.169 + i * 0.171, -642.67 - i * 0.32, 2.58, 0.17, 0.328)
    if (i % 3 === 0) box(oak, -900, y + 0.731 + i * 0.171, -642.67 - i * 0.32, 0.096, 1.15, 0.089)
  }
  box(oak, -901.26, 13.56, -650.59, 2.59, 0.21, 3.92)
  rear.sash(-9.71, 14.95, 2.15, 2.41, 2, 2)
  box(steel, -901.26, 13.35, -650.59, 2.59, 0.21, 3.92)
  box(steel, -900, 11.91, -648.86, 0.131, 3.26, 0.13)
  for (const h of [0, 0.35, 0.62, 0.97])
    rail(steel, [-900, y + 3.32 + h, -648.43], [-900, y + 3.32 + h, -652.37], h === 0.97 ? 0.042 : 0.014)
  for (const x of [-902.45, -900.07]) rail(steel, [x, y, -642.67], [x, y + 3.14, -648.45], 0.112, 0.112, 4)
  for (let i = 0; i < 4; i++) box(oak, -900, y + 3.87, -648.85 - i, 0.09, 1.039, 0.094)

  for (const h of [0, 0.35, 0.62, 0.97])
    rail(steel, [-900, y + 0.25 + h, -642.67], [-900, y + 3.32 + h, -648.43], h === 0.97 ? 0.042 : 0.014)
  for (const [x, z] of desks) {
    box(oak, x, y + 0.76, z, 3.04, 0.085, 1.26, 0.019)
    for (const s of [-1, 1])
      for (const d of [-1, 1]) {
        box(steel, x + 1.39 * s, y + 0.374, z + 0.531 * d, 0.055, 0.749, 0.055)
        const u = x + 0.755 * s,
          v = z + 0.919 * d
        rail(steel, [u, y, v], [u, y + 0.47, v], 0.055)
        box(steel, u, y + 0.46, v, 0.53, 0.086, 0.514, 0.028)
        box(steel, u, y + 0.687, v + 0.196 * d, 0.476, 0.53, 0.065, 0.03)
        box(zinc, u, y + 0.823, z + 0.308 * d, 0.561, 0.025, 0.332, 0.01)
        box(black, u, y + 1.02, z + 0.158 * d, 0.556, 0.374, 0.027)
        box(blue, u, y + 1.02, z + 0.181 * d, 0.517, 0.321, 0.013)
      }
  }
}

function forge(print: Print) {
  const front = wall(-940, -600, pi / 2),
    north = wall(-959, -614, pi),
    south = wall(-959, -584.84, 0)
  // Recessed court with a red panel wing, glazed entrance and rooftop deck.
  for (const [z, d] of [
    [-609.67, 8.68],
    [-590.42, 11.16],
  ]) {
    box(m.rough, -959, 12.69, z, 38, 6.62, d)
    box(rust, -959, 17.89, z, 38, 5.14, d)
    box(steel, -959, 20.5, z, 38.42, 0.22, d + 0.38)
    box(plant, -959, 20.64, z, 37.88, 0.138, d - 0.184)
    for (const s of [-1, 1]) box(zinc, -959, 20.663, z + d * 0.5 * s, 38.32, 0.266, 0.091)
    for (let i = 0; i < 15; i++) {
      const x = -977.2 + i * 2.62
      const w = z < -600 ? north : south
      w.block(steel, (x + 959) * (z < -600 ? -1 : 1), 18.11, 0.1, 0.046, 4.6, 0.084)
    }
    const side = wall(-940, z, pi / 2)
    side.sash(0, 12.09, d - 0.825, 4.29, 6, 2, glass)
    side.block(steel, 0, 14.65, 0.352, d + 0.128, 0.27, 0.843)
    side.sash(0, 17.59, d - 0.531, 5.34, 6, 3, blue, 0.46)
    for (const s of [-1, 1]) {
      side.block(steel, s * d * 0.5, 17.64, 0.494, 0.145, 5.965, 1.218)
      side.block(steel, 0, 17.58 + 2.912 * s, 0.494, d, 0.139, 1.207)
    }
  }
  for (const w of [south, north])
    for (let i = 0; i < 10; i++) {
      const x = (i - 4.5) * 3.72
      w.sash(x, 12.12, 2.31, 4.17, 2, 2)
      w.sash(x - 0.48, 17.49, i % 3 === 1 ? 1.42 : 0.85, 4.83, 1, 2, blue)
    }
  const court = wall(-945.73, -605.32, 0)
  for (let i = 0; i < 4; i++) {
    court.sash((i - 1.5) * 3.824, 12.41, 3.66, 4.44, 3, 2)
    court.sash((i - 1.5) * 3.824, 17.56, i % 2 === 1 ? 1.6 : 0.8, 5.22, 1, 2, blue)
  }
  const opposite = wall(-946.7, -596, pi)
  opposite.sash(0, 12.21, 12.91, 4.31, 9, 2, glass)
  opposite.sash(0, 17.53, 12.95, 4.51, 9, 3, blue)
  box(steel, -965.99, 14.56, -600.5, 24.14, 12.1, 9.11)
  front.block(zinc, 0.66, 18.21, -13.84, 10.2, 7.24, 0.2)
  front.sash(0.66, 12.01, 8.4, 4.24, 6, 2, glass, -13.81)
  front.sash(0.66, 18.01, 7.61, 5.94, 6, 3, blue, -13.65)
  front.block(steel, 0.66, 14.58, -12.7, 9, 0.28, 2.88)
  front.sign(print, '617', 0.66, 14.59, -11.22, 1, 0.24)
  for (const s of [-1, 1]) {
    front.block(steel, 0.66 + 0.414 * s, 11.43, -13.539, 0.081, 3.26, 0.102)
    front.block(zinc, 0.66 + 0.218 * s, 11.23, -13.398, 0.073, 0.74, 0.072)
  }
  for (let i = 0; i < 12; i++) front.block(steel, 0.58, 22.86, -14.17 - i * 1.86, 9.28, 0.32, 0.41)
  for (const s of [-1, 1]) {
    front.block(steel, 0.58 + s * 4.64, 22.64, -24.42, 0.24, 0.235, 20.89)
    for (let i = 0; i <= 3; i++)
      front.block(steel, 0.58 + s * 4.64, 21.51, -14.27 - i * 6.74, 0.172, 2.37, 0.172)
    front.block(steel, s * 6.68, 13, 2.43, 0.193, 7.5, 0.192)
    rail(rust, front.pos(s * 6.68, 16.72, 2.43), front.pos(s * 3.2, 14.72, 0.94), 0.073)
  }
  // Raised, staggered concrete identity wall and metal lettering.
  const monument = wall(-938.27, -596.99, pi / 2)
  for (const [x, w, h] of [
    [-1.89, 1.5, 1.12],
    [0, 2.28, 1.72],
    [2.64, 3, 1.15],
  ]) {
    monument.block(m.stone, x, 9.16 + h / 2, 0, w - 0.012, h + 0.4, 0.53)
  }
  monument.sign(print, 'THE FORGE', -0.37, 10.22, 0.277, 2.816, 0.456, '#adaba2', '#24221f')
  monument.sign(print, 'AT THE TRADES DISTRICT', 2.578, 10.12, 0.277, 2.562, 0.188, '#adaba2', '#24221f')
}

function kiln(print: Print) {
  const west = wall(-906, -706.97, -pi / 2),
    end = wall(-898, -723.4, pi)
  // Historic brick piers support a deep, open steel pergola along Madison.
  box(brick, -897.98, 13.21, -703.22, 16, 5.96, 25.31)
  box(brick, -885.43, 13.26, -697.76, 7.24, 5.8, 14)
  box(brick, -890.13, 13.26, -719.58, 0.49, 5.88, 7.74)
  box(brick, -898.08, 15.99, -706.98, 16.14, 0.5, 33)
  box(steel, -898.09, 16.31, -706.98, 16.4, 0.2, 33.36)
  box(m.cast, -897.98, 11.79, -719.91, 16.02, 1.68, 7.62)
  box(m.brick, -897.9, 11.744, -724.254, 15.6, 1.792, 1.94)
  for (let i = 0; i < 7; i++)
    box(m.brick, -897.9, 11.62 - 0.0855 * i, -725.375 - i * 0.35, 15.6, 1.698 - 0.171 * i, 0.355)
  for (const x of [-903.24, -893.21]) {
    rail(steel, [x, 12.42, -725.28], [x, 13.59, -725.28], 0.03)
    rail(steel, [x, 11.39, -727.51], [x, 12.43, -727.51], 0.03)
    rail(steel, [x, 13.59, -725.28], [x, 12.43, -727.51], 0.036)
  }
  for (let i = 0; i < 8; i++) west.sash(-14.35 + i * 4.1, 13.67, 3.52, 3.47, 3, 2, glass)
  for (let i = 0; i <= 8; i++) {
    const u = -16.41 + i * 4.1
    west.block(brick, u, 13.36, 0, 0.532, 5.72, 0.62)
    west.block(steel, u, 13.34, 3.25, 0.145, 5.13, 0.162)
    west.block(steel, u, 15.84, 1.86, 0.148, 0.2, 4.62)
  }
  for (let i = 0; i < 12; i++) {
    west.block(steel, 0, 15.96, 0.075 + i * 0.356, 33.11, 0.084, 0.134)
    end.block(steel, 0, 15.96, 0.075 + i * 0.356, 16.41, 0.084, 0.134)
  }
  west.block(steel, 0, 15.83, 3.25, 33.16, 0.244, 0.212)
  west.sign(print, 'T H E   K I L N', 0, 15.74, 3.38, 3.282, 0.411)
  end.block(steel, 0, 15.83, 3.25, 16.28, 0.244, 0.223)
  for (let i = 0; i < 5; i++) {
    end.block(steel, i * 4 - 8, 13.51, 3.25, 0.137, 4.945, 0.159)
    end.block(steel, i * 4 - 8, 14.18, 0.06, 0.13, 3.78, 0.146)
    end.block(steel, i * 4 - 8, 15.84, 1.78, 0.142, 0.222, 4.55)
  }
  end.block(steel, 0, 15.08, 0, 16, 0.15, 0.154)
  end.block(steel, 0, 12.73, 0, 16, 0.1, 0.16)
  for (let i = 0; i < 12; i++) {
    const u = -7.33 + i * 1.333
    end.block(steel, u, 14.21, 0, 0.058, 3.269, 0.098)
    rail(steel, end.pos(u, 15.77, -2), end.pos(u, 14.75, -2), 0.014)
    rail(steel, end.pos(u, 14.78, -2), end.pos(u, 14.62, -2), 0.052, 0.244)
    rail(light, end.pos(u, 14.62, -2), end.pos(u, 14.58, -2), 0.2)
  }
  end.block(oak, 0, 13.11, -4.85, 13, 0.96, 0.794)
  end.block(chalk, 0, 13.63, -4.85, 13.18, 0.09, 0.894)
  end.block(chalk, 0, 14.25, -7.1, 15.85, 3.32, 0.212)
  for (const u of [-3.1, 3.1]) {
    end.block(black, u, 14.78, -6.928, 3.4, 1.34, 0.171)
    end.sign(print, 'ESPRESSO    /    FILTER    /    TEA', u, 15, -6.82, 3.11, 0.26)
    end.sign(print, 'SMOOTHIES    /    JUICE', u, 14.48, -6.82, 2.48, 0.218)
    end.block(zinc, u, 13.86, -5.02, 1.16, 0.36, 0.54)
  }
  for (const u of [-5.6, -4.4, -3.2, 3.2, 4.4, 5.6]) {
    const [x, , z] = end.pos(u, 0, -3.8)
    rail(steel, [x, 12.62, z], [x, 13.31, z], 0.046)
    rail(oak, [x, 13.31, z], [x, 13.37, z], 0.23, 0.23, 16)
  }
  // Timber bar slats, stacked mugs and a pair of espresso machines.
  for (let j = -47; j <= 47; j++) end.block(rust, j * 0.136, 13.09, -4.438, 0.016, 1.016, 0.023)
  for (const u of [-3.1, 3.1]) {
    end.block(black, u, 14.12, -5, 0.932, 0.2, 0.49)
    for (let n = 0; n < 4; n++) {
      const dx = u + 0.199 * n - 0.296
      rail(chalk, end.pos(dx, 14.213, -5), end.pos(dx, 14.356, -5), 0.055, 0.072, 10)
      rail(chalk, end.pos(dx, 13.676, -4.29), end.pos(dx, 13.779, -4.29), 0.056, 0.069, 10)
      end.block(zinc, dx, 13.971, -4.61, 0.046, 0.165, 0.31)
    }
  }
  end.sign(print, 'soma', 0, 15.76, 3.47, 2.21, 0.743, '#162626', '#ffe1a2', 'bold 107px Georgia')
  end.sign(print, 'COFFEEHOUSE   &   JUICE BAR', 0, 15.13, 3.47, 3.22, 0.351, '#162626', '#ffe1a2')
  end.sign(print, 'OPEN', 3.2, 14.46, -0.107, 0.762, 0.35, '#006248', '#e8ffcd')
}

function upland(print: Print) {
  const shop = wall(-936.33, -750.63, 0)
  box(brick, -936.33, 14.51, -766, 30.72, 6.43, 30.74)
  box(brick, -937.04, 14.85, -784.93, 16.6, 6.28, 9.16)
  box(brick, -954.08, 14.72, -774.73, 4.54, 5.29, 13.32)
  for (let i = 0; i < 3; i++) shop.block(brown, 0, 17.72 + i * 0.27, -0.36, 30.73 - i * 7.44, 0.32, 0.8)
  shop.block(m.stone, 0, 15.42, 0.012, 30.72, 0.122, 0.072)
  for (let i = 0; i < 6; i++) {
    const u = (i - 2.5) * 4.86
    shop.sash(u, 14.1, 3.774, 1.764, 3, 2)
    if (Math.abs(u + 1.94) > 3.1) shop.gooseneck(u + 1.94, 16.95)
  }
  shop.sash(-9.66, 13.74, 1.31, 2.463, 1, 2, glass, 0.148)
  shop.block(zinc, -9.23, 13.59, 0.319, 0.064, 0.798, 0.068)
  shop.sign(print, 'U P L A N D', 0, 17.24, 0.19, 5.431, 1.17, '#732e22')
  shop.sign(print, 'BREWING   COMPANY', 0, 16.241, 0.19, 5.43, 0.599, '#732e22')
  shop.sign(print, 'BREWPUB', -9.65, 15.34, 0.177, 1.372, 0.291)
  box(m.cast, -957.74, 11.97, -756.06, 12.13, 0.833, 10.48)
  for (const u of [-962.48, -953.12]) box(brick, u, 12.492, -751.446, 3.71, 0.96, 0.369)
}
// Furnish the plaza without occupying the north/south path to the Kiln.
function plaza(root: T.Group) {
  const rand = randomSource(642)
  const shrubs = new T.InstancedMesh(spray(true), vegetation(true), planters.length * 30)
  const stem = new T.Object3D()
  let id = 0
  for (const [x, z] of planters) {
    const y = level(x, z)
    box(m.stone, x, y + 0.185, z, 2.4, 0.75, 0.85, 0.028)
    box(m.earth, x, y + 0.564, z, 2.256, 0.035, 0.711)
    for (let j = 0; j < 30; j++) {
      stem.position.set(x + 2 * (rand() - 0.5), y + 0.544, z + 0.566 * (rand() - 0.5))
      stem.scale.set(0.63, 0.48 + 0.66 * rand(), 0.62)
      stem.rotation.set(0.32 * (rand() - 0.5), 2 * pi * rand(), 0.48 * (rand() - 0.5))
      stem.updateMatrix()
      shrubs.setMatrixAt(id, stem.matrix)
      shrubs.setColorAt(id++, new T.Color(j % 2 ? 0x839048 : 0x59793e).multiplyScalar(0.74 + rand() * 0.51))
    }
  }
  shrubs.receiveShadow = true
  root.add(shrubs)
  for (const [x, z] of racks) {
    const base = level(x, z)
    for (const s of [-1, 1]) {
      rail(steel, [x, base - 0.09, z + 0.36 * s], [x, base + 0.74, z + 0.36 * s], 0.039)
      rail(steel, [x, base + 0.74, z + 0.36 * s], [x, base + 0.861, z + 0.233 * s], 0.039)
    }
    rail(steel, [x, base + 0.861, z - 0.233], [x, base + 0.861, z + 0.233], 0.039)
  }
  for (const [x, z] of fixtures) {
    const y = level(x, z)
    rail(steel, [x, y - 0.12, z], [x, y + 3.62, z], 0.068, 0.049, 12)
    rail(steel, [x, y - 0.035, z], [x, y + 0.42, z], 0.174, 0.141, 12)
    rail(steel, [x, y + 3.62, z], [x, y + 3.92, z + 0.683], 0.051)
    box(steel, x, y + 3.93, z + 0.85, 0.32, 0.086, 0.68, 0.02)
    box(light, x, y + 3.877, z + 0.85, 0.277, 0.019, 0.574)
  }
}

// Neutral office bays with ceiling fixtures, roller shades and varied sightlines
// beneath the specular glass. One atlas shared by the district's facades.
function windowAtlas() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ctx = canvas.getContext('2d')!,
    rand = randomSource(617)
  for (let i = 0; i < 4; i++) {
    ctx.save()
    ctx.translate((i % 2) * 256, Math.floor(i / 2) * 256)
    const sky = ctx.createLinearGradient(0, 0, 0, 256)
    sky.addColorStop(0, '#82aac0')
    sky.addColorStop(0.56, '#b1c6cb')
    sky.addColorStop(1, '#517787')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, 256, 256)
    ctx.fillStyle = '#c8d8d030'
    for (let x = 8; x < 254; x += 32) ctx.fillRect(x, 44, 16, 149)
    ctx.fillStyle = '#0818203d'
    ctx.fillRect(0, 0, 256, 59)
    for (let k = 0; k < 4; k++) {
      ctx.fillStyle = '#f7e2b2'
      ctx.fillRect(9 + 61 * k, 40 + Math.floor(rand() * 10), 37, 4)
      ctx.fillStyle = '#24374235'
      ctx.fillRect(13 + 61 * k, 61, 8, 146)
      ctx.fillRect(5 + 61 * k, 178 + rand() * 13, 36, 22)
    }
    if (i === 1 || i === 2) {
      const drop = i === 1 ? 71 : 151
      ctx.fillStyle = '#ada99ce3'
      ctx.fillRect(0, 0, 256, drop)
      ctx.fillStyle = '#34221b55'
      for (let j = 0; j < drop; j += 4) ctx.fillRect(0, j, 256, 1.25)
    }
    ctx.fillStyle = '#0f222850'
    for (let j = 0; j < 60; j++) {
      const x = rand() * 216
      ctx.fillRect(x, 256 - rand() * 37, 22, 37)
    }
    const shade = ctx.createLinearGradient(0, 0, 256, 0)
    shade.addColorStop(0, '#081a2a66')
    shade.addColorStop(0.24, '#13202011')
    shade.addColorStop(0.74, '#13202011')
    shade.addColorStop(1, '#081a2a7a')
    ctx.fillStyle = shade
    ctx.fillRect(0, 0, 256, 256)
    ctx.restore()
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  glass.map = blue.map = map
}

export function trades(root: T.Group) {
  windowAtlas()
  plaza(root)
  root.name = 'Trades District'
  const print = lettering(4)
  mill(print)
  forge(print)
  kiln(print)
  upland(print)
  for (const [x, z] of patios) cafe(x, z, z < -750)
}

const ventures = [
  {
    name: 'Find an open study seat',
    need: 'Students reach Wells Library and spend 15 minutes searching all the floors for a free seat.',
    choices: [
      [
        'Count occupied seats by floor at peak hours',
        'Measure the length of a typical study session',
        'Ask how many hours students study per week',
      ],
      ['A map of every study area', 'A floor-by-floor vacancy board', 'A weekly reminder to reserve a room'],
      [
        'Students found a seat six minutes faster in a pilot',
        'Our posts got 150 likes in one day',
        'We signed up four faculty members',
      ],
    ],
    best: [0, 1, 0],
  },
  {
    name: 'Catch the bus after class',
    need: 'Riders miss connections at the IMU because the bus arrives before they reach the stop.',
    choices: [
      [
        'Compare total ridership by month',
        'Observe arrivals and missed transfers during class changes',
        'Survey riders on their favorite routes',
      ],
      [
        'A static guide to the nearest stops',
        'A reminder when the bus reaches the stop',
        'A leave-now alert based on walking time and live arrivals',
      ],
      [
        'We added seven routes in one month',
        'Missed transfers fell by half in our pilot',
        'The app reached 300 downloads',
      ],
    ],
    best: [1, 2, 1],
  },
  {
    name: 'Rescue leftover meals',
    need: 'Event organizers have extra food after talks, but nearby students hear about it too late.',
    choices: [
      [
        'Collect event attendance numbers',
        'Compare event catering budgets',
        'Measure unclaimed portions after campus talks',
      ],
      [
        'An opt-in pickup board with remaining portions and deadlines',
        'A weekly report on food waste',
        'A catering menu calculator',
      ],
      [
        'Five event organizers joined the pilot',
        'Our email reached 600 inboxes',
        'Students picked up 47 of 50 extra meals this week',
      ],
    ],
    best: [2, 0, 2],
  },
]
const stops = [
  { name: 'IU Innovates', view: [-83.2, -8.63, 0, 8], action: 'Pick a campus problem' },
  { name: 'The Mill', view: tradePins[1].view, action: 'Choose the strongest evidence' },
  { name: 'The Forge', view: tradePins[2].view, action: 'Build a first prototype' },
  { name: 'Soma at the Kiln', view: tradePins[4].view, action: 'Pitch a measurable result' },
]
type Jump = (x: number, z: number, yaw?: number, pitch?: number) => void
let step = -1,
  venture = 0,
  score = 0
let button: HTMLButtonElement | undefined
let jumpTo: Jump
let onSite = false
let currentReset: (() => void) | undefined
function panel() {
  if (document.querySelector('dialog[open]') || !document.getElementById('groupPanel')?.hidden) return
  currentReset?.()
  const popup = document.createElement('dialog')
  popup.id = 'demoDay'
  popup.setAttribute('aria-labelledby', 'demoDayTitle')
  popup.style.cssText = 'background:#1e2322f7;border-color:#f1ddb833;padding:24px;width:min(425px,94vw)'
  document.body.append(popup)
  popup.onclose = () => popup.remove()
  function line(value: string, css = '') {
    const label = document.createElement('p')
    label.style.cssText = 'font-size:15px;margin:10px 0;' + css
    label.textContent = value
    popup.append(label)
  }
  function title(value: string) {
    const label = document.createElement('h2')
    label.id = 'demoDayTitle'
    label.textContent = value
    popup.append(label)
  }
  function action(value: string, run: () => void, primary = false) {
    const b = document.createElement('button')
    b.type = 'button'
    b.style.cssText =
      'display:block;text-align:left;font-size:14px;margin-top:9px;width:100%;' +
      (primary ? 'background:#8f1c33;color:white;' : '')
    b.textContent = value
    b.onclick = run
    popup.append(b)
  }
  function direct() {
    const [x, z, yaw, pitch] = stops[step].view
    popup.close()
    jumpTo(x, z, yaw, pitch)
  }
  function end() {
    step = -1
    popup.close()
  }
  function header(caption: string) {
    popup.replaceChildren()
    line(
      caption,
      'font-size:11px;font-weight:650;letter-spacing:.12em;text-transform:uppercase;color:#f3cc8c;margin-top:0',
    )
  }
  const close = () => popup.close()
  function next(feedback: string) {
    header('Demo Day   /   ' + score + ' of 3 points')
    if (step === 4) {
      recordScore('founder', score)
      step = -1
      title(score === 3 ? 'The judges are in. You won!' : 'Pitch delivered')
      line(ventures[venture].name, 'font-weight:bold')
      line(feedback)
      line('A strong pitch connects a real problem, a prototype and evidence that it works.')
      action('Finish at Soma', close, true)
      action('Try a new idea at Von Lee', () => {
        step = 0
        direct()
      })
      return
    }
    title('Next stop · ' + stops[step].name)
    line(feedback)
    if (step === 1)
      line(
        'Go west on Kirkwood past Courthouse Square, north on Morton past Showers, then west on 10th to Madison. Enter the Mill up the brick steps.',
      )
    if (step === 2)
      line(
        'Exit south and turn right onto Maker Way. Cross Madison and turn left. Look for the glass courtyard.',
      )
    if (step === 3) line('Head north on Madison toward West 11th. Soma is on the north end of the Kiln.')
    action('Walk there', close, true)
    action('Jump to ' + stops[step].name, direct)
    action('End challenge', end)
  }
  if (step < 0 && !onSite) {
    header('Trades District   /   Demo Day')
    title('Pitch a campus startup')
    line(
      'Pick a problem at IU Innovates, test it at the Mill, prototype at the Forge and pitch the judges at Soma. Walk the route or jump between stops.',
    )
    action(
      'Start at Von Lee',
      () => {
        step = 0
        direct()
      },
      true,
    )
    action('Keep exploring', close)
  } else if (step >= 0 && !onSite) {
    next('Your idea · ' + (step > 0 ? ventures[venture].name : 'Choose a problem at Von Lee.'))
  } else if (step <= 0) {
    header('IU Innovates   /   Demo Day')
    title(stops[0].action)
    line('Take your idea to the Trades District. Earn one point each for research, design and a final pitch.')
    ventures.forEach((v, i) =>
      action(v.name, () => {
        venture = i
        step = 1
        score = 0
        next(v.need)
      }),
    )
    action(step === 0 ? 'End challenge' : 'Close', end)
  } else {
    const v = ventures[venture],
      choices = v.choices[step - 1],
      best = v.best[step - 1]
    header(stops[step].name + '   /   Demo Day   ' + step + ' of 3')
    title(stops[step].action)
    line(v.need)
    choices.forEach((s, i) =>
      action(s, () => {
        if (i === best) score++
        step++
        next(i === best ? 'Good call. +1 point' : 'The judges preferred “' + choices[best] + '”.')
      }),
    )
    action('End challenge', end)
  }
  popup.showModal()
}

export function demoTick(x: number, z: number, available: boolean, jump: Jump, reset?: () => void) {
  const kickoff = Math.hypot(x + 83.2, z + 8.63) < 4.6
  const district = tradeName(x, z)
  if (!available || (step === -1 && !district && !kickoff)) {
    if (button) button.hidden = true
    return
  }
  jumpTo = jump
  currentReset = reset
  if (!button) {
    button = document.createElement('button')
    button.id = 'founder'
    button.setAttribute('aria-keyshortcuts', 'B')
    button.style.cssText =
      'position:fixed;right:14px;max-width:62vw;color:white;background:#243e3bf2;font-size:13px;box-shadow:0 3px 15px #0002;'
    button.onclick = panel
    document.body.append(button)
    document.addEventListener('keydown', (event) => {
      if (
        event.code === 'KeyB' &&
        !event.repeat &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !button?.hidden
      )
        panel()
    })
  }
  button.hidden = false
  const raised = !document.getElementById('portal')?.hidden || !document.getElementById('rideScooter')?.hidden
  const bottom = raised ? 'clamp(138px, 23vh, 175px)' : '55px'
  if (button.style.bottom !== bottom) button.style.bottom = bottom
  const stop = stops[Math.max(0, step)]
  const [a, b] = stop.view
  const d = Math.hypot(x - a, z - b)
  onSite = step <= 0 ? kickoff : step === 1 ? district === 'The Mill · Event hall' : d < 17
  let label = 'Demo Day · B'
  if (step >= 0) {
    const direction = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][
      (Math.round((Math.atan2(a - x, z - b) * 4) / pi) + 8) % 8
    ]
    label = onSite
      ? 'Demo Day · ' + stop.action + ' · B'
      : stop.name + ' · ' + Math.ceil(d) + ' m ' + direction + ' · B'
  }
  if (button.textContent !== label) button.textContent = label
}
