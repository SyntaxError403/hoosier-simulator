import * as T from 'three/webgpu'
import { RoomKit, paint, pattern, rug, seeded, wood } from './campusFurniture'
import {
  commonsStep,
  galleryY,
  landingY,
  rearEdge,
  sidePiers,
  stairEnd,
  stairInner,
  stairOuter,
  stairRun,
  stairStart,
} from './franklinSite'
import { commonsWall } from './commonsWall'
import { studentRig } from './life'
import { activity } from './studentActivities'
import { phone, safeStart } from './resources'

const pi = Math.PI,
  stone = 0xece6da,
  trim = 0xc7bdac,
  plaster = 0xf4f1e8
const sides = [-1, 1]
const graphite = 0x4d5051,
  warmWhite = 0xfff8e9

function terrazzo() {
  const random = seeded(601)
  return pattern(
    paint(512, 512, (c, w, h) => {
      c.fillStyle = '#c2bebb'
      c.fillRect(0, 0, w, h)
      const chips = ['#756c60', '#484646', '#fffcf1', '#e6decf', '#85848b', '#eee6da']
      for (let i = 0; i < 53000; i++) {
        const x = random() * w,
          y = random() * h,
          r = 0.25 + random() ** 3 * 2.4
        c.fillStyle = chips[Math.floor(random() * chips.length)]
        c.beginPath()
        c.moveTo(x - r, y)
        c.lineTo(x + 0.25 * r, y - r)
        c.lineTo(x + r, y + 0.62 * r)
        c.lineTo(x - 0.6 * r, y + r)
        c.fill()
      }
      c.strokeStyle = '#878381'
      c.lineWidth = 1.5
      c.strokeRect(0, 0, w, h)
    }),
    10,
    11,
    0xd4deeb,
    0.275,
  )
}

// Soft gloss along the edge and a clear middle so the view through a second
// layer of balcony glass stays readable, including on the mobile renderer.
function glazing() {
  const map = paint(16, 128, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#d4f7ff59')
    g.addColorStop(0.08, '#e3fdff2d')
    g.addColorStop(0.6, '#8dc5d527')
    g.addColorStop(1, '#477d883b')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#48737a9f'
    c.lineWidth = 0.42
    c.strokeRect(0, 0, w, h)
  })
  return new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: T.DoubleSide })
}

function roof(k: RoomKit) {
  const sky = new T.MeshBasicMaterial({
    map: paint(256, 128, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, w, h)
      g.addColorStop(0, '#95cbea')
      g.addColorStop(0.5, '#eafaff')
      g.addColorStop(1, '#8dc7e7')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
    }),
    toneMapped: false,
  })
  const beam = 0xab9d84
  const eaves = 10.45,
    peak = 11.81,
    pitch = Math.atan((peak - eaves) / 6.1)
  const glassHeight = (x: number) => peak - Math.abs(x) * Math.tan(pitch)
  for (const s of sides) {
    k.box(plaster, 7.59 * s, 9.84, -5.14, 3, 1.25, 13.23)
    k.box(plaster, 0, 9.84, -5.14 + 8 * s, 18.18, 1.25, 2.84)
    for (let j = -2; j <= 2; j++) {
      k.box(graphite, 6.08 * s, 9.68, -5.1 + j * 2.7, 0.035, 0.191, 0.52)
      k.box(graphite, 2.52 * j, 9.68, -5.14 + s * 6.57, 0.52, 0.191, 0.035)
      for (const v of [-0.05, 0, 0.05]) {
        k.box(k.silver, 6.05 * s, 9.68 + v, -5.1 + j * 2.7, 0.045, 0.012, 0.52)
        k.box(k.silver, 2.52 * j, 9.68 + v, -5.14 + s * 6.54, 0.52, 0.012, 0.045)
      }
    }
    k.add(
      new T.PlaneGeometry(6.29, 13.4).rotateX(pi / 2),
      sky,
      s * 3.05,
      (peak + eaves) / 2,
      -5.14,
      0,
      0,
      -s * pitch,
    )
    k.box(stone, 0, 11.12, -5.14 + 6.65 * s, 12.2, 1.45, 0.12)
  }
  for (let j = -5; j <= 5; j++) {
    const x = j * 1.22
    k.box(trim, x, glassHeight(x) - 0.041, -5.14, 0.059, 0.099, 13.23)
  }
  for (let i = -4; i <= 4; i++) {
    const z = -5.14 + 1.65 * i
    for (const s of sides) {
      k.box(trim, s * 3.05, (peak + eaves) / 2 - 0.08, z, 6.26, 0.121, 0.066, 0, 0, 0, -s * pitch)
      if (i % 2) continue
      k.box(beam, 3.05 * s, 10.26, z, 6.12, 0.12, 0.119)
      k.box(beam, 3.05 * s, 10.97, z, 6.26, 0.13, 0.14, 0, 0, 0, -s * pitch)
      for (let j = 0; j < 4; j++) {
        const x = s * j * 1.525
        k.bar(beam, [x, 10.28, z], [x, glassHeight(x) - 0.168, z], 0.062, 0.062, 6)
        k.bar(beam, [x, glassHeight(x) - 0.168, z], [x + s * 1.525, 10.28, z], 0.056, 0.056, 6)
      }
    }
  }
}

function shell(k: RoomKit, glass: T.Material) {
  const floor = terrazzo()
  floor.name = 'Polished terrazzo'
  k.add(new T.PlaneGeometry(18.2, 20.1, 52, 60), floor, 0, 0, -4.35, 0, -pi / 2)
  for (const y of [galleryY, 9.29]) {
    k.add(new T.BoxGeometry(12.2, 0.48, 2.82, 30, 1, 8), plaster, 0, y - 0.24, -13.01)
    if (y === 9.29) k.box(plaster, 0, y - 0.24, 3.63, 12.2, 0.48, 4.3)
  }
  for (const s of sides) {
    k.add(new T.BoxGeometry(0.28, 9.55, 20.2, 1, 24, 48), stone, s * 9.15, 4.7, -4.35)
    k.add(new T.BoxGeometry(18.3, 9.55, 0.31, 42, 24, 1), stone, 0, 4.7, -4.35 + 10.18 * s)
    for (const y of [0, galleryY]) {
      k.box(trim, s * 8.98, y + 0.077, -4.35, 0.071, 0.154, 20.2)
      k.box(trim, 0, y + 0.077, -4.35 + s * 10, 18.1, 0.154, 0.07)
      for (let j = 0; j < 6; j++) {
        const z = -12.72 + 3.31 * j
        const x = s * 7.57
        k.box(k.silver, x, y + 4.27, z, 0.25, 0.056, 0.25)
        k.bar(k.lamp, [x, y + 4.22, z], [x, y + 4.25, z], 0.093)
        if (!y) k.shade(8.95 * s, z, 1.7, 5)
      }
      for (let j = -2; j <= 2; j++) {
        k.box(k.lamp, j * 2.67, y + 4.25, -12.98, 1.13, 0.048, 0.088)
      }
    }
    for (const z of sidePiers) {
      k.add(new T.BoxGeometry(0.42, 9.32, 0.43, 1, 32, 1), plaster, s * 6.1, 4.66, z)
      k.shade(s * 6.1, z, 2.2, 2.15)
      k.box(trim, s * 6.1, 0.1, z, 0.433, 0.2, 0.443)
      k.box(k.silver, s * 5.869, 7.12, z, 0.08, 0.93, 0.135)
      for (const h of [-0.31, 0.31]) k.box(k.lamp, s * 5.814, 7.12 + h, z, 0.05, 0.29, 0.092)
    }
    k.add(new T.BoxGeometry(0.406, 9.24, 0.48, 1, 32, 1), plaster, 3.42 * s, 4.62, -11.6)
    k.shade(3.42 * s, -11.6, 2.55, 2.04)
    for (const y of [galleryY, 9.29]) {
      k.add(new T.BoxGeometry(2.98, 0.48, 20.1, 7, 1, 48), plaster, 7.59 * s, y - 0.24, -4.35)
      k.box(trim, 7.59 * s, y - 0.064, -4.35, 3.077, 0.131, 20.11)
    }
    for (const y of [galleryY, 9.29]) {
      for (const z of [-11.6, -8.6, -5.6, -2.6, 0.64]) {
        k.box(k.silver, s * 5.74, y - 0.08, z, 0.41, 0.11, 0.18)
        for (const d of sides) k.box(k.lamp, s * 5.74 + 0.112 * d, y - 0.165, z, 0.105, 0.077, 0.117)
      }
    }
  }
  roof(k)
  // All the panels have their own dark edges and a continuous brushed cap.
  function railing(x: number, z: number, dx: number, dz: number, y: number) {
    const length = Math.hypot(dx, dz),
      n = Math.ceil(length / 1.47)
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n
      k.flat(glass, x + dx * f, y + 0.56, z + dz * f, length / n - 0.009, 1.09, dz ? pi / 2 : 0)
    }
    k.box(k.silver, x + dx / 2, y + 1.12, z + dz / 2, Math.abs(dx) || 0.065, 0.056, Math.abs(dz) || 0.065)
    k.box(trim, x + dx / 2, y + 0.046, z + dz / 2, Math.abs(dx) || 0.101, 0.092, Math.abs(dz) || 0.101)
  }
  railing(-6.1, -11.6, 12.2, 0, galleryY)
  railing(6.1, -11.6, 0, rearEdge + 11.6, galleryY)
  railing(-6.1, -11.6, 0, 6, galleryY)
  railing(-6.1, stairStart, 0, rearEdge - stairStart, galleryY)
  railing(-6.1, rearEdge, 12.2, 0, galleryY)
  k.box(trim, 0, galleryY - 0.095, (rearEdge + 5.69) / 2, 12.2, 0.19, 5.69 - rearEdge)
  railing(-6.1, -5.6, 2, 0, galleryY)
  railing(-stairInner, -5.6, 0, 3.95, galleryY)
  k.box(trim, -5.1, galleryY - 0.134, -3.625, 2, 0.268, 3.95)
  k.box(trim, 0, landingY - 0.129, 4.26, 12.2, 0.258, 2.82)
  for (let j = -3; j <= 3; j++) k.box(k.lamp, 1.55 * j, landingY - 0.28, 3.65, 1.29, 0.035, 0.054)
  railing(-stairInner, stairEnd, stairInner * 2, 0, landingY)
  for (const s of sides) {
    railing(s * stairOuter, stairEnd, 0, 2.84, landingY)
    const h = (z: number) => landingY + (s * landingY * (z - stairEnd)) / stairRun
    const slope = Math.atan2(landingY, stairRun) * s
    for (let j = 0; j < 15; j++) {
      const z = stairStart + ((j + 0.5) * stairRun) / 15
      k.box(trim, s * 5.1, h(z) - 0.029, z, 1.997, 0.218, 0.304)
      k.box(stone, s * 5.1, h(z) + 0.085, z, 2, 0.04, 0.31)
      k.box(graphite, s * 5.1, h(z) + 0.107, z - s * 0.127, 1.95, 0.004, 0.022)
    }
    for (const x of [s * stairInner, s * stairOuter]) {
      k.box(trim, x, landingY * (1 - s * 0.5) - 0.091, 0.6, 0.09, 0.251, 5.1, 0, 0, -slope)
      for (let i = 0; i < 3; i++) {
        const z = stairStart + 0.75 + 1.5 * i
        // Shear the glass to keep the end edges vertical.
        const g = new T.PlaneGeometry(1.493, 1.13).rotateY(-pi / 2)
        g.applyMatrix4(new T.Matrix4().makeShear(0, 0, 0, 0, 0, Math.tan(slope)))
        k.add(g, glass, x, h(z) + 0.565, z)
      }
      for (const v of [1.14, 0.91]) {
        const a = x + (v < 1 ? -Math.sign(x - s * 5.1) * 0.105 : 0)
        k.bar(k.silver, [a, h(stairStart) + v, stairStart], [a, h(stairEnd) + v, stairEnd], 0.025)
      }
    }
  }
}

// Light beyond real recessed panes. The center opening below the screen is
// the view into the student newsroom. The side bays look onto editing rooms.
function offices(k: RoomKit, glass: T.Material) {
  const oak = wood(0x986b4a, 6)
  const glow = new T.MeshBasicMaterial({
    map: paint(256, 256, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, '#876c4d')
      g.addColorStop(0.19, '#ffe4be')
      g.addColorStop(0.59, '#f7dab0')
      g.addColorStop(1, '#695443')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 14; i++) {
        c.fillStyle = i % 2 ? '#fff1dc' : '#b19783'
        c.fillRect(i * 19, 157, 17, 46)
        c.fillStyle = '#62564a'
        c.fillRect(i * 19, 172, 17, 8)
      }
    }),
  })
  const frontPages = ['A race to remember', 'The heart of campus', 'Back on the court'].map(
    (headline, index) =>
      new T.MeshBasicMaterial({
        map: paint(300, 408, (c, w, h) => {
          c.fillStyle = '#f1eee4'
          c.fillRect(0, 0, w, h)
          c.fillStyle = '#231e1d'
          c.font = 'bold 52px Georgia'
          c.fillText('IDS', 10, 51)
          c.font = 'bold 19px Georgia'
          c.fillText('Indiana Daily Student', 110, 49, 180)
          c.fillRect(11, 60, w - 22, 3)
          c.font = 'bold 34px Georgia'
          c.fillText(headline, 10, 103, w - 20)
          c.fillStyle = ['#ad3224', '#536347', '#524343'][index]
          c.fillRect(12, 118, 276, 134)
          c.fillStyle = '#fcf5ec'
          c.font = 'bold 60px Georgia'
          c.textAlign = 'center'
          c.fillText(['500', 'IU', 'B1G'][index], 150, 206)
          const rnd = seeded(20 + index)
          c.fillStyle = '#504948'
          for (let j = 0; j < 27; j++)
            for (let i = 0; i < 4; i++) c.fillRect(12 + 70 * i, 268 + j * 4.7, 63 - rnd() * 12, 2.21)
        }),
      }),
  )
  const desktop = new T.MeshBasicMaterial({
    map: paint(256, 148, (c, w, h) => {
      c.fillStyle = '#161d2b'
      c.fillRect(0, 0, w, h)
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 9; i++) {
          c.fillStyle = ['#49657b', '#41aeb4', '#9e70aa', '#858c4f', '#cb5c4a'][(i + j) % 5]
          c.fillRect(14 + i * 22 + j * 5, 95 + j * 14, 21, 10)
        }
      c.fillStyle = '#9eb4be'
      c.fillRect(12, 11, 78, 72)
      c.fillStyle = '#403543'
      c.fillRect(103, 11, 139, 72)
      c.fillStyle = '#a9d5ee'
      c.fillRect(135, 13, 77, 67)
      c.fillStyle = '#9f2b38'
      c.fillRect(135, 58, 77, 22)
      c.fillStyle = '#fff'
      c.font = 'bold 13px Arial'
      c.fillText('IUSTV', 147, 74)
    }),
  })
  function bay(x: number, y: number, z: number, a: number, w: number, n: number) {
    const place = (dx: number, dz: number) => [
      x + dx * Math.cos(a) + dz * Math.sin(a),
      z - dx * Math.sin(a) + dz * Math.cos(a),
    ]
    const block = (m: T.Material | number, i: number, j: number, l: number, b: number, h: number, d: number) => {
      const [u, v] = place(i, l)
      k.box(m, u, y + j, v, b, h, d, 0, a)
    }
    const pane = (m: T.Material, i: number, j: number, l: number, b: number, h: number) => {
      const [u, v] = place(i, l)
      k.flat(m, u, y + j, v, b, h, a)
    }
    pane(glow, 0, 1.67, -0.81, w, 3.24)
    block(oak, 0, 0.78, -0.41, w, 0.083, 0.64)
    block(graphite, 0, 0.38, -0.32, w, 0.76, 0.082)
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) / n - 0.5) * w
      const ink = (i + 1) % 3
      block(k.black, u, 0.836, -0.36, 0.332, 0.026, 0.173)
      block(k.black, u, 0.98, -0.36, 0.059, 0.31, 0.07)
      block(k.black, u, 1.309, -0.36, 0.7, 0.43, 0.058)
      pane(n === 5 && i % 2 ? frontPages[ink] : desktop, u, 1.309, -0.327, 0.657, 0.389)
      block(k.silver, u, 0.832, -0.175, 0.393, 0.021, 0.127)
      block(i % 2 ? stone : graphite, u + 0.376, 0.904, -0.243, 0.094, 0.154, 0.094)
      block(k.black, u + 0.376, 0.986, -0.243, 0.102, 0.013, 0.102)
      if (n === 5 || i === 1) {
        block(k.black, u, 2.038, -0.772, 0.53, 0.724, 0.031)
        pane(frontPages[i % 3], u, 2.038, -0.751, 0.472, 0.651)
      }
      block(k.lamp, u, 2.84, -0.4, (w / n) * 0.72, 0.044, 0.108)
      pane(glass, u, 1.64, 0, w / n, 3.24)
    }
    for (let i = 0; i <= n; i++) block(graphite, (i / n - 0.5) * w, 1.64, 0, 0.065, 3.28, 0.126)
    for (const h of [0.09, 2.47, 3.28]) block(k.silver, 0, h, 0, w + 0.1, 0.079, 0.15)
    for (const s of sides) block(plaster, s * (w / 2 + 0.14), 1.64, -0.37, 0.235, 3.29, 0.94)
    block(plaster, 0, 3.77, -0.361, w + 0.53, 0.9, 0.939)
  }
  bay(0, 0, -13.54, 0, 6.43, 5)
  k.label('Indiana Daily Student', 0, 2.876, -13.459, 4.07, 0.592, 0, '#f8f3e8', '#26211e', 'bold 83px Georgia')
  for (const s of sides) {
    bay(8.13 * s, 0, -8.37, (-s * pi) / 2, 4.62, 3)
    bay(8.13 * s, 0, 2.67, (-s * pi) / 2, 4.21, 3)
    k.block(s * 8.6, -8.37, 1.28, 5.19)
    k.block(s * 8.6, 2.67, 1.28, 4.8)
    k.label(s > 0 ? 'Beckley Studio' : 'Ed Spray Control Room', s * 7.96, 2.874, -8.36, 3, 0.505, (-s * pi) / 2)
    for (const z of [-12, -10.91, -1.19, 2.11]) {
      k.box(graphite, s * 8.906, 6.37, z, 0.086, 1.15, 0.886)
      k.flat(frontPages[Math.round(Math.abs(z)) % 3], s * 8.859, 6.37, z, 0.743, 1.022, (-s * pi) / 2)
    }
    for (const z of [-3.68, -1.7]) {
      k.box(trim, 8.81 * s, 1.98, z, 0.4, 3.96, 1.98)
      k.box(graphite, 8.58 * s, 1.38, z, 0.119, 2.76, 1.69)
      for (const j of sides) k.box(k.silver, 8.5 * s, 1.293, z + 0.399 * j, 0.043, 2.59, 0.786)
      k.box(graphite, 8.5 * s, 2.96, z, 0.076, 0.22, 0.38)
      k.label('▲', 8.453 * s, 2.963, z, 0.29, 0.176, (-s * pi) / 2, '#252828', '#ff8764')
    }
    k.block(8.79 * s, -2.69, 0.68, 4.08)
    for (let j = 0; j < 6; j++) {
      const z = -12.78 + 3.31 * j
      k.box(trim, s * 8.975, 6.07, z, 0.095, 2.54, 1.383)
      k.box(oak, s * 8.894, 6.035, z, 0.082, 2.47, 1.24)
      k.box(graphite, s * 8.831, 6.316, z, 0.052, 1.43, 0.727)
      k.flat(glow, s * 8.797, 6.316, z, 0.644, 1.34, (-s * pi) / 2)
      k.box(k.silver, s * 8.772, 5.83, z + 0.504, 0.17, 0.04, 0.191)
      k.box(graphite, s * 8.925, 6.176, z + 0.93, 0.051, 0.2, 0.321)
    }
    for (const x of [5.13, 7.31]) {
      k.box(trim, x * s, 1.37, -14.28, 1.5, 2.74, 0.187)
      k.box(oak, x * s, 1.31, -14.173, 1.34, 2.62, 0.085)
      k.box(graphite, x * s, 1.52, -14.115, 0.47, 1.54, 0.039)
      k.box(k.silver, x * s + 0.509, 1, -14.076, 0.163, 0.04, 0.18)
    }
    // Second-floor limestone returns, passage behind the suspended wall.
    for (let j = 0; j < 8; j++)
      k.add(
        new T.BoxGeometry(8.59, 0.478, 0.223, 24),
        j % 3 === 1 ? trim : stone,
        s * 4.3,
        5.04 + j * 0.488,
        -14.249,
      )
    // The high corridor and its clerestory windows behind the stair bridge.
    k.add(new T.BoxGeometry(0.4, 4.3, 0.48, 1, 12, 1), plaster, 2.97 * s, 6.97, rearEdge + 0.15)
    k.box(k.silver, 2.97 * s, 7.05, rearEdge - 0.112, 0.103, 0.955, 0.067)
    for (const v of [-0.31, 0.31]) k.box(k.lamp, 2.97 * s, 7.05 + v, rearEdge - 0.154, 0.088, 0.278, 0.047)
    for (let i = 0; i < 4; i++) {
      const x = s * (0.74 + i * 1.49)
      for (const y of [0, galleryY]) {
        const high = y > 0
        const height = high ? 2.72 : 2.1
        k.box(plaster, x, y + height / 2, 5.534, 1.46, height, 0.101)
        k.flat(glow, x, y + height / 2, 5.472, 1.25, height - 0.175, pi)
        k.box(graphite, x, y + height * 0.72, 5.46, 1.287, 0.068, 0.058)
        k.box(k.silver, x, y + 0.11, 5.46, 1.26, 0.16, 0.059)
        k.flat(glass, x, y + height / 2, 5.41, 1.27, height - 0.15, pi)
        if (i % 2) k.box(k.silver, x - 0.47, y + 1.012, 5.369, 0.047, 0.42, 0.092)
        else k.flat(frontPages[i], x, y + 1.329, 5.45, 0.419, 0.568, pi)
      }
      k.box(k.lamp, x, 8.79, 3.288, 0.144, 0.052, 0.144)
    }
    k.label('EXIT', s * 4.57, 1.946, 5.358, 0.461, 0.167, pi, '#a10a15')
    k.label('EXIT', s * 4.92, 2.863, -14.19, 0.465, 0.208, 0, '#a10a15')
  }
  k.block(0, -14, 7.07, 1.03)
  k.box(0x98152b, 0, 3.713, 5.49, 7.7, 1.35, 0.13)
  k.label('IU', 2.86, 3.713, 5.418, 0.962, 0.962, pi)
  k.label('The Media School', -0.435, 3.72, 5.418, 5.108, 0.891, pi)
  k.box(k.silver, 2.199, 3.713, 5.398, 0.02, 0.86, 0.02)
}

function fern(k: RoomKit, x: number, z: number) {
  const random = seeded(18)
  k.bar(stone, [x, 0.02, z], [x, 0.54, z], 0.33, 0.23, 20)
  k.bar(0x332518, [x, 0.54, z], [x, 0.56, z], 0.302, 0.302, 20)
  for (let j = 0; j < 8; j++) {
    const a = (j * pi) / 4,
      h = 1.5 + random() * 0.86
    const u = x + 0.366 * Math.sin(a),
      v = z + 0.366 * Math.cos(a)
    k.bar(0x755f38, [x, 0.49, z], [u, h, v], 0.009, 0.023, 5)
    for (let i = 0; i < 12; i++) {
      const b = a + i * 2.34,
        r = 0.11 + random() * 0.162
      k.add(
        new T.SphereGeometry(1, 6, 4).scale(0.066, 0.021, 0.174),
        [0x507f3b, 0x799944, 0x385e2a][i % 3],
        u + r * Math.sin(b),
        h - 0.53 + 0.055 * i,
        v + r * Math.cos(b),
        b,
        0.3 + random() * 0.55,
      )
    }
  }
  k.shade(x, z, 1.62, 1.6)
  k.block(x, z, 0.91, 0.91)
}

// Loft the swivel chair shell through horizontal oval sections rather than
// approximating its flared wings and rounded seat with rectangular cushions.
function cushion(sections: number[][]) {
  const pos: number[] = [],
    uv: number[] = [],
    indices: number[] = []
  const n = 20
  for (const [i, [y, w, d, z]] of sections.entries()) {
    for (let j = 0; j <= n; j++) {
      const a = (j * 2 * pi) / n
      pos.push(w * Math.sin(a), y, z + d * Math.cos(a))
      uv.push(j / n, i / (sections.length - 1))
      if (!i || !j) continue
      const b = i * (n + 1) + j
      indices.push(b - n - 2, b - n - 1, b, b, b - 1, b - n - 2)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

function furniture(k: RoomKit) {
  const oak = wood(0xf1c382, 4),
    red = rug(0xff5255, 3, 1)
  red.roughness = 0.57
  const textile = pattern(
    paint(192, 192, (c, w, h) => {
      c.fillStyle = '#a44134'
      c.fillRect(0, 0, w, h)
      for (let i = -1; i < 7; i++)
        for (let j = -1; j < 3; j++) {
          const x = i * 32,
            y = j * 96 + (i % 2) * 48
          c.fillStyle = ['#858678', '#cb4730', '#b79972', '#923429', '#77675b', '#e3ab6d'][i]
          c.beginPath()
          c.moveTo(x, y - 48)
          c.lineTo(x + 32, y)
          c.lineTo(x, y + 48)
          c.lineTo(x - 32, y)
          c.fill()
        }
    }),
    2,
    1,
  )
  const tick: ReturnType<typeof activity>[] = []
  function student(x: number, z: number, yaw: number, id: number) {
    if (safeStart || (phone && id > 2)) return
    void studentRig(id)
      .then(({ model }) => {
        const group = new T.Group()
        group.name = 'Commons study'
        group.add(model)
        tick.push(activity(group, model, id % 3 === 0 ? 'book' : 'laptop', id, 0.437))
        group.position.set(x, 0, z)
        group.rotation.y = yaw
        k.scene.add(group)
      })
      .catch(() => console.warn('Could not load a Commons student'))
  }
  function chair(x: number, z: number, yaw: number, high: boolean, id = 0) {
    const m = high ? red : textile
    const local = (a: number, b: number) => [
      x + a * Math.cos(yaw) + b * Math.sin(yaw),
      z - a * Math.sin(yaw) + b * Math.cos(yaw),
    ]
    const shell = (s: number[][], offset = 0) => {
      const [u, v] = local(offset, 0)
      k.add(cushion(s), m, u, 0, v, yaw)
    }
    // Four satin-steel feet meeting a central pedestal.
    for (let j = 0; j < 4; j++) {
      const a = pi / 4 + (j * pi) / 2 + yaw,
        u = x + 0.38 * Math.sin(a),
        v = z + 0.38 * Math.cos(a)
      k.bar(k.silver, [x, 0.087, z], [u, 0.028, v], 0.015, 0.027, 6)
      k.bar(graphite, [u, 0.005, v], [u, 0.022, v], 0.024, 0.024, 6)
    }
    k.bar(k.silver, [x, 0.073, z], [x, 0.35, z], 0.046, 0.031)
    shell([
      [0.284, 0.002, 0.002, 0],
      [0.302, 0.264, 0.24, 0],
      [0.373, 0.389, 0.366, 0.016],
      [0.422, 0.362, 0.342, 0.024],
      [0.441, 0.276, 0.297, 0.034],
      [0.446, 0.001, 0.001, 0],
    ])
    shell([
      [0.35, 0.25, 0.02, -0.203],
      [0.434, 0.353, 0.136, -0.196],
      [0.67, 0.311, 0.094, -0.275],
      [high ? 0.917 : 0.792, high ? 0.244 : 0.36, 0.078, -0.324],
      [high ? 1.018 : 0.815, 0.204, 0.034, -0.332],
      [high ? 1.021 : 0.823, 0.001, 0.001, -0.334],
    ])
    for (const s of sides)
      shell(
        [
          [0.354, 0.018, 0.08, -0.024],
          [0.431, 0.076, 0.285, -0.02],
          [0.546, 0.093, 0.293, -0.052],
          [0.624, 0.071, 0.228, -0.122],
          [0.72, 0.051, 0.147, -0.228],
          [0.788, 0.002, 0.001, -0.296],
        ],
        s * 0.319,
      )
    if (high) {
      k.bar(
        graphite,
        [x - 0.348 * Math.sin(yaw), 0.93, z - 0.348 * Math.cos(yaw)],
        [x - 0.384 * Math.sin(yaw), 1.1, z - 0.384 * Math.cos(yaw)],
        0.015,
      )
      shell([
        [1.027, 0.085, 0.016, -0.36],
        [1.055, 0.198, 0.077, -0.374],
        [1.158, 0.207, 0.081, -0.389],
        [1.204, 0.17, 0.052, -0.389],
        [1.214, 0.001, 0.001, -0.389],
      ])
    }
    k.shade(x, z, 1.48, 1.32)
    k.block(x, z, 0.85, 0.83)
    if (id) student(x, z, yaw, id)
  }
  const rnd = seeded(11)
  for (let j = 0; j < 3; j++) {
    for (const s of sides) {
      const z = -7.04 + 2.21 * j
      for (let i = 0; i < 3; i++) {
        const x = s * [1.02, 2.16, 3.64][i]
        const id = (
          s > 0
            ? [
                [0, 1, 0],
                [0, 0, 4],
                [0, 0, 0],
              ]
            : [
                [0, 0, 0],
                [2, 0, 0],
                [0, 5, 0],
              ]
        )[j][i]
        chair(x, z + 0.164 * i, pi + s * (0.037 + 0.104 * i) + (rnd() - 0.5) * 0.23, true, id)
      }
      const x = s * 2.91
      k.bar(oak, [x, 0.466, z + 0.08], [x, 0.511, z + 0.08], 0.245, 0.236, 22)
      for (let l = 0; l < 3; l++) {
        const a = (l * 2 * pi) / 3
        k.bar(
          oak,
          [x + 0.226 * Math.cos(a), 0, z + 0.08 + 0.226 * Math.sin(a)],
          [x + 0.136 * Math.cos(a), 0.469, z + 0.08 + 0.136 * Math.sin(a)],
          0.028,
          0.018,
        )
      }
      k.block(x, z + 0.08, 0.47, 0.47)
      k.shade(x, z + 0.08, 0.885, 0.885)
    }
  }
  for (const s of sides) {
    const x = s * 2.48,
      z = 0.55
    k.bar(warmWhite, [x, 0.708, z], [x, 0.76, z], 0.598, 0.59, 36)
    k.bar(k.silver, [x, 0.026, z], [x, 0.714, z], 0.065)
    k.bar(k.silver, [x, 0, z], [x, 0.048, z], 0.321, 0.345, 22)
    k.shade(x, z, 1.84, 1.84)
    k.block(x, z, 1.22, 1.22)
    for (const a of [0, 1.57, -1.57, pi]) {
      chair(x + 0.986 * Math.sin(a), z + 0.986 * Math.cos(a), a + pi, false, a === 0 && s < 0 ? 3 : 0)
    }
    k.box(0x9b2434, x - 0.281, 0.778, z + 0.083, 0.235, 0.036, 0.312, 0.006, 0.173)
    k.box(warmWhite, x - 0.28, 0.793, z + 0.105, 0.22, 0.017, 0.302, 0.004, 0.201)
    k.bar(stone, [x + 0.243, 0.761, z], [x + 0.243, 0.91, z], 0.047, 0.032)
    k.bar(k.black, [x + 0.243, 0.91, z], [x + 0.243, 0.926, z], 0.049)
    fern(k, 7.31 * s, -12.93)
  }
  k.box(warmWhite, 0, landingY + 0.745, 3.32, 4.65, 0.074, 0.69, 0.026)
  for (const x of [-2.14, 0, 2.14]) {
    for (const z of [3.08, 3.56]) k.bar(k.silver, [x, landingY, z], [x, landingY + 0.75, z], 0.032)
  }
  for (const x of [-1.76, -0.586, 0.586, 1.76]) {
    k.box(red, x, landingY + 0.454, 3.937, 0.463, 0.069, 0.452, 0.029)
    k.box(red, x, landingY + 0.704, 4.157, 0.463, 0.443, 0.067, 0.031, 0, 0.09)
    for (const s of sides)
      for (const d of sides)
        k.bar(
          k.silver,
          [x + s * 0.215, landingY, 3.937 + d * 0.223],
          [x + s * 0.183, landingY + 0.44, 3.937 + d * 0.185],
          0.012,
        )
    k.box(k.silver, x, landingY + 0.793, 3.409, 0.361, 0.021, 0.23, 0.008)
    k.box(graphite, x, landingY + 0.909, 3.269, 0.361, 0.241, 0.023, 0.012, 0, -0.189)
    k.box(0x406487, x, landingY + 0.91, 3.282, 0.334, 0.217, 0.013, 0, 0, -0.189)
  }
  return (dt: number) => {
    for (const pose of tick) pose(dt, 0)
  }
}

// Bake the light falling off under the galleries, the warm pools around the
// recessed lamps and the cooler central wash into the static surfaces. This
// keeps the many small ceiling fixtures out of the per-pixel light list.
function lighting(k: RoomKit) {
  const { scene } = k
  const materials = [k.solid(stone), k.solid(plaster), k.solid(trim)]
  const falloff = (v: number) => Math.exp(-v * v)
  for (const mesh of scene.children) {
    if (mesh instanceof T.HemisphereLight) {
      mesh.intensity = 1.35
      mesh.groundColor.setHex(0xe7e2dd)
      mesh.color.setHex(0xe9f5ff)
    }
    if (!(mesh instanceof T.Mesh)) continue
    const mat = mesh.material
    if (mat === k.solid(0xab9d84) || mat === k.solid(trim) || mat === k.solid(plaster)) mesh.castShadow = true
    if (!materials.includes(mat) && mat.name !== 'Polished terrazzo') continue
    const p = mesh.geometry.getAttribute('position')
    const colors = new T.BufferAttribute(new Float32Array(p.count * 3), 3)
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        u = Math.abs(x),
        y = p.getY(i),
        z = p.getZ(i)
      const edge = Math.max(u - 5.75, -z - 11.25, z - 2.7, 0)
      const sky = falloff(0.57 * edge)
      const row = Math.round((z + 12.72) / 3.31)
      const v = z + 12.72 - row * 3.31
      const across = x - Math.round(x / 2.67) * 2.67
      const cones =
        falloff((u - 7.57) * 0.64) * falloff(v * 1.05) + falloff((z + 12.98) * 0.64) * falloff(across * 1.15)
      const lamp = cones * (0.17 + 0.56 * falloff((y - 4.28) * 0.75) + 0.58 * falloff((y - 8.8) * 0.76))
      const ground = falloff(y * 3.3)
      const wall = Math.max(falloff((u - 9) * 2.4), falloff((z + 14.4) * 2.4), falloff((z - 5.7) * 2.4))
      const ceiling = falloff((y - 4.32) * 2.2) + falloff((y - 8.81) * 2.2)
      const occlusion = (1 - 0.37 * wall * ground - 0.3 * wall * ceiling) * (1 - 0.18 * ceiling)
      const value = (0.39 + 0.61 * sky) * occlusion
      colors.setXYZ(i, value * 0.87 + lamp, value * 0.96 + 0.76 * lamp, value * 1.075 + 0.52 * lamp)
    }
    mesh.geometry.setAttribute('color', colors)
    mat.vertexColors = true
  }
}

export function mediaSchool() {
  const k = new RoomKit('Franklin Hall · The Media School', false)
  const glass = glazing()
  shell(k, glass)
  offices(k, glass)
  const wall = commonsWall(k)
  const students = furniture(k)
  const { scene } = k
  k.done()
  lighting(k)
  for (const s of sides) {
    k.point(s * 4.36, 3.56, -12.81, 16, 5.6, 0xffd6a3)
    k.point(s * 6.9, 3.22, -2.32, 13, 5.96, 0xffe3bb)
  }
  k.point(0, 4.82, -10.09, 13, 6.7, 0xb2dcff)
  const sun = new T.DirectionalLight(0xfff9ed, 1.82)
  sun.target.position.set(0, 0, -4.4)
  sun.position.set(4.4, 14, -1.06)
  sun.castShadow = !safeStart
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 13, bottom: -13, near: 0.65, far: 29 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.setScalar(phone ? 512 : 1024)
  sun.shadow.normalBias = 0.024
  sun.shadow.bias = -0.00019
  sun.shadow.radius = 2.15
  sun.shadow.autoUpdate = false
  sun.shadow.needsUpdate = true
  scene.add(sun, sun.target)
  function step(x: number, z: number, y: number) {
    const floor = commonsStep(x, z, y)
    if (floor === 0 && !k.clear(x, z)) return
    return floor
  }
  function update(dt: number, camera: T.PerspectiveCamera, still: boolean) {
    wall.update(camera, still)
    if (!still) students(dt)
  }
  return { scene, step, update, leave: wall.leave }
}
