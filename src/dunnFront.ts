import { atlasContext } from './atlas'
// Kirkwood at Dunn. Frontage details from the supplied May 2019 Kilroy's
// and April 2026 N Dunn panoramas. No street-view pixels used as textures.
import * as T from 'three/webgpu'
import { add, box, rail, material, m, type Mat, type Point } from './builder'
import { level, randomSource } from './site'
import { vec3 } from 'three/tsl'

const pi = Math.PI,
  turn = pi / 2
const ink = material(0x272527, '', 0.55, 0.14)
const black = material(0x14161a)
const cream = material(0xeee3ce)
const clapboard = material(0xdbc0a4, '', 0.86)
const cherry = material(0x992632, '', 0.55)
const maple = material(0xad6438, 'bark', 0.63, 0.02, 0.07)
const cobalt = material(0x164685, '', 0.7)
const sunny = material(0xf3b653)
const pale = material(0xd7d9dc, '', 0.61, 0.1)
const leaf = material(0x57823b, 'ground', 0.95, 0, 0.21)
const lamp = material(0xffdfaa)
lamp.emissiveNode = vec3(2.4, 1.67, 0.84)
const tint = material(0x91abbd, '', 0.109, 0.42)
tint.transparent = true
tint.opacity = 0.22
tint.depthWrite = false
tint.envMapIntensity = 1.46

// The round signs, artwork in the windows and fabric valances share one
// texture page. Coordinates for both discs and flat signs use the same UVs.
const sheet = document.createElement('canvas')
const ctx = atlasContext(sheet, 2048, 2048)
const art = material(0xffffff, '', 0.52)
const atlas = new T.CanvasTexture(sheet)
atlas.colorSpace = T.SRGBColorSpace
atlas.anisotropy = 8
art.map = atlas
function paint(id: number, bg: string, draw: (c: CanvasRenderingContext2D) => void) {
  ctx.save()
  ctx.translate((id % 4) * 512, Math.floor(id / 4) * 512)
  ctx.beginPath()
  ctx.rect(0, 0, 512, 512)
  ctx.clip()
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 512, 512)
  draw(ctx)
  ctx.restore()
}
function label(
  c: CanvasRenderingContext2D,
  str: string,
  h: number,
  size: number,
  fg: string,
  font = 'bold',
  family = 'Arial',
) {
  c.fillStyle = fg
  c.font = font + ' ' + size + 'px ' + family
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(str, 256, h, 476)
}
function signs() {
  const dark = '#262026',
    red = '#ae2d38',
    white = '#fff9df'
  function ring(r: number, bg: string, outline = dark) {
    ctx.fillStyle = bg
    ctx.strokeStyle = outline
    ctx.lineWidth = 7
    ctx.beginPath()
    ctx.arc(256, 256, r, 0, 2 * pi)
    ctx.fill()
    ctx.stroke()
  }
  function arc(str: string, bottom: boolean, fg: string, r: number, span: number, size: number) {
    ctx.font = '900 ' + size + 'px Georgia'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = fg
    ctx.strokeStyle = '#191623'
    ctx.lineWidth = 6
    for (let i = 0; i < str.length; i++) {
      ctx.save()
      ctx.translate(256, 256)
      ctx.rotate((bottom ? -1 : 1) * span * (i / (str.length - 1) - 0.5))
      ctx.translate(0, bottom ? r : -r)
      ctx.strokeText(str[i], 0, 0)
      ctx.fillText(str[i], 0, 0)
      ctx.restore()
    }
  }
  for (const ice of [false, true])
    paint(ice ? 1 : 0, ice ? '#19185a' : dark, (c) => {
      if (ice) {
        ring(242, '#191954', '#80619a')
        ring(145, '#452967', white)
        c.save()
        c.translate(250, 256)
        c.rotate(0.51)
        c.beginPath()
        c.moveTo(-79, -31)
        c.lineTo(80, -31)
        c.lineTo(-3, 154)
        c.closePath()
        c.fillStyle = '#edac62'
        c.fill()
        c.strokeStyle = white
        c.lineWidth = 4
        c.stroke()
        for (const [x, y, bg] of [
          [25, -73, '#fff0b2'],
          [-29, -48, '#e47a92'],
        ] as const) {
          c.fillStyle = bg
          c.beginPath()
          c.arc(x, y, 66, 0, pi * 2)
          c.fill()
        }
        c.restore()
        arc('HARTZELL’S', false, white, 192, 2.59, 51)
        arc('ICE CREAM', true, white, 191, 2.16, 51)
      } else {
        ring(241, '#558a50')
        ring(219, '#edce53')
        for (let i = 0; i < 12; i++) {
          c.save()
          c.translate(256, 256)
          c.rotate((i * pi) / 6)
          c.fillStyle = ['#8bbb59', '#d99471', '#e8c455', '#72b2a0'][i % 4]
          c.beginPath()
          c.moveTo(0, 0)
          c.arc(0, 0, 216, 0, pi / 6)
          c.closePath()
          c.fill()
          c.lineWidth = 6
          c.strokeStyle = dark
          c.stroke()
          c.restore()
        }
        ring(126, '#7495a3')
        ring(109, '#fff1af')
        c.save()
        c.translate(241, 263)
        c.rotate(0.29)
        c.strokeStyle = dark
        c.lineWidth = 11
        c.beginPath()
        c.roundRect(38, -52, 49, 87, 20)
        c.stroke()
        c.fillStyle = '#eeb935'
        c.beginPath()
        c.roundRect(-52, -65, 106, 139, 14)
        c.fill()
        c.stroke()
        for (const u of [-31, 0, 31]) {
          c.fillStyle = '#ffe585'
          c.fillRect(u - 7, -33, 14, 84)
        }
        c.beginPath()
        c.roundRect(-58, -71, 117, 32, 12)
        c.fillStyle = white
        c.fill()
        c.stroke()
        c.restore()
        arc('KILROY’S', false, red, 171, 2.52, 71)
        arc('BAR N GRILL', true, red, 170, 2.58, 48)
      }
    })
  paint(2, '#dbdcda', (c) => label(c, 'Greetings', 257, 295, '#241e28', 'italic 900', 'Georgia'))
  paint(3, '#dfddd3', (c) => {
    c.translate(0, 512)
    c.rotate(-turn)
    label(c, 'Greetings', 241, 100, red, 'italic 900', 'Georgia')
  })
  paint(4, '#ebd6af', (c) => label(c, '1 0 5   N .   D U N N', 258, 305, '#642627', 'bold', 'Georgia'))
  paint(5, '#bdad94', (c) => {
    label(c, 'EST.', 153, 152, '#5b493e')
    label(c, '1975', 356, 189, '#5b493e')
  })
  paint(6, '#b9aaa0', (c) => label(c, '502', 256, 388, '#271f20', '500', 'Georgia'))
  paint(7, '#161619', (c) => {
    c.strokeStyle = '#45ab5b'
    c.lineWidth = 18
    c.strokeRect(25, 13, 462, 486)
    c.shadowColor = '#ff5954'
    c.shadowBlur = 16
    for (let i = 0; i < 4; i++) label(c, 'OPEN'[i], 79 + i * 118, 127, '#ff544c')
  })
  // Hangers and screen-printed tees in Greetings' corner display.
  for (let k = 0; k < 4; k++)
    paint(8 + k, '#25212a', (c) => {
      c.strokeStyle = '#b09a79'
      c.lineWidth = 7
      c.beginPath()
      c.moveTo(245, 0)
      c.lineTo(245, 43)
      c.lineTo(71, 132)
      c.lineTo(433, 132)
      c.lineTo(245, 43)
      c.stroke()
      const color = [white, red, '#34333a', '#931f2a'][k],
        print = k === 0 ? red : white
      c.fillStyle = color
      c.beginPath()
      c.moveTo(177, 56)
      c.quadraticCurveTo(256, 143, 335, 56)
      for (const [x, y] of [
        [419, 87],
        [506, 213],
        [428, 260],
        [394, 192],
        [405, 482],
        [108, 482],
        [118, 193],
        [84, 260],
        [6, 213],
        [93, 87],
      ])
        c.lineTo(x, y)
      c.closePath()
      c.fill()
      const g = c.createLinearGradient(0, 0, 510, 0)
      for (let i = 0; i < 13; i++) g.addColorStop(i / 12, i % 2 ? '#00000024' : '#ffffff0e')
      c.fillStyle = g
      c.fill()
      label(c, k === 2 ? 'HOOSIERS' : 'INDIANA', 185, 64, print, '900', 'Georgia')
      label(c, k === 3 ? '1820' : 'IU', 295, k === 3 ? 93 : 146, print, '900', 'Georgia')
      label(c, 'B L O O M I N G T O N', 409, 23, print)
    })
  paint(12, '#214678', (c) => label(c, 'HARTZELL’S  ICE  CREAM', 242, 266, white))
  paint(13, '#171925', (c) => {
    label(c, 'KILROY’S', 193, 218, '#ffd565', 'bold', 'Georgia')
    label(c, 'O N   K I R K W O O D', 375, 109, white)
  })
  paint(14, '#a12427', (c) => label(c, 'HOMEMADE', 265, 282, white))
  paint(15, '#bbac97', (c) => {
    c.strokeStyle = '#282427'
    c.lineWidth = 14
    c.lineCap = 'round'
    c.beginPath()
    c.moveTo(31, 304)
    c.lineTo(478, 304)
    c.moveTo(115, 286)
    c.arc(253, 286, 138, pi, 2 * pi)
    c.stroke()
    c.fillStyle = '#282427'
    for (const x of [201, 301]) {
      c.beginPath()
      c.ellipse(x, 240, 21, 33, 0, 0, pi * 2)
      c.fill()
    }
    c.beginPath()
    c.roundRect(225, 244, 54, 126, 26)
    c.fillStyle = '#bbac97'
    c.fill()
    c.stroke()
    for (const x of [54, 83, 112, 387, 416, 445]) {
      c.beginPath()
      c.roundRect(x - 15, 273, 30, 61, 13)
      c.fill()
      c.stroke()
    }
  })
  atlas.needsUpdate = true
}

class Front {
  constructor(
    readonly x: number,
    readonly y: number,
    readonly z: number,
    readonly yaw = 0,
  ) {}
  p(u: number, h: number, d: number): Point {
    return [
      this.x + u * Math.cos(this.yaw) + d * Math.sin(this.yaw),
      this.y + h,
      this.z + d * Math.cos(this.yaw) - u * Math.sin(this.yaw),
    ]
  }
  next(u: number, h = 0, d = 0, angle = 0) {
    return new Front(...this.p(u, h, d), this.yaw + angle)
  }
  floor(u: number, d = 0) {
    const [x, , z] = this.p(u, 0, d)
    return level(x, z) - this.y
  }
  b(mat: Mat, u: number, h: number, d: number, w: number, a: number, t: number, tone = 1, bevel = 0) {
    box(mat, ...this.p(u, h, d), w, a, t, bevel, tone, this.yaw)
  }
  rod(mat: Mat, a: Point, b: Point, r: number, n = 8) {
    rail(mat, this.p(...a), this.p(...b), r, r, n)
  }
  g(g: T.BufferGeometry, mat: Mat, u: number, h: number, d: number, tone = 1, project = true) {
    add(g.rotateY(this.yaw), mat, this.p(u, h, d), tone, 1.7, project)
  }
  art(id: number, u: number, h: number, d: number, w: number, a: number, round = false) {
    const g = round ? new T.CircleGeometry(w / 2, 48) : new T.PlaneGeometry(w, a)
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++)
      uv.setXY(
        i,
        ((id % 4) * 512 + 4 + 504 * uv.getX(i)) / 2048,
        1 - (Math.floor(id / 4) * 512 + 508 - 504 * uv.getY(i)) / 2048,
      )
    this.g(g, art, u, h, d, 1, false)
  }
  disc(id: number, u: number, h: number, d: number, r: number) {
    this.rod(ink, [u, h, d - 0.074], [u, h, d + 0.074], r, 48)
    this.art(id, u, h, d + 0.077, r * 1.95, r * 1.95, true)
  }
}

// Follow the GIS elevation at each vertex, even across the patio's crossfall.
function apron(f: Front, w: number, d: number, mat: Mat, scale: number, lift = 0.018) {
  const g = new T.PlaneGeometry(w, d, Math.ceil(w / 0.48), Math.ceil(d / 0.48))
    .rotateX(-turn)
    .translate(w * 0.5, 0, d * 0.5)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i),
      v = p.getZ(i)
    p.setY(i, f.floor(u, v) + lift)
  }
  g.computeVertexNormals()
  add(g.rotateY(f.yaw), mat, f.p(0, 0, 0), 1, scale)
}

function ashlar(f: Front, w: number, h: number, seed: number) {
  const rng = randomSource(seed)
  const rows = Math.ceil(h / 0.255),
    rise = h / rows
  for (let j = 0; j < rows; j++) {
    let a = 0
    while (a < w - 0.01) {
      let span = 0.47 + rng() * 0.86
      if (a + span + 0.27 > w) span = w - a
      const depth = 0.046 + rng() * 0.018
      f.b(m.stone, a + span * 0.5, (j + 0.5) * rise, depth * 0.5, span - 0.012, rise - 0.011, depth, 0.67 + rng() * 0.28)
      a += span
    }
  }
}

function windowBay(f: Front, w: number, h: number, count: number, merch = false) {
  f.b(black, 0, 0, 0.083, w + 0.086, h + 0.086, 0.084)
  f.b(m.pane, 0, 0, 0.129, w, h, 0.013, 0.48)
  for (let i = 0; i <= count; i++) {
    const x = w * (i / count - 0.5)
    f.b(ink, x, 0, 0.203, 0.069, h + 0.052, 0.155)
    if (i < count) {
      const u = x + w / (2 * count)
      if (merch) {
        f.rod(m.iron, [u - (w / count) * 0.5, h * 0.439, 0.17], [u + (w / count) * 0.5, h * 0.439, 0.17], 0.015)
        for (let k = 0; k < 2; k++)
          f.art(8 + ((i + 3 * k) % 4), u, h * (k - 0.5) * 0.455, 0.169, w / count - 0.067, h * 0.44)
      } else {
        f.b(i % 3 === 0 ? maple : ink, u, -h * 0.344, 0.156, w / count - 0.058, h * 0.267, 0.025, 0.57)
        f.b(ink, u, 0.012, 0.208, w / count, 0.057, 0.137)
      }
    }
  }
  f.b(tint, 0, 0, 0.249, w, h, 0.008)
  for (const s of [-1, 1]) f.b(ink, 0, s * h * 0.5, 0.207, w + 0.062, 0.078, 0.152)
  f.b(m.stone, 0, -h * 0.5 - 0.083, 0.185, w + 0.243, 0.094, 0.373, 0.84)
}

function entry(f: Front, double = false, light = false) {
  const mat = light ? cream : maple,
    w = double ? 1.862 : 1.036
  f.b(ink, 0, 1.14, 0.07, w + 0.131, 2.285, 0.133)
  for (const u of double ? [-0.461, 0.461] : [0]) {
    f.b(mat, u, 1.12, 0.143, 0.908, 2.205, 0.056)
    f.b(m.pane, u, light ? 1.811 : 1.316, 0.178, 0.714, light ? 0.489 : 1.35, 0.018)
    for (const s of [-1, 1]) {
      f.b(mat, u + s * 0.122, light ? 1.811 : 1.316, 0.205, 0.028, light ? 0.489 : 1.35, 0.047)
      f.b(mat, u, (light ? 1.811 : 1.316) + s * (light ? 0.074 : 0.23), 0.205, 0.723, 0.03, 0.047)
    }
    const a = double ? -Math.sign(u) : 1
    f.rod(m.brass, [u + a * 0.374, 0.937, 0.282], [u + a * 0.374, 1.225, 0.282], 0.018)
    for (const h of [0.937, 1.225]) f.rod(m.brass, [u + a * 0.374, h, 0.17], [u + a * 0.374, h, 0.282], 0.018)
  }
  f.b(m.cast, 0, 0.028, 0.19, w + 0.106, 0.074, 0.411)
}

function arch(f: Front, r: number, width: number, steps: number, full = false) {
  const count = full ? steps * 2 : steps
  for (let i = 0; i < count; i++) {
    const angle = ((i + 0.5) * pi) / steps
    const g = new T.BoxGeometry((pi * r) / steps - 0.008, width, 0.125).rotateZ(angle - pi / 2)
    f.g(g, full ? m.cast : m.red, r * Math.cos(angle), r * Math.sin(angle), 0.131, 0.76 + 0.129 * Math.cos(i * 12.321))
  }
}

function fence(f: Front, w: number) {
  const n = Math.ceil(w / 2.3)
  for (let j = 0; j <= n; j++) {
    const u = (w * j) / n,
      y = f.floor(u)
    f.b(m.iron, u, y + 0.62, 0, 0.058, 1.265, 0.058)
    f.b(ink, u, y + 1.242, 0, 0.081, 0.068, 0.081)
    if (j === n) break
    const x = u + w / n,
      end = f.floor(x)
    for (const h of [0.097, 1.019, 1.145]) f.rod(m.iron, [u, y + h, 0], [x, end + h, 0], 0.017, 6)
    const count = Math.ceil(w / n / 0.153)
    for (let i = 1; i < count; i++) {
      const v = u + ((x - u) * i) / count
      f.b(m.iron, v, f.floor(v) + 0.623, 0, 0.018, 1.084, 0.018)
    }
  }
}

function picnic(f: Front) {
  for (let i = -2; i <= 2; i++) f.b(cherry, 0, 0.756, i * 0.149, 1.866, 0.056, 0.142, 1.05 + 0.043 * i)
  for (const s of [-1, 1]) {
    f.b(cherry, 0, 0.464, s * 0.638, 1.883, 0.061, 0.264, 0.94)
    f.b(cherry, s * 0.612, 0.395, 0, 0.094, 0.115, 1.467, 0.78)
    for (const d of [-1, 1])
      f.g(new T.BoxGeometry(0.092, 0.893, 0.113).rotateX(0.629 * d), cherry, s * 0.612, 0.37, -d * 0.431, 0.89)
  }
}

function bar(f: Front) {
  // Open service window. The back bar, taps and lintel have real depth.
  f.b(black, 0, 1.823, -1.749, 5.92, 1.662, 0.109)
  f.b(maple, 0, 1.096, -0.12, 6.117, 0.107, 0.89, 0.57)
  f.b(ink, 0, 1.166, -0.1, 6.175, 0.039, 0.854)
  for (const u of [-2.918, 2.918]) f.b(ink, u, 1.831, -0.022, 0.09, 1.38, 0.151)
  for (let j = 0; j < 3; j++) {
    const y = 1.15 + 0.474 * j
    f.b(maple, 0, y, -1.517, 5.71, 0.053, 0.36, 0.61)
    f.b(lamp, 0, y - 0.047, -1.607, 5.13, 0.016, 0.021, 0.53)
    for (let i = 0; i < 19; i++) {
      const x = (i - 9) * 0.281,
        h = 0.179 + 0.077 * (0.5 + 0.5 * Math.sin(i * 74 + j))
      const mat = [m.brass, leaf, m.pane, maple][(j + i) % 4]
      f.rod(mat, [x, y + 0.03, -1.496], [x, y + h, -1.496], 0.067, 6)
      f.rod(mat, [x, y + h, -1.496], [x, y + h + 0.078, -1.496], 0.025, 6)
      f.b(i % 2 ? cream : cherry, x, y + 0.122, -1.428, 0.093, 0.076, 0.009, 0.69)
    }
  }
  for (const x of [-1.6, 0.68, 1.51]) {
    f.rod(m.brass, [x, 1.16, -0.165], [x, 1.412, -0.165], 0.036)
    f.rod(m.brass, [x - 0.11, 1.41, -0.16], [x + 0.11, 1.41, -0.16], 0.026)
    for (const s of [-1, 1])
      f.rod(s < 0 ? ink : cherry, [x + s * 0.084, 1.408, -0.16], [x + s * 0.084, 1.551, -0.124], 0.021)
  }
}

function kilroys() {
  const f = new Front(-114.93, level(-119.75, 12.8) + 0.028, 12.8, pi)
  const w = 18.8
  apron(f, w, 2.396, m.brick, 2.314)
  f.b(m.red, w / 2, 2.722, -14.164, w, 8.452, 24.752)
  // Shouldered parapet and two ashlar returns. Leave the opening in the
  // masonry rather than painting a dark rectangle over the wall.
  for (const [a, b] of [
    [0, 6.34],
    [14.22, w],
  ]) {
    f.b(m.cast, (a + b) / 2, 2.723, -0.895, b - a, 8.481, 1.79, 0.69)
    ashlar(f.next(a, -0.49, 0), b - a, 7.475, 43 + a)
    f.b(m.stone, (a + b) / 2, 7.017, -0.171, b - a + 0.024, 0.122, 0.571, 0.89)
  }
  f.b(m.red, 10.28, 5.01, -0.857, 7.889, 4.955, 1.825, 1.08)
  for (const x of [6.798, 13.764]) f.b(m.red, x, 1.272, -0.839, 0.916, 2.565, 1.784)
  f.b(m.red, 10.28, -0.217, -0.842, 7.89, 2.562, 1.79)
  f.b(m.red, 10.28, 7.739, -0.857, 5.37, 0.524, 1.825, 1.094)
  for (const [u, y, width] of [
    [10.28, 8.031, 5.412],
    [6.967, 7.515, 1.279],
    [13.593, 7.515, 1.279],
  ])
    f.b(m.cast, u, y, -0.084, width, 0.066, 0.448, 0.69)
  const rng = randomSource(3792)
  for (let i = 0; i < 29; i++) {
    const u = 6.653 + rng() * 7.237,
      y = 3.52 + Math.floor(rng() * 15) * 0.247
    f.b(i % 5 ? m.cast : ink, u, y, 0.061 + 0.001 * i, 0.32 + rng() * 0.334, 0.123, 0.018, 0.71 + rng() * 0.203)
  }
  f.art(5, 10.28, 7.523, 0.086, 0.615, 0.488)
  // Stained-glass roundel, paired dark concentric trims and radiating stones.
  arch(f.next(10.28, 5.558), 1.239, 0.176, 24, true)
  f.disc(0, 10.28, 5.558, 0.222, 1.161)
  f.g(new T.TorusGeometry(1.143, 0.034, 6, 48), m.iron, 10.28, 5.558, 0.311)
  for (const [u, width, n] of [
    [3.372, 4.788, 4],
    [16.531, 3.564, 3],
  ]) {
    f.b(m.red, u, 4.988, 0.071, width + 0.718, 2.229, 0.055)
    windowBay(f.next(u, 4.983, 0.022), width, 1.962, n)
  }
  f.art(15, 1.749, 1.523, 0.092, 1.647, 1.647)
  arch(f.next(1.741, 1.582), 0.996, 0.097, 23)
  f.art(6, 3.246, 2.217, 0.102, 0.524, 0.286)
  for (const u of [4.987, 15.693]) {
    const b = f.next(u, f.floor(u) + 0.027)
    entry(b, true)
    b.art(7, 1.145, 1.635, 0.115, 0.255, 0.711)
    b.b(black, -1.112, 1.31, 0.12, 0.19, 2, 0.105)
    b.b(black, 1.145, 1.308, 0.083, 0.291, 2.018, 0.06)
  }
  bar(f.next(10.28))
  // Steel canopy and tie rods with small recessed downlights.
  f.b(ink, w / 2, 2.872, 0.641, w - 0.102, 0.236, 1.462)
  f.b(ink, w / 2, 2.943, 1.374, w - 0.076, 0.365, 0.107)
  for (let j = 0; j < 21; j++) {
    const u = 0.715 + j * 0.864
    f.rod(lamp, [u, 2.74, 1.227], [u, 2.774, 1.227], 0.032)
  }
  for (const u of [0.43, 6.509, 14, 18.39]) {
    const bottom = f.floor(u, 0.784)
    f.b(ink, u, (bottom + 2.769) / 2, 0.784, 0.154, 2.792 - bottom, 0.153)
    f.b(m.iron, u, 4.347, 0.093, 0.212, 0.204, 0.087)
    f.rod(m.iron, [u, 4.363, 0.133], [u, 2.999, 1.295], 0.023)
  }
  for (const u of [1.874, 8.733, 11.632, 17.536]) picnic(f.next(u, f.floor(u, 1.27) + 0.019, 1.27))
  for (const [a, b] of [
    [0, 3.77],
    [6.203, 14.437],
    [16.946, w],
  ])
    fence(f.next(a, 0, 2.36), b - a)
  for (const end of [0, w]) {
    fence(f.next(end, 0, 2.36, turn), 2.37)
    const side = end === 0 ? f.next(0, 0, -26.54, -turn) : f.next(w, 0, 0, turn)
    // Recessed party-room windows, stone sills, stringcourse and downpipes.
    for (let i = 0; i < 7; i++) {
      const u = 1.789 + i * 3.744,
        dy = side.floor(u)
      windowBay(side.next(u, 5.032), 2.54, 1.671, 2)
      if (i !== 4) windowBay(side.next(u, dy + 1.647), 2.579, 1.711, 2)
      else entry(side.next(u, dy + 0.012), true)
    }
    for (const u of [0.407, 13.069, 26.119]) {
      const low = side.floor(u)
      side.rod(ink, [u, low, 0.136], [u, 6.829, 0.136], 0.048)
    }
    side.b(m.cast, 13.27, 6.976, 0, 26.568, 0.153, 0.426)
    side.b(m.cast, 13.27, 3.648, 0.071, 26.55, 0.192, 0.237)
    const center = end === 0 ? 20.45 : 6.09
    side.b(ink, center, 3.639, 0.24, 6.41, 0.744, 0.138)
    side.art(13, center, 3.639, 0.314, 6.295, 0.683)
  }
  // A continuous flat roof sits below the street parapet.
  f.b(ink, 9.39, 6.979, -13.41, 18.317, 0.097, 25.701)
  for (const u of [4.32, 13.003]) {
    f.b(m.cast, u, 7.41, -12, 2.06, 0.926, 2.567, 0.87)
    for (let i = 0; i < 5; i++) f.b(ink, u, 7.105 + 0.131 * i, -10.688, 1.827, 0.069, 0.059)
  }
}

function awning(f: Front, w: number, color: Mat, brand = -1) {
  const slope = 0.543,
    fabric = new T.BoxGeometry(w, 0.058, 1.232).rotateX(slope)
  f.g(fabric, color, 0, 2.913, 0.554)
  f.b(color, 0, 2.452, 1.089, w, 0.331, 0.063)
  if (brand >= 0) f.art(brand, 0, 2.449, 1.124, brand === 2 ? 1.256 : w * 0.949, 0.265)
  for (const d of [-1, 1]) {
    const u = d * (w / 2 - 0.057)
    f.rod(m.iron, [u, 2.427, 0.056], [u, 2.427, 1.082], 0.016)
    f.rod(m.iron, [u, 3.174, 0.055], [u, 2.444, 1.082], 0.014)
  }
  // Narrow raised seams on folded metal canopies.
  const n = Math.round(w / 0.155)
  for (let i = 0; i <= n; i++) {
    const x = (i / n - 0.5) * (w - 0.035)
    f.g(new T.BoxGeometry(0.014, 0.012, 1.224).rotateX(slope), color, x, 2.943, 0.573, 0.79)
  }
}

function gable(f: Front, width: number, height: number, depth: number) {
  const s = new T.Shape()
  s.moveTo(-width / 2, 0)
  s.lineTo(0, height)
  s.lineTo(width / 2, 0)
  s.closePath()
  f.g(new T.ExtrudeGeometry(s, { depth, bevelEnabled: false }), clapboard, 0, 0, -depth)
  for (let j = 0; j < height / 0.181; j++) {
    const h = 0.181 * j
    f.b(clapboard, 0, h, 0.014, width * (1 - h / height), 0.027, 0.036, 0.76)
  }
  const span = Math.hypot(width / 2, height)
  for (const d of [-1, 1]) {
    const a = -d * Math.atan2(height, width / 2)
    f.g(
      new T.BoxGeometry(span + 0.186, 0.133, depth + 0.342).rotateZ(a),
      ink,
      d * width * 0.25,
      height * 0.5,
      -depth / 2,
      0.91,
    )
    f.g(
      new T.BoxGeometry(span + 0.208, 0.14, 0.105).rotateZ(a),
      pale,
      d * width * 0.25,
      height * 0.5,
      -depth / 2 + (depth + 0.438) / 2,
    )
  }
}

function residence(f: Front) {
  // The setback wood-framed upper floor peeks over the flat rock-faced
  // storefront. The two bays have independent ridge lines and cornices.
  f.b(clapboard, 15.486, 4.881, -4.449, 15.551, 2.99, 6.74)
  for (let j = 0; j < 12; j++) f.b(clapboard, 15.486, 4.131 + 0.187 * j, -1.061, 15.556, 0.028, 0.044, 0.75)
  for (const u of [8.738, 10.49, 13.98, 16.03, 20.453, 22.21]) {
    windowBay(f.next(u, 5.154, -1.124), 1.046, 1.698, 1)
    for (const s of [-1, 1]) f.b(cream, u + s * 0.561, 5.154, -0.828, 0.092, 1.831, 0.139)
    f.b(cream, u, 6.031, -0.828, 1.218, 0.124, 0.141)
  }
  for (const d of [-1, 1])
    f.g(new T.BoxGeometry(15.963, 0.155, 4.067).rotateX(0.519 * d), m.roof, 15.48, 7.272, -4.437 + d * 1.743, 0.29)
  // End wall is mostly obscured by the adjoining mansard.
  f.b(ink, 15.485, 6.305, -1.023, 15.862, 0.172, 0.327)
  for (const [u, w, rise] of [
    [12.791, 2.834, 1.129],
    [17.747, 3.136, 0.947],
  ]) {
    f.b(clapboard, u, 5.356, -0.865, w, 2.591, 1.102)
    for (let j = 0; j < 14; j++) f.b(clapboard, u, 4.209 + 0.179 * j, -0.303, w, 0.026, 0.052, 0.77)
    for (const d of [-1, 1]) f.b(cream, u + d * (w / 2 - 0.057), 5.389, -0.255, 0.11, 2.586, 0.123)
    gable(f.next(u, 6.62, -0.277), w, rise, 2.804)
    const sashW = u < 15 ? 0.866 : 2.201
    windowBay(f.next(u + 0.163, 5.332, -0.365), sashW, 1.633, u < 15 ? 1 : 2)
    for (const d of [-1, 1]) {
      f.b(cream, u + 0.163 + d * (sashW + 0.104) * 0.5, 5.326, -0.059, 0.106, 1.804, 0.161)
      f.b(cream, u + 0.163, 5.326 + 0.876 * d, -0.061, sashW + 0.203, 0.105, 0.171)
    }
  }
}

function vestibule(side: Front) {
  const a = 14.534,
    f = side.next(a, side.floor(a))
  f.b(m.cast, 0, 1.428, -0.282, 2.011, 3.405, 0.761)
  for (let i = 0; i < 3; i++) {
    const d = 1.135 - 0.282 * i
    f.b(m.red, 0, 0.08 + i * 0.159, d / 2, 2.19 - 0.128 * i, 0.16, d)
    f.b(m.brick, 0, 0.159 + i * 0.159, d / 2, 2.213 - 0.128 * i, 0.032, d + 0.036)
  }
  entry(f.next(0, 0.482, 0.111), false, true)
  for (const s of [-1, 1]) {
    f.b(m.iron, s * 0.943, 1.492, 0.129, 0.128, 0.396, 0.137)
    f.rod(m.lamp, [s * 0.943, 1.532, 0.176], [s * 0.943, 1.721, 0.216], 0.079)
    f.rod(m.lamp, [s * 0.943, 1.409, 0.207], [s * 1.052, 0.976, 1.102], 0.023)
    f.rod(m.lamp, [s * 1.052, 0.16, 1.102], [s * 1.052, 0.976, 1.102], 0.02)
  }
  const r = 1.136,
    y = 2.982
  f.g(new T.SphereGeometry(r, 26, 10, 0, pi, 0, turn).scale(1, 1.04, 0.94), cream, 0, y, 0)
  f.g(new T.CylinderGeometry(r, r, 0.23, 32, 1, false, -turn, pi).scale(1, 1, 0.94), cream, 0, y - 0.114, 0)
  for (let i = 0; i <= 8; i++) {
    const t = (pi * i) / 8
    const pts = []
    for (let j = 0; j <= 10; j++) {
      const a = (turn * j) / 10
      pts.push(
        new T.Vector3(r * Math.sin(a) * Math.cos(t), r * 1.04 * Math.cos(a), r * 0.94 * Math.sin(a) * Math.sin(t)),
      )
    }
    f.g(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 10, 0.011, 5), m.iron, 0, y, 0)
  }
  f.art(4, 0, y - 0.122, 1.074, 1.024, 0.169)
}

function redShop(side: Front) {
  const f = side.next(15.533, side.floor(19.626))
  const w = 8.564
  f.b(cherry, w / 2, 1.164, -0.141, w, 3.42, 0.36)
  for (let i = 0; i < 53; i++) {
    const u = 0.072 + i * 0.161
    f.b(cherry, u, 1.327, 0.059, 0.023, 2.693, 0.033, 0.67 + 0.15 * Math.sin(i))
  }
  f.b(pale, w * 0.5, 3.155, 0.106, w, 1.085, 0.347, 0.91)
  for (let i = 0; i < 72; i++) f.b(pale, 0.045 + i * 0.119, 3.155, 0.286, 0.017, 1.032, 0.019, 0.84)
  f.b(pale, w * 0.5, 3.702, 0.184, w + 0.065, 0.083, 0.357, 0.747)
  // Five framed prints in the strip of red vertical siding.
  for (let i = 0; i < 5; i++) {
    const u = 4.523 + i * 0.461
    f.b(ink, u, 1.639, 0.094, 0.445, 0.695, 0.09)
    f.art(8 + ((3 * i) % 4), u, 1.639, 0.143, 0.391, 0.64)
  }
  const door = f.next(7.514, f.floor(7.514), 0.011)
  entry(door)
  for (const d of [-1, 1]) door.b(maple, d * 0.752, 2.92, 0.334, 0.127, 1.896, 0.154, 0.79)
  door.b(maple, 0, 3.824, 0.338, 1.965, 0.145, 0.251, 0.82)
  door.b(ink, 0, 2.433, 0.316, 1.831, 0.124, 0.713)
  door.b(cherry, 0, 2.371, 0.677, 1.883, 0.121, 0.145)
  const rng = randomSource(105)
  f.b(m.earth, 3.816, 0.088, 0.405, 4.92, 0.279, 0.615)
  for (let i = 0; i < 43; i++) {
    const x = 1.685 + i * 0.101,
      y = 0.563 + rng() * 0.162
    f.g(new T.IcosahedronGeometry(0.341, 1).scale(1, 0.947, 0.707), leaf, x, y, 0.44, 0.594 + rng() * 0.431)
  }
}

function iceCream(side: Front) {
  const f = side.next(24.097, side.floor(29.5)),
    w = 9.923
  f.b(sunny, w * 0.5, 1.105, -4.461, w, 3.697, 9.187)
  f.b(cream, w * 0.5, 4.357, -4.473, w, 2.889, 9.182)
  f.b(ink, w * 0.5, 5.763, -4.506, w + 0.151, 0.175, 9.408)
  f.b(m.roof, w * 0.5, 6.732, -4.88, w, 2.061, 8.394, 0.235)
  f.g(new T.BoxGeometry(w + 0.131, 2.144, 0.125).rotateX(-0.378), m.roof, w * 0.5, 6.73, -0.253, 0.166)
  f.b(pale, w * 0.5, 7.775, -4.826, w + 0.176, 0.085, 8.679, 0.733)
  for (const u of [1.033, 3.343, 5.778, 8.224]) {
    windowBay(f.next(u, 4.23, 0.108), 1.257, 2.08, 1)
    f.b(ink, u, 5.425, 0.394, 0.409, 0.081, 0.374)
    f.b(lamp, u, 5.379, 0.492, 0.207, 0.019, 0.09)
  }
  for (const u of [1.371, 3.287, 8.111]) {
    const g = f.next(u, 6.773, -0.062)
    g.b(cream, 0, 0, -0.293, 1.074, 1.513, 0.841)
    windowBay(g, 0.851, 1.194, 1)
    g.b(ink, 0, 0.767, -0.188, 1.163, 0.117, 0.987)
  }
  for (const u of [1.11, 3.221, 7.623, 9.062]) windowBay(f.next(u, 1.296, 0.133), u < 5 ? 1.734 : 1.161, 1.86, 1)
  entry(f.next(5.42, f.floor(5.42), 0.087))
  awning(f.next(4.951, 0, 0.143), 9.886, cobalt)
  f.art(14, 4.759, 2.454, 1.27, 2.788, 0.261)
  f.art(12, 7.924, 2.454, 1.27, 3.39, 0.259)
  for (const a of [0, pi]) f.next(1.676, 3.086, 1.172, a + turn).art(1, 0, 0, 0.092, 1.301, 1.301, true)
  f.rod(ink, [1.591, 3.086, 1.172], [1.761, 3.086, 1.172], 0.67, 48)
  f.rod(m.iron, [1.676, 3.532, 0.197], [1.676, 3.532, 1.229], 0.023)
  for (const u of [0.205, 4.442, 6.442, 9.742]) {
    f.b(u === 0.205 ? sunny : ink, u, 1.145, 0.243, 0.154, 2.589, 0.287)
    f.b(ink, u, 2.322, 0.244, 0.256, 0.211, 0.303)
  }
}

function greetings() {
  const f = new Front(-160.2, level(-155.6, -11.98) + 0.016, -11.98)
  const side = f.next(9.2, 0, 0, turn)
  apron(side, 34.02, 2.72, m.paving, 8.29)
  apron(side.next(4.383), 6.915, 0.641, m.earth, 1.44, 0.034)
  f.b(m.cast, 4.6, 1.726, -6.924, 9.2, 5.062, 13.848, 0.634)
  f.b(m.cast, 4.589, 1.362, -18.954, 9.079, 4.306, 10.324, 0.74)
  ashlar(f.next(0, -0.267), 9.2, 4.524, 157)
  ashlar(side.next(0, -0.282), 13.836, 4.54, 116)
  f.b(ink, 4.595, 4.272, -0.069, 9.354, 0.076, 0.315)
  side.b(ink, 6.869, 4.272, -0.038, 13.974, 0.076, 0.269)
  entry(f.next(4.555, 0, 0.024), true)
  for (const u of [1.852, 7.308]) windowBay(f.next(u, 1.346), 3.063, 2.019, 4, true)
  awning(f.next(4.601), 8.944, pale, 2)
  windowBay(side.next(2.491, 1.344), 3.779, 2.031, 4, true)
  awning(side.next(2.385), 4.522, pale, 2)
  const g = side.next(12.147, side.floor(12.147))
  g.b(m.iron, 0, 1.158, 0.127, 1.118, 2.337, 0.167)
  g.art(3, 0, 1.143, 0.216, 1.004, 2.161)
  g.b(m.iron, 0.427, 1.098, 0.246, 0.032, 0.233, 0.107)
  awning(g, 1.817, pale, 2)
  // Wall-mounted downlights and the conduit run along the stone parapet.
  for (const u of [3.718, 10.02]) {
    side.b(ink, u, 3.986, 0.139, 0.099, 0.201, 0.115)
    side.rod(ink, [u, 3.997, 0.143], [u, 3.889, 0.365], 0.022)
    side.g(new T.BoxGeometry(0.224, 0.143, 0.257).rotateX(0.347), pale, u, 3.889, 0.319)
    side.g(new T.BoxGeometry(0.198, 0.025, 0.212).rotateX(0.347), lamp, u, 3.812, 0.294)
  }
  side.rod(ink, [3.716, 4.128, 0.112], [10.022, 4.128, 0.112], 0.011)
  for (let i = 0; i < 9; i++) {
    const x = 4.53 + i * 0.768
    side.b(m.cast, x, side.floor(x, 0.64) + 0.046, 0.64, 0.756, 0.064, 0.048, 0.65)
  }
  // Low stone edging and the shaded strip of planting below the side wall.
  const rng = randomSource(111)
  for (let i = 0; i < 30; i++) {
    const u = 4.723 + 0.196 * i
    side.g(
      new T.IcosahedronGeometry(0.133, 0).scale(1.744, 0.756, 1.12),
      leaf,
      u,
      side.floor(u) + 0.055,
      0.21 + rng() * 0.165,
      0.42 + 0.52 * rng(),
    )
  }
  residence(side)
  vestibule(side)
  redShop(side)
  iceCream(side)
}

export function dunnFront() {
  signs()
  kilroys()
  greetings()
}

// Share the storefront artwork with the indoor sign and souvenir cups.
export function kokEmblem(){
  const map=atlas.clone()
  map.repeat.set(.24,.24)
  map.offset.set(.005,.755)
  map.needsUpdate=true
  return new T.MeshBasicMaterial({map,toneMapped:false})
}
