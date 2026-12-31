import { commons, coffeeDetails } from './millCommons'
import * as T from 'three/webgpu'
// @ts-expect-error Three ships this WASM module without declarations.
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js'
import { materialColor, mix, vec3, texture, positionWorld, vec2 } from 'three/tsl'
import { add, box, rail, material, finish, type Mat } from './builder'
import { officeGlazing } from './millGlazing'
import { bike } from './bike'
import { randomSource } from './site'
import { lettering } from './lettering'
import { sunglasses } from './people'
import { studentRig } from './life'
import { focusGroup } from './focus'
import { phone } from './resources'
import { animateFounder } from './innovatesFounders'
import { stageGraphics } from './millStage'
import {
  millFloor,
  hallStair,
  loft,
  millWest,
  stageX,
  seatXs,
  judgeSeats,
  seatRows,
  millRooms,
  wingRooms,
  southTables,
  workTables,
  cafeSeats,
  westDoor,
} from './tradesSite'

const ink = material(0x252328),
  paper = material(0xeeeae0),
  oak = material(0x996439),
  cloth = material(0x406366),
  red = material(0x942739),
  aluminium = material(0x969899, '', 0.38, 0.34),
  light = material(0xfff4dd),
  glass = material(0x91c0c8),
  lcd = material(0x27354a),
  brass = material(0xd6ad60, '', 0.32, 0.48),
  carpet = material(0x7990a5),
  cement = material(0xb7ada2, 'concrete', 0.56, 0, 0.034)
ink.emissiveNode = materialColor.rgb.mul(0.41)
cloth.emissiveNode = materialColor.rgb.mul(0.46)
light.emissiveNode = null
light.emissive.setRGB(2.3, 2.14, 1.82)
glass.transparent = true
glass.opacity = 0.19
glass.depthWrite = false
const leaf = material(0x446038),
  lime = material(0x769047)
const pi = Math.PI
function plant(x: number, y: number, z: number, h: number) {
  rail(paper, [x, y, z], [x, y + h * 0.31, z], h * 0.114, h * 0.14, 12)
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4,
      r = ((i % 3) + 1) * 0.075 * h,
      u = x + Math.sin(a) * r,
      v = z + Math.cos(a) * r,
      b = y + h * (0.89 - i * 0.045)
    rail(leaf, [x, y + 0.29 * h, z], [u, b, v], 0.004, 0.004, 4)
    add(
      new T.SphereGeometry(1, 6, 4)
        .scale(h * 0.055, h * 0.14, h * 0.021)
        .rotateX(0.62)
        .rotateY(a),
      i % 3 ? leaf : lime,
      [u, b, v],
    )
  }
}
function displays(variant = 0) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 320
  const c = canvas.getContext('2d')!
  c.fillStyle = '#172639'
  c.fillRect(0, 0, 512, 320)
  c.fillStyle = '#354765'
  c.fillRect(0, 0, 512, 27)
  for (let j = 0; j < 17; j++) {
    c.fillStyle = ['#95d4ad', '#93b5fb', '#efcd87'][j % 3]
    c.fillRect(22 + (j % 3) * 12, 43 + j * 15, 59 + ((91 * j) % 145), 6)
  }
  c.fillStyle = '#fff2d9'
  c.fillRect(288, 44, 202, 247)
  for (let j = 0; j < 7; j++) {
    c.fillStyle = j === 6 ? '#ba5d51' : '#337969'
    c.fillRect(302 + 25 * j, 262, 18, -49 - j * 17)
  }
  if (variant === 1) {
    c.fillStyle = '#d7dce2'
    c.fillRect(0, 27, 512, 293)
    c.fillStyle = '#fff'
    c.fillRect(141, 40, 249, 280)
    c.fillStyle = '#203a55'
    c.font = 'bold 17px Arial'
    c.fillText('Pilot program', 165, 78)
    for (let j = 0; j < 20; j++) c.fillRect(165, 96 + j * 10, j % 5 === 4 ? 93 : 192 - (j % 3) * 9, 3)
  } else if (variant === 2) {
    c.fillStyle = '#171e28'
    c.fillRect(0, 27, 512, 293)
    for (let j = 0; j < 24; j++) {
      const left = 104 + (j % 5) * 11
      c.fillStyle = '#5a6e82'
      c.fillRect(14, 40 + j * 11, 30 + (j % 4) * 9, 3)
      for (let i = 0; i < 4 + (j % 4); i++) {
        c.fillStyle = ['#73bada', '#db9c76', '#acbdcd', '#63cbb1'][(i + j) % 4]
        c.fillRect(left + i * 42, 40 + j * 11, 18 + ((i * j) % 19), 4)
      }
    }
  } else if (variant === 3) {
    c.fillStyle = '#edf1f7'
    c.fillRect(0, 27, 512, 293)
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 4 - (j % 2); i++) {
        const x = 17 + 162 * j,
          z = 50 + 65 * i
        c.fillStyle = '#fff'
        c.fillRect(x, z, 148, 54)
        c.fillStyle = ['#ce6960', '#458cc0', '#327870'][j]
        c.fillRect(x + 9, z + 8, 45, 7)
        c.fillStyle = '#536a7a'
        c.fillRect(x + 9, z + 23, 116 - i * 9, 4)
        c.fillRect(x + 9, z + 34, 74 + j * 13, 4)
      }
  }
  const screen = material(0xffffff)
  screen.map = new T.CanvasTexture(canvas)
  screen.map.colorSpace = T.SRGBColorSpace
  screen.emissiveNode = null
  screen.emissiveMap = screen.map
  screen.emissive.setScalar(0.56)
  return screen
}
type Guest = [number, number, number, number, 'listen' | 'pitch' | 'keyboard' | 'talk' | 'board', (typeof judgeSeats)[number]?]

function event(group: T.Group, guests: Guest[]) {
  const y = millFloor,
    X = stageX,
    print = lettering()
  // End the slab at the patio landing, underneath the metal threshold.
  box(cement, -891.37, y - 0.13, -645.795, 23.871, 0.26, 14.21, 0, 1, 0, 8)
  for (const z of [-647.18, -642.32]) {
    box(ink, -889.77, y + 2.596, z, 20.4, 0.31, 0.27)
    box(ink, -889.77, y + 2.982, z, 20.4, 0.092, 0.19)
    for (let j = 0; j < 40; j++) {
      const x = -899.95 + j * 0.51,
        k = j % 2 ? 0.16 : -0.16
      rail(ink, [x, y + 2.82 + k, z], [x + 0.51, y + 2.82 - k, z], 0.057, 0.057, 4)
    }
  }
  // Infill over the event room. Its top matches the stair landing.
  box(carpet, -889.75, loft - 0.09, -645.795, 20.4, 0.18, 13.49)
  box(paper, -889.75, loft - 0.206, -645.795, 20.4, 0.052, 13.49)
  box(ink, -899.965, loft - 0.126, -645.795, 0.045, 0.25, 13.49)
  for (let i = 0; i < 10; i++) {
    const x = -898.9 + 2 * i
    box(ink, x, y + 2.895, -645.84, 0.22, 0.28, 13.14)
    if (i % 2) box(light, x + 0.52, y + 2.735, -645.84, 0.081, 0.046, 12.7)
    for (let j = 0; j < 11; j++) {
      const z = -651.28 + j * 1.16
      box(paper, x + 0.95, y + 2.966, z, 1.69, 0.121, 1.128)
      if (i % 2 === 0)
        for (const d of [-1, 1])
          rail(
            paper,
            [x + 0.32, y + 2.865, z + 0.42 * d],
            [x + 1.64, y + 2.865, z - 0.42 * d],
            0.071,
            0.071,
            3,
          )
    }
  }
  box(paper, X, y + 1.52, -652.47, 17.2, 3.04, 0.13)
  box(ink, X, y + 0.081, -651.34, 11.32, 0.162, 2.33)
  box(ink, X, y + 1.56, -652.36, 0.24, 2.93, 0.18)
  for (const s of [-1, 1]) {
    box(ink, X + s * 2.85, y + 1.944, -652.17, 2.86, 1.94, 0.14)
    box(ink, X + s * 0.735, y + 2.817, -652.23, 1.15, 0.038, 0.05)
    box(aluminium, X + s * 4.86, y + 2.55, -652.21, 1.05, 0.032, 0.05)
    box(ink, X + s * 5.96, y + 1.38, -652.29, 1.17, 2.76, 0.12)
    box(oak, X + s * 5.96, y + 1.34, -652.2, 1.04, 2.66, 0.07)
    box(aluminium, X + s * 5.96, y + 1.08, -652.13, 0.69, 0.064, 0.075)
    print('EXIT', X + s * 5.96, y + 2.91, -652.28, 0.52, 0.19, 0, '#ba1a20')
  }
  // Acoustic panels and a camera above the centre of the event wall.
  for (const side of [-1, 1])
    for (let i = 0; i < 4; i++) {
      box(cloth, X + side * (6.91 + i * 0.422), y + 1.63, -652.344, 0.381, 2.42, 0.146)
    }
  box(ink, X, y + 2.88, -652.16, 0.314, 0.142, 0.237)
  rail(lcd, [X, y + 2.862, -652.06], [X, y + 2.862, -651.996], 0.059)
  // Lectern, sloped reading surface and gooseneck microphone
  box(ink, X - 0.51, y + 0.71, -650.86, 0.69, 1.11, 0.45)
  add(new T.BoxGeometry(0.83, 0.055, 0.56).rotateX(-0.18), ink, [X - 0.51, y + 1.295, -650.86])
  rail(ink, [X - 0.82, y + 1.3, -650.78], [X - 0.75, y + 1.57, -651.12], 0.014)
  rail(ink, [X - 0.75, y + 1.57, -651.12], [X - 0.69, y + 1.595, -651.22], 0.032)
  guests.push([X - 0.51, y + 0.163, -651.35, 0.18, 'pitch'], [X + 0.77, y + 0.163, -651.05, -0.29, 'pitch'])
  function foldingChair(x: number, z: number) {
    box(paper, x, y + 0.46, z, 0.442, 0.056, 0.408)
    box(paper, x, y + 0.858, z + 0.206, 0.442, 0.156, 0.047)
    for (const k of [-0.198, 0.198]) {
      rail(paper, [x + k, y, z - 0.227], [x + k, y + 0.92, z + 0.214], 0.017, 0.017, 6)
      rail(paper, [x + k, y, z + 0.229], [x + k, y + 0.469, z - 0.171], 0.017, 0.017, 6)
    }
  }
  for (const [r, z] of seatRows.entries())
    for (const [j, x] of seatXs.entries()) {
      foldingChair(x, z)
      if ((r * 17 + j * 7) % 9 > (phone ? 4 : 1)) guests.push([x, y, z, pi + (x - X) * 0.047, 'listen'])
      else box(red, x, y + 0.495, z, 0.164, 0.009, 0.249, 0, 1, 0.18)
    }
  for (const s of [-1, 1]) box(ink, X + s * 3.08, y + 0.376, -649.27, 4.55, 0.751, 0.62)
  // Reserved seats never participate in the audience's random vacancies.
  for (const judge of judgeSeats) {
    const { name, x, z } = judge
    foldingChair(x, z)
    guests.push([x, y, z, pi + (x - X) * 0.065, 'listen', judge])
    box(paper, x, y + 0.76, -649.19, 0.31, 0.012, 0.24, 0, 1, 0.08)
    rail(glass, [x + 0.52, y + 0.75, -649.15], [x + 0.52, y + 0.97, -649.15], 0.041)
    box(light, x + 0.52, y + 0.983, -649.15, 0.047, 0.02, 0.047)
    const width = Math.min(1.18, name.length * 0.041 + 0.1)
    box(paper, x, y + 0.82, -649.49, width, 0.137, 0.021)
    for (const side of [-1, 1])
      print(
        name,
        x,
        y + 0.82,
        -649.49 + side * 0.012,
        width - 0.012,
        0.123,
        side > 0 ? 0 : pi,
        '#f8f5ed',
        '#221f22',
      )
  }
  box(oak, -880.9, y + 0.484, -643.9, 1.72, 0.97, 4.9)
  for (let i = 0; i < 12; i++)
    box(i % 3 ? red : paper, -881.48, y + 0.99, -645.85 + i * 0.35, 0.27, 0.026, 0.195)
  return stageGraphics(group)
}

function timber() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const c = canvas.getContext('2d')!,
    rand = randomSource(1915)
  for (let j = 0; j < 32; j++) {
    const tone = 192 + rand() * 55
    for (let i = 0; i < 16; i++) {
      const value = Math.floor(tone + (i ? rand() * 28 - 14 : -44))
      c.fillStyle = 'rgb(' + value + ',' + value + ',' + value + ')'
      c.fillRect(0, j * 16 + i, 512, 1)
      for (let k = 0; k < 6; k++) {
        c.fillStyle = 'rgba(67,36,15,' + rand() * 0.21 + ')'
        c.fillRect(rand() * 512, j * 16 + i, rand() * 117, 1)
      }
    }
  }
  const map = new T.CanvasTexture(canvas)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  return map
}
function carpetTiles() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const c = canvas.getContext('2d')!,
    rand = randomSource(6026)
  for (let x = 0; x < 512; x += 64)
    for (let y = 0; y < 512; y += 128) {
      const base = 85 + rand() * 44
      for (let i = 0; i < 64; i += 2) {
        const tone = base + rand() * 40 - 20
        for (let j = 0; j < 128; j += 8) {
          const b = Math.floor(tone + rand() * 32 - 16)
          c.fillStyle = 'rgb(' + b + ',' + (b + 19) + ',' + (b + 36) + ')'
          c.fillRect(x + i, y + j, 2, 8)
        }
      }
    }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 8
  return map
}

function workspace(guests: Guest[], office: T.Group) {
  const y = loft,
    print = lettering(),
    screens = [0, 1, 2, 3].map(displays)
  // Follow the historic diagonal masonry wall through to its north return.
  // One slab with continuous world UVs avoids coplanar edges between strips.
  const outline = new T.Shape([
    new T.Vector2(-879.55, -hallStair.end),
    new T.Vector2(-879.55, 687.54),
    new T.Vector2(-915.8, 687.54),
    new T.Vector2(-915.8, 670.56),
    new T.Vector2(millWest(hallStair.end), -hallStair.end),
  ])
  const slab = new T.ExtrudeGeometry(outline, { bevelEnabled: false, depth: 0.2 }).rotateX(-pi / 2)
  add(slab, carpet, [0, y - 0.2, 0], 1, 7)
  // Glazed balustrade protects the stair opening, stopping at the upper exit.
  box(glass, -899.95, y + 0.57, -644.4, 0.036, 1.14, 10.61)
  box(ink, -899.95, y + 1.152, -644.4, 0.075, 0.058, 10.61)
  for (let i = 0; i < 7; i++) box(ink, -899.95, y + 0.55, -639.15 - i * 1.76, 0.052, 1.1, 0.052)
  for (const z of [-641.12, -646.97, -651.3]) {
    box(ink, -889.73, y + 3.48, z, 20.42, 0.28, 0.18)
    for (const x of [-895.8, -889.8]) {
      add(new T.TorusGeometry(0.57, 0.081, 10, 36).rotateX(pi / 2), light, [x, y + 2.93, z])
      for (const dx of [-0.45, 0.45]) rail(ink, [x + dx, y + 2.93, z], [x + dx, y + 3.4, z], 0.009)
    }
  }
  // The steep north pitches are transparent glazing in trades.ts.
  // Line only the shallower solid slopes, including over Taliaferro.
  const plaster = material(0xcac4bc),
    framing = material(0xece6da),
    iron = material(0x36373a, '', 0.62, 0.27)
  const east = -879.34
  for (let i = 0; i < 8; i++) {
    const a = -638.68 - i * 6.15,
      b = a - 4.72
    const g = new T.PlaneGeometry(1, 1)
    for (let k = 0; k < 4; k++) {
      const z = k < 2 ? a : b
      g.attributes.position.setXYZ(k, k % 2 ? east : millWest(z) - 0.37, k < 2 ? 17.45 : 19.04, z)
    }
    g.computeVertexNormals()
    add(g, plaster)
    const pitch = Math.atan2(1.59, 4.72)
    for (let x = -879.76; x > millWest(a) - 0.26; x -= 0.78) {
      add(new T.BoxGeometry(0.083, 0.225, 4.98).rotateX(pitch), framing, [x, 18.139, (a + b) / 2])
      add(new T.BoxGeometry(0.113, 0.027, 4.98).rotateX(pitch), framing, [x, 18.031, (a + b) / 2])
    }
    for (let j = 1; j < 15; j++) {
      const z = a - (4.72 * j) / 15,
        west = millWest(z) - 0.32
      box(plaster, (east + west) / 2, 17.438 + (1.59 * j) / 15, z, east - west, 0.022, 0.021, 0, 0.71)
    }
    const west = millWest(b),
      span = east - west
    // Flanged purlin and triangular steel braces below the glazed ridge.
    box(iron, (east + west) / 2, 18.87, b, span, 0.24, 0.053)
    for (const h of [18.75, 18.99]) box(iron, (east + west) / 2, h, b, span, 0.032, 0.18)
    for (let x = -879.12; x > west + 1.4; x -= 2.98)
      rail(iron, [x, 18.76, b], [x, 17.43, a - 6.15], 0.048, 0.048, 4)
    if (i < 2) continue
    const z = a - 0.24,
      left = millWest(z),
      mid = (east + left) / 2
    box(iron, mid, y + 3.37, z, east - left, 0.305, 0.065)
    for (const h of [3.21, 3.53]) box(iron, mid, y + h, z, east - left, 0.036, 0.207)
    for (const x of [-899.8, -892.55, -885.3]) {
      for (const dx of [-0.32, 0.32])
        rail(iron, [x + dx, y + 3.45, z], [x + dx, y + 3.81, z], 0.035, 0.035, 4)
      if (z < -678) continue
      box(light, x, y + 3.05, z, 0.062, 0.038, 2.78)
      for (const dz of [-1.19, 1.19]) rail(iron, [x, y + 3.05, z + dz], [x, y + 4.26, z + dz], 0.009)
    }
  }
  for (const x of [-900.7, -891.3]) {
    rail(framing, [x, y + 3.62, -681.37], [x, y + 3.62, -652.6], 0.143, 0.143, 24)
    for (let j = 0; j < 20; j++) {
      const z = -653 - j * 1.44
      rail(aluminium, [x, y + 3.62, z], [x, y + 3.62, z + 0.028], 0.149, 0.149, 24)
      if (j % 3 === 0) {
        box(aluminium, x, y + 3.48, z - 0.47, 0.149, 0.035, 0.61)
        for (let k = 0; k < 11; k++) box(iron, x, y + 3.459, z - 0.72 + k * 0.05, 0.132, 0.009, 0.024)
      }
    }
    rail(ink, [x + 1, y + 3, -678.46], [x + 1, y + 3, -652.6], 0.008)
    for (let j = 0; j < 26; j++) add(new T.SphereGeometry(0.035, 8, 6), light, [x + 1, y + 2.97, -653 - j])
  }
  for (let i = 0; i < 11; i++) {
    const z = -654.7 - i * 3
    for (const s of [-1, 1]) {
      if ((s < 0 && Math.abs(z - westDoor) < 2.45) || (s > 0 && z < -657)) continue
      const x = s > 0 ? -879.59 : millWest(z) + 0.12,
        angle = s > 0 ? 0 : z > -670 ? Math.atan(0.405) : 0
      const pane = (mat: Mat, u: number, h: number, w: number, d: number) =>
        box(
          mat,
          x + Math.sin(angle) * u - s * 0.18,
          y + h,
          z + Math.cos(angle) * u,
          d,
          w,
          0.055,
          0,
          1,
          angle + pi / 2,
        )
      box(ink, x, y + 1.94, z, 0.13, 2.44, 1.74, 0, 1, angle)
      box(light, x - s * 0.09, y + 1.94, z, 0.04, 2.29, 1.59, 0, 0.69, angle)
      for (const u of [-0.27, 0.27]) pane(ink, u, 1.94, 2.34, 0.038)
      for (const h of [1.38, 1.94, 2.5]) pane(ink, 0, h, 0.04, 1.63)
    }
  }
  const table = (x: number, z: number, w: number, d: number) => {
    box(oak, x, y + 0.727, z, w, 0.062, d, 0.014)
    for (const side of [-1, 1])
      for (const k of [-1, 1])
        box(ink, x + (w / 2 - 0.12) * side, y + 0.35, z + k * (d / 2 - 0.104), 0.062, 0.7, 0.062)
  }
  function chair(x: number, z: number, s: number, mat: Mat = cloth) {
    box(mat, x, y + 0.456, z, 0.485, 0.084, 0.457, 0.032)
    box(mat, x, y + 0.716, z + s * 0.213, 0.474, 0.47, 0.078, 0.032)
    rail(ink, [x, y + 0.055, z], [x, y + 0.42, z], 0.038)
    for (const k of [-1, 1])
      rail(ink, [x - 0.214, y + 0.036, z + k * 0.19], [x + 0.214, y + 0.036, z - k * 0.19], 0.019)
  }
  const graphite = material(0x46484c),
    pewter = material(0x747876)
  function taskChair(x: number, z: number, s: number, fabric: Mat) {
    box(fabric, x, y + 0.45, z, 0.483, 0.093, 0.451, 0.04)
    box(ink, x, y + 0.392, z, 0.384, 0.036, 0.34)
    rail(aluminium, [x, y + 0.12, z], [x, y + 0.39, z], 0.03)
    rail(ink, [x, y + 0.09, z], [x, y + 0.24, z], 0.043)
    for (let i = 0; i < 5; i++) {
      const a = (i * 2 * pi) / 5,
        u = x + 0.277 * Math.cos(a),
        v = z + 0.277 * Math.sin(a)
      rail(ink, [x, y + 0.134, z], [u, y + 0.071, v], 0.024, 0.016, 5)
      rail(ink, [u - 0.023, y + 0.038, v], [u + 0.023, y + 0.038, v], 0.039, 0.039, 8)
    }
    for (const side of [-1, 1]) {
      const u = x + side * 0.252
      rail(ink, [x + side * 0.16, y + 0.386, z], [u, y + 0.432, z], 0.018)
      rail(ink, [u, y + 0.432, z], [u, y + 0.654, z], 0.016)
      box(ink, u, y + 0.659, z, 0.055, 0.032, 0.23, 0.01)
      rail(
        ink,
        [x + side * 0.139, y + 0.396, z + s * 0.105],
        [x + side * 0.174, y + 0.684, z + s * 0.273],
        0.017,
      )
    }
    box(fabric, x, y + 0.801, z + s * 0.239, 0.465, 0.433, 0.062, 0.028)
    box(ink, x, y + 0.687, z + s * 0.277, 0.394, 0.039, 0.019)
  }
  for (const [j, [x, z]] of [...workTables, ...southTables].entries()) {
    table(x, z, 4.29, 1.39)
    for (const s of [-1, 1])
      for (const k of [-1, 0, 1]) {
        const u = x + k * 1.343
        taskChair(u, z + s * 1.08, s, [graphite, pewter, cloth, graphite][(j + k + 2) % 4])
        box(aluminium, u, y + 0.771, z + s * 0.394, 0.444, 0.021, 0.294)
        box(ink, u, y + 0.95, z + s * 0.24, 0.462, 0.325, 0.024)
        add(
          new T.PlaneGeometry(0.433, 0.294).rotateY(s > 0 ? 0 : pi),
          screens[(j * 3 + k + s + 4) % 4],
          [u, y + 0.95, z + s * 0.256],
          1,
          1,
          false,
        )
        box(ink, u, y + 0.784, z + s * 0.355, 0.391, 0.004, 0.159)
        if ((j + k + s) % 3 === 0) plant(u + 0.45, y + 0.759, z + s * 0.35, 0.34)
        else {
          rail(
            j % 2 ? paper : red,
            [u - 0.33, y + 0.759, z + s * 0.36],
            [u - 0.33, y + 0.884, z + s * 0.36],
            0.042,
            0.047,
            10,
          )
          rail(ink, [u - 0.33, y + 0.884, z + s * 0.36], [u - 0.33, y + 0.886, z + s * 0.36], 0.038)
        }
        // Rotate vacancies independently on the two sides so no desk bank
        // is deserted, even at lower mobile densities.
        const vacancy = (j * (s > 0 ? 2 : 1) + (s > 0 ? 1 : 0)) % 3
        if (k + 1 !== vacancy && (!phone || s > 0 || k + 1 === (vacancy + 1) % 3))
          guests.push([u, y, z + s * 1.025, s === 1 ? pi : 0, 'keyboard'])
      }
    // A low screen keeps the laptop wires out of view without hiding
    // the workers behind it. The timber end panels stay full height.
    box(paper, x, y + 0.98, z, 4.21, 0.44, 0.06)
    box(oak, x, y + 1.23, z, 4.28, 0.06, 0.17)
    for (const s of [-1, 1]) {
      for (let n = 0; n < 7; n++)
        box(
          oak,
          x + s * 2.17,
          y + 0.099 + n * 0.2,
          z,
          0.05,
          0.198,
          1.46,
          0.004,
          0.49 + ((j + n * 3) % 7) * 0.09,
        )
      const u = x + s * 1.04
      rail(brass, [u, y + 1.26, z], [u, y + 1.29, z], 0.074)
      rail(brass, [u, y + 1.29, z], [u, y + 1.58, z], 0.014)
      add(new T.SphereGeometry(0.154, 16, 8, 0, 2 * pi, 0, pi / 2), brass, [u, y + 1.58, z])
      rail(light, [u, y + 1.57, z], [u, y + 1.58, z], 0.144, 0.144, 16)
    }
  }
  const pane = officeGlazing()
  // The fronts follow the stepped plan. Use the same local axes for the
  // glazing, furniture and clearances in loftAccess.
  for (const [index, { label, nx, nz, width: w, depth: d, point, kind }] of [
    ...millRooms,
    ...wingRooms,
  ].entries()) {
    const theta = Math.atan2(nx, nz)
    function panel(
      mat: Mat,
      u: number,
      v: number,
      h: number,
      width: number,
      height: number,
      depth: number,
      tint = 1,
    ) {
      const [x, z] = point(u, v)
      box(mat, x, y + h, z, width, height, depth, 0, tint, theta)
    }
    // Dark anodized framing, timber jambs and the sliding door parked clear
    // of the 1.4 m opening. The two faces of each pane share a thin reveal.
    for (const s of [-1, 1]) {
      panel(paper, s * (w / 2 - 0.056), d / 2, 1.51, 0.1, 3.02, d)
      panel(ink, s * (w / 2 - 0.115), d / 2, 0.065, 0.026, 0.13, d)
      const span = w / 2 - 0.893,
        mid = s * (0.788 + span / 2)
      const sections = Math.ceil(span / 1.29)
      for (let i = 0; i < sections; i++) {
        const bay = span / sections
        panel(pane, s * (0.788 + (i + 0.5) * bay), 0, 1.25, bay - 0.025, 2.34, 0.013)
        panel(ink, s * (0.788 + (i + 1) * bay), 0, 1.23, 0.039, 2.46, 0.094)
      }
      panel(ink, mid, 0, 0.047, span, 0.094, 0.11)
      panel(ink, mid, 0, 2.416, span, 0.085, 0.11)
      panel(oak, s * 0.747, 0, 1.23, 0.094, 2.46, 0.164)
      panel(ink, s * 0.792, 0, 1.23, 0.029, 2.46, 0.095)
      // Two thin safety stripes over a translucent band.
      panel(glass, mid, -0.013, 1.15, span, 0.18, 0.003)
      for (const h of [1.045, 1.254]) panel(aluminium, mid, -0.015, h, span, 0.009, 0.004)
    }
    panel(ink, 0, -0.063, 2.42, Math.min(w, 4.25), 0.106, 0.174)
    if (w > 3.97) {
      panel(pane, -1.384, -0.105, 1.2, 1.34, 2.333, 0.015)
      for (const u of [-2.07, -0.705]) panel(ink, u, -0.105, 1.2, 0.036, 2.356, 0.042)
      for (const h of [0.048, 2.339]) panel(ink, -1.384, -0.105, h, 1.38, 0.061, 0.045)
      for (const h of [0.824, 1.328]) panel(aluminium, -0.82, -0.123, h, 0.038, 0.033, 0.205)
      panel(aluminium, -0.82, -0.22, 1.075, 0.032, 0.55, 0.034)
      panel(aluminium, -0.82, -0.025, 1.075, 0.032, 0.55, 0.034)
    }
    panel(paper, 0, d - 0.05, 1.51, w - 0.22, 3.02, 0.08)
    panel(ink, 0, d - 0.11, 0.067, w - 0.22, 0.134, 0.033)
    panel(paper, 0, d / 2, 3.04, w, 0.08, d)
    // Linear pendants with wire hangers, repeated in deep studios.
    const rows = Math.ceil(d / 4.95)
    for (let j = 0; j < rows; j++) {
      const v = ((j + 0.5) * d) / rows
      for (const side of [-1, 1]) panel(ink, side * w * 0.232, v, 2.817, 0.009, 0.36, 0.009)
      panel(ink, 0, v, 2.65, w * 0.57, 0.075, 0.138)
      panel(light, 0, v, 2.61, w * 0.56, 0.015, 0.12)
    }
    for (let k = 0; k < 4; k++)
      panel(oak, 0, 0, 2.535 + 0.15 * k, w, 0.147, 0.14, 0.61 + ((k + index) % 4) * 0.1)
    const plaque = label.length > 8 ? 1.85 : label.length > 3 ? 1.31 : 0.65
    panel(ink, 0, -0.09, 2.72, plaque, 0.36, 0.05)
    const [sx, sz] = point(0, -0.122)
    print(label, sx, y + 2.72, sz, plaque - 0.08, 0.293, theta, '#242326')
    if (kind === 'bike') {
      for (let i = 0; i < 5; i++) {
        const [x, z] = point(0.37, 1.97 + i * 0.81)
        const cycle = bike(i)
        cycle.rotation.y = pi / 2
        cycle.position.set(x, y, z)
        office.add(cycle)
        rail(aluminium, [x + 0.56, y, z - 0.16], [x + 0.56, y + 0.74, z - 0.16], 0.03)
      }
      continue
    }
    function display(u: number, v: number, h: number, width: number, height: number, side = 1) {
      const [x, z] = point(u, v)
      add(
        new T.PlaneGeometry(width, height).rotateY(theta + (side < 0 ? pi : 0)),
        screens[(index + (side > 0 ? 0 : 1)) % 4],
        [x, y + h, z],
        1,
        1,
        false,
      )
    }
    if (kind === 'class') {
      for (let row = 0; row < 5; row++)
        for (const s of [-1, 1]) {
          const [x, z] = point(s * 1.55, 2 + row * 1.8)
          table(x, z, 1.87, 0.63)
          for (let k = -1; k <= 1; k++) chair(x + k * 0.62, z + 0.56, 1)
          if (row % 2 === 0 && s === (row === 2 ? -1 : 1)) guests.push([x, y, z + 0.56, pi, 'talk'])
        }
      panel(ink, 0, d - 0.14, 1.68, 3.43, 1.87, 0.08)
      display(0, d - 0.185, 1.68, 3.33, 1.78)
      continue
    }

    const meeting = kind === 'meeting',
      podcast = label === 'PODCAST'
    const count = meeting ? (label === '108' ? 5 : 3) : 2
    const length = meeting ? count * 0.75 : Math.min(2.96, w * 0.55)
    const desk = d * 0.57
    panel(oak, 0, desk, 0.74, length, 0.068, 0.86)
    panel(ink, 0, desk, 0.693, length - 0.05, 0.04, 0.8)
    for (const s of [-1, 1]) {
      panel(ink, s * (length / 2 - 0.14), desk, 0.35, 0.081, 0.7, 0.67)
      for (let k = 0; k < count; k++) {
        const u = ((k - (count - 1) / 2) * length) / count,
          v = desk + s * 0.78
        const [x, z] = point(u, v),
          angle = theta + (s < 0 ? pi : 0)
        const seat = index % 4 === 1 ? ink : cloth
        box(seat, x, y + 0.46, z, 0.464, 0.088, 0.445, 0.034, 1, angle)
        panel(seat, u, v + s * 0.21, 0.73, 0.444, 0.483, 0.05)
        panel(ink, u, v + s * 0.238, 0.624, 0.075, 0.4, 0.035)
        panel(ink, u, v, 0.24, 0.064, 0.426, 0.064)
        for (const sign of [-1, 1]) {
          panel(ink, u + sign * 0.23, v, 0.645, 0.036, 0.033, 0.324)
          panel(ink, u + sign * 0.23, v, 0.546, 0.033, 0.195, 0.041)
          panel(ink, u + sign * 0.171, v, 0.061, 0.038, 0.052, 0.381)
        }
        panel(ink, u, v, 0.068, 0.36, 0.055, 0.053)
        const occupied =
          (s === 1 && k === index % count) ||
          (s === -1 && k === (index + 1) % count && (meeting || podcast || index % 3 === 0))
        if (occupied) guests.push([x, y, z, angle, meeting || podcast ? 'talk' : 'keyboard'])
        if (podcast) {
          if (occupied) {
            panel(ink, u, desk + s * 0.24, 0.99, 0.032, 0.424, 0.032)
            panel(ink, u, desk + s * 0.24, 1.19, 0.076, 0.08, 0.18)
          }
        } else if (!meeting && (occupied || s === 1)) {
          const base = desk + s * 0.088
          panel(aluminium, u, base, 0.858, 0.065, 0.157, 0.044)
          panel(ink, u, base, 1.069, 0.514, 0.303, 0.035)
          display(u, base + s * 0.019, 1.069, 0.48, 0.27, -s)
          panel(aluminium, u, desk + s * 0.32, 0.787, 0.348, 0.018, 0.134)
          panel(ink, u, desk + s * 0.32, 0.798, 0.328, 0.008, 0.114)
        } else if ((k + index) % 2 === 0) {
          panel(index % 2 ? red : cloth, u, desk + s * 0.274, 0.788, 0.205, 0.028, 0.25)
          panel(paper, u, desk + s * 0.274, 0.805, 0.193, 0.008, 0.23)
          panel(ink, u + 0.124, desk + s * 0.274, 0.786, 0.01, 0.011, 0.159)
        }
        if ((k + index + s * 2) % 3 === 0) {
          const [cx, cz] = point(u - 0.248, desk + s * 0.256)
          rail(paper, [cx, y + 0.774, cz], [cx, y + 0.893, cz], 0.04, 0.046, 12)
          rail(ink, [cx, y + 0.893, cz], [cx, y + 0.894, cz], 0.036, 0.036, 12)
        }
      }
    }

    if (meeting) {
      panel(ink, 0, d - 0.132, 1.6, 1.86, 1.08, 0.07)
      display(0, d - 0.172, 1.6, 1.76, 0.98)
      for (const s of [-1, 1]) {
        panel(aluminium, s * (w / 2 - 0.138), d * 0.5, 1.58, 0.048, 1.27, 2.3)
        panel(paper, s * (w / 2 - 0.165), d * 0.5, 1.58, 0.015, 1.19, 2.21)
        panel(aluminium, s * (w / 2 - 0.19), d * 0.5, 0.952, 0.086, 0.024, 2.28)
        for (let j = 0; j < 9; j++) {
          panel(
            [red, cloth, oak][(j + index) % 3],
            s * (w / 2 - 0.176),
            d * 0.5 - 0.77 + (j % 4) * 0.236,
            1.93 - Math.floor(j / 4) * 0.21,
            0.005,
            0.138,
            0.154,
          )
        }
      }
    } else {
      const accent = [cloth, red, lcd, oak][index % 4]
      const slots = Math.floor((w - 0.25) / 0.36)
      if (podcast || kind === 'private') {
        for (let i = 0; i < slots; i++)
          panel(
            accent,
            (i - (slots - 1) / 2) * 0.36,
            d - 0.14,
            1.665,
            0.328,
            2.23,
            0.07,
            0.74 + (i % 3) * 0.108,
          )
      }
      // Framed prints above shallow storage, kept inside the back wall clearance.
      panel(oak, 0, d - 0.203, 0.441, w - 0.37, 0.846, 0.204)
      for (let j = 0; j < slots; j++) {
        const u = (j - (slots - 1) / 2) * 0.36
        panel(index % 2 ? ink : paper, u, d - 0.318, 0.453, 0.349, 0.744, 0.026)
        panel(brass, u, d - 0.339, 0.72, 0.117, 0.014, 0.02)
      }
      for (let j = -1; j <= 1; j++) {
        const u = j * 0.585
        panel(ink, u, d - 0.201, 1.761, 0.544, 0.77, 0.044)
        panel(paper, u, d - 0.226, 1.761, 0.49, 0.715, 0.011)
        panel([accent, cloth, oak][j + 1], u, d - 0.235, 1.761, 0.404, 0.602, 0.008)
        for (let i = 0; i < 4; i++)
          panel(
            paper,
            u - 0.145 + 0.096 * i,
            d - 0.241,
            1.744,
            0.042,
            0.088 + ((index + i + j) % 4) * 0.079,
            0.006,
          )
      }
      const [px, pz] = point(-w * 0.5 + 0.39, d - 0.218)
      plant(px, y + 0.864, pz, 0.71)
      for (let j = 0; j < 6; j++) {
        const h = 0.19 + (j % 3) * 0.053
        panel(
          [ink, red, cloth, paper][j % 4],
          w / 2 - 0.31 - j * 0.042,
          d - 0.211,
          0.865 + h / 2,
          0.041,
          h,
          0.164,
        )
      }
    }
  }
  // Kitchen with a back counter and a separate island, looking north.
  // Keep the cabinet face fixed and return the backing into the brick.
  const cabinetBack = -653.24
  const masonry = hallStair.end + 0.02
  box(ink, -895.7, y + 1.38, (cabinetBack + masonry) / 2, 8.59, 2.76, masonry - cabinetBack)
  for (const x of [-899.905, -891.49]) box(oak, x, y + 1.369, -653.515, 0.138, 2.738, 1.19)
  box(oak, -895.7, y + 2.95, -654.915, 8.63, 0.43, 3.99)
  box(paper, -895.7, y + 0.46, -656.54, 8.56, 0.92, 0.82)
  box(oak, -895.7, y + 0.953, -656.54, 8.68, 0.072, 0.92)
  for (let j = 0; j < 11; j++) {
    const x = -899.48 + j * 0.67
    box(oak, x, y + 0.47, -653.58, 0.66, 0.91, 0.69, 0, 0.59 + (j % 3) * 0.12)
    box(aluminium, x, y + 0.79, -653.936, 0.24, 0.023, 0.034)
    box(paper, x, y + 2.215, -653.44, 0.66, 0.79, 0.46)
  }
  box(paper, -896.12, y + 0.96, -653.61, 7.42, 0.078, 0.81)
  for (const s of [-1, 1]) {
    box(aluminium, -892.02 + s * 0.286, y + 1.087, -653.63, 0.562, 2.17, 0.855, 0.023)
    box(ink, -892.02 + s * 0.07, y + 1.28, -654.084, 0.025, 0.67, 0.033)
  }
  box(aluminium, -897, y + 0.997, -653.64, 1.05, 0.024, 0.52)
  box(ink, -897, y + 1.012, -653.64, 0.96, 0.012, 0.44)
  rail(aluminium, [-897, y + 1, -653.4], [-897, y + 1.4, -653.4], 0.022)
  rail(aluminium, [-897, y + 1.4, -653.4], [-897, y + 1.4, -653.69], 0.022)
  for (const x of [-899.29, -898.55]) {
    box(aluminium, x, y + 1.29, -653.72, 0.61, 0.58, 0.51, 0.04)
    box(ink, x, y + 1.24, -653.97, 0.53, 0.375, 0.09)
    rail(paper, [x, y + 1.06, -654.04], [x, y + 1.18, -654.04], 0.059)
  }
  for (let j = 0; j < 7; j++) {
    const x = -899.12 + j * 1.1
    rail(ink, [x, y + 2.27, -656.5], [x, y + 2.82, -656.5], 0.014)
    rail(ink, [x, y + 2.08, -656.5], [x, y + 2.32, -656.5], 0.18, 0.084, 16)
    rail(light, [x, y + 2.066, -656.5], [x, y + 2.078, -656.5], 0.149, 0.149, 16)
    rail(oak, [x, y + 0.66, -657.23], [x, y + 0.721, -657.23], 0.2, 0.2, 16)
    for (const s of [-1, 1]) rail(ink, [x + s * 0.19, y, -657.23], [x + s * 0.11, y + 0.66, -657.23], 0.025)
  }
  for (const [x, z] of cafeSeats) {
    for (const s of [-1, 1]) guests.push([x, y, z + s * 0.73, s === 1 ? pi : 0, 'talk'])
    rail(oak, [x, y + 0.72, z], [x, y + 0.78, z], 0.49, 0.49, 24)
    rail(ink, [x, y, z], [x, y + 0.72, z], 0.074)
    for (const s of [-1, 1]) chair(x, z + s * 0.73, s, red)
    add(new T.TorusGeometry(0.58, 0.082, 10, 36).rotateX(pi / 2), light, [x, y + 2.88, z])
  }
  coffeeDetails(oak, light)
  commons(print, oak, light, brass)
  plant(-915.12, y, -669.34, 1.36)
  plant(-909.86, y, -669.48, 1.49)
  plant(-894.61, y + 0.999, -653.68, 0.53)
  guests.push([-906.53, y, -668.46, 0, 'talk'], [-906.53, y, -666.38, pi, 'talk'])
  // Wayfinding on both approaches to the split landing.
  box(ink, -901.26, y + 2.56, -652.98, 2.62, 0.39, 0.14)
  print('↓  EVENT HALL   /   TALIAFERRO  ←', -901.26, y + 2.56, -653.06, 2.51, 0.26, pi, '#242326')
  box(ink, -899.93, y + 2.66, -651.1, 0.13, 0.41, 2.68)
  print('TALIAFERRO', -900.01, y + 2.66, -651.1, 2.53, 0.29, -pi / 2, '#242326')
  for (const z of [-652.5, -649.76]) box(ink, -899.93, y + 1.69, z, 0.13, 3.38, 0.11)
  box(oak, -893.85, y + 1.52, -652.46, 6.69, 3.04, 0.11)
  print('T A L I A F E R R O', -893.85, y + 1.74, -652.39, 4.35, 0.5, 0, '#242326')
  for (const x of [-897.62, -890.07]) plant(x, y, -652.04, 1.31)
  box(ink, -901.26, y + 2.56, -652.74, 2.62, 0.39, 0.14)
  print('COWORKING     /     MEETING ROOMS', -901.26, y + 2.47, -652.509, 2.59, 0.26, 0, '#242326')
}

// Reuse a reduced index across outfit variants. Keep the original attributes,
// including UVs and joint weights, and restore full geometry beside the viewer.
const simplified = new WeakMap<T.BufferGeometry, T.BufferGeometry>()
const indices = new WeakMap<T.BufferAttribute, T.BufferAttribute>()
function audienceDetail(model: T.Object3D) {
  const mesh = model.getObjectByProperty('isSkinnedMesh', true) as T.SkinnedMesh
  if (!mesh || !MeshoptSimplifier.supported || Array.isArray(mesh.material)) return
  const full = mesh.geometry,
    original = full.index
  if (!original || original.count <= 18000 || full.groups.length) return
  let reduced = simplified.get(full)
  if (!reduced) {
    let index = indices.get(original)
    if (!index) {
      const { position } = full.attributes
      const xyz = new Float32Array(position.count * 3),
        v = new T.Vector3()
      for (let i = 0; i < position.count; i++) v.fromBufferAttribute(position, i).toArray(xyz, 3 * i)
      const [result] = MeshoptSimplifier.simplify(new Uint32Array(original.array), xyz, 3, 15000, 0.014, [
        'Permissive',
      ])
      index = new T.BufferAttribute(position.count < 65536 ? new Uint16Array(result) : result, 1)
      indices.set(original, index)
    }
    reduced = new T.BufferGeometry()
    reduced.attributes = { ...full.attributes }
    reduced.morphAttributes = full.morphAttributes
    reduced.morphTargetsRelative = full.morphTargetsRelative
    reduced.setIndex(index)
    simplified.set(full, reduced)
  }
  const far = reduced
  return (distance: number) => {
    mesh.geometry = distance > 3.4 ? far : full
  }
}

// The district is visible from several blocks away. Keep interior batches and
// skinned models local to a visit, without changing the outdoor light rig.
export function millInterior(root: T.Group) {
  let visit: ReturnType<typeof build> | undefined
  return (dt: number, camera?: T.PerspectiveCamera) => {
    if (!camera) return
    const { x, z } = camera.position
    const near = x > -955 && x < -861 && z > -707 && z < -602
    if (!near && !visit) return
    visit ??= build(root)
    visit(dt, camera, near)
  }
}
function build(root: T.Group) {
  // Keep chair shadows off the occupied floor directly above Demo Day.
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 1280
  const c = canvas.getContext('2d')!
  c.fillStyle = '#fff'
  c.fillRect(0, 0, 1024, 1280)
  c.scale(25.6, 25.6)
  c.translate(918, 688)
  function occlude(x: number, z: number, w: number, d: number) {
    c.save()
    c.translate(x, z)
    c.scale(w, d)
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
    g.addColorStop(0, 'rgba(0,0,0,.47)')
    g.addColorStop(0.63, 'rgba(0,0,0,.19)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    c.fillStyle = g
    c.fillRect(-1, -1, 2, 2)
    c.restore()
  }
  for (const [x, z] of [...workTables, ...southTables]) {
    occlude(x, z, 3.21, 1.57)
    for (const s of [-1, 1]) for (const k of [-1, 0, 1]) occlude(x + k * 1.343, z + s * 1.08, 0.53, 0.51)
  }
  for (const room of [...millRooms, ...wingRooms]) occlude(...room.point(0, room.depth * 0.57), 1.8, 1.23)
  for (const [x, z] of cafeSeats) occlude(x, z, 1, 1.29)
  occlude(-895.7, -656.54, 6, 1.38)
  for (let j = 0; j < 7; j++) occlude(-899.12 + j * 1.1, -657.23, 0.42, 0.42)
  function floorShadow() {
    const copy = canvas.cloneNode() as HTMLCanvasElement
    copy.getContext('2d')!.drawImage(canvas, 0, 0)
    const ao = new T.CanvasTexture(copy)
    ao.flipY = false
    ao.anisotropy = 4
    return texture(ao, positionWorld.xz.add(vec2(918, 688)).div(vec2(40, 50))).r
  }
  const upperShade = floorShadow()
  const grain = timber()
  oak.map = grain
  const cafe = positionWorld.z
    .greaterThan(-658.2)
    .and(positionWorld.z.lessThan(-652.9))
    .and(positionWorld.x.lessThan(-890.9))
  const pile = cafe
    .select(
      texture(grain, positionWorld.xz.div(vec2(3, 2))).rgb.mul(vec3(0.75, 0.51, 0.33)),
      texture(carpetTiles(), positionWorld.xz.div(vec2(4, 4))).rgb,
    )
    .mul(upperShade)
  carpet.colorNode = pile.mul(0.69)
  carpet.emissiveNode = pile.mul(0.26)
  c.fillStyle = '#fff'
  c.fillRect(-918, -688, 40, 50)
  for (const { x, z } of judgeSeats) occlude(x, z, 0.51, 0.55)
  for (const z of seatRows) for (const x of seatXs) occlude(x, z, 0.51, 0.55)
  for (const z of [-649.27, -651.35]) for (const sign of [-1, 1]) occlude(stageX + sign * 3, z, 3.4, 0.98)
  const shade = floorShadow()
  cement.aoNode = shade
  cement.colorNode = mix(vec3(0.262, 0.249, 0.228), materialColor.rgb, 0.25).mul(shade)
  cement.emissiveNode = vec3(0.092, 0.085, 0.076).mul(shade)
  const guests: Guest[] = []
  function room(name: string) {
    const group = new T.Group()
    group.name = name
    root.add(group)
    return group
  }
  function bake(group: T.Group) {
    const batch = new T.Group()
    group.add(batch)
    finish(batch)
    for (const mesh of batch.children) {
      if (!(mesh instanceof T.Mesh)) continue
      focusGroup(mesh, group)
      mesh.castShadow = false
      if (mesh.material === cement) mesh.receiveShadow = false
      const { normal, indirect, position } = mesh.geometry.attributes
      for (let i = 0; i < normal.count; i++) {
        // Softer indirect light in the roof bays, cool sky bounce on
        // the rafters near the high side. Direct light uses the sun shadow map.
        const aboveHall = position.getY(i) > loft
        const phase = (-638.68 - position.getZ(i)) / 6.15
        const sky = aboveHall ? Math.max(0, 1 - Math.abs(phase - Math.floor(phase) - 0.835) * 2.5) : 0
        const v = (aboveHall ? 0.27 : 0.42) + 0.1 * normal.getY(i) + 0.16 * sky
        indirect.setXYZ(i, v, v * (0.94 + 0.05 * sky), v * (0.84 + 0.21 * sky))
      }
    }
  }
  const hall = room('The Mill · Demo Day'),
    office = room('The Mill · Workspaces')
  const slides = event(hall, guests)
  bake(hall)
  workspace(guests, office)
  bake(office)
  const sphere = new T.Sphere(new T.Vector3(), 1.11),
    frustum = new T.Frustum(),
    matrix = new T.Matrix4()
  const actors = guests.map(([x, y, z, yaw, role, judge], id) => {
    const parent = y >= loft ? office : hall
    const g = new T.Group()
    g.name = judge ? 'Mill · Judge · ' + judge.name : 'Mill · ' + role
    g.position.set(x, y, z)
    g.rotation.y = yaw
    if (role === 'listen') g.scale.set(1, 0.955 + (0.086 * ((id * 31) % 11)) / 10, 1)
    if (role === 'keyboard' || role === 'talk') {
      const width = 0.94 + ((id * 7) % 9) * 0.016
      g.scale.set(width, 0.98 + ((id * 3) % 7) * 0.009, width)
    }
    parent.add(g)
    let detail: ReturnType<typeof audienceDetail>
    let pose: ReturnType<typeof animateFounder> | undefined,
      loading = false
    return (t: number, eye: T.Vector3) => {
      if (!parent.visible) return
      // The new upper floor masks the audience except at the open stair.
      if (parent === hall && (eye.z < -655 || (eye.y > loft && eye.x > -899.5))) {
        g.visible = false
        return
      }
      sphere.center.set(x, y + 0.86, z)
      g.visible = frustum.intersectsSphere(sphere)
      const distance = sphere.center.distanceTo(eye)
      // Preload nearby coworkers before the camera turns toward them.
      if (!g.visible && (loading || parent === hall || distance > 8)) return
      if (!loading) {
        loading = true
        // studentRig alternates hiker (odd atlas IDs) and hoodie (even IDs).
        const rig = judge ? judge.campusId ^ 1 : (role === 'pitch' ? (id === 0 ? 4 : 9) : (id * 7 + Math.floor(id / 5)) % 12)
        studentRig(rig, judge)
          .then(({ model }) => {
            if (judge?.glasses) sunglasses(model, true)
            pose = animateFounder(model, role, id)
            pose(t)
            g.add(model)
            if (role !== 'pitch')
              void MeshoptSimplifier.ready.then(() => {
                detail = audienceDetail(model)
              })
          })
          .catch((e) => console.warn('Mill guest unavailable', e))
      }
      detail?.(distance)
      pose?.(t)
    }
  })
  let t = 0
  return (dt: number, camera: T.PerspectiveCamera, near: boolean) => {
    const { x, z } = camera.position
    // The event ceiling doubles as the floor of the wing visible through
    // the kitchen doorway. Keep its structure until the visitor exits.
    hall.visible = near && (z > -655 || (x > -916 && x < -879 && z >= -688))
    office.visible = near && z < -638 && (x < -899 || camera.position.y > millFloor + 2.1)
    if (!near) return
    t += dt
    slides(t)
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(
      matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
      camera.coordinateSystem,
    )
    if (z < -636 && z > -688 && x > millWest(z) - 7 && x < -879)
      for (const update of actors) update(t, camera.position)
    else
      for (const room of [hall, office])
        for (const child of room.children) if (child.name.startsWith('Mill · ')) child.visible = false
  }
}
