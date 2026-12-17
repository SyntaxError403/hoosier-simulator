import * as T from 'three/webgpu'
import { m, material, box, rail, add, type Mat, type Point } from './builder'
import { lettering } from './lettering'
import { level } from './site'
import { paintStreet } from './walnutDining'
import { paint } from './campusFurniture'
import { atlasContext } from './atlas'

const pi = Math.PI,
  east = pi / 2,
  west = -east
const cream = material(0xf2e6cc),
  denim = material(0x133785),
  burgundy = material(0x771625)
const bronze = material(0x946f42, '', 0.58, 0.38),
  iron = m.iron
const brick = material(0xc59072, 'red'),
  buff = material(0xf9e6bd, 'red'),
  ivory = material(0xf7f2e7, 'red')
const violet = material(0x604272)
const stoneMap = m.stone.map
// Reuse the running bond normal and roughness without tinting painted brick red.
for (const surface of [buff, ivory]) {
  surface.map = stoneMap
  surface.normalScale.setScalar(1.05)
  surface.emissiveNode = null
  surface.emissive.copy(surface.color).multiplyScalar(0.105)
}
export function glassPane() {
  const glass = material(0x62707b, '', 0.22, 0.22)
  const t = paint(1024, 256, paintStreet)
  t.wrapS = T.RepeatWrapping
  glass.map = t
  glass.emissiveMap = t
  glass.emissiveNode = null
  glass.emissive.setRGB(0.044, 0.049, 0.054)
  return glass
}
const bulb = material(0xffeed1)
bulb.emissiveNode = null
bulb.emissive.setRGB(2.3, 1.7, 0.98)

export function facade(print: ReturnType<typeof lettering>, glass: Mat, x: number, z: number, a: number) {
  const y = level(x, z),
    c = Math.cos(a),
    s = Math.sin(a)
  const at = (u: number, h: number, d: number): Point => [x + u * c + d * s, y + h, z - u * s + d * c]
  function block(
    mat: Mat,
    u: number,
    h: number,
    d: number,
    w: number,
    b: number,
    depth: number,
    tint = 1,
    tilt = 0,
  ) {
    if (!tilt) box(mat, ...at(u, h, d), w, b, depth, 0, tint, a)
    else add(new T.BoxGeometry(w, b, depth).rotateX(tilt).rotateY(a), mat, at(u, h, d), tint, 1.9)
  }
  function text(
    str: string,
    u: number,
    h: number,
    d: number,
    w: number,
    b: number,
    bg = '#231f20',
    fg = '#fff9e9',
    font = 'bold 84px Arial',
    spin = 0,
  ) {
    print(str, ...at(u, h, d), w, b, a + spin, bg, fg, font)
  }
  function pane(u: number, h: number, d: number, w: number, b: number, high = false) {
    const plane = new T.PlaneGeometry(w, b).rotateY(a)
    const uv = plane.attributes.uv
    for (let j = 0; j < 4; j++) {
      const px = u + (uv.getX(j) - 0.5) * w
      uv.setXY(j, (px + 0.33 * x + 0.46 * z) / 13, (high ? 0.51 : 0) + uv.getY(j) * (high ? 0.49 : 0.99))
    }
    add(plane, glass, at(u, h, d), 0.87 + 0.14 * Math.sin(2 * u), 1, false)
  }
  function windowBay(u: number, bottom: number, w: number, h: number, panes = 1, d = 0.05) {
    block(iron, u, bottom + h / 2, d, w, h, 0.11)
    const step = (w - 0.08) / panes
    for (let i = 0; i < panes; i++) {
      const q = u - w / 2 + 0.04 + (i + 0.5) * step
      pane(q, bottom + h / 2, d + 0.076, step - 0.05, h - 0.12, bottom > 3)
      block(iron, q, bottom + h - 0.084, d + 0.08, step, 0.043, 0.064)
      block(iron, q, bottom + 0.67 * h, d + 0.107, step, 0.052, 0.058)
    }
    block(m.stone, u, bottom - 0.055, d + 0.045, w + 0.15, 0.115, 0.24)
  }
  function door(u = 0, h = 0, w = 1.7, d = 0.065, frame = iron) {
    block(frame, u, h + 1.38, d, w + 0.18, 2.84, 0.14)
    for (const sign of [-1, 1]) {
      pane(u + w * 0.25 * sign, h + 1.27, d + 0.094, w / 2 - 0.075, 2.05)
      pane(u + w * 0.25 * sign, h + 2.54, d + 0.094, w / 2 - 0.075, 0.35, true)
      block(m.brass, u + sign * 0.105, h + 1.08, d + 0.135, 0.035, 0.38, 0.065)
      for (const dh of [-0.175, 0.175])
        block(m.brass, u + sign * 0.105, h + 1.08 + dh, d + 0.095, 0.043, 0.045, 0.086)
    }
    block(m.iron, u, h + 0.023, d + 0.15, w + 0.15, 0.052, 0.3)
  }
  function gooseneck(u: number, h: number) {
    rail(iron, at(u, h, 0.02), at(u, h + 0.13, 0.37), 0.025)
    rail(iron, at(u, h + 0.13, 0.37), at(u, h - 0.1, 0.69), 0.024)
    rail(iron, at(u, h - 0.1, 0.69), at(u, h - 0.27, 0.69), 0.048, 0.164)
    rail(bulb, at(u, h - 0.27, 0.69), at(u, h - 0.284, 0.69), 0.125)
  }
  return { block, text, at, windowBay, door, gooseneck }
}
export type Wall = ReturnType<typeof facade>

// One cutout atlas for the street's irregular silhouettes and illuminated lettering.
// None of the reference photography is loaded by or distributed with the game.
function signs() {
  const canvas = document.createElement('canvas')
  const ctx = atlasContext(canvas, 2048, 1024)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const sheet = material(0xffffff)
  sheet.map = map
  sheet.alphaTest = 0.43
  sheet.emissiveMap = map
  sheet.emissiveNode = null
  sheet.emissive.setRGB(0.36, 0.36, 0.36)
  const dark = '#171626',
    light = '#ffeac4'
  function word(
    t: string,
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    font = 'Georgia',
    outline = 0,
  ) {
    ctx.font = 'bold ' + h + 'px ' + font
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'center'
    if (outline) {
      ctx.strokeStyle = dark
      ctx.lineWidth = outline
      ctx.strokeText(t, x, y, w)
    }
    ctx.fillStyle = color
    ctx.fillText(t, x, y, w)
  }
  function tile(i: number, draw: () => void) {
    ctx.save()
    ctx.translate(512 * (i % 4), 512 * Math.floor(i / 4))
    ctx.beginPath()
    ctx.rect(4, 4, 504, 504)
    ctx.clip()
    ctx.lineJoin = 'round'
    draw()
    ctx.restore()
  }
  tile(0, () => {
    ctx.fillStyle = '#6c1212'
    ctx.strokeStyle = '#f9c382'
    ctx.lineWidth = 10
    const shape = new Path2D(
      'M35 112 L132 112 Q256 -38 380 112 L477 112 Q458 199 498 253 Q458 302 477 396 L382 396 Q256 551 130 396 L35 396 Q60 301 14 253 Q60 196 35 112 Z',
    )
    ctx.fill(shape)
    ctx.stroke(shape)
    word('EST. 1967', 256, 113, 161, 39, light)
    word('BROTHERS', 256, 227, 445, 115, light, 'Georgia', 13)
    word('BAR & GRILL', 256, 349, 316, 54, '#ffda82')
  })
  tile(1, () => {
    ctx.save()
    ctx.translate(251, 224)
    ctx.rotate(-0.47)
    ctx.translate(-251, -224)
    ctx.lineWidth = 17
    ctx.strokeStyle = '#342552'
    ctx.fillStyle = '#cb255b'
    const shape = new Path2D(
      'M58 312 Q113 272 130 189 Q160 90 219 93 Q246 17 282 94 Q384 115 390 239 L454 328 Z',
    )
    ctx.fill(shape)
    ctx.stroke(shape)
    ctx.beginPath()
    ctx.ellipse(256, 331, 209, 78, 0, 0, pi * 2)
    ctx.fillStyle = '#251734'
    ctx.fill()
    ctx.stroke()
    ctx.strokeStyle = '#ed4485'
    ctx.lineWidth = 14
    ctx.stroke()
    ctx.fillStyle = '#ffcb28'
    ctx.beginPath()
    ctx.arc(253, 300, 61, 0, pi)
    ctx.fill()
    ctx.strokeStyle = '#ffdbe1'
    ctx.lineWidth = 9
    ctx.beginPath()
    ctx.moveTo(306, 131)
    ctx.quadraticCurveTo(347, 148, 368, 263)
    ctx.stroke()
    ctx.restore()
  })
  tile(2, () => {
    ctx.fillStyle = '#f6f6ed'
    ctx.strokeStyle = '#5c5559'
    ctx.lineWidth = 7
    ctx.fillRect(12, 132, 488, 371)
    ctx.strokeRect(12, 132, 488, 371)
    ctx.fillStyle = '#104581'
    ctx.beginPath()
    ctx.roundRect(32, 22, 448, 106, [32, 32, 0, 0])
    ctx.fill()
    ctx.font = 'italic bold 96px Georgia'
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'center'
    ctx.shadowColor = '#00c9ff'
    ctx.shadowBlur = 18
    ctx.fillStyle = '#ebffff'
    ctx.fillText('Bluebird', 255, 80, 434)
    ctx.shadowBlur = 0
    ;[
      'W    OPEN STAGE',
      'T    THE LOCAL SET',
      'F    HOOSIER NIGHT',
      'S    STUDENT DJS',
      'S    LIVE AT THE BIRD',
    ].forEach((line, i) => {
      ctx.fillStyle = '#adada5'
      ctx.fillRect(19, 144 + 70 * i, 473, 4)
      word(line, 248, 181 + i * 70, 439, 54, dark, 'Arial')
    })
  })
  tile(3, () => {
    ctx.fillStyle = '#981827'
    ctx.strokeStyle = '#f2ddb7'
    ctx.lineWidth = 13
    ctx.beginPath()
    ctx.roundRect(12, 13, 480, 484, 48)
    ctx.fill()
    ctx.stroke()
    ctx.translate(256, 0)
    ctx.scale(3.4, 1)
    ;['Y', 'O', 'G', 'I', '’S'].forEach((letter, i) =>
      word(letter, 0, 69 + i * 91, 118, 110, '#fffaf2', 'Arial', 5),
    )
  })
  tile(4, () => {
    word('VIDEO', 256, 134, 468, 263, '#873930', 'Georgia', 5)
    word('SALOON', 256, 365, 469, 258, '#873930', 'Georgia', 5)
  })
  tile(5, () => {
    ctx.save()
    ctx.translate(256, 254)
    ctx.rotate(-0.26)
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#fffefa'
    ctx.font = 'italic bold 187px Georgia'
    ctx.fillText('Yogi’s', 0, -28, 475)
    word('BAR & GRILL', 58, 120, 302, 45, '#fffefa', 'Arial')
    ctx.restore()
  })
  tile(6, () => {
    ctx.fillStyle = '#fff3d6'
    ctx.fill(
      new Path2D(
        'M120 361 Q55 297 110 225 Q158 161 132 104 Q267 178 280 248 Q366 220 371 142 Q473 144 460 57 Q522 143 427 218 Q394 311 299 317 L274 366 L341 400 L214 387 L250 352 L258 328 Z',
      ),
    )
  })
  // Split the channel letters over two rows of the last tile. The bottom
  // strip has four different door posters, with no extra street textures.
  tile(7, () => {
    function varsity(title: string, y: number) {
      const step = 491 / title.length
      ctx.lineJoin = 'miter'
      ctx.miterLimit = 2
      ctx.textAlign = 'center'
      ctx.textBaseline = 'alphabetic'
      ctx.font = '900 132px Rockwell, Georgia, serif'
      for (const [i, letter] of [...title].entries()) {
        ctx.save()
        ctx.translate(11 + step * (i + 0.5), y + 137)
        if (i !== 0 && letter !== 'B') ctx.scale(1, 0.82)
        for (const [width, tint] of [
          [17, '#09142b'],
          [11, '#f3f5ff'],
          [4, '#263b56'],
        ] as const) {
          ctx.lineWidth = width
          ctx.strokeStyle = tint
          ctx.strokeText(letter, 0, 0, step * 0.79)
        }
        ctx.fillStyle = '#142943'
        ctx.fillText(letter, 0, 0, step * 0.79)
        // The second thin white contour is the unlit tube on the sign face.
        ctx.lineWidth = 2.4
        ctx.strokeStyle = '#ecf4fc'
        ctx.strokeText(letter, 0, 0, step * 0.79)
        ctx.restore()
      }
    }
    varsity('KILROY’S', 0)
    varsity('SPORTS BAR', 153)
    for (let i = 0; i < 4; i++) {
      ctx.save()
      ctx.translate(128 * i, 314)
      const gradient = ctx.createLinearGradient(0, 0, 0, 193)
      gradient.addColorStop(0, ['#171a27', '#dadee2', '#185478', '#2b4029'][i])
      gradient.addColorStop(1, ['#456485', '#dd9155', '#1d2337', '#090d21'][i])
      ctx.fillStyle = gradient
      ctx.fillRect(3, 0, 122, 193)
      const ink = i === 1 ? dark : light
      word('KILROY’S', 64, 18, 92, 12, ink)
      word(['SPORTS', 'GAME DAY', 'ICE BAR', 'JUNGLE'][i], 64, 45, 105, 30, ink, 'Arial')
      ctx.fillStyle = i === 1 ? '#842c24' : '#b9d9ea'
      ctx.beginPath()
      ctx.arc(64, 104, 36, 0, pi * 2)
      ctx.fill()
      word(['K', 'IU', '❄', 'J'][i], 64, 108, 60, 49, i === 1 ? light : dark)
      word('BLOOMINGTON', 64, 169, 102, 14, ink, 'Arial')
      ctx.restore()
    }
  })
  return function logo(
    wall: Wall,
    i: number,
    u: number,
    h: number,
    d: number,
    w: number,
    b: number,
    yaw: number,
    crop: [number, number, number, number] = [0, 0, 512, 512],
  ) {
    const plane = new T.PlaneGeometry(w, b).rotateY(yaw),
      uv = plane.attributes.uv
    const [left, top, width, height] = crop
    for (let j = 0; j < 4; j++)
      uv.setXY(
        j,
        ((i % 4) + (left + uv.getX(j) * width) / 512) / 4,
        1 - (Math.floor(i / 4) + (top + (1 - uv.getY(j)) * height) / 512) / 2,
      )
    add(plane, sheet, wall.at(u, h, d), 1, 1, false)
  }
}
type Logo = ReturnType<typeof signs>

function videoFront(f: Wall, logo: Logo) {
  const { block: b, text, at, door, windowBay } = f
  b(ivory, -4.85, 3.85, -0.19, 22.15, 10.5, 0.5)
  // Glazed openings and the overhanging bay above the covered entrance.
  for (const u of [-13, -10, -7, -4, -1, 2, 4.8]) windowBay(u, 5.12, 1.36, 2.37)
  b(m.stone, -4.85, 8.82, 0.095, 22.2, 0.31, 0.32)
  b(m.cast, -4.85, 9.08, 0.14, 22.24, 0.16, 0.42)
  for (const u of [-2, -1, 0]) {
    b(m.cast, u, 5.78, 0.45, 1.02, 3.47, 0.91)
    windowBay(u, 4.86, 0.83, 2.41, 1, 0.95)
  }
  for (const u of [-12.8, -6.5]) door(u, 0.42)
  for (const u of [-9.7, -4.43, 3.69]) windowBay(u, 1.36, 0.96, 2.02)
  logo(f, 4, -2.48, 2.01, 0.087, 2.26, 1.47, pi)
  b(burgundy, 0, 1.7, 0.13, 2.1, 3.6, 0.15)
  door(0, 0.49, 1.77, 0.21, burgundy)
  text('105', 0, 3, 0.42, 0.45, 0.18, '#581923')
  b(iron, 0, 3.43, 1.13, 2.64, 0.17, 2.32, 1, 0.24)
  for (const side of [-1, 1]) {
    b(m.cast, side * 1.077, 1.46, 2.03, 0.13, 3.54, 0.13, 0.51)
    b(m.cast, side * 1.058, 1.13, 1.05, 0.12, 1.15, 1.91, 0.54)
    rail(m.lamp, at(side * 1.06, 1.67, 1.9), at(side * 1.06, 1.23, 2.84), 0.032)
    rail(m.lamp, at(side * 1.06, 1.23, 2.84), at(side * 1.06, -0.13, 2.84), 0.034)
  }
  b(iron, 0, 2.99, 2.24, 2.6, 0.46, 0.115)
  text('VIDEO  SALOON', 0, 2.99, 2.306, 2.48, 0.386, '#4e1c18', '#f7d699', 'bold 84px Georgia')
  b(bulb, 0, 3.25, 1.24, 0.63, 0.06, 0.24)
  b(m.cast, 0, 0.12, 1.08, 2.11, 0.76, 1.98)
  for (let i = 0; i < 3; i++) b(m.cast, 0, 0.23 - 0.16 * i, 2.18 + i * 0.29, 2.18, 0.25, 0.294, 0.73)
  // Metal cellar hatch under the painted lettering.
  b(m.lamp, -2.54, 0.3, 0.67, 2.51, 0.072, 1.44, 0.61, 0.494)
  for (const u of [-3.78, -2.54, -1.3]) b(iron, u, 0.31, 0.67, 0.033, 0.095, 1.45, 1, 0.494)
  for (const u of [-3.18, -1.91]) b(iron, u, 0.424, 0.548, 0.38, 0.045, 0.06)
}
function birdFront(f: Wall, logo: Logo) {
  const { block: b, text, at, windowBay, gooseneck, door } = f
  b(brick, 2.4, 1.91, -0.22, 21.35, 5.95, 0.51, 0.79)
  b(iron, 2.4, 4.92, 0.05, 21.39, 0.14, 0.33)
  b(brick, 2, 1.63, 0.103, 17, 3.6, 0.26)
  b(denim, 2, 3.56, 0.146, 17, 0.14, 0.28)
  for (let i = -3; i <= 6; i++) gooseneck(i * 1.56, 4.15)
  b(iron, -2.4, 4.93, 0.32, 3.38, 1.55, 0.17)
  logo(f, 2, -2.4, 5.08, 0.444, 3.36, 1.86, west)
  door(0.14, 0.12, 1.62, 0.28, denim)
  text('216', 0.14, 2.63, 0.4, 0.42, 0.23, '#0d1c36')
  text('21+ ONLY', 0.511, 1.55, 0.4, 0.45, 0.22, '#861c1c')
  b(m.stone, 0.14, 0.051, 0.45, 2.07, 0.17, 0.67)
  const glass = ['BEER', 'LIVE', 'MUSIC']
  for (let i = 0; i < 3; i++) {
    const u = -5.29 + 1.59 * i
    windowBay(u, 0.94, 0.83, 1.62, 1, 0.25)
    text(glass[i], u, 1.42, 0.388, 0.72, 0.33, '#2c1e25', '#ff9472', 'bold 84px Georgia')
  }
  b(denim, -2.62, 3.048, 0.81, 7.43, 0.073, 1.56, 1, 0.346)
  b(denim, -2.62, 2.72, 1.53, 7.43, 0.25, 0.073)
  for (let i = 0; i < 24; i++) {
    add(new T.CircleGeometry(0.157, 12).rotateY(west), denim, at(-6.183 + i * 0.31, 2.6, 1.577))
  }
  text('BLUEBIRD', -2.99, 2.84, 1.592, 3.98, 0.39, '#152f70', '#fffade', '900 84px Georgia')
  logo(f, 6, -0.64, 2.86, 1.604, 0.66, 0.58, west)
  for (let i = 0; i < 3; i++) {
    const u = 2.71 + i * 3.66
    windowBay(u, 0.38, 3.16, 2.61, 3, 0.26)
    for (let j = 0; j < 3; j++) {
      const p = u + (j - 1) * 1.03
      b(cream, p, 1.5, 0.38, 0.63, 0.89, 0.035)
      const bg = ['#172e69', '#921a2a', '#32302b'][j]
      text(['THE BIRD', 'ON STAGE', 'LIVE'][j], p, 1.74, 0.405, 0.54, 0.29, bg)
      text(['FRIDAY', 'TONIGHT', 'MUSIC'][j], p, 1.35, 0.405, 0.54, 0.42, bg, '#fcc77b')
    }
  }
  for (const u of [1.53, 7.45, 11.71]) rail(denim, at(u, -0.4, 1.37), at(u, 1, 1.37), 0.04)
  for (const h of [0.36, 0.99]) rail(denim, at(1.53, h, 1.37), at(11.71, h, 1.37), 0.033)
}

function brothersFront(f: Wall, logo: Logo) {
  const { block: b, text, door, gooseneck, windowBay, at } = f
  b(m.stone, -1.8, 4.3, -0.2, 28.88, 10.6, 0.46, 0.88)
  b(m.cast, -1.8, 9.31, 0.137, 28.94, 0.27, 0.44)
  b(m.rough, -1.8, 9.07, 0.091, 28.89, 0.18, 0.27, 0.65)
  for (let i = -13; i <= 10; i += 0.46) b(m.stone, i, 8.9, 0.05, 0.29, 0.24, 0.33)
  for (const u of [-14, -10, -5.07, -2.58, 2.58, 5.07, 8.64, 10.67]) windowBay(u, 5.42, 1.62, 2.51)
  b(iron, 0, 1.88, 0.1, 13.39, 4.91, 0.24)
  for (const s of [-1, 1]) {
    windowBay(s * 4.39, 0.35, 4.1, 3.28, 3, 0.221)
    text(
      'BROTHERS  ·  BROTHERS  ·  BROTHERS',
      s * 4.39,
      0.97,
      0.36,
      4.12,
      0.33,
      '#711020',
      '#ffd595',
      'bold 94px Georgia',
    )
    b(bronze, s * 4.39, 0.4, 0.35, 4.13, 0.18, 0.055)
    b(iron, s * 2.059, 1.86, 0.346, 0.143, 3.8, 0.23)
    b(burgundy, s * 2.073, 1.28, 0.502, 0.23, 0.38, 0.085)
    text('21+', s * 2.073, 1.28, 0.556, 0.23, 0.22)
  }
  door(0, 0, 2.08, 0.26, bronze)
  for (const s of [-1, 1]) windowBay(s * 1.56, 0.22, 0.816, 2.66, 1, 0.25)
  b(m.pane, 0, 3.31, 0.245, 4.02, 0.74, 0.121)
  text('215  N.  WALNUT', 0, 3.3, 0.324, 1.11, 0.21, '#221d15', '#f8e7b2', 'bold 87px Georgia')
  for (const s of [-1, 1])
    text('BROTHERS', s * 0.565, 1.69, 0.378, 0.88, 0.245, '#7c1622', '#fbe7ba', 'bold 91px Georgia')
  b(iron, 0, 3.998, 0.942, 13.92, 0.153, 2.11)
  b(burgundy, 0, 4.061, 1.95, 13.98, 0.442, 0.14)
  for (let i = -3; i <= 3; i++) {
    const u = i * 2.147
    rail(iron, at(u, 5.07, 0.04), at(u, 4, 1.89), 0.032)
    b(iron, u, 3.86, 0.97, 0.09, 0.14, 1.94)
    b(bulb, u, 3.848, 1.45, 0.29, 0.023, 0.123)
  }
  for (const u of [-4.49, 0, 4.49]) {
    text('BROTHERS  EST. 1967', u, 4.05, 2.034, 3.26, 0.361, '#701423', '#f7d398', 'bold 86px Georgia')
    gooseneck(u, 5.12)
  }
  logo(f, 0, 0, 6.21, 0.587, 3.34, 2.39, east)
  for (const u of [-13.8, -9, 9.61]) {
    windowBay(u, 0.39, 4.21, 3.29, 3)
    b(iron, u, 3.59, 0.663, 4.44, 0.14, 1.36, 1, 0.31)
    b(iron, u, 3.27, 1.259, 4.42, 0.323, 0.123)
  }
}

function yogisFront(f: Wall, logo: Logo, corner = false) {
  const { block: b, at, windowBay, door, text } = f
  const offset = corner ? 11 : -5.24,
    length = 21.2
  // Open parking decks above the continuous storefront on both street faces.
  b(m.cast, offset, 8.36, -0.22, length, 19.98, 0.51)
  for (let j = 0; j < 5; j++) {
    const u = offset + 4.18 * (j - 2)
    b(m.stone, u - 2.08, 8.56, 0.166, 0.55, 19.78, 0.46)
    b(m.stone, u, 1.73, 0.009, 3.69, 4.9, 0.087)
    if (j === 3 && !corner) {
      door(0, 0.01, 1.98, 0.074)
      windowBay(-1.386, 0.15, 0.68, 3.16)
      text('302', 0, 2.536, 0.184, 0.399, 0.194)
      text('OPEN', 0.512, 1.691, 0.177, 0.48, 0.21, '#201c29', '#ffa466')
    } else {
      windowBay(u, 0.42, 3.65, 2.97, 3)
      logo(f, 5, u, 1.84, 0.206, 1.66, 1.18, corner ? 0 : west)
      text(j % 2 ? 'OPEN' : 'GAME DAY', u, 2.817, 0.2, 0.94, 0.221, '#1c2d34', '#ffa48c')
    }
    for (let n = 0; n < 4; n++) {
      const h = 6.43 + n * 3.22
      b(iron, u, h, 0.079, 3.59, 2.46, 0.09)
      b(m.cast, u, h - 1.02, 0.171, 3.59, 0.55, 0.12, 0.75)
      for (const du of [-1.4, -0.72, 0, 0.72, 1.4]) b(m.lamp, u + du, h, 0.164, 0.045, 2.49, 0.063, 0.64)
    }
  }
  b(iron, offset, 4.18, 1.06, length, 0.132, 2.26)
  b(m.cast, offset, 4.307, 1.09, length, 0.084, 2.25)
  for (let i = -9; i <= 9; i++) {
    const u = offset + i
    b(iron, u, 3.999, 2.001, 0.041, 0.264, 0.043)
    add(new T.SphereGeometry(0.056, 8, 6), bulb, at(u, 3.862, 2.001))
    if (i % 4 === 0) rail(iron, at(u, 5.87, 0.05), at(u, 4.32, 2.1), 0.031)
  }
  if (corner) return
  b(burgundy, -2.3, 6.14, 1.01, 0.82, 3.22, 1.49)
  for (const s of [-1, 1]) logo(f, 3, -2.3 + s * 0.418, 6.14, 1.017, 1.48, 3.24, west + (s * pi) / 2)
  logo(f, 3, -2.3, 6.14, 1.767, 0.84, 3.23, west)
  text('Yogi’s   BAR & GRILL', 0, 4.024, 2.228, 3.93, 0.44, '#16181d', '#f4eed9', 'bold italic 88px Georgia')
  // Fenced sidewalk patio with spindle-back chairs.
  for (const u of [-3.8, -6.77, -9.74, -12.71, 3.3]) {
    rail(iron, at(u, -0.24, 1.38), at(u, 0.91, 1.38), 0.06)
    rail(iron, at(u, 0.89, 1.38), at(u, 0.94, 1.38), 0.531, 0.531, 18)
    for (const s of [-1, 1]) {
      const a = u + s * 0.831
      for (const v of [-0.174, 0.174])
        for (const r of [-0.175, 0.175])
          rail(iron, at(a + r, -0.32, 1.38 + v), at(a + r, 0.51, 1.38 + v), 0.021)
      b(iron, a, 0.499, 1.38, 0.43, 0.047, 0.46)
      for (let j = -2; j <= 2; j++) b(iron, a + s * 0.2, 0.762, 1.38 + j * 0.092, 0.025, 0.531, 0.025)
      b(iron, a + s * 0.2, 1.033, 1.38, 0.037, 0.058, 0.46)
    }
  }
  for (const [left, right] of [
    [-14.44, -2.15],
    [1.95, 4.57],
  ]) {
    for (let u = left; u <= right; u += 0.171) b(iron, u, 0.395, 2.39, 0.023, 1.397, 0.023)
    for (const h of [0.21, 0.903, 1.076]) b(iron, (left + right) / 2, h, 2.39, right - left, 0.045, 0.062)
  }
}
function tacoFront(f: Wall, logo: Logo, side = false) {
  const { block: b, windowBay, door, text } = f
  const w = side ? 26.39 : 13.49
  b(buff, 0, 1.97, -0.26, w, 6.33, 0.58, 0.8)
  b(m.rough, 0, 0.164, 0.016, w, 2.13, 0.163, 0.61)
  b(m.cast, 0, 1.224, 0.066, w, 0.117, 0.224, 0.53)
  b(m.stone, 0, 4.815, 0.065, w, 0.56, 0.137)
  b(violet, 0, 4.48, 0.072, w, 0.105, 0.167)
  b(iron, 0, 5.13, 0.072, w, 0.117, 0.202)
  for (const u of side ? [-9.79, -6.9, -3.99, 4.2, 7.1, 10] : [-4.96, -2.95, 3, 5.05]) {
    windowBay(u, 1.289, 1.28, 1.87)
    b(iron, u, 3.186, 0.392, 1.61, 0.081, 0.724, 1, 0.29)
    for (let i = -2; i <= 2; i++) b(iron, u + i * 0.338, 3.174, 0.41, 0.055, 0.155, 0.759, 1, 0.31)
    if (side) continue
    const bg = u < 0 ? '#4b2364' : '#a12a4b'
    text(u < 0 ? 'LATE NIGHT' : 'TACOS', u, 2.387, 0.202, 0.921, 0.328, bg)
    text(u < 0 ? 'PICKUP' : 'BURRITOS', u, 2.055, 0.202, 0.921, 0.316, bg, '#fbd57e')
  }
  if (side) return
  b(brick, 0, 2.37, 0.141, 3.77, 6.04, 0.43)
  for (let i = -12; i <= 12; i++) {
    const u = i * 0.15
    b(iron, u, 5.681 - 0.098 * u * u, 0.163, 0.157, 0.075, 0.521, 1)
    b(brick, u, 5.46 - 0.098 * u * u, 0.14, 0.153, 0.39, 0.43)
  }
  for (const side of [-1, 1]) {
    b(m.rough, side * 1.581, 0.364, 0.22, 0.679, 1.87, 0.397, 0.6)
    b(iron, side * 1.518, 1.794, 0.466, 0.263, 0.42, 0.171)
    b(bulb, side * 1.518, 1.574, 0.461, 0.228, 0.019, 0.141)
  }
  door(0, 0, 2.077, 0.406)
  text('309', 0, 2.613, 0.53, 0.42, 0.21)
  text('ORDER', -0.51, 1.51, 0.517, 0.65, 0.326, '#511957')
  text('PICK UP', -0.51, 1.19, 0.517, 0.65, 0.326, '#8b245e')
  b(iron, 0, 3.075, 0.842, 2.742, 0.299, 1.12)
  text('TACO  BELL', 0, 3.351, 1.412, 2.72, 0.446, '#37234c', '#fff7e9', '900 96px Arial')
  logo(f, 1, 0, 4.582, 0.466, 1.72, 1.68, east)
}
// 319 N Walnut. Local u is north, d is east. Daytime facade and aerial:
// https://www.ipm.org/news/2026-05-04/five-hospitalized-after-suspected-overdose-at-kilroys-sports-bar
// https://www.visitbloomington.com/listing/kilroys-sports-bar/82/
function sportsFront(f: Wall, logo: Logo) {
  const { block: b, text, at, door, windowBay } = f
  const green = material(0x244638, '', 0.52, 0.39)
  // Fluted limestone piers and paired lintels set into the multi-colour brick.
  b(m.red, 0, 2.9, -0.115, 20.23, 7.58, 0.53, 0.78)
  b(m.cast, 0, 5.213, 0.157, 20.29, 1.087, 0.156, 0.83)
  b(m.stone, 0, 5.782, 0.177, 20.28, 0.102, 0.19)
  b(m.stone, 0, 3.615, 0.152, 20.28, 0.394, 0.197)
  b(m.cast, 0, 6.71, -0.091, 20.28, 0.088, 0.603)
  b(m.red, 0.11, 7.012, -0.09, 9.63, 0.662, 0.511, 0.82)
  b(m.cast, 0.11, 7.371, -0.083, 9.73, 0.076, 0.612)
  for (const u of [-9.82, -6.76, -3.27, 0.124, 5.42, 9.81]) {
    b(m.stone, u, 2.421, 0.198, 0.638, 6.732, 0.232, 0.86)
    for (let i = -3; i <= 3; i++) b(m.stone, u + 0.078 * i, 2.866, 0.312, 0.043, 5.726, 0.061, 0.93)
    for (const h of [0.356, 2.673, 3.522, 5.376]) b(m.cast, u, h, 0.255, 0.657, 0.037, 0.194, 0.83)
  }
  // The actual pavement slopes by roughly 25 cm between the two doors.
  for (const [u, side] of [
    [-5, 0],
    [7.8, 1],
  ]) {
    const [x, , z] = at(u, 0, 0.3),
      h = level(x, z) - at(u, 0, 0)[1]
    door(u, h, 2.078, 0.174)
    b(m.stone, u, h + 2.915, 0.227, 2.48, 0.232, 0.193, 0.93)
    b(m.cast, u, h - 0.224, 0.178, 2.34, 0.429, 0.33, 0.7)
    text('319', u, h + 2.553, 0.283, 0.425, 0.224, '#161922')
    for (const s of [-1, 1]) {
      const poster = side * 2 + (s > 0 ? 1 : 0)
      logo(f, 7, u + s * 0.541, h + 1.279, 0.274, 0.872, 1.91, east, [128 * poster + 7, 319, 114, 183])
      b(iron, u + s * 0.112, h + 1.11, 0.327, 0.037, 0.489, 0.063)
    }
    b(iron, u + 1.266, h + 1.357, 0.251, 0.166, 0.311, 0.096)
    b(bulb, u + 1.266, h + 1.43, 0.305, 0.06, 0.02, 0.011)
  }
  for (const [u, w] of [
    [-8.33, 1.97],
    [-1.59, 1.823],
    [1.58, 1.034],
    [3.777, 1.035],
    [6.09, 0.479],
  ]) {
    windowBay(u, 1.389, w, 1.207, 1, 0.192)
    b(m.stone, u, 2.711, 0.217, w + 0.295, 0.216, 0.231)
    if (w < 1.25) logo(f, 7, u, 1.961, 0.338, w * 0.81, 0.934, east, [u > 2 ? 392 : 137, 319, 111, 183])
  }
  // Full-width bolted steel canopy, supported by tie rods and framed with channel letters.
  b(iron, 0, 3.83, 1.26, 20.28, 0.113, 2.328)
  b(iron, 0, 3.811, 2.43, 20.32, 0.399, 0.149)
  for (const h of [3.61, 4.01]) b(iron, 0, h, 2.445, 20.32, 0.055, 0.258)
  for (let i = -10; i <= 10; i++) {
    const u = i * 0.983
    b(iron, u, 3.897, 1.29, 0.048, 0.072, 2.225)
    if ((i + 10) % 5 === 0) {
      b(iron, u, 5.012, 0.325, 0.195, 0.211, 0.116)
      rail(iron, at(u, 5.014, 0.325), at(u, 4.022, 2.344), 0.035)
      b(iron, u, 3.731, 1.27, 0.09, 0.17, 2.29)
    }
    if (i % 2 === 0) {
      b(iron, u, 3.813, 2.521, 0.112, 0.386, 0.041)
      for (const h of [3.689, 3.937]) b(m.lamp, u, h, 2.549, 0.043, 0.042, 0.015, 0.6)
      b(bulb, u, 3.695, 1.4, 0.231, 0.021, 0.104)
    }
  }
  for (const h of [4.162, 4.72]) b(iron, 0, h, 2.149, 12.59, 0.062, 0.087)
  for (const u of [-6.12, -4.33, -2.818, -1, 0.44, 2.78, 4.19, 6.01])
    b(iron, u, 4.313, 2.147, 0.086, 0.701, 0.104)
  logo(f, 7, -3.648, 4.824, 2.318, 5.858, 1.417, east, [0, 0, 512, 153])
  logo(f, 7, 2.993, 4.824, 2.318, 7.33, 1.417, east, [0, 153, 512, 153])
  // Small corrugated enclosure above the brick parapet.
  b(green, 2.23, 7.421, -2.389, 4.83, 2.132, 4.21)
  for (let j = 0; j < 18; j++) b(green, -0.11 + j * 0.275, 7.484, -0.271, 0.052, 2.01, 0.079, 1.24)
  b(iron, 2.23, 8.525, -2.381, 4.923, 0.111, 4.332)
  b(m.cast, 4.314, 7.98, -0.15, 0.186, 0.153, 0.235, 0.88, 0.21)
  rail(iron, at(4.314, 7.964, -0.043), at(4.314, 7.932, 0.012), 0.057)
  // South alley, green wall and small projecting sign beside the public entrance.
  b(green, -10.049, 2.93, -18.417, 0.268, 7.446, 36.74)
  b(iron, -10.244, 4.027, -2.832, 0.178, 1.068, 4.1)
  text(
    'KILROY’S SPORTS BAR',
    -10.34,
    4.027,
    -2.832,
    4,
    0.914,
    '#e5e8e2',
    '#152a3b',
    '900 82px Georgia',
    -east,
  )
  sportsPatio(f, green)
}

function sportsPatio(f: Wall, green: Mat) {
  const { block: b, at, windowBay, text } = f
  // GIS secondary frontage set back 8.5 m, opening onto the north courtyard.
  b(m.red, 18.524, 2.714, -8.598, 16.754, 6.41, 0.444, 0.93)
  b(m.cast, 18.524, 3.282, -8.323, 16.74, 0.33, 0.253)
  b(iron, 18.524, 5.915, -8.345, 16.942, 0.136, 0.42)
  for (let i = 0; i < 5; i++) {
    const u = 12.163 + i * 3.17
    windowBay(u, 4.073, 2.23, 0.892, 2, -8.32)
    b(m.cast, u - 1.587, 1.62, -8.289, 0.426, 3.369, 0.294, 0.93)
    windowBay(u, 0.558, 2.676, 2.607, 2, -8.22)
  }
  text('SPORTS', 18.503, 4.462, -8.126, 1.86, 0.614, '#123037', '#a2edff', 'bold italic 94px Georgia')
  // Cast iron perimeter with outward-turned tips and an enclosed stair flight.
  b(m.cast, 18.55, 0.173, -4.334, 16.731, 0.83, 8.519, 0.84)
  for (let i = 0; i <= 106; i++) {
    const u = 10.21 + i * 0.156
    b(iron, u, 1.866, -0.144, 0.027, 3.136, 0.032)
    b(iron, u, 3.619, -0.075, 0.028, 0.433, 0.032, 1, 0.33)
    if (i % 9 === 0) b(iron, u, 1.928, -0.144, 0.096, 3.618, 0.096)
  }
  for (const h of [0.721, 2.974, 3.356]) b(iron, 18.48, h, -0.146, 16.609, 0.059, 0.066)
  for (let i = 0; i < 48; i++) b(iron, 26.824, 1.811, -0.165 - i * 0.175, 0.027, 2.95, 0.031)
  for (const h of [0.721, 2.974, 3.243]) b(iron, 26.824, h, -4.325, 0.078, 0.073, 8.446)
  for (let i = 0; i < 31; i++) {
    const u = 10.39 + i * 0.288,
      h = 6.78 - i * 0.2
    b(iron, u, h, -1.777, 0.293, 0.058, 1.458)
    for (const d of [-1.1, -2.45]) b(iron, u, h + 0.421, d, 0.028, 1.126, 0.028)
  }
  for (const d of [-1.1, -2.45]) {
    rail(iron, at(10.24, 7.866, d), at(19.175, 1.664, d), 0.053)
    rail(iron, at(10.24, 6.786, d), at(19.175, 0.584, d), 0.104)
    b(iron, 10.225, 7.297, d, 0.118, 1.143, 0.118)
    b(iron, 19.132, 1.081, d, 0.094, 1.194, 0.094)
  }
  b(iron, 9.098, 6.775, -1.777, 2.393, 0.09, 1.452)
  for (let i = 0; i < 12; i++) {
    b(iron, 7.966 + i * 0.193, 7.32, -1.1, 0.041, 1.058, 0.041)
  }
  b(iron, 9.099, 7.856, -1.1, 2.412, 0.076, 0.075)
  // Strings of cafe bulbs hang below the upper transoms across the terrace.
  for (const u of [14.666, 20.432, 26.227]) {
    const node = (i: number) => at(u, 3.77 + 0.059 * (i - 4) ** 2, -2.987 - i * 0.663)
    b(iron, u, 2.651, -2.987, 0.062, 4.212, 0.062)
    for (let i = 0; i < 8; i++) {
      rail(iron, node(i), node(i + 1), 0.012, 0.012, 5)
      const [x, y, z] = node(i)
      box(iron, x, y - 0.054, z, 0.054, 0.102, 0.054)
      add(new T.SphereGeometry(0.057, 7, 5), bulb, [x, y - 0.147, z])
    }
  }
  for (const u of [13.3, 17.55, 21.8, 25.135]) {
    for (const d of [-4.07, -6.427]) {
      rail(iron, at(u, 0.562, d), at(u, 1.53, d), 0.059)
      b(green, u, 1.566, d, 1.618, 0.085, 0.821)
      for (const s of [-1, 1]) {
        b(iron, u, 0.981, d + s * 0.683, 1.685, 0.061, 0.311)
        for (const side of [-1, 1]) b(iron, u + side * 0.596, 0.777, d + s * 0.683, 0.049, 0.41, 0.051)
      }
    }
  }
}

// The Comedy Attic, 123 S Walnut at Fourth: a street door in the entrance
// bay of the corner building, the club upstairs. Marquee bills tonight's act.
export function atticFront(root: T.Group) {
  root.name = 'The Comedy Attic'
  const f = facade(lettering(), glassPane(), -618.86, 85.8, east)
  const { block: b, text, door, windowBay, at } = f
  const night = material(0x15111a)
  b(night, 0, 2.2, -0.12, 5.82, 4.4, 0.3)
  b(burgundy, 0, 4.48, 0.02, 5.9, 0.16, 0.36)
  door(0, 0, 1.6, 0.06, iron)
  text('123', 0, 2.98, 0.1, 0.5, 0.2, '#15111a', '#f2e6cc')
  for (const s of [-1, 1]) windowBay(s * 1.95, 0.5, 1.4, 2.2, 1, 0.06)
  // Marquee box over the door.
  b(iron, 0, 3.62, 0.42, 4.6, 0.9, 0.62)
  b(bulb, 0, 4.1, 0.45, 4.62, 0.05, 0.64)
  b(bulb, 0, 3.15, 0.45, 4.62, 0.05, 0.64)
  text('THE COMEDY ATTIC', 0, 3.78, 0.74, 4.3, 0.36, '#15111a', '#ffd7c2', 'bold 88px Georgia')
  text('FEATURING  PARKER  BUSICK', 0, 3.4, 0.74, 4.3, 0.28, '#15111a', '#e8b54a', 'bold 80px Georgia')
  for (const u of [-2.1, 2.1]) rail(iron, at(u, 3.6, 0.1), at(u, 4.7, -0.1), 0.02)
  // Vertical blade sign on the north corner of the bay.
  b(iron, 2.55, 5.6, 0.75, 0.1, 2.6, 1.0)
  for (const side of [-1, 1]) {
    text('COMEDY', 2.55 + side * 0.056, 6.15, 0.75, 0.9, 0.5, '#7a1323', '#fff3dd', 'bold 84px Georgia', (side * pi) / 2)
    text('ATTIC', 2.55 + side * 0.056, 5.15, 0.75, 0.9, 0.5, '#7a1323', '#fff3dd', 'bold 84px Georgia', (side * pi) / 2)
  }
  for (let h = 4.45; h < 6.8; h += 0.32) b(bulb, 2.55, h, 1.27, 0.12, 0.06, 0.04)
  rail(iron, at(2.55, 6.9, 0.05), at(2.55, 6.9, 1.25), 0.025)
  // Glass poster case for tonight's show.
  b(iron, -1.95, 1.62, 0.22, 0.96, 1.36, 0.1)
  text('TONIGHT', -1.95, 2.12, 0.28, 0.82, 0.2, '#15111a', '#e8b54a', 'bold 80px Georgia')
  text('PARKER', -1.95, 1.72, 0.28, 0.82, 0.3, '#3b1018', '#ffffff', 'bold 86px Georgia')
  text('BUSICK', -1.95, 1.4, 0.28, 0.82, 0.3, '#3b1018', '#ffffff', 'bold 86px Georgia')
  text('STAND-UP · 8 PM', -1.95, 1.08, 0.28, 0.82, 0.16, '#15111a', '#cdb9a0', 'bold 70px Arial')
}

export function walnutFronts(root: T.Group) {
  root.name = 'Walnut & Seventh'
  const print = lettering(),
    logo = signs(),
    glass = glassPane()
  videoFront(facade(print, glass, -633, -209.03, pi), logo)
  const arcade = facade(print, glass, -616.93, -202.45, east)
  arcade.block(brick,0,3.9,-.28,11.65,8.6,.64)
  arcade.block(iron,0,2,.08,10.96,4.2,.2)
  for (const side of [-1,1]) {
    arcade.windowBay(side*3.18,.39,3.96,2.87,4,.22)
    arcade.text(side<0?'PINBALL':'ARCADE',side*3.18,1.92,.39,1.42,.32,'#171324','#ff7396','bold 84px monospace')
    for (const u of [1.27,3.97]) arcade.windowBay(side*u,5,1.57,2.31,2,.11)
    arcade.gooseneck(side*2,4.54)
  }
  arcade.door(0,0,1.94,.23)
  arcade.block(iron,0,3.94,.26,5.55,1.13,.32)
  arcade.text('THE  C A D E',0,3.94,.43,5.34,1,'#1e1121','#ffefd3','900 86px monospace')
  arcade.block(m.cast,0,8.16,.09,11.78,.24,.43)
  birdFront(facade(print, glass, -592.99, -181, west), logo)
  brothersFront(facade(print, glass, -616.92, -184, east), logo)
  yogisFront(facade(print, glass, -592.81, -238.5, west), logo)
  yogisFront(facade(print, glass, -593.17, -233, 0), logo, true)
  tacoFront(facade(print, glass, -628.72, -265.8, east), logo)
  tacoFront(facade(print, glass, -642.18, -258.98, 0), logo, true)
  sportsFront(facade(print, glass, -616.3, -287, east), logo)
}
