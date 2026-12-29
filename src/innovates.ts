import { founders } from './innovatesFounders'
import { makeTheresa } from './theresa'
import * as T from 'three/webgpu'
import { officeLight } from './innovatesLight'
import { add, box, finish, material, rail, type Mat, type Point } from './builder'
import { focusGroup } from './focus'
import { randomSource } from './site'
import { doorX, doorZ, threshold } from './vonlee'
import { innovatesTwo } from './innovatesTwo'
import { innovatesThree } from './innovatesThree'
import { paint, glass, black, oak, led, carpet, floorPatch, prepareSurfaces, type Block } from './innovatesKit'
import { phone, safeStart } from './resources'
import {
  mouth,
  top,
  halfway,
  turn,
  second,
  third,
  eastRun,
  westRun,
  frontWall,
  landingFront,
  type Rooms,
} from './innovatesWalk'
import { signatureBoards, vestibuleArt, spiritMural } from './innovatesArt'
import { lettering } from './lettering'

const red = material(0x991a30, '', 0.46, 0.12),
  iron = material(0xbdb8a9, '', 0.39, 0.34)
const tread = material(0xd0cdc5, '', 0.84)
const rubber = material(0x5f5a57)
const gold = material(0xe1b759, '', 0.31, 0.48)
const halfPi = Math.PI / 2
const rand = randomSource(707)
function entry() {
  const print = lettering(1)
  const slate = material(0x84817c, '', 0.82)
  const x = -0.6
  box(rubber, x, -0.083, -1.75, 3.7, 0.131, 3.5)
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 6; j++)
      box(slate, -2.145 + i * 0.617, -0.023, -0.3 - j * 0.59, 0.612, 0.046, 0.585, 0.003, 1.64 + rand() * 0.33)
  box(paint, -2.51, 1.57, -1.8, 0.1, 3.3, 3.6)
  box(paint, 1.3, 1.57, -1.8, 0.1, 3.3, 3.6)
  box(paint, -1.54, 1.55, -3.54, 1.9, 3.28, 0.14)
  box(paint, -1.47, 1.5, 0.05, 1.98, 3.26, 0.12)
  box(paint, 0.91, 1.5, 0.05, 0.71, 3.26, 0.12)
  for (const u of [-0.55, 0.55]) box(black, u, 1.615, 0, 0.078, 3.21, 0.105)
  for (const y of [0.068, 1.03, 2.22, 3.04]) box(black, 0, y, 0, 1.1, 0.091, 0.105)
  box(glass, 0, 1.54, 0, 1.1, 3.06, 0.018)
  box(iron, 0, 1.03, -0.091, 0.85, 0.082, 0.09, 0.009)
  print('EXIT', 0, 2.483, -0.07, 0.345, 0.167, Math.PI, '#fffbeb', '#d82526')
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 8; j++) {
      const light = i === 4 && [1, 2, 6, 7].includes(j)
      box(
        light ? led : paint,
        -2.146 + i * 0.617,
        3.043,
        -0.302 - j * 0.605,
        0.608,
        0.073,
        0.597,
        0,
        0.87 + rand() * 0.1,
      )
    }
  }
  box(rubber, x, 3.114, -2.422, 3.81, 0.04, 4.844)
  box(paint, x, 4.218, -4.85, 3.8, 2.22, 0.1)

  // Leaflet rack and the roll-up banner tucked just inside the entrance.
  for (const z of [-1.42, -2.58]) box(oak, 1.059, 0.49, z, 0.378, 0.948, 0.047, 0.014)
  for (let j = 0; j < 3; j++) {
    const h = 0.064 + j * 0.404
    box(oak, 1.064, h, -2, 0.354, 0.037, 1.181, 0.005)
    for (let i = 0; i < 4; i++) {
      const z = -2.466 + i * 0.286
      box(paint, 1.032, h + 0.065, z, 0.27, 0.084, 0.204)
      box([red, black, paint][(i + j) % 3], 1.032, h + 0.11, z, 0.27, 0.007, 0.204)
    }
  }
  box(black, -1.19, 0.043, -2.955, 0.74, 0.059, 0.136, 0.01, 1, 0.31)
  rail(iron, [-1.19, 0.034, -3.06], [-1.19, 1.875, -3.06], 0.014)
  box(red, 1.207, 1.356, -2.887, 0.064, 0.177, 0.122, 0.008)
  print('FIRE', 1.171, 1.37, -2.887, 0.088, 0.05, -halfPi)
  vestibuleArt()
}

function ramp(mat: Mat, x: number, y0: number, z0: number, y1: number, z1: number, w: number, h: number) {
  const angle = -Math.atan((y1 - y0) / (z1 - z0))
  add(new T.BoxGeometry(w, h, Math.hypot(y1 - y0, z1 - z0)).rotateX(angle), mat, [
    x,
    (y0 + y1) / 2,
    (z0 + z1) / 2,
  ])
}
function flight(x: number, start: number, z0: number, end: number, z1: number, n: number) {
  const lower = start === 0
  const dz = (z1 - z0) / n,
    dy = (end - start) / n
  ramp(red, x, start - 0.088, z0, end - 0.088, z1, 1.8, 0.142)
  for (let i = 0; i < n; i++) {
    const y = start + (i + 1) * dy,
      z = z0 + i * dz
    box(tread, x, y - dy * 0.5, z + dz / 2, 1.77, dy + 0.002, Math.abs(dz) + 0.002, 0, 0.88 + rand() * 0.12)
    box(rubber, x, y + 0.003, z + dz * 0.089, 1.76, 0.007, 0.031)
    box(iron, x, y - 0.008, z, 1.77, 0.019, 0.021, 0.003)
  }
  for (const side of [-1, 1]) {
    const a = x + 0.881 * side,
      b = x + side * (lower ? 0.765 : 0.808)
    ramp(red, a, start + 0.024, z0, end + 0.024, z1, 0.046, 0.251)
    rail(paint, [b, start + 0.965, z0], [b, end + 0.965, z1], 0.033, 0.033, 14)
    const count = lower ? 8 : 36
    for (let i = 0; i <= count; i++) {
      const z = z0 + (z1 - z0) * (i / count),
        y = start + ((end - start) * i) / count
      if (lower) rail(iron, [a, y + 0.871, z], [b, y + 0.955, z], 0.016)
      else rail(paint, [b, y + 0.128, z], [b, y + 0.952, z], i % 6 ? 0.014 : 0.032)
    }
    if (!lower) {
      rail(iron, [b, start + 0.605, z0], [b, end + 0.605, z1], 0.024)
      for (let j = 0; j < 79; j++) {
        const t = j / 78,
          y = start + 0.936 + t * (end - start),
          z = z0 + t * (z1 - z0)
        const yaw = j * 1.62
        const point: Point = [b + Math.cos(yaw) * 0.038, y + Math.sin(yaw) * 0.038, z]
        add(new T.OctahedronGeometry(0.015 + rand() * 0.013).scale(0.74, 1.1, 1.92), j % 9 ? gold : led, point)
      }
    }
  }
}
function stairwell() {
  entry()
  // Signed whiteboards sit between the handrails and the landing guard.
  for (const side of [-1, 1]) {
    const x = eastRun + side * 0.956
    box(paint, x, 2.68, -8.05, 0.1, 5.39, 9.09)
    ramp(paint, x, 1.38, mouth, 6.78, top, 0.106, 2.79)
  }
  box(paint, eastRun, 2.615, top - 0.07, 1.9, 5.397, 0.124)
  signatureBoards()
  flight(eastRun, 0, mouth, second, top, 32)
  flight(westRun, second, top, turn, halfway, 14)
  flight(eastRun, turn, halfway, third, top, 14)
  const middle = (halfway + landingFront) / 2,
    depth = landingFront - halfway
  const edge = landingFront - 0.15
  box(red, -0.605, turn - 0.16, middle, 3.71, 0.24, depth)
  box(tread, -0.605, turn - 0.025, middle, 3.71, 0.052, depth)
  for (const x of [westRun - 0.808, eastRun + 0.808]) {
    rail(paint, [x, turn + 0.965, halfway], [x, turn + 0.965, edge], 0.036)
    for (let i = 1; i < 10; i++) {
      const z = halfway + (i * (edge - halfway)) / 10
      rail(paint, [x, turn, z], [x, turn + 0.961, z], 0.019)
    }
  }
  rail(paint, [westRun - 0.808, turn + 0.965, edge], [eastRun + 0.808, turn + 0.965, edge], 0.038)
  for (let i = 0; i <= 22; i++) {
    const x = westRun - 0.808 + ((eastRun - westRun + 1.616) * i) / 22
    rail(paint, [x, turn, edge], [x, turn + 0.965, edge], 0.017)
  }
  // Enclose the stair at the back of the passage and return to the lounge
  // parapet. The stairs from Kirkwood continue below this floor.
  box(paint, -0.605, second + 0.85, landingFront - 0.075, 3.71, 1.76, 0.15)
  box(paint, 1.246, second + 0.85, middle, 0.122, 1.76, depth)
  box(paint, 1.246, second + 0.535, (top + halfway) / 2, 0.122, 1.07, halfway - top)
  box(paint, 1.246, second + 1.08, (top + halfway) / 2, 0.158, 0.042, halfway - top)
  box(paint, -0.605, 9.225, frontWall - 0.09, 3.71, 0.36, 0.18)
  box(paint, -2.445, 10.39, -8.744, 0.147, 4.426, 7.74)
  box(paint, 1.247, 10.64, -8.744, 0.12, 3.94, 7.74)
  box(paint, -1.533, 9.92, top - 0.041, 1.85, 1.04, 0.136)
  box(iron, -1.533, 10.48, top - 0.041, 1.86, 0.083, 0.176, 0.012)
  box(red, -0.648, 10.82, top - 0.12, 0.134, 0.166, 0.111, 0.011)
  spiritMural()
  // Low shelf facing the walk up from the street.
  box(paint, -0.604, 5.834, top + 0.983, 0.15, 0.863, 1.87)
  box(oak, -0.604, 6.293, top + 0.983, 0.258, 0.06, 1.87, 0.009)
  for (let i = 0; i < 7; i++) {
    const x = -0.604,
      z = top + 0.24 + 0.224 * i
    box(paint, x, 6.359, z, 0.172, 0.069, 0.21)
    box([black, paint, red][i % 3], x, 6.397, z, 0.17, 0.008, 0.212)
  }
}

// Soft pooled shading where partitions and furnishings meet the carpet.
// Each storey uses one alpha map, independent of viewing angle and sun shadows.
function contacts(blocks: Block[]) {
  const c = document.createElement('canvas')
  const scale = phone || safeStart ? 0.5 : 1
  c.width = 512 * scale
  c.height = 1024 * scale
  const ctx = c.getContext('2d')!
  ctx.scale(scale, scale)
  for (const [a, b, d, e] of blocks) {
    const x = ((a + 11) * 512) / 19,
      z = ((d + 38.2) * 1024) / 33.4
    const w = ((b - a) * 512) / 19,
      h = ((e - d) * 1024) / 33.4
    ctx.fillStyle = '#130f1051'
    ctx.shadowColor = '#190f1299'
    ctx.shadowBlur = 11 * scale
    ctx.fillRect(x, z, w, h)
  }
  const shade = material(0x27211c)
  shade.map = new T.CanvasTexture(c)
  shade.transparent = true
  shade.depthWrite = false
  const plane = new T.PlaneGeometry(19, 33.4).rotateX(-halfPi)
  add(plane, shade, [-1.5, 0.016, -21.5], 1, 1, false)
}
function slab(h: number) {
  for (const [a, b, z1, z2] of [
    [-11, 8, -38.2, top],
    [-11, -2.46, top, frontWall],
    [1.25, 8, top, frontWall],
    ...(h === second ? [[-2.46, 1.25, landingFront - 0.075, frontWall]] : []),
  ]) {
    box(paint, (a + b) / 2, -0.14, (z1 + z2) / 2, b - a, 0.27, z2 - z1)
    floorPatch(carpet, a, b, z1, z2, 0)
  }
}
const lamps = [
  [0, 2.79, -2.4, 1.49],
  [0.27, 4.51, -6.96, 1.88],
  [0.33, 7.42, -11.7, 1.8],
  [-0.47, 11.94, -7.53, 2.55],
]
function prepare(root: T.Group) {
  finish(root)
  for (const node of root.children) {
    if (!(node instanceof T.Mesh)) continue
    focusGroup(node, root.parent as T.Group)
    if (node.material.transparent || node.material === led) node.castShadow = false
    // Approximate diffuse bounce beneath the office fixtures in the same
    // linear irradiance channel the outdoor tracer uses for the plaza.
    const { position: p, normal, indirect } = node.geometry.attributes
    if (!indirect) continue
    for (let i = 0; i < p.count; i++) {
      const up = normal.getY(i)
      // Bake the stair lights here. Adding lights to the outdoor scene on
      // entry would force every visible campus shader to recompile.
      let strength = 0.135 + 0.082 * up
      if (root.name === 'Stairwell') {
        const x = p.getX(i),
          y = p.getY(i),
          z = p.getZ(i)
        for (const [u, v, w, power] of lamps) {
          const range = (x - u) ** 2 + (y - v) ** 2 + (z - w) ** 2
          const diffuse = normal.getX(i) * (u - x) + up * (v - y) + normal.getZ(i) * (w - z)
          strength += (power * Math.max(0, diffuse)) / (1 + range) ** 1.5
        }
        strength = Math.min(0.88, strength)
      }
      indirect.setXYZ(i, strength, strength * 0.958, strength * 0.904)
    }
  }
}
export async function buildInnovates(stage: (progress: number, message: string) => Promise<void>) {
  await stage(15, 'Opening the Von Lee building…')
  prepareSurfaces()
  const room = new T.Group()
  room.name = 'IU Innovates · Von Lee'
  room.position.set(doorX, threshold(), doorZ)
  room.visible = false
  const rooms: Rooms = { two: [], three: [] }
  const stair = new T.Group()
  stair.name = 'Stairwell'
  room.add(stair)
  stairwell()
  prepare(stair)
  const two = new T.Group(), three = new T.Group()
  // Finish each geometry batch before yielding. The shared builder must
  // never hold unfinished office geometry across an animation frame.
  for (const h of [second, third]) {
    await stage(h === second ? 32 : 60, h === second ? 'Furnishing floor 2…' : 'Furnishing floor 3…')
    const group = h === second ? two : three
    room.add(group)
    group.name = h === second ? 'Level 2' : 'Level 3'
    group.position.y = h
    const finishShell = () => {
      // The stairwell looks up through both floors. Keep the walls, floor
      // slabs and ceilings in view even when the desks are out of sight.
      const shell = new T.Group()
      shell.position.y = h
      shell.name = group.name + ' · shell'
      room.add(shell)
      prepare(shell)
    }
    const blocks = h === second ? rooms.two : rooms.three
    slab(h)
    if (h === second) innovatesTwo(blocks, finishShell)
    else innovatesThree(group, blocks, finishShell)
    contacts(blocks)
    prepare(group)
  }
  await stage(84, 'Lighting the offices…')
  officeLight(room)
  return { room, rooms, two, three, founders: founders(two, three, rooms), theresa: makeTheresa(two) }
}
