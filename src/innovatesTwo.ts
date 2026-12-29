import { domainBoard, deskX, deskZ } from './theresa'
import { atlasContext } from './atlas'
// Von Lee, level 2. The room sequence follows the walk from the red stair,
// west through the kitchen to the terrace, then north along the glass wall.
// Drawings, workshop materials and noticeboards use original graphics.
import * as T from 'three/webgpu'
import { add, box, material, m, rail, type Mat, type Point } from './builder'
import { paint, oak, black, led, runner, glass, floorPatch, type Block } from './innovatesKit'
import { chair, sofa, desk, table, cafeTable } from './innovatesFurniture'
import { trident } from './arenaFloor'
import { randomSource } from './site'
import { lettering } from './lettering'
import { brushedSteel, corridorBoard } from './innovatesArt'
import { frontWall, landingFront, top } from './innovatesWalk'

const pi = Math.PI,
  east = pi / 2,
  west = -east,
  crimson = '#981a2b'
const red = material(0xa51c30, '', 0.6)
const walnut = material(0x5a3930, '', 0.44)
const silver = material(0xb8b6b1, '', 0.36, 0.51)
const putty = material(0xb7b4ad)
const slate = material(0x414044)
const blue = material(0x305683)
const quartz = material(0xd5d0c5, '', 0.28)
const tile = material(0xd9d7d0, '', 0.87)
const screen = material(0x18212b, '', 0.21, 0.34)
const floor = material(0xb9bbc0, 'limestone', 0.52, 0, 0.08)
const conference = { west: -5.65, east: 2.1, north: -26.55, south: -15.62 }
const round = (mat: Mat, x: number, z: number, y: number, h: number, r: number, n = 16, end = r) =>
  rail(mat, [x, y, z], [x, y + h, z], r, end, n)

// A single atlas for framed signage, hand-drawn concept maps, the card
// wall and the red-and-cream mural. No photos or individual names.
function notices() {
  const rand = randomSource(271)
  const canvas = document.createElement('canvas')
  const c = atlasContext(canvas, 2048, 2048)
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  const label = (t: string, x: number, y: number, size: number, color = '#3c3939', font = 'bold') => {
    c.fillStyle = color
    c.font = font + ' ' + size + 'px Arial, sans-serif'
    c.fillText(t, x, y, 510 - x - 9)
  }
  for (let i = 0; i < 16; i++) {
    c.save()
    c.translate((i % 4) * 512, Math.floor(i / 4) * 512)
    c.beginPath()
    c.rect(0, 0, 512, 512)
    c.clip()
    rect(0, 0, 512, 512, '#faf9f3')
    if (i === 0 || i === 1) {
      if (i === 0) {
        rect(0, 0, 512, 188, crimson)
        trident(c, 58, 94, 99, '#fffdf8')
        label('IU INNOVATES', 112, 110, 51, 'white')
        label('BECOME AN IU', 30, 254, 48, crimson)
        label('ENTREPRENEUR', 30, 304, 47, crimson)
        label('Explore ideas. Build a team.', 30, 369, 29)
        label('Find your next step at Von Lee.', 30, 408, 27)
        label('innovates.iu.edu', 30, 465, 26, crimson)
      } else {
        rect(0, 0, 512, 111, crimson)
        label('COMMUNITY', 22, 47, 36, 'white')
        label('GUIDELINES', 22, 89, 36, 'white')
        trident(c, 445, 55, 66, 'white')
        for (let j = 0; j < 9; j++) {
          const x = 10 + (j % 3) * 167,
            y = 120 + Math.floor(j / 3) * 128
          rect(x, y, 158, 121, '#e3ddcc')
          label(['☀', '♧', '?', '✎', '♢', '✓', '☆', '☏', '↗'][j], x + 47, y + 59, 50, crimson)
          label(
            [
              'Welcome',
              'Share',
              'Ask',
              'Create',
              'Respect',
              'Clean up',
              'Give credit',
              'Quiet calls',
              'Connect',
            ][j],
            x + 14,
            y + 92,
            19,
          )
        }
      }
    } else if (i === 2) {
      label('IU', 30, 225, 169, '#565657')
      trident(c, 389, 158, 163, crimson)
      label('INNOVATES', 26, 395, 94, '#565657')
    } else if (i === 3) {
      for (let j = 0; j < 6; j++) {
        const y = j * 84 + 9
        rect(0, y + 2, 512, 2, '#695b51')
        for (let k = 0; k < 10; k++) {
          if (rand() < 0.09) continue
          const x = k * 51 + 2
          c.save()
          c.translate(x + 24, y + 3)
          c.rotate(rand() * 0.134 - 0.067)
          rect(-21, 4, 46, 73, '#cbc9c5')
          rect(-21, 4, 44, 69, '#473f3d')
          rect(-18, 8, 38, 7, crimson)
          trident(c, 1, 35, 28, '#ecd9c0')
          rect(-11, 57, 25, 2, '#fff')
          rect(-6, 61, 17, 2, '#f4efe3')
          rect(-2, -4, 4, 14, '#a9947e')
          c.restore()
        }
      }
    } else if (i === 4) {
      rect(0, 0, 512, 512, crimson)
      c.fillStyle = '#ebe7ce'
      for (let k = 0; k < 3; k++) {
        c.beginPath()
        c.moveTo(k * 177 - 36, 0)
        c.lineTo(k * 177 + 42, 0)
        c.lineTo(k * 177 + 165, 512)
        c.lineTo(k * 177 + 77, 512)
        c.closePath()
        c.fill()
      }
    } else if (i === 5 || i === 6) {
      const items =
        i === 5
          ? ['People', 'Research', 'Problem', 'Interviews', 'Goals', 'Design', 'Build', 'Launch', 'Feedback']
          : ['At IU', 'Discover', 'Explore', 'Question', 'Test', 'Team', 'Mentors', 'Prototype', 'Iterate']
      c.strokeStyle = '#38373c'
      c.lineWidth = 2
      label(i === 5 ? 'What problem are we solving?' : 'How can we help?', 17, 50, 34, '#253760', 'italic')
      for (let j = 0; j < 9; j++) {
        const x = 84 + (j % 3) * 171,
          y = 139 + Math.floor(j / 3) * 145 + rand() * 26
        c.beginPath()
        c.ellipse(x, y, 66, 39, rand() * 0.07, 0, 2 * pi)
        c.stroke()
        label(items[j], x - 50, y + 5, 19, '#273031', 'italic')
        if (j % 3 !== 2) {
          c.beginPath()
          c.moveTo(x + 66, y)
          c.lineTo(x + 105, y + 6)
          c.lineTo(x + 93, y + 12)
          c.stroke()
        }
        if (j < 6) {
          c.beginPath()
          c.moveTo(x, y + 39)
          c.lineTo(x - 6, y + 103)
          c.lineTo(x - 10, y + 90)
          c.stroke()
        }
      }
    } else if (i === 7) {
      label('↑', 158, 192, 178, '#337952')
      label('3rd Floor', 45, 334, 86, '#303033', 'italic')
      label('Welcome!', 97, 431, 49, '#b53548', 'italic')
    } else if (i === 8) {
      rect(0, 0, 512, 512, '#494744')
      c.strokeStyle = '#eee9e2'
      c.lineWidth = 3
      for (let k = 0; k < 16; k++) {
        c.beginPath()
        c.moveTo(k * 32, 0)
        c.lineTo(k * 32, 512)
        c.stroke()
        c.beginPath()
        c.moveTo(0, k * 32)
        c.lineTo(512, k * 32)
        c.stroke()
      }
      for (let k = 0; k < 128; k++)
        rect(Math.floor(rand() * 16) * 32 + 4, Math.floor(rand() * 16) * 32 + 4, 24, 24, '#9c7352')
    } else if (i === 9) {
      rect(0, 0, 512, 512, '#9eafae')
      for (let j = 0; j < 29; j++) {
        c.save()
        c.translate(18 + rand() * 390, 5 + rand() * 386)
        c.rotate(rand() * 0.26 - 0.13)
        rect(0, 0, 94, 117, '#fffdf2')
        rect(8, 7, 78, 74, [crimson, '#32618b', '#c69565', '#6c7757'][j % 4])
        trident(c, 48, 45, 42, 'white')
        rect(22, 94, 49, 6, '#595451')
        c.restore()
      }
    } else if (i === 10 || i === 11) {
      rect(0, 0, 512, 76, crimson)
      label(i === 10 ? 'ENTREPRENEURIAL TERMS' : 'IU INNOVATES', 16, 51, 33, 'white')
      for (let j = 0; j < 14; j++) {
        const y = 102 + j * 28
        rect(20, y, 120 + rand() * 54, 7, '#4b4240')
        rect(207, y, 224 + rand() * 60, 5, '#77766f')
        rect(207, y + 9, 145 + rand() * 80, 4, '#908a7f')
      }
    } else {
      rect(0, 0, 512, 512, crimson)
      trident(c, 70, 164, 128, '#fff9ef')
      label('IU INNOVATES', 152, 189, 53, '#fff9ef')
      rect(26, 287, 459, 4, '#f8c2a2')
      label(['Team Room', 'Conference Room', 'Meeting Room', 'Office Hours'][i - 12], 26, 414, 72, 'white')
    }
    c.restore()
  }
  const mat = material(0xffffff, '', 0.43)
  mat.map = new T.CanvasTexture(canvas)
  mat.map.colorSpace = T.SRGBColorSpace
  mat.map.anisotropy = 8
  return (i: number, x: number, y: number, z: number, w: number, h: number, angle = 0, framed = false) => {
    const g = new T.PlaneGeometry(w, h)
    const tex = g.attributes.uv
    for (let k = 0; k < 4; k++)
      tex.setXY(
        k,
        ((i % 4) + 0.005 + 0.99 * tex.getX(k)) * 0.25,
        (3 - Math.floor(i / 4) + 0.005 + 0.99 * tex.getY(k)) * 0.25,
      )
    if (framed)
      box(
        black,
        x - 0.017 * Math.sin(angle),
        y,
        z - 0.017 * Math.cos(angle),
        w + 0.037,
        h + 0.037,
        0.029,
        0,
        1,
        angle,
      )
    add(g.rotateY(angle), mat, [x, y, z], 1, 1, false)
  }
}

type Print = ReturnType<typeof notices>
type Obstacle = (x: number, z: number, w: number, d: number) => void
export function innovatesTwo(blocks: Block[], finishShell: () => void) {
  const print = notices()
  const solid: Obstacle = (x, z, w, d) => {
    blocks.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2])
  }
  // Modules use a signed run along x or z. Identical openings are used
  // for the glass partitions, the opaque head and both collision jambs.
  function run(x: number, z: number, side = false) {
    const at = (a: Mat, s: number, y: number, l: number, h: number, t: number, o = 0) =>
      box(a, x + (side ? o : s), y, z + (side ? s : o), side ? t : l, h, side ? l : t)
    const stop = (a: number, b: number, t = 0.136) =>
      solid(x + (side ? 0 : (a + b) * 0.5), z + (side ? (a + b) * 0.5 : 0), side ? t : b - a, side ? b - a : t)
    function wall(a: number, b: number, mat = paint) {
      const c = (a + b) / 2
      at(mat, c, 1.825, b - a, 3.65, 0.136)
      at(putty, c, 0.057, b - a, 0.114, 0.155)
      stop(a, b)
    }
    function opening(a: number, b: number, outer = false) {
      const c = (a + b) / 2
      at(paint, c, 2.99, b - a, 1.32, 0.136)
      at(outer ? black : silver, c, 2.306, b - a, 0.077, 0.155)
      for (const s of [a, b]) at(outer ? black : silver, s, 1.165, 0.071, 2.33, 0.159)
      at(silver, c, 0.006, b - a, 0.012, 0.172)
    }
    function windows(a: number, b: number, n: number, exterior = false, sill = exterior ? 0.514 : 0.104) {
      const c = (a + b) / 2,
        h = exterior ? 2.775 : 2.602,
        l = b - a,
        w = l / n
      stop(a, b)
      at(paint, c, sill / 2, l, sill, 0.136)
      at(paint, c, (h + 3.65) / 2, l, 3.65 - h, 0.136)
      at(exterior ? paint : silver, c, sill, l, 0.073, 0.188)
      at(silver, c, h, l, 0.065, 0.138)
      at(silver, c, h - 0.414, l, 0.043, 0.113)
      for (let k = 0; k <= n; k++)
        at(exterior ? paint : silver, a + k * w, (sill + h) / 2, exterior ? 0.097 : 0.047, h - sill, 0.134)
      const plane = new T.PlaneGeometry(l, h - sill)
      if (side) plane.rotateY(east)
      add(plane, glass, [x + (side ? 0 : c), (h + sill) / 2, z + (side ? c : 0)])
    }
    return { wall, opening, windows }
  }
  const south = run(0, frontWall)
  south.wall(-11, -10.6)
  south.windows(-10.6, -8.36, 2, true)
  south.wall(-8.36, -7.51)
  south.windows(-7.51, -4.29, 3, true)
  south.wall(-4.29, -4.08)
  south.opening(-4.08, -2.9, true)
  south.wall(-2.9, -1.71)
  south.windows(-1.71, 0.49, 2, true)
  south.wall(0.49, 2.25)
  south.windows(2.25, 5.83, 3, true)
  south.wall(5.83, 8)
  const right = run(8, 0, true)
  let end = -38.2
  for (const [a, b, n] of [
    [-36.98, -32.46, 4],
    [-28.62, -24.49, 4],
    [-23.19, -22.01, 1],
    [-21.23, -19.91, 1],
    [-18.53, -16.29, 2],
    [-14.72, -11.33, 3],
    [-7.7, -5.46, 2],
  ]) {
    right.wall(end, a)
    right.windows(a, b, n, true)
    end = b
  }
  right.wall(end, -4.8)
  const rear = run(0, -38.2)
  rear.wall(-11, 8)
  run(-11, 0, true).wall(-38.2, -4.8)
  // A single black framed exterior door propped open into the terrace.
  for (const z of [-4.735, -3.705]) box(black, -2.95, 1.128, z, 0.062, 2.256, 0.07)
  box(black, -2.95, 2.217, -4.22, 0.062, 0.078, 1.1)
  box(black, -2.95, 0.131, -4.22, 0.062, 0.262, 1.1)
  add(new T.PlaneGeometry(0.991, 1.922).rotateY(east), glass, [-2.95, 1.218, -4.22])
  box(silver, -3.035, 0.929, -3.884, 0.036, 0.033, 0.312)
  solid(-2.95, -4.22, 0.092, 1.1)

  // West team room. The sink return shields the staircase from the island.
  const team = run(-7.89, 0, true)
  team.wall(-12.68, -9.85)
  team.opening(-9.85, -8.69)
  team.wall(-8.69, -4.8)
  run(0, -12.68).wall(-11, -7.89)
  run(-2.49, 0, true).wall(top, landingFront)
  solid(-0.605, landingFront - 0.075, 3.71, 0.15)
  box(putty, -0.605, 0.057, landingFront, 3.71, 0.114, 0.021)
  floorPatch(floor, -2.561, 1.25, landingFront, frontWall - 0.07)
  ceiling(solid)
  finishShell()
  print(12, -7.81, 1.534, -10.106, 0.326, 0.225, east)
  print(3, -7.809, 1.621, -6.838, 2.98, 1.64, east)
  print(10, -7.773, 1.609, -11.57, 0.59, 0.88, east, true)
  print(11, -7.773, 1.609, -10.82, 0.59, 0.88, east, true)
  desk(-9.69, -7.22, east, 2.85)
  solid(-9.69, -7.22, 0.75, 2.85)
  for (const z of [-6.43, -7.95]) {
    chair(-10.407, z, east)
    chair(-8.96, z, west)
    solid(-10.407, z, 0.54, 0.52)
    solid(-8.96, z, 0.54, 0.52)
  }
  board(-9.785, -11.99, 0, print, solid)
  kitchenette(solid)
  // Photographs 8, 11 and 12 look into the central room from the stair.
  // The long glazed sides face separate circulation aisles (18 and 39).
  const front = run(0, conference.south)
  front.wall(conference.west, -5.43)
  front.windows(-5.43, -1.69, 4, false, 1.03)
  front.wall(-1.69, -1.47)
  front.windows(-1.47, 0.48, 2)
  front.opening(0.48, 1.93)
  front.wall(1.93, conference.east)
  for (const side of [conference.west, conference.east]) {
    const face = run(side, 0, true)
    face.windows(conference.north, conference.south, 9)
    face.wall(-29.88, -28.51)
    face.opening(-28.51, -27.34)
    face.wall(-27.34, conference.north)
  }
  run(0, conference.north).wall(conference.west, conference.east, slate)
  print(8, -0.237, 1.107, -15.596, 1.345, 2.09)
  print(13, 0.153, 1.87, -15.573, 0.399, 0.246)
  print(9, -3.56, 1.617, -15.573, 3.61, 1.03)
  conferenceRoom(solid, print)
  reception(solid, print)
  lounge(solid, print)

  // Front office and the glass door on the east aisle, then shared desks
  // against the long row of exterior windows.
  const office = run(0, conference.south)
  office.wall(4.36, 8)
  const officeSide = run(4.36, 0, true)
  officeSide.wall(-21.58, -18.02)
  officeSide.opening(-18.02, -16.76)
  officeSide.windows(-16.76, -15.62, 1)
  run(0, -21.58).wall(4.36, 8)
  print(2, 6.539, 1.446, -15.511, 2.377, 1.173, 0, true)
  print(1, 4.884, 1.494, -15.511, 0.613, 0.885, 0, true)
  print(14, 4.27, 1.544, -18.364, 0.342, 0.246, west)
  table(6.149, -18.966, 1.015, 2.423)
  solid(6.149, -18.966, 1.015, 2.423)
  for (const d of [-1, 1])
    for (const z of [-18.19, -18.966, -19.742]) {
      const x = 6.149 + d * 0.956
      chair(x, z, d > 0 ? west : east)
      solid(x, z, 0.585, 0.575)
    }
  board(6.33, -21.102, 0, print, solid)

  // West side changes from open workstations into two small offices,
  // with a recessed filing/desk area just before the red hall.
  const westSide = run(-7.82, 0, true)
  for (const z of [-21.55, -24.62]) {
    run(0, z).wall(-11, -7.82)
    westSide.windows(z - 3.07, z - 1.69, 1)
    westSide.opening(z - 1.69, z - 0.53)
    westSide.wall(z - 0.53, z)
    print(15, -7.734, 1.47, z - 0.26, 0.329, 0.213, east)
  }
  run(0, -27.69).wall(-11, -7.82)

  // The whiteboard corridor runs west to east across the back (35–38).
  // The landing opens onto desks at its east end. Keep both long aisles
  // continuous up to the runner, even where the upper ceiling steps down.
  for (const x of [conference.west, conference.east]) {
    const side = run(x, 0, true)
    side.wall(-31.53, -29.88)
    side.opening(-32.75, -31.53)
    side.windows(-35.58, -32.75, 2)
  }
  run(-1.73, 0, true).wall(-35.58, conference.north)
  run(0, -30.41).wall(conference.west, conference.east)
  const back = run(0, -35.58)
  back.wall(conference.west, -4.85)
  back.opening(-4.85, -3.68)
  back.wall(-3.68, -0.29)
  back.opening(-0.29, 0.88)
  back.wall(0.88, conference.east)
  for (const x of [-3.68, 0.88]) {
    box(oak, x - 0.041, 1.141, -34.999, 0.055, 2.28, 1.1)
    box(silver, x - 0.104, 0.983, -34.561, 0.102, 0.043, 0.167)
    solid(x - 0.041, -34.999, 0.055, 1.1)
  }
  // The small offices flank the two aisles by the elevator.
  const westRear = run(-7.82, 0, true)
  westRear.wall(-35.58, -33.14)
  westRear.opening(-33.14, -31.94)
  westRear.windows(-31.94, -30.47, 1)
  for (const z of [-30.47, -35.58]) run(0, z).wall(-11, -7.82)
  const meeting = run(4.59, 0, true)
  meeting.windows(-38.2, -37.34, 1)
  meeting.opening(-37.34, -36.15)
  meeting.windows(-36.15, -34.39, 2)
  run(0, -34.39).windows(4.59, 8, 3)
  print(15, 4.538, 1.576, -35.725, 0.39, 0.273, west)
  // The back wall carries a continuous writing surface, then the lift at
  // the same shaft position as level three.
  corridorBoard()
  for (const x of [-8.198, -6.359, -4.52, -2.681, -0.842]) box(silver, x, 1.405, -38.106, 0.014, 2.37, 0.034)
  for (const y of [0.21, 2.601]) box(silver, -4.52, y, -38.097, 7.37, 0.022, 0.055)
  box(silver, -3.14, 0.821, -38.052, 0.811, 0.014, 0.096)
  for (const [i, tint] of [black, red, blue].entries()) {
    const u = -3.489 + i * 0.152
    rail(paint, [u, 0.839, -38.037], [u + 0.112, 0.839, -38.037], 0.011)
    rail(tint, [u, 0.839, -38.037], [u + 0.029, 0.839, -38.037], 0.012)
  }
  workspaces(solid, print)
  deck(solid)
}

function board(x: number, z: number, angle: number, print: Print, solid: Obstacle) {
  const u = Math.cos(angle),
    v = Math.sin(angle)
  for (const side of [-1, 1]) {
    const a = x + side * 0.735 * u,
      b = z - side * 0.735 * v
    box(silver, a, 1.01, b, 0.041, 1.918, 0.063, 0, 1, angle)
    box(silver, a, 0.073, b, 0.067, 0.054, 0.624, 0, 1, angle)
    for (const d of [-0.25, 0.25]) round(black, a + v * d, b + u * d, 0.007, 0.053, 0.032, 8)
  }
  box(paint, x, 1.348, z, 1.414, 1.077, 0.045, 0, 1, angle)
  for (const d of [-1, 1])
    print(
      d < 0 ? 5 : 6,
      x + v * d * 0.038,
      1.348,
      z + u * d * 0.038,
      1.41,
      1.074,
      d < 0 ? angle + pi : angle,
      true,
    )
  solid(x, z, Math.abs(u) * 1.51 + Math.abs(v) * 0.57, Math.abs(u) * 0.57 + Math.abs(v) * 1.51)
}

function kitchenette(solid: Obstacle) {
  floorPatch(floor, -7.823, -2.561, -12.636, -4.87)
  floorPatch(runner, -7.823, -2.561, -6.178, -4.87, 0.012)
  floorPatch(runner, -10.929, -2.517, -13.355, -12.636)
  box(walnut, -2.885, 0.448, -9.996, 0.631, 0.896, 4.41)
  box(quartz, -2.94, 0.923, -9.996, 0.746, 0.065, 4.514, 0.009)
  solid(-2.94, -9.996, 0.746, 4.514)
  for (let i = 0; i < 8; i++) {
    const z = -11.873 + i * 0.535
    box(walnut, -3.214, 0.454, z, 0.032, 0.816, 0.522, 0, 0.735)
    box(silver, -3.256, 0.782, z, 0.048, 0.031, 0.172)
    if (i < 6) {
      box(walnut, -2.753, 1.876, z, 0.399, 0.694, 0.527, 0, 0.632)
      box(silver, -2.974, 1.663, z + 0.192, 0.043, 0.147, 0.018)
    }
  }
  box(led, -2.931, 1.521, -10.538, 0.032, 0.023, 3.087)
  // Stainless basin, gooseneck faucet, coffee maker and ceramic mugs.
  box(silver, -2.974, 0.962, -9.317, 0.46, 0.019, 0.844, 0.009)
  box(slate, -2.974, 0.972, -9.317, 0.39, 0.017, 0.74)
  const tap = new T.CatmullRomCurve3([
    new T.Vector3(-2.72, 0.934, -9.323),
    new T.Vector3(-2.72, 1.231, -9.323),
    new T.Vector3(-2.894, 1.251, -9.323),
    new T.Vector3(-2.952, 1.15, -9.323),
  ])
  add(new T.TubeGeometry(tap, 11, 0.018, 7, false), silver)
  box(black, -2.804, 1.163, -8.185, 0.324, 0.419, 0.353, 0.021)
  box(silver, -2.996, 1.318, -8.185, 0.18, 0.146, 0.356, 0.014)
  box(black, -3.052, 0.982, -8.185, 0.169, 0.049, 0.345)
  for (const z of [-8.184, -8.57, -8.71]) {
    round(paint, -3.053, z, z === -8.184 ? 1.004 : 0.959, 0.117, 0.044, 12, 0.052)
    add(new T.TorusGeometry(0.034, 0.008, 6, 10).rotateY(east), paint, [-3.053, 1.039, z + 0.05])
  }
  box(silver, -2.923, 1.124, -11.663, 0.456, 0.317, 0.635)
  box(screen, -3.16, 1.119, -11.71, 0.033, 0.253, 0.464)
  for (let j = 0; j < 4; j++) box(slate, -3.159, 1.044 + 0.051 * j, -11.409, 0.04, 0.025, 0.069)
  box(walnut, -5.335, 0.484, -9.146, 0.763, 0.968, 2.723)
  box(quartz, -5.422, 1.025, -9.146, 1.181, 0.093, 3.094, 0.015)
  solid(-5.422, -9.146, 1.181, 3.094)
  for (let j = 0; j < 3; j++) {
    const z = -10.135 + j * 0.982
    chair(-6.244, z, east, 'stool')
    solid(-6.244, z, 0.485, 0.473)
    rail(black, [-5.454, 2.486, z], [-5.454, 3.65, z], 0.009, 0.009, 6)
    round(black, -5.454, z, 2.418, 0.091, 0.055)
    round(led, -5.454, z, 2.286, 0.135, 0.047, 12, 0.031)
    for (let k = 0; k < 6; k++) {
      const a = (k * pi) / 3
      rail(
        black,
        [-5.454 + 0.126 * Math.sin(a), 2.217, z + 0.126 * Math.cos(a)],
        [-5.454, 2.477, z],
        0.005,
        0.005,
        5,
      )
    }
    add(new T.TorusGeometry(0.126, 0.007, 5, 12).rotateX(east), black, [-5.454, 2.213, z])
  }
  box(paint, -5.72, 1.079, -9.196, 0.226, 0.012, 0.28, 0, 1, 0.134)
  round(blue, -5.36, -9.291, 1.071, 0.194, 0.041)
  round(silver, -5.36, -9.291, 1.265, 0.033, 0.023)
  box(walnut, -5.857, 1.037, -5.294, 3.041, 0.095, 0.578)
  solid(-5.857, -5.294, 3.041, 0.578)
  for (const x of [-7.246, -5.85, -4.472]) {
    box(walnut, x, 0.51, -5.29, 0.098, 1.019, 0.422)
    box(black, x, 1.106, -5.107, 0.203, 0.053, 0.117)
  }
  for (const [x, mat] of [
    [-7.398, blue],
    [-6.931, slate],
  ] as const) {
    round(mat, x, -11.983, 0.013, 0.721, 0.194, 12, 0.22)
    round(black, x, -11.983, 0.734, 0.025, 0.186)
    solid(x, -11.983, 0.434, 0.434)
  }
}

function reception(solid: Obstacle, print: Print) {
  // Brochures below the classroom transoms, alongside the wire display
  // and folding easel at the wide classroom entrance.
  box(paint, -3.579, 0.455, -15.238, 3.62, 0.9, 0.605)
  box(walnut, -3.579, 0.945, -15.221, 3.674, 0.072, 0.671, 0.012)
  solid(-3.579, -15.221, 3.674, 0.671)
  for (let i = 0; i < 8; i++) {
    const x = -5.171 + i * 0.455
    for (const y of [0.26, 0.68]) {
      box(i % 3 === 2 ? putty : paint, x, y, -14.923, 0.443, 0.391, 0.034, 0, 0.855)
      box(silver, x, y + 0.138, -14.884, 0.172, 0.023, 0.049)
    }
    if (i % 3 !== 0) continue
    box(paint, x, 1.009, -15.208, 0.217, 0.056, 0.294)
    box(red, x, 1.042, -15.208, 0.2, 0.009, 0.267)
  }
  cafeTable(-1.157, -15.067, 0.424, 1.012)
  print(0, -1.157, 1.427, -15.075, 0.558, 0.758, 0, true)
  solid(-1.157, -15.067, 0.85, 0.85)
  const x = -0.115,
    z = -14.944
  for (const s of [-1, 1])
    rail(silver, [x + s * 0.391, 0.02, z + 0.136], [x + s * 0.167, 1.792, z - 0.065], 0.013)
  rail(silver, [x, 0.018, z - 0.42], [x, 1.785, z - 0.071], 0.013)
  print(7, x, 1.163, z + 0.109, 0.647, 0.912, 0, true)
  solid(x, z - 0.097, 0.783, 0.562)
  // Diagonal crimson mural and multi-function printer.
  print(4, -10.921, 1.745, -14.404, 3.452, 3.47, east)
  box(slate, -10.391, 0.555, -14.243, 0.751, 1.102, 0.814)
  box(black, -10.35, 1.1, -14.243, 0.723, 0.197, 0.832)
  box(putty, -10.435, 1.24, -14.231, 0.589, 0.107, 0.721)
  for (let i = 0; i < 4; i++) box(black, -10.01, 0.18 + i * 0.192, -14.24, 0.034, 0.027, 0.678)
  box(blue, -9.966, 0.973, -14.259, 0.106, 0.119, 0.264)
  box(putty, -10.531, 0.415, -13.326, 0.688, 0.829, 0.811)
  solid(-10.329, -13.996, 0.89, 1.81)
  // Welcome area on the window side.
  desk(6.81, -13.974, 0, 1.669)
  solid(6.81, -13.974, 1.669, 0.756)
  chair(6.838, -13.198, pi)
  solid(6.838, -13.198, 0.51, 0.52)
  table(5.352, -15.191, 1.781, 0.592)
  solid(5.352, -15.191, 1.781, 0.592)
  for (let j = 0; j < 3; j++) {
    const x = 4.795 + j * 0.553
    box(paint, x, 0.781, -15.176, 0.264, 0.059, 0.344)
    box(red, x, 0.814, -15.163, 0.237, 0.009, 0.309)
  }
}

function lounge(solid: Obstacle, print: Print) {
  const leather = 0x993340
  for (const [x, z, yaw, w] of [
    [4.171, -5.456, pi, 1.941],
    [6.055, -5.456, pi, 1.015],
    [7.324, -7.423, west, 1.972],
    [2.084, -7.317, east, 1.012],
  ]) {
    sofa(x, z, yaw, leather, w)
    solid(x, z, yaw === pi ? w : 0.848, yaw === pi ? 0.848 : w)
  }
  for (const [x, z, r, mat] of [
    [2.048, -8.692, 0.33, putty],
    [2.045, -9.68, 0.333, walnut],
    [2.045, -10.737, 0.326, red],
    [5.954, -8.311, 0.393, red],
  ] as const) {
    round(black, x, z, 0.014, 0.042, r * 0.886)
    round(mat, x, z, 0.057, 0.398, r, 24)
    round(mat, x, z, 0.455, 0.026, r * 0.971, 24)
    solid(x, z, r * 1.86, r * 1.86)
  }
  box(oak, 4.344, 0.43, -7.038, 1.658, 0.061, 0.673, 0.01)
  solid(4.344, -7.038, 1.658, 0.673)
  for (const dx of [-0.734, 0.734])
    for (const dz of [-0.258, 0.258]) box(black, 4.344 + dx, 0.216, -7.038 + dz, 0.047, 0.427, 0.047)
  for (const z of [-9.121, -10.193]) {
    box(walnut, 7.629, 0.728, z, 0.562, 1.46, 1.029)
    for (let k = 0; k < 4; k++) {
      box(walnut, 7.327, 0.202 + k * 0.347, z, 0.041, 0.335, 1.019, 0, 1.156)
      box(black, 7.304, 0.313 + k * 0.347, z, 0.039, 0.024, 0.219)
    }
    solid(7.629, z, 0.594, 1.029)
  }
  for (const s of [-1, 1])
    rail(putty, [7.868, 0.193, -8.74 + s * 1.301], [7.868, 3.43, -8.74 - s * 1.301], 0.062, 0.062, 6)
  cafeTable(5.704, -10.6, 0.56, 1.035)
  solid(5.704, -10.6, 1.09, 1.09)
  for (let i = 0; i < 3; i++)
    box(
      i === 2 ? red : paint,
      5.469 + i * 0.21,
      1.052 + i * 0.008,
      -10.611,
      0.246,
      0.012,
      0.263,
      0,
      1,
      i * 0.338,
    )
  print(11, 7.886, 1.688, -10.961, 0.389, 0.522, west, true)
}

function conferenceRoom(solid: Obstacle, print: Print) {
  const cx = (conference.west + conference.east) / 2
  const cz = (conference.north + conference.south) / 2
  const screenZ = conference.north + 0.19
  box(black, cx, 1.587, screenZ, 2.97, 1.661, 0.171)
  box(screen, cx, 1.582, screenZ + 0.096, 2.901, 1.586, 0.042)
  box(black, cx, 0.646, screenZ + 0.132, 1.264, 0.086, 0.134)
  box(led, cx + 1.358, 0.882, screenZ + 0.095, 0.015, 0.009, 0.015)
  solid(cx, screenZ, 2.97, 0.218)
  // Joined dark tables with flush cable hatches, red conference chairs
  // and the taller white seats along the west panes in photo 12.
  for (const dx of [-0.552, 0.552])
    for (let j = -1; j <= 1; j++) {
      const x = cx + dx,
        z = cz + j * 1.667
      box(walnut, x, 0.732, z, 1.097, 0.056, 1.661, 0, 0.643)
      for (const ax of [-0.446, 0.446])
        for (const az of [-0.68, 0.68]) box(black, x + ax, 0.355, z + az, 0.055, 0.71, 0.055)
      box(black, x - dx * 0.632, 0.765, z, 0.073, 0.014, 0.187)
    }
  solid(cx, cz, 2.206, 5)
  for (const d of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      const x = cx + d * 1.494,
        z = cz + (j - 2.5) * 0.818
      chair(x, z, d > 0 ? west : east, 'red')
      solid(x, z, 0.531, 0.537)
    }
    chair(cx, cz + d * 2.917, d > 0 ? pi : 0, 'red')
    solid(cx, cz + d * 2.917, 0.531, 0.537)
  }
  for (let i = 0; i < 9; i++) {
    const z = cz + (i - 4) * 0.881
    chair(conference.west + 0.727, z, east, 'stool')
    solid(conference.west + 0.727, z, 0.483, 0.51)
  }
  box(oak, conference.west + 0.31, 1.064, cz, 0.475, 0.067, 7.785)
  solid(conference.west + 0.31, cz, 0.475, 7.785)
  for (const z of [-23.747, -20.751, -18.633]) {
    chair(1.409, z, west, 'white')
    solid(1.409, z, 0.55, 0.565)
  }
  print(1, -4.662, 1.554, conference.north + 0.108, 0.577, 0.811, 0, true)
  // Partial frosting and clusters of notes along the glazed partitions.
  const r = randomSource(374)
  const frost = glass.clone()
  frost.opacity = 0.37
  frost.color.set(0xc7d4d5)
  for (const x of [conference.west, conference.east]) {
    const depth = conference.south - conference.north
    add(new T.PlaneGeometry(depth, 0.866).rotateY(east), frost, [x + 0.005, 0.58, cz])
    for (let i = 0; i < 69; i++) {
      const a = i % 9
      const color = [red, blue, oak, paint, putty][i % 5]
      const z = conference.north + ((a + 0.14 + r() * 0.72) * depth) / 9
      box(color, x + (x < cx ? 0.016 : -0.016), 1.007 + r() * 0.963, z, 0.009, 0.108, 0.122, 0, 1.142)
    }
  }
}

function elevator(solid: Obstacle) {
  const x = 0.934
  const steel = brushedSteel()
  floorPatch(runner, -10.924, 4.58, -38.13, -35.58)
  box(black, x, 1.184, -38.043, 2.01, 2.368, 0.163)
  for (const d of [-1, 1]) {
    add(new T.BoxGeometry(0.887, 2.278, 0.07), steel, [x + d * 0.448, 1.139, -37.945], 1, 1, false)
    box(silver, x + d * 0.953, 1.163, -37.986, 0.108, 2.326, 0.252, 0.009)
  }
  box(silver, x, 2.343, -37.986, 2.018, 0.097, 0.252)
  box(silver, x, 0.017, -37.892, 1.921, 0.033, 0.213)
  for (let i = 0; i < 4; i++) box(black, x, 0.034, -37.958 + i * 0.046, 1.824, 0.003, 0.008)
  box(black, x, 2.531, -38.075, 0.373, 0.163, 0.128)
  box(silver, x - 1.222, 1.266, -38.089, 0.143, 0.324, 0.068)
  for (const y of [1.194, 1.332]) {
    rail(black, [x - 1.222, y, -38.06], [x - 1.222, y, -38.049], 0.034)
    rail(silver, [x - 1.222, y, -38.05], [x - 1.222, y, -38.045], 0.024)
  }
  const sign = lettering(1)
  sign('2', x, 2.531, -38.007, 0.137, 0.133, 0, '#1d1b1b', '#ffdc96')
  sign('2', x + 0.954, 1.474, -37.854, 0.102, 0.114, 0, '#1d1b1b')
  sign('USE EXIT', x - 1.222, 0.892, -38.121, 0.229, 0.081, 0, '#f7f5ed', '#a61422')
  solid(x, -37.994, 2.018, 0.287)
  // Red hand truck and stacked parcels at the corner of the lift lobby.
  for (const dx of [-0.192, 0.192]) {
    rail(red, [2.74 + dx, 0.073, -37.941], [2.74 + dx, 1.154, -37.941], 0.017)
    rail(black, [2.74 + dx - 0.041, 0.119, -38.005], [2.74 + dx + 0.041, 0.119, -38.005], 0.111, 0.111, 16)
  }
  for (const y of [0.21, 0.68, 1.147]) box(red, 2.74, y, -37.941, 0.406, 0.031, 0.032, 0.009)
  box(red, 2.74, 0.042, -37.786, 0.53, 0.044, 0.373)
  for (const [y, w] of [
    [0.207, 0.511],
    [0.495, 0.412],
  ]) {
    box(oak, 2.74, y, -37.739, w, 0.286, 0.387, 0.003, 0.731)
    box(putty, 2.74, y, -37.738, 0.047, 0.29, 0.39)
    box(paint, 2.74 + w * 0.281, y, -37.542, 0.119, 0.067, 0.008)
  }
  solid(2.74, -37.81, 0.545, 0.576)
  // The open door into the glass corner room is parked on the inside.
  for (const a of [4.603, 5.661]) box(silver, a, 1.116, -36.165, 0.058, 2.232, 0.072)
  for (const y of [0.078, 2.169]) box(silver, 5.132, y, -36.165, 1.068, 0.129, 0.072)
  add(new T.PlaneGeometry(1.024, 2.005), glass, [5.132, 1.119, -36.165])
  sign('IU INNOVATES', 5.132, 1.451, -36.174, 0.674, 0.106, pi, '#404448')
  box(silver, 5.592, 0.969, -36.229, 0.159, 0.033, 0.074, 0.013)
  solid(5.132, -36.165, 1.119, 0.118)
}
function workspaces(solid: Obstacle, print: Print) {
  elevator(solid)
  // Shared sit-stand workstations.
  function pod(x: number, z: number, yaw: number, monitor = true, w = 1.528) {
    const a = Math.sin(yaw),
      b = Math.cos(yaw)
    desk(x, z, yaw, w, monitor)
    solid(x, z, Math.abs(b) * w + Math.abs(a) * 0.754, Math.abs(a) * w + Math.abs(b) * 0.754)
    chair(x + 0.814 * a, z + 0.814 * b, yaw + pi)
    solid(x + 0.814 * a, z + 0.814 * b, 0.56, 0.56)
  }
  // Slim sit/stand pairs leave a full aisle along the glass (frame 18).
  function bench(x: number, z: number, monitor: boolean) {
    pod(x - 0.411, z, west, monitor)
    pod(x + 0.411, z, east)
    box(paint, x, 1.173, z, 0.046, 0.84, 1.514)
  }
  for (const z of [-17.602, -19.225]) bench(-9.17, z, false)
  board(-6.073, -18.499, west, print, solid)
  for (const z of [-23.67, -26.74]) {
    pod(-10.112, z, east, true, 1.554)
    print(6, -10.91, 1.686, z, 1.372, 0.803, east, true)
    chair(-8.63, z - 0.372, west, 'white')
    solid(-8.63, z - 0.372, 0.536, 0.534)
  }
  // The alcove between offices has a low writing desk and tall filing unit.
  pod(-10.394, -29.121, east, false, 1.68)
  box(putty, -9.183, 0.675, -30.092, 0.708, 1.35, 0.57, 0.012)
  for (let i = 0; i < 4; i++) {
    box(silver, -9.183, 0.239 + 0.309 * i, -29.793, 0.672, 0.296, 0.028)
    box(black, -9.183, 0.33 + 0.309 * i, -29.768, 0.177, 0.024, 0.022)
  }
  solid(-9.183, -30.092, 0.708, 0.608)
  pod(-10.071, -34.123, east, true, 1.661)
  board(-9.602, -30.91, pi, print, solid)

  // East open office. Low dividers, overhead absorbers, wheeled boards
  // and paired desks against the side windows (38–40).
  for (const z of [-25.157, -28.672, -30.307, -32.008]) bench(5.987, z, z > -30)
  for (const x of [5.273, 6.974]) box(putty, x, 2.23, -21.661, 1.497, 0.941, 0.038)
  // Theresa's table beneath the acoustic panels, window on the left.
  domainBoard()
  table(deskX, deskZ, 1.86, 0.94)
  solid(deskX, deskZ, 1.86, 0.94)
  chair(7.03, -22.96, 0, 'red')
  solid(7.03, -22.96, 0.53, 0.53)
  for (const [i, x] of [5.13, 4.69].entries()) {
    box(i ? blue : putty, x, .33, -21.99, .39, .66, .45, .033)
    box(i ? blue : silver, x, .66, -21.99, .416, .06, .47, .021)
    box(black, x, .691, -21.99, .31, .006, i ? .09 : .36)
    solid(x, -21.99, .42, .47)
  }
  box(red, 6.12, 1.988, -21.7, .095, .135, .067, .013)
  box(led, 6.12, 1.99, -21.74, .045, .056, .019, .006)
  board(2.553, -23.816, east, print, solid)
  board(5.729, -33.733, pi, print, solid)
  for (const z of [-27.014, -25.533]) {
    box(putty, 7.902, 2.276, z, 0.034, 0.978, 1.236)
    box(silver, 7.906, 1.646, z, 0.055, 0.036, 0.884)
    for (const k of [-1, 0, 1]) box(black, 7.864, 1.661, z + k * 0.329, 0.071, 0.078, 0.019)
  }
  // Private workrooms on the north side of the screen wall and the
  // glass-fronted offices reached from the red corridor.
  for (const [x, dir] of [
    [-2.465, west],
    [-0.985, east],
  ]) {
    pod(x, -28.819, dir, true, 1.819)
    print(1, x + Math.sin(dir) * 0.682, 1.456, -26.655, 0.502, 0.734, pi, true)
  }
  for (const x of [-3.679, 0.19]) {
    pod(x, -31.067, pi, true, 2.027)
    chair(x + 0.838, -33.142, pi, 'white')
    solid(x + 0.838, -33.142, 0.551, 0.535)
    print(5, x, 1.583, -30.521, 1.86, 0.949, pi, true)
  }
  // Corner mentoring room through the glass at the lift lobby.
  sofa(6.36, -37.535, 0, 0x952e3b, 2.374)
  solid(6.36, -37.535, 2.374, 0.85)
  sofa(7.354, -36.018, west, 0x363437, 1.067)
  solid(7.354, -36.018, 0.85, 1.067)
  cafeTable(6.26, -36.104, 0.455)
  solid(6.26, -36.104, 0.91, 0.91)
  print(0, 6.181, 1.783, -38.086, 1.268, 1.176, 0, true)
}

function deck(solid: Obstacle) {
  // Drained concrete pavers, bowed iron balusters and brick rail piers.
  box(slate, -6.73, -0.089, -2.4, 8.54, 0.145, 4.8)
  for (let i = 0; i < 10; i++)
    for (let k = 0; k < 6; k++) {
      box(
        m.cast,
        -10.573 + 0.854 * i,
        -0.027,
        -4.4 + 0.8 * k,
        0.846,
        0.069,
        0.792,
        0,
        0.84 + ((i * 3 + k * 2) % 7) * 0.024,
      )
    }
  function guard(x: number, z: number, length: number, side: boolean, n: number) {
    const p = (a: number, y: number, out = 0): Point => [x + (side ? out : a), y, z + (side ? a : out)]
    for (const y of [0.121, 1.007, 1.12]) {
      const [cx, cy, cz] = p(length * 0.5, y)
      box(black, cx, cy, cz, side ? 0.063 : length, y > 1.1 ? 0.074 : 0.041, side ? length : 0.063)
    }
    const span = length / n
    for (let i = 0; i <= n; i++) {
      const [cx, cy, cz] = p(i * span, 0.565)
      box(black, cx, cy, cz, 0.077, 1.126, 0.077)
      box(silver, cx, 0.054, cz, 0.151, 0.042, 0.151)
      if (i === n) break
      const count = Math.ceil(span / 0.128)
      for (let k = 1; k < count; k++) {
        const u = span * (i + k / count)
        const points = [p(u, 0.122), p(u, 0.318, -0.063), p(u, 0.612, 0.046), p(u, 0.857, 0.035), p(u, 1.031)]
        const curve = new T.CatmullRomCurve3(points.map((pt) => new T.Vector3(...pt)))
        add(new T.TubeGeometry(curve, 8, 0.009, 5, false), black)
      }
    }
    const [cx, , cz] = p(length * 0.5, 0.2)
    solid(cx, cz, side ? 0.11 : length, side ? length : 0.11)
  }
  guard(-10.876, -0.134, 8.286, false, 6)
  guard(-10.88, -4.763, 4.637, true, 4)
  guard(-2.58, -4.763, 4.637, true, 4)
  for (const x of [-10.833, -2.629]) {
    box(m.red, x, 0.619, -0.182, 0.34, 1.238, 0.348)
    box(m.stone, x, 1.266, -0.182, 0.409, 0.082, 0.412)
    solid(x, -0.182, 0.373, 0.381)
  }
  // Folding bistro chairs, crossed legs and slatted white metal seats.
  function bistro(x: number, z: number, yaw: number) {
    const ca = Math.cos(yaw),
      sa = Math.sin(yaw)
    const p = (u: number, y: number, v: number): Point => [x + u * ca + v * sa, y, z - u * sa + v * ca]
    for (const d of [-0.188, 0.188]) {
      rail(paint, p(d, 0.024, 0.214), p(d, 0.859, -0.268), 0.012, 0.012, 6)
      rail(paint, p(d, 0.024, -0.213), p(d, 0.477, 0.2), 0.013, 0.013, 6)
    }
    for (let k = 0; k < 5; k++) box(paint, ...p(0, 0.46, -0.178 + k * 0.086), 0.419, 0.02, 0.071, 0, 1, yaw)
    for (let k = 0; k < 3; k++)
      box(paint, ...p(0, 0.701 + 0.064 * k, -0.197 - k * 0.031), 0.434, 0.053, 0.021, 0, 1, yaw)
    solid(x, z, 0.425, 0.466)
  }
  for (const [x, z] of [
    [-8.997, -1.612],
    [-5.101, -1.319],
  ]) {
    cafeTable(x, z, 0.407)
    solid(x, z, 0.781, 0.781)
    bistro(x - 0.695, z, east)
    bistro(x + 0.695, z, west)
    bistro(x, z + 0.755, pi)
  }
  // Circular four-seat picnic table with integral curved benches.
  const x = -7.082,
    z = -3.021
  round(quartz, x, z, 0.747, 0.065, 0.745, 32)
  round(black, x, z, 0.074, 0.673, 0.079)
  for (let j = 0; j < 4; j++) {
    const angle = j * east + pi / 4
    const s = Math.sin(angle),
      c = Math.cos(angle)
    rail(black, [x, 0.118, z], [x + s * 0.98, 0.118, z + c * 0.98], 0.046)
    round(black, x + s * 0.98, z + c * 0.98, 0.024, 0.434, 0.041)
    for (let k = 0; k < 6; k++) {
      const a = angle + (k - 2.5) * 0.151
      box(quartz, x + Math.sin(a) * 0.986, 0.469, z + Math.cos(a) * 0.986, 0.159, 0.068, 0.304, 0, 1, a)
    }
  }
  solid(x, z, 1.992, 1.992)
  cafeTable(-9.94, -3.832, 0.467)
  solid(-9.94, -3.832, 0.907, 0.907)
  bistro(-9.143, -3.832, west)
}

function ceiling(solid: Obstacle) {
  // The upper stair has a continuous void. All beams and service runs stop
  // at the opening, including the corrugated deck overhead.
  const strips = [
    [-11, -2.46, -12.55, -4.8],
    [1.25, 8, -12.55, -4.8],
    [-11, 8, -38.2, -12.55],
  ]
  for (const [a, b, c, d] of strips) {
    const w = b - a,
      l = d - c,
      x = (a + b) / 2,
      z = (c + d) / 2
    box(black, x, 3.674, z, w, 0.048, l)
    for (let i = 0; i < Math.floor(w / 0.178); i++) box(slate, a + i * 0.178 + 0.075, 3.606, z, 0.079, 0.093, l)
    for (let j = 0; j < l; j += 3.59) {
      box(black, x, 3.442, c + j, w, 0.306, 0.166)
      box(slate, x, 3.306, c + j, w, 0.036, 0.21)
    }
    for (let i = 0; i < w - 0.82; i += 4.396) {
      const u = a + 0.76 + i
      box(slate, u, 3.365, z, 0.518, 0.253, l)
      rail(black, [u + 0.53, 3.171, c], [u + 0.53, 3.171, d], 0.056, 0.056, 8)
      for (let k = 0; k < l - 0.96; k += 2.42) {
        box(black, u, 3.365, c + k, 0.543, 0.279, 0.059)
        round(slate, u, c + k + 0.773, 3.109, 0.181, 0.139, 12)
        for (let j = 0; j < 3; j++)
          round(black, u, c + k + 0.773, 3.028 + j * 0.026, 0.024, 0.097 + 0.027 * j, 12)
      }
    }
  }
  for (const [x, z] of [
    [3.26, -10.073],
    [3.26, -12.891],
    [-6.63, -12.755],
    [-8.542, -14.231],
    [5.91, -26.95],
    [0.608, -23.137],
  ]) {
    box(slate, x, 1.763, z, 0.163, 3.526, 0.163)
    solid(x, z, 0.163, 0.163)
    box(paint, x, 0.464, z + 0.085, 0.092, 0.14, 0.016)
    for (const y of [0.435, 0.494]) box(black, x, y, z + 0.096, 0.037, 0.019, 0.008)
  }
  // Suspended double strips throughout the workspace.
  function strip(x: number, z: number, horizontal = false) {
    const w = horizontal ? 1.787 : 0.206,
      d = horizontal ? 0.206 : 1.787
    box(putty, x, 2.951, z, w, 0.082, d)
    for (const s of [-1, 1]) {
      box(
        led,
        x + (horizontal ? 0 : s * 0.051),
        2.899,
        z + (horizontal ? s * 0.051 : 0),
        horizontal ? 1.696 : 0.067,
        0.044,
        horizontal ? 0.067 : 1.696,
      )
      const u = x + (horizontal ? s * 0.619 : 0),
        v = z + (horizontal ? 0 : s * 0.619)
      rail(black, [u, 2.95, v], [u, 3.65, v], 0.007, 0.007, 5)
    }
  }
  for (const x of [-9.33, -5.991, -2.781, 0.153, 3.411, 6.662]) {
    strip(x, -13.949, x !== 0.153)
  }
  for (const x of [-3.658, 2.724, 6.219]) for (const z of [-10.584, -6.869]) strip(x, z)
  for (const x of [-6.722, 3.296]) {
    for (const z of [-16.971, -20.128, -23.47, -26.717, -29.943, -33.289]) strip(x, z)
  }
  for (const z of [-23.63, -26.826, -30.024, -32.814]) strip(6.239, z, true)
  for (const z of [-17.067, -20.224, -29.074]) strip(-9.093, z, true)
  strip(2.319, -36.696, true)

  // Acoustic ceilings with recessed troffers over the enclosed meeting rooms.
  for (const [a, b, c, d] of [
    [conference.west, conference.east, -35.58, conference.south],
    [-11, -7.89, -12.68, -4.8],
    [4.36, 8, -21.58, -15.62],
    [-11, -7.82, -27.69, -21.55],
    [-11, -7.82, -35.58, -30.47],
    [-11, -0.667, -38.2, -35.58],
    [4.59, 8, -38.2, -34.39],
  ]) {
    const w = b - a,
      l = d - c
    const cols = Math.ceil(w / 0.645),
      rows = Math.ceil(l / 0.645)
    box(tile, (a + b) * 0.5, 2.864, (c + d) * 0.5, w, 0.123, l)
    for (let i = 0; i <= cols; i++) box(putty, a + (w * i) / cols, 2.791, (c + d) / 2, 0.017, 0.029, l)
    for (let j = 0; j <= rows; j++) box(putty, (a + b) / 2, 2.791, c + (l * j) / rows, w, 0.029, 0.017)
    for (let i = 1; i < cols - 1; i += 4)
      for (let j = 1; j < rows; j += 4) {
        const x = a + (w * (i + 1)) / cols,
          z = c + (l * (j + 0.5)) / rows
        box(silver, x, 2.771, z, (w * 2) / cols, 0.063, l / rows)
        box(led, x, 2.737, z, (w * 2) / cols - 0.066, 0.023, l / rows - 0.052)
      }
  }
}
