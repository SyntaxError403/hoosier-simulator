import * as T from 'three/webgpu'
import { m, material, add, rail } from './builder'
import { lettering } from './lettering'
import { paint } from './campusFurniture'
import { facade, glassPane } from './walnutFronts'

// The Comedy Attic, 123 S Walnut at Fourth. Exterior after:
//  IDS 2025-04-01 (Walnut entrance, straight on): https://specials.idsnews.com/comedy-attic-harrassment-claims-bloomington/
//  IDS file photo (entrance from the south, landing and rails): https://snworksceo.imgix.net/ids/f0d06237-219c-406e-aee1-97962d8e8260.sized-1000x1000.jpeg
//  IDS 2025-01-17 (corner billboard at night): https://snworksceo.imgix.net/ids/6337b321-0fa0-4acf-9590-06287c66f8fa.sized-1000x1000.jpg
//  Mindtrip night view of the 4th Street side: https://mindtrip.ai/attraction/bloomington-indiana/comedy-attic/at-Rk5PYZaE
// White-painted brick; the club door is on Walnut, up a short landing with
// red pipe rails, under a red shed awning with a domed logo bonnet and four
// hanging show boxes. A lit billboard with an LED screen sits near the 4th
// Street corner. Fourth Street: red-painted ground floor, cream upper storeys
// with red stepped heads over the windows. Measurements are estimates.
const pi = Math.PI,
  east = pi / 2
const whiteBrick = material(0xfbfaf4, 'red')
whiteBrick.map = m.stone.map
whiteBrick.emissiveNode = null
whiteBrick.emissive.setRGB(0.2, 0.2, 0.19)
const redPaint = material(0xa3242c, '', 0.7)
const fabric = material(0xd3222e, '', 0.82)
const pipe = material(0xd2343a, '', 0.45, 0.3)
const doorWhite = material(0xf1efe8, '', 0.5)
const panelDark = material(0x3a1518, '', 0.6)
const ornament = material(0xb1312f, '', 0.8)

function canvasMat(w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, glow = 0) {
  const t = paint(w, h, draw)
  const mat = material(0xffffff, '', 0.6)
  mat.map = t
  if (glow) {
    mat.emissiveNode = null
    mat.emissiveMap = t
    mat.emissive.setRGB(glow, glow, glow)
  }
  return mat
}

// The stacked logo with its black stair-step line, as on the awning.
function logo(c: CanvasRenderingContext2D, x: number, y: number, s: number, ink: string, stair = '#141214') {
  c.save()
  c.translate(x, y)
  c.strokeStyle = stair
  c.lineWidth = s * 0.07
  c.lineJoin = 'miter'
  c.beginPath()
  c.moveTo(-s * 0.05, -s * 0.62)
  c.lineTo(s * 0.32, -s * 0.62)
  c.lineTo(s * 0.32, -s * 0.28)
  c.lineTo(s * 0.62, -s * 0.28)
  c.lineTo(s * 0.62, s * 0.06)
  c.lineTo(s * 0.86, s * 0.06)
  c.lineTo(s * 0.86, s * 0.4)
  c.stroke()
  c.fillStyle = ink
  c.textAlign = 'left'
  c.textBaseline = 'alphabetic'
  c.font = `bold ${s * 0.3}px "Arial Narrow", "Helvetica Neue", Arial, sans-serif`
  c.fillText('THE', -s * 0.42, -s * 0.33, s * 0.7)
  c.fillText('COMEDY', -s * 0.42, s * 0.02, s * 1.05)
  c.font = `bold ${s * 0.36}px "Arial Narrow", "Helvetica Neue", Arial, sans-serif`
  c.fillText('ATTIC', -s * 0.42, s * 0.4, s * 1.25)
  c.restore()
}

export function atticFront(root: T.Group) {
  root.name = 'The Comedy Attic'
  const print = lettering(),
    glass = glassPane()

  // ---- Walnut Street face (x = −619.36, z 76.1–95.7), door bay at z 85.8.
  const w = facade(print, glass, -619.34, 85.92, east)
  const { block: b, text, at, windowBay } = w
  const h = 13.4
  // Painted brick over the whole face; the old door bump is the landing.
  b(whiteBrick, 0, h / 2, 0.01, 19.6, h, 0.06)
  for (const u of [-6.4, -3.2, 3.2, 6.4]) {
    windowBay(u, 5.0, 1.2, 2.0, 1, 0.05)
    windowBay(u, 9.0, 1.2, 2.0, 1, 0.05)
  }
  windowBay(0, 9.0, 1.2, 2.0, 1, 0.53)
  // The entry bump (x −618.86, z 82.9–88.74) is painted too; the club door sits in it.
  b(whiteBrick, 0.1, h / 2, 0.25, 5.9, h, 0.52)
  // Raised landing: brick base, concrete deck, ramp down to the north.
  const deck = 0.62,
    reach = 2.75
  b(m.rough, 0, deck / 2, reach / 2, 6.6, deck, reach, 0.75)
  b(m.cast, 0, deck + 0.04, reach / 2, 6.7, 0.08, reach + 0.08)
  const slope = Math.atan2(deck, 4.2)
  add(new T.BoxGeometry(4.3, 0.12, 1.4).rotateZ(-slope).rotateY(east), m.cast, at(5.45, deck / 2 + 0.02, reach - 0.75))
  // Red pipe rails around the deck and down the ramp.
  const top = deck + 1.05
  const post = (u: number, d: number, base = deck) => rail(pipe, at(u, base, d), at(u, base + 1.05, d), 0.024)
  for (const u of [-3.25, -1.6, 0, 1.6, 3.25]) post(u, reach - 0.05)
  post(-3.25, 0.6)
  rail(pipe, at(-3.25, top, 0.6), at(-3.25, top, reach - 0.05), 0.022)
  for (const y of [top, deck + 0.55]) rail(pipe, at(-3.25, y, reach - 0.05), at(3.25, y, reach - 0.05), 0.022)
  for (const y of [1.05, 0.55]) rail(pipe, at(3.25, deck + y, reach - 0.05), at(7.5, y, reach - 0.05), 0.022)
  post(7.5, reach - 0.05, 0)
  // Doors: six-panel white door (south) and the glass box-office door.
  b(m.iron, -0.85, deck + 1.07, 0.52, 1.02, 2.18, 0.08)
  b(doorWhite, -0.85, deck + 1.05, 0.56, 0.92, 2.08, 0.05)
  for (const row of [0.45, 1.1, 1.75])
    for (const s of [-1, 1]) b(doorWhite, -0.85 + s * 0.2, deck + row, 0.59, 0.3, row > 1.5 ? 0.38 : 0.5, 0.02, 0.92)
  b(m.brass, -0.48, deck + 1.0, 0.6, 0.05, 0.12, 0.04)
  b(m.lamp, 0.85, deck + 1.07, 0.52, 1.0, 2.2, 0.08)
  const doorSign = canvasMat(256, 512, (c, cw, ch) => {
    c.fillStyle = '#2c3640'
    c.fillRect(0, 0, cw, ch)
    c.fillStyle = '#e7e9ea'
    c.fillRect(cw * 0.08, ch * 0.08, cw * 0.84, ch * 0.3)
    logo(c, cw * 0.47, ch * 0.24, cw * 0.48, '#141214')
    c.fillStyle = '#ffffff'
    c.font = 'bold 20px Arial'
    c.textAlign = 'center'
    c.fillText('TICKETS: COMEDYATTIC.COM', cw / 2, ch * 0.44, cw * 0.86)
  })
  add(new T.PlaneGeometry(0.84, 1.95).rotateY(east), doorSign, at(0.85, deck + 1.05, 0.57), 1, 1, false)

  // Shed awning over the landing with the domed logo bonnet in the middle.
  const low = deck + 2.55,
    high = deck + 3.35,
    out = 1.55,
    wall = 0.52
  const pitch = Math.atan2(high - low, out)
  for (const s of [-1, 1]) {
    const len = 3.0,
      u = s * 2.85
    add(
      new T.BoxGeometry(len, 0.04, Math.hypot(out, high - low)).rotateX(pitch).rotateY(east),
      fabric,
      at(u, (low + high) / 2, wall + out / 2),
    )
    b(fabric, u, low - 0.17, wall + out, len, 0.34, 0.03)
    b(fabric, s * 4.33, (low + high) / 2 - 0.1, wall + out / 2, 0.03, high - low + 0.3, out)
  }
  const dome = new T.CylinderGeometry(1.45, 1.45, out + 0.05, 32, 1, true, -pi / 2, pi)
  add(dome.rotateX(pi / 2).rotateY(east), fabric, at(0, low - 0.2, wall + out / 2))
  // The half-disc samples the top half of a square canvas.
  const bonnet = canvasMat(1024, 1024, (c, cw) => {
    c.fillStyle = '#d3222e'
    c.fillRect(0, 0, cw, cw)
    logo(c, cw * 0.47, cw * 0.3, cw * 0.27, '#ffffff')
    c.fillStyle = '#ffffff'
    c.textAlign = 'center'
    c.font = 'bold 40px Arial'
    c.fillText('336-LAFF      COMEDYATTIC.COM', cw / 2, cw * 0.48, cw * 0.62)
  })
  const disc = new T.CircleGeometry(1.45, 40, 0, pi)
  add(disc.rotateY(east), bonnet, at(0, low - 0.2, wall + out + 0.03), 1, 1, false)
  // Four show boxes hang from the awning frame.
  const bills = [
    ['THIS WEEK', 'PARKER', 'BUSICK'],
    ['NEXT WEEK', 'OPEN MIC', 'THURSDAY'],
    ['COMING SOON', 'STAND-UP', 'FRI & SAT'],
    ['TICKETS', '336-LAFF', 'ONLINE'],
  ]
  bills.forEach(([head, a, z], i) => {
    const u = -3.4 + i * 2.27 + (i > 1 ? 0.2 : -0.2)
    rail(m.iron, at(u, low + 0.2, 1.42), at(u, low - 0.15, 1.42), 0.012)
    b(m.iron, u, low - 0.45, 1.42, 0.9, 0.6, 0.06)
    text(head, u, low - 0.27, 1.46, 0.8, 0.13, '#f4f1e8', '#141214', 'bold 70px Arial')
    text(a, u, low - 0.47, 1.46, 0.8, 0.15, '#141214', '#f4f1e8', 'bold 76px Arial')
    text(z, u, low - 0.64, 1.46, 0.8, 0.13, '#141214', '#e8b54a', 'bold 70px Arial')
  })

  // ---- Corner billboard near 4th Street: lit logo panel + LED screen.
  const bu = -7.2
  b(panelDark, bu, 2.6, 0.08, 4.5, 5.2, 0.12)
  b(m.iron, bu, 5.1, 0.25, 4.4, 2.5, 0.32)
  const board = canvasMat(
    1024,
    576,
    (c, cw, ch) => {
      c.fillStyle = '#fbfaf6'
      c.fillRect(0, 0, cw, ch)
      logo(c, cw * 0.2, ch * 0.42, ch * 0.5, '#c8102e')
      c.fillStyle = '#1a0d10'
      c.fillRect(cw * 0.44, ch * 0.04, cw * 0.54, ch * 0.66)
      const g = c.createLinearGradient(0, 0, 0, ch * 0.66)
      g.addColorStop(0, '#ff6a8c')
      g.addColorStop(1, '#c1124f')
      c.fillStyle = g
      c.fillRect(cw * 0.46, ch * 0.07, cw * 0.5, ch * 0.6)
      c.fillStyle = '#ffffff'
      c.textAlign = 'center'
      c.font = 'bold 40px Arial'
      c.fillText('TONIGHT · STAND-UP', cw * 0.71, ch * 0.2, cw * 0.46)
      c.font = 'bold 64px Arial'
      c.fillText('FEATURING', cw * 0.71, ch * 0.37, cw * 0.46)
      c.font = 'bold 86px Arial'
      c.fillText('PARKER BUSICK', cw * 0.71, ch * 0.56, cw * 0.47)
      c.fillStyle = '#141214'
      c.font = 'bold 74px "Arial Narrow", Arial'
      c.fillText('TICKETS & INFO: COMEDYATTIC.COM', cw / 2, ch * 0.9, cw * 0.92)
    },
    0.85,
  )
  add(new T.PlaneGeometry(4.25, 2.38).rotateY(east), board, at(bu, 5.1, 0.42), 1, 1, false)

  // ---- Fourth Street face (z = 95.74, x −655.3 to −619.4).
  const f = facade(print, glass, -637.37, 95.76, 0)
  const len = 35.9
  f.block(whiteBrick, 0, h / 2 + 2.1, 0.01, len, h - 4.2, 0.06)
  f.block(redPaint, 0, 2.1, 0.03, len, 4.2, 0.08)
  f.block(redPaint, 0, 4.24, 0.2, len + 0.1, 0.18, 0.4)
  for (let i = 0; i < 6; i++) {
    const u = -15 + i * 5.6
    f.windowBay(u, 0.55, 3.2, 2.8, 2, 0.08)
    f.block(m.lamp, u - 2.2, 3.85, 0.42, 0.2, 0.12, 0.16)
  }
  f.door(13.2, 0, 1.2, 0.09)
  for (let i = 0; i < 9; i++) {
    const u = -16 + i * 4
    for (const y of [5.1, 9.1]) {
      f.windowBay(u, y, 1.15, 2.1, 1, 0.05)
      // Stepped red heads above each window.
      f.block(ornament, u, y + 2.32, 0.06, 1.3, 0.18, 0.06)
      f.block(ornament, u, y + 2.5, 0.06, 0.8, 0.18, 0.06)
      f.block(ornament, u, y + 2.68, 0.06, 0.34, 0.18, 0.06)
    }
  }
  // Corner floodlights under the red band.
  for (const u of [14.4, 16.2]) f.block(m.lamp, u, 3.95, 0.4, 0.28, 0.16, 0.2)
}
