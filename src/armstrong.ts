import { atlasContext } from './atlas'
// Bill Armstrong Stadium in pitch-local metres. The press box faces north.
import * as T from 'three/webgpu'
import { materialColor } from 'three/tsl'
import { m, box, add, rail, material, type Point, type Mat } from './builder'
import { randomSource } from './site'
import { audience } from './crowd'
import { infield } from './track'
import { laps, type Sprint } from './sprint'

const pi = Math.PI
type Rect = [number, number, number, number]
const years = [1982, 1983, 1988, 1998, 1999, 2003, 2004, 2012]
function lettering() {
  const sheet = document.createElement('canvas')
  const c = atlasContext(sheet, 2048, 2048)
  const red = '#970f29',
    white = '#fffcf3',
    charcoal = '#231f26'
  const paint = (color: string, x: number, y: number, w: number, h: number) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  function type(
    str: string,
    x: number,
    y: number,
    w: number,
    h: number,
    color = white,
    font = '900 100px Arial',
  ) {
    c.save()
    c.fillStyle = color
    c.textAlign = 'center'
    c.textBaseline = 'alphabetic'
    c.font = font
    const size = c.measureText(str)
    c.translate(x, y)
    c.scale(w / size.width, h / (size.actualBoundingBoxAscent + size.actualBoundingBoxDescent))
    c.fillText(str, 0, (size.actualBoundingBoxAscent - size.actualBoundingBoxDescent) / 2)
    c.restore()
  }
  function monogram(x: number, y: number, h: number, color = white) {
    c.save()
    c.translate(x, y)
    c.scale(h / 100, h / 100)
    paint(color, -7, -50, 14, 100)
    for (const dy of [-50, 40]) paint(color, -16, dy, 32, 10)
    for (let i = 0; i < 2; i++) {
      c.scale(-1, 1)
      c.fillStyle = color
      c.beginPath()
      c.moveTo(0, 8)
      c.lineTo(19, 8)
      c.lineTo(22, 5)
      c.lineTo(22, -26)
      c.lineTo(16, -26)
      c.lineTo(16, -36)
      c.lineTo(41, -36)
      c.lineTo(41, -26)
      c.lineTo(35, -26)
      c.lineTo(35, 12)
      c.lineTo(26, 21)
      c.lineTo(0, 21)
      c.closePath()
      c.fill()
    }
    c.restore()
  }
  const press: Rect = [8, 8, 2032, 100]
  const name = 'INDIANA UNIVERSITY'
  for (let i = 0; i < name.length; i++) {
    const ch = name[i]
    if (ch === ' ') continue
    type(ch, 67 + i * 112.5, 58, ch === 'I' ? 42 : 86, 92, '#771329', 'bold 100px Georgia,serif')
  }
  const shade: Rect = [8, 118, 2032, 72]
  paint(red, ...shade)
  type('•  YEAGLEY FIELD AT ARMSTRONG STADIUM  •', 1024, 154, 1690, 51)
  // A fixed race graphic in place of a live feed. Side panels, video and the
  // numeric strip are different parts of the physical display.
  const video: Rect = [8, 208, 1582, 814]
  paint('#ae1930', ...video)
  paint('#111219', 236, 214, 1126, 634)
  for (let i = 0; i < 25; i++) {
    c.save()
    c.translate(240 + i * 45, 211)
    c.beginPath()
    c.rect(0, 0, 45, 632)
    c.clip()
    for (let j = 0; j < 14; j++) if ((i + j) % 2 === 0) paint('#202129', 0, j * 46, 45, 46)
    c.restore()
  }
  type('I U   S T U D E N T   F O U N D A T I O N', 800, 314, 915, 54)
  type('LITTLE', 798, 454, 790, 166)
  type('500', 798, 650, 624, 198, '#fa263d')
  type('B L O O M I N G T O N     •     I N D I A N A', 798, 802, 845, 31)
  for (const x of [12, 1366]) paint(white, x, 432, 219, 210)
  monogram(119, 289, 110)
  type('IUSF', 119, 387, 151, 53)
  type('INDIANA', 118, 511, 193, 47, red)
  type('UNIVERSITY', 118, 561, 193, 38, red)
  type('Little', 1478, 289, 160, 56, white, 'italic bold 100px Georgia')
  type('500', 1478, 369, 147, 71, white, 'italic bold 100px Georgia')
  monogram(1478, 501, 84, red)
  type('BOOKSTORE', 1478, 598, 185, 32, charcoal)
  for (const [i, text] of ['students', 'helping', 'students'].entries()) type(text, 1477, 691 + i * 54, 180, 42)
  type('PIZZA', 120, 746, 189, 58)
  paint('#d6233a', 8, 854, 1582, 168)
  for (const [i, str] of [
    'SHOTS',
    'SAVES',
    'C / K',
    'LAPS',
    'TIME',
    'HEAT',
    'SHOTS',
    'SAVES',
    'C / K',
  ].entries()) {
    const x = 96 + 175 * i
    type(str, x, 889, 130, 36)
    paint(charcoal, x - 78, 916, 156, 93)
    if (i > 2 && i < 6)
      type(
        ['04', '2:38', '1'][i - 3],
        x,
        964,
        i === 4 ? 137 : i === 3 ? 91 : 33,
        69,
        white,
        'bold 100px monospace',
      )
  }
  const mark: Rect = [1604, 209, 435, 290]
  paint(red, ...mark)
  monogram(1821.5, 354, 246)
  const title: Rect = [1603, 516, 438, 170],
    subtitle: Rect = [1603, 700, 438, 170]
  type('ARMSTRONG', 1822, 563, 425, 74)
  type('STADIUM', 1822, 645, 328, 74)
  type('YEAGLEY', 1822, 747, 363, 74)
  type('FIELD', 1822, 829, 213, 74)
  const winners = years.map((year, i) => {
    const x = i * 256 + 3
    const r: Rect = [x, 1038, 250, 500]
    paint('#b21c2b', ...r)
    for (const [j, t] of ['INDIANA', 'UNIVERSITY', 'NCAA', 'SOCCER', 'CHAMPIONS', String(year)].entries())
      type(
        t,
        x + 125,
        [1094, 1150, 1238, 1332, 1387, 1480][j],
        [166, 218, 224, 165, 224, 212][j],
        [42, 42, 86, 39, 41, 87][j],
      )
    return r
  })
  const club: Rect = [6, 1551, 1492, 135],
    entry: Rect = [6, 1699, 1492, 133]
  paint(red, ...club)
  paint(red, ...entry)
  type('JERRY F. TARDY CENTER', 752, 1619, 1354, 84, white, 'bold 100px Georgia')
  type('BILL ARMSTRONG STADIUM', 752, 1766, 1357, 80, white, 'bold 100px Georgia')
  const tickets: Rect = [1515, 1551, 524, 135]
  paint(red, ...tickets)
  type('TICKETS', 1777, 1618, 407, 78)
  const soccer: Rect = [6, 1847, 1492, 190]
  paint(red, ...soccer)
  type('I N D I A N A', 344, 1943, 539, 114)
  monogram(749, 1943, 143)
  type('S O C C E R', 1159, 1943, 488, 114)
  const team: Rect = [1515, 1698, 524, 340]
  paint(red, ...team)
  monogram(1777, 1868, 224)
  for (const s of [-1, 1]) {
    c.save()
    c.translate(1777, 1868)
    c.scale(s, 1)
    for (let i = 0; i < 3; i++) {
      c.beginPath()
      c.moveTo(122 + i * 37, 54)
      c.lineTo(153 + i * 37, 54)
      c.lineTo(122 + i * 37, -32 - i * 22)
      c.lineTo(98 + i * 37, 0 - i * 22)
      c.closePath()
      c.fillStyle = white
      c.fill()
    }
    c.restore()
  }
  const mat = material(0xffffff, '', 0.61)
  mat.map = new T.CanvasTexture(sheet)
  mat.map.colorSpace = T.SRGBColorSpace
  mat.map.anisotropy = 8
  mat.alphaTest = 0.42
  mat.emissiveNode = materialColor.rgb.mul(0.147)
  function sign(r: Rect, p: Point, w: number, h: number, yaw = 0, light = 1) {
    const g = new T.PlaneGeometry(w, h).rotateY(yaw)
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, (r[0] + uv.getX(i) * r[2]) / 2048, 1 - (r[1] + (1 - uv.getY(i)) * r[3]) / 2048)
    add(g, mat, p, light, 1, false)
  }
  return {
    sign,
    press,
    shade,
    video,
    mark,
    title,
    subtitle,
    winners,
    entry,
    club,
    tickets,
    soccer,
    team,
  }
}

// Keep the changing clock and lap cards off the large static sign atlas.
// All ten cards and the scoreboard share one small upload per second.
function raceDisplay() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  const clock = new T.CanvasTexture(canvas)
  clock.colorSpace = T.SRGBColorSpace
  const mat = material(0xffffff)
  mat.map = clock
  mat.emissiveNode = materialColor.rgb.mul(0.32)
  function face(p: Point, w: number, h: number, yaw: number, card: boolean) {
    const g = new T.PlaneGeometry(w, h).rotateY(yaw)
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setY(i, (card ? 0.01 : 0.51) + uv.getY(i) * 0.48)
    add(g, mat, p, 1, 1, false)
  }
  let previous = ''
  function draw(ride?: Sprint) {
    const remaining = ride ? (ride.finished ? 0 : 1 + laps - ride.lapNumber) : 4
    const t = ride ? Math.floor(Math.max(0, ride.finished ? ride.rider.finish : ride.time)) : 158
    const key = remaining + '-' + t
    if (previous === key) return
    previous = key
    const count = String(remaining).padStart(2, '0')
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#fffcf3'
    ctx.fillRect(0, 0, 512, 256)
    ctx.fillStyle = '#970f29'
    ctx.font = '900 142px Arial'
    ctx.fillText(count, 256, 200)
    ctx.fillStyle = '#231f26'
    ctx.fillRect(0, 0, 512, 128)
    ctx.fillStyle = '#d6233a'
    for (const x of [158, 335]) ctx.fillRect(x, 0, 19, 128)
    ctx.fillStyle = '#fffcf3'
    ctx.font = 'bold 104px monospace'
    ctx.fillText(count, 79, 68, 130)
    ctx.fillText(Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'), 256, 68, 146)
    ctx.fillText('1', 433, 68)
    clock.needsUpdate = true
  }
  draw()
  return { face, draw }
}

export function armstrong(group: T.Group) {
  const rng = randomSource(1981)
  const fans = audience(group, randomSource(500), false, true)
  const panels = lettering(),
    { sign } = panels
  const red = material(0xa3122c, '', 0.48, 0.23)
  const aluminum = material(0xd0cecb, '', 0.42, 0.57)
  // The concrete here is pale sand-colored blockwork with narrow bed joints.
  const tan = material(0xffffff, '', 0.89)
  const masonry = document.createElement('canvas')
  masonry.width = masonry.height = 512
  const bed = masonry.getContext('2d')!
  const stoneTint = randomSource(2001)
  bed.fillStyle = '#ae977a'
  bed.fillRect(0, 0, 512, 512)
  for (let row = 0; row < 8; row++) {
    for (let i = -1; i < 4; i++) {
      const offset = Math.floor(10 * stoneTint())
      const x = i * 128 + (row % 2) * 64
      bed.fillStyle = 'rgb(' + (210 + offset) + ',' + (179 + offset) + ',' + (142 + offset) + ')'
      bed.fillRect(x + 1, row * 64 + 1, 126, 62)
      bed.fillStyle = '#ffffff21'
      bed.fillRect(x + 1, row * 64 + 1, 126, 1)
    }
  }
  tan.map = new T.CanvasTexture(masonry)
  tan.map.colorSpace = T.SRGBColorSpace
  tan.map.wrapS = tan.map.wrapT = T.RepeatWrapping
  tan.map.anisotropy = 8
  tan.normalMap = m.stone.normalMap
  tan.normalScale.setScalar(0.23)
  const glazing = material(0x8297a0, '', 0.149, 0.42)
  glazing.envMapIntensity = 1.39
  const bulbs = material(0xfffce4, '', 0.14)
  bulbs.emissiveNode = materialColor.rgb.mul(1.34)
  // A plane generator for rail infill, the tall ball net on the west side and
  // perimeter chain link. These share a mipmapped tile rather than many rods.
  const tile = document.createElement('canvas')
  tile.width = tile.height = 128
  const ctx = tile.getContext('2d')!
  ctx.strokeStyle = '#282632'
  ctx.lineWidth = 2.5
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath()
    ctx.moveTo(i * 64, 0)
    ctx.lineTo(i * 64 + 128, 128)
    ctx.moveTo((i + 2) * 64, 0)
    ctx.lineTo((i + 2) * 64 - 128, 128)
    ctx.stroke()
  }
  const links = material(0x9a9a99, '', 0.71, 0.29)
  links.map = new T.CanvasTexture(tile)
  links.map.colorSpace = T.SRGBColorSpace
  links.map.wrapS = links.map.wrapT = T.RepeatWrapping
  links.alphaTest = 0.31
  links.side = T.DoubleSide
  function fence(ax: number, az: number, bx: number, bz: number, h: number, y = 0, post = 2.7) {
    const dx = bx - ax,
      dz = bz - az,
      w = Math.hypot(dx, dz),
      n = Math.ceil(w / post)
    const mesh = new T.PlaneGeometry(w, h).rotateY(-Math.atan2(dz, dx))
    const uv = mesh.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w * 4, uv.getY(i) * h * 4)
    add(mesh, links, [(ax + bx) / 2, y + h / 2, (az + bz) / 2], 1, 1, false)
    for (let i = 0; i <= n; i++)
      box(
        m.iron,
        ax + (dx * i) / n,
        y + h * 0.5,
        az + (dz * i) / n,
        h > 4 ? 0.121 : 0.06,
        h,
        h > 4 ? 0.121 : 0.06,
      )
    for (const t of [y + 0.05, y + h]) rail(m.iron, [ax, t, az], [bx, t, bz], 0.035, 0.035, 6)
  }

  // Each bank uses its own local tangent and inward normal. The same tread
  // transform supports the risers, extruded aluminum benches and seated fans.
  function bank(cx: number, cz: number, yaw: number, width: number, rows: number, main = false) {
    const u = Math.cos(yaw),
      v = Math.sin(yaw)
    const p = (x: number, y: number, d: number): Point => [cx + x * u - d * v, y, cz - x * v - d * u]
    const rise = main ? 0.304 : 0.291,
      run = main ? 0.668 : 0.682
    const b = (mat: Mat, x: number, y: number, d: number, w: number, h: number, length: number, t = 1) =>
      box(mat, ...p(x, y, d), w, h, length, 0, t, yaw)
    const aisle = main ? 1.42 : 1.05
    const lanes = main ? [-48.7, -29.19, -9.73, 9.73, 29.19, 48.7] : [0]
    const divisions = [-width / 2, ...lanes, width / 2]
    const base = main ? 0.167 : 0.438
    const elev = (j: number) => base + (j + 1) * rise
    for (let j = 0; j < rows; j++) {
      const h = elev(j),
        d = (j + 0.5) * run
      if (main) {
        b(m.cast, 0, h * 0.5 - 0.05, d, width, h + 0.1, run + 0.005, 0.731 + rng() * 0.066)
      } else {
        b(aluminum, 0, h - 0.064, d, width, 0.112, run, 0.839)
        b(aluminum, 0, h - 0.193, d + run * 0.46, width, 0.259, 0.064, 0.552)
      }
      for (let i = 1; i < divisions.length; i++) {
        const l = divisions[i - 1] + (i === 1 ? 0.213 : aisle * 0.5)
        const r = divisions[i] - (i === divisions.length - 1 ? 0.213 : aisle * 0.5)
        if (main && j >= 7 && Math.abs((l + r) / 2) < 10) continue
        const w = r - l,
          x = (r + l) * 0.5
        b(aluminum, x, h + 0.407, d + 0.129, w, 0.076, 0.291, 0.961)
        b(m.iron, x, h + 0.363, d + 0.16, w, 0.064, 0.177, 0.634)
        const n = Math.floor(w / 0.459)
        for (let k = 0; k < n; k++) {
          if (rng() < 0.058) continue
          fans.place(
            ...p(l + ((k + 0.5) * w) / n, h + 0.468, d + 0.124 + (rng() - 0.5) * 0.073),
            yaw,
            0.87 + rng() * 0.18,
            true,
          )
        }
        const legs = Math.max(2, Math.ceil(w / 3.24))
        for (let k = 0; k < legs; k++)
          b(aluminum, l + ((k + 0.5) * w) / legs, h + 0.188, d + 0.133, 0.082, 0.372, 0.162, 0.741)
      }
      for (const x of lanes) {
        b(main ? m.cast : aluminum, x, h + 0.074, d + 0.165, aisle, 0.148, run * 0.506, 0.774)
      }
    }
    // Center-line stair handrails with accessible breaks and end guardrails.
    for (const x of [...lanes, -width * 0.5, width * 0.5]) {
      const outside = Math.abs(x) > width * 0.5 - 0.2
      const stop = rows - 1
      for (let j = 0; j < stop; j += outside ? stop : 5) {
        const end = Math.min(stop, j + (outside ? stop : 3))
        if (end <= j) continue
        const high = outside ? 1.19 : 0.896
        const a = p(x, elev(j) + high, (j + 0.5) * run),
          b = p(x, elev(end) + high, (end + 0.5) * run)
        rail(outside ? m.iron : aluminum, a, b, 0.032, 0.032, 6)
        if (outside)
          rail(
            m.iron,
            p(x, elev(j) + 0.53, (j + 0.5) * run),
            p(x, elev(end) + 0.53, (end + 0.5) * run),
            0.027,
            0.027,
            5,
          )
        for (let i = j; i <= end; i += outside ? 2 : 3) {
          rail(
            outside ? m.iron : aluminum,
            p(x, elev(i) - 0.025, (i + 0.5) * run),
            p(x, elev(i) + high, (i + 0.5) * run),
            0.03,
            0.03,
            6,
          )
        }
      }
    }
    const back = rows * run,
      a = p(-width / 2, 0, back),
      e = p(width / 2, 0, back)
    fence(a[0], a[2], e[0], e[2], 1.17, elev(rows - 1))
    if (!main) {
      const count = Math.ceil(width / 2.24)
      for (let i = 0; i <= count; i++) {
        const x = -width * 0.5 + (width * i) / count
        const h = elev(rows - 1)
        b(m.iron, x, h * 0.5, back - 0.13, 0.079, h, 0.077)
        rail(aluminum, p(x, 0.22, 0.03), p(x, h - 0.2, back - 0.13), 0.097, 0.097, 5)
        if (i < count)
          rail(aluminum, p(x, 0.08, back - 0.13), p(x + width / count, h - 0.13, back - 0.13), 0.04, 0.04, 5)
      }
    }
  }
  bank(0, 54.9, pi, 108.06, 24, true)
  for (const side of [-1, 1]) {
    bank(side * 39.91, -56.91, 0, 17.54, 22)
    // Short event stands tangent to the north-west and north-east bends.
    bank(side * 69.8, -45.73, -side * 0.579, 11.72, 12)
  }
  // North-facing concrete and tan masonry press box. The lower concrete base
  // passes through the center steps behind row seven.
  box(tan, 0, 5.65, 65.42, 17.979, 11.53, 11.061)
  box(tan, 0, 7.22, 67.275, 20.72, 8.368, 7.39)
  for (const s of [-1, 1]) {
    box(tan, s * 11.941, 5.91, 69.933, 3.634, 12.02, 5.036)
    for (let j = 0; j < 7; j++) box(aluminum, 13.786 * s, 9.739 + j * 0.085, 69.8, 0.1, 0.035, 1.144)
    for (const y of [8.972, 10.372, 11.721]) box(m.cast, s * 11.9, y, 69.938, 3.784, 0.067, 5.116, 0, 0.758)
  }
  // The awning shadows the top of each pane. Small changes in pane tint
  // and orientation keep the long strip of glass from reading as one panel.
  for (let j = 0; j < 12; j++) {
    const x = (j - 5.5) * 1.498
    const tint = 0.77 + stoneTint() * 0.24
    box(glazing, x, 8.157, 59.88, 1.499, 2.443, 0.128, 0, tint, (stoneTint() - 0.5) * 0.025)
    box(glazing, x, 9.587, 59.88, 1.499, 0.445, 0.128, 0, 0.56 * tint)
    if (j % 4 === 0) box(m.iron, x, 7.183, 59.791, 0.507, 0.316, 0.041)
  }
  box(m.iron, 0, 9.443, 59.759, 18.22, 0.089, 0.122)
  for (let i = -6; i <= 6; i++) {
    box(m.iron, i * 1.498, 8.354, 59.778, 0.076, 2.885, 0.098)
    box(m.iron, i * 1.498, 7.113, 59.739, 0.225, 0.127, 0.176)
  }
  for (const s of [-1, 1]) {
    box(glazing, s * 9.032, 8.352, 61.714, 0.176, 2.819, 3.673)
    for (let j = 0; j < 4; j++) box(m.iron, s * 9.104, 8.319, 59.852 + j * 1.252, 0.098, 2.873, 0.096)
  }
  box(m.iron, 0, 6.948, 59.814, 18.268, 0.137, 0.33)
  box(tan, 0, 10.973, 61.878, 18.134, 2.415, 4.212)
  box(m.cast, 0, 12.216, 65.292, 18.428, 0.151, 11.317)
  for (let i = 0; i < 4; i++) box(tan, 0, 3.101 + i * 0.901, 59.861, 17.973, 0.043, 0.12, 0, 0.654)
  sign(panels.press, [0, 11.427, 59.748], 17.038, 0.923, pi)
  box(red, 0, 10.132, 59.135, 18.301, 0.194, 1.595)
  const awning = new T.BoxGeometry(18.32, 0.052, 1.679).rotateX(-0.321)
  add(awning, red, [0, 10.429, 59.097])
  for (let i = -10; i <= 10; i++) box(aluminum, i * 0.871, 10.026, 59.082, 0.033, 0.032, 1.531)
  sign(panels.shade, [0, 10.129, 58.319], 7.109, 0.25, pi)
  for (const x of [-8.65, 0, 8.65]) {
    rail(m.iron, [x, 12.295, 59.846], [x, 12.524, 59.512], 0.026)
    box(aluminum, x, 12.503, 59.467, 0.247, 0.153, 0.212)
    box(bulbs, x, 12.397, 59.461, 0.193, 0.051, 0.129)
  }
  // Folding camera platforms and the white roofs visible in the race photos.
  function tent(cx: number, y: number, cz: number, w: number, d: number) {
    const slope = Math.atan(1.52 / w)
    for (const s of [-1, 1]) {
      const g = new T.BoxGeometry(Math.hypot(w / 2, 0.76), 0.063, d).rotateZ(-s * slope)
      add(g, m.white, [cx + s * w * 0.25, y + 2.428, cz], 1.317)
      box(m.white, cx + s * w * 0.5, y + 1.962, cz, 0.074, 0.184, d)
      for (const f of [-1, 1])
        rail(
          aluminum,
          [cx + s * w * 0.46, y, cz + f * d * 0.46],
          [cx + s * w * 0.46, y + 2.128, cz + f * d * 0.46],
          0.04,
        )
    }
  }
  for (const x of [-6.31, -0.446, 5.492]) {
    tent(x, 12.29, 62.27, 4.079, 3.878)
    for (let j = -1; j <= 1; j++) {
      box(m.iron, x + j * 1.086, 12.801, 61.736, 0.815, 0.937, 0.647)
      fans.place(x + j * 1.086, 13.256, 61.634, pi, 0.654, false)
    }
    for (const s of [-1, 1])
      rail(m.iron, [x + 0.561 + s * 0.411, 12.307, 60.477], [x + 0.561, 13.789, 60.477], 0.036)
    box(m.iron, x + 0.561, 13.907, 60.404, 0.319, 0.242, 0.523)
    rail(m.iron, [x + 0.561, 13.907, 60.197], [x + 0.561, 13.907, 59.922], 0.077, 0.105)
  }
  fence(-9.067, 59.861, 9.067, 59.861, 0.942, 12.294)
  fence(-9.067, 70.858, 9.067, 70.858, 1.085, 12.294)

  // North Tardy Center with recessed glass, field-facing terrace, stairs,
  // outlying team rooms, service doors and windows along the rear access drive.
  box(tan, 0, 5.338, -68.312, 27.837, 10.738, 15.835)
  box(m.cast, 0, 10.781, -68.542, 28.067, 0.187, 16.473)
  box(tan, 0, 2.057, -58.845, 17.274, 4.153, 2.964)
  box(m.iron, 0, 4.279, -58.765, 17.62, 0.26, 3.736)
  box(m.cast, 0, 10.229, -58.604, 17.976, 0.929, 3.826)
  for (let j = -6; j <= 6; j++) {
    box(glazing, j * 1.269, 6.784, -60.192, 1.211, 4.64, 0.173, 0, 0.701 + (j % 3) * 0.057)
    box(m.iron, j * 1.269 - 0.621, 6.784, -60.111, 0.067, 4.659, 0.241)
    box(m.iron, j * 1.269, 8.219, -60.031, 1.302, 0.083, 0.148)
  }
  fence(-8.674, -57.049, 8.674, -57.049, 1.131, 4.39)
  sign(panels.club, [0, 4.909, -56.979], 11.93, 1.096)
  box(m.iron, 0, 5.086, -58.04, 16.434, 0.132, 0.421)
  for (let j = -5; j <= 5; j++) box(aluminum, j * 1.553, 4.733, -58.062, 0.088, 0.673, 0.243)
  for (let i = -9; i <= 9; i++) fans.place(i * 0.844, 5.192, -58.042, 0, 0.711, false)
  box(aluminum, 0, 9.488, -60.093, 17.401, 0.919, 0.393)
  for (const s of [-1, 1]) {
    box(tan, s * 11.132, 5.221, -59.831, 4.764, 10.481, 3.722)
    box(m.cast, s * 11.131, 10.516, -59.839, 4.881, 0.147, 3.817)
    box(glazing, s * 11.133, 6.596, -57.889, 2.551, 2.941, 0.219)
    for (let j = -1; j <= 1; j++) box(m.iron, s * 11.133 + j * 1.261, 6.596, -57.749, 0.083, 3.061, 0.124)
    box(m.cast, s * 11.133, 5.109, -57.846, 2.941, 0.165, 0.34)
    box(tan, s * 17.468, 3.193, -63.81, 8.59, 6.484, 11.698)
    box(m.cast, s * 17.463, 6.44, -63.776, 8.846, 0.198, 11.932)
    tent(s * 17.513, 6.561, -61.877, 6.519, 4.754)
    for (let j = 0; j < 4; j++) {
      const x = s * (17.513 + 0.778 * (j - 1.5))
      const g = new T.BoxGeometry(0.716, 0.068, 4.787).rotateZ(-Math.sign(j - 1.5) * Math.atan(1.52 / 6.519))
      add(g, red, [x, 9.422 - Math.abs(x - s * 17.513) * 0.233, -61.877])
    }
    for (const x of [3.27, 6.56, 11.087, 15.316, 19.379]) {
      const z = x < 7 ? -57.255 : x < 12 ? -57.897 : -57.88
      box(m.cast, s * x, 1.429, z, 2.528, 2.884, 0.224)
      box(m.iron, s * x, 1.352, z + 0.117, 2.223, 2.695, 0.122)
      for (const k of [-1, 1]) {
        box(m.pane, s * x + k * 0.557, 1.742, z + 0.19, 0.949, 1.642, 0.125)
        box(aluminum, s * x + k * 0.542, 1.223, z + 0.269, 0.886, 0.049, 0.068)
      }
    }
    for (const y of [2.128, 7.229])
      for (let j = 0; j < 6; j++) {
        box(m.pane, s * (1.57 + 2.001 * j), y, -76.292, 1.89, 2.259, 0.134)
        box(m.cast, s * (1.57 + 2.001 * j), y - 1.174, -76.312, 2.01, 0.129, 0.337)
      }
    sign(panels.team, [s * 39.916, 1.071, -56.725], 3.319, 2.124)
    // The wings facing the training rooms are intentionally separated from the stands.
    for (let j = 0; j < 6; j++) box(m.lamp, s * (16.516 + j * 0.616), 6.746, -67.629, 0.551, 0.676, 1.167)
  }
  box(m.iron, 0, 7.031, -76.476, 8.222, 2.87, 0.288)
  sign(panels.soccer, [0, 7.071, -76.663], 8.03, 1.071, pi)
  box(m.cast, 0, 11.119, -72.532, 19.561, 0.761, 3.515)
  for (let j = 0; j < 7; j++) box(m.lamp, -7.3 + 2.375 * j, 11.832, -72.448, 1.929, 0.835, 2.147)

  // Southeast scoreboard and the eight freestanding men's soccer honors.
  const display = raceDisplay()
  const yaw = -pi + 0.603
  const score = (u: number, y: number, v = 0): Point => [
    67.103 + u * Math.cos(yaw) + v * Math.sin(yaw),
    y,
    53.68 - u * Math.sin(yaw) + v * Math.cos(yaw),
  ]
  const slab = (mat: Mat, x: number, y: number, z: number, w: number, h: number, d: number) =>
    box(mat, ...score(x, y, z), w, h, d, 0, 1, yaw)
  for (const x of [-5.53, 0, 5.53]) {
    slab(m.cast, x, 0.361, 0, 1.451, 1.081, 1.176)
    slab(red, x, 3.871, 0, 0.431, 6.487, 0.491)
    slab(red, x, 1.101, 0, 1.182, 0.442, 0.871)
  }
  slab(red, 0, 9.04, 0, 15.928, 8.167, 0.792)
  slab(m.iron, 0, 9.114, 0.409, 15.735, 7.981, 0.074)
  sign(panels.video, score(0, 9.11, 0.464), 15.688, 7.853, yaw, 1.29)
  display.face(score(-0.03, 5.759, 0.481), 5.03, 0.93, yaw, false)
  slab(red, 0, 14.495, 0, 3.987, 2.723, 0.459)
  sign(panels.mark, score(0, 14.496, 0.241), 3.881, 2.59, yaw)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const x = s * (1.991 + i * 0.973)
      const h = 15.089 - 0.221 * i
      rail(red, score(x, h), score(x + s * 0.973, h - 0.221), 0.087)
      rail(red, score(x, h), score(x, 13.051), 0.055)
      rail(red, score(x, 13.086), score(x + s * 0.973, h - 0.221), 0.055)
    }
    sign(
      s < 0 ? panels.title : panels.subtitle,
      score(s * 4.31, 14.087, 0.279),
      s < 0 ? 3.933 : 3.037,
      1.52,
      yaw,
      1.731,
    )
  }
  for (let i = 0; i < years.length; i++) {
    const x = i < 5 ? -10.734 - (4 - i) * 2.847 : 10.734 + (i - 5) * 2.847
    const t = x * 0.014
    const [cx, , cz] = score(x, 0, -Math.abs(x) * 0.106)
    const a = yaw - t
    const q = (h: number, d: number): Point => [cx + d * Math.sin(a), h, cz + d * Math.cos(a)]
    box(m.iron, cx, 2.612, cz, 0.147, 5.86, 0.128, 0, 1, a)
    box(red, ...q(3.969, 0.063), 2.262, 4.543, 0.13, 0, 1, a)
    sign(panels.winners[i], q(3.969, 0.141), 2.213, 4.452, a)
  }
  // Lap counters' risers and cards near the mid-point of the southeast curve.
  for (const s of [-1, 1]) {
    const a = s < 0 ? -2.404 : pi
    const xy = (u: number, y: number, v: number): Point => [
      (s < 0 ? 77.49 : 51.231) + u * Math.cos(a) + v * Math.sin(a),
      y,
      (s < 0 ? 37.59 : 53.173) - u * Math.sin(a) + v * Math.cos(a),
    ]
    const plank = (mat: Mat, x: number, y: number, z: number, w: number, h: number, d: number) =>
      box(mat, ...xy(x, y, z), w, h, d, 0, 1, a)
    plank(m.iron, 0, 2.531, 0, 6.828, 0.16, 2.168)
    for (const i of [-1, 1]) {
      for (const z of [-0.936, 0.978]) plank(m.iron, i * 3.311, 1.825, z, 0.093, 3.783, 0.117)
      plank(m.iron, 0, 3.654, i * 0.997, 6.816, 0.079, 0.078)
    }
    for (let j = 0; j < 25; j++) plank(m.iron, (j - 12) * 0.271, 3.112, 0.976, 0.039, 1.054, 0.046)
    for (let j = 0; j < 5; j++) {
      const x = (j - 2) * 1.236
      plank(m.white, x, 3.281, 1.036, 1.122, 0.587, 0.089)
      display.face(xy(x, 3.29, 1.09), 1.082, 0.487, a, true)
      plank(m.iron, x, 2.886, 0.322, 0.341, 0.584, 0.391)
      fans.place(...xy(x, 3.262, 0.322), a, 1, false)
    }
  }
  // Musco towers. North center also carries a communications rack. The warm
  // faces are luminous but don't add expensive per-pixel lights outdoors.
  function tower(x: number, z: number, h: number, middle = false) {
    const a = Math.atan2(-x * 0.391, -z)
    const p = (u: number, y: number, v: number): Point => [
      x + u * Math.cos(a) + v * Math.sin(a),
      y,
      z - u * Math.sin(a) + v * Math.cos(a),
    ]
    rail(m.cast, [x, -0.295, z], [x, 2.116, z], 0.54, 0.439, 12)
    rail(aluminum, [x, 2.116, z], [x, h + 0.885, z], 0.377, 0.136, 12, 0.772)
    for (const y of [9, 17, 24]) rail(m.iron, [x, y, z], [x, y + 0.064, z], 0.313, 0.313)
    box(aluminum, ...p(0, h - 0.963, -0.521), 4.756, 0.084, 0.759, 0, 1, a)
    for (let j = 0; j < 3; j++) {
      const y = h + (j - 1) * 0.595
      const n = middle ? 4 : 6
      box(aluminum, ...p(0, y, 0.164), n * 0.701, 0.117, 0.118, 0, 1, a)
      for (let i = 0; i < n; i++) {
        const u = (i - (n - 1) * 0.5) * 0.698
        const q = p(u, y + 0.066, 0.213),
          r = p(u, y - 0.071, 0.592),
          t = p(u, y - 0.092, 0.629)
        rail(aluminum, q, r, 0.146, 0.275, 8, 0.86)
        rail(bulbs, r, t, 0.231, 0.231, 8, 0.8 + rng() * 0.229)
      }
    }
    if (middle) {
      for (let i = 0; i < 5; i++) {
        const t = (i * 2 * pi) / 5
        const X = x + Math.cos(t) * 1.051,
          Z = z + Math.sin(t) * 1.051
        box(m.lamp, X, h - 4.451, Z, 0.532, 1.766, 0.173, 0, 0.93, -t)
        rail(m.iron, [x, h - 4.51, z], [X, h - 4.51, Z], 0.053)
      }
    }
  }
  for (const side of [-1, 1]) {
    tower(side * 61.358, -69.91, 25.734)
    tower(side * 60.28, 62.22, 25.518)
  }
  tower(0.254, -84.921, 26.941, true)
  tower(2.084, 69.07, 26.671, true)
  // South entry plaza. The gatehouse is on the axial walk from 17th Street.
  box(m.cast, 0, -0.118, 76.89, 29.141, 0.198, 12.16)
  box(m.cast, 0, -0.117, 91.11, 9.704, 0.211, 21.413)
  box(tan, 0, 2.354, 73.051, 19.912, 4.791, 4.327)
  box(m.cast, 0, 4.887, 73.059, 20.312, 0.198, 4.812)
  box(m.iron, 0, 5.035, 73.046, 20.363, 0.124, 4.931)
  for (let j = -4; j <= 4; j++) {
    const x = j * 2.147
    box(m.cast, x, 2.063, 75.243, 2.125, 3.569, 0.186)
    box(m.iron, x, 2.108, 75.334, 1.917, 3.166, 0.087)
    box(glazing, x, 2.209, 75.422, 1.701, 2.877, 0.112)
    box(m.iron, x, 2.971, 75.51, 1.776, 0.084, 0.123)
    box(m.iron, x, 2.017, 75.51, 0.079, 3.264, 0.13)
    box(aluminum, x, 1.297, 75.594, 1.745, 0.056, 0.084)
  }
  box(red, 0, 4.311, 75.396, 18.787, 1.218, 0.169)
  sign(panels.entry, [0, 4.307, 75.51], 13.118, 1.144)
  box(tan, 0.017, 2.149, 77.162, 6.344, 4.507, 4.317)
  box(m.cast, 0, 4.411, 77.151, 6.661, 0.156, 4.571)
  for (const s of [-1, 1]) {
    const g = new T.BoxGeometry(3.869, 0.136, 5.161).rotateZ(-s * 0.401)
    add(g, m.roof, [s * 1.748, 5.188, 77.159])
    for (let i = 0; i < 13; i++)
      rail(
        red,
        [i * s * 0.273, 5.986 - 0.116 * i, 74.55],
        [i * s * 0.273, 5.986 - 0.116 * i, 79.737],
        0.029,
        0.029,
        5,
      )
    box(tan, s * 2.91, 2.331, 79.479, 0.622, 4.668, 0.561)
  }
  const shape = new T.Shape()
  shape.moveTo(-3.415, 4.438)
  shape.lineTo(0, 5.887)
  shape.lineTo(3.415, 4.438)
  shape.closePath()
  add(new T.ExtrudeGeometry(shape, { depth: 0.111, bevelEnabled: false }), tan, [0, 0, 79.482])
  sign(panels.tickets, [0, 3.824, 79.396], 3.712, 0.932)
  for (let i = -1; i <= 1; i++) {
    const x = i * 1.579
    box(m.iron, x, 2.179, 79.39, 1.526, 1.975, 0.127)
    box(glazing, x, 2.19, 79.473, 1.372, 1.818, 0.081)
    box(m.cast, x, 1.157, 79.638, 1.556, 0.117, 0.622)
    rail(m.iron, [x, 1.965, 79.543], [x, 1.965, 79.584], 0.102)
  }
  for (const s of [-1, 1]) {
    const a = s * 0.299
    box(m.iron, s * 4.175, 1.743, 86.189, 8.767, 3.512, 0.48, 0, 1, -a)
    box(red, s * 4.175, 1.778, 86.446, 8.695, 2.627, 0.087, 0, 1, -a)
    sign(s < 0 ? panels.entry : panels.soccer, [s * 4.061, 1.779, 86.524], 7.635, 1.226, -a)
    for (const x of [11.83, 14.851]) {
      box(tan, s * x, 1.857, 77.473, 0.647, 3.717, 0.776)
      box(m.cast, s * x, 3.714, 77.477, 0.832, 0.153, 0.901)
      box(red, s * x, 2.478, 77.874, 0.523, 0.881, 0.064)
    }
    for (let j = 0; j < 4; j++) box(m.iron, s * 12.55, 1.91 - j * 0.534, 77.473, 2.918, 0.066, 0.066)
  }
  // Perimeter and west-end soccer catch net. Leave the north corners and
  // southwest service lane open at x = ±61 m so the routes reach the track.
  for (const side of [-1, 1]) {
    fence(0, -81.49, side * 57.17, -81.49, 2.062)
    fence(side * 64.86, -81.49, side * 75.919, -81.49, 2.062)
    fence(side * 75.919, -81.49, side * 98.174, -38.16, 2.062)
    fence(side * 98.174, -38.16, side * 98.174, 33.584, 2.062)
    fence(side * 14.819, 77.473, side * 56.31, 77.473, 2.261)
    fence(side * 10.898, 77.473, side * 10.898, 71.741, 2.261)
  }
  fence(-64.819, 77.473, -76.186, 72.136, 2.261)
  fence(-76.186, 72.136, -98.174, 33.584, 2.261)
  fence(56.31, 77.473, 80.769, 62.114, 2.261)
  fence(80.769, 62.114, 98.174, 33.584, 2.261)
  fence(-93.712, -30.055, -93.712, 30.055, 11.704, 0, 6.43)
  // Eight low boards follow the arc behind the east goal.
  for (let i = 0; i < 8; i++) {
    const a = (i - 3.5) * 0.124
    const x = 39.6 + 54.66 * Math.cos(a),
      z = 54.66 * Math.sin(a)
    box(red, x, 1.054, z, 6.727, 1.817, 0.084, 0, 1, -pi / 2 - a)
    sign(panels.soccer, [x - 0.079 * Math.cos(a), 1.078, z - 0.079 * Math.sin(a)], 6.661, 0.871, -pi / 2 - a)
  }
  const spectators = fans.finish()
  const grass = infield(group)
  return (dt: number, camera?: T.PerspectiveCamera, ride?: Sprint) => {
    display.draw(ride)
    spectators(dt, camera)
    grass(camera)
  }
}
