import * as T from 'three/webgpu'
import { trident } from './arenaFloor'
import { add, material } from './builder'
import { randomSource } from './site'
import { mouth } from './innovatesWalk'
import { atlasContext } from './atlas'

function panel(w: number, h: number) {
  const canvas = document.createElement('canvas')
  const c = atlasContext(canvas, w, h, 1024)
  const mat = material(0xffffff, '', 0.48)
  const map = new T.CanvasTexture(canvas)
  map.anisotropy = 8
  map.colorSpace = T.SRGBColorSpace
  mat.map = map
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  const label = (s: string, x: number, y: number, font: string, col: string, max = w) => {
    c.font = font
    c.fillStyle = col
    c.fillText(s, x, y, max)
  }
  return { c, mat, label }
}

// One long enamel writing wall opposite the two office doors. Keep all
// notes fictional. The glass seams and marker tray are separate meshes.
export function corridorBoard() {
  const { c, mat, label } = panel(2048, 672)
  const rand = randomSource(5172)
  c.fillStyle = '#f5f6f5'
  c.fillRect(0, 0, 2048, 672)
  c.lineCap = 'round'
  for (let i = 0; i < 65; i++) {
    const x = rand() * 2048,
      y = rand() * 672
    c.strokeStyle = '#a5b1bd0b'
    c.lineWidth = rand() * 19 + 4
    c.beginPath()
    c.moveTo(x, y)
    c.quadraticCurveTo(x + 161, y + rand() * 73 - 35, x + 291, y - 15)
    c.stroke()
  }
  const topics = [
    ['Interviews', 'Campus riders', 'Bike shops', 'Student groups', 'Race volunteers'],
    ['What we heard', 'Find a team', 'Share equipment', 'Get to practice'],
    ['Ideas', 'Repair night', 'Loaner bikes', 'Ride board', 'Open practice'],
    ['First test', 'Sketch the route', 'Invite 5 teams', 'Track signups'],
    ['This week', 'Ask for feedback', 'Adjust pickup', 'Plan next ride'],
  ]
  for (const [i, lines] of topics.entries()) {
    c.save()
    c.translate(218 + i * 401, 117 + rand() * 66)
    c.rotate((rand() - 0.5) * 0.074)
    c.strokeStyle = i % 2 ? '#1f427b' : '#393940'
    c.lineWidth = 2.5
    for (const [j, text] of lines.entries()) {
      const y = j * 53 + rand() * 7
      label(
        j ? '•  ' + text : text,
        rand() * 11 - 6,
        y,
        `${j ? 24 : 32}px "Marker Felt", "Comic Sans MS", cursive`,
        String(c.strokeStyle),
        310,
      )
    }
    c.beginPath()
    c.moveTo(-108, 25)
    c.quadraticCurveTo(7, 30, 111, 22)
    if (i < 4) {
      c.moveTo(134, 7)
      c.quadraticCurveTo(188, -16, 244, 3)
      c.lineTo(229, -9)
      c.moveTo(244, 3)
      c.lineTo(224, 9)
    }
    c.stroke()
    if (i % 2 === 0) {
      c.beginPath()
      c.strokeStyle = '#923247'
      c.ellipse(0, 160, 116, 26, -0.027, 0, 2 * Math.PI)
      c.stroke()
    }
    c.restore()
  }
  mat.roughness = 0.28
  add(new T.PlaneGeometry(7.354, 2.37), mat, [-4.52, 1.405, -38.098], 1, 1, false)
}

export function brushedSteel() {
  const { c, mat } = panel(256, 1024)
  const rand = randomSource(221)
  const band = c.createLinearGradient(0, 0, 36, 1024)
  for (const [i, tone] of [
    '#bebbb5',
    '#887e76',
    '#d5d3cd',
    '#b4ac9f',
    '#b1a999',
    '#f2efe4',
    '#9c9ea1',
    '#dbd8ca',
    '#bebbb5',
  ].entries())
    band.addColorStop(i / 8, tone)
  c.fillStyle = band
  c.fillRect(0, 0, 256, 1024)
  for (let i = 0; i < 4100; i++) {
    c.fillStyle = rand() < 0.5 ? '#29293513' : '#ffffff37'
    c.fillRect(rand() * 353 - 120, rand() * 1024, rand() * 169, 1)
  }
  mat.metalness = 0.43
  mat.roughness = 0.3
  return mat
}

// Invented marker flourishes and sketches. No photographs, attendee names
// or transcriptions from the two visitor boards enter the distributed scene.
export function signatureBoards() {
  const rand = randomSource(517)
  const inks = ['#29272f', '#24272f', '#464044', '#395f95', '#a92e44', '#414148', '#24252e', '#236566']
  const w = 2048,
    h = 512
  for (const side of [-1, 1]) {
    const { c, mat, label } = panel(w, h)
    c.fillStyle = '#f9faff'
    c.fillRect(0, 0, w, h)
    c.lineCap = 'round'
    c.lineJoin = 'round'
    for (let j = 0; j < 11; j++)
      for (let i = 0; i < 24; i++) {
        if (rand() < 0.12) continue
        const x = i * 85 + rand() * 38 + 20,
          y = j * 44 + rand() * 28 + 8
        if (side === -1 && x > 80 && x < 820 && y > 95 && y < 395) continue
        c.save()
        c.translate(x, y)
        c.rotate(rand() * 0.65 - 0.34)
        const col = inks[Math.floor(rand() * inks.length)]
        c.strokeStyle = col
        c.lineWidth = 1.35 + rand() * 1.32
        const scale = 0.5 + rand() * 0.89
        c.scale(scale, scale)
        if (rand() < 0.09) {
          label(
            ['✧', '✌', '♡', '☀', '☺', 'IU', '∞', '★', '☺', '!', '✈', '☆'][Math.floor(rand() * 12)],
            0,
            0,
            'bold 38px Arial',
            col,
          )
        } else if (rand() < 0.06) {
          label(
            ['B-TOWN', 'GO IU!', '2026', 'HOOSIERS', 'GO BIG', 'CREATE', '★ IU ★'][Math.floor(rand() * 7)],
            0,
            0,
            'italic bold 19px Arial',
            col,
            81,
          )
        } else {
          c.beginPath()
          c.moveTo(-29, 7)
          c.bezierCurveTo(-23, -44, -64, -11, -5, -17)
          c.quadraticCurveTo(rand() * -47, 19, -20, 6)
          const count = 4 + Math.floor(rand() * 6)
          for (let i = 0; i < count; i++) {
            const px = -20 + i * 7
            c.bezierCurveTo(
              px + rand() * 14,
              -rand() * 23,
              px - rand() * 8,
              rand() * 24,
              px + 7,
              3 - rand() * 8,
            )
          }
          if (rand() < 0.23) c.bezierCurveTo(63, -19, -21, 31, rand() * 57, 13)
          c.stroke()
        }
        c.restore()
      }
    if (side === -1) {
      // Counter-shear the large hand lettering so it sits upright on the incline.
      c.save()
      c.transform(1, 0.47, 0, 1, 450, 258)
      c.rotate(-0.13)
      label('IU', 0, -51, '900 119px Arial', '#cb3947')
      label('INNOVATES', 0, 40, '900 88px Arial', '#27252a', 541)
      c.restore()
    }
    // World-aligned board edges follow the stair pitch. The UVs follow the
    // sloping rectangle so all the individual marks stay sharp at eye level.
    const geo = new T.PlaneGeometry(1, 1)
    const { position: p, uv } = geo.attributes
    for (let i = 0; i < 4; i++) {
      const run = 0.05 + (side < 0 ? uv.getX(i) : 1 - uv.getX(i)) * 7.86
      p.setXYZ(i, 0.33 + side * 0.895, 1.01 + run * 0.6 + uv.getY(i) * 1.65, mouth - run)
    }
    geo.computeVertexNormals()
    add(geo, mat, [0, 0, 0], 1, 1, false)
  }
}

export function vestibuleArt() {
  const { c, mat, label } = panel(768, 1152)
  const g = c.createLinearGradient(0, 0, 768, 900)
  g.addColorStop(0, '#660a1c')
  g.addColorStop(0.62, '#a51222')
  g.addColorStop(1, '#cc2538')
  c.fillStyle = g
  c.fillRect(0, 0, 768, 1152)
  c.fillStyle = '#fffdf3'
  c.fillRect(301, 0, 166, 279)
  trident(c, 384, 161, 181, '#a51d2c')
  label('INNOVATES', 384, 548, 'bold 124px Arial', '#fffdf9', 687)
  const rand = randomSource(29)
  for (let i = 0; i < 12; i++) {
    const a = i % 2 ? 1 : -1
    const x = 384 + a * (44 + rand() * 309)
    const y = (i < 6 ? 368 : 692) + 75 * (rand() - 0.5)
    c.strokeStyle = ['#ffc750', '#31bada', '#ff9440', '#ed3854'][i % 4]
    c.fillStyle = c.strokeStyle
    c.lineWidth = 2
    c.beginPath()
    c.moveTo(a > 0 ? 768 : 0, y - 28)
    c.lineTo(x, y - 28)
    c.lineTo(x, y)
    c.stroke()
    c.beginPath()
    c.arc(x, y, 13, 0, 2 * Math.PI)
    c.fill()
  }
  label('IU INNOVATES', 384, 926, 'bold 63px Arial', '#ea4552')
  label('B L O O M I N G T O N', 384, 993, 'bold 28px Arial', '#fff2db')
  add(new T.PlaneGeometry(1.87, 2.82), mat, [-1.545, 1.418, -3.457], 1, 1, false)
  const banner = panel(384, 1024)
  banner.c.fillStyle = '#203d49'
  banner.c.fillRect(0, 0, 384, 1024)
  banner.c.fillStyle = '#93c9b9'
  banner.c.fillRect(0, 0, 384, 268)
  for (let i = 0; i < 13; i++) {
    banner.c.fillStyle = ['#ebae74', '#a1473e', '#1c3f47', '#fbe6cd'][i % 4]
    banner.c.beginPath()
    banner.c.arc(rand() * 384, rand() * 194, rand() * 51 + 16, 0, 2 * Math.PI)
    banner.c.fill()
  }
  banner.label('CEO', 192, 366, 'bold 156px Arial', 'white')
  banner.label('Collegiate Entrepreneurs’ Organization', 192, 451, 'bold 22px Arial', '#efe6db', 350)
  for (const [i, t] of ['Start Tank', 'Entrepreneurship', 'Von Lee', 'Kirkwood'].entries()) {
    banner.label(t, 210, 563 + i * 108, 'bold 32px Arial', '#e1f4e7', 272)
    banner.label('✧', 41, 563 + i * 108, 'bold 51px Arial', '#99e3d6')
  }
  add(new T.PlaneGeometry(0.69, 1.84).rotateY(0.31), banner.mat, [-1.19, 0.964, -2.955], 1, 1, false)
}
export function spiritMural() {
  const { c, mat, label } = panel(1536, 960)
  c.fillStyle = '#ac2036'
  c.fillRect(0, 0, 1536, 960)
  const text = [
    'INDIANA',
    'HOOSIERS',
    'BLOOMINGTON',
    'CREAM   AND   CRIMSON',
    'IU',
    'FIGHT!  FIGHT!  FIGHT!',
    'Glory of old IU',
  ]
  let y = 0
  for (const [i, size] of [117, 85, 50, 89, 274, 120, 157].entries()) {
    label(text[i], 768, y + size * 0.59, 'bold ' + size + 'px Georgia', i % 2 ? '#83152a' : '#8c1225', 1480)
    y += size + 9
  }
  add(new T.PlaneGeometry(4.75, 3.1).rotateY(Math.PI / 2), mat, [-2.366, 9.85, -7.31], 1, 1, false)
}
