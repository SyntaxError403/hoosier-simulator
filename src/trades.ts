// References used for proportion, finishes and street orientation (no photo textures).
// https://engagement.iu.edu/tradesdistrict/trades-mural-rfp.pdf pp. 8–11
// https://www.dimensionmill.org/hs-fs/hubfs/_MG_0031.jpg
// https://npr.brightspotcdn.com/legacy/images/news-images/the-mill.jpg
// https://engagement.iu.edu/tradesdistrict/ccc-images/617-madison-st-bloomington-in-building-photo-3-large-768x512.webp
// https://www.iheartsoma.com/contact
// https://uplandbeer.com/locations/bloomington/
import { patioSide, patioBeds } from './tradesSite'
import { terrace, benches } from './millSite'
import {
  gallery,
  galleryHeight,
  galleryTables,
  railX,
  demoJudges,
  demoDayUrl,
  hallStair,
  hallRise,
  loft,
  westDoor,
  westStep,
  westEnd,
  westSteps,
} from './tradesSite'
import { millInterior } from './millInterior'
import { mix, materialColor, vec3 } from 'three/tsl'
import { recordScore } from './journalScore'
import { spray, vegetation } from './canopy'
import * as T from 'three/webgpu'
import { m, material, add, box, rail, type Mat, type Point } from './builder'
import { lettering } from './lettering'
import { level, randomSource } from './site'
import { fixtures, racks, planters, tradeName, tradePins, millFloor, door, patios } from './tradesSite'

const pi = Math.PI
const steel = material(0x25282b, '', 0.54, 0.25),
  zinc = material(0x90999f, '', 0.48, 0.36)
const brick = material(0xcfa595, 'red', 0.96, 0, 0.62),
  brown = material(0x8a4936, 'red')
const hallPaint = material(0xeee7d9, '', 0.86)
hallPaint.emissiveNode = materialColor.rgb.mul(0.32)
const skirting = material(0xb9ad99)
skirting.emissiveNode = materialColor.rgb.mul(0.19)
const stairStone = material(0xbcae9c, 'concrete', 0.83, 0, 0.15)
stairStone.colorNode = mix(vec3(0.344, 0.322, 0.29), materialColor.rgb, 0.22)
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

function gallerySeating() {
  for (const [i, { x, z, angle }] of galleryTables.entries()) {
    const t = wall(x, z, angle)
    rail(steel, [x, loft, z], [x, loft + 0.036, z], 0.235, 0.207, 24)
    rail(steel, [x, loft + 0.036, z], [x, loft + 0.716, z], 0.043)
    rail(steel, [x, loft + 0.706, z], [x, loft + 0.742, z], 0.354, 0.354, 32)
    // Timber strips cut to the round pedestal top.
    for (let j = -4; j <= 4; j++) {
      const half = Math.sqrt(0.346 ** 2 - (j * 0.076) ** 2)
      t.block(oak, 0, loft + 0.751, j * 0.076, half * 2, 0.018, 0.07, 0.67 + ((j + 4 + i) % 4) * 0.07)
    }
    for (const side of [-1, 1]) {
      const u = side * 0.646
      for (const d of [-0.19, 0.19]) {
        rail(steel, t.pos(u + 0.214 * side, loft, d), t.pos(u + 0.177 * side, loft + 0.448, d), 0.018)
        rail(steel, t.pos(u - 0.195 * side, loft, d), t.pos(u - 0.172 * side, loft + 0.448, d), 0.018)
        rail(steel, t.pos(u + 0.177 * side, loft + 0.448, d), t.pos(u + 0.245 * side, loft + 0.89, d), 0.016)
        rail(steel, t.pos(u - 0.196 * side, loft + 0.43, d), t.pos(u + 0.197 * side, loft + 0.43, d), 0.017)
      }
      for (let j = -2; j <= 2; j++) t.block(oak, u + j * 0.08, loft + 0.456, 0, 0.074, 0.027, 0.424, 0.74)
      for (let j = 0; j < 3; j++)
        t.block(oak, u + side * (0.207 + j * 0.017), loft + 0.631 + j * 0.105, 0, 0.029, 0.084, 0.418, 0.71)
    }
    if (i % 2 === 0) {
      rail(chalk, t.pos(0.16, loft + 0.76, 0.05), t.pos(0.16, loft + 0.892, 0.05), 0.037, 0.05, 12)
      rail(steel, t.pos(0.16, loft + 0.892, 0.05), t.pos(0.16, loft + 0.904, 0.05), 0.053, 0.053, 12)
      t.block(green, -0.108, loft + 0.773, -0.04, 0.158, 0.026, 0.223)
      t.block(chalk, -0.108, loft + 0.774, -0.043, 0.154, 0.016, 0.222)
    }
  }
}

function mill(print: Print, root: T.Group) {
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
    // Only the outside gets stone veneer. The old foundation shared both
    // its interior face and its end caps with the brickwork.
    front.block(m.stone, (a + b) / 2, 9.67, 0.01, b - a - 0.014, 2, 0.06)
    front.block(skirting, (a + b) / 2, floor + 0.067, -0.444, b - a, 0.134, 0.036)
  }
  front.block(brick, -891.24, 15.27, -0.215, 24.24, 4.44, 0.43)
  front.block(steel, -891.24, 17.5, -0.12, 24.4, 0.179, 0.45)
  front.block(brown, -891.24, 13.78, -0.12, 24.32, 0.15, 0.34)
  for (const [a, b] of [
    [-687.9, westDoor - 1.32],
    [westDoor + 1.32, -669.6],
  ])
    box(brick, -916, 14, (a + b) / 2, 0.4, 7.5, b - a)
  box(brick, -916, loft - 1.8, westDoor, 0.4, 3.6, 2.64)
  box(brick, -916, 17.05, westDoor, 0.4, 1.4, 2.64)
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
  for (const u of [-7.84, -4.82, -1.92, 1.68]) upper.sash(u, 15.56, 1.47, 2.33)
  const entry = wall(-916.2, westDoor, -pi / 2)
  entry.block(steel, 0, 16.42, 0.7, 4.27, 0.15, 1.65)
  entry.sign(print, 'T H E   M I L L', 0, 16.78, 1.52, 3.54, 0.55)
  for (const z of [westDoor - 1.23, westDoor + 1.23]) box(light, -916.96, 16.322, z, 1.04, 0.046, 0.084)
  box(stairStone, -916.47, loft - 0.141, westDoor, 1.34, 0.282, 3.42)
  for (const side of [-1, 1]) {
    entry.block(steel, side * 1.29, loft + 1.325, 0.05, 0.09, 2.65, 0.17)
    entry.block(glass, side * 1.28, loft + 1.305, 0.58, 0.056, 2.57, 1.03)
    entry.block(zinc, side * 1.2, loft + 1.04, 0.954, 0.05, 0.49, 0.054)
    const z = westDoor + side * 1.57
    for (const h of [0.52, 1.02])
      rail(steel, [westEnd, westStep(westEnd) + h, z], [-917.14, loft + h, z], 0.032)
    for (let i = 0; i <= westSteps; i += 3) {
      const x = -917.14 - i * 0.275
      rail(steel, [x, westStep(x) - 0.13, z], [x, loft + 0.99 - i * 0.17, z], 0.035)
    }
  }
  for (let i = 0; i < westSteps; i++) {
    const x = -917.14 - (i + 0.5) * 0.275
    box(stairStone, x, westStep(x) - 0.142, westDoor, 0.275, 0.284, 3.32)
  }
  for (let i = 0; i < 15; i++) {
    const u = -22.86 + i * 3.24
    east.sash(u, 15.65, 1.26, 2.27)
    east.sash(u, 11.85, 1.13, 1.97)
  }
  for (let k = 0; k < 2; k++)
    for (let i = 0; i < 6; i++)
      wall(-897.53, -687.94, pi).sash((i - 2.5) * 6.03, 12.09 + k * 3.64, 1.38, 1.93)
  // Keep the clear glazing outside the opaque shadow batch. Only its
  // muntins, frame and adjacent metal roofing interrupt the sunlight.
  const lights: number[] = []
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
      if (mat === zinc) {
        // The state orthophoto shows one solar strip on each south pitch.
        const left = edge(south) + 1.14,
          right = -881.78
        const pitch = Math.atan2(1.59, 4.72)
        const n = Math.floor((right - left) / 1.14),
          w = (right - left) / n
        for (let j = 0; j < n; j++) {
          const x = left + (j + 0.5) * w
          add(new T.BoxGeometry(w - 0.013, 0.065, 1.95).rotateX(pitch), steel, [x, 18.725, south - 3.12])
          for (const d of [-1, 1])
            add(new T.BoxGeometry(w - 0.05, 0.035, 0.91).rotateX(pitch), blue, [
              x,
              18.79 + d * 0.155,
              south - 3.14 - d * 0.458,
            ])
        }
      }
      const g = new T.PlaneGeometry(1, 1)
      const pos = g.attributes.position
      for (let j = 0; j < 4; j++) {
        const z = j < 2 ? zb : za
        pos.setXYZ(j, j % 2 ? -879 : edge(z), j < 2 ? yb : ya, z)
      }
      g.computeVertexNormals()
      if (mat === glass) {
        lights.push(...g.toNonIndexed().attributes.position.array)
        const middle = (za + zb) / 2
        for (const z of [za, middle, zb]) {
          const left = edge(z),
            right = -879
          box(
            steel,
            (left + right) / 2,
            ya + ((yb - ya) * (z - za)) / (zb - za),
            z,
            right - left,
            z === middle ? 0.047 : 0.122,
            0.08,
          )
        }
        for (let x = -880.61; x > Math.max(edge(za), edge(zb)); x -= 2.98)
          add(
            new T.BoxGeometry(0.04, 0.071, Math.hypot(za - zb, ya - yb)).rotateX(
              Math.atan2(yb - ya, za - zb),
            ),
            steel,
            [x, (ya + yb) / 2, middle],
          )
      } else add(g, mat, [0, 0, 0], 1, 1, false)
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

  const clear = new T.BufferGeometry()
  clear.setAttribute('position', new T.Float32BufferAttribute(lights, 3))
  clear.computeVertexNormals()
  const panes = new T.Mesh(
    clear,
    new T.MeshStandardMaterial({
      color: 0xb3d7e9,
      transparent: true,
      opacity: 0.22,
      roughness: 0.12,
      metalness: 0.17,
      side: T.DoubleSide,
      depthWrite: false,
      forceSinglePass: true,
    }),
  )
  panes.name = 'The Mill · North-facing clerestories'
  root.add(panes)
  // Entry landing, exterior sign frame, return stair and cable balustrade.
  box(m.brick, -891.29, floor - 0.88, -637.52, 24.28, 1.76, 2.34)
  box(zinc, door, floor + 0.004, -638.69, 2.76, 0.008, 0.15)
  for (let i = 0; i < 8; i++)
    box(m.brick, -893.775, floor - 1.525 - 0.081 * i, -636.175 + i * 0.35, 29.25, 2.726 - 0.162 * i, 0.351)
  for (const x of [door - 1.45, door + 1.45]) {
    box(steel, x, 11.74, -638.6, 0.15, 2.73, 0.22)
    box(steel, x, 11.74, -638.1, 0.067, 2.73, 1.08)
    box(glass, x, 11.74, -638.1, 0.074, 2.53, 0.932)
    box(zinc, x + Math.sign(door - x) * 0.082, 11.46, -637.81, 0.036, 0.682, 0.064)
  }
  for (const x of [door - 1.74, door + 1.74]) {
    box(steel, x, 11.82, -638.585, 0.21, 2.88, 0.18)
    box(light, x, 12.268, -638.48, 0.147, 0.48, 0.067)
  }
  box(steel, door, 13.22, -638.574, 3.27, 0.433, 0.204)
  box(light, door, 13.413, -637.58, 2.36, 0.042, 0.086)
  front.sign(print, 'EVENT HALL', door, 13.22, 0.222, 2.16, 0.36)
  // Lower plaza and upper walkway are distinct surfaces in the architects'
  // southeast entry photo. The stair climbs west above the lower plaza.
  const { foot, steps, run, inner, outer, corner, end } = gallery
  const head = foot - steps * run
  const deck = new T.Shape([
    new T.Vector2(head, -outer),
    new T.Vector2(corner, -outer),
    new T.Vector2(railX(end), -end),
    new T.Vector2(-916.14, -end),
    new T.Vector2(-916.14, 670.18),
    new T.Vector2(-903.34, -inner),
    new T.Vector2(head, -inner),
  ])
  add(new T.ExtrudeGeometry(deck, { depth: 0.21, bevelEnabled: false }).rotateX(-pi / 2), steel, [
    0,
    loft - 0.21,
    0,
  ])
  function guard(ax: number, az: number, bx: number, bz: number, h1 = loft, h2 = loft) {
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 1.53)
    for (let i = 0; i <= n; i++) {
      const f = i / n,
        y = h1 + (h2 - h1) * f
      box(steel, ax + (bx - ax) * f, y + 0.493, az + (bz - az) * f, 0.065, 1.2, 0.065)
    }
    for (let j = 0; j <= 8; j++) {
      const h = 0.095 + j * 0.125
      rail(steel, [ax, h1 + h, az], [bx, h2 + h, bz], j === 8 ? 0.043 : 0.012)
    }
  }
  gallerySeating()
  const edge = outer - 0.055
  guard(head, edge, railX(edge), edge)
  guard(railX(edge), edge, railX(end + 0.08), end + 0.08)
  guard(railX(end + 0.08), end + 0.08, -917.14, end + 0.08)
  guard(-917.14, end + 0.08, -917.14, westDoor + 1.57)
  const mid = (inner + outer) / 2
  for (let i = 0; i < steps; i++) {
    const x = foot - run * (i + 0.5)
    box(steel, x, galleryHeight(x) - 0.05, mid, run, 0.1, 1.72)
  }
  for (const s of [-1, 1]) {
    const z = mid + s * 0.827
    guard(head, z, foot, z, loft + 0.08, floor + 0.08)
    rail(steel, [head, loft - 0.18, z], [foot, floor - 0.18, z], 0.122, 0.122, 4)
    guard(head, z, head, mid + s * 1.11)
  }
  // Steel brackets carry the deck around the long diagonal wall.
  for (let i = 0; i < 6; i++) {
    const z = -639.41 - i * 5.42,
      x = railX(z) + 0.29
    const base = i === 0 ? floor : level(x, z) - 0.17
    box(steel, x, (base + loft) / 2, z, 0.152, loft - base, 0.152)
    for (const s of [-1, 1])
      rail(steel, [x, loft - 1.05, z], [x + s * 0.36, loft - 0.21, z + s * 0.89], 0.07, 0.07, 4)
    box(steel, x + 0.92, loft - 0.28, z, 2.34, 0.16, 0.138)
  }
  for (const x of [-904.82, -902.03, -900.14, -895.54]) box(steel, x, 11.96, -636.61, 0.15, 3.42, 0.15)
  for (const x of [-904.82, -902.03]) box(steel, x, 16.06, -636.61, 0.161, 4.96, 0.161)
  front.block(steel, -903.425, 18.04, 2.07, 2.95, 1.05, 0.194)
  front.sign(print, 'T H E   M I L L', -903.425, 18.04, 2.171, 2.64, 0.594)
  // Pavers wrap the corner below the steel walk. Capped brick knee walls
  // retain the far edges and leave the full southern stair open.
  box(m.brick, -905.915, floor - 0.88, -639.95, 4.97, 1.76, 7.2)
  const side = patioSide
  for (const [a, b] of [
    [-643.55, side.centre - 1.2],
    [side.centre + 1.2, -636.35],
  ]) {
    box(brick, side.edge, floor - 0.62, (a + b) / 2, 0.27, 1.76, b - a)
    box(stairStone, side.edge, floor + 0.29, (a + b) / 2, 0.32, 0.087, b - a)
  }
  for (let i = 0; i < side.steps; i++) {
    const x = side.edge - (i + 0.5) * side.run
    box(m.brick, x, floor - side.rise * (i + 1) - 0.83, side.centre, side.run, 1.66, 2.4)
  }
  for (const z of [side.centre - 1.1, side.centre + 1.1]) {
    const bottom = side.edge - side.steps * side.run
    rail(steel, [bottom, floor - 0.36, z], [side.edge, floor + 0.97, z], 0.037)
    for (const i of [0, 4, 8]) {
      const x = side.edge - i * side.run,
        h = floor - side.rise * i
      rail(steel, [x, h - 0.16, z], [x, h + 0.97, z], 0.031)
    }
  }
  // Terraced grass framed with pale limestone alongside the raised walk.
  for (const { x, z } of patioBeds) {
    const bed = wall(x, z, -0.384),
      h = level(x, z) + 0.47
    bed.block(m.lawn, 0, h - 0.48, 0, 2.2, 0.96, 4.22)
    for (const sign of [-1, 1]) {
      bed.block(stairStone, sign * 1.17, h - 0.45, 0, 0.14, 1.02, 4.5)
      bed.block(stairStone, 0, h - 0.45, sign * 2.18, 2.2, 1.02, 0.14)
    }
  }
  box(brick, -906.07, floor - 0.62, -643.55, 4.66, 1.76, 0.27)
  box(stairStone, -906.07, floor + 0.29, -643.55, 4.67, 0.087, 0.32)
  for (const u of [-901.26, -893.17, -886.33, -881.1]) {
    rail(steel, [u, 10.46, -636.12], [u, 11.32, -636.12], 0.031)
    rail(steel, [u, 9.06, -633.69], [u, 10.06, -633.69], 0.031)
    rail(steel, [u, 10.06, -633.69], [u, 11.32, -636.12], 0.036)
  }
  hall()
}

function hall() {
  const y = millFloor

  for (const [a, b] of [
    [-909.1, -902.56],
    [-899.96, -879.4],
  ])
    box(brick, (a + b) / 2, 13.43, -652.74, b - a, 8.11, 0.4)
  box(brick, -901.26, 11.24, -652.74, 2.6, 4.25, 0.4)
  box(brick, -901.26, 16.96, -652.74, 2.6, 1.05, 0.4)

  box(hallPaint, -903.31, 13.84, -645.8, 0.19, 7.01, 14.2)
  const corner = -639.12
  box(skirting, -903.202, y + 0.067, (hallStair.start + corner) / 2, 0.034, 0.134, corner - hallStair.start)
  // Sash reveals facing the room rather than the street.
  for (const s of [-1, 1]) {
    const w = s === 1 ? wall(-903.21, -646, pi / 2) : wall(-879.6, -646, -pi / 2)
    for (const x of [-4.53, -1.5, 1.5, 4.53])
      for (let i = 0; i < 2; i++) {
        // The two lower interior reveals on the west wall intersect the flight.
        if (s === 1 && i === 0 && Math.abs(x) < 2) continue
        w.sash(x, 11.86 + i * 3.7, 1.27, 2.18, 3, 4, glow)
      }
  }
  const south = wall(-891.54, -639.13, pi)
  for (let i = 0; i < 7; i++) {
    const u = -10 + 3.12 * i
    if (Math.abs(u - 6.46) > 2.01) south.sash(u, 11.89, 1.16, 1.93, 3, 4, glow)
    south.sash(u, 15.61, 1.23, 2.26, 3, 4, glow)
  }
  // Extrude one continuous sawtooth profile from the west masonry to
  // the glass edge. Include the landing so the last riser is flush.
  const { start, end, count, run } = hallStair
  const profile = new T.Shape()
  profile.moveTo(0, 0)
  for (let i = 0; i < count; i++) {
    profile.lineTo(i * run, (i + 1) * hallRise)
    profile.lineTo((i + 1) * run, (i + 1) * hallRise)
    if (i % 3 === 0)
      box(oak, -900, y + (i + 1) * hallRise + 0.505, start - (i + 0.5) * run, 0.096, 1.09, 0.089)
  }
  profile.lineTo(start - end, loft - y)
  profile.lineTo(start - end, loft - y - 0.21)
  profile.lineTo(count * run, loft - y - 0.21)
  profile.lineTo(0, -0.21)
  profile.closePath()
  const flight = new T.ExtrudeGeometry(profile, { depth: 3.29, bevelEnabled: false })
  add(flight.rotateY(pi / 2), oak, [-903.24, y, start])
  const top = start - count * run
  box(steel, -901.58, loft - 0.315, (top + end) / 2, 3.24, 0.21, top - end)
  box(steel, -900, 11.91, -648.86, 0.131, 3.26, 0.13)
  for (const h of [0, 0.35, 0.62, 0.97])
    rail(steel, [-900, y + 3.32 + h, -648.43], [-900, y + 3.32 + h, -649.71], h === 0.97 ? 0.042 : 0.014)
  for (const x of [-902.85, -900.14])
    rail(steel, [x, y - 0.21, start], [x, loft - 0.21, top], 0.112, 0.112, 4)
  for (let i = 0; i < 2; i++) box(oak, -900, y + 3.87, -648.85 - i, 0.09, 1.039, 0.094)

  for (const h of [0, 0.35, 0.62, 0.97])
    rail(steel, [-900, y + 0.25 + h, -642.67], [-900, y + 3.32 + h, -648.43], h === 0.97 ? 0.042 : 0.014)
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
  const canopy = material(0xe65c21)
  for (const [x, z] of terrace) {
    const y = level(x, z)
    rail(steel, [x, y - 0.08, z], [x, y + 0.76, z], 0.04)
    rail(steel, [x, y + 0.738, z], [x, y + 0.78, z], 0.51, 0.51, 24)
    rail(steel, [x, y + 0.78, z], [x, y + 2.78, z], 0.025)
    rail(canopy, [x, y + 2.34, z], [x, y + 2.79, z], 1.43, 0.073, 8)
    rail(canopy, [x, y + 2.24, z], [x, y + 2.34, z], 1.43, 1.43, 8)
    for (let i = 0; i < 4; i++) {
      const a = (i * pi) / 2
      const seat = wall(x + 0.815 * Math.sin(a), z + 0.815 * Math.cos(a), a)
      for (const k of [-0.17, 0.17]) {
        seat.block(steel, k, y + 0.422, 0.175, 0.028, 0.924, 0.028)
        seat.block(steel, k, y + 0.193, -0.174, 0.028, 0.51, 0.028)
      }
      for (let j = 0; j < 5; j++) {
        seat.block(steel, 0, y + 0.453, j * 0.071 - 0.168, 0.433, 0.029, 0.056)
        seat.block(steel, 0, y + 0.612 + j * 0.063, 0.172, 0.435, 0.044, 0.024)
      }
    }
  }
  for (const [x, z] of benches) {
    const y = level(x, z)
    for (const d of [-0.74, 0.74]) box(steel, x + d, y + 0.186, z, 0.102, 0.46, 0.48)
    for (let j = 0; j < 6; j++) box(oak, x, y + 0.47, z - 0.231 + j * 0.092, 1.97, 0.059, 0.08, 0.008)
  }
  for (const x of [-916.24, -911.12, -902.33, -887.39, -879.26]) {
    const y = level(x, -626.74)
    rail(steel, [x, y - 0.07, -626.74], [x, y + 0.82, -626.74], 0.088)
    rail(light, [x, y + 0.76, -626.74], [x, y + 0.794, -626.74], 0.09)
  }
  for (let j = 0; j < 23; j++) {
    const z = -620 + j * 1.62
    box(m.earth, -897, level(-897, z) + 0.08, z, 1.09, 0.32, 1.611)
  }
  const shrubs = new T.InstancedMesh(spray(true), vegetation(true), planters.length * 30 + 170)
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
  for (let i = 0; i < 170; i++) {
    const z = -620.65 + i * 0.22,
      x = -897 + 0.62 * (rand() - 0.5)
    stem.position.set(x, level(x, z) + 0.52, z)
    stem.scale.set(0.66, 0.45 + rand() * 0.25, 0.66)
    stem.rotation.y = rand() * pi
    stem.updateMatrix()
    shrubs.setMatrixAt(id, stem.matrix)
    shrubs.setColorAt(id++, new T.Color(i % 2 ? 0x657944 : 0x425938))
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
  mill(print, root)
  forge(print)
  kiln(print)
  upland(print)
  for (const [x, z] of patios) cafe(x, z, z < -750)
  return millInterior(root)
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
    popup.append(official)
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
  const official = document.createElement('a')
  official.href = demoDayUrl
  official.target = '_blank'
  official.rel = 'noopener noreferrer'
  official.textContent = 'Open IU’s Demo Day 2026 page ↗'
  official.setAttribute('aria-label', 'Open IU’s Demo Day 2026 page in a new tab')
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
    if (step === 3) line('Judging panel · ' + demoJudges.join(' · '))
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
