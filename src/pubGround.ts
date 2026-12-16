import { atlasContext } from './atlas'
import * as T from 'three/webgpu'
import { materialColor } from 'three/tsl'
import { m, box, rail, add, material, type Mat, type Point } from './builder'
import { randomSource } from './site'
type Rand = () => number

// Ground-level frontage of Dunnkirk Square in metres. The street is toward
// +Z, with the outer edge of the balcony at Z=0. The parent owns the slab.
const pi = Math.PI
const graphite = 0x19181c,
  steel = 0x66666a,
  cream = 0xf3ecde,
  blue = 0x187fc0,
  copper = 0x96714b
const paint = material(0xffffff, '', 0.71, 0.062)
const glass = material(0x7895a3, '', 0.135, 0.48)
glass.transparent = true
glass.opacity = 0.255
glass.depthWrite = false
const light = material(0xffefce, '', 0.31)
light.emissiveNode = materialColor.rgb.mul(0.94)
const lettering = material(0xffffff, '', 0.71)
lettering.alphaTest = 0.46
lettering.emissiveNode = materialColor.rgb.mul(0.105)
type Finish = Mat | number
type Tile = [number, number, number, number]
type Painter = (ctx: CanvasRenderingContext2D, w: number, h: number) => void

// Lettering, store graphics and the street directory share one mipmapped atlas.
// Everything is drawn locally. The photo references supply layout and colours.
function signs() {
  const canvas = document.createElement('canvas')
  const c = atlasContext(canvas, 2048, 2048)
  const rng = randomSource(430)
  function tile(x: number, y: number, w: number, h: number, bg: string, draw: Painter): Tile {
    c.save()
    c.translate(x + 4, y + 4)
    w -= 8
    h -= 8
    c.beginPath()
    c.rect(0, 0, w, h)
    c.clip()
    if (bg) {
      c.fillStyle = bg
      c.fillRect(0, 0, w, h)
    }
    draw(c, w, h)
    c.restore()
    return [x + 4, y + 4, w, h]
  }
  function text(
    label: string,
    x: number,
    y: number,
    w: number,
    h: number,
    ink: string,
    font = '900 100px Arial, Helvetica, sans-serif',
    stroke = 0,
  ) {
    c.save()
    c.translate(x, y)
    c.font = font
    c.textAlign = 'center'
    c.textBaseline = 'alphabetic'
    const size = c.measureText(label)
    const height = Math.max(1, size.actualBoundingBoxAscent + size.actualBoundingBoxDescent)
    c.scale(w / Math.max(1, size.width), h / height)
    const base = (size.actualBoundingBoxAscent - size.actualBoundingBoxDescent) / 2
    if (stroke) {
      c.lineWidth = stroke
      c.lineJoin = 'round'
      c.strokeStyle = ink
      c.strokeText(label, 0, base)
    }
    c.fillStyle = ink
    c.fillText(label, 0, base)
    c.restore()
  }
  const serif = 'bold 100px Georgia, "Times New Roman", serif'
  const round = 'bold 100px "Arial Rounded MT Bold", Arial, sans-serif'
  const pub = '#18131a',
    white = '#fffaf0',
    red = '#bc1629',
    purple = '#362759'
  function circle(x: number, y: number, r: number, fill: string) {
    c.beginPath()
    c.arc(x, y, r, 0, pi * 2)
    c.fillStyle = fill
    c.fill()
  }
  const jj = tile(0, 0, 1152, 192, '', (_, w, h) => {
    c.font = serif
    const title = 'JIMMY JOHN’S'
    const widths = [...title].map((l) => c.measureText(l).width)
    const total = widths.reduce((a, v) => a + v, 0) + 11 * title.length
    let u = 6
    for (let i = 0; i < title.length; i++) {
      const cw = widths[i]
      if (title[i] !== ' ')
        text(
          title[i],
          (w * (u + cw * 0.5)) / total,
          title[i] === '’' ? h * 0.266 : h * 0.502,
          (w * cw) / total,
          h * (title[i] === '’' ? 0.342 : 0.82),
          white,
          serif,
          3.5,
        )
      u += cw + 11
    }
  })
  const zc = tile(0, 192, 1152, 160, '#007b56', (_, w, h) => {
    text(
      'Z & C TERIYAKI & SUSHI',
      w * 0.5,
      h * 0.51,
      w * 0.952,
      h * 0.672,
      white,
      'italic 900 100px Arial, sans-serif',
      2,
    )
  })
  const medallion = tile(1152, 0, 352, 352, '', (_, w, h) => {
    const r = w * 0.499
    circle(r, r, r, pub)
    circle(r, r, r - 8, white)
    circle(r, r, r - 13, pub)
    circle(r, r, r * 0.727, white)
    circle(r, r, r * 0.699, pub)
    function rim(str: string, side: number, step: number) {
      for (let i = 0; i < str.length; i++) {
        const a = (i - (str.length - 1) / 2) * step
        c.save()
        c.translate(r, r)
        c.rotate(side * a)
        c.fillStyle = white
        c.font = 'bold 27px Georgia'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillText(str[i], 0, -side * r * 0.833)
        c.restore()
      }
    }
    rim('JIMMY JOHN’S', 1, 0.194)
    rim('GOURMET SANDWICHES', -1, 0.143)
    text('JJ', r, r + 6, w * 0.493, h * 0.46, white, serif, 10)
    text('JJ', r, r + 6, w * 0.493, h * 0.46, red, serif, 3)
  })
  const directory = tile(1504, 0, 544, 736, '#e9e1d7', (_, w, h) => {
    const labels = [
      ['JIMMY JOHN’S', pub, white],
      ['THE UPSTAIRS PUB', red, white],
      ['Z & C  TERIYAKI', '#168754', white],
      ['CHASE   ATM', '#1f5692', white],
      ['insomnia cookies', white, purple],
    ]
    labels.forEach(([s, bg, fg], i) => {
      const b = h / labels.length
      c.fillStyle = bg
      c.fillRect(0, i * b, w, b - 3)
      text(s, w * 0.5, (i + 0.483) * b, w * 0.873, b * 0.434, fg, i === 4 ? round : serif)
    })
  })
  const marquee = tile(0, 352, 800, 336, '#f6f2e8', (_, w, h) => {
    for (let j = 0; j < 15; j++) {
      c.fillStyle = '#a498855c'
      c.fillRect(0, (j * h) / 14, w, 1)
    }
    c.fillStyle = pub
    c.fillRect(8, 17, w - 16, 5)
    c.fillRect(8, 95, w - 16, 6)
    text('UPSTAIRS PUB', w * 0.5, 56, w * 0.926, 54, pub, serif)
    text('NFL   SUNDAY   TICKET', w * 0.5, 145, w * 0.827, 45, pub)
    text('EVERY   GAME', w * 0.5, 211, w * 0.556, 45, pub)
    text('FOOTBALL    BEER    FOOD', w * 0.5, 277, w * 0.877, 45, pub)
  })
  function moon(x: number, y: number, r: number) {
    circle(x, y, r, purple)
    circle(x - 4, y + 4, r * 0.763, '#ffe5a2')
    circle(x + r * 0.256, y - r * 0.253, r * 0.74, purple)
    for (const [a, b, s] of [
      [-0.598, 0.183, 0.046],
      [-0.267, 0.433, 0.071],
      [-0.087, 0.666, 0.047],
      [0.34, 0.593, 0.044],
    ]) {
      circle(x + r * a, y + r * b, r * s, purple)
    }
    for (const [a, b] of [
      [0.3, -0.35],
      [0.33, 0.119],
      [-0.124, -0.176],
    ]) {
      c.fillStyle = white
      c.fillRect(x + r * a - 2, y + r * b - 6, 4, 12)
      c.fillRect(x + r * a - 6, y + r * b - 2, 12, 4)
    }
  }
  const insomnia = tile(800, 352, 704, 192, '#ebe9e6', (_, w, h) => {
    moon(92, h * 0.51, h * 0.452)
    text('insomnia', w * 0.635, h * 0.307, w * 0.66, h * 0.431, purple, round, 6)
    text('cookies', w * 0.635, h * 0.736, w * 0.519, h * 0.387, purple, round, 6)
  })
  const sandwich = tile(800, 544, 704, 96, '#b21723', (_, w, h) => {
    text('FREAKY FAST!    ★    FREAKY GOOD!', w / 2, h * 0.504, w * 0.929, h * 0.576, white)
  })
  function chaseMark(x: number, y: number, r: number) {
    c.save()
    c.translate(x, y)
    for (let i = 0; i < 4; i++) {
      c.fillStyle = white
      c.beginPath()
      c.moveTo(-r, -0.36 * r)
      c.lineTo(-0.36 * r, -r)
      c.lineTo(0.33 * r, -r)
      c.lineTo(0.33 * r, -0.43 * r)
      c.lineTo(-0.42 * r, -0.43 * r)
      c.lineTo(-r, 0.15 * r)
      c.fill()
      c.rotate(pi / 2)
    }
    c.restore()
  }
  const bank = tile(800, 640, 704, 96, '#246cb8', (_, w, h) => {
    text('CHASE', w * 0.451, h * 0.511, w * 0.429, h * 0.629, white)
    chaseMark(w * 0.733, h * 0.49, h * 0.338)
  })
  const stripes = tile(0, 688, 320, 656, '#19161e', (_, w, h) => {
    // Curved interference stripes on the left cookie-shop door.
    c.lineWidth = 4.7
    c.strokeStyle = '#e9e6e7'
    for (let i = 1; i < 30; i++) {
      const r = i * 14
      c.beginPath()
      for (let j = 0; j <= 162; j++) {
        const a = (j * 2 * pi) / 162
        const f = r * (1 + 0.172 * Math.sin(5 * a - 1.4 - i * 0.049))
        c.lineTo(w * 0.5 + f * Math.cos(a), h * 0.349 + f * 1.19 * Math.sin(a))
      }
      c.closePath()
      c.stroke()
    }
    for (let i = 0; i < 8; i++) {
      c.lineWidth = 7
      c.beginPath()
      c.moveTo(0, h - 11 * i)
      c.lineTo(w, h - 11 * i)
      c.stroke()
    }
  })
  const poster = tile(320, 736, 336, 480, '#191823', (_, w, h) => {
    moon(w * 0.5, h * 0.189, 71)
    text('WARM COOKIES', w * 0.5, h * 0.436, w * 0.847, 26, white)
    text('DELIVERED LATE', w * 0.5, h * 0.525, w * 0.9, 26, white)
    c.fillStyle = '#b41356'
    c.fillRect(56, h * 0.61, w - 112, h * 0.34)
    text('COOKIE FIX', w * 0.5, h * 0.682, w * 0.523, 25, white)
    for (let j = 0; j < 3; j++) {
      const x = 118 + j * 48,
        y = 392 + rng() * 23
      circle(x, y, 37, '#db9941')
      for (let k = 0; k < 10; k++) circle(x + (rng() - 0.5) * 49, y + (rng() - 0.5) * 48, 5, '#5f3224')
    }
  })
  const atm = tile(656, 736, 368, 480, '#212e3a', (_, w, h) => {
    const sky = c.createLinearGradient(0, 0, w, h * 0.7)
    sky.addColorStop(0, '#0b3056')
    sky.addColorStop(0.8, '#0c87cc')
    c.fillStyle = sky
    c.fillRect(17, 16, w - 34, h * 0.65)
    text('CHASE', w * 0.427, 84, w * 0.482, 31, white)
    chaseMark(w * 0.742, 82, 18)
    text('Welcome', w / 2, 207, w * 0.57, 35, white, round)
    c.fillStyle = '#a9d1f1'
    c.fillRect(64, 254, w - 128, 3)
    c.fillStyle = '#16202c'
    c.fillRect(36, 366, w - 72, 64)
    c.fillStyle = '#8eaeae'
    c.fillRect(51, 382, w - 102, 3)
  })
  const sandwichPoster = tile(1024, 736, 336, 432, '#b51d21', (_, w, h) => {
    text('ORDER', w * 0.5, 67, w * 0.833, 73, white, serif)
    text('AHEAD', w * 0.5, 155, w * 0.794, 69, white, serif)
    for (const [y, color] of [
      [325, '#c7883a'],
      [294, '#e8a396'],
      [275, '#ebc97d'],
      [262, '#529c55'],
      [240, '#efba65'],
    ] as const) {
      c.fillStyle = color
      c.beginPath()
      c.ellipse(w * 0.5, y, 144, 26, -0.092, 0, 2 * pi)
      c.fill()
    }
    text('PICK UP HERE', w * 0.5, 393, w * 0.711, 23, white)
  })
  const pubDisk = tile(1360, 736, 352, 352, '', (_, w, h) => {
    circle(w / 2, h / 2, w * 0.49, pub)
    circle(w / 2, h / 2, w * 0.453, '#ebdbc3')
    circle(w / 2, h / 2, w * 0.442, pub)
    for (const [i, s] of ['the', 'upstairs', 'pub'].entries())
      text(s, w * 0.5, 91 + 84 * i, [133, 258, 141][i], 67, white, 'italic bold 100px Georgia, serif')
  })
  const atmSide = tile(1712, 736, 336, 160, '#2163a8', (_, w, h) =>
    text('ATM', w * 0.5, h * 0.5, w * 0.82, h * 0.591, white),
  )
  const address = tile(1712, 896, 336, 192, '#222122', (_, w, h) =>
    text('430', w * 0.5, h * 0.508, w * 0.726, h * 0.633, '#d5b08b', serif),
  )
  const chalkboard = tile(1360, 1088, 688, 328, '#1a1717', (_, w, h) => {
    text('GOURMET SANDWICHES', w * 0.5, 35, w * 0.889, 39, white, serif)
    for (let i = 0; i < 3; i++) {
      const x = ((i + 0.5) * w) / 3
      text(['ORIGINALS', 'FAVORITES', 'SIDES'][i], x, 91, 180, 27, '#cf292e')
      for (let j = 0; j < 10; j++) {
        c.fillStyle = '#c8beb3'
        c.fillRect(x - 95, 120 + j * 18, 83 + rng() * 64, 5)
        c.fillRect(x + 74, 120 + j * 18, 17, 5)
      }
    }
  })
  const pickup = tile(320, 1216, 688, 192, '#181722', (_, w, h) => {
    text('PICK  UP', w / 2, h * 0.49, w * 0.763, h * 0.548, white, round)
  })
  const hours = tile(1024, 1168, 336, 240, '#121922', (_, w, h) => {
    text('OPEN', w * 0.5, h * 0.34, w * 0.68, 67, '#ee4934')
    text('DAILY', w * 0.5, h * 0.73, w * 0.67, 43, '#dfebfd')
  })
  // Illustrations of food on the printed menu strips beneath the storefront windows.
  function menu(second: boolean) {
    return tile(second ? 1024 : 0, 1416, 1024, 512, second ? '#172b48' : '#f1eee3', (_, w, h) => {
      text(
        second ? 'Z&C    TERIYAKI     SPECIALS' : 'SUSHI   •   RICE BOWLS   •   TERIYAKI',
        w * 0.5,
        51,
        w * 0.886,
        55,
        second ? white : '#16342f',
        serif,
      )
      for (let i = 0; i < 3; i++) {
        const x = ((i + 0.5) * w) / 3
        c.fillStyle = second ? '#f3e7d3' : '#eddfc8'
        c.fillRect(x - 154, 102, 308, 364)
        c.fillStyle = '#193330'
        c.beginPath()
        c.ellipse(x, 248, 143, 126, 0, 0, 2 * pi)
        c.fill()
        circle(x, 251, 112, i === 1 ? '#c17624' : '#f5ecc8')
        if (!second && i === 2) {
          for (let k = 0; k < 7; k++) {
            const u = x + Math.cos((k * pi) / 3) * 79 * (k === 6 ? 0 : 1),
              v = 250 + Math.sin((k * pi) / 3) * 79 * (k === 6 ? 0 : 1)
            circle(u, v, 38, '#293925')
            circle(u, v, 32, '#f4edd3')
            circle(u, v, 18, '#e89062')
            circle(u + 11, v, 8, '#699840')
          }
        } else
          for (let j = 0; j < 138; j++) {
            const a = rng() * 2 * pi,
              d = Math.sqrt(rng()) * 105
            c.fillStyle = ['#602013', '#d97928', '#ad4e15', '#e7b160', '#279138', '#c65213'][
              Math.floor(rng() * 6)
            ]
            c.beginPath()
            c.ellipse(x + d * Math.cos(a), 245 + d * Math.sin(a), 6 + rng() * 15, 3 + rng() * 9, a, 0, 2 * pi)
            c.fill()
          }
        text(
          (second ? ['CHICKEN', 'BEEF', 'SHRIMP'] : ['TERIYAKI', 'RICE BOWL', 'SUSHI'])[i],
          x,
          422,
          229,
          30,
          '#351b0e',
        )
      }
    })
  }
  const menuA = menu(false),
    menuB = menu(true)
  const upstairs = tile(0, 1928, 816, 120, '#201b20', (_, w, h) =>
    text('THE UPSTAIRS PUB', w * 0.5, h * 0.504, w * 0.88, h * 0.61, white, serif),
  )
  const pickupSmall = tile(816, 1928, 512, 120, '#111820', (_, w, h) =>
    text('ORDER HERE', w * 0.5, h * 0.49, w * 0.89, h * 0.451, white),
  )
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 8
  lettering.map = texture
  return {
    jj,
    zc,
    medallion,
    directory,
    marquee,
    insomnia,
    sandwich,
    bank,
    stripes,
    poster,
    atm,
    sandwichPoster,
    pubDisk,
    atmSide,
    address,
    chalkboard,
    pickup,
    hours,
    menuA,
    menuB,
    upstairs,
    pickupSmall,
  }
}
type Artwork = ReturnType<typeof signs>

// Matched colour lives on the vertices, so changing paint does not add draws.
function place(g: T.BufferGeometry, finish: Finish, at: Point, tint = 1, scale = 1.9) {
  if (typeof finish !== 'number') {
    add(g, finish, at, tint, scale)
    return
  }
  const p = g.index ? g.toNonIndexed() : g
  const col = new T.Color(finish).multiplyScalar(tint)
  add(p, paint, at)
  const color = p.attributes.color
  for (let j = 0; j < color.count; j++) color.setXYZ(j, col.r, col.g, col.b)
}
class Front {
  x: number
  z: number
  yaw: number
  constructor(x: number, z: number, yaw = 0) {
    this.x = x
    this.z = z
    this.yaw = yaw
  }
  at(u: number, h: number, w: number): Point {
    const s = Math.sin(this.yaw),
      c = Math.cos(this.yaw)
    return [this.x + c * u + s * w, h, this.z - s * u + c * w]
  }
  part(u: number, w: number, yaw = 0) {
    const [x, , z] = this.at(u, 0, w)
    return new Front(x, z, this.yaw + yaw)
  }
  block(
    mat: Finish,
    u: number,
    y: number,
    w: number,
    width: number,
    h: number,
    d: number,
    tint = 1,
    bevel = 0,
  ) {
    if (typeof mat === 'number')
      place(new T.BoxGeometry(width, h, d).rotateY(this.yaw), mat, this.at(u, y, w), tint)
    else box(mat, ...this.at(u, y, w), width, h, d, bevel, tint, this.yaw)
  }
  line(mat: Mat, a: Point, b: Point, r = 0.026, end = r, n = 8) {
    rail(mat, this.at(...a), this.at(...b), r, end, n)
  }
  orb(mat: Finish, u: number, y: number, w: number, r: number, vertical = 1) {
    place(new T.SphereGeometry(r, 16, 10).scale(1, vertical, 1), mat, this.at(u, y, w))
  }
  panel(tile: Tile, u: number, y: number, w: number, width: number, h: number, tint = 1) {
    const g = new T.PlaneGeometry(width, h).rotateY(this.yaw)
    const uv = g.attributes.uv
    const [x0, y0, dx, dy] = tile
    for (let j = 0; j < uv.count; j++)
      uv.setXY(j, (x0 + dx * uv.getX(j)) / 2048, 1 - (y0 + dy * (1 - uv.getY(j))) / 2048)
    add(g, lettering, this.at(u, y, w), tint, 1, false)
  }
  framed(tile: Tile, u: number, y: number, w: number, width: number, h: number, rim: Finish = graphite) {
    this.block(rim, u, y, w - 0.046, width + 0.061, h + 0.061, 0.087)
    this.panel(tile, u, y, w, width, h)
  }
  // The ashlar joint pattern turns the corner instead of projecting over windows.
  masonry(rng: () => number, width: number, bottom: number, top: number, tint = 1) {
    const courses = Math.max(1, Math.round((top - bottom) / 0.202)),
      pitch = (top - bottom) / courses
    this.block(m.cast, 0, (top + bottom) * 0.5, -0.133, width, top - bottom, 0.181, tint * 0.6)
    for (let i = 0; i < courses; i++) {
      let start = -width / 2
      while (start < width * 0.5 - 0.01) {
        const room = width * 0.5 - start
        let len = Math.min(
          room,
          start === -width / 2 && i % 2 ? 0.328 + 0.141 * rng() : 0.483 + 0.489 * rng(),
        )
        if (room - len < 0.218) len = room
        this.block(
          m.stone,
          start + len * 0.5,
          bottom + (i + 0.5) * pitch,
          -0.038 + rng() * 0.009,
          len - 0.008,
          pitch - 0.006,
          0.07,
          tint * (0.84 + rng() * 0.234),
        )
        start += len
      }
    }
  }
  globe(u: number, h: number, w: number) {
    this.line(m.iron, [u, h, w], [u, h, w + 0.207], 0.031)
    this.line(m.iron, [u, h, w + 0.174], [u, h + 0.09, w + 0.174], 0.084, 0.041)
    this.orb(light, u, h - 0.081, w + 0.181, 0.149)
  }
}
const street = new Front(0, 0)

function awning(
  f: Front,
  w: number,
  height: number,
  projection: number,
  drop: number,
  cloth: Finish,
  valance: Tile,
  side?: Tile,
) {
  const thickness = 0.214,
    angle = Math.atan2(drop, projection)
  const roof = new T.BoxGeometry(w, 0.047, Math.hypot(projection, drop)).rotateX(angle).rotateY(f.yaw)
  place(roof, cloth, f.at(0, height + drop * 0.5, projection * 0.5))
  const edge = f.part(0, projection)
  edge.block(cloth, 0, height - thickness * 0.5, 0, w, thickness, 0.061)
  edge.panel(valance, 0, height - thickness * 0.5, 0.033, w, thickness)
  for (const d of [-1, 1]) {
    const hem = f.part(w * 0.5 * d, 0, pi * 0.5 * d)
    const p = new T.Shape()
    p.moveTo(0, height - thickness)
    p.lineTo(0, height + drop)
    p.lineTo(-projection * d, height)
    p.lineTo(-projection * d, height - thickness)
    p.closePath()
    place(
      new T.ExtrudeGeometry(p, { depth: 0.017, bevelEnabled: false }).rotateY(hem.yaw),
      cloth,
      hem.at(0, 0, -0.006),
    )
    if (side) hem.panel(side, -projection * d * 0.5, height - 0.07, 0.014, projection, 0.239)
    f.line(
      m.iron,
      [d * (w * 0.5 - 0.06), height - 0.164, 0.004],
      [d * (w * 0.5 - 0.06), height - 0.164, projection],
      0.017,
    )
  }
  const seams = Math.ceil(w / 0.833)
  for (let k = 1; k < seams; k++) {
    const at = w * (k / seams - 0.5)
    place(
      new T.BoxGeometry(0.014, 0.011, Math.hypot(drop, projection)).rotateX(angle).rotateY(f.yaw),
      cloth,
      f.at(at, height + drop * 0.5 + 0.027, projection * 0.5),
      0.6,
    )
  }
}

function windowBay(f: Front, w: number, sill: number, h: number, panes: number, trim: Finish = graphite) {
  const head = h + sill,
    center = sill + h / 2
  f.block(glass, 0, center, 0, w, h, 0.018)
  for (let i = 0; i <= panes; i++)
    f.block(
      trim,
      w * (i / panes - 0.5),
      center,
      0.037,
      i === 0 || i === panes ? 0.081 : 0.054,
      h + 0.081,
      0.116,
    )
  for (const y of [sill, head]) f.block(trim, 0, y, 0.046, w + 0.058, 0.074, 0.124)
  f.block(steel, 0, sill - 0.035, 0.062, w + 0.101, 0.053, 0.201)
}
function glassDoors(f: Front, w: number, h: number, pair: boolean) {
  const n = pair ? 2 : 1
  windowBay(f, w, 0.042, h, n)
  for (let i = 0; i < n; i++) {
    const center = ((i + 0.5) * w) / n - w / 2
    for (const sign of [-1, 1])
      f.block(graphite, center + sign * ((w / n) * 0.5 - 0.048), h * 0.5 + 0.043, 0.055, 0.069, h, 0.107)
    f.block(graphite, center, 0.164, 0.052, w / n - 0.064, 0.184, 0.124)
    f.block(graphite, center, h - 0.03, 0.049, w / n - 0.064, 0.116, 0.116)
    const x = center + (i === 0 ? 1 : -1) * ((w / n) * 0.5 - 0.157)
    f.line(m.iron, [x, 0.894, 0.198], [x, 1.269, 0.198], 0.018)
    for (const y of [0.902, 1.259]) f.line(m.iron, [x, y, 0.091], [x, y, 0.206], 0.019)
    f.block(steel, center, 0.043, 0.176, w / n, 0.057, 0.131)
  }
}
function serviceBay(f: Front, w: number, h: number, tile: Tile) {
  // A shallow lit reveal behind the glazing provides visible depth from the sidewalk.
  f.block(0x332929, 0, h * 0.5, -1.04, w, h, 0.137)
  for (const d of [-1, 1]) f.block(0x45302a, w * 0.5 * d, h * 0.5, -0.493, 0.069, h, 1.126)
  f.block(0x2b2521, 0, h - 0.078, -0.51, w, 0.154, 1.026)
  f.block(0x3a2e2a, 0, 0.205, -0.511, w, 0.42, 0.988)
  f.framed(tile, 0, 1.779, -0.845, w * 0.829, 0.68)
  f.block(copper, 0, 0.724, -0.607, w * 0.96, 0.579, 0.404)
  f.block(0xb0a897, 0, 1.042, -0.646, w, 0.085, 0.499)
  for (const d of [-1, 1]) {
    const u = w * 0.289 * d
    f.line(m.iron, [u, h - 0.073, -0.593], [u, h - 0.247, -0.593], 0.011)
    f.line(m.iron, [u, h - 0.195, -0.593], [u, h - 0.281, -0.593], 0.055, 0.115, 12)
    f.orb(light, u, h - 0.305, -0.593, 0.061, 0.8)
    for (let i = 0; i < 3; i++)
      f.line(
        m.white,
        [u + i * 0.086, 1.089, -0.452],
        [u + i * 0.086, 1.177 + i * 0.026, -0.452],
        0.026,
        0.039,
      )
  }
}

function courtyardRail(f: Front, length: number) {
  const bars = Math.ceil(length / 0.135),
    panels = Math.ceil(length / 1.114)
  f.block(m.cast, 0, 0.049, 0, length + 0.105, 0.176, 0.196)
  for (const y of [0.163, 0.769, 0.978]) f.block(m.iron, 0, y, 0, length, 0.044, 0.051)
  for (let i = 0; i <= bars; i++) f.block(m.iron, (i / bars - 0.5) * length, 0.463, 0, 0.017, 0.599, 0.02)
  for (let i = 0; i <= panels; i++)
    f.block(m.iron, (i / panels - 0.5) * length, 0.524, 0, 0.068, 0.973, 0.068)
  for (let i = 0; i < panels; i++) {
    const u = length * ((i + 0.5) / panels - 0.5)
    for (const d of [-1, 1]) {
      const ring = new T.TorusGeometry(0.085, 0.011, 5, 14).rotateY(f.yaw)
      add(ring, m.iron, f.at(u + 0.206 * d, 0.874, 0))
      f.line(m.iron, [u - 0.095, 0.874 + d * 0.083, 0], [u + 0.095, 0.874 - d * 0.083, 0], 0.012, 0.012, 5)
    }
  }
}
function chair(f: Front) {
  for (const d of [-1, 1]) {
    f.line(m.iron, [d * 0.204, 0.008, 0.186], [d * 0.191, 0.431, 0.168], 0.016)
    f.line(m.iron, [d * 0.206, 0.008, -0.204], [d * 0.192, 0.839, -0.232], 0.017)
  }
  f.block(m.iron, 0, 0.443, 0, 0.424, 0.041, 0.426)
  f.block(m.iron, 0, 0.814, -0.23, 0.428, 0.062, 0.041)
  f.block(m.iron, 0, 0.625, -0.215, 0.403, 0.038, 0.038)
  for (let i = -2; i <= 2; i++) f.line(m.iron, [i * 0.063, 0.624, -0.222], [i * 0.063, 0.802, -0.23], 0.012)
}
function cafeTable(f: Front) {
  f.line(m.iron, [0, 0.012, 0], [0, 0.718, 0], 0.046)
  f.line(m.iron, [0, 0.701, 0], [0, 0.75, 0], 0.394, 0.394, 24)
  for (const d of [-1, 1]) {
    f.line(m.iron, [0, 0.087, 0], [d * 0.269, 0.017, 0], 0.023)
    f.line(m.iron, [0, 0.087, 0], [0, 0.017, d * 0.269], 0.023)
    chair(f.part(d * 0.685, 0, -d * pi * 0.5))
  }
}
function bin(f: Front) {
  f.line(m.cast, [0, 0.014, 0], [0, 0.719, 0], 0.188, 0.274, 14)
  f.line(m.iron, [0, 0.698, 0], [0, 0.754, 0], 0.275, 0.265, 14)
  f.line(m.iron, [0, 0.75, 0], [0, 0.778, 0], 0.22, 0.221, 14)
}

function sandwiches(art: Artwork, rng: Rand) {
  // Side return on Dunn. The horizontal sign sits above the corner awning.
  const side = new Front(0, -11.5, -pi * 0.5)
  side.block(m.rough, -0.574, 1.37, -1.993, 21.85, 3.84, 3.95, 0.932)
  side.block(m.stone, 0, 1.369, -0.15, 22.98, 3.837, 0.294, 0.881)
  const jj = street.part(2, 0)
  jj.part(-1.811, 0).masonry(rng, 0.379, -0.55, 3.29)
  jj.part(1.491, 0).masonry(rng, 1.023, -0.55, 3.29)
  jj.part(-0.32, 0).masonry(rng, 2.599, -0.55, 1.174)
  jj.part(-0.32, 0).masonry(rng, 2.599, 2.391, 3.29)
  jj.block(m.stone, -0.32, 1.145, 0.006, 2.756, 0.081, 0.298, 0.903, 0.009)
  // Window and service counter in a recess with a return down the side alley.
  const smallWindow = jj.part(-0.32, 0.056)
  serviceBay(smallWindow, 2.56, 2.589, art.chalkboard)
  windowBay(smallWindow, 2.56, 1.19, 1.208, 2)
  smallWindow.panel(art.sandwichPoster, -0.599, 1.79, 0.049, 0.525, 0.721)
  smallWindow.panel(art.chalkboard, 0.554, 1.79, 0.05, 1.049, 0.594)
  awning(jj.part(-0.373, 0.023), 3.29, 2.512, 1.064, 0.701, 0x242321, art.sandwich, art.sandwich)
  const end = side.part(7.81, 0)
  end.line(m.iron, [0, 2.736, 0], [0, 2.736, 0.723], 0.028)
  end.line(m.iron, [0, 2.423, 0], [0, 2.423, 0.623], 0.022)
  const disk = end.part(0, 0.628, pi * 0.5)
  disk.line(m.iron, [0, 2.338, -0.07], [0, 2.338, 0.07], 0.405, 0.405, 32)
  disk.panel(art.medallion, 0, 2.338, 0.073, 0.811, 0.811)
  disk.part(0, 0, pi).panel(art.medallion, 0, 2.338, 0.074, 0.812, 0.812)
  for (const j of [-6.66, -1.34, 4.07]) {
    const bay = side.part(j, 0.051)
    bay.block(graphite, 0, 1.736, 0.008, 2.924, 1.776, 0.144)
    windowBay(bay.part(0, 0.087), 2.743, 0.942, 1.595, 3)
    bay.panel(art.chalkboard, 0, 1.734, 0.049, 2.746, 1.538, 0.59)
    bay.block(m.stone, 0, 0.886, 0.117, 3.078, 0.124, 0.311)
    bay.block(m.stone, 0, 2.685, 0.078, 3.298, 0.235, 0.294)
  }
  // Recessed shop and handrail. Keep a sheltered route into the patio.
  const alcove = new Front(7.599, -4.3)
  // Leave a through passage and a 2.25 metre-wide cut into the left shop.
  alcove.block(m.rough,0,1.37,-2.66,7.199,3.84,4.35,.79)
  alcove.block(m.rough,0,1.37,-12.85,7.199,3.84,11.66,.79)
  alcove.block(m.rough, 0, 2.975, -0.218, 7.2, 0.631, 0.426)
  alcove.part(-2.956, 0).masonry(rng, 1.288, -0.55, 2.714, 0.81)
  alcove.part(2.401, 0).masonry(rng, 2.398, -0.55, 2.714, 0.81)
  const bay = alcove.part(-0.556, 0.004)
  serviceBay(bay, 3.665, 2.708, art.chalkboard)
  glassDoors(bay.part(-1.246, 0.053), 1.136, 2.536, false)
  windowBay(bay.part(0.578, 0.043), 2.414, 0.095, 2.514, 2)
  bay.panel(art.sandwichPoster, 0.128, 1.565, 0.094, 0.77, 0.964)
  bay.panel(art.hours, -1.292, 1.656, 0.116, 0.427, 0.296)
  alcove.block(graphite, -1.81, 2.665, 0.147, 1.227, 0.134, 0.138)
  alcove.globe(-2.879, 2.297, 0.12)
  alcove.globe(2.149, 2.297, 0.13)
  // Courses on both returns, enclosing the shop windows.
  const left = new Front(4, -2.149, pi * 0.5),
    right = new Front(11.181, -3.9, -pi * 0.5)
  left.masonry(rng, 4.298, -0.55, 3.29, 0.83)
  right.masonry(rng, 0.799, -0.55, 3.29, 0.79)
  right.block(m.rough, 0, 1.392, -0.239, 0.788, 3.78, 0.425)
  left.line(m.iron, [-1.895, 0.901, 0.092], [1.816, 0.901, 0.092], 0.031)
  for (const u of [-1.896, -0.035, 1.813]) left.line(m.iron, [u, 0.901, 0.093], [u, 0.818, 0], 0.02)
  for (let k = 0; k < 17; k++) {
    const y = -0.55 + ((k + 0.5) * 3.84) / 17
    street.block(m.stone, 10.85, y, -0.27, 0.661, 3.84 / 17 - 0.006, 0.673, 0.82 + 0.143 * rng())
  }
  street.block(m.stone, 10.85, 0.039, -0.27, 0.767, 0.216, 0.806, 0.96, 0.009)
  street.block(m.stone, 10.85, 3.147, -0.27, 0.802, 0.229, 0.789, 0.97, 0.011)
  courtyardRail(new Front(8.492, -0.262), 4.03)
  courtyardRail(new Front(10.711, -1.646, pi * 0.5), 2.18)
  cafeTable(new Front(7.467, -1.228))
  cafeTable(new Front(9.355, -1.474, 0.125))
  // Dimensional fascia letters stand off a black raceway behind them.
  street.block(graphite, 7.535, 3.123, -0.081, 6.978, 0.319, 0.183)
  for (const depth of [0.022, 0.045, 0.068, 0.092, 0.117, 0.144, 0.169])
    street.panel(art.jj, 7.968, 2.983, depth, 4.93, 0.544, depth === 0.169 ? 1.04 : 0.022)
  street.line(m.iron, [4.788, 2.979, -0.217], [4.788, 2.979, 0.169], 0.39, 0.39, 40)
  street.panel(art.medallion, 4.788, 2.979, 0.174, 0.767, 0.767)
}

function entrance(art: Artwork, rng: Rand) {
  // The tunnel uses a segmental arch with its own dressed stones and deep reveal.
  const route = new Front(13.15, -3.5)
  // Keep the full archway clear up to the rear doors 5.49 m behind the portal.

  route.block(m.iron, 0, 3.079, -2.934, 3.9, 0.401, 5.4)
  const radius = 2.44,
    angle = 0.616,
    centre = 2.293 - radius * Math.cos(angle)
  const arch = (a: number, r: number) => new T.Vector2(Math.sin(a) * r, centre + Math.cos(a) * r)
  const stones = 17
  for (let k = 0; k < stones; k++) {
    const t = angle * ((k * 2) / stones - 1),
      end = t + (2 * angle) / stones
    const inner = arch(t + 0.0018, radius),
      outer = arch(end - 0.0018, radius)
    const rim = k === 8 ? 0.362 : 0.292
    const voussoir = new T.Shape([
      inner,
      outer,
      arch(end - 0.0018, radius + rim),
      arch(t + 0.0018, radius + rim),
    ])
    const stone = new T.ExtrudeGeometry(voussoir, { depth: 0.413, bevelEnabled: false })
    place(stone, m.stone, route.at(0, 0, k === 8 ? -0.364 : -0.395), 0.76 + 0.193 * rng())
    const left = arch(t, radius + 0.016),
      right = arch(end, radius + 0.016)
    const web = new T.Shape([left, right, new T.Vector2(right.x, 3.286), new T.Vector2(left.x, 3.286)])
    place(
      new T.ExtrudeGeometry(web, { depth: 5.45, bevelEnabled: false }),
      m.cast,
      route.at(0, 0, -5.498),
      0.635,
    )
  }
  for (const side of [-1, 1]) {
    const pillar = route.part(side * 1.679, 0)
    pillar.block(m.rough, 0, 1.357, -2.772, 0.543, 3.78, 5.538, 0.678)
    pillar.masonry(rng, 0.54, -0.55, 3.291, 0.837)
    pillar.block(m.stone, 0, 2.239, 0.011, 0.608, 0.111, 0.157, 1, 0.006)
    pillar.block(m.stone, 0, 0.074, -0.029, 0.578, 0.212, 0.151)
    const inner = route.part(side * 1.396, -2.831, -side * pi * 0.5)
    inner.masonry(rng, 5.362, -0.55, 2.312, 0.511)
    inner.line(m.iron, [-2.199, 0.938, 0.104], [2.134, 0.938, 0.104], 0.032)
    for (const u of [-2.19, 0, 2.129]) inner.line(m.iron, [u, 0.94, 0.103], [u, 0.871, 0], 0.023)
    bin(route.part(side * 1.066, -0.814))
  }
  for (const i of [-1,1]) {
    const soffit = route.part(0, -2.609 + i * 1.469)
    soffit.line(m.iron, [0, 2.711, 0], [0, 2.669, 0], 0.182, 0.18, 16)
    soffit.line(light, [0, 2.654, 0], [0, 2.679, 0], 0.15, 0.158, 16)
  }
  // Double-sided painted cinema letterboard on the diagonal balcony section.
  const marquee = new Front(12.89, -2.045, 0.489)
  marquee.block(steel, 0, 3.695, -0.168, 3.495, 1.236, 0.329)
  marquee.block(cream, 0, 3.695, 0.014, 3.428, 1.19, 0.048)
  marquee.panel(art.marquee, 0, 3.695, 0.044, 3.35, 1.132)
  for (const side of [-1, 1]) {
    marquee.block(m.iron, side * 1.733, 3.695, -0.136, 0.036, 1.242, 0.397)
    marquee.block(0xd5d1c4, 0, 3.695 + side * 0.602, -0.103, 3.457, 0.032, 0.306)
    for (let j = -1; j <= 1; j++)
      marquee.line(
        m.brass,
        [side * 1.691, 3.695 + j * 0.51, 0.033],
        [side * 1.691, 3.695 + j * 0.51, 0.064],
        0.014,
      )
  }
  // Limestone tenant directory. Each course continues around the side returns.
  const marker = new Front(14.74, 0)
  for (let j = 0; j < 23; j++) {
    const y = -0.55 + (j + 0.5) * 0.202
    const width = 0.854 + 0.011 * rng()
    if (j % 3 === 2) {
      const split = 0.234 + 0.281 * rng()
      marker.block(m.stone, (split - width) * 0.5, y, 0, split - 0.005, 0.196, 0.874, 0.83 + 0.135 * rng())
      marker.block(m.stone, split * 0.5, y, 0, width - split - 0.005, 0.196, 0.874, 0.904 + 0.089 * rng())
    } else marker.block(m.stone, 0, y, 0, width, 0.196, 0.874, 0.87 + 0.114 * rng())
  }
  marker.block(m.cast, 0, 1.69, 0, 0.821, 4.302, 0.847, 0.67)
  marker.block(m.stone, 0, 0.052, 0, 0.927, 0.144, 0.928, 0.892, 0.012)
  marker.block(m.stone, 0, 4.098, 0, 0.943, 0.112, 0.928, 0.829, 0.012)
  marker.block(m.cast, 0, 4.214, 0, 1.005, 0.153, 0.996, 0.907, 0.019)
  marker.framed(art.address, 0, 2.936, 0.493, 0.495, 0.183)
  marker.framed(art.directory, 0, 2.051, 0.517, 0.709, 1.314, 0xdddbce)
  marker.part(0, 0, pi).framed(art.address, 0, 2.913, 0.491, 0.498, 0.189)
  const blade = marker.part(0, 0.694, pi * 0.5)
  blade.line(m.iron, [0, 3.627, -0.066], [0, 3.627, 0.066], 0.345, 0.345, 36)
  marker.line(m.iron, [0, 3.446, 0.411], [0, 3.446, 0.687], 0.034)
  marker.line(m.iron, [0, 3.791, 0.411], [0, 3.791, 0.687], 0.034)
  for (const d of [0, pi]) blade.part(0, 0, d).panel(art.pubDisk, 0, 3.627, 0.07, 0.669, 0.669)
  // A central acorn and four milk-glass globes on the cruciform metal arms.
  marker.line(m.iron, [0, 4.273, 0], [0, 4.535, 0], 0.131, 0.049, 14)
  marker.line(m.cast, [0, 4.463, 0], [0, 4.957, 0], 0.048, 0.035, 12)
  marker.orb(light, 0, 5.038, 0, 0.184, 1.092)
  for (let j = 0; j < 4; j++) {
    const arm = marker.part(0, 0, (j * pi) / 2)
    arm.line(m.iron, [0, 4.493, 0], [0, 4.532, 0.352], 0.034)
    arm.line(m.cast, [0, 4.517, 0.352], [0, 4.597, 0.352], 0.058, 0.079)
    arm.orb(light, 0, 4.702, 0.352, 0.163, 1.071)
  }
}

function cookies(art: Artwork, rng: Rand) {
  const room = new Front(15.1, -5.7)
  room.block(m.cast, 2.749, 1.37, -9.208, 5.502, 3.84, 16.184, 1.092)
  room.block(0xe0ddd9, 2.75, 2.981, -0.146, 5.5, 0.611, 0.296)
  room.block(0xdbdad9, 2.75, 0.044, -0.177, 5.5, 1.16, 0.346)
  for (const [x, width] of [
    [0.129, 0.258],
    [2.531, 0.107],
    [4.994, 1.012],
  ])
    room.block(0xe0ddd9, x, 1.585, -0.233, width, 2.416, 0.463)
  room.block(0xebe7da, 3.515, 0.821, -0.077, 1.967, 0.523, 0.159)
  const door = room.part(1.376, 0.027)
  serviceBay(door, 2.264, 2.821, art.hours)
  glassDoors(door, 2.164, 2.38, true)
  door.panel(art.stripes, -0.54, 1.246, 0.048, 0.932, 1.99)
  door.panel(art.poster, 0.541, 1.217, 0.052, 0.918, 1.959)
  door.framed(art.insomnia, 0, 2.841, 0.237, 2.356, 0.611, cream)
  door.block(graphite, 0, 2.483, 0.035, 2.249, 0.173, 0.167)
  const pickup = room.part(3.519, 0.04)
  serviceBay(pickup, 1.913, 2.8, art.chalkboard)
  windowBay(pickup, 1.839, 1.078, 1.457, 2)
  pickup.block(graphite, 0, 2.198, 0.087, 1.815, 0.059, 0.083)
  pickup.block(steel, 0, 1.058, 0.164, 1.913, 0.083, 0.395)
  pickup.panel(art.pickup, -0.463, 2.361, 0.019, 0.788, 0.207)
  pickup.panel(art.stripes, 0.458, 2.361, 0.021, 0.813, 0.213)
  for (const d of [-1, 1]) {
    pickup.block(steel, 0.468 * d, 1.188, 0.063, 0.746, 0.191, 0.111, 0.698)
    pickup.block(graphite, 0.468 * d, 1.681, 0.089, 0.049, 1.012, 0.089)
  }
  // Conduit, exterior downlight and the seams in the rendered finish.
  room.line(m.iron, [0.14, 0.043, 0.089], [0.14, 3.235, 0.089], 0.053)
  room.line(m.iron, [4.992, 3.221, 0.083], [4.992, 2.834, 0.083], 0.019)
  room.line(m.iron, [4.992, 2.873, 0.083], [4.992, 2.814, 0.231], 0.072, 0.097, 12)
  room.orb(light, 4.992, 2.787, 0.203, 0.049)
  for (let j = 0; j < 37; j++) {
    const h = 0.018 + rng() * 0.071
    room.block(0x9e9698, 2.592 + j * 0.08, h * 0.5, 0.006, 0.08, h, 0.029, 0.476 + 0.33 * rng())
  }
  const reveal = new Front(15.114, -4.622, pi * 0.5)
  reveal.block(m.rough, 0, 1.371, -0.061, 2.167, 3.84, 0.173)
  reveal.masonry(rng, 2.156, -0.55, 3.275, 0.847)
}

function cashMachine(art: Artwork) {
  const side = new Front(20.6, -2.832, -pi * 0.5)
  side.block(0x2288cc, 0, 1.353, -0.074, 5.688, 3.814, 0.151)
  for (let j = 0; j < 22; j++) side.block(blue, (j - 10.5) * 0.251, 1.591, 0.016, 0.021, 3.161, 0.038)
  const bank = side.part(-0.423, 0.031)
  awning(bank, 4.395, 2.61, 0.666, 0.607, 0x266db2, art.bank, art.atmSide)
  bank.block(0x1b5a94, 0, 1.147, 0.077, 1.998, 2.443, 0.154)
  bank.block(0xe2e8ef, 0, 1.163, 0.124, 1.601, 2.377, 0.233)
  bank.block(0x2b3a49, 0, 1.13, 0.191, 1.28, 2.183, 0.152)
  bank.block(0x79848c, 0, 1.112, 0.229, 1.112, 1.996, 0.116)
  bank.framed(art.atm, 0, 1.383, 0.341, 0.811, 0.878, 0x374047)
  bank.framed(art.bank, 0, 2.038, 0.324, 0.932, 0.151)
  bank.block(0x121922, 0, 0.576, 0.324, 0.815, 0.435, 0.157)
  bank.block(0x9da4a6, 0, 0.708, 0.375, 0.79, 0.112, 0.166)
  bank.block(0x17212b, 0, 0.684, 0.469, 0.546, 0.023, 0.016)
  bank.block(steel, 0, 0.897, 0.369, 0.946, 0.081, 0.313)
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 4; i++) {
      bank.block(
        i === 3 ? [0xc63b31, 0xdeb355, 0x87c182, 0x67a42b][j] : 0x414b55,
        -0.122 + i * 0.056,
        0.952,
        0.379 + j * 0.038,
        0.047,
        0.017,
        0.031,
      )
    }
  bank.block(0x335052, 0.384, 1.069, 0.383, 0.149, 0.094, 0.201)
  bank.block(light, 0.384, 1.069, 0.489, 0.104, 0.009, 0.019)
  for (const d of [-1, 1]) {
    bank.block(0x1d609e, 0.855 * d, 1.179, 0.221, 0.159, 2.343, 0.421)
    bank.block(light, 0.754 * d, 1.232, 0.386, 0.019, 1.951, 0.041)
  }
  bin(side.part(1.943, 0.416))
  // The front wall is powder-blue standing-seam metal with a flush utility door.
  const front = new Front(23.3, 0)
  front.block(0x9eb9cc, 0, 1.362, -0.142, 5.373, 3.832, 0.286)
  for (let j = 0; j < 22; j++) {
    const u = (j - 10.5) * 0.245
    front.block(0x8ba7b9, u, 1.376, 0.019, 0.022, 3.81, 0.045, 0.887)
    front.block(0xb8ceda, u + 0.015, 1.376, 0.032, 0.016, 3.81, 0.026)
  }
  front.block(0x242a32, 0, 0.042, 0.039, 5.342, 0.128, 0.074)
  front.block(0x2b92d9, -2.661, 1.425, 0.029, 0.124, 3.7, 0.139)
  const door = front.part(-0.293, 0.059)
  door.block(steel, 0, 1.076, 0.024, 1.339, 2.232, 0.093)
  door.block(0xe1dfda, 0, 1.093, 0.097, 1.241, 2.148, 0.063)
  door.block(0x212b33, -0.493, 1.019, 0.14, 0.079, 0.247, 0.071)
  door.line(m.iron, [-0.489, 1.027, 0.164], [-0.489, 1.027, 0.249], 0.028)
  door.line(m.iron, [-0.498, 1.029, 0.234], [-0.395, 1.029, 0.234], 0.023)
  for (const h of [0.286, 1.146, 1.864]) door.block(steel, 0.611, h, 0.127, 0.062, 0.094, 0.039)
  door.block(0x52565d, -0.437, 2.529, 0.124, 0.487, 0.161, 0.286)
  door.block(light, -0.437, 2.441, 0.129, 0.38, 0.023, 0.178)
  door.line(m.iron, [0.327, 2.722, 0.016], [0.327, 2.722, 0.258], 0.291, 0.306, 32)
  door.line(m.cast, [0.327, 2.722, 0.256], [0.327, 2.722, 0.286], 0.218, 0.195, 24)
  door.line(light, [0.327, 2.722, 0.28], [0.327, 2.722, 0.305], 0.154, 0.15, 24)
}

function sushiShop(art: Artwork) {
  const f = new Front(29.25, 0)
  f.block(m.red, 0, 1.364, -12.073, 6.5, 3.827, 21.854, 0.87)
  f.block(0x285840, 0, 2.847, -0.138, 6.49, 0.855, 0.261)
  f.block(0x6a635b, 0, 0.005, -0.098, 6.496, 1.01, 0.228)
  for (const side of [-1, 1]) {
    f.block(graphite, side * 3.196, 1.313, 0.014, 0.082, 2.595, 0.163)
    f.block(0x70a88c, side * 3.177, 1.289, 0.08, 0.033, 2.577, 0.116)
  }
  const left = f.part(-1.174, 0.008)
  serviceBay(left, 3.964, 2.78, art.menuA)
  windowBay(left, 3.914, 0.107, 2.374, 4)
  left.panel(art.menuA, -0.988, 0.807, 0.03, 1.886, 1.199)
  left.panel(art.menuB, 0.986, 0.807, 0.03, 1.884, 1.199)
  left.block(steel, 0, 1.433, 0.061, 3.909, 0.052, 0.1)
  left.panel(art.pickupSmall, 0.544, 1.654, 0.024, 0.726, 0.191)
  left.panel(art.hours, -0.461, 1.893, 0.041, 0.44, 0.298)
  const door = f.part(1.349, 0.025)
  door.block(0x23272a, 0, 0.245, -0.051, 1.114, 0.551, 0.088)
  door.block(0x252832, 0, 1.123, -1.056, 1.211, 2.527, 0.087)
  glassDoors(door, 1.069, 2.373, false)
  door.panel(art.hours, -0.109, 1.579, 0.036, 0.391, 0.296)
  const right = f.part(2.538, 0.03)
  serviceBay(right, 1.246, 2.791, art.menuB)
  windowBay(right, 1.193, 0.114, 2.363, 1)
  right.panel(art.menuA, 0, 0.81, 0.037, 1.123, 1.27)
  awning(f, 6.471, 2.491, 1.612, 0.703, 0x007b56, art.zc)
  // The blade valance also reads along Kirkwood for an eastbound pedestrian.
  const end = f.part(-3.254, 0.8, -pi * 0.5)
  end.panel(art.zc, 0, 2.384, 0.008, 1.501, 0.197)
  const east = new Front(32.491, -11.489, pi * 0.5)
  east.block(m.red, 0, 1.361, -0.237, 23.0, 3.848, 0.489)
  for (let j = -2; j <= 2; j++) {
    const p = east.part(j * 4.371, 0.074)
    if (j === 1) {
      p.block(steel, 0, 1.104, 0, 1.189, 2.284, 0.144)
      p.block(0x393d42, 0, 1.098, 0.078, 1.139, 2.18, 0.087)
      p.line(m.iron, [0.423, 0.942, 0.146], [0.423, 1.223, 0.146], 0.026)
      p.globe(0, 2.605, 0.11)
    } else {
      p.block(graphite, 0, 1.656, 0, 2.288, 1.883, 0.114)
      p.panel(art.chalkboard, 0, 1.654, 0.064, 2.287, 1.871, 0.27)
      windowBay(p.part(0, 0.084), 2.311, 0.689, 1.917, 3)
      for (const y of [0.596, 2.662]) p.block(m.stone, 0, y, 0.014, 2.674, 0.143, 0.372)
    }
  }
}
function outsideTables() {
  // Weathered picnic table and the narrower café setting under the green valance.
  const pine = 0xac8357
  const f = new Front(26.81, 1.319)
  for (let i = 0; i < 5; i++) f.block(pine, (i - 2) * 0.148, 0.776, 0, 0.142, 0.063, 2.014, 0.903 + i * 0.039)
  for (const d of [-1, 1]) {
    for (const q of [-1, 1]) f.block(0xbc9366, d * (0.752 + q * 0.072), 0.432, 0, 0.137, 0.068, 2.015)
    f.block(pine, 0, 0.375, d * 0.67, 1.706, 0.089, 0.075)
    for (const s of [-1, 1]) {
      const plank = new T.BoxGeometry(0.129, 0.944, 0.088).rotateZ(s * 0.629)
      place(plank, pine, f.at(s * 0.431, 0.369, 0.669 * d), 0.874)
      f.line(m.iron, [s * 0.411, 0.39, 0.669 * d], [s * 0.411, 0.39, 0.732 * d], 0.023)
    }
  }
  const table = new Front(29.799, 0.878)
  for (let k = 0; k < 5; k++)
    table.block(0x9e6c38, 0, 0.759, (k - 2) * 0.149, 1.524, 0.063, 0.143, 0.927 + 0.023 * k)
  for (const d of [-1, 1]) {
    for (const q of [-1, 1])
      table.line(m.iron, [0.671 * d, 0.011, 0.313 * q], [0.671 * d, 0.731, 0.313 * q], 0.021)
    table.block(m.iron, 0, 0.693, 0.325 * d, 1.471, 0.073, 0.051)
    chair(table.part(d * 1.019, 0, -d * pi * 0.5))
  }
}
function returns(rng: Rand) {
  // Foundation and rear closures. Wall masses stop short of the display cases.
  street.block(m.cast, 23.292, 1.364, -11.626, 5.371, 3.85, 22.739, 0.903)
  const back = new Front(16.24, -22.972, pi)
  for(const [x,w] of [[5.875,11.75],[23.525,17.95]]){
    street.block(m.rough,x,1.369,-22.955,w,3.835,.102,.872)
    street.block(m.stone,x,.028,-23.024,w,.236,.151)
  }
  back.block(m.cast, 0, 3.093, 0.012, 32.46, 0.258, 0.325)
  for (let i = -3; i <= 3; i++) {
    if(i===1||i===0)continue
    const bay = back.part(i * 4.46, 0.043)
    bay.block(m.cast, -1.752, 1.39, 0.037, 0.226, 3.746, 0.269)
    if (i % 2) {
      bay.block(graphite, 0, 1.129, 0.083, 1.455, 2.379, 0.223)
      bay.block(0x434749, 0, 1.111, 0.18, 1.339, 2.236, 0.107, 0.679 + 0.279 * rng())
      bay.block(m.iron, -0.54, 0.988, 0.256, 0.074, 0.179, 0.08)
      bay.globe(0, 2.663, 0.093)
    } else {
      bay.block(steel, 0, 1.736, 0.091, 1.81, 1.275, 0.209)
      for (let k = 0; k < 12; k++) bay.block(0x383939, 0, 1.182 + k * 0.1, 0.185, 1.691, 0.043, 0.093)
    }
    bay.line(m.iron, [1.55, 0, 0.146], [1.55, 3.298, 0.146], 0.058, 0.058, 10)
  }
}

export function pubGround() {
  const art = signs(),
    rng = randomSource(1976)
  sandwiches(art, rng)
  entrance(art, rng)
  cookies(art, rng)
  cashMachine(art)
  sushiShop(art)
  outsideTables()
  returns(rng)
}
