import * as T from 'three/webgpu'
import { RoomKit, wood, finish, paint, pattern } from './campusFurniture'
import { brickwork, backbar, patrons } from './walnutKit'
import { phone, safeStart } from './resources'

// Local photo set: https://bloomingtononline.com/business-directory/brothers-bar-grill/
// Dimensions inferred from chair and rail heights. The mezzanine loop is compressed.
const pi = Math.PI,
  level = 3.4,
  start = 0.35,
  run = 6.1,
  end = start + run
const burgundy = '#85172a',
  cream = '#ffebc9'
function sign(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  cutout = false,
) {
  return new T.MeshBasicMaterial({ map: paint(width, height, draw), alphaTest: cutout ? 0.34 : 0 })
}
function logo(c: CanvasRenderingContext2D, w: number, h: number) {
  c.fillStyle = cream
  c.fillRect(0, 0, w, h)
  c.fillStyle = burgundy
  c.textAlign = 'center'
  c.font = 'bold 100px Georgia'
  c.save()
  c.scale(w / 640, h / 220)
  const word = 'BROTHERS'
  for (let i = 0; i < word.length; i++) {
    c.save()
    const d = (i - 3.5) / 3.5
    c.translate(320 + 77 * (i - 3.5), 90 + 36 * d * d)
    c.scale(0.98, 1 + 0.46 * d * d)
    c.fillText(word[i], 0, 0, 77)
    c.restore()
  }
  c.font = 'bold italic 36px Georgia'
  c.fillText('Est. 1967', 320, 138)
  c.font = 'bold 48px Georgia'
  c.fillText('BAR & GRILL', 320, 196)
  c.restore()
}
export function sportsBroadcast() {
  const map = paint(512, 288, () => {})
  const board = new T.MeshBasicMaterial({ map })
  const c = (map.image as HTMLCanvasElement).getContext('2d')!
  let tick = -1
  function replay(time: number) {
    const next = Math.floor(time * 6)
    if (next === tick) return
    tick = next
    const motion = next / 6
    c.fillStyle = '#10223d'
    c.fillRect(0, 0, 512, 288)
    for (let i = 0; i < 10; i++) {
      c.fillStyle = i % 2 ? '#25815e' : '#2a8f66'
      c.fillRect(i * 51, 10, 51, 219)
      c.fillStyle = '#c0dcc9'
      c.fillRect(i * 51, 10, 2, 219)
      c.font = 'bold 15px Arial'
      c.textAlign = 'center'
      for (const y of [41, 208]) c.fillText(String(50 - Math.abs(5 - i) * 10), i * 51 + 1, y)
    }
    for (let i = 0; i < 22; i++) {
      const x =
        240 + (i % 2 ? 1 : -1) * (14 + 18 * (i % 3)) + Math.sin(motion + i) * 9 + Math.sin(motion * 0.9) * 22
      const y = 54 + 12 * Math.floor(i / 2) + 7 * Math.cos(motion + i)
      c.fillStyle = '#163e31'
      c.beginPath()
      c.ellipse(x + 4, y + 5, 8, 5, 0, 0, pi * 2)
      c.fill()
      c.fillStyle = i % 2 ? '#fffefd' : '#b00927'
      c.beginPath()
      c.arc(x, y, 7, 0, pi * 2)
      c.fill()
    }
    c.fillStyle = burgundy
    c.fillRect(0, 232, 221, 56)
    c.fillStyle = 'white'
    c.textAlign = 'left'
    c.font = 'bold 28px Arial'
    c.fillText('INDIANA   31', 24, 269)
    c.fillText('AWAY   14', 234, 269)
    c.fillStyle = '#ffc85c'
    c.font = 'bold 20px Arial'
    c.fillText('4TH  2:' + String(59 - (Math.floor(motion) % 60)).padStart(2, '0'), 396, 267)
    map.needsUpdate = true
  }
  replay(0)
  return { board, replay }
}
function host(k: RoomKit, timber: T.Material) {
  // Painted greeter beside twin chalk menus, set off the center line to leave an accessible aisle.
  const red = 0xc6352d,
    white = 0xf3debc,
    ink = 0x231f28,
    x = 1.54,
    z = -3.48
  const striped = new T.MeshStandardMaterial({
    map: paint(256, 16, (c, w, h) => {
      c.fillStyle = '#f8ebd2'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#bf1e31'
      for (let i = 0; i < 8; i++) c.fillRect(i * 32, 0, 16, h)
    }),
    roughness: 0.31,
  })
  const oval = (
    color: number,
    a: number,
    b: number,
    d: number,
    w: number,
    h: number,
    r: number,
    roll = 0,
  ) => {
    k.add(new T.SphereGeometry(1, 16, 12).scale(w, h, r), color, x + a, b, z + d, 0, 0, roll)
  }
  k.box(0x68554b, x, 0.14, z, 0.72, 0.28, 0.62, 0.032)
  k.label('BROTHERS', x, 0.134, z + 0.314, 0.551, 0.123, 0, '#61493e', cream)
  for (const side of [-1, 1]) {
    const u = x + side * 0.093
    oval(ink, side * 0.093, 0.324, 0.039, 0.092, 0.061, 0.155)
    k.bar(striped, [u, 0.346, z], [u, 1.141, z], 0.098, 0.071, 22)
    k.bar(ink, [x + side * 0.21, 1.49, z], [x + side * 0.258, 1.04, z + 0.032], 0.057, 0.078)
    oval(ink, side * 0.203, 1.509, 0, 0.086, 0.092, 0.084)
    oval(white, side * 0.26, 0.991, 0.039, 0.051, 0.088, 0.052)
  }
  oval(ink, 0, 1.32, 0, 0.227, 0.343, 0.153)
  k.bar(ink, [x, 0.895, z - 0.078], [x, 1.35, z - 0.062], 0.175, 0.201, 20)
  oval(red, 0, 1.307, 0.076, 0.14, 0.291, 0.108)
  oval(white, 0, 1.518, 0.134, 0.103, 0.144, 0.066)
  for (let i = 0; i < 3; i++) oval(0xcf9e4e, 0, 1.22 + i * 0.065, 0.183, 0.013, 0.013, 0.01)
  oval(white, 0, 1.765, 0.024, 0.136, 0.179, 0.138)
  oval(white, 0, 1.734, 0.157, 0.026, 0.04, 0.039)
  for (const s of [-1, 1]) {
    oval(ink, s * 0.052, 1.78, 0.149, 0.011, 0.012, 0.012)
    oval(ink, s * 0.052, 1.805, 0.151, 0.04, 0.009, 0.011, 0.12 * s)
    oval(ink, s * 0.039, 1.698, 0.156, 0.056, 0.019, 0.029, -0.33 * s)
    oval(ink, s * 0.044, 1.547, 0.199, 0.047, 0.031, 0.02)
  }
  oval(ink, 0, 1.622, 0.113, 0.039, 0.053, 0.018)
  k.bar(ink, [x, 1.853, z], [x, 1.878, z], 0.19, 0.19, 28)
  k.bar(striped, [x, 1.877, z], [x, 2.087, z], 0.133, 0.123, 28)
  k.bar(ink, [x, 1.876, z], [x, 1.923, z], 0.129, 0.129, 28)
  k.bar(red, [x, 2.086, z], [x, 2.094, z], 0.133, 0.133, 28)
  for (const s of [-1, 1]) {
    const x = 1.54 + s * 0.72
    k.box(timber, x, 0.5, -3.12, 0.586, 0.97, 0.085, 0, 0, -0.14)
    k.box(0x21272a, x, 0.512, -3.06, 0.518, 0.86, 0.03, 0, 0, -0.14)
    const menu = sign(256, 384, (c, w, h) => {
      c.fillStyle = '#23252b'
      c.fillRect(0, 0, w, h)
      c.fillStyle = cream
      c.textAlign = 'center'
      c.font = 'italic bold 49px Georgia'
      c.fillText(s < 0 ? 'Welcome!' : 'Tonight', 128, 90, 239)
      c.fillRect(25, 120, 206, 3)
      c.font = 'italic 43px Georgia'
      c.fillStyle = s < 0 ? '#a0eadc' : '#dbc2f0'
      c.fillText(s < 0 ? 'Please seat' : 'Trivia', 128, 197, 220)
      c.fillText(s < 0 ? 'yourself' : '& Bingo', 128, 259, 217)
      c.fillStyle = cream
      c.font = 'bold 21px Arial'
      c.fillText('BROTHERS', 128, 338)
    })
    k.flat(menu, x, 0.51, -3.031, 0.49, 0.8, 0, -0.14)
  }
  k.shade(1.54, -3.3, 3.4, 1.44)
  k.block(1.54, -3.3, 2.11, 1)
}
function gallery(k: RoomKit, timber: T.Material, floor: T.Material, brand: T.Material) {
  // The only opening in the upper railing is the top of the stair.
  k.box(floor, 0, level - 0.135, -(21 + end) / 2, 13, 0.27, 21 - end)
  k.box(floor, 5.32, level - 0.135, -2.575, 2.36, 0.27, 7.75)
  k.box(floor, 0, level - 0.135, 2.41, 13, 0.27, 2.22)
  const wire = sign(
    128,
    128,
    (c, w, h) => {
      c.fillStyle = '#302623'
      for (let i = 0; i < 16; i++) {
        c.fillRect(i * 8, 0, 1, h)
        c.fillRect(0, i * 8, w, 1)
      }
    },
    true,
  )
  wire.side = T.DoubleSide
  const towns = ['BLOOMINGTON, IN', 'MADISON, WI', 'WEST LAFAYETTE, IN', 'COLUMBUS, OH', 'LA CROSSE, WI']
  let index = 0
  function rail(x: number, z: number, yaw: number, count: number, width: number) {
    const dx = Math.cos(yaw),
      dz = -Math.sin(yaw)
    for (let i = 0; i < count; i++) {
      const u = x + dx * width * (i + 0.5),
        v = z + dz * width * (i + 0.5)
      k.box(timber, u, level + 0.05, v, width, 0.32, 0.16, 0, yaw)
      k.box(timber, u, level + 1, v, width, 0.085, 0.21, 0, yaw)
      k.box(timber, u - (dx * width) / 2, level + 0.5, v - (dz * width) / 2, 0.101, 1.05, 0.101)
      k.flat(wire, u, level + 0.58, v, width, 0.78, yaw)
      const a = u - dz * 0.108,
        b = v + dx * 0.108
      k.flat(brand, a, 3.23, b, width * 0.89, 0.427, yaw)
      k.label(
        towns[index++ % towns.length],
        a,
        2.925,
        b,
        width * 0.89,
        0.184,
        yaw,
        burgundy,
        cream,
        'bold 65px Arial',
      )
    }
  }
  rail(-4.35, -end, 0, 7, 8.49 / 7)
  rail(4.14, -end, -pi / 2, 6, 7.75 / 6)
  rail(4.14, 1.3, pi, 9, 10.49 / 9)
  const count = 20
  for (let i = 0; i < count; i++) {
    const y = ((i + 1) * level) / count,
      z = -start - ((i + 0.5) * run) / count
    k.box(timber, -5.38, y / 2, z, 2.03, y, run / count)
    k.box(0x978874, -5.38, y + 0.008, z, 1.96, 0.017, 0.297)
    k.box(k.black, -5.38, y + 0.018, z + 0.114, 1.94, 0.008, 0.033)
    for (const x of [-6.32, -4.38]) k.box(k.black, x, y + 0.42, z, 0.026, 1.03, 0.026)
  }
  for (const x of [-6.32, -4.38]) {
    k.bar(timber, [x, 1, -start], [x, level + 1, -end], 0.066)
    k.bar(k.black, [x, 0.73, -start], [x, level + 0.73, -end], 0.024)
    k.box(timber, x, 0.54, -start, 0.132, 1.09, 0.132)
  }
  k.box(0x873e21, 0, 4.94, -9.91, 13, 3.44, 0.12)
  k.label('RED & WHITE', 0, 5.15, -9.81, 4.21, 0.98, 0, burgundy, cream)
  for (let i = -4; i <= 4; i++) {
    const x = i * 1.26
    k.bar(k.black, [x, 3.41, -9], [x, 4.13, -9], 0.046)
    k.bar(k.black, [x, 3.41, -9], [x, 3.48, -9], 0.114, 0.233)
    k.bar(0x98252c, [x, 4.11, -9], [x, 4.175, -9], 0.217, 0.22, 16)
    k.shade(x, -9, 1.11, 1.11, 3.41)
  }
  k.box(timber, 0, 4.47, -9.56, 12.74, 0.09, 0.54)
}
function tables(k: RoomKit, timber: T.Material) {
  const top = finish(0x972a26, 0.31)
  for (let i = 0; i < 5; i++) {
    const z = -5.44 - 2.97 * i,
      x = -1.91
    k.box(timber, x, 1.01, z, 2.18, 0.097, 1.03, 0.028)
    k.box(top, x, 1.064, z, 2.146, 0.021, 0.993)
    for (const dx of [-0.7, 0.7]) {
      k.bar(k.black, [x + dx, 0, z], [x + dx, 1, z], 0.058)
      for (const dz of [-0.8, 0.8]) {
        const u = x + dx * 0.86,
          v = z + dz
        k.bar(timber, [u, 0.67, v], [u, 0.74, v], 0.219, 0.223, 14)
        k.bar(k.black, [u, 0.012, v], [u, 0.685, v], 0.041)
        k.bar(k.black, [u, 0.012, v], [u, 0.071, v], 0.119, 0.245, 14)
        k.shade(u, v, 1, 1)
      }
    }
    k.box(k.black, x, 1.129, z, 0.369, 0.118, 0.233)
    for (const d of [-0.11, 0, 0.11])
      k.bar(d < 0 ? 0xb02f1a : d > 0 ? 0xe1a219 : 0xf9e9cd, [x + d, 1.13, z], [x + d, 1.34, z], 0.031, 0.049)
    k.shade(x, z, 3.28, 2.6)
    k.block(x, z, 2.16, 2.08)
    if (i === 0) continue
    // Wall banquettes with individual framed pennants.
    for (const dz of [-1.04, 1.04]) {
      k.box(timber, -5.41, 0.29, z + dz, 1.78, 0.58, 0.61, 0.035)
      k.box(0x843124, -5.41, 0.585, z + dz, 1.76, 0.097, 0.594, 0.031)
      k.box(timber, -5.41, 0.868, z + dz * 1.22, 1.8, 0.83, 0.162, 0.028)
    }
    k.box(timber, -5.46, 0.783, z, 1.75, 0.085, 0.824)
    k.bar(k.black, [-5.45, 0, z], [-5.45, 0.773, z], 0.064)
    k.block(-5.43, z, 1.83, 2.684)
    k.box(timber, -6.335, 1.97, z, 0.09, 1.37, 1.067)
    k.label(i % 2 ? 'IU' : 'B', -6.274, 1.97, z, 0.926, 1.22, pi / 2, burgundy, cream)
  }
}
function walk(k: RoomKit, x: number, z: number, height: number) {
  if (Math.abs(x) > 6.07 || z > 2.97 || z < -20.48) return
  // Use prior elevation to distinguish the landing from the same floor plan beneath it.
  if (x < -4.66 && z < -start && z > -end) {
    const target = ((-z - start) * level) / run
    if (Math.abs(height - target) < 0.11) return target
    return
  }
  if (height > level - 0.11) {
    if (z >= -8.48 && z <= -end - 0.28) return level
    if (z <= -end && z > -end - 0.32 && x < -4.66) return level
    if (z >= -end - 0.31 && (x > 4.45 || z > 1.61)) return level
    return
  }
  if (height > 0.11) return
  if (x < -4.045 && z < (x < -4.66 ? -start : -0.1) && z > -end - 0.26) return
  if (k.clear(x, z)) return 0
}
export function brothers() {
  const k = new RoomKit('Brothers Bar & Grill', true)
  const timber = wood(0xb1693a),
    floor = wood(0x7f4531, 20, 0.31, 6, 8),
    brick = brickwork(),
    brand = sign(512, 184, logo)
  k.box(floor, 0, -0.07, -8.75, 13, 0.14, 24.5)
  k.box(0x918475, 0, 6.92, -8.75, 13, 0.16, 24.5)
  k.box(brick, 0, 3.45, -21, 13, 6.9, 0.15)
  k.box(timber, 0, 3.45, 3.52, 13, 6.9, 0.17)
  for (const side of [-1, 1]) {
    k.box(brick, side * 6.52, 3.45, -8.75, 0.19, 6.9, 24.5)
    k.box(timber, side * 6.374, 0.563, -8.75, 0.122, 1.126, 24.5)
    k.box(timber, side * 6.309, 1.143, -8.75, 0.153, 0.083, 24.5)
  }
  const glass = sign(64, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#96bbd3')
    g.addColorStop(0.38, '#fff9e4')
    g.addColorStop(0.65, '#ded9b7')
    g.addColorStop(0.75, '#acb19e')
    g.addColorStop(0.8, '#c6baa8')
    g.addColorStop(1, '#dbc8bf')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
  })
  for (let i = -4; i <= 4; i++) {
    for (const y of [1.7, 5.21]) {
      k.box(glass, i * 1.35, y, 3.408, 1.218, 2.51, 0.044)
      k.box(timber, i * 1.35, y + 0.65, 3.358, 1.263, 0.07, 0.05)
    }
  }
  for (const x of [-0.68, 0.68]) {
    k.box(k.black, x, 1.397, 3.319, 0.084, 2.794, 0.104)
    k.box(k.black, x, 2.793, 3.319, 1.398, 0.122, 0.104)
  }
  k.box(k.black, 0, 0.241, 3.338, 1.372, 0.482, 0.072)
  k.box(timber, 0, 1.12, 3.29, 1.32, 0.136, 0.144)
  k.label('EXIT', 0, 2.795, 3.248, 0.527, 0.221, pi, '#9f1621', cream)
  k.flat(brand, 0, 0.015, -1.41, 2.6, 1.17, 0, -pi / 2)
  host(k, timber)
  gallery(k, timber, floor, brand)
  tables(k, timber)
  backbar(k, 6.22, -12.97, 8)
  // Moulded steel panels and darker wood trim beneath the mezzanine.
  const tin = pattern(
    paint(256, 256, (c, w, h) => {
      c.fillStyle = '#dac5a4'
      c.fillRect(0, 0, w, h)
      for (const inset of [3, 12, 19, 29]) {
        c.lineWidth = 5
        c.strokeStyle = '#806851'
        c.strokeRect(inset, inset, w - 2 * inset, h - 2 * inset)
        c.lineWidth = 4
        c.strokeStyle = '#fff0d7'
        c.strokeRect(inset + 2, inset + 2, w - 2 * inset - 4, h - 2 * inset - 4)
      }
      c.lineWidth = 5
      for (let i = 0; i < 8; i++) {
        c.save()
        c.translate(128, 128)
        c.rotate((i * pi) / 4)
        c.beginPath()
        c.ellipse(0, 49, 17, 42, 0, 0, 2 * pi)
        c.strokeStyle = '#95795e'
        c.stroke()
        c.strokeStyle = '#fce8c8'
        c.lineWidth = 3
        c.stroke()
        c.restore()
      }
    }),
    17,
    19,
  )
  k.flat(tin, 0, 3.125, -13.72, 12.9, 14.47, 0, pi / 2)
  for (const side of [-1, 1]) {
    k.box(timber, side * 6.236, 3.013, -13.72, 0.26, 0.238, 14.47)
    k.box(0x633519, side * 6.281, 2.889, -13.72, 0.27, 0.079, 14.47)
    k.box(timber, side * 6.246, 6.519, -3.21, 0.264, 0.232, 13.35)
  }
  const neon = sign(
    512,
    192,
    (c) => {
      const path = new Path2D(
        'M88 146L156 125L139 87L68 66L125 60L155 61L159 49L85 12L255 32L315 65L368 26L401 31L451 82L400 78L379 64L374 91L428 116L446 154L407 127L313 127L225 142L211 172L183 168L188 134L145 158L88 146ZM147 37L243 53L288 82L213 64ZM352 73L324 95L318 114L350 107Z',
      )
      c.lineJoin = 'round'
      c.lineWidth = 10
      c.strokeStyle = '#ff3509'
      c.shadowColor = '#ff2300'
      c.shadowBlur = 16
      c.stroke(path)
      c.lineWidth = 4
      c.strokeStyle = '#ffda71'
      c.stroke(path)
    },
    true,
  )
  k.flat(neon, 6.302, 2.743, -3.18, 2.05, 0.726, -pi / 2)
  const chalk = sign(512, 256, (c, w, h) => {
    c.fillStyle = '#312c31'
    c.fillRect(0, 0, w, h)
    c.textAlign = 'center'
    c.fillStyle = '#f6e4ba'
    c.font = 'italic bold 57px Georgia'
    c.fillText('Kitchen Open', 256, 73)
    c.fillStyle = '#d6eee1'
    c.font = 'italic 33px Georgia'
    c.fillText('Cheese curds   •   Wings', 256, 139)
    c.fillText('Burgers   •   Nachos', 256, 196)
  })
  for (const x of [-3.96, 3.96]) {
    k.box(timber, x, 1.936, -20.861, 2.893, 1.63, 0.122)
    k.flat(chalk, x, 1.936, -20.78, 2.71, 1.441)
  }
  for (const z of [-2.44, -4.61]) {
    const x = 5.35
    k.box(timber, x, 1.016, z, 1.094, 0.082, 0.814, 0.023)
    k.bar(k.black, [x, 0, z], [x, 1, z], 0.064)
    k.shade(x, z, 1.67, 1.89)
    for (const d of [-0.677, 0.677]) {
      k.bar(k.black, [x, 0, z + d], [x, 0.672, z + d], 0.044)
      k.bar(k.black, [x, 0, z + d], [x, 0.061, z + d], 0.091, 0.227)
      k.bar(0x962c29, [x, 0.672, z + d], [x, 0.747, z + d], 0.209, 0.209, 16)
    }
    k.block(x, z, 1.106, 1.827)
  }
  const { board, replay } = sportsBroadcast()
  for (let i = 0; i < 4; i++) {
    const z = -8.17 - i * 3.2
    k.box(k.black, 5.625, 2.28, z, 0.16, 1.04, 1.806)
    k.flat(board, 5.529, 2.28, z, 1.73, 0.98, -pi / 2)
  }
  k.box(k.black, 0.2, 1.935, -20.792, 3.58, 2.065, 0.206)
  k.flat(board, 0.2, 1.93, -20.669, 3.45, 1.939)
  k.box(k.black, 1.24, 2.537, -6.34, 2.43, 0.739, 0.091)
  k.label('BEER PONG', 1.245, 2.69, -6.279, 2.3, 0.332, 0, '#1c3355', '#f4efe5', 'bold 98px Arial')
  k.label('TOURNAMENT', 1.245, 2.368, -6.279, 2.3, 0.307, 0, '#1c3355', '#f4efe5', 'bold 89px Arial')
  k.label('HOME OF THE HOOSIERS', 6.309, 2.15, 0.321, 2.36, 0.705, -pi / 2, burgundy, cream)
  const mural = sign(512, 184, (c, w, h) => {
    c.fillStyle = '#e5c691'
    c.fillRect(0, 0, w, h)
    c.textAlign = 'center'
    c.fillStyle = '#c62d20'
    c.shadowColor = '#220909'
    c.shadowOffsetX = 6
    c.shadowOffsetY = 7
    c.font = '1000 83px Arial'
    c.fillText('McDANIEL', 254, 76, 471)
    c.fillText('FURNITURE', 254, 162, 471)
  })
  k.flat(mural, 6.368, 1.808, -3.18, 3.52, 1.18, -pi / 2)
  for (const x of [-3.81, 3.44]) {
    k.box(timber, x, 1.605, -6.66, 0.235, 3.21, 0.235)
    k.block(x, -6.66, 0.235, 0.235)
  }
  for (let z = 2.32; z > -10; z -= 1.8) k.box(timber, 0, 6.682, z, 13, 0.273, 0.183)
  k.bar(k.silver, [-3.5, 2.841, -20.9], [-3.5, 2.841, -6.66], 0.174, 0.174, 18)
  for (let z = -7.3; z >= -20; z -= 1.3)
    k.add(new T.TorusGeometry(0.181, 0.014, 5, 18), k.silver, -3.5, 2.841, z)
  for (let i = 0; i < 7; i++) {
    const z = -1.7 - i * 2.81,
      y = i < 2 ? 4.96 : 2.651
    for (const x of [-1.94, 2.87]) {
      k.bar(k.black, [x, i < 2 ? 6.82 : 3.26, z], [x, y, z], 0.012)
      k.bar(timber, [x, y, z], [x, y + 0.12, z], 0.061, 0.18)
      k.add(new T.SphereGeometry(0.179, 12, 8), k.lamp, x, y - 0.077, z)
    }
  }
  k.point(-0.68, 3.22, -2.48, 19, 9)
  k.point(3.35, 2.55, -11.1, 13, 7, 0xffb459)
  if (!phone && !safeStart) k.point(3.13, 0.62, -12.75, 3.7, 6, 0x4131ff)
  const guests = patrons(
    k,
    [
      [1.53, 0, -8.51, 0.11, 2],
      [1.57, 0, -7.4, -3.11, 1],
      [1.55, 0, -15.36, 0.15, 3],
      [1.7, 0, -14.26, -2.84, 4],
    ],
    false,
  )
  k.done()
  let time = 0
  return {
    scene: k.scene,
    step: (x: number, z: number, y: number) => walk(k, x, z, y),
    update(dt: number, camera: T.PerspectiveCamera, still: boolean) {
      if (!still) replay((time += dt))
      guests(still ? 0 : dt, camera)
    },
    leave() {},
  }
}
