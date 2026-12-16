// The Dunnkirk Library, Suite 18, 430 E Kirkwood. A reconstruction from
// https://dunnkirklibrary.com/ and https://dunnkirklibrary.com/about/
// The first photograph below shows the doors, tables, lights and wall relief.
// https://dunnkirklibrary.com/wp-content/uploads/2024/07/The-Dunnkirk-Library-Bloomington-Indiana.webp
// https://dunnkirklibrary.com/wp-content/uploads/2024/07/Speak-easy-bar-Bloomington-The-Dunnkirk-Library.webp
// No photographic pixels or external assets are needed to enter the room.
import * as T from 'three/webgpu'
import { atlasContext } from './atlas'
import { attribute, materialColor, vec3 } from 'three/tsl'
import { add, box, material, rail, type Mat, type Point } from './builder'
import { randomSource } from './site'

const pi = Math.PI,
  floor = 3.55
const tables = [-14.86, -18.95, -21.145]
const tableX = 20.872
const stools = Array.from({ length: 7 }, (_, i) => -15.041 - i * 0.915)
const px = (x: number, y: number, z: number): Point => [x, y + floor, z]

export function onLibraryFloor(x: number, z: number): boolean {
  // Keep the east threshold continuous with the hallway. The moving leaf
  // belongs to the connecting corridor and has its own open/closed check.
  if (x >= 22.318 && x <= 22.65) return z > -17.36 && z < -16.24
  if (x < 17.292 || x >= 22.318 || z < -22.194 || z > -14.232) return false
  if (stools.some((v) => Math.hypot(x - 17.381, z - v) < 0.536)) return false
  for (const v of tables) {
    if (Math.abs(x - tableX) < 0.766 && Math.abs(z - v) < 0.825) return false
    for (const side of [-1, 1])
      if (Math.abs(x - tableX - side * 0.795) < 0.521 && Math.abs(z - v) < 0.551) return false
  }
  return true
}

type Rect = [number, number, number, number]
function sheet(w: number, h: number) {
  const c = document.createElement('canvas')
  return atlasContext(c, w, h)
}
// A warm fill on interior surfaces keeps the bar legible when the outdoor
// directional light is occluded. Vertex tint also controls the local pools
// of light on each chair, shelf and wood strip.
function finishSurface(color: number, fill: number, rough = 0.55, metal = 0, c?: CanvasRenderingContext2D) {
  const mat = material(color, '', rough, metal)
  mat.envMapIntensity = 0.114
  if (c) {
    mat.map = new T.CanvasTexture(c.canvas)
    mat.map.colorSpace = T.SRGBColorSpace
    mat.map.anisotropy = 8
    mat.map.wrapS = mat.map.wrapT = T.RepeatWrapping
  }
  mat.emissiveNode = materialColor.rgb
    .mul(attribute('color', 'vec3'))
    .mul(vec3(fill, fill * 0.79, fill * 0.574))
  return mat
}
function pool(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  rgb: string,
  alpha: number,
) {
  c.save()
  c.translate(x, y)
  c.scale(w, h)
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  g.addColorStop(0, 'rgba(' + rgb + ',' + alpha + ')')
  g.addColorStop(0.49, 'rgba(' + rgb + ',' + alpha * 0.38 + ')')
  g.addColorStop(1, 'rgba(' + rgb + ',0)')
  c.fillStyle = g
  c.fillRect(-1, -1, 2, 2)
  c.restore()
}
function timber(rng: () => number, boards = false) {
  const size = boards ? 1024 : 512,
    c = sheet(size, size)
  c.fillStyle = '#251513'
  c.fillRect(0, 0, size, size)
  const width = boards ? 32 : 512
  for (let x = 0; x < size; x += width) {
    const tone = boards ? 60 + rng() * 22 : 132
    let y = boards ? -rng() * 284 : 0
    while (y < size) {
      const h = boards ? 184 + rng() * 192 : size
      c.fillStyle = 'rgb(' + tone + ',' + tone * 0.598 + ',' + tone * 0.379 + ')'
      c.fillRect(x, y, width - (boards ? 1 : 0), h - (boards ? 1 : 0))
      for (let i = 0; i < width * 1.52; i++) {
        const u = x + width * rng()
        c.beginPath()
        c.moveTo(u, y)
        c.bezierCurveTo(u + rng() * 14 - 7, y + h * 0.38, u + rng() * 7 - 3.5, y + h * 0.78, u, y + h)
        c.strokeStyle = rng() < 0.48 ? '#ffb75324' : '#34140b39'
        c.lineWidth = 0.4 + 1.42 * rng()
        c.stroke()
      }
      y += h
    }
  }
  if (boards) {
    // UV (0,0) of this plane is the south-west corner. Bake the contact
    // shadows and the very broad ceiling reflections into the board finish.
    const u = (x: number) => ((x - 14.7) * 1024) / 7.95,
      v = (z: number) => ((z + 22.6) * 1024) / 8.95
    pool(c, 523, 511, 630, 646, '240,139,60', 0.15)
    pool(c, 246, 411, 169, 758, '224,58,15', 0.25)
    for (const z of stools) pool(c, u(17.381), v(z), 61, 54, '9,2,6', 0.87)
    for (const z of tables) {
      pool(c, u(tableX), v(z), 174, 104, '12,3,1', 0.82)
      for (const i of [-1, 0, 1]) pool(c, u(tableX + i * 0.795), v(z), 50, 48, '10,2,3', 0.83)
    }
    for (const x of [0, 1024]) pool(c, x, 512, 171, 1331, '12,1,1', 0.736)
    for (const z of [0, 1024]) pool(c, 512, z, 1038, 116, '15,4,3', 0.819)
  }
  return finishSurface(0xffffff, boards ? 0.31 : 0.42, boards ? 0.34 : 0.405, 0, c)
}
function art(rng: () => number) {
  const c = sheet(2048, 2048)
  const gold = '#e6bd75',
    cream = '#f7e1b7'
  function fill(ink: string, ...r: Rect) {
    c.fillStyle = ink
    c.fillRect(...r)
  }
  function text(s: string, x: number, y: number, font: string, w: number, color = gold) {
    c.save()
    c.fillStyle = color
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = font
    c.translate(x, y)
    c.scale(w / Math.max(1, c.measureText(s).width), 1)
    c.fillText(s, 0, 0)
    c.restore()
  }
  // The glass and two stacked volumes are redrawn as a little brass sign.
  const crest: Rect = [4, 5, 618, 496]
  fill('#231412', ...crest)
  c.strokeStyle = gold
  c.lineWidth = 6
  c.strokeRect(17, 17, 592, 468)
  c.lineWidth = 2
  c.strokeRect(26, 27, 574, 447)
  text('The', 164, 171, 'bold 169px Georgia,serif', 229)
  text('Library', 318, 369, 'bold 174px Georgia,serif', 505)
  c.strokeStyle = gold
  c.lineWidth = 8
  c.lineJoin = c.lineCap = 'round'
  c.stroke(
    new Path2D(
      'M332 74 L466 74 L399 151 Z M399 151 V224 M375 225 H423 M441 52 L393 111 M317 233 H436 Q466 252 436 270 H314 Q338 251 317 233 M460 116 L502 102 L550 250 L509 264 Z M473 144 L511 131 M501 235 L540 223',
    ),
  )
  c.beginPath()
  c.arc(414, 89, 11, 0, 2 * pi)
  c.stroke()
  fill(gold, 311, 270, 240, 36)
  text('D U N N K I R K', 431, 288, 'bold 28px Georgia', 202, '#321d11')
  const menu: Rect = [634, 5, 338, 497]
  fill('#f1d5a9', ...menu)
  c.lineWidth = 2
  c.strokeStyle = '#854122'
  c.strokeRect(645, 18, 317, 468)
  text('The Library', 803, 67, 'italic bold 52px Georgia', 248, '#421a1e')
  fill('#985833', 686, 98, 234, 3)
  for (const [j, s] of [
    'TRUE CLASSICS',
    'MODERN CLASSICS',
    'ISLAND INSPIRED',
    'LITERARY LIBATIONS',
    'SMOKED AND SPECIAL',
  ].entries()) {
    text(s, 803, 143 + j * 68, 'bold 18px Georgia', 201, '#481b19')
    for (let k = 0; k < 2; k++) fill('#ab7859', 699, 163 + j * 68 + k * 6, 205 - rng() * 63, 2)
  }
  // Gilt spines with red backlighting. The rows are offset and broken up
  // into sections by dimensional book covers and cabinet posts.
  const books: Rect[] = []
  for (let j = 0; j < 4; j++) {
    const y = 527 + 184 * j
    books.push([6, y, 2032, 173])
    fill('#1d0d0e', 6, y, 2032, 173)
    let x = 7
    while (x < 2025) {
      const h = 111 + rng() * 61,
        w = Math.min(2040 - x, 13 + rng() * 34),
        top = y + 171 - h
      const color = ['#844523', '#6d2924', '#4c1821', '#713724', '#394532', '#43302b', '#24302d', '#8a3b2d'][
        Math.floor(rng() * 8)
      ]
      fill(color, x, top, w - 2, h)
      fill('#150d0b59', x, top, 4, h)
      fill('#f7d39251', x + w - 7, top, 3, h)
      for (const v of [7, 11, h - 23, h - 20, h - 5]) fill('#efc27895', x + 2, top + v, w - 6, 1.3)
      if (w > 19) {
        fill('#2512147a', x + 3, top + 24, w - 8, 39)
        for (let k = 0; k < 4; k++)
          fill('#dfb373b1', x + 5, top + 31 + k * 5, w * (0.44 + 0.28 * rng()), 1.84)
      }
      x += w
    }
    if (j === 0) for (let k = 0; k < 8; k++) pool(c, 96 + k * 260, y + 165, 241, 154, '255,27,9', 0.928)
  }
  // One row of cylinder wraps. Color and label are varied independently
  // of the modeled glass shoulder, neck, cap, and stepped illuminated plinth.
  const wraps: Rect[] = []
  for (let i = 0; i < 8; i++) {
    const x = 983 + (i % 4) * 265,
      y = 7 + Math.floor(i / 4) * 251
    const r: Rect = [x, y, 258, 243]
    wraps.push(r)
    fill(['#be6721', '#6a2714', '#a3966a', '#1f4b43', '#8b3227', '#252024', '#e1921f', '#b5b4a2'][i], ...r)
    for (let j = 0; j < 3; j++) pool(c, x + 52 + j * 81, y + 216, 33, 229, '255,160,46', 0.486)
    const label = i % 3 ? '#ecd1a0' : '#341d1d',
      ink = i % 3 ? '#321c15' : '#e8bd85'
    for (const center of [x + 56, x + 184]) {
      fill(label, center - 47, y + 76, 94, 129)
      fill(ink, center - 44, y + 83, 88, 2)
      fill(ink, center - 44, y + 191, 88, 2)
      text(
        ['RYE', 'GIN', 'No. 2', 'DRY', 'BITTERS', 'PORT', 'MALT', 'BRUT'][i],
        center,
        y + 123,
        'bold 22px Georgia',
        74,
        ink,
      )
      for (let j = 0; j < 4; j++) fill(ink, center - 25, y + 145 + j * 7, 50, 1)
    }
    for (const u of [17, 86, 142, 217]) fill('#fff3cb56', x + u, y, 5, 243)
  }
  // A darkened mirror plate with the opposite stack wall and the lamp
  // reflections. The two transparent glints lie on the table top.
  const mirror: Rect = [8, 1275, 1438, 752]
  fill('#180e10', ...mirror)
  for (let j = 0; j < 26; j++)
    for (let i = -1; i < 9; i++) {
      fill(rng() < 0.42 ? '#361d15' : '#271510', 12 + i * 173 + (j % 2) * 77, 1279 + j * 28, 171, 26)
    }
  for (let i = 0; i < 145; i++) {
    const x = 13 + rng() * 1420,
      y = 1742 + rng() * 244
    fill(rng() < 0.45 ? '#7d3221' : '#562619', x, y, 16, 75)
    fill('#844e2c', x + 5, y - 26, 7, 35)
  }
  for (let i = 0; i < 15; i++) {
    const x = 44 + i * 95,
      y = 1377 + 89 * rng()
    fill('#100b0a', x, 1277, 3, y - 1277)
    pool(c, x, y, 79, 99, '246,144,52', 0.351)
    pool(c, x, y, 23, 42, '255,188,79', 0.938)
  }
  const glass: Rect = [1474, 1284, 562, 726]
  fill('#3b221b', ...glass)
  for (let i = 0; i < 21; i++) fill('#d651222b', 1483 + i * 8, 1287, 4, 711)
  pool(c, 1760, 1680, 247, 259, '239,144,32', 0.359)
  pool(c, 1743, 1722, 61, 119, '255,195,61', 0.339)
  for (let j = 0; j < 7; j++) pool(c, 1531 + j * 44, 1319 + 33 * rng(), 10, 19, '237,177,106', 0.574)
  const mat = finishSurface(0xffffff, 0.692, 0.481, 0, c)
  function face(g: T.BufferGeometry, r: Rect, p: Point, t = 1) {
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, (r[0] + uv.getX(i) * r[2]) / 2048, 1 - (r[1] + (1 - uv.getY(i)) * r[3]) / 2048)
    add(g, mat, p, t, 1, false)
  }
  function print(r: Rect, x: number, y: number, z: number, w: number, h: number, yaw = 0, t = 1) {
    face(new T.PlaneGeometry(w, h).rotateY(yaw), r, px(x, y, z), t)
  }
  function flat(r: Rect, x: number, y: number, z: number, w: number, h: number, yaw = 0, t = 1) {
    face(new T.PlaneGeometry(w, h).rotateX(-pi / 2).rotateY(yaw), r, px(x, y, z), t)
  }
  return { crest, menu, books, mirror, glass, wraps, print, flat, face }
}

export function dunnkirkLibrary() {
  const rng = randomSource(43018)
  const atlas = art(rng)
  const wood = timber(rng),
    planks = timber(rng, true)
  const iron = finishSurface(0x302426, 0.174, 0.42, 0.617)
  const ochre = finishSurface(0xffa535, 1.999, 0.222, 0.183)
  const filament = finishSurface(0xffc275, 6.137, 0.187)
  const brass = finishSurface(0xcf9042, 0.403, 0.251, 0.668)
  const cherry = finishSurface(0x971622, 0.38, 0.382, 0.086)
  const teal = finishSurface(0x548787, 0.63, 0.583, 0.154)
  const ivory = finishSurface(0xe6d1ac, 0.484, 0.677)
  const shade = finishSurface(0x241818, 0.183, 0.95)
  const crystal = finishSurface(0xf4d6a3, 0.203, 0.089, 0.31)
  crystal.opacity = 0.235
  crystal.transparent = true
  crystal.depthWrite = false
  const led = finishSurface(0xff2812, 2.753, 0.359)
  const stone = finishSurface(0x7e4434, 0.378, 0.21, 0.175)
  const cube = (
    mat: Mat,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    t = 1,
    spin = 0,
    bevel = 0,
  ) => box(mat, ...px(x, y, z), w, h, d, bevel, t, spin, 1.21)
  function column(mat: Mat, x: number, y: number, z: number, r: number, h: number, top = r, n = 10, t = 1) {
    rail(mat, px(x, y, z), px(x, y + h, z), r, top, n, t)
  }
  function line(mat: Mat, a: Point, b: Point, r: number, n = 6, t = 1) {
    rail(mat, px(...a), px(...b), r, r, n, t)
  }
  function ring(mat: Mat, x: number, y: number, z: number, r: number, tube: number, n = 18) {
    add(new T.TorusGeometry(r, tube, 4, n).rotateX(pi / 2), mat, px(x, y, z))
  }
  function orb(mat: Mat, x: number, y: number, z: number, r: number, h = r, t = 1) {
    add(new T.SphereGeometry(r, 10, 7).scale(1, h / r, 1), mat, px(x, y, z), t)
  }
  // Floor and envelope. The sole opening on the east wall has no threshold
  // or projecting trim inside its 1.6 m clear span.
  add(new T.PlaneGeometry(7.95, 8.95).rotateX(-pi / 2), planks, px(18.675, 0.007, -18.125), 1, 1, false)
  cube(shade, 18.675, 3.043, -18.125, 7.95, 0.106, 8.95, 0.649)
  cube(shade, 14.755, 1.496, -18.125, 0.11, 2.992, 8.95)
  for (const z of [-22.545, -13.705]) cube(shade, 18.675, 1.496, z, 7.95, 2.992, 0.11)
  for (const [a, b] of [
    [-22.6, -17.6],
    [-16, -13.65],
  ]) {
    cube(shade, 22.604, 1.495, (a + b) / 2, 0.092, 2.99, b - a)
    cube(wood, 22.489, 0.079, (a + b) / 2, 0.067, 0.157, b - a, 0.652)
    for (let j = 0; j < 25; j++) {
      const y = 0.088 + j * 0.116
      let z = a + 0.012
      while (z < b - 0.04) {
        let len = 0.27 + 0.62 * rng()
        if (z + len + 0.171 > b) len = b - z - 0.006
        const t = 0.39 + 0.47 * rng() + 0.69 * Math.exp(-((z + 20) ** 2) / 3.34 - (y - 2.65) ** 2 / 1.551)
        cube(wood, 22.557 - rng() * 0.044, y, z + len * 0.5, 0.106, 0.111, len - 0.006, t)
        z += len
      }
    }
  }
  cube(shade, 22.606, 2.68, -16.8, 0.088, 0.62, 1.6)
  cube(wood, 22.547, 2.413, -16.8, 0.149, 0.086, 1.784)
  for (const z of [-17.661, -15.939]) cube(wood, 22.545, 1.176, z, 0.179, 2.352, 0.114)
  // Cove trim, paint-black ceiling tracks, warm pin spots.
  for (const x of [15.142, 17.121, 19.451, 22.243]) cube(iron, x, 2.949, -18.131, 0.092, 0.086, 8.734)
  for (let j = 0; j < 5; j++) {
    const z = -14.619 - j * 1.713
    cube(iron, 18.654, 2.962, z, 7.612, 0.051, 0.081)
    for (const x of [15.669, 19.451, 21.952]) {
      column(iron, x, 2.826, z, 0.062, 0.112)
      column(filament, x, 2.816, z, 0.042, 0.014, 0.042, 9, 0.596)
    }
  }
  cube(wood, 18.621, 0.083, -22.432, 7.651, 0.161, 0.115, 0.804)
  // The two antique doors are decor. One has pale folding leaves, the
  // other distressed teal stiles under a pointed, glazed Gothic transom.
  function field(x: number, y: number, z: number, w: number, h: number, mat: Mat, t = 1) {
    cube(mat, x, y, z, w, h, 0.044, 0.67 * t)
    for (const s of [-1, 1]) {
      cube(mat, x + s * w * 0.495, y, z + 0.034, 0.048, h + 0.058, 0.071, t)
      cube(mat, x, y + s * h * 0.495, z + 0.034, w, 0.052, 0.069, t)
      cube(mat, x + s * (w * 0.5 - 0.042), y, z + 0.041, 0.014, h - 0.061, 0.053, 1.32 * t)
    }
  }
  for (const [x, finish, h] of [
    [18.287, ivory, 2.459],
    [20.616, teal, 2.089],
  ] as const) {
    cube(wood, x, h * 0.5 + 0.012, -22.382, 1.391, h + 0.029, 0.174, 0.477)
    for (const s of [-1, 1]) {
      const d = x + s * 0.328
      cube(finish, d, h * 0.5 + 0.017, -22.286, 0.647, h, 0.052, 0.945)
      field(d, h * 0.267, -22.244, 0.476, h * 0.413, finish)
      field(d, h * 0.755, -22.244, 0.476, h * 0.394, finish)
      cube(finish, x + s * 0.684, h * 0.5, -22.253, 0.09, h + 0.062, 0.217, 1.029)
      for (const y of [0.269, h * 0.861]) cube(brass, x + s * 0.578, y, -22.108, 0.114, 0.035, 0.024)
      orb(brass, x + s * 0.089, h * 0.512, -22.109, 0.037)
    }
    cube(finish, x, h + 0.02, -22.232, 1.457, 0.118, 0.194, 1.226)
    for (let j = 0; j < 47; j++) {
      const side = rng() > 0.5 ? 1 : -1
      cube(
        wood,
        x + side * (0.636 + rng() * 0.073),
        0.156 + (h - 0.238) * rng(),
        -22.137,
        0.009 + rng() * 0.015,
        0.022 + rng() * 0.124,
        0.009,
        0.724,
      )
    }
  }
  const arched = 20.616
  const shape = new T.Shape()
  shape.moveTo(-0.698, 0)
  shape.quadraticCurveTo(-0.626, 0.513, 0, 0.773)
  shape.quadraticCurveTo(0.626, 0.513, 0.698, 0)
  shape.closePath()
  add(new T.ExtrudeGeometry(shape, { depth: 0.11, bevelEnabled: false }), iron, px(arched, 2.143, -22.349))
  for (const s of [-1, 1]) {
    const c = new T.QuadraticBezierCurve3(
      new T.Vector3(...px(arched + s * 0.689, 2.124, -22.132)),
      new T.Vector3(...px(arched + s * 0.627, 2.655, -22.132)),
      new T.Vector3(...px(arched, 2.916, -22.132)),
    )
    add(new T.TubeGeometry(c, 14, 0.059, 8, false), teal, [0, 0, 0], 1.312)
    c.v0.x += s * 0.048
    c.v1.x += s * 0.062
    c.v2.y += 0.058
    c.updateArcLengths()
    add(new T.TubeGeometry(c, 14, 0.021, 6, false), brass)
    line(teal, [arched, 2.412, -22.139], [arched + s * 0.319, 2.727, -22.139], 0.039)
  }
  cube(teal, arched, 2.405, -22.142, 1.218, 0.069, 0.081, 1.138)
  cube(teal, arched, 2.269, -22.139, 0.061, 0.287, 0.078)
  cube(teal, arched, 2.696, -22.137, 0.056, 0.379, 0.073)

  // Walnut return and library stacks behind the guest as they turn from
  // the hall. Its small martini-and-books brass plate faces into the room.
  for (let i = 0; i < 3; i++) {
    const x = 17.222 + i * 1.899
    cube(wood, x, 1.436, -13.897, 1.894, 2.851, 0.252, 0.483)
    for (let j = 0; j < 7; j++) {
      const y = 0.36 + 0.339 * j
      cube(wood, x, y, -13.997, 1.923, 0.047, 0.276, 1.123)
      if (i !== 1 || j === 0 || j > 4)
        atlas.print(
          atlas.books[((i + j) % 3) + 1],
          x,
          y + 0.172,
          -14.051,
          1.809,
          0.307,
          pi,
          0.623 + rng() * 0.211,
        )
    }
    for (const s of [-1, 1]) cube(wood, x + s * 0.913, 1.418, -14.061, 0.081, 2.803, 0.17, 0.981)
    cube(wood, x, 2.806, -14.006, 1.921, 0.164, 0.32, 1.067)
    cube(wood, x, 0.142, -14.019, 1.931, 0.232, 0.253, 0.588)
  }
  cube(brass, 19.121, 1.365, -14.128, 1.746, 1.366, 0.033)
  atlas.print(atlas.crest, 19.121, 1.365, -14.152, 1.702, 1.341, pi, 1.246)

  // Counter with paneled end, brass kick rail, tap towers and polished ledge.
  cube(wood, 16.481, 0.513, -17.985, 0.676, 1.03, 6.962, 0.737)
  cube(wood, 16.624, 1.079, -17.985, 0.893, 0.112, 7.095, 1.076, 0, 0.019)
  cube(stone, 16.644, 1.14, -17.985, 0.781, 0.023, 7.028)
  cube(brass, 17.062, 1.069, -17.985, 0.017, 0.027, 7.061)
  for (let j = 0; j < 8; j++) {
    const z = -14.979 - j * 0.856
    cube(wood, 16.827, 0.558, z, 0.049, 0.791, 0.721, 0.706)
    for (const s of [-1, 1]) {
      cube(wood, 16.864, 0.554, z + s * 0.357, 0.069, 0.819, 0.033, 0.934)
      cube(wood, 16.863, 0.557 + s * 0.398, z, 0.051, 0.031, 0.712, 1.031)
    }
    line(brass, [16.869, 0.194, z], [17.004, 0.194, z], 0.019)
  }
  line(brass, [17.006, 0.193, -14.598], [17.006, 0.193, -21.371], 0.029, 10)
  for (const z of [-15.942, -19.267]) {
    cube(iron, 16.579, 1.158, z, 0.417, 0.022, 0.918)
    for (let j = 0; j < 18; j++) cube(brass, 16.581, 1.173, z - 0.412 + j * 0.048, 0.388, 0.009, 0.012)
    column(brass, 16.318, 1.162, z, 0.036, 0.292)
    line(brass, [16.318, 1.452, z], [16.443, 1.452, z], 0.029)
    column(brass, 16.443, 1.398, z, 0.018, 0.065)
    column(iron, 16.378, 1.448, z, 0.012, 0.111, 0.024)
  }
  // Mirror, stepped spirit shelves and the two tall red-lit display cases.
  const back = -17.969
  cube(wood, 15.042, 0.507, back, 0.464, 1.002, 7.573, 0.599)
  cube(brass, 14.911, 1.862, back, 0.156, 1.872, 4.76)
  atlas.print(atlas.mirror, 15.003, 1.86, back, 4.688, 1.733, pi / 2, 0.829)
  for (const z of [-15.563, -20.373]) {
    cube(wood, 14.993, 1.891, z, 0.202, 1.869, 0.099, 1.266)
    for (let i = 0; i < 21; i++) orb(brass, 15.101, 1.031 + i * 0.083, z, 0.021, 0.031)
  }
  for (const z of [-14.967, -20.966]) {
    cube(cherry, 14.947, 1.789, z, 0.152, 1.691, 1.057, 0.637)
    for (const s of [-1, 1]) cube(wood, 15.125, 1.777, z + s * 0.498, 0.423, 1.792, 0.083, 0.781)
    for (let i = 0; i < 4; i++) {
      const y = 1.01 + i * 0.388
      cube(wood, 15.142, y, z, 0.452, 0.052, 1.017, 0.794)
      cube(led, 15.18, y + 0.042, z, 0.147, 0.014, 0.927, 0.62)
    }
  }
  // Bottles have rounded glass shoulders, differently sized caps and
  // cylinder-wrapped labels. Their variation is deterministic per row.
  function bottle(x: number, y: number, z: number, light: number) {
    const h = 0.244 + rng() * 0.094,
      r = 0.034 + rng() * 0.019
    const neck = h * (0.708 + rng() * 0.076)
    const q = Math.floor(rng() * 8)
    const profile = [
      [0.001, 0],
      [r, 0],
      [r * 0.99, neck * 0.87],
      [r * 0.895, neck * 0.968],
      [r * 0.388, neck + 0.012],
      [r * 0.366, h],
    ].map(([u, v]) => new T.Vector2(u, v))
    const g = new T.LatheGeometry(profile, 9).rotateY(rng() * 1.77)
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setY(i, g.attributes.position.getY(i) / h)
    atlas.face(g, atlas.wraps[q], px(x, y, z), light)
    column(q % 3 === 0 ? brass : iron, x, y + h - 0.014, z, r * 0.45, 0.024, r * 0.45, 7)
    if (q % 3 === 0) line(ivory, [x + r, y + 0.026, z], [x + r, y + neck * 0.819, z], 0.0017, 4, 0.671)
  }
  for (let i = 0; i < 3; i++) {
    const x = 15.365 - 0.122 * i,
      y = 1.028 + 0.121 * i
    cube(wood, x, y - 0.045, back, 0.124, 0.089, 4.687, 0.693)
    cube(ochre, x, y + 0.006, back, 0.126, 0.013, 4.631, 0.714)
    for (let j = 0; j < 33; j++)
      bottle(x, y + 0.014, back + (j - 16) * 0.139 + 0.014 * rng(), 0.87 + rng() * 0.561)
  }
  for (const z of [-14.967, -20.966])
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 5; j++) bottle(15.149, 1.059 + i * 0.388, z + (j - 2) * 0.14, 0.953)
  // Rows of books above the bar. A concealed strip lights the spines from below.
  cube(wood, 15.97, 2.862, back, 0.244, 0.247, 7.037, 0.72)
  for (let i = 0; i < 2; i++) {
    const z = -16.226 - i * 3.477
    atlas.print(atlas.books[0], 16.104, 2.723, z, 3.477, 0.319, pi / 2, 1.761)
    for (let j = 0; j < 18; j++) {
      const h = 0.214 + rng() * 0.091
      cube(cherry, 16.111, 2.572 + h * 0.5, z - 1.661 + j * 0.193, 0.019, h, 0.051, 0.754 + rng() * 1.28)
    }
  }
  cube(wood, 16.005, 2.546, back, 0.322, 0.069, 7.063, 1.482)
  cube(led, 16.136, 2.589, back, 0.019, 0.016, 7.006, 0.687)
  for (const z of [-14.48, -21.46]) cube(wood, 15.98, 1.471, z, 0.167, 2.947, 0.191, 0.68)
  // In the photographs, the pendant lamps mix tubes, pears and globes.
  // Silhouettes, glass jackets and coils are separate rather than a row of dots.
  const bloom = sheet(128, 128)
  pool(bloom, 64, 64, 64, 64, '255,163,46', 0.358)
  const fire = finishSurface(0xffffff, 1.936, 0.562, 0, bloom)
  fire.transparent = true
  fire.depthWrite = false
  fire.blending = T.AdditiveBlending
  fire.side = T.DoubleSide
  function glow(x: number, y: number, z: number, r: number, yaw: number) {
    const g = new T.PlaneGeometry(r, r).rotateY(yaw)
    add(g, fire, px(x, y, z), 1, 1, false)
  }
  function pendant(x: number, z: number, h: number, type: number) {
    column(iron, x, h, z, 0.005, 2.955 - h, 0.005, 5)
    column(brass, x, h - 0.056, z, 0.023, 0.066, 0.024, 9, 0.764)
    const tube = type === 0,
      r = tube ? 0.042 : type === 1 ? 0.084 : 0.067
    const s = tube ? 0.142 : 0.093
    const y = h - 0.044 - s
    if (type === 1) {
      const outline = [
        [0.001, -0.098],
        [r * 0.8, -0.071],
        [r, -0.026],
        [r * 0.939, 0.017],
        [r * 0.48, 0.084],
        [r * 0.246, 0.097],
      ]
      const g = new T.LatheGeometry(
        outline.map((p) => new T.Vector2(p[0], p[1])),
        12,
      )
      add(g, crystal, px(x, y, z))
    } else orb(crystal, x, y, z, r, s)
    line(brass, [x, y - s * 0.64, z], [x, h - 0.046, z], 0.003)
    let last: Point = [x, y - s * 0.643, z]
    const turns = tube ? 4 : 3
    for (let j = 1; j <= turns * 6; j++) {
      const a = (j * pi) / 3
      const next: Point = [
        x + Math.cos(a) * r * 0.356,
        y + s * (j / (turns * 6) - 0.5) * 1.24,
        z + Math.sin(a) * r * 0.356,
      ]
      line(filament, last, next, 0.0037, 4)
      last = next
    }
    glow(x + 0.018, y, z, 0.401, pi / 2)
  }
  for (let i = 0; i < 17; i++)
    pendant(15.68 + 0.336 * rng(), -14.896 - i * 0.387, 2.325 + rng() * 0.214, i % 3)
  // Crystal chandeliers over the two table bays. The drop heights stay well
  // above a standing visitor, even below the lowest bead.
  for (const z of [-15.318, -20.077]) {
    const x = 20.321,
      y = 2.507
    column(brass, x, y, z, 0.012, 0.478)
    column(iron, x, 2.903, z, 0.127, 0.038, 0.083)
    column(ochre, x, y - 0.091, z, 0.228, 0.099, 0.204, 24, 0.729)
    for (const h of [y + 0.018, y - 0.135]) ring(brass, x, h, z, 0.282, 0.016, 32)
    for (let j = 0; j < 25; j++) {
      const ang = (j * 2 * pi) / 25
      const u = x + 0.277 * Math.cos(ang),
        v = z + 0.277 * Math.sin(ang)
      line(j % 2 ? ivory : filament, [u, y + 0.014, v], [u, y - 0.142, v], 0.008, 5)
      if (j % 2) continue
      const h = y - 0.157 - rng() * 0.065
      line(brass, [u, y - 0.133, v], [u, h, v], 0.003, 4)
      add(new T.OctahedronGeometry(0.015).scale(1, 2.17, 1), ivory, px(u, h, v), 1.669)
    }
    for (const r of [0.123, 0.174]) ring(ochre, x, y - 0.154, z, r, 0.012, 24)
    orb(filament, x, y - 0.167, z, 0.045, 0.079)
    glow(x, y - 0.18, z, 0.752, 0)
    glow(x, y - 0.18, z, 0.752, pi / 2)
  }
  function chair(x: number, z: number, side: number, seat: number) {
    const back = x + side * 0.224
    for (const a of [-1, 1])
      for (const k of [-1, 1]) {
        const bx = x + a * 0.219,
          bz = z + k * 0.212
        line(iron, [bx, 0.013, bz], [x + a * 0.173, seat, z + k * 0.185], 0.019, 6)
        column(brass, bx, 0.011, bz, 0.027, 0.029, 0.026, 7, 0.523)
        if (a === side)
          line(iron, [x + a * 0.173, seat - 0.042, z + k * 0.185], [back, seat + 0.373, z + k * 0.183], 0.023)
      }
    for (const k of [-1, 1]) {
      line(iron, [x + k * 0.204, 0.245, z - 0.199], [x + k * 0.204, 0.245, z + 0.199], 0.013)
      line(iron, [x - 0.204, 0.245, z + k * 0.199], [x + 0.204, 0.245, z + k * 0.199], 0.013)
    }
    cube(iron, x, seat - 0.042, z, 0.439, 0.052, 0.436)
    cube(wood, x, seat, z, 0.472, 0.065, 0.467, 1.047 + rng() * 0.31, 0, 0.017)
    const g = new T.BoxGeometry(0.054, 0.177, 0.492).rotateZ(-side * 0.076)
    add(g, wood, px(back, seat + 0.353, z), 1.511, 0.613)
    for (const k of [-1, 1]) orb(brass, back + side * 0.031, seat + 0.354, z + k * 0.182, 0.009)
  }
  for (const z of stools) chair(17.381, z, 1, 0.779)
  function candle(x: number, y: number, z: number) {
    column(brass, x, y, z, 0.052, 0.021, 0.049, 14)
    column(ochre, x, y + 0.021, z, 0.042, 0.086, 0.054, 14, 0.61)
    for (let j = 0; j < 9; j++) {
      const a = (j * pi * 2) / 9,
        dx = Math.cos(a),
        dz = Math.sin(a)
      line(
        brass,
        [x + dx * 0.043, y + 0.024, z + dz * 0.043],
        [x + dx * 0.055, y + 0.111, z + dz * 0.055],
        0.002,
        4,
        1.283,
      )
    }
    ring(brass, x, y + 0.108, z, 0.055, 0.004)
    orb(filament, x, y + 0.119, z, 0.013, 0.032)
    glow(x, y + 0.117, z, 0.292, pi / 4)
  }
  function drink(x: number, y: number, z: number, stemmed: boolean) {
    const h = y + (stemmed ? 0.117 : 0.011)
    cube(iron, x, y + 0.004, z, 0.146, 0.007, 0.146, 0.743, 0.198)
    if (stemmed) {
      column(crystal, x, y + 0.009, z, 0.042, 0.008)
      column(ivory, x, y + 0.011, z, 0.003, 0.114, 0.003, 6)
    }
    column(crystal, x, h, z, stemmed ? 0.011 : 0.038, 0.089, stemmed ? 0.063 : 0.041, 15)
    column(
      stemmed ? cherry : ochre,
      x,
      h + 0.014,
      z,
      stemmed ? 0.018 : 0.037,
      0.056,
      stemmed ? 0.05 : 0.038,
      14,
      stemmed ? 0.937 : 0.29,
    )
    ring(ivory, x, h + 0.088, z, stemmed ? 0.063 : 0.042, 0.0016)
    if (stemmed) {
      line(brass, [x - 0.059, h + 0.095, z - 0.008], [x + 0.062, h + 0.112, z + 0.014], 0.0017, 4)
      orb(cherry, x + 0.033, h + 0.105, z + 0.011, 0.013)
    } else {
      cube(ivory, x + 0.009, h + 0.073, z, 0.039, 0.022, 0.034, 0.773, 0.753, 0.005)
      rail(ochre, px(x - 0.038, h + 0.09, z), px(x - 0.044, h + 0.09, z), 0.024, 0.024, 11, 0.752)
    }
  }
  for (const [i, z] of tables.entries()) {
    const h = 1.027,
      x = tableX
    for (const s of [-1, 1]) {
      chair(x + s * 0.795, z, s, 0.692)
      for (const k of [-1, 1]) {
        cube(wood, x + s * 0.369, 0.492, z + k * 0.417, 0.078, 0.961, 0.081, 0.717)
        cube(brass, x + s * 0.369, 0.062, z + k * 0.417, 0.084, 0.107, 0.087, 0.764)
      }
      cube(wood, x + s * 0.443, 0.909, z, 0.074, 0.171, 1.119, 0.938)
      cube(wood, x, 0.909, z + s * 0.509, 0.968, 0.171, 0.072, 0.827)
    }
    cube(wood, x, h - 0.045, z, 1.061, 0.092, 1.18, 1.292, 0, 0.013)
    cube(brass, x, h + 0.002, z, 0.959, 0.009, 1.084, 0.926)
    atlas.flat(atlas.glass, x, h + 0.011, z, 0.934, 1.061, 0, 0.764)
    cube(crystal, x, h + 0.015, z, 0.938, 0.006, 1.061)
    candle(x, h + 0.019, z)
    if (i !== 1) atlas.flat(atlas.menu, x + 0.273, h + 0.022, z - 0.211, 0.194, 0.277, 0.133)
    if (i > 0) drink(x - 0.279, h + 0.024, z + 0.187, i === 1)
  }
  for (const z of [-16.55, -19.899, -20.921]) {
    candle(16.903, 1.158, z)
    atlas.flat(atlas.menu, 16.776, 1.155, z - 0.258, 0.171, 0.254, -pi * 0.5)
    drink(16.808, 1.154, z + 0.214, z === -19.899)
  }
  // A small bowl and a loose pile of citrus at the end of the bar.
  column(crystal, 16.556, 1.152, -21.22, 0.093, 0.082, 0.179, 22)
  for (let j = 0; j < 12; j++) {
    const t = j * 2.39996,
      r = 0.131 * Math.sqrt(j / 12)
    orb(
      j % 3 === 0 ? ivory : ochre,
      16.556 + r * Math.cos(t),
      1.342 - 0.858 * r,
      -21.22 + r * Math.sin(t),
      0.044,
      0.041,
      j % 3 === 0 ? 0.681 : 0.529,
    )
  }
}
