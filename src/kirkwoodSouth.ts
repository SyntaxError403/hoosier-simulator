import { atlasContext } from './atlas'
// North frontage of the 500 block. Surveyed change in grade from east
// to west is just over 2 m. Roof breaks follow the 2017 USGS returns and
// 2026 county orthophoto. Shop elevations from the supplied street view.
import * as T from 'three/webgpu'
import { add, box, m, material, rail, type Mat, type Point } from './builder'
import { level, randomSource } from './site'
import { trident } from './arenaFloor'

const pi = Math.PI
const metal = material(0x939698, '', 0.38, 0.54),
  zinc = material(0x516e74, '', 0.47, 0.48)
const black = material(0x242225, '', 0.5, 0.44),
  white = material(0xf3e7d9)
const wine = material(0x861932),
  fern = material(0x314530, '', 0.56, 0.28)
const red = material(0xb54243, '', 0.82),
  walnut = material(0x523326)
const pane = material(0xa6bec9, '', 0.093, 0.35)
pane.transparent = true
pane.depthWrite = false
pane.opacity = 0.255
pane.envMapIntensity = 1.61
const light = material(0xffdcaf)
light.emissive.setRGB(1, 0.66, 0.39)

function ledger() {
  const c = document.createElement('canvas')
  c.width = c.height = 1024
  const g = c.getContext('2d')!,
    rnd = randomSource(518)
  g.fillStyle = '#534b48'
  g.fillRect(0, 0, 1024, 1024)
  for (let j = 0; j < 30; j++) {
    let x = -rnd() * 155
    const y = (j * 1024) / 30
    while (x < 1024) {
      const w = 34 + rnd() * 143,
        h = 30
      const value = Math.round(112 + rnd() * 81)
      const t = Math.round(rnd() * 25)
      g.fillStyle = 'rgb(' + (value + t) + ',' + value + ',' + (value - 13 - t) + ')'
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x + w - 5, y + rnd() * 3)
      g.lineTo(x + w, y + h - 2)
      g.lineTo(x + 4, y + h)
      g.closePath()
      g.fill()
      g.fillStyle = '#fff2d788'
      g.fillRect(x + 5, y + 1, w - 9, 2)
      g.fillStyle = '#3023187e'
      g.fillRect(x + 7, y + h - 4, w - 8, 4)
      for (let i = 0; i < 12; i++) {
        g.fillStyle = rnd() < 0.6 ? '#44322322' : '#fff0d122'
        g.fillRect(x + rnd() * 0.74 * w, y + rnd() * h, w * rnd() * 0.29, 1 + rnd() * 2)
      }
      x += w + 3
    }
  }
  const mat = material(0xfbf8f3)
  mat.map = new T.CanvasTexture(c)
  mat.map.colorSpace = T.SRGBColorSpace
  mat.map.wrapS = mat.map.wrapT = T.RepeatWrapping
  mat.map.anisotropy = 8
  mat.bumpMap = mat.map
  mat.bumpScale = 0.022
  return mat
}

function graphics() {
  const canvas = document.createElement('canvas')
  const ctx = atlasContext(canvas, 2048, 2048)
  const fill = (color: string, x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = color
    ctx.fillRect(x, y, w, h)
  }
  function text(t: string, y: number, size: number, color = '#fffaf0', font = 'bold', max = 960) {
    ctx.fillStyle = color
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = font + ' ' + size + 'px Arial, sans-serif'
    ctx.fillText(t, 512, y, max)
  }
  const bg = '#ae343c'
  for (let i = 0; i < 16; i++) {
    ctx.save()
    ctx.translate((i % 2) * 1024, Math.floor(i / 2) * 256)
    if (i === 0) {
      fill('#bf4d4c', 0, 0, 1024, 256)
      ctx.fillStyle = '#fff5e9'
      ctx.textBaseline = 'middle'
      ctx.font = '900 84px Arial, sans-serif'
      ctx.textAlign = 'right'
      ctx.fillText('UNDERGR', 385, 104, 317)
      ctx.textAlign = 'left'
      ctx.fillText('UND PRINTING', 473, 104, 483)
      ctx.strokeStyle = '#fff6ed'
      ctx.lineWidth = 3
      for (let k = 0; k < 10; k++) {
        const a = (k * pi) / 5
        ctx.beginPath()
        ctx.arc(429 + Math.sin(a) * 23, 104 + Math.cos(a) * 23, 8, 0, pi * 2)
        ctx.stroke()
      }
      text('C U S T O M    P R I N T E D    A P P A R E L', 182, 23)
    } else if (i === 1) {
      fill(bg, 0, 0, 1024, 256)
      text('CUSTOM PRINTING & COLLEGIATE APPAREL', 131, 98)
    } else if (i === 2) {
      fill('#24212a', 0, 0, 1024, 256)
      text('Chinese Restaurant', 42, 43, '#eed086', 'italic bold')
      text('FISH & BEEF', 132, 122)
      text('812-369-4441', 221, 53, '#f4d7cd')
    } else if (i === 3) {
      fill('#285049', 0, 0, 1024, 256)
      text('Lennie’s', 102, 171, '#fff3d4', 'italic bold')
      text('BLOOMINGTON   •   INDIANA', 220, 34, '#edc69d')
    } else if (i === 4) {
      text('URBAN OUTFITTERS', 133, 182, '#fffaf0', '900')
    } else if (i === 5) {
      ctx.save()
      ctx.scale(2.33, 1)
      ctx.fillStyle = '#fff9f1'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = '900 249px Arial, sans-serif'
      ctx.fillText('UO', 512 / 2.33, 140, 405)
      ctx.restore()
    } else if (i === 6) {
      fill('#202321', 0, 0, 1024, 256)
      text('5 1 8', 130, 158, '#dcc7a5')
    } else if (i === 7) {
      fill('#6d192b', 0, 0, 1024, 256)
      text('INDIANA', 74, 114)
      text('HOOSIERS', 187, 81, '#fff0e7', 'bold')
    } else if (i === 8) {
      fill('#264944', 0, 0, 1024, 256)
      text('PIZZA    •    PASTA    •    BREWING', 129, 82, '#fff7e0')
    } else if (i === 9) {
      fill('#e4dbcf', 0, 0, 1024, 256)
      for (let k = 0; k < 10; k++) fill('#b52537', k * 104, 0, 42, 256)
      fill('#efeee8', 298, 12, 427, 214)
      trident(ctx, 511, 122, 188, '#a61d30')
    } else if (i === 10) {
      fill(bg, 0, 0, 1024, 256)
      text('UNDERGROUND PRINTING', 134, 114)
    } else if (i === 11) {
      fill('#e8dcc6', 0, 0, 1024, 256)
      for (let j = 0; j < 5; j++)
        for (let k = 0; k < 3; k++) {
          const x = j * 192 + 48,
            y = k * 75 + 19
          fill('#a37e56', x, y, 158, 62)
          fill('#684831', x + 6, y + 3, 144, 54)
          ctx.fillStyle = '#db8537'
          ctx.beginPath()
          ctx.ellipse(x + 78, y + 31, 60, 25, 0, 0, 2 * pi)
          ctx.fill()
          for (let p = 0; p < 4; p++) fill('#953723', x + 35 + p * 25, y + 15 + 15 * (p % 2), 11, 10)
        }
    } else if (i === 12) {
      fill('#174830', 0, 0, 1024, 256)
      text('OPEN', 132, 174, '#ffd8b2')
    } else if (i === 13) {
      fill('#5e2022', 0, 0, 1024, 256)
      text('FISH & BEEF', 89, 123)
      text('CHINESE CUISINE', 198, 65)
    } else if (i === 14) {
      fill('#f7eedd', 0, 0, 1024, 256)
      trident(ctx, 511, 128, 211, '#ae1528')
    } else {
      fill('#222132', 0, 0, 1024, 256)
      text('512', 126, 166, '#edd0a4')
    }
    ctx.restore()
  }
  const art = material(0xffffff, '', 0.52)
  art.map = new T.CanvasTexture(canvas)
  art.map.colorSpace = T.SRGBColorSpace
  art.map.anisotropy = 8
  art.alphaTest = 0.39
  return (i: number, x: number, y: number, z: number, w: number, h: number, tilt = 0) => {
    const g = new T.PlaneGeometry(w, h).rotateY(pi).rotateX(tilt)
    const uv = g.attributes.uv
    for (let j = 0; j < 4; j++)
      uv.setXY(
        j,
        ((i % 2) + 0.003 + 0.994 * uv.getX(j)) * 0.5,
        (7 - Math.floor(i / 2) + 0.009 + 0.982 * uv.getY(j)) * 0.125,
      )
    add(g, art, [x, y, z], 1, 1, false)
  }
}
type Sign = ReturnType<typeof graphics>
function north(mat: Mat, x: number, y: number, z: number, w: number, h: number) {
  add(new T.PlaneGeometry(w, h).rotateY(pi), mat, [x, y, z], 1, 1, false)
}
function casing(x: number, y: number, z: number, w: number, h: number, frame: Mat, n = 1) {
  for (let i = 0; i <= n; i++) box(frame, x - w / 2 + (i * w) / n, y, z, 0.063, h, 0.126)
  for (const s of [-1, 1]) box(frame, x, y + h * 0.5 * s, z, w + 0.059, 0.072, 0.134)
  north(pane, x, y, z - 0.026, w, h)
}
function entry(x: number, y: number, z: number, w: number, frame: Mat = metal) {
  box(black, x, y + 1.235, z + 0.204, w, 2.47, 0.128)
  box(m.pane, x, y + 1.27, z + 0.058, w - 0.112, 2.29, 0.091)
  casing(x, y + 1.183, z, w, 2.343, frame)
  for (const h of [0.14, 0.955, 2.309]) box(frame, x, y + h, z - 0.058, w, 0.087, 0.057)
  const dx = x + w * 0.33
  rail(metal, [dx, y + 0.884, z - 0.187], [dx, y + 1.264, z - 0.187], 0.024)
  for (const h of [0.884, 1.264]) rail(metal, [dx, y + h, z - 0.188], [dx, y + h, z - 0.065], 0.022)
}
function store(x: number, y: number, z: number, w: number, h: number, kind: number, sign: Sign) {
  // A shallow display bay behind the reflective sheet. Merch remains visible
  // when walking past the side of the window, in front of a dark stock wall.
  box(black, x, y + h / 2, z + 0.707, w, h, 0.127)
  box(walnut, x, y + 0.013, z + 0.317, w, 0.072, 0.668)
  box(black, x, y + h - 0.053, z + 0.33, w, 0.092, 0.723)
  for (const d of [-1, 1]) {
    box(black, x + w * 0.5 * d, y + h / 2, z + 0.319, 0.072, h, 0.69)
    box(light, x + d * w * 0.231, y + h - 0.154, z + 0.277, w * 0.221, 0.033, 0.078)
  }
  casing(x, y + h * 0.5, z, w, h, kind === 0 ? fern : black)
  box(kind === 0 ? fern : black, x, y + h - 0.544, z - 0.012, w, 0.054, 0.136)
  for (let i = 1; i <= 4; i++) box(black, x + w * (i * 0.2 - 0.5), y + h - 0.265, z, 0.035, 0.514, 0.092)
  if (kind === 2) {
    sign(9, x + 0.134, y + 0.997, z + 0.195, w * 0.436, 1.565)
    for (let i = 0; i < 5; i++)
      box(i % 2 ? white : wine, x - 0.448, y + 0.087 + i * 0.071, z + 0.245, w * 0.236, 0.065, 0.34)
  } else if (kind === 1) {
    sign(7, x + 0.28, y + 1.383, z + 0.384, w * 0.523, 0.632)
    for (let j = 0; j < 2; j++) {
      box(white, x - 0.356 + j * 0.728, y + 0.532, z + 0.291, 0.52, 0.831, 0.18, 0.034)
      box(white, x - 0.356 + j * 0.728, y + 0.844, z + 0.291, 0.793, 0.223, 0.19, 0.026)
      sign(14, x - 0.356 + j * 0.728, y + 0.689, z + 0.162, 0.312, 0.331)
    }
  } else if (kind === 0) {
    rail(metal, [x - w * 0.468, y + 1.679, z + 0.434], [x + w * 0.468, y + 1.679, z + 0.434], 0.021)
    for (let j = 0; j < 11; j++) {
      const xx = x + w * (j / 12 - 0.413)
      const mat = [wine, fern, white, walnut, m.lamp][j % 5]
      box(mat, xx, y + 0.951, z + 0.453, 0.203, 1.199, 0.335, 0, 0.766 + (j % 3) * 0.11)
      box(mat, xx, y + 1.451, z + 0.42, 0.224, 0.227, 0.44)
      rail(metal, [xx, y + 1.55, z + 0.421], [xx, y + 1.685, z + 0.425], 0.009, 0.009, 5)
    }
  }
}
function underground(sign: Sign) {
  const x = -92.416,
    y = level(x, 10.54) + 0.069,
    z = 10.724,
    w = 6.468
  box(m.brick, x, y + 1.954, 17.433, w, 5.34, 11.462, 0, 0.68, 0, 2.413)
  box(m.cast, x, y + 4.643, 17.417, w, 0.087, 11.476, 0, 0.618)
  box(m.brick, x, y + 3.922, 11.087, w, 1.601, 0.903, 0, 0.763)
  box(m.brick, x, y + 4.684, 11.099, 2.208, 0.49, 0.878, 0, 0.834)
  for (const dx of [-2.163, 2.163]) box(m.cast, x + dx, y + 4.731, 11.111, 2.176, 0.085, 0.961, 0, 0.746)
  box(m.white, x, y + 4.943, 11.084, 2.316, 0.093, 0.975)
  for (const dx of [-3.077, -1.012, 1.012, 3.077]) {
    box(m.brick, x + dx, y + 1.45, z + 0.469, 0.333, 3.868, 1.199, 0, 0.814)
    for (const h of [0.134, 2.557]) box(m.white, x + dx, y + h, z + 0.031, 0.357, 0.217, 0.417)
  }
  for (const d of [-1, 1]) {
    const xx = x + d * 2.035
    box(m.brick, xx, y - 0.007, z + 0.413, 1.833, 0.651, 1.01)
    box(m.white, xx, y + 0.323, z + 0.02, 1.796, 0.103, 0.201)
    store(xx, y + 0.376, z, 1.744, 2.456, d > 0 ? 1 : 2, sign)
    box(m.brick, xx, y + 2.976, z + 0.321, 1.774, 0.306, 0.8)
  }
  // Recessed, elliptical masonry arch. Actual opening through to the door.
  const arch = new T.Shape()
  arch.moveTo(-0.877, 3.223)
  arch.lineTo(-0.877, 2.018)
  arch.quadraticCurveTo(0, 2.956, 0.877, 2.018)
  arch.lineTo(0.877, 3.223)
  arch.closePath()
  add(
    new T.ExtrudeGeometry(arch, { depth: 1.16, bevelEnabled: false, curveSegments: 15 }),
    m.brick,
    [x, y, z - 0.079],
    0.794,
    2.31,
  )
  for (let k = 0; k < 15; k++) {
    const u = ((k + 0.5) / 15) * 1.695 - 0.8475,
      v = 2.588 - 0.621 * u * u
    add(
      new T.BoxGeometry(0.123, 0.173, 0.117).rotateZ(Math.atan(-1.24 * u)),
      m.white,
      [x + u, y + v, z - 0.112],
      0.817,
    )
  }
  box(m.cast, x, y - 0.071, z + 0.446, 1.76, 0.162, 1.184)
  entry(x, y, 11.476, 1.206, black)
  sign(15, x + 1.011, y + 1.438, z - 0.151, 0.301, 0.156)
  const run = 1.022,
    rise = 0.896,
    slope = Math.atan2(run, rise)
  sign(0, x, y + 3.469, 10.054, w + 0.024, Math.hypot(run, rise), slope)
  const side = new T.Shape()
  side.moveTo(0, 0)
  side.lineTo(run, 0)
  side.lineTo(run, rise)
  side.closePath()
  for (const d of [-1, 1])
    add(new T.ExtrudeGeometry(side, { depth: 0.021, bevelEnabled: false }).rotateY(-pi / 2), red, [
      x + d * w * 0.5,
      y + 3.021,
      9.544,
    ])
  box(red, x, y + 2.926, 9.583, w, 0.202, 0.093)
  for (const d of [-1, 0, 1]) sign(d === 0 ? 10 : 1, x + d * 2.143, y + 2.93, 9.531, 2.067, 0.143)
  // The wall lamp above the canvas and the service volume behind the shop.
  rail(black, [x, y + 4.454, 10.626], [x, y + 4.454, 10.177], 0.023)
  rail(black, [x, y + 4.316, 10.178], [x, y + 4.47, 10.178], 0.09, 0.042)
  box(m.red, x, y + 3.561, 29.443, w, 8.322, 12.606)
  box(m.cast, x, y + 7.746, 29.433, w, 0.131, 12.627)
}

function railRun(a: Point, b: Point, mat: Mat, pickets = true) {
  const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / (pickets ? 0.123 : 1.16)))
  const p = (i: number, y: number): Point => [
    a[0] + ((b[0] - a[0]) * i) / n,
    a[1] + ((b[1] - a[1]) * i) / n + y,
    a[2] + ((b[2] - a[2]) * i) / n,
  ]
  for (let i = 0; i <= n; i++) {
    const post = !i || i === n || !pickets || i % 10 === 0
    rail(mat, p(i, post ? -0.041 : 0.102), p(i, 0.978), post ? 0.023 : 0.012, post ? 0.023 : 0.012, 6)
  }
  for (const y of pickets ? [0.097, 0.883, 0.982] : [0.561, 1.03])
    rail(mat, p(0, y), p(n, y), 0.024, 0.024, 8)
}

function terraceStair(y: number, sign: Sign) {
  function flight(x: number, z: number, base: number, step: number, h: number, n: number) {
    const u = x + n * step
    for (let i = 0; i < n; i++) {
      const px = x + (i + 0.5) * step,
        t = base + (i + 1) * h
      box(m.cast, px, t - 0.063, z, Math.abs(step) + 0.02, 0.127, 1.17)
      box(metal, px - step * 0.448, t - 0.025, z, 0.038, 0.053, 1.164)
    }
    for (const d of [-0.588, 0.588]) {
      const angle = Math.atan(h / step)
      add(new T.BoxGeometry(n * Math.hypot(step, h) + 0.105, 0.26, 0.082).rotateZ(angle), metal, [
        (x + u) / 2,
        base + (n * h) / 2 - 0.066,
        z + d,
      ])
      railRun([x, base, z + d], [u, base + n * h, z + d], metal)
    }
  }
  flight(-80.379, 11.426, y, 0.284, 0.172, 7)
  flight(-78.391, 12.766, y + 1.204, -0.292, 0.172, 12)
  box(m.cast, -77.765, y + 1.105, 12.107, 1.287, 0.198, 2.561)
  for (const z of [10.829, 13.385]) railRun([-78.378, y + 1.204, z], [-77.121, y + 1.204, z], metal)
  railRun([-77.121, y + 1.204, 10.829], [-77.121, y + 1.204, 13.385], metal)
  for (const z of [11.168, 13.129]) box(metal, -77.484, y + 0.553, z, 0.114, 1.136, 0.114)
  box(m.cast, -82.677, y + 3.149, 13.682, 1.579, 0.238, 3.146)
  box(m.cast, -85.444, y + 3.149, 13.925, 3.987, 0.238, 2.71)
  for (const x of [-87.338, -83.412, -81.989]) box(metal, x, y + 1.527, 12.755, 0.085, 3.067, 0.085)
  railRun([-87.377, y + 3.268, 12.563], [-83.437, y + 3.268, 12.563], metal)
  railRun([-83.437, y + 3.268, 12.563], [-83.437, y + 3.268, 12.129], metal)
  railRun([-83.437, y + 3.268, 12.129], [-81.907, y + 3.268, 12.129], metal)
  railRun([-81.907, y + 3.268, 13.372], [-81.907, y + 3.268, 15.18], metal)
  for (const x of [-85.948, -85.117, -84.299]) {
    box(walnut, x, y + 3.123, 12.56, 0.079, 0.188, 0.036, 0, 0.73)
    box(metal, x, y + 3.118, 12.531, 0.045, 0.245, 0.026, 0, 0.732)
  }
  // A-frame menu sign at the foot of the lower run.
  for (const s of [-1, 1])
    add(new T.BoxGeometry(0.616, 0.97, 0.045).rotateX(s * 0.21), black, [
      -81.167,
      y + 0.492,
      11.036 + s * 0.106,
    ])
  sign(13, -81.167, y + 0.808, 10.966, 0.56, 0.205, -0.21)
  sign(11, -81.167, y + 0.452, 10.883, 0.561, 0.464, -0.21)
}

function fish(sign: Sign) {
  const x = -82.244,
    y = level(-76.2, 10.5) + 0.24,
    w = 13.872
  const ledge = ledger()
  // Lower patio at Lennie's and a recessed upper restaurant.
  box(m.stone, x, y + 3.134, 25.506, w, 8.171, 20.527, 0, 0.81, 0, 3.24)
  box(m.cast, x, y + 7.243, 25.499, w, 0.12, 20.524, 0, 0.7)
  box(m.cast, x, y - 0.543, 12.878, w, 1.081, 4.789, 0, 0.733)
  box(m.white, x, y - 0.014, 12.876, w, 0.054, 4.794)
  railRun([-87.431, y, 10.579], [-81.937, y, 10.579], black, false)
  railRun([-79.039, y, 10.579], [-77.219, y, 10.579], black, false)
  for (const xx of [-88.241, -76.218]) {
    const t = xx < -80 ? 1.88 : 1.816
    box(ledge, xx, y + 2.838, 13.193, t, 7.823, 4.195, 0, 1, 0, 2.851)
    for (const h of [1.968, 4.961]) {
      const hh = h < 3 ? 1.47 : 1.574
      box(m.pane, xx, y + h, 11.068, 1.028, hh, 0.113)
      casing(xx, y + h, 10.982, 1.018, hh, metal)
      for (const s of [-1, 1]) box(m.cast, xx, y + h + s * (hh / 2 + 0.084), 11.031, 1.15, 0.141, 0.303)
    }
    for (const h of [1.133, 6.644]) box(ledge, xx, y + h, 12.997, t + 0.086, 0.126, 4.002, 0, 0.918)
  }
  // Standing seam blue-grey caps above both projecting stone piers.
  function hood(cx: number, width: number, front: number, h: number, rise: number, depth: number) {
    const a = Math.atan2(rise, depth),
      len = Math.hypot(rise, depth)
    const at: Point = [cx, y + h + rise * 0.5, front + depth * 0.5]
    add(new T.BoxGeometry(width, 0.115, len).rotateX(-a), zinc, at)
    const n = Math.round(width / 0.294)
    for (let i = 0; i <= n; i++)
      add(
        new T.BoxGeometry(0.035, 0.119, len + 0.027).rotateX(-a),
        zinc,
        [cx - width * 0.5 + (width * i) / n, at[1] + 0.059, at[2]],
        0.614,
      )
    box(black, cx, y + h - 0.034, front, width + 0.059, 0.084, 0.103)
    box(zinc, cx, y + h + rise, front + depth, width + 0.047, 0.111, 0.129)
  }
  hood(x, 10.385, 11.408, 6.778, 0.954, 1.691)
  for (const u of [-88.208, -76.24]) hood(u, 1.984, 10.936, 6.74, 1.16, 1.477)
  box(m.cast, x, y + 6.653, 13.359, 10.822, 0.246, 3.992)
  box(m.cast, x, y + 7.051, 14.096, 13.734, 0.809, 2.293)
  for (let i = 0; i < 6; i++) {
    const u = -86.726 + i * 1.733
    box(m.iron, u, y + 6.513, 13.435, 0.027, 0.034, 3.627)
    rail(light, [u + 0.442, y + 6.497, 12.411], [u + 0.442, y + 6.531, 12.411], 0.079, 0.079, 10)
  }
  // Display glass, transoms and a deep pair of entries in the stairwell.
  for (const h of [0.076, 3.266]) {
    const mat = h > 3 ? metal : black
    for (const u of [-85.843, -78.764]) {
      box(m.pane, u, y + h + 1.396, 15.159, 2.714, 2.651, 0.12)
      casing(u, y + h + 1.397, 15.022, 2.703, 2.66, mat, 2)
      box(mat, u, y + h + 2.153, 15.018, 2.73, 0.052, 0.133)
    }
    entry(-82.71, y + h, 14.896, 1.194, mat)
    casing(-81.437, y + h + 1.19, 15.053, 1.279, 2.348, mat)
    box(m.pane, -81.433, y + h + 1.195, 15.179, 1.281, 2.342, 0.085)
  }
  sign(6, -82.723, y + 5.816, 15.132, 1.214, 0.309)
  sign(12, -81.428, y + 4.969, 15.11, 0.621, 0.274)
  // Dimensional blade with the name of the upper business and a separate
  // lower fascia for Lennie's, retained underneath the pedestrian bridge.
  box(black, -82.586, y + 6.367, 11.437, 2.137, 0.771, 0.157)
  sign(2, -82.586, y + 6.367, 11.351, 2.093, 0.751)
  box(fern, -85.362, y + 2.951, 12.504, 3.634, 0.568, 0.151)
  sign(3, -85.362, y + 2.949, 12.421, 3.574, 0.534)
  sign(8, -85.362, y + 2.551, 12.461, 3.234, 0.214)
  sign(11, -83.952, y + 1.764, 15.149, 0.785, 0.842)
  for (const u of [-86.522, -84.873, -83.213]) {
    rail(black, [u, y + 0.044, 11.806], [u, y + 0.762, 11.806], 0.046)
    rail(black, [u, y + 0.749, 11.806], [u, y + 0.804, 11.806], 0.445, 0.445, 20)
    for (const d of [-1, 1]) {
      const at = u + d * 0.584
      box(black, at, y + 0.465, 11.806, 0.374, 0.058, 0.413)
      box(black, at + d * 0.188, y + 0.769, 11.805, 0.046, 0.453, 0.384)
      for (const j of [-1, 1])
        for (const k of [-1, 1])
          box(black, at + j * 0.159, y + 0.248, 11.806 + k * 0.169, 0.024, 0.488, 0.024)
    }
  }
  terraceStair(y, sign)
}

function outfitters(sign: Sign) {
  const x = -66.991,
    y = level(x, 10.482) + 0.119,
    w = 16.614
  // The taller rear block steps back several metres from the three high
  // glazed storefront bays. Its independent roofline reads from the terrace.
  box(m.red, x, y + 5.138, 25.848, w, 12.122, 19.827, 0, 0.946, 0, 3.069)
  box(m.cast, x, y + 11.23, 25.851, w, 0.148, 19.845, 0, 0.93)
  for (let i = 0; i < 7; i++) {
    const u = x + (i - 3) * 2.106
    box(m.pane, u, y + 9.337, 15.918, 1.393, 1.922, 0.14)
    casing(u, y + 9.337, 15.818, 1.361, 1.889, black, 2)
    box(black, u, y + 9.782, 15.794, 1.362, 0.062, 0.096)
    box(m.stone, u, y + 8.303, 15.863, 1.524, 0.162, 0.353)
    box(m.cast, u, y + 10.936, 15.839, 0.117, 0.257, 0.196)
  }
  box(m.red, x, y + 3.232, 13.872, w, 8.368, 4.341, 0, 0.965, 0, 2.478)
  box(m.red, x, y + 6.95, 11.16, w, 0.888, 1.31)
  box(m.red, x, y + 4.877, 11.185, w, 0.496, 1.25)
  box(m.red, x, y - 0.26, 11.211, w, 1.072, 1.273)
  for (const h of [4.986, 7.457]) box(m.stone, x, y + h, 11.126, w + 0.025, 0.112, 1.274)
  const bay = 5.297
  for (let i = 0; i <= 3; i++) {
    const u = x + (i - 1.5) * bay
    box(m.red, u, y + 3.337, 11.146, 0.684, 8.183, 1.312, 0, 0.989, 0, 2.303)
    for (const h of [0.435, 2.926, 4.982, 7.474]) box(m.stone, u, y + h, 11.138, 0.707, 0.138, 1.366)
    for (const h of [3.811, 6.812]) {
      box(fern, u, y + h, 10.421, 0.143, 0.208, 0.206)
      rail(fern, [u, y + h, 10.413], [u, y + h + 0.105, 10.148], 0.032)
      rail(fern, [u, y + h - 0.04, 10.155], [u, y + h + 0.155, 10.154], 0.117, 0.062)
    }
  }
  for (let i = -1; i <= 1; i++) {
    const u = x + i * bay
    box(m.pane, u, y + 5.805, 10.901, 4.579, 1.483, 0.691)
    casing(u, y + 5.787, 10.677, 4.571, 1.501, fern, 8)
    for (let j = 0; j < 2; j++) box(fern, u, y + 5.459 + j * 0.499, 10.623, 4.579, 0.037, 0.109)
    if (i === 0) {
      const grd = level(x, 10.49)
      for (const d of [-1, 1]) {
        entry(x + d * 0.608, grd + 0.117, 10.798, 1.188, white)
        store(x + d * 1.764, y + 0.25, 10.718, 1.045, 2.423, 0, sign)
      }
      box(m.pane, x, y + 3.564, 10.95, 4.646, 1.968, 0.247)
      casing(x, y + 3.572, 10.819, 4.617, 1.973, fern, 4)
      box(m.cast, x, grd + 0.056, 10.598, 2.49, 0.167, 0.598)
    } else {
      store(u, y + 0.325, 10.774, 4.588, 4.286, 0, sign)
      box(fern, u, y + 2.876, 10.708, 4.569, 0.127, 0.17)
      for (const dx of [-1.151, 0, 1.151]) box(fern, u + dx, y + 2.468, 10.717, 0.055, 4.261, 0.143)
      box(m.cast, u, y + 0.308, 10.75, 4.617, 0.286, 0.508)
      for (const dx of [-2.29, 2.29]) box(m.stone, u + dx, y + 1.574, 10.646, 0.136, 2.578, 0.309)
    }
  }
  sign(4, x, y + 3.216, 10.369, 6.795, 0.574)
  sign(5, x - bay, y + 3.838, 10.607, 2.929, 1.518)
  sign(5, x + bay, y + 1.653, 10.604, 2.268, 1.186)
  // Shop roof service boxes and intake grilles, visible from upper floors.
  for (let j = 0; j < 6; j++) {
    const u = x + (j % 2 ? 4.712 : -4.327),
      z = 19.371 + Math.floor(j / 2) * 5.164
    box(m.cast, u, y + 11.74, z, 1.836, 0.937, 1.355, 0, 0.712)
    rail(black, [u + 0.343, y + 12.189, z], [u + 0.343, y + 12.232, z], 0.396, 0.396, 16)
    for (let i = 0; i < 5; i++) box(metal, u, y + 11.465 + i * 0.124, z - 0.681, 1.597, 0.069, 0.079)
  }
}

export function kirkwoodSouth() {
  const sign = graphics()
  underground(sign)
  fish(sign)
  outfitters(sign)
}
