import { atlasContext } from './atlas'
// Upstairs Pub. Local coordinates face the patio from the street. The deck is at 3.55 m.
import { pubInterior } from './pubInterior'
import * as T from 'three/webgpu'
import { materialColor } from 'three/tsl'
import { add, box, m, material, rail, type Mat, type Point } from './builder'
import { randomSource } from './site'

const pi = Math.PI
type Rect = [number, number, number, number]
function canvas(w: number, h: number) {
  const sheet = document.createElement('canvas')
  return atlasContext(sheet, w, h)
}
function painted(c: CanvasRenderingContext2D, rough = 0.79) {
  const mat = material(0xffffff, '', rough)
  const t = new T.CanvasTexture(c.canvas)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 8
  t.wrapS = t.wrapT = T.RepeatWrapping
  mat.map = t
  return mat
}

// The two exposed roof pitches have staggered asphalt tabs. The grain is built
// in plank space to follow the uprights, diagonal rafters and header timbers.
function finishes(rng: () => number) {
  const shingles = canvas(512, 512),
    lumber = canvas(256, 512)
  shingles.fillStyle = '#242222'
  shingles.fillRect(0, 0, 512, 512)
  for (let j = 0; j < 16; j++) {
    for (let i = -1; i < 8; i++) {
      const x = i * 64 + (j % 2) * 32,
        y = j * 32,
        k = 66 + Math.floor(rng() * 17)
      shingles.fillStyle = 'rgb(' + k + ',' + (k - 1) + ',' + (k + 1) + ')'
      shingles.fillRect(x, y + 2, 63, 30)
      shingles.fillStyle = '#a39a92'
      shingles.fillRect(x, y + 31, 63, 1)
      shingles.fillStyle = 'rgba(0,0,0,.17)'
      shingles.fillRect(x, y + 1, 63, 5)
    }
  }
  const flecks = shingles.getImageData(0, 0, 512, 512)
  for (let i = 0; i < flecks.data.length; i += 4) {
    const v = (rng() - 0.5) * 38
    for (let j = 0; j < 3; j++) flecks.data[i + j] += v
  }
  shingles.putImageData(flecks, 0, 0)
  const pixels = lumber.createImageData(256, 512)
  const band = Array.from({ length: 256 }, () => rng() * 26 - 13)
  for (let y = 0; y < 512; y++) {
    for (let x = 0; x < 256; x++) {
      const i = (y * 256 + x) * 4
      const u = x + 0.9 * Math.sin((pi * y) / 128 + x * 0.031) + 0.7 * Math.sin((pi * y) / 64 + x * 0.038)
      const v =
        band[Math.floor(u) & 255] + (rng() - 0.5) * 23 + 7 * Math.sin(u * 0.413) + 5 * Math.cos(u * 1.62)
      pixels.data[i] = 179 + v
      pixels.data[i + 1] = 111 + v
      pixels.data[i + 2] = 63 + v * 0.78
      pixels.data[i + 3] = 255
    }
  }
  lumber.putImageData(pixels, 0, 0)
  return { roof: painted(shingles), wood: painted(lumber, 0.66) }
}

// One atlas for the two pub signs, bar screens, small neon panels and the bottle shelf.
export function artwork(rng: () => number) {
  const c = canvas(2048, 1024)
  const fill = (color: string, x: number, y: number, w: number, h: number) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  function words(text: string, x: number, y: number, font: string, w: number, color = '#fffaf3') {
    c.fillStyle = color
    c.font = font
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.save()
    c.translate(x, y)
    c.scale(w / c.measureText(text).width, 1)
    c.fillText(text, 0, 0)
    c.restore()
  }
  const main: Rect = [0, 0, 2048, 208]
  fill('#fffbf1', ...main)
  for (const y of [10, 190]) fill('#17151b', 0, y, 2048, 8)
  words('THE UPSTAIRS PUB', 1024, 109, 'bold 164px Georgia, serif', 1970, '#1c1519')

  const badge: Rect = [8, 224, 512, 512]
  c.save()
  c.translate(264, 480)
  c.beginPath()
  c.arc(0, 0, 255, 0, pi * 2)
  const fade = c.createRadialGradient(0, -120, 24, 20, -24, 295)
  fade.addColorStop(0, '#ef3940')
  fade.addColorStop(1, '#b31326')
  c.fillStyle = fade
  c.fill()
  c.scale(2.21, 2.21)
  c.lineWidth = 6.5
  c.strokeStyle = '#fffaf0'
  c.lineJoin = c.lineCap = 'round'
  // Three lines of irregular brush lettering on the red disc.
  const brush = [
    'M-41 -76L-13 -74 M-25 -91L-31 -56Q-30 -43 -18 -55 M-8 -98L-13 -49C-8 -76 10 -84 7 -62L6 -50 M19 -59C51 -71 28 -85 18 -66S25 -45 37 -52',
    'M-94 -13C-99 18 -83 20 -79 -12L-81 11 M-67 -16L-70 26 M-67 -10C-41 -34 -40 9 -68 10 M-28 -14C-39 -18 -49 -7 -36 -4C-13 1 -45 11 -43 6 M-16 -29L-21 3Q-22 18 -10 7 M-28 -15L-4 -13 M14 -11C11 -23 -11 1 -3 9Q3 14 13 -8L11 11 M25 -12L23 9 M25 -23L26 -24 M36 -14L35 9Q38 -12 52 -14 M68 -11C56 -16 48 -4 59 -2C80 3 50 13 50 9 M61 -12L71 -14',
    'M-43 34L-46 84 M-42 40C-12 8 -11 69 -43 65 M-9 36C-15 74 7 76 12 33L10 67 M28 19L23 65C60 68 58 17 27 43',
  ]
  for (let i = 0; i < brush.length; i++) {
    c.save()
    c.translate(i === 1 ? 12 : 0, 5)
    c.scale(i === 1 ? 1.112 : 1, 1)
    c.stroke(new Path2D(brush[i]))
    c.restore()
  }
  c.restore()

  const bar: Rect = [536, 225, 500, 118],
    neon: Rect = [540, 356, 320, 240]
  fill('#15161b', ...bar)
  fill('#17171a', ...neon)
  c.shadowColor = '#ff2312'
  c.shadowBlur = 14
  words('B A R', 695, 292, 'bold 83px Arial', 265, '#ff4331')
  words('Coors', 701, 460, 'italic bold 93px Georgia', 275, '#f43432')
  c.shadowColor = '#dbecff'
  words('LIGHT', 703, 525, 'bold 51px Arial', 220)
  words('ATM', 940, 284, 'bold 43px Arial', 94)
  c.shadowBlur = 0
  const tv: Rect = [1052, 224, 976, 548]
  fill('#245163', ...tv)
  for (let j = 0; j < 14; j++) fill(j % 2 ? '#487b3c' : '#548745', 1082 + j * 65, 255, 65, 435)
  for (let i = 0; i <= 14; i++) {
    const x = 1082 + i * 65
    fill('#edf4e2', x, 255, 3, 435)
    if (i % 2 === 1) words(String(50 - Math.abs(7 - i) * 5), x, 600, 'bold 27px Arial', 43)
  }
  for (let j = 0; j < 22; j++) {
    const x = (j < 11 ? 1490 : 1545) + (rng() - 0.5) * 71,
      y = 322 + 34 * (j % 11)
    fill('#375029', x + 4, y + 8, 18, 14)
    fill(j < 11 ? '#ae1732' : '#fff2d7', x, y, 16, 18)
  }
  fill('#970d29', 1052, 686, 470, 86)
  fill('#111929', 1522, 686, 506, 86)
  words('INDIANA   24', 1281, 729, 'bold 56px Arial', 350)
  words('4TH    2:14', 1772, 729, 'bold 54px Arial', 321)
  const shelf: Rect = [536, 788, 1500, 224]
  fill('#1a120e', ...shelf)
  for (let i = 0; i < 28; i++) {
    const x = 550 + i * 53,
      h = 80 + rng() * 55
    const color = ['#ac7629', '#476943', '#c7a158', '#885b34', '#8f9487'][i % 5]
    fill(color, x, 1007 - h, 41, h)
    fill(color, x + 12, 946 - h, 17, 70)
    fill('#f8e7c2', x + 11, 942 - h, 19, 11)
    fill(i % 2 ? '#d1b583' : '#eee9cc', x + 2, 1021 - h, 37, 54)
    fill('#4e2323', x + 9, 1039 - h, 23, 12)
    fill('#ffffff42', x + 6, 1007 - h, 6, h)
  }
  const mat = painted(c, 0.49)
  mat.alphaTest = 0.48
  mat.emissiveNode = materialColor.rgb.mul(0.39)
  function sign(r: Rect, x: number, y: number, z: number, w: number, h: number, yaw = 0, light = 1) {
    const mesh = new T.PlaneGeometry(w, h).rotateY(yaw)
    const uv = mesh.attributes.uv
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, (r[0] + uv.getX(i) * r[2]) / 2048, 1 - (r[1] + (1 - uv.getY(i)) * r[3]) / 1024)
    add(mesh, mat, [x, y, z], light, 1, false)
  }
  return { sign, badge, main, tv, bar, neon, shelf }
}

export function pubRoof() {
  const rng = randomSource(430),
    { wood, roof } = finishes(rng)
  const graphics = artwork(rng),
    { sign } = graphics
  const blue = material(0x849faa, 'concrete', 0.89, 0, 0.17)
  const lamp = material(0xffc783, '', 0.28)
  lamp.emissiveNode = materialColor.rgb.mul(4.4)
  const lampAt = (x: number, y: number, z: number, r = 0.047) =>
    add(new T.SphereGeometry(r, 9, 6), lamp, [x, y, z])
  function beam(
    mat: Mat,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    z: number,
    h: number,
    d: number,
    tint = 1,
  ) {
    const w = Math.hypot(x2 - x1, y2 - y1)
    const g = new T.BoxGeometry(w, h, d).rotateZ(Math.atan2(y2 - y1, x2 - x1))
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i) * h, uv.getX(i) * w * 0.56)
    add(g, mat, [(x1 + x2) * 0.5, (y1 + y2) * 0.5, z], tint, 1, false)
  }
  // Each pitch is UV aligned to its ridge. Flashing is separate along the verge.
  function pitch(x1: number, y1: number, x2: number, y2: number, front: number, rear: number, tint = 1) {
    const w = Math.hypot(x2 - x1, y2 - y1),
      d = front - rear,
      a = Math.atan2(y2 - y1, x2 - x1)
    const mesh = new T.BoxGeometry(w, 0.132, d).rotateZ(a)
    const uv = mesh.attributes.uv
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, (uv.getY(i) * d) / 2.5, ((uv.getX(i) * w) / 2.5) * Math.sign(a))
    add(mesh, roof, [(x1 + x2) * 0.5, (y1 + y2) * 0.5, (front + rear) * 0.5], tint, 1, false)
    beam(m.iron, x1, y1, x2, y2, front + 0.016, 0.085, 0.044)
    beam(wood, x1, y1 - 0.091, x2, y2 - 0.091, front - 0.034, 0.123, 0.1, 0.67)
  }
  function triangle(mat: Mat, x1: number, x2: number, x3: number, base: number, top: number, z: number) {
    const s = new T.Shape()
    s.moveTo(x1, base)
    s.lineTo(x2, top)
    s.lineTo(x3, base)
    s.closePath()
    add(new T.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false }), mat, [0, 0, z - 0.12])
  }
  function spot(x: number, y: number, z: number) {
    rail(m.iron, [x, y - 0.26, z], [x, y, z + 0.36], 0.018)
    rail(m.iron, [x, y, z + 0.36], [x, y - 0.077, z + 0.301], 0.046, 0.096)
    rail(lamp, [x, y - 0.077, z + 0.301], [x, y - 0.087, z + 0.295], 0.076)
    box(m.iron, x, y - 0.181, z + 0.15, 0.032, 0.03, 0.26)
  }
  // Deep limestone returns enclose the little room projecting to the street.
  function ashlar(a: number, b: number, z: number, from: number, to: number, side = false) {
    const segment = (x: number, y: number, p: number, w: number, h: number, d: number, t: number) =>
      side ? box(m.stone, z + p, y, x, d, h, w, 0, t) : box(m.stone, x, y, z + p, w, h, d, 0, t)
    segment((a + b) / 2, (from + to) / 2, -0.134, b - a, to - from, 0.215, 0.51)
    const rows = Math.round((to - from) / 0.228)
    const step = (to - from) / rows
    for (let j = 0; j < rows; j++) {
      for (let x = a; x < b - 0.001;) {
        let w = x === a && j % 2 ? 0.313 : 0.51 + rng() * 0.57
        if (x + w + 0.23 > b) w = b - x
        segment(
          x + w * 0.5,
          from + (j + 0.5) * step,
          -0.014 + rng() * 0.017,
          w - 0.011,
          step - 0.012,
          0.049,
          0.74 + rng() * 0.26,
        )
        x += w
      }
    }
  }
  function frame(x: number, y: number, z: number, w: number, h: number, n: number, transom = false) {
    box(m.pane, x, y, z - 0.066, w, h, 0.048, 0, 0.62)
    for (let i = 0; i <= n; i++) box(m.iron, x - w * 0.5 + (w * i) / n, y, z, 0.058, h, 0.115)
    for (const j of [-1, 1]) box(m.iron, x, y + j * h * 0.5, z, w + 0.062, 0.083, 0.123)
    if (transom) box(m.iron, x, y + h * 0.17, z, w, 0.071, 0.113)
  }
  // Only the indoor floor is made here. Deck boards abut the threshold at z = -7.60.
  // Split the floor around the stair, leaving headroom to the landing.
  box(wood, 16.25, 3.47, -17.15, 32.5, 0.16, 11.7, 0, 0.3)
  box(wood, 16.25, 3.47, -8.32, 32.5, 0.16, 1.44, 0, 0.3)
  box(wood, 2.82, 3.47, -10.17, 5.64, 0.16, 2.26, 0, 0.3)
  box(wood, 22.15, 3.47, -10.17, 20.7, 0.16, 2.26, 0, 0.3)
  box(wood, 6, 3.47, -5.95, 12, 0.16, 3.3, 0, 0.38)
  box(m.stone, 1.8, 3.47, -2.15, 3.6, 0.16, 4.3)
  box(wood, 28.6, 3.47, -6.15, 7.8, 0.16, 2.9, 0, 0.36)
  for (let j = 0; j < 16; j++)
    box(wood, 18.35, 3.552, -7.693 - j * 0.19, 12.5, 0.004, 0.184, 0, 0.32 + rng() * 0.15)
  const y0 = 3.55,
    eave = 6.56
  ashlar(0, 0.84, 0, y0, eave)
  ashlar(2.38, 3.6, 0, y0, eave)
  ashlar(0.84, 2.38, 0, y0, 4.91)
  ashlar(0.84, 2.38, 0, 6.03, eave)
  ashlar(-4.3, 0, 3.6, y0, eave, true)
  frame(1.61, 5.47, -0.098, 1.56, 1.12, 2)
  box(m.cast, 1.61, 4.9, -0.083, 1.76, 0.102, 0.321, 0.016)
  box(m.stone, 0.116, 5.07, -11.48, 0.23, 3.05, 22.96)
  box(m.stone, 11.88, 5.07, -15.13, 0.24, 3.05, 15.74)
  box(m.stone, 11.88, 5.07, -4.67, 0.24, 3.05, 0.74)
  box(m.stone, 11.88, 6.32, -6.14, 0.24, 0.56, 2.32)
  ashlar(3.6, 5.35, -4.3, y0, eave)
  ashlar(10.08, 10.27, -4.3, y0, eave)
  ashlar(11.57, 12, -4.3, y0, eave)
  ashlar(10.27, 11.57, -4.3, 6.07, eave)
  for (const x of [10.27, 11.57]) box(m.iron, x, 4.8, -4.41, 0.089, 2.54, 0.29)
  box(m.iron, 10.92, 6.054, -4.41, 1.4, 0.099, 0.29)
  beam(wood, 5.28, 6.26, 10.15, 6.26, -4.302, 0.326, 0.291, 0.46)
  pubInterior(graphics)
  for (const [l, r] of [
    [3.63, 5.28],
    [11.66, 12],
  ]) {
    box(wood, (l + r) / 2, 4.67, -4.19, r - l, 0.095, 0.23, 0.009, 0.77)
    for (const x of [l + 0.16, r - 0.16]) {
      rail(m.iron, [x, 4.43, -4.27], [x, 4.64, -4.106], 0.017)
      rail(m.iron, [x, 5.81, -4.308], [x, 5.81, -4.162], 0.06)
      rail(m.iron, [x, 5.81, -4.162], [x, 5.73, -4.104], 0.043, 0.073)
    }
  }
  box(m.iron, 3.561, 5.05, 0.076, 0.112, 3.02, 0.12)
  box(m.iron, 3.655, 5.05, -4.194, 0.098, 3.02, 0.112)
  function shed(x: number, w: number, z1: number, y1: number, z2: number, y2: number) {
    const length = Math.hypot(z2 - z1, y2 - y1)
    const g = new T.BoxGeometry(w, 0.16, length).rotateX(Math.atan2(y2 - y1, z1 - z2))
    add(g, roof, [x, (y1 + y2) / 2, (z1 + z2) / 2], 1, 2.49)
    box(m.iron, x, y1 - 0.057, z1, w, 0.142, 0.142)
  }
  shed(1.81, 3.78, 0.19, 6.62, -11.8, 7.99)
  shed(7.919, 8.491, -4.09, 6.62, -11.8, 7.99)
  shed(6.04, 12.25, -11.8, 7.99, -23, 6.67)
  box(m.cast, 6, 6.53, -13.625, 12, 0.144, 18.71, 0, 0.5)
  box(m.cast, 1.801, 6.53, -2.15, 3.61, 0.144, 4.3, 0, 0.5)
  for (const [x, z1, z2] of [
    [0, 0.18, -11.8],
    [3.6, 0.18, -11.8],
    [11.95, -4.09, -11.8],
    [0, -11.8, -23],
    [11.95, -11.8, -23],
  ]) {
    const length = z1 - z2
    const s = new T.Shape()
    s.moveTo(0, 6.51)
    s.lineTo(length, 6.51)
    s.lineTo(z1 === -11.8 ? 0 : length, 7.99)
    s.closePath()
    add(
      new T.ExtrudeGeometry(s, { depth: 0.094, bevelEnabled: false }).rotateY(pi / 2),
      m.rough,
      [x, 0, z1],
      0.71,
    )
  }
  // Cream sign with dark double keyline, steel braces and three projecting spots.
  box(m.iron, 7.56, 7.04, -4.599, 6.64, 0.717, 0.101, 0.015)
  sign(graphics.main, 7.56, 7.04, -4.54, 6.58, 0.671)
  for (const x of [5.04, 7.56, 10.08]) {
    rail(m.iron, [x, 7.32, -4.64], [x, 6.82, -5.48], 0.025)
    box(m.iron, x, 6.86, -4.668, 0.068, 0.75, 0.061)
    spot(x, 7.56, -4.58)
  }

  // Gate and the orange-trimmed second little gable.
  const gate = 13.55
  pitch(11.53, 7.12, gate, 7.87, -7.06, -17.85)
  pitch(gate, 7.87, 15.57, 7.12, -7.06, -17.85)
  box(m.rough, 13.714, 6.928, -19.673, 3.479, 0.802, 6.651, 0, 0.62)
  box(roof, 13.714, 7.362, -19.673, 3.554, 0.104, 6.732)
  box(m.iron, 13.714, 7.451, -22.982, 3.578, 0.113, 0.155)
  triangle(wood, 11.56, gate, 15.54, 6.79, 7.77, -7.29)
  for (const s of [-1, 1]) {
    beam(wood, gate, 7.72, gate + s * 2.03, 6.992, -7.013, 0.15, 0.084, 1.27)
    box(m.iron, gate + s * 1.478, 5.2, -7.61, 0.109, 3.3, 0.19)
  }
  box(m.iron, gate, 6.76, -7.53, 3.74, 0.24, 0.29)
  for (const y of [3.63, 4.5, 4.78, 5.89, 6.46]) box(m.iron, gate, y, -7.62, 2.96, 0.05, 0.078)
  for (let i = 0; i <= 22; i++)
    box(m.iron, 12.089 + i * 0.133, 5.005, -7.62, i % 11 === 0 ? 0.066 : 0.025, 2.86, 0.047)
  for (let i = 0; i < 12; i++)
    add(new T.TorusGeometry(0.105, 0.011, 4, 14), m.iron, [12.213 + i * 0.243, 4.642, -7.592])
  box(m.pane, 12.62, 4.72, -7.714, 0.977, 2.29, 0.054, 0, 0.33)
  sign(graphics.badge, 12.61, 5.19, -7.55, 0.685, 0.685)
  box(m.iron, 13.57, 4.66, -7.531, 0.112, 0.32, 0.127)
  box(m.iron, 13.56, 6.58, -7.525, 2.5, 0.038, 0.11)
  box(lamp, 13.56, 6.543, -7.518, 2.35, 0.022, 0.036)
  box(wood, 13.54, 5.12, -13.8, 3.26, 3.19, 0.27, 0, 0.28)

  // Cedar fascia and open gable. The long rafters, gussets and exposed bolt heads
  // continue into the interior, so the structure reads correctly from the patio.
  const ridge = 19.92
  const roofY = (x: number) => 7.88 - Math.abs(x - ridge) * 0.39
  for (const s of [-1, 1]) {
    const edge = ridge + s * 5.01
    pitch(ridge, 7.88, edge, roofY(edge), -7.28, -13.58)
    pitch(ridge, 7.88, edge, Math.max(6.72, roofY(edge)), -13.58, -22.95)
    // A timber lining covers the underside of the shingles inside the open room.
    const soffit = new T.BoxGeometry(5.334, 0.047, 6.086).rotateZ(-s * Math.atan(0.39))
    add(soffit, wood, [(ridge + edge) / 2, (7.88 + roofY(edge)) / 2 - 0.09, -10.362], 0.326)
    for (const z of [-7.6, -9.76, -12.02]) {
      beam(wood, ridge, 7.695, edge, roofY(edge) - 0.184, z, 0.207, 0.18, 0.56)
    }
    box(m.iron, edge, 5.861, -15.14, 0.14, 0.112, 15.79)
    for (const z of [-8.67, -10.435]) {
      const x = ridge + s * 2.16
      const a = -s * Math.atan(0.39)
      for (const [h, d, mat] of [
        [0, 0.115, m.iron],
        [0.062, 0.08, m.lamp],
      ] as const) {
        add(new T.BoxGeometry(1.42, d, 0.43).rotateZ(a), mat, [x, roofY(x) + 0.096 + h, z], 0.81)
      }
    }
  }
  box(m.iron, ridge, 7.928, -15.116, 0.128, 0.099, 15.77)
  for (const z of [-7.6, -12.02]) {
    beam(wood, 15.024, 5.942, 24.816, 5.942, z, 0.164, 0.182, 0.805)
    for (const x of [15.18, 16.56, 17.905, 19.248, 20.592, 21.935, 23.28, 24.63]) {
      const lo = z === -7.6 && [16.56, 23.28].includes(x) ? 5.96 : y0
      const hi = roofY(x) - 0.17
      box(wood, x, (hi + lo) / 2, z - 0.113, 0.174, hi - lo, 0.187, 0.008, 0.64 + rng() * 0.29)
      if (z === -7.6) {
        for (const y of [5.932, hi - 0.09]) rail(m.iron, [x, y, z - 0.135], [x, y, z + 0.102], 0.027, 0.027, 6)
        if (lo === y0) box(m.iron, x, 3.686, z - 0.113, 0.189, 0.266, 0.207)
      }
    }
  }
  const badgeZ = -7.37
  rail(m.iron, [ridge, 6.887, badgeZ - 0.124], [ridge, 6.887, badgeZ], 0.626, 0.626, 64)
  sign(graphics.badge, ridge, 6.887, badgeZ + 0.009, 1.246, 1.246)
  spot(ridge, 7.986, -7.331)
  // Three restrained strands of bulbs lead the eye to the backbar.
  for (let j = 0; j < 3; j++) {
    const z = -8.42 - j * 1.38
    let p: Point = [15.13, 5.924, z]
    for (let i = 1; i <= 16; i++) {
      const q: Point = [15.13 + i * 0.596, 5.924 - 0.263 * Math.sin((pi * i) / 16), z]
      rail(m.iron, p, q, 0.007, 0.007, 5)
      box(m.iron, q[0], q[1] - 0.043, z, 0.041, 0.096, 0.044)
      lampAt(q[0], q[1] - 0.118, z)
      p = q
    }
  }
  // Two pendant hoods, TV screens and a paneled oak counter.
  for (const x of [16.035, 18.34, 21.5, 23.745]) {
    rail(m.iron, [x, 6.08, -9.76], [x, 5.687, -9.76], 0.014)
    rail(m.iron, [x, 5.456, -9.76], [x, 5.699, -9.76], 0.229, 0.089, 12)
    lampAt(x, 5.453, -9.76, 0.082)
  }
  box(wood, 19.882, 5.093, -13.38, 9.86, 3.139, 0.27, 0, 0.31)
  box(wood, 19.882, 6.561, -13.42, 9.86, 0.7, 0.245, 0, 0.21)
  triangle(wood, 15.01, ridge, 24.81, 5.95, 7.831, -13.253)
  box(wood, 19.908, 4.018, -11.071, 7.61, 0.939, 0.604, 0, 0.52)
  box(m.iron, 19.908, 3.648, -11.071, 7.672, 0.191, 0.736)
  box(wood, 19.908, 4.557, -11.041, 7.808, 0.153, 0.962, 0.036, 0.829)
  box(m.iron, 19.908, 4.616, -11.041, 7.847, 0.063, 0.99, 0.021)
  for (let j = 0; j < 15; j++) {
    const x = 16.218 + j * 0.526
    box(wood, x, 4.098, -10.747, 0.051, 0.737, 0.114, 0, 0.97)
    if (j % 2 === 0) rail(m.brass, [x, 3.772, -10.731], [x, 3.772, -10.589], 0.021)
  }
  rail(m.brass, [16.124, 3.773, -10.589], [23.696, 3.773, -10.589], 0.029)
  for (let j = 0; j < 3; j++) {
    const x = 16.936 + j * 2.946
    box(m.iron, x, 5.594, -12.838, 2.079, 1.204, 0.137, 0.029)
    sign(graphics.tv, x, 5.594, -12.759, 1.992, 1.119, 0, 1.31)
    for (const y of [4.152, 4.562]) {
      box(wood, x, y, -12.985, 2.854, 0.095, 0.554, 0, 0.5)
      sign(graphics.shelf, x, y + 0.244, -12.781, 2.69, 0.395, 0, 0.72)
      box(lamp, x, y + 0.418, -12.783, 2.61, 0.015, 0.024)
    }
    rail(m.brass, [x, 4.641, -11.029], [x, 4.998, -11.029], 0.041)
    rail(m.brass, [x - 0.242, 4.998, -11.029], [x + 0.242, 4.998, -11.029], 0.04)
    for (let k = -1; k < 2; k++) {
      const p = x + k * 0.152
      rail(m.iron, [p, 5.01, -11.029], [p, 5.173, -11.029], 0.016, 0.027)
      rail(m.brass, [p, 4.991, -11.029], [p, 4.944, -11.126], 0.021)
    }
  }

  // The taller eastern storefront. Ribbed cedar, dark horizontal sash, lean-to
  // canopy along its return wall and a small beer sign in the patio window.
  const top = (x: number) => 9.048 + (x - 24.7) * 0.251
  box(wood, 28.6, 6.29, -4.84, 7.8, 5.481, 0.228, 0, 0.4)
  triangle(wood, 24.7, 32.5, 32.5, 9.019, top(32.5), -4.764)
  for (let i = 0; i < 39; i++) {
    const x = 24.8 + i * 0.2
    const y = top(x)
    box(wood, x, (y + y0) / 2, -4.714, 0.194, y - y0, 0.091, 0, 0.777 + rng() * 0.23)
    box(wood, x - 0.094, (y + y0) / 2, -4.666, 0.026, y - y0, 0.033, 0, 0.653)
  }
  for (let i = 0; i < 91; i++) {
    const z = -4.8 - i * 0.2
    if ((z <= -5.4 && z >= -7.85) || (z <= -13.3 && z >= -15.6)) {
      box(wood, 24.706, 7.581, z, 0.141, 2.827, 0.205, 0, 0.783)
      continue
    }
    box(wood, 24.712, 6.287, z, 0.105, 5.474, 0.198, 0, 0.601 + rng() * 0.24)
    box(wood, 24.646, 6.287, z + 0.086, 0.038, 5.474, 0.022, 0, 0.474)
  }
  box(wood, 32.38, 7.22, -13.86, 0.237, 7.34, 18.192, 0, 0.636)
  box(wood, 28.586, 6.288, -22.895, 7.825, 5.48, 0.194, 0, 0.716)
  triangle(wood, 24.682, 32.5, 32.5, 9.018, top(32.5), -22.845)
  pitch(24.274, top(24.274), 32.638, top(32.638), -4.339, -23.1, 1.156)
  pitch(23.766, 5.904, 24.716, 6.248, -4.407, -7.21)
  box(m.iron, 24.327, 8.828, -13.739, 0.154, 0.149, 18.672)
  box(m.iron, 24.728, 6.174, -4.544, 0.146, 5.25, 0.142)
  rail(m.iron, [24.728, 8.791, -4.544], [24.327, 8.828, -4.544], 0.079)
  box(wood, 28.6, 6.366, -4.646, 7.836, 0.067, 0.093, 0, 0.986)
  for (const [x, w] of [
    [26.219, 0.977],
    [28.85, 3.137],
    [31.606, 1.516],
  ]) {
    box(wood, x, 5.211, -4.633, w + 0.202, 1.311, 0.124, 0, 0.934)
    frame(x, 5.211, -4.489, w, 1.155, 1, true)
    if (w > 1.3) box(m.iron, x, 4.963, -4.462, w, 0.069, 0.096)
  }
  sign(graphics.neon, 26.22, 5.243, -4.421, 0.867, 0.65)
  for (const z of [-8.341]) {
    box(m.iron, 24.507, 4.78, z, 0.163, 2.46, 0.952)
    box(m.pane, 24.417, 4.79, z, 0.073, 2.28, 0.853, 0, 0.41)
    rail(m.brass, [24.343, 4.488, z - 0.281], [24.343, 4.873, z - 0.281], 0.019)
    for (const y of [4.488, 4.873]) rail(m.brass, [24.343, y, z - 0.281], [24.432, y, z - 0.281], 0.016)
  }
  for (const z of [-5.346, -7.892]) box(m.iron, 24.664, 4.838, z, 0.277, 2.59, 0.112)
  box(m.iron, 24.666, 6.141, -6.602, 0.31, 0.098, 2.649)
  sign(graphics.badge, 24.355, 5.389, -8.364, 0.574, 0.574, -pi / 2)
  sign(graphics.neon, 24.6, 5.221, -10.338, 1.279, 0.959, -pi / 2)

  // Back of the block. The blue monitor and horizontal strip windows are
  // visible above the patio from across Kirkwood and from the elevated view.
  box(m.cast, 12.385, 5.103, -22.89, 24.746, 3.152, 0.212, 0, 0.56)
  box(blue, 18.785, 9.134, -19.94, 9.801, 4.824, 6.07)
  for (let i = 0; i <= 58; i++)
    box(blue, 13.891 + i * 0.1688, 9.713, -16.891, 0.021, 3.597, 0.043, 0, 0.68 + rng() * 0.343)
  box(m.iron, 18.785, 11.613, -19.957, 10.018, 0.157, 6.149)
  for (const x of [14.716, 15.807, 16.898, 20.904, 21.995]) {
    box(m.iron, x, 10.869, -16.838, 1.02, 0.647, 0.109)
    box(m.pane, x, 10.869, -16.766, 0.938, 0.557, 0.058, 0, 1.594)
    box(blue, x, 10.559, -16.733, 1.04, 0.039, 0.097)
  }
  box(blue, 15.488, 8.56, -16.562, 2.991, 2.619, 1.724)
  box(m.iron, 15.488, 9.918, -16.583, 3.152, 0.128, 1.983)
  frame(15.562, 8.762, -15.619, 1.733, 0.767, 2)
  box(m.iron, 15.3, 9.242, -15.5, 1.696, 0.42, 0.133)
  sign(graphics.bar, 15.3, 9.24, -15.423, 1.61, 0.379)
  frame(20.848, 8.672, -16.742, 3.013, 0.865, 3)
  for (let i = 0; i < 9; i++) box(blue, 18.251, 8.342 + i * 0.084, -16.761, 2.195, 0.035, 0.112, 0, 0.84)
  shed(18.781, 9.853, -16.48, 9.536, -18.696, 10.086)
  // Diagonally capped service room at the back right.
  box(blue, 23.748, 8.628, -20.792, 1.244, 2.872, 4.417, 0, 1.376)
  triangle(blue, 22.821, 24.332, 24.6, 10.061, 10.593, -18.563)
  pitch(22.77, 10.111, 24.352, 10.655, -18.371, -22.98)
  pitch(24.352, 10.655, 24.67, 10.111, -18.371, -22.98)
  for (let i = 0; i < 15; i++) box(m.lamp, 23.748, 8.071 + i * 0.133, -18.554, 1.244, 0.033, 0.049)

  // Packaged rooftop units with return air grille, fan guards and conduit.
  function unit(x: number, y: number, z: number, scale: number) {
    const p = (u: number, v: number, w: number): Point => [x + u * scale, y + v * scale, z + w * scale]
    const cabinet = (mat: Mat, u: number, v: number, w: number, a: number, b: number, d: number, t = 1) =>
      box(mat, ...p(u, v, w), a * scale, b * scale, d * scale, 0, t)
    cabinet(m.iron, 0, -0.18, 0, 0.978, 0.604, 0.962, 0.616)
    cabinet(m.lamp, 0, 0.47, 0, 1.077, 0.968, 1.082, 0.744)
    cabinet(m.lamp, 0, 0.98, 0, 1.103, 0.082, 1.112, 1.18)
    cabinet(m.iron, 0, 0.61, 0.547, 0.979, 0.594, 0.031)
    for (let j = 0; j < 13; j++) cabinet(m.lamp, -0.466 + j * 0.077, 0.614, 0.568, 0.021, 0.582, 0.029, 0.877)
    for (let j = 0; j < 5; j++) cabinet(m.lamp, 0, 0.36 + j * 0.129, 0.573, 0.972, 0.015, 0.029, 0.728)
    for (const s of [-1, 1]) {
      cabinet(m.iron, s * 0.545, 0.59, 0, 0.026, 0.531, 0.882)
      for (let j = 0; j < 6; j++) cabinet(m.lamp, s * 0.567, 0.364 + j * 0.093, 0, 0.022, 0.027, 0.902, 0.669)
    }
    rail(m.iron, p(0, 1.026, 0), p(0, 1.039, 0), 0.414 * scale, 0.414 * scale, 24)
    rail(m.lamp, p(0, 1.034, 0), p(0, 1.088, 0), 0.087 * scale, 0.087 * scale, 10)
    for (let j = -3; j <= 3; j++) {
      const d = Math.sqrt(0.175 - j * j * 0.011)
      rail(m.lamp, p(-d, 1.059, j * 0.103), p(d, 1.059, j * 0.103), 0.012 * scale, 0.012 * scale, 5)
    }
    rail(m.iron, p(0.284, 0.123, 0.541), p(0.284, 0.081, 0.83), 0.028 * scale)
    rail(m.iron, p(0.284, 0.081, 0.83), p(0.477, -0.365, 1.09), 0.028 * scale)
  }
  for (const [x, y, z, s] of [
    [7.659, 7.68, -9.285, 1.21],
    [8.924, 8.021, -12.135, 1.322],
    [10.425, 7.848, -14.441, 1.013],
    [16.665, 6.983, -11.922, 0.776],
    [17.814, 7.386, -13.175, 0.92],
    [23.067, 6.966, -10.811, 0.825],
  ])
    unit(x, y, z, s)
  for (const [x, y, z] of [
    [3.48, 7.663, -9.928],
    [8.725, 7.443, -7.96],
    [23.681, 6.631, -9.98],
  ]) {
    rail(m.lamp, [x, y - 0.29, z], [x, y + 0.558, z], 0.068)
    rail(m.iron, [x, y + 0.495, z], [x, y + 0.577, z], 0.143, 0.124)
  }
  for (const x of [25.397, 26.09]) {
    rail(m.iron, [x, 10.431, -19.766], [x, 11.018, -19.766], 0.023)
    add(new T.SphereGeometry(0.261, 14, 7).scale(1, 0.214, 0.943).rotateX(-0.566), m.iron, [x, 11.022, -19.765])
  }
}
