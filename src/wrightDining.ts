import * as T from 'three/webgpu'
import { RoomKit, paint, pattern, seeded, wood } from './campusFurniture'
import { chains, parts } from './streetParts'
import { studentRig } from './life'
import { phone, safeStart } from './resources'

// The dining hall banner and station plan at dining.indiana.edu/locations/dininghalls/wright.html
// establish the window gallery on the right and the servery through the left arcade.
// The bays and aisles here are scaled from the photos, with room for two players to pass.
const pi = Math.PI
const cream = 0xf6ecd8,
  ledge = 0xd9bb8b,
  dark = 0x302f2e,
  scarlet = 0xb92530
const sides = [-1, 1]
const compact = phone || safeStart

// Original narrative panels in muted blues, warm ochres and vermilion. The far scene
// looks across the old campus, while the side walls show students, books and faculty.
function mural(seed: number, landscape = false) {
  const rand = seeded(seed)
  const w = compact ? 512 : 1024
  const map = paint(w, w / 4, (c) => {
    c.scale(w / 1024, w / 1024)
    const pick = (colors: string[]) => colors[Math.floor(rand() * colors.length)]
    const rect = (tone: string, x: number, y: number, a: number, b: number) => {
      c.fillStyle = tone
      c.fillRect(x, y, a, b)
    }
    const oval = (tone: string, x: number, y: number, a: number, b: number) => {
      c.fillStyle = tone
      c.beginPath()
      c.ellipse(x, y, a, b, 0, 0, pi * 2)
      c.fill()
    }
    const sky = ['#abc6bb', '#deb86c', '#96babc', '#81aaa0']
    const ink = ['#1f3943', '#8d3624', '#383b34', '#e7c18a', '#313646', '#5f756b']
    rect('#7a8c80', 0, 0, 1024, 256)
    for (let x = 0; x < 1024; x += 64) {
      rect(pick(sky), x, 0, 64, 173)
      if (landscape) {
        oval(pick(['#57693b', '#5c7956', '#2d4b3a']), x, 110, 82, 34 + rand() * 65)
      } else {
        rect('#455953', x, 14, 4, 152)
        for (let i = 0; i < 4; i++) rect(pick(ink), x + 6, 69 + i * 21, 56, 11)
      }
    }
    rect(landscape ? '#697345' : '#43595e', 0, 172, 1024, 84)
    for (let j = 0; j < 5; j++) {
      if (landscape) {
        // A bell tower, the limestone gates and the old red brick academic row.
        const x = 26 + j * 197,
          y = 68 + rand() * 40
        const limestone = j % 2 ? '#d1bb8d' : '#944d31'
        if (j === 2) {
          for (const d of [-1, 1]) {
            rect('#dbbc83', x + 61 + d * 50, y - 37, 32, 121)
            rect('#5d3425', x + 57 + d * 50, y - 38, 40, 7)
            rect('#dec389', x + 32 + d * 78, y + 4, 73, 76)
            oval('#4a5436', x + 71 + d * 77, y + 66, 18, 42)
            rect('#39442f', x + 67 + d * 49, y - 29, 17, 28)
          }
        } else {
          rect(limestone, x, y, 129, 76)
          c.fillStyle = '#713227'
          c.beginPath()
          c.moveTo(x - 12, y)
          c.lineTo(x + 27, y - 27)
          c.lineTo(x + 98, y - 27)
          c.lineTo(x + 139, y)
          c.fill()
          for (let i = 0; i < 7; i++) {
            rect('#352e25', x + 7 + i * 17, y + 7, 9, 21)
            rect('#392e22', x + 7 + i * 17, y + 39, 9, 25)
          }
          if (j === 1) {
            rect('#d2c39c', x + 48, y - 71, 39, 150)
            rect('#7a4632', x + 44, y - 74, 47, 9)
            oval('#493934', x + 67, y - 43, 13, 16)
            oval('#eac898', x + 67, y - 43, 10, 13)
          }
        }
        for (const a of [0, 127]) {
          const y = 11 + rand() * 58
          rect('#373e31', x + a, y, 6, 171 - y)
          for (let l = 0; l < 17; l++)
            oval(
              pick(['#304d3b', '#536333', '#818347', '#44481e']),
              x + a + rand() * 44 - 22,
              y + rand() * 73,
              rand() * 21,
              rand() * 21,
            )
        }
        for (let l = 0; l < 90; l++)
          rect(
            pick(['#3e4b27', '#7b7540', '#573f32']),
            x + rand() * 222 - 18,
            167 + rand() * 96,
            rand() * 29,
            rand() * 5,
          )
      }
      for (let i = 0; i < (landscape ? 2 : 4); i++) {
        c.save()
        c.translate(23 + j * 205 + i * 49 + rand() * 19, 237 + rand() * 24)
        const scale = (landscape ? 0.46 : 0.83) + rand() * 0.32
        c.scale(rand() < 0.5 ? scale : -scale, scale)
        const coat = pick(ink),
          face = pick(['#bb7545', '#e8c096', '#98552c'])
        for (const x of [-14, 3]) rect('#232b35', x, -85, 11, 85)
        oval('#392c26', -3, -166, 15, 20)
        oval(face, 3, -163, 12, 14)
        rect('#322922', 7, -166, 3, 3)
        oval(coat, 0, -119, 23, 36)
        rect(coat, -22, -122, 43, 51)
        rect('#e9d9ac', -4, -148, 11, 20)
        c.rotate(-0.23)
        rect('#e7d7ad', 35, -117, 28, 33)
        rect('#61302a', 35, -116, 5, 33)
        rect(coat, 9, -111, 37, 12)
        oval(face, 47, -105, 7, 5)
        c.restore()
      }
    }
    for (let i = 0; i < 5200; i++) rect(i % 2 ? '#ebc78127' : '#32241917', rand() * 1024, rand() * 256, 2, 4)
  })
  return new T.MeshBasicMaterial({ map })
}

function terrazzo() {
  const rand = seeded(24)
  return pattern(
    paint(256, 256, (c) => {
      c.fillStyle = '#d5c4ae'
      c.fillRect(0, 0, 256, 256)
      for (let i = 0; i < 13300; i++) {
        c.fillStyle = i % 3 ? '#f9e6c884' : '#7254434d'
        c.fillRect(rand() * 256, rand() * 256, 0.6 + rand() * 2, rand() * 2)
      }
      c.strokeStyle = '#867968'
      c.strokeRect(0, 0, 256, 256)
    }),
    29,
    32,
    0xffffff,
    0.35,
  )
}

// Modulate diffuse light under the arcades and around the windows without
// attaching a separate dynamic light to every fixture.
function wash(k: RoomKit, material: T.MeshStandardMaterial, ceiling: boolean) {
  const g = new T.PlaneGeometry(ceiling ? 15 : 26, 28, 56, 60).rotateX(ceiling ? pi / 2 : -pi / 2)
  const p = g.attributes.position
  const colors = new T.BufferAttribute(new Float32Array(3 * p.count), 3)
  const bell = (n: number) => Math.exp(-n * n)
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) - (ceiling ? 0 : 1.5),
      z = p.getZ(i) - 10
    const u = Math.abs(x),
      end = Math.abs(z + 10)
    const arcade = bell((u - 7.5) * 0.73)
    const wall = bell((end - 14) * 1.6) + bell((u - 11.5) * 2)
    const bay = z - 2 - 4 * Math.round((z - 2) / 4)
    const sky = bell((x - 10.3) * 0.24) * bell(bay * 0.66)
    const light = ceiling ? 1.64 - 0.61 * arcade : 0.91 - 0.36 * arcade
    const value = light * (1 - 0.34 * wall)
    colors.setXYZ(i, value + sky * 0.33, value + sky * 0.58, value + sky * 0.91)
  }
  material.vertexColors = true
  g.setAttribute('color', colors)
  k.add(g, material, ceiling ? 0 : -1.5, ceiling ? 5.88 : 0, -10)
}

function hall(k: RoomKit) {
  const white = k.lamp
  const panels = [mural(56), mural(136), mural(286)]
  const ceil = pattern(
    paint(128, 128, (c) => {
      c.fillStyle = '#fff9e9'
      c.fillRect(0, 0, 128, 128)
      c.strokeStyle = '#b2a996'
      c.lineWidth = 2
      c.strokeRect(0, 0, 128, 128)
      c.fillStyle = '#6c605a34'
      for (let i = 1; i < 128; i += 5) for (let j = 1; j < 128; j += 5) c.fillRect(i, j, 1, 1)
    }),
    20,
    38,
  )
  const t = new T.TextureLoader().load('/rooms/quad.jpg')
  t.colorSpace = T.SRGBColorSpace
  const outside = new T.MeshBasicMaterial({ map: t, color: new T.Color(2.2, 2.55, 2.9) })
  const windowBay = (x: number, z: number, yaw: number, offset: number) => {
    const a = Math.sin(yaw),
      b = Math.cos(yaw)
    const window = new T.PlaneGeometry(2.44, 1.94)
    const uv = window.attributes.uv
    for (let j = 0; j < 4; j++) uv.setXY(j, (uv.getX(j) + (offset % 3)) / 3, uv.getY(j) * 0.69 + 0.24)
    k.add(window, outside, x, 1.53, z, yaw)
    for (const s of [-1, 0, 1])
      k.box(
        dark,
        x + s * b * 1.236 + a * 0.046,
        1.53,
        z - s * a * 1.236 + b * 0.046,
        0.068,
        2.01,
        0.11,
        0,
        yaw,
      )
    for (const y of [0.55, 1.2, 1.86, 2.51])
      k.box(dark, x + a * 0.046, y, z + b * 0.046, 2.51, 0.052, 0.11, 0, yaw)
    k.box(ledge, x + a * 0.09, 0.49, z + b * 0.09, 2.66, 0.084, 0.23, 0, yaw)
  }
  wash(k, terrazzo(), false)
  for (const z of [0, -6.32, -12.64, -18.96]) k.flat(dark, -1.5, 0.003, z, 26, 0.42, 0, -pi / 2)
  wash(k, ceil, true)
  ceil.name = 'Wright · Acoustic ceiling'
  k.box(cream, 11.55, 1.5, -10, 0.14, 3.05, 28)
  k.box(cream, -14.55, 1.5, -10, 0.14, 3.05, 28)
  for (let i = 0; i < 7; i++) windowBay(11.45, 2 - i * 4, -pi / 2, i)
  for (const s of sides) {
    const z = -10 + s * 14
    k.box(cream, -1.5, 2.96, z, 26, 5.92, 0.15)
    k.box(ledge, 0, 4.51, z - s * 0.096, 12.52, 2.47, 0.07)
    k.flat(s < 0 ? mural(12, true) : panels[1], 0, 4.51, z - s * 0.14, 12.37, 2.35, s < 0 ? 0 : pi)
    for (let i = -2; i <= 2; i++) {
      if (s === 1 && i === 0) continue
      windowBay(i * 4, z - s * 0.108, s < 0 ? 0 : pi, i + 2)
    }
    const x = s * 7.5
    const edge = s < 0 ? 7 : 4
    k.box(cream, x + (s * edge) / 2, 3.01, -10, edge, 0.19, 28)
    k.box(cream, x, 4.22, -10, 0.42, 3.32, 28)
    for (const y of [2.64, 3.07, 3.24, 5.76]) k.box(ledge, x, y, -10, 0.55, 0.07, 28)
    k.box(white, x - s * 0.36, 5.827, -10, 0.067, 0.055, 27.81)
    for (let i = 0; i < 3; i++) {
      const uz = -1 - i * 9
      k.box(ledge, x - s * 0.24, 4.48, uz, 0.08, 2.34, 7.58)
      k.flat(panels[s < 0 ? i : 2 - i], x - s * 0.29, 4.48, uz, 7.47, 2.26, (-s * pi) / 2)
    }
    for (const v of [2, -2, -4.5, -7.5, -11.5, -14, -18, -21.5]) {
      k.bar(dark, [x, 0, v], [x, 2.7, v], 0.317, 0.32, 20)
      for (const y of [0.09, 2.51]) k.bar(k.silver, [x, y, v], [x, y + 0.079, v], 0.333, 0.333, 20)
      k.shade(x, v, 1.91, 1.93)
      k.block(x, v, 0.65, 0.65)
      for (const dx of [1.28, 3.52, 5.8]) {
        k.bar(white, [s * dx, 5.837, v], [s * dx, 5.884, v], 0.082)
        if (dx === 3.52) {
          k.box(k.silver, s * dx, 5.851, v + 0.72, 0.56, 0.022, 0.56)
          for (let i = -4; i <= 4; i++) k.box(dark, s * dx, 5.833, v + 0.72 + i * 0.055, 0.49, 0.018, 0.028)
        }
      }
      k.box(white, x + s * 2.46, 2.88, v, 1.38, 0.06, 0.23)
    }
  }
  for (const s of sides) {
    k.box(dark, s * 0.57, 1.16, 3.87, 1.13, 2.32, 0.12)
    k.box(0x668084, s * 0.57, 1.38, 3.794, 0.96, 1.67, 0.035)
    k.box(k.silver, s * 0.57, 1.06, 3.72, 1.02, 0.056, 0.064)
  }
  k.label('WRIGHT  DINING  HALL', 0, 2.75, 3.87, 4.06, 0.5, pi, '#831625', '#fff2dc', 'bold 74px Georgia')
}

// One texture for all seven signs, including the two smaller rows of menu type.
const stations = [
  ['Spice Road', '#a34b24', 'Tandoori chicken', 'Basmati rice'],
  ['Slice', '#9b2131', 'Pepperoni', 'Four cheese'],
  ['Stone Grill', '#42291f', 'Cheeseburger', 'Seasoned fries'],
  ['Clubhouse', '#37604a', 'Turkey club', 'Tomato panini'],
  ['Medley', '#326a43', 'Harvest salad', 'Tomato soup'],
  ['Worry Free', '#594873', 'Herb chicken', 'Roasted squash'],
  ['Scratch Table', '#354d59', 'Buttermilk pancakes', 'Farmhouse breakfast'],
]

function counters(k: RoomKit) {
  const { black, silver, lamp } = k
  const rand = seeded(987)
  const glass = new T.MeshStandardMaterial({
    color: 0xc2e5ec,
    transparent: true,
    opacity: 0.13,
    roughness: 0.11,
    depthWrite: false,
  })
  const stone = pattern(
    paint(128, 128, (c) => {
      c.fillStyle = '#e4e8e5'
      c.fillRect(0, 0, 128, 128)
      c.strokeStyle = '#857c6d'
      for (let i = 0; i < 4; i++)
        for (let j = -1; j < 2; j++) c.strokeRect(64 * j + (i % 2) * 32, i * 32, 64, 32)
    }),
    4,
    2,
  )
  const menu = new T.MeshBasicMaterial({
    map: paint(512, 7 * 128, (c) => {
      c.textAlign = 'center'
      for (const [i, [name, tone, dish, side]] of stations.entries()) {
        const y = i * 128
        c.fillStyle = tone
        c.fillRect(0, y, 512, 128)
        c.fillStyle = '#fff4da'
        c.font = 'bold 60px Georgia'
        c.fillText(name, 256, y + 66, 466)
        c.font = 'bold 23px sans-serif'
        c.fillText(dish + '    ·    ' + side, 256, y + 103, 460)
      }
    }),
  })
  const dough = 0xd69040,
    cheese = 0xffcc60,
    tomato = 0xb73223,
    herb = 0x69933a,
    beef = 0x672d19
  for (const [i] of stations.entries()) {
    const z = 2 - 4 * i
    k.block(-13.09, z, 2.95, 4.03)
    k.shade(-11.74, z, 1.91, 5.75)
    k.box(stone, -14.32, 1.5, z, 0.24, 2.9, 4)
    k.box(silver, -13.64, 0.46, z, 1.13, 0.92, 3.92)
    k.box(black, -13.67, 1.01, z, 0.82, 0.18, 2.26)
    k.box(silver, -13.6, 2.06, z, 1.18, 0.38, 2.68)
    k.box(lamp, -13.38, 1.857, z, 0.06, 0.025, 2.48)
    k.box(black, -13.11, 2, z, 0.23, 0.06, 2.48)
    k.box(scarlet, -13, 2.782, z, 2.95, 0.36, 3.99)
    k.box(lamp, -11.49, 2.83, z, 0.06, 0.05, 3.97)
    k.box(dark, -11.66, 2.365, z, 0.16, 0.714, 2.781)
    const plane = new T.PlaneGeometry(2.72, 0.68)
    const uv = plane.attributes.uv
    for (let j = 0; j < 4; j++) uv.setY(j, 1 - (i + 0.01 + 0.98 * (1 - uv.getY(j))) / 7)
    k.add(plane, menu, -11.575, 2.365, z, pi / 2)
    k.box(dark, -12.06, 0.475, z, 0.82, 0.95, 3.968)
    k.box(cream, -12.03, 0.989, z, 0.97, 0.088, 3.995, 0.023)
    for (const j of [-1, 1]) {
      k.box(silver, -13.06, 0.49, z + j * 0.732, 0.046, 0.77, 1.21)
      k.bar(black, [-13.03, 0.79, z + j * 0.36], [-13.03, 0.79, z + j * 1.08], 0.017)
      k.box(silver, -11.629, 1.319, z + j * 1.714, 0.041, 0.57, 0.046)
      k.box(silver, -11.962, 1.593, z + j * 1.714, 0.718, 0.044, 0.053)
    }
    for (let j = 0; j < 3; j++)
      k.bar(silver, [-11.44 + j * 0.061, 0.913, z - 1.91], [-11.44 + j * 0.061, 0.913, z + 1.91], 0.014)
    k.box(glass, -11.628, 1.417, z, 0.015, 0.36, 3.41)
    k.box(glass, -11.97, 1.595, z, 0.692, 0.013, 3.41)
    k.box(lamp, -11.88, 1.572, z, 0.038, 0.025, 3.45)
    for (const d of [-1.26, -0.42, 0.42, 1.26]) {
      const v = z + d
      const x = -12
      if (i === 1) {
        k.bar(silver, [x, 1.034, v], [x, 1.058, v], 0.331, 0.33, 24)
        k.bar(dough, [x, 1.058, v], [x, 1.094, v], 0.305, 0.293, 24)
        k.bar(cheese, [x, 1.093, v], [x, 1.1, v], 0.264, 0.278, 24)
        for (let j = 0; j < 13; j++) {
          const r = Math.sqrt(j) * 0.067
          const u = x + r * Math.sin(j * 2.4),
            w = v + r * Math.cos(j * 2.4)
          k.bar(d > 0 ? tomato : cream, [u, 1.099, w], [u, 1.106, w], 0.037, 0.039, 10)
        }
        continue
      }
      k.box(silver, x, 1.045, v, 0.624, 0.05, 0.774, 0.018)
      k.box(black, x, 1.068, v, 0.578, 0.021, 0.73)
      for (let j = 0; j < 6; j++) {
        const a = x + 0.136 * (j % 2 ? 1 : -1),
          b = v + 0.219 * (Math.floor(j / 2) - 1)
        if (i === 2 || i === 3 || i === 6) {
          const r = i === 3 ? 0.072 : 0.088
          k.bar(dough, [a, 1.078, b], [a, 1.119, b], r, r * 0.97, 10)
          k.bar(i === 6 ? cheese : beef, [a, 1.117, b], [a, 1.146, b], r * 1.05, r, 10)
          k.box(i === 3 ? herb : cheese, a, 1.147, b, r * 1.83, 0.008, r * 1.83, 0, j * 0.27)
          k.add(new T.SphereGeometry(r, 10, 5, 0, pi * 2, 0, pi / 2).scale(1, 0.56, 1), dough, a, 1.149, b)
        } else {
          const tones =
            i === 4 ? [herb, herb, tomato, cream] : i === 5 ? [dough, cheese, herb] : [tomato, dough, cream]
          for (let m = 0; m < 5; m++) {
            const u = a + rand() * 0.16 - 0.08,
              w = b + rand() * 0.159 - 0.08
            k.add(
              new T.IcosahedronGeometry(0.061 + rand() * 0.015).scale(1, 0.79, 1),
              tones[(j + m) % tones.length],
              u,
              1.122 + rand() * 0.046,
              w,
              rand() * pi,
              rand(),
            )
          }
        }
      }
    }
  }
  // Back-to-back fountains in alternate bays of the west colonnade.
  const taps = new T.MeshBasicMaterial({
    map: paint(256, 96, (c) => {
      const grad = c.createLinearGradient(0, 0, 256, 96)
      grad.addColorStop(0, '#7c1114')
      grad.addColorStop(0.63, '#ec3123')
      grad.addColorStop(1, '#ad1619')
      c.fillStyle = grad
      c.fillRect(0, 0, 256, 96)
      c.fillStyle = 'white'
      c.font = 'italic bold 47px Georgia'
      c.textAlign = 'center'
      c.fillText('Refresh', 128, 62)
    }),
  })
  for (const z of [0, -9.5, -16]) {
    k.block(-7.5, z, 1.39, 3.32)
    k.box(dark, -7.5, 0.474, z, 1.26, 0.92, 3.27)
    k.box(cream, -7.5, 0.966, z, 1.36, 0.074, 3.33)
    k.shade(-7.5, z, 2.69, 5.23)
    for (const s of sides) {
      const v = z + s * 0.774
      k.box(black, -7.5, 1.52, v, 0.815, 1.04, 1.27, 0.029)
      k.flat(taps, -7.087, 1.786, v, 1.16, 0.434, pi / 2)
      k.box(silver, -6.981, 1.038, v, 0.284, 0.077, 1.25)
      for (let j = -3; j <= 3; j++) {
        const h = v + j * 0.158
        k.box([scarlet, herb, cheese][(j + 3) % 3], -7.047, 1.476, h, 0.122, 0.13, 0.118)
        k.box(silver, -6.999, 1.339, h, 0.033, 0.196, 0.027)
      }
    }
  }
}

// Reuse one bent-rail chair mesh per upholstery colour across all the
// tables. The chairs stacked on the side tables sit on their seat pads.
function chairGeometry(fabric: number, m: T.MeshStandardMaterial) {
  const p = parts(new T.Group(), m)
  const oak = 0xb47a41
  for (const d of sides) {
    p.box(oak, d * 0.201, 0.207, 0.191, 0.034, 0.414, 0.039, 0, -0.04)
    p.box(oak, d * 0.201, 0.442, -0.225, 0.034, 0.885, 0.043, 0, -0.091)
    p.box(oak, d * 0.201, 0.209, -0.007, 0.022, 0.027, 0.414)
  }
  p.box(oak, 0, 0.221, -0.209, 0.414, 0.026, 0.032)
  p.box(oak, 0, 0.417, 0, 0.433, 0.041, 0.419)
  p.box(fabric, 0, 0.464, 0, 0.446, 0.061, 0.448, compact ? 0 : 0.029)
  p.box(fabric, 0, 0.689, -0.245, 0.383, 0.263, 0.046, compact ? 0 : 0.013, -0.091)
  p.box(oak, 0, 0.867, -0.264, 0.434, 0.045, 0.042, 0, -0.091)
  for (const d of sides) {
    p.add(new T.BoxGeometry(0.21, 0.022, 0.04).rotateZ(d * 0.23).translate(d * 0.099, 0.837, -0.265), oak)
  }
  return p.done().geometry
}

// The same seated rigs as the campus walkers, bent at the hips and knees.
// Keep their forearms on the tabletop and glance up at the opposite diner.
function diner(model: T.Object3D, id: number) {
  const { hips, bone, sides, orient, pitch } = chains(model)
  const V = T.Vector3
  const head = bone('head'),
    neck = bone('neck')
  const wristAxes = sides.map(({ side, hand }) =>
    bone('middle_01_' + (side > 0 ? 'L' : 'R'))
      .getWorldPosition(new V())
      .sub(hand.getWorldPosition(new V()))
      .normalize(),
  )
  hips.position.set(0, 0.64, 0)
  orient(hips, pitch(0.12))
  orient(bone('spine'), pitch(0.16))
  orient(bone('chest'), pitch(0.24))
  orient(neck, pitch(0.36))
  orient(head, pitch(0.39))
  sides.forEach(({ side: s, leg, foot, arm, hand }, i) => {
    leg(new V(0.14 * s, 0.086, 0.35 + 0.045 * s), new V(0.12 * s, 0, 1))
    orient(foot, new T.Quaternion().setFromAxisAngle(new V(0, 1, 0), s * 0.09))
    arm(new V(0.187 * s, 0.827, 0.34 + s * 0.034), new V(0.3 * s, -0.3, -1))
    orient(hand, new T.Quaternion().setFromUnitVectors(wristAxes[i], new V(-0.35 * s, -0.055, 1).normalize()))
  })
  const base = head.quaternion.clone()
  const face = model.getObjectByProperty('isSkinnedMesh', true) as T.SkinnedMesh
  let t = id * 2.09
  return (dt: number) => {
    t += dt
    head.quaternion.copy(base)
    head.rotateX(Math.sin(1.56 * t) * 0.035 - 0.26 * Math.cos(1.07 * t))
    head.rotateY(Math.sin(t * 0.79) * 0.19)
    if (face.morphTargetInfluences?.length)
      face.morphTargetInfluences[0] = Math.max(0, 1 - Math.abs((t % 3.09) - 0.12) * 12)
  }
}

function tables(k: RoomKit) {
  const rand = seeded(435)
  const ticks: ReturnType<typeof diner>[] = []
  const chairs: T.Matrix4[][] = [[], []]
  const seats = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.53 })
  const maple = wood(0xffe4b4, 4, 0.28)
  const edge = 0xd6a35d
  const cols = [-4.97, -1.95, 1.95, 5.01, 9.54]
  const rows = [-1.93, -4.52, -7.89, -10.95, -14.37, -17.45, -20.9]
  // The cross aisles follow the dark bands in the terrazzo.
  for (const [i, z] of rows.entries()) {
    for (const [j, x] of cols.entries()) {
      const stacked = j === 4 && (i === 1 || i === 2 || i === 5)
      const count = j === 4 || j === 0 || (i === 0 && j === 3) ? 2 : 3
      const w = count * 0.685
      k.box(edge, x, 0.736, z, w, 0.06, 0.88, compact ? 0 : 0.029)
      k.box(maple, x, 0.774, z, w - 0.012, 0.019, 0.868, compact ? 0 : 0.009)
      for (const s of sides) {
        const u = x + s * (w / 2 - 0.34)
        k.bar(k.black, [u, 0, z], [u, 0.712, z], 0.048)
        k.bar(k.black, [u, 0.03, z - 0.346], [u, 0.03, z + 0.346], 0.028)
      }
      k.block(x, z, w, stacked ? 1.18 : 1.89)
      k.shade(x, z, w * 1.9, 3.32)
      for (const s of sides) {
        for (let n = 0; n < count; n++) {
          const a = x + (n - (count - 1) / 2) * 0.63
          const pair =
            i === 1 && j === 2 && n === 1
              ? 1
              : i === 2 && j === 0 && n === 1
                ? 3
                : i === 4 && j === 3 && n === 0
                  ? 5
                  : 0
          const dinerID = pair && pair + Number(s === -1)
          const v = z + s * (stacked ? 0.25 : dinerID ? 0.728 : 0.583 + rand() * 0.116)
          const yaw = (s === 1 ? pi : 0) + (dinerID || stacked ? 0 : (rand() - 0.5) * 0.23)
          const turn = new T.Matrix4().makeRotationY(yaw)
          if (stacked) turn.multiply(new T.Matrix4().makeRotationX(pi))
          turn.setPosition(a, stacked ? 1.278 : 0, v)
          chairs[rand() < 0.5 ? 0 : 1].push(turn)
          if (!stacked) k.shade(a, v, 0.881, 1.017)
          if (!dinerID) continue
          if (!safeStart && (!phone || dinerID <= 2)) {
            void studentRig(dinerID)
              .then(({ model }) => {
                ticks.push(diner(model, dinerID))
                const group = new T.Group()
                group.name = 'Wright · Lunch'
                group.add(model)
                group.position.set(a, 0, v)
                group.rotation.y = yaw
                k.scene.add(group)
              })
              .catch(() => console.warn('Wright diner unavailable'))
          }
          const b = z + s * 0.198
          k.box(scarlet, a, 0.796, b, 0.412, 0.019, 0.31, 0.009)
          k.bar(cream, [a, 0.804, b], [a, 0.825, b], 0.132, 0.099, 18)
          k.bar(edge, [a, 0.824, b], [a, 0.858, b], 0.081, 0.084, 14)
          k.bar(dark, [a, 0.858, b], [a, 0.882, b], 0.082, 0.089, 14)
          k.add(new T.SphereGeometry(0.086, 12, 6, 0, pi * 2, 0, pi / 2).scale(1, 0.52, 1), edge, a, 0.885, b)
          k.bar(scarlet, [a + 0.242, 0.786, b], [a + 0.242, 0.923, b], 0.048, 0.036, 14)
          k.bar(cream, [a + 0.242, 0.923, b], [a + 0.242, 0.932, b], 0.049, 0.05, 14)
        }
      }
      if (!stacked && (i * 3 + j) % 4 === 2) {
        // A few half-cleared places. Stray fries and napkins on the serving trays.
        const a = x - 0.356,
          b = z - 0.115
        k.box(scarlet, a, 0.795, b, 0.487, 0.02, 0.308, 0.009, 0.06)
        k.box(cream, a - 0.122, 0.808, b, 0.107, 0.007, 0.218, 0, 0.17)
        k.bar(cream, [a + 0.06, 0.806, b], [a + 0.06, 0.83, b], 0.121, 0.096, 18)
        for (let n = 0; n < 6; n++)
          k.box(
            edge,
            a + 0.06 + n * 0.009,
            0.832 + n * 0.004,
            b - 0.046 + n * 0.016,
            0.081,
            0.011,
            0.01,
            0,
            n * 0.79,
          )
        k.bar(k.silver, [a - 0.112, 0.816, b - 0.078], [a - 0.134, 0.816, b + 0.071], 0.005)
        k.bar(scarlet, [a + 0.338, 0.784, b], [a + 0.338, 0.936, b], 0.053, 0.04, 18)
        k.bar(cream, [a + 0.338, 0.936, b], [a + 0.338, 0.942, b], 0.057, 0.059, 18)
        k.bar(cream, [a + 0.338, 0.942, b], [a + 0.346, 1.037, b], 0.006)
        k.shade(a + 0.338, b, 0.241, 0.216, 0.784)
      }
      if (!stacked) {
        for (const d of sides) {
          const u = x + w * 0.44 - 0.067
          k.bar(d < 0 ? cream : dark, [u, 0.785, z + d * 0.033], [u, 0.855, z + d * 0.033], 0.024, 0.026, 8)
          k.bar(k.silver, [u, 0.855, z + d * 0.033], [u, 0.868, z + d * 0.033], 0.021, 0.024, 8)
        }
      }
    }
  }
  for (const [i, matrices] of chairs.entries()) {
    const group = new T.InstancedMesh(chairGeometry(i ? 0x821e2f : 0x193d55, seats), seats, matrices.length)
    group.name = i ? 'Wright · Crimson chairs' : 'Wright · Navy chairs'
    matrices.forEach((m, index) => group.setMatrixAt(index, m))
    group.castShadow = group.receiveShadow = true
    k.scene.add(group)
  }
  return (dt: number) => {
    for (const tick of ticks) tick(dt)
  }
}

export function wrightDining() {
  const k = new RoomKit('Wright Dining Hall', false)
  hall(k)
  counters(k)
  const lunch = tables(k)
  k.done()
  const { scene } = k
  // Static sun and contact patches, with light from the right-hand window
  // gallery. No shadow-map updates while walking through the dining room.
  // Let the diffuse courtyard light reach the tables under the acoustic ceiling.
  for (const obj of scene.children) {
    if (
      obj instanceof T.Mesh &&
      (obj.material === k.solid(cream) || obj.material.name === 'Wright · Acoustic ceiling')
    )
      obj.castShadow = false
    if (obj instanceof T.HemisphereLight) {
      obj.intensity = 1.28
      obj.groundColor.setHex(0xffe2cb)
    }
  }
  const sun = new T.DirectionalLight(0xffefcb, 1.32)
  sun.position.set(9.8, 13, -7)
  sun.target.position.set(-1.5, 0, -10)
  sun.castShadow = !safeStart
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 0.5, far: 38 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.setScalar(compact ? 512 : 1024)
  sun.shadow.bias = -0.0002
  sun.shadow.normalBias = 0.021
  sun.shadow.radius = 2
  sun.shadow.autoUpdate = false
  sun.shadow.needsUpdate = true
  scene.add(sun, sun.target)
  for (const z of [-2, -11, -20]) {
    k.point(9.34, 2.58, z, 18, 7.51, 0xd5edff)
    k.point(-10.07, 2.56, z, 14, 6.33, 0xffdfb0)
  }
  return {
    scene,
    allowed: (x: number, z: number) => x > -11.017 && x < 11.04 && z > -23.39 && z < 3.367 && k.clear(x, z),
    update(dt: number, _camera: T.PerspectiveCamera, still: boolean) {
      if (!still) lunch(dt)
    },
    leave() {},
  }
}
