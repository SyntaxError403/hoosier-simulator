import * as T from 'three/webgpu'
import { atlasContext } from './atlas'
import { materialColor, time, uv, vec2, texture } from 'three/tsl'
import { m, add, box, rail, material, type Mat } from './builder'
import type { audience } from './crowd'
import { randomSource } from './site'

type Patrons = ReturnType<typeof audience>
type Rect = [number, number, number, number]
type Paint = CanvasRenderingContext2D
const pi = Math.PI,
  turn = pi / 2
const floor = 3.55,
  barZ = -14.106
const tables = [
  [27.581, -7.292],
  [27.581, -9.596],
  [27.581, -11.965],
  [27.581, -16.263],
  [27.581, -18.55],
  [27.581, -20.886],
  [30.574, -20.886],
  [30.574, -7.29],
]
const stools = Array.from({ length: 14 }, (_, i) => barZ - 4.726 + i * 0.727)
const doors = [
  [-7.85, -5.4],
  [-15.6, -13.3],
]
export function onScoreboardFloor(x: number, z: number) {
  if (x < 24.55 || x > 31.901 || z > -5.237 || z < -22.308) return false
  if (x < 25.201) return doors.some(([start, end]) => z >= start + 0.21 && z <= end - 0.21)
  if (x < 26.55) return true
  if (x > 29.155 && Math.abs(z - barZ) < 5.555) return false
  if (stools.some((v) => Math.hypot(x - 28.934, z - v) < 0.474)) return false
  return tables.every(([u, v]) => Math.hypot(u - x, v - z) > 1.042)
}
function lit(c: number, power: number, rough = 0.64, metal = 0) {
  const a = material(c, '', rough, metal)
  a.emissiveNode = materialColor.rgb.mul(power)
  return a
}
function paint(w: number, h: number) {
  const canvas = document.createElement('canvas')
  return atlasContext(canvas, w, h)
}
function photo(c: Paint, emission: number, rough = 0.6) {
  const a = lit(0xffffff, emission, rough)
  a.map = new T.CanvasTexture(c.canvas)
  a.map.colorSpace = T.SRGBColorSpace
  a.map.wrapS = a.map.wrapT = T.RepeatWrapping
  a.map.anisotropy = 8
  return a
}
function text(
  c: Paint,
  s: string,
  x: number,
  y: number,
  w: number,
  size: number,
  color = '#fff5df',
  font = 'Arial',
) {
  c.font = 'bold ' + size + 'px ' + font
  c.textBaseline = 'middle'
  c.textAlign = 'center'
  c.fillStyle = color
  c.fillText(s, x, y, w)
}
function pool(c: Paint, x: number, y: number, rx: number, ry: number, color: string) {
  c.save()
  c.translate(x, y)
  c.scale(rx, ry)
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  g.addColorStop(0, color)
  g.addColorStop(1, 'transparent')
  c.fillStyle = g
  c.fillRect(-1, -1, 2, 2)
  c.restore()
}
function grain(c: Paint, x: number, y: number, w: number, h: number, r: () => number, pale = false) {
  const tone = (pale ? 188 : 122) + r() * 42
  const rgb = (f: number) =>
    'rgb(' +
    [tone * f, tone * f * (pale ? 0.735 : 0.556), tone * f * (pale ? 0.487 : 0.318)]
      .map(Math.round)
      .join(',') +
    ')'
  const grad = c.createLinearGradient(0, y, 0, y + h)
  for (const [pos, light] of [
    [0, 0.65],
    [0.043, 1.12],
    [0.11, 0.971],
    [0.756, 1.03],
    [0.937, 0.964],
    [1, 0.509],
  ])
    grad.addColorStop(pos, rgb(light))
  c.fillStyle = grad
  c.fillRect(x, y, w - 0.48, h)
  for (let i = 0; i < 14; i++) {
    c.strokeStyle = i % 3 ? '#4f271112' : '#ffdd9330'
    c.lineWidth = 0.5 + r() * 0.75
    c.beginPath()
    const v = y + r() * h
    c.moveTo(x, v)
    c.bezierCurveTo(x + w * 0.29, v + h * (r() - 0.5), x + w * 0.723, v + h * (r() - 0.5), x + w, v)
    c.stroke()
  }
}
function surfaces() {
  const r = randomSource(3607)
  // UVs run along the court planks. Soft pools are painted into the wood
  // color, including the warm reflection from the counter's light strip.
  const c = paint(2048, 1024)
  c.fillStyle = '#442611'
  c.fillRect(0, 0, 2048, 1024)
  for (let j = 0; j < 64; j++) {
    let x = -r() * 274
    while (x < 2048) {
      const w = 83 + r() * 276
      grain(c, x, j * 16, w, 16, r, true)
      x += w
    }
  }
  const sample = (x: number, z: number) => [((-z - 4.97) * 2048) / 17.79, ((x - 24.8) * 1024) / 7.44]
  c.fillStyle = '#19111747'
  c.fillRect(0, 0, 2048, 1024)
  for (let j = 0; j < 9; j++)
    for (const y of [132, 526]) {
      pool(c, 108 + j * 231, y, 196, 282, '#ffcf7a9f')
    }
  const band = c.createLinearGradient(0, 0, 0, 1024)
  for (const [v, col] of [
    [0, '#190b0ac4'],
    [0.068, '#23121600'],
    [0.531, '#b6560b00'],
    [0.603, '#ffbb5891'],
    [0.686, '#351b0b99'],
    [0.966, '#160a0d8b'],
    [1, '#170b0ccf'],
  ] as const)
    band.addColorStop(v, col)
  c.fillStyle = band
  c.fillRect(0, 0, 2048, 1024)
  for (const [x, z] of tables) {
    const [u, v] = sample(x, z)
    pool(c, u, v, 142, 152, '#240e09a5')
  }
  for (const z of stools) {
    const [u, v] = sample(28.934, z)
    pool(c, u, v, 55, 78, '#190c0aa7')
  }
  const court = photo(c, 0.269, 0.488)
  const g = new T.PlaneGeometry(7.44, 17.79).rotateX(-turn),
    tex = g.getAttribute('uv')
  for (let i = 0; i < tex.count; i++) tex.setXY(i, tex.getY(i), 1 - tex.getX(i))
  box(m.iron, 28.52, 3.465, -13.865, 7.449, 0.174, 17.785)
  add(g, court, [28.52, 3.566, -13.865], 1, 1, false)
  const maple = paint(1024, 512)
  maple.fillStyle = '#452012'
  maple.fillRect(0, 0, 1024, 512)
  for (let j = 0; j < 16; j++)
    for (let k = -1; k < 3; k++) grain(maple, k * 512 + 256 * (j % 2), j * 32, 512, 32, r, true)
  const wood = photo(maple, 0.31, 0.415)
  // Right elevation. Brick slips above the ticker and a maroon lower wall.
  const wall = paint(2048, 1024)
  wall.fillStyle = '#4b3130'
  wall.fillRect(0, 0, 2048, 1024)
  for (let j = 0; j < 40; j++)
    for (let i = -1; i < 28; i++) {
      const x = 76 * i + (j % 2) * 38,
        y = j * 12
      wall.fillStyle = ['#46262a', '#563336', '#352429', '#4c2c2e', '#38252a'][Math.floor(r() * 5)]
      wall.fillRect(x, y, 74.8, 10.86)
    }
  wall.fillStyle = '#87242d'
  wall.fillRect(0, 480, 2048, 544)
  for (const y of [258, 770])
    for (const x of [96, 400, 676, 999, 1300, 1630, 1901]) pool(wall, x, y, 202, 356, '#ff9b3e39')
  for (const x of [548, 993, 1505]) pool(wall, x, 851, 316, 126, '#ffbf50a7')
  add(
    new T.PlaneGeometry(17.79, 7.285).rotateY(-turn),
    photo(wall, 0.389),
    [32.218, 7.189, -13.865],
    1,
    1,
    false,
  )
  return wood
}

// The Daily Hoosier, 15 June 2024. The former Assembly Hall cabinet measures
// 18 by 7 feet. Digit fields follow the pub's installation photograph.
// All game readouts and broadcasts are illustrative.
function board(c: Paint) {
  const r = randomSource(26342)
  const tile = (x: number, y: number, w: number, h: number, radius: number, fill: string, border = '') => {
    c.fillStyle = fill
    c.beginPath()
    c.roundRect(x, y, w, h, radius)
    c.fill()
    if (border) {
      c.lineWidth = 7
      c.strokeStyle = border
      c.stroke()
    }
  }
  tile(0, 0, 2048, 796, 0, '#7a1121')
  tile(13, 13, 2022, 770, 48, '#971526', '#ffe9c4')
  for (let j = 0; j < 22000; j++) {
    c.fillStyle = r() > 0.4 ? '#1506011b' : '#ffecd417'
    c.fillRect(r() * 2048, r() * 796, 2.7, 2.8)
  }
  function dot(x: number, y: number, r: number, on: boolean) {
    c.beginPath()
    c.arc(x, y, r, 0, pi * 2)
    c.fillStyle = on ? '#fffce2' : '#472f22'
    c.fill()
  }
  const pattern = ['abcedf', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgecd', 'abc', 'abcdefg', 'abcdfg']
  function digits(s: string, x: number, y: number, scale: number) {
    c.save()
    c.translate(x, y)
    c.scale(scale, scale)
    let w = 0
    for (const digit of s) w += digit === ':' ? 52 : 142
    tile(-w / 2 - 7, -10, w + 14, 266, 9, '#201e20', '#451720')
    let u = -w / 2
    for (const digit of s) {
      const colon = digit === ':'
      if (colon) {
        for (const v of [79, 156]) {
          pool(c, u + 26, v, 49, 47, '#ff9c015f')
          dot(u + 26, v, 14, true)
        }
      } else {
        const patternOn = pattern[Number(digit)] || ''
        for (const [key, x0, y0, dx, dy] of [
          ['a', 27, 15, 22, 0],
          ['b', 125, 27, 0, 21],
          ['c', 125, 135, 0, 21],
          ['d', 27, 232, 22, 0],
          ['e', 16, 135, 0, 21],
          ['f', 16, 27, 0, 21],
          ['g', 27, 123, 22, 0],
        ] as const) {
          const on = patternOn.includes(key)
          for (let j = 0; j < 5; j++) {
            const x = u + x0 + dx * j,
              y = y0 + dy * j
            if (on) pool(c, x, y, 38, 38, '#ff9e09bd')
            dot(x, y, on ? 9.92 : 8.44, on)
          }
        }
      }
      u += colon ? 52 : 142
    }
    c.restore()
  }
  text(c, 'INDIANA', 298, 92, 461, 99)
  text(c, 'VISITORS', 1747, 92, 471, 99)
  digits(' 76', 298, 174, 1.016)
  digits(' 72', 1747, 174, 1.016)
  digits('2', 1024, 45, 0.501)
  text(c, 'PERIOD', 1024, 228, 373, 59)
  tile(591, 280, 864, 356, 36, '#68131a', '#fff0cd')
  digits('00:18', 1024, 313, 1.183)
  text(c, 'BONUS', 300, 529, 244, 47, '#f3c698')
  text(c, 'BONUS', 1748, 529, 244, 47, '#f3c698')
  for (const [x, y] of [
    [298, 470],
    [1748, 470],
  ]) {
    tile(x - 77, y - 8, 154, 27, 8, '#2b1010')
    for (let j = -4; j <= 4; j++) dot(x + j * 16, y + 5, 6, true)
  }
  text(c, 'FOULS', 174, 704, 226, 63)
  text(c, 'PLAYER', 716, 704, 222, 56)
  text(c, 'FOULS', 1318, 704, 218, 56)
  text(c, 'FOULS', 1870, 704, 226, 63)
  digits('08', 414, 652, 0.418)
  digits('32', 956, 652, 0.418)
  digits('3', 1111, 652, 0.418)
  digits('09', 1636, 652, 0.418)
  for (const x of [45, 2003]) for (let y = 72; y < 774; y += 96) dot(x, y, 4, false)
}
function broadcast(c: Paint, k: number) {
  const r = randomSource(6324 + k)
  c.save()
  c.translate(k * 1000, 805)
  c.beginPath()
  c.rect(0, 0, 992, 558)
  c.clip()
  const rect = (x: number, y: number, w: number, h: number, col: string) => {
    c.fillStyle = col
    c.fillRect(x, y, w, h)
  }
  rect(0, 0, 992, 558, '#281927')
  for (let i = 0; i < 2950; i++) {
    const x = r() * 1000,
      y = r() * 115
    rect(x, y, 7, 9, ['#69132a', '#90414b', '#bbaa9b', '#652127', '#bc001d', '#eee4d6'][Math.floor(r() * 6)])
  }
  rect(0, 96, 992, 43, '#9b0925')
  text(c, 'INDIANA    •    BLOOMINGTON    •    INDIANA    •    BLOOMINGTON', 496, 120, 968, 24)
  if (k) {
    for (let i = 0; i < 12; i++) {
      rect(i * 83, 139, 83, 438, i % 2 ? '#61843e' : '#679247')
      rect(i * 83, 144, 3, 421, '#d6e8b8')
      for (let j = 0; j < 5; j++) rect(i * 83 + j * 16.6, 264, 2, 11, '#ecf4ca')
      if (!(i % 2) && i > 0) text(c, String(50 - Math.abs(6 - i) * 5), i * 83, 396, 68, 36)
    }
  } else {
    for (let i = 0; i < 38; i++) rect(0, 139 + i * 11, 992, 11, i % 2 ? '#e3b279' : '#e8be87')
    rect(0, 251, 261, 126, '#a62934')
    c.strokeStyle = '#922e30'
    c.lineWidth = 4
    c.beginPath()
    c.arc(68, 318, 246, -1.594, 1.594)
    c.stroke()
    c.beginPath()
    c.arc(265, 314, 62, 0, pi * 2)
    c.stroke()
    rect(0, 201, 104, 8, '#f6f8f7')
    rect(77, 217, 56, 6, '#9b2826')
    text(c, 'IU', 756, 337, 210, 161, '#992938', 'Georgia')
  }
  for (let j = 0; j < (k ? 22 : 10); j++) {
    const side = j % 2,
      x = k ? 500 + (side ? 1 : -1) * (28 + r() * 111) : 151 + r() * 522,
      y = 178 + r() * 238
    const jersey = side ? '#eee8dd' : '#ad172e'
    pool(c, x + 5, y + 41, 34, 8, '#210f0ad0')
    c.lineWidth = 6
    c.strokeStyle = '#723e2d'
    for (const s of [-1, 1]) {
      c.beginPath()
      c.moveTo(x + 7 * s, y)
      c.lineTo(x + 16 * s, y + 9 * s)
      c.lineTo(x + 12 * s, y + 15 * s)
      c.stroke()
      c.beginPath()
      c.moveTo(x + 3 * s, y + 19)
      c.lineTo(x + 10 * s, y + 29)
      c.lineTo(x + 14 * s, y + 39)
      c.stroke()
      rect(x + 14 * s - 5, y + 38, 12, 5, '#efeee4')
    }
    rect(x - 9, y - 6, 18, 25, jersey)
    rect(x - 10, y + 14, 21, 10, jersey)
    text(c, String(j + 3), x, y + 4, 14, 10, side ? '#961f27' : '#fff')
    c.fillStyle = '#744934'
    c.beginPath()
    c.arc(x, y - 11, 6, 0, pi * 2)
    c.fill()
    rect(x - 6, y - 18, 12, 6, k ? jersey : '#2b1d21')
  }
  rect(0, 461, 992, 97, '#181e29')
  rect(0, 461, 346, 66, '#9a1028')
  text(c, 'INDIANA   ' + (k ? '24' : '76'), 168, 494, 313, 41)
  text(c, 'VISITORS   ' + (k ? '14' : '72'), 519, 494, 301, 36)
  text(c, k ? '4TH    4:32' : '2ND    0:18', 837, 494, 281, 36)
  text(
    c,
    k ? 'C O L L E G E   F O O T B A L L' : 'C O L L E G E   B A S K E T B A L L',
    496,
    544,
    607,
    17,
    '#d5d8e3',
  )
  c.restore()
}
function media() {
  const c = paint(2048, 2048)
  board(c)
  broadcast(c, 0)
  broadcast(c, 1)
  const rng = randomSource(81)
  for (let i = 0; i < 8; i++) {
    c.save()
    c.translate(i * 256, 1374)
    const dark = i % 3 !== 1
    const color = dark ? '#9e1024' : '#f8edd2',
      ink = dark ? '#fff6e6' : '#a71223'
    c.fillStyle = dark ? '#f0e2c7' : '#271820'
    c.fillRect(0, 0, 256, 321)
    c.fillStyle = color
    c.strokeStyle = ink
    c.lineWidth = 6
    const path = new Path2D(
      'M28 44 L82 17 Q125 82 174 17 L228 44 Q199 75 210 119 L219 288 L38 288 L46 119 Q56 76 28 44 Z',
    )
    c.fill(path)
    c.stroke(path)
    text(c, 'INDIANA', 128, 115, 151, 36, ink)
    text(c, String([32, 11, 40, 23, 12, 22, 33, 4][i]), 128, 194, 126, 106, ink)
    c.fillStyle = ink
    c.fillRect(48, 263, 162, 6)
    for (let j = 0; j < 280; j++) {
      c.fillStyle = '#0a081017'
      c.fillRect(56 + rng() * 145, 99 + rng() * 165, 1, 2)
    }
    c.restore()
    c.save()
    c.translate(i * 256, 1705)
    c.fillStyle = i % 2 ? '#bba886' : '#90817a'
    c.fillRect(0, 0, 256, 218)
    for (let n = 0; n < 16; n++) {
      const y = rng() * 50 + 34
      c.fillStyle = ['#442c26', '#795f4a', '#876950', '#936756'][n % 4]
      c.fillRect(n * 16, y, 16, 84)
      c.fillStyle = '#e9d0a8'
      for (let k = 0; k < 4; k++) c.fillRect(n * 16 + 6, y + 6 + 15 * k, 5, 9)
    }
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 9; k++) {
        const x = k * 28 + 16 + rng() * 7,
          y = j * 22 + 82 + rng() * 8
        c.fillStyle = '#3a2824'
        c.fillRect(x - 10, y + 4, 22, 23)
        c.fillStyle = rng() < 0.3 ? '#ae8b66' : '#e0be99'
        c.beginPath()
        c.arc(x, y, 7, 0, pi * 2)
        c.fill()
        c.fillStyle = i % 2 ? '#5a3129' : '#dfc8a3'
        c.fillRect(x - 8, y + 9, 16, 14)
      }
    c.fillStyle = '#341b1c'
    c.fillRect(0, 181, 256, 36)
    text(c, 'INDIANA   •   ' + String([1940, 1953, 1976, 1981, 1987, 1975, 1992, 2002][i]), 128, 199, 236, 17)
    c.restore()
  }
  c.fillStyle = '#251218'
  c.fillRect(0, 1930, 2048, 118)
  for (const [i, s] of [
    'GARRETT  FIELDHOUSE   •   1928 – 1960',
    'GLADSTEIN  FIELDHOUSE   •   1960 – 1971',
  ].entries())
    text(c, s, 512 + 1024 * i, 1990, 968, 41)
  const artwork = photo(c, 0.832, 0.491)
  function panel(rect: Rect, x: number, y: number, z: number, w: number, h: number, a: number, power = 1) {
    const g = new T.PlaneGeometry(w, h).rotateY(a)
    const uv = g.getAttribute('uv')
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, (rect[0] + uv.getX(i) * rect[2]) / 2048, 1 - (rect[1] + (1 - uv.getY(i)) * rect[3]) / 2048)
    add(g, artwork, [x, y, z], power, 1, false)
  }
  const ticker = paint(3072, 72)
  ticker.fillStyle = '#140e13'
  ticker.fillRect(0, 0, 3072, 72)
  for (const [i, s] of [
    'BASKETBALL',
    'INDIANA 76',
    'VISITORS 72',
    '2ND   0:18',
    'FOOTBALL',
    'INDIANA 24',
    'VISITORS 14',
    '4TH   4:32',
  ].entries()) {
    text(ticker, s, 192 + i * 384, 38, 343, 43, ['#e7ae5c', '#fe938b', '#9cc1ed', '#9fe9b7'][i % 4])
  }
  const strip = photo(ticker, 1.366)
  // Feed the ticker through the same clock as the other animated materials.
  const scroll = texture(strip.map!, uv().add(vec2(time.mul(0.027), 0)))
  strip.colorNode = scroll.rgb
  strip.emissiveNode = scroll.rgb.mul(1.427)
  return { panel, strip }
}

const metal = lit(0x383437, 0.177, 0.437, 0.39),
  steel = lit(0xb2a797, 0.184, 0.368, 0.466)
const amber = lit(0xffae53, 2.546, 0.265),
  ivory = lit(0xffe9b2, 3.38)
const crimson = lit(0x89202d, 0.334, 0.712),
  black = lit(0x171317, 0.177, 0.523, 0.153)
const cream = lit(0xe1c9aa, 0.344, 0.79),
  oak = lit(0x6e351d, 0.268, 0.49)
const red = lit(0xad2234, 0.41, 0.43),
  brass = lit(0xb68a50, 0.246, 0.394, 0.422)
const windowGlass = lit(0x8496ac, 0.673, 0.179, 0.192)
type Pictures = ReturnType<typeof media>

function displays(art: Pictures, wood: Mat) {
  const { panel, strip } = art
  // Four 98-inch sets, each 2.169 m wide at 16:9. The black mounts stand
  // forward of the ticker wall and carry the red pin lights at the corners.
  for (let i = 0; i < 4; i++) {
    const z = barZ + (i - 1.5) * 2.231
    box(metal, 32.089, 6.247, z, 0.263, 1.298, 2.226)
    box(black, 31.941, 6.247, z, 0.049, 1.274, 2.213)
    panel([(i % 2) * 1000 + 1, 806, 990, 556], 31.912, 6.249, z, 2.169, 1.22, -turn, 1.12)
    box(red, 31.912, 5.624, z + 0.945, 0.015, 0.016, 0.062)
  }
  box(black, 32.131, 7.088, barZ, 0.229, 0.333, 11.629)
  const tape = new T.PlaneGeometry(11.58, 0.267).rotateY(-turn)
  add(tape, strip, [31.996, 7.088, barZ], 1, 1, false)
  for (const sign of [-1, 1]) {
    const z = barZ + sign * 5.133
    box(black, 32.024, 6.252, z, 0.318, 0.944, 0.547, 0.025)
    for (const y of [6.097, 6.497]) {
      const r = y < 6.35 ? 0.195 : 0.083
      rail(metal, [31.835, y, z], [31.887, y, z], r, r, 18)
      rail(black, [31.817, y, z], [31.849, y, z], r * 0.635, r * 0.91, 16)
    }
    // Mounted sections of the older playing floors flank the board.
    for (let j = 0; j < 3; j++) {
      const h = 7.793 + j * 0.797
      box(black, 32.172, h, z - 0.772 * sign, 0.145, 0.687, 2.803)
      box(wood, 32.08, h, z - 0.772 * sign, 0.119, 0.626, 2.743, 0, 0.842 + j * 0.09, 0, 2.326)
      for (const s of [-1, 1]) {
        box(brass, 32.006, h - 0.231, z - 0.772 * sign + 1.266 * s, 0.032, 0.037, 0.038)
        box(brass, 32.006, h + 0.231, z - 0.772 * sign + 1.266 * s, 0.032, 0.037, 0.038)
      }
    }
    panel([sign === -1 ? 4 : 1028, 1933, 1016, 112], 32.004, 7.78, z - 0.772 * sign, 1.518, 0.16, -turn)
  }
  const h = 8.53
  box(black, 32.108, h, barZ, 0.207, 2.232, 5.594, 0.043)
  box(crimson, 31.978, h, barZ, 0.179, 2.151, 5.506, 0.034)
  panel([2, 2, 2044, 791], 31.881, h, barZ, 5.486, 2.134, -turn, 1.218)
  for (const s of [-1, 1]) {
    box(metal, 31.933, h, barZ + s * 2.758, 0.263, 2.181, 0.034)
    box(metal, 31.94, h + s * 1.091, barZ, 0.258, 0.034, 5.516)
  }
  // The screen at the deep end faces Kirkwood.
  box(black, 28.522, 6.677, -22.633, 3.748, 2.164, 0.217, 0.022)
  box(metal, 28.522, 6.677, -22.509, 3.671, 2.106, 0.084)
  panel([1, 806, 990, 556], 28.522, 6.677, -22.46, 3.608, 2.031, 0, 1.12)
}

function room(art: Pictures, wood: Mat) {
  const { panel } = art
  const print = (x: number, h: number, z: number, a: number, i: number, jersey: boolean, w: number) => {
    const l = w * (jersey ? 1.252 : 0.842)
    box(black, x, h, z, w + 0.138, l + 0.138, 0.069, 0, 1, a)
    box(cream, x + Math.sin(a) * 0.028, h, z + Math.cos(a) * 0.028, w + 0.077, l + 0.077, 0.042, 0, 1, a)
    panel(
      [(i % 8) * 256 + 2, jersey ? 1376 : 1706, 252, jersey ? 317 : 216],
      x + Math.sin(a) * 0.052,
      h,
      z + Math.cos(a) * 0.052,
      w,
      l,
      a,
      0.783,
    )
  }
  // Double-height gallery side. The two clear openings run to the deck and hall.
  box(cream, 24.848, 7.589, -13.865, 0.109, 2.818, 17.79)
  for (const [a, b] of [
    [-22.76, -15.6],
    [-13.3, -7.85],
    [-5.4, -4.97],
  ]) {
    const z = (a + b) * 0.5,
      length = b - a
    box(cream, 24.848, 4.866, z, 0.109, 2.63, length)
    box(oak, 24.916, 4.086, z, 0.085, 1.068, length)
    box(metal, 24.971, 3.656, z, 0.076, 0.191, length)
    box(wood, 24.984, 4.642, z, 0.151, 0.074, length, 0, 0.61, 0, 2.42)
    for (let u = a + 0.209; u < b - 0.125; u += 0.366) box(metal, 24.968, 4.11, u, 0.036, 0.934, 0.037)
  }
  for (const [a, b] of doors) {
    box(metal, 24.936, 6.247, (a + b) / 2, 0.211, 0.141, b - a + 0.182)
    box(steel, 24.815, 3.571, (a + b) / 2, 0.266, 0.018, b - a)
    for (const z of [a - 0.051, b + 0.051]) box(metal, 24.926, 4.873, z, 0.207, 2.655, 0.096)
  }
  for (const [j, z] of [
    -8.65, -9.913, -11.176, -12.437, -16.472, -17.735, -18.998, -20.261, -21.524,
  ].entries()) {
    print(24.965, 5.65, z, turn, j, true, 1.015)
    print(24.963, 6.972, z, turn, j + 2, false, 0.988)
  }
  for (const [i, z] of [-6.61, -14.45].entries()) {
    for (const s of [-1, 1]) print(24.958, 6.961, z + 0.545 * s, turn, i * 3 + (s > 0 ? 3 : 1), false, 0.879)
  }
  for (let j = 0; j < 16; j++) {
    const z = -5.835 - j * 1.065
    const shape = new T.Shape([
      new T.Vector2(-0.346, 0.412),
      new T.Vector2(0.346, 0.412),
      new T.Vector2(0.346, -0.163),
      new T.Vector2(0, -0.447),
      new T.Vector2(-0.346, -0.163),
    ])
    const g = new T.ShapeGeometry(shape).rotateY(turn)
    add(g, j % 3 ? crimson : metal, [24.979, 8.064, z])
    for (const s of [-1, 1]) box(cream, 24.987, 8.119, z + s * 0.24, 0.011, 0.499, 0.018)
    box(brass, 24.976, 8.498, z, 0.041, 0.027, 0.767)
    // A small cream trident on each felt pennant.
    for (const s of [-1, 0, 1])
      box(cream, 24.991, s ? 8.173 : 8.097, z + s * 0.104, 0.017, s ? 0.216 : 0.435, 0.036)
    for (const s of [-1, 1]) box(cream, 24.993, 8.066, z + 0.055 * s, 0.019, 0.031, 0.133)
  }
  for (const [z, sign] of [
    [-22.739, 1],
    [-4.99, -1],
  ]) {
    box(sign === 1 ? crimson : cream, 28.52, 6.251, z, 7.436, 5.44, 0.056)
    box(metal, 28.52, 3.656, z + 0.056 * sign, 7.412, 0.192, 0.098)
    box(oak, 28.52, 4.141, z + 0.049 * sign, 7.412, 0.874, 0.087)
    box(wood, 28.52, 4.608, z + 0.104 * sign, 7.424, 0.111, 0.156, 0, 0.65)
    const triangle = new T.Shape([
      new T.Vector2(-3.71, 0),
      new T.Vector2(3.71, 1.844),
      new T.Vector2(3.71, 0),
    ])
    add(
      new T.ExtrudeGeometry(triangle, { depth: 0.052, bevelEnabled: false }),
      sign === 1 ? crimson : cream,
      [28.52, 8.967, z - 0.015],
    )
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++)
      print(28.512 + side * 2.719, 5.474 + i * 1.22, -22.653, 0, i + (side < 0 ? 2 : 5), false, 1.12)
  }
  for (let i = 0; i < 4; i++) print(27.046 + i * 0.981, 5.102, -22.647, 0, i + 2, false, 0.821)
  box(black, 28.52, 8.304, -22.645, 3.229, 0.649, 0.12)
  const letters = paint(1024, 192)
  letters.fillStyle = '#222531'
  letters.fillRect(0, 0, 1024, 192)
  text(letters, 'SPORTS', 576, 100, 713, 152, '#fff2da')
  letters.lineWidth = 10
  letters.strokeStyle = '#fff2da'
  letters.beginPath()
  letters.arc(117, 95, 69, 0, pi * 2)
  letters.stroke()
  letters.fillStyle = '#fff2da'
  letters.beginPath()
  letters.ellipse(117, 95, 54, 34, 0, 0, pi * 2)
  letters.fill()
  letters.fillStyle = '#222531'
  letters.beginPath()
  letters.arc(117, 95, 28, 0, pi * 2)
  letters.fill()
  add(new T.PlaneGeometry(3.148, 0.59), photo(letters, 0.79), [28.52, 8.305, -22.578], 1, 1, false)
  // Black horizontal sashes mirror the three upper openings on Kirkwood.
  for (const [x, w] of [
    [26.219, 0.977],
    [28.85, 3.137],
    [31.606, 1.03],
  ]) {
    box(metal, x, 5.211, -5.076, w + 0.122, 1.283, 0.139)
    box(windowGlass, x, 5.213, -5.152, w, 1.151, 0.035)
    box(black, x, 4.963, -5.182, w, 0.056, 0.056)
    if (w > 2) box(black, x, 5.211, -5.182, 0.059, 1.151, 0.056)
    box(oak, x, 4.599, -5.189, w + 0.17, 0.092, 0.226)
  }
  for (let j = 0; j < 5; j++) print(26.053 + j * 1.249, 7.033, -5.045, pi, j + 1, false, 1.059)
}

function backbar(wood: Mat) {
  const rng = randomSource(8091)
  box(metal, 30.68, 3.611, barZ, 2.893, 0.128, 10.751)
  box(black, 30.064, 4.074, barZ, 1.026, 0.924, 10.629)
  const under = paint(1024, 128)
  const band = under.createLinearGradient(0, 0, 0, 128)
  for (const [t, v] of [
    [0, '#ffc26f'],
    [0.083, '#bd753a'],
    [0.268, '#86502b'],
    [0.717, '#5a3321'],
    [1, '#241318'],
  ] as const)
    band.addColorStop(t, v)
  under.fillStyle = band
  under.fillRect(0, 0, 1024, 128)
  for (let i = 0; i < 4000; i++) {
    under.fillStyle = i % 2 ? '#33151313' : '#f6d1950e'
    under.fillRect(rng() * 1024, rng() * 128, 1 + rng() * 11, 1)
  }
  add(
    new T.PlaneGeometry(10.604, 0.872).rotateY(-turn),
    photo(under, 0.721, 0.374),
    [29.511, 4.067, barZ],
    1,
    1,
    false,
  )
  for (let j = 0; j <= 14; j++) box(oak, 29.488, 4.029, barZ + (j - 7) * 0.742, 0.05, 0.767, 0.055)
  box(amber, 29.474, 4.522, barZ, 0.031, 0.031, 10.538)
  box(oak, 29.934, 4.579, barZ, 1.117, 0.106, 10.832, 0.015)
  box(wood, 29.937, 4.65, barZ, 1.147, 0.067, 10.831, 0.012, 0.91, 0, 1.327)
  for (const s of [-1, 1]) {
    const z = barZ + s * 5.194
    box(wood, 31.118, 4.063, z, 2.131, 0.978, 0.184, 0, 0.447)
    box(oak, 31.184, 4.596, z, 2.018, 0.096, 0.335)
  }
  rail(brass, [29.159, 3.821, barZ - 5.175], [29.159, 3.821, barZ + 5.175], 0.039, 0.039, 12)
  for (let j = -5; j <= 5; j++)
    rail(brass, [29.169, 3.82, barZ + 0.964 * j], [29.514, 3.715, barZ + 0.964 * j], 0.027, 0.027, 7)
  // Bottle alcove with individual shoulders, necks, labels, corks, and two
  // warm diffusers. A few bottles intentionally break the repeating rhythm.
  const shades = [
    lit(0x536536, 0.501, 0.262),
    lit(0xb27427, 0.368, 0.263),
    lit(0x823416, 0.535, 0.171),
    lit(0xdec187, 0.479, 0.14),
    lit(0x417a80, 0.485, 0.167),
  ]
  const glow = paint(64, 256)
  const gradient = glow.createLinearGradient(0, 0, 0, 256)
  for (const [k, v] of [
    [0, '#583019'],
    [0.37, '#f79539'],
    [0.811, '#ffee91'],
    [1, '#874118'],
  ] as const)
    gradient.addColorStop(k, v)
  glow.fillStyle = gradient
  glow.fillRect(0, 0, 64, 256)
  const lightbox = photo(glow, 1.79)
  box(oak, 31.994, 4.459, barZ, 0.43, 1.683, 9.068)
  box(black, 31.754, 4.003, barZ, 0.111, 0.649, 9.03)
  for (const s of [-1, 1]) {
    const center = barZ + s * 2.629
    add(new T.PlaneGeometry(3.657, 0.764).rotateY(-turn), lightbox, [31.754, 4.927, center], 1, 1, false)
    for (let i = 0; i < 2; i++) {
      const y = 4.536 + 0.349 * i
      box(brass, 31.66, y, center, 0.282, 0.042, 3.727)
      box(amber, 31.521, y + 0.012, center, 0.014, 0.012, 3.726)
      for (let j = 0; j < 25; j++) {
        const z = center + (j - 12) * 0.144 + rng() * 0.021,
          x = 31.614 + rng() * 0.041
        const h = 0.226 + rng() * 0.109,
          d = 0.036 + rng() * 0.019
        const bottle = shades[Math.floor(rng() * shades.length)]
        const start = y + 0.021
        const g = new T.LatheGeometry(
          [
            [d * 0.931, 0],
            [d, 0.012],
            [d, h * 0.587],
            [d * 0.448, h * 0.715],
            [d * 0.416, h * 0.966],
            [d * 0.495, h],
            [0, h],
          ].map(([u, v]) => new T.Vector2(u, v)),
          7,
        )
        add(g, bottle, [x, start, z], 0.83 + rng() * 0.43)
        rail(j % 3 ? cream : red, [x, start + 0.039, z], [x, start + h * 0.499, z], d + 0.001, d + 0.001, 7)
        rail(j % 4 ? brass : black, [x, start + h - 0.032, z], [x, start + h + 0.008, z], 0.023, 0.022, 7)
        box(black, x - d - 0.003, start + 0.091, z, 0.003, 0.018, 0.047)
      }
    }
  }
  box(metal, 31.786, 4.913, barZ, 0.073, 0.764, 1.405)
  box(windowGlass, 31.727, 4.913, barZ, 0.049, 0.694, 1.356, 0, 0.588)
  box(oak, 31.645, 5.366, barZ, 0.612, 0.092, 9.284)
  box(amber, 31.375, 5.306, barZ, 0.019, 0.027, 9.186)
  // Taps and dripping trays. The cashier stations face the working aisle.
  for (const u of [-1, 1]) {
    const z = barZ + u * 2.696
    box(steel, 30.148, 4.695, z, 0.336, 0.023, 1.181)
    for (const i of [-1, 1])
      rail(brass, [30.168, 4.694, z + i * 0.461], [30.168, 5.037, z + i * 0.461], 0.045)
    rail(brass, [30.164, 4.992, z - 0.558], [30.164, 4.992, z + 0.558], 0.067, 0.067, 14)
    for (let i = -3; i <= 3; i++) {
      const v = z + 0.137 * i
      rail(steel, [30.17, 4.98, v], [30.256, 4.936, v], 0.022)
      rail(steel, [30.256, 4.936, v], [30.276, 4.872, v], 0.014)
      rail(i % 2 ? crimson : cream, [30.139, 5.026, v], [30.095, 5.195 + rng() * 0.073, v], 0.014, 0.031, 7)
    }
    const drawer = barZ + u * 4.521
    box(metal, 30.16, 4.719, drawer, 0.261, 0.069, 0.416)
    box(metal, 30.142, 4.829, drawer, 0.046, 0.213, 0.079)
    box(black, 30.118, 4.986, drawer, 0.049, 0.298, 0.439, 0.011)
    box(windowGlass, 30.146, 4.986, drawer, 0.011, 0.274, 0.39)
  }
}

function drinks(x: number, z: number, idx: number) {
  const y = 4.684
  const soda = idx % 4 === 1
  rail(soda ? red : brass, [x, y, z], [x, y + 0.148, z], 0.038, 0.051, 11)
  rail(soda ? cream : ivory, [x, y + 0.148, z], [x, y + 0.162, z], 0.051, 0.051, 11, 0.551)
  if (soda) rail(black, [x, y + 0.144, z], [x + 0.026, y + 0.233, z], 0.004)
  else rail(steel, [x, y + 0.161, z], [x, y + 0.166, z], 0.053, 0.052, 11)
  if (idx % 3 === 0) {
    box(cream, x + 0.133, y + 0.004, z, 0.144, 0.007, 0.126, 0, 0.856, 0.164)
    box(metal, x + 0.146, y + 0.014, z, 0.068, 0.012, 0.134, 0.003, 1, 0.226)
  }
}
function furniture(patrons: Patrons, wood: Mat) {
  const rand = randomSource(788)
  const seat = (x: number, z: number, bar: boolean) => {
    const paint = bar ? greenChair : metal
    rail(paint, [x, 4.217, z], [x, 4.263, z], 0.201, 0.191, 16)
    rail(bar ? wood : oak, [x, 4.261, z], [x, 4.314, z], 0.196, 0.185, 20)
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        rail(
          paint,
          [x + i * 0.154, 3.559, z + j * 0.154],
          [x + i * 0.114, 4.246, z + j * 0.114],
          0.015,
          0.013,
          5,
        )
        rail(
          paint,
          [x + i * 0.141, 3.852, z + j * 0.141],
          [x + j * 0.141, 3.852, z - i * 0.141],
          0.011,
          0.011,
          5,
        )
      }
    if (bar) {
      for (const s of [-1, 1])
        rail(paint, [x - 0.116, 4.24, z + s * 0.141], [x - 0.199, 4.626, z + s * 0.175], 0.019, 0.018, 6)
      box(paint, x - 0.201, 4.6, z, 0.036, 0.096, 0.38, 0.007)
    }
  }
  const greenChair = lit(0x506365, 0.264, 0.466, 0.199)
  for (const [i, z] of stools.entries()) {
    seat(28.934, z, true)
    if (i !== 3 && i !== 10) patrons.place(28.934, 4.318, z, turn + rand() * 0.329 - 0.166, 0.908, true)
    drinks(29.646, z + 0.072, i)
  }
  for (const [j, [x, z]] of tables.entries()) {
    rail(black, [x, 3.563, z], [x, 3.612, z], 0.292, 0.251, 14)
    rail(metal, [x, 3.613, z], [x, 4.606, z], 0.051, 0.051, 9)
    rail(oak, [x, 4.596, z], [x, 4.66, z], 0.474, 0.474, 32)
    rail(wood, [x, 4.657, z], [x, 4.684, z], 0.471, 0.466, 32)
    for (let i = 0; i < 4; i++) {
      const a = (i + 0.5) * turn + 0.095 * Math.sin(j)
      const u = Math.cos(a),
        v = Math.sin(a)
      seat(x + 0.672 * u, z + 0.672 * v, false)
      if (rand() < 0.779)
        patrons.place(x + 0.672 * u, 4.318, z + 0.672 * v, Math.atan2(-u, -v), 0.759 + rand() * 0.238, true)
      if (i % 2 || rand() > 0.581) drinks(x + 0.288 * u, z + 0.288 * v, j + i)
    }
    rail(cream, [x, 4.686, z], [x, 4.705, z], 0.125, 0.139, 18)
    for (let i = 0; i < 6; i++)
      box(
        i % 2 ? oak : brass,
        x + Math.cos(i * 1.044) * 0.064,
        4.733,
        z + Math.sin(i * 1.044) * 0.061,
        0.047,
        0.049,
        0.089,
        0,
        1,
        i * 1.044,
      )
  }
}

function ceiling() {
  const height = (x: number) => 8.941 + 0.249 * (x - 24.8)
  const pitch = Math.atan(0.249)
  add(new T.BoxGeometry(7.752, 0.071, 17.832).rotateZ(pitch), black, [28.52, height(28.52), -13.863])
  for (let i = 0; i < 45; i++) {
    const z = -5.026 - i * 0.401
    add(new T.BoxGeometry(7.689, 0.054, 0.066).rotateZ(pitch), metal, [28.52, height(28.52) - 0.06, z], 0.827)
  }
  // Suspended supply trunk, takeoffs and bell-shaped registers.
  rail(steel, [28.52, 9.385, -22.751], [28.52, 9.385, -5.014], 0.227, 0.227, 24, 0.72)
  for (let j = 0; j < 23; j++) {
    const z = -5.422 - j * 0.773
    rail(metal, [28.52, 9.385, z - 0.015], [28.52, 9.385, z + 0.015], 0.233, 0.233, 16, 1.741)
  }
  for (const z of [-6.411, -11.33, -16.814, -21.318]) {
    for (const s of [-1, 1]) {
      const end = 28.52 + s * 3.286,
        y = height(end) - 0.44
      const curve = new T.CatmullRomCurve3([
        new T.Vector3(28.52, 9.385, z),
        new T.Vector3(end - s * 0.466, y, z),
        new T.Vector3(end - s * 0.121, y - 0.159, z),
        new T.Vector3(end, y - 0.47, z),
      ])
      add(new T.TubeGeometry(curve, 11, 0.119, 9), steel, [0, 0, 0], 0.846)
      rail(steel, [end, y - 0.472, z], [end, y - 0.596, z], 0.122, 0.226, 14)
      rail(metal, [end, y - 0.602, z], [end, y - 0.592, z], 0.191, 0.191, 14)
      for (const r of [0.051, 0.103, 0.151])
        add(new T.TorusGeometry(r, 0.009, 4, 12).rotateX(turn), steel, [end, y - 0.617, z])
    }
  }
  // Twin triangular lighting trusses hung from individual drop rods.
  for (const x of [26.343, 30.472]) {
    const y = height(x) - 0.986
    for (const [u, h] of [
      [-0.161, 0],
      [0.161, 0],
      [0, 0.318],
    ]) {
      rail(steel, [x + u, y + h, -5.444], [x + u, y + h, -22.264], 0.029, 0.029, 7)
    }
    for (let j = 0; j < 36; j++) {
      const z = -5.444 - j * 0.4672
      for (const d of [-1, 1]) {
        const c = j % 2 === 0
        rail(
          steel,
          [x + (c ? 0.161 * d : 0), y + (c ? 0 : 0.318), z],
          [x + (c ? 0 : 0.161 * d), y + (c ? 0.318 : 0), z - 0.4672],
          0.015,
          0.015,
          5,
        )
      }
      if (j % 2 === 0) rail(steel, [x - 0.161, y, z], [x + 0.161, y, z], 0.014, 0.014, 5)
      if (j % 6 === 0) rail(metal, [x, y + 0.31, z], [x, height(x), z], 0.019, 0.019, 5)
      if (j % 4 === 2) {
        rail(steel, [x, y + 0.063, z], [x, y - 0.059, z], 0.022)
        rail(metal, [x, y - 0.025, z], [x, y - 0.137, z], 0.097, 0.125, 10)
        rail(ivory, [x, y - 0.139, z], [x, y - 0.159, z], 0.096, 0.096, 10)
        rail(amber, [x, y - 0.149, z], [x, y - 0.183, z], 0.069, 0.057, 10)
      }
    }
  }
  for (const z of [-8.825, -14.049, -19.167]) {
    const h = 8.078
    rail(steel, [28.52, h, z], [28.52, 9.26, z], 0.038, 0.038, 8)
    rail(steel, [28.52, h - 0.125, z], [28.52, h + 0.105, z], 0.189, 0.122, 14)
    rail(cream, [28.52, h - 0.144, z], [28.52, h - 0.117, z], 0.118, 0.152, 14)
    for (let i = 0; i < 6; i++) {
      const a = z + (i * pi) / 3
      const blade = new T.Shape([
        new T.Vector2(0.102, -0.053),
        new T.Vector2(0.569, -0.111),
        new T.Vector2(1.042, -0.113),
        new T.Vector2(1.11, -0.065),
        new T.Vector2(1.074, 0.077),
        new T.Vector2(0.612, 0.086),
        new T.Vector2(0.102, 0.043),
      ])
      const g = new T.ExtrudeGeometry(blade, { depth: 0.023, bevelEnabled: false })
        .rotateX(turn + 0.119)
        .rotateY(a)
      add(g, steel, [28.52, h - 0.026, z], 1.083)
    }
  }
  for (const z of [-6.501, -9.881, -13.247, -16.671, -20.043]) {
    const a = 28.52
    add(new T.BoxGeometry(7.626, 0.143, 0.118).rotateZ(pitch), metal, [a, height(a) - 0.147, z])
  }
}

export function scoreboardRoom(patrons: Patrons) {
  const wood = surfaces(),
    art = media()
  room(art, wood)
  displays(art, wood)
  backbar(wood)
  furniture(patrons, wood)
  ceiling()
}
