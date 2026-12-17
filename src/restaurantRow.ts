import * as T from 'three/webgpu'
import { add, m, material, rail, type Mat } from './builder'
import { lettering } from './lettering'
import { facade, glassPane, type Wall } from './walnutFronts'
import { spray, vegetation } from './canopy'
import { level } from './site'
import { fourth } from './fourthSites'

// Visual references: Visit Bloomington's Little Tibet and Siam House galleries,
// street-facing restaurant photographs and the city's Restaurant Row design guide.
// Artwork is drawn locally. No photographs are served by the client.
const pi = Math.PI
const slate = material(0x44434a, 'concrete'),
  cedar = material(0xa56439, 'concrete')
const red = material(0xb43323),
  green = material(0x14564c),
  gold = material(0xf5b734)
const blue = material(0x3269aa),
  sand = material(0xf1e3c9)
const colors = [blue, sand, red, green, gold]
function patio(f: Wall, u: number, d: number, shade: Mat) {
  const post = (a: number, b: number, h: number, r: number, mat: Mat) =>
    rail(mat, f.at(a, 0, b), f.at(a, h, b), r)
  post(u, d, 2.57, 0.024, m.iron)
  add(new T.CylinderGeometry(0.055, 1.21, 0.45, 10), shade, f.at(u, 2.34, d))
  add(new T.CylinderGeometry(1.21, 1.21, 0.115, 10, 1, true), shade, f.at(u, 2.06, d))
  post(u, d, 0.78, 0.067, m.iron)
  rail(cedar, f.at(u, 0.78, d), f.at(u, 0.85, d), 0.594, 0.594, 24)
  for (const side of [-1, 1]) {
    const a = u + 0.86 * side
    f.block(cedar, a, 0.49, d, 0.46, 0.065, 0.46)
    for (const i of [-1, 1]) {
      for (const j of [-1, 1]) post(a + 0.19 * i, d + 0.19 * j, 0.49, 0.021, m.iron)
      post(a + 0.21 * side, d + 0.19 * i, 0.94, 0.021, m.iron)
    }
    for (let i = 0; i < 3; i++) f.block(cedar, a + 0.21 * side, 0.7 + i * 0.1, d, 0.044, 0.068, 0.439)
  }
}
function roof(f: Wall, angle: number, w: number, h: number, r: number, depth: number, wall: Mat) {
  const shape = new T.Shape()
  shape.moveTo(-w / 2, 0)
  shape.lineTo(w / 2, 0)
  shape.lineTo(0, r)
  shape.closePath()
  const g = new T.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false }).rotateY(angle)
  add(g.clone(), wall, f.at(0, h, 0.11))
  add(g.clone().rotateY(pi), wall, f.at(0, h, -depth))
  const slope = Math.atan2(r, w / 2),
    length = Math.hypot(w / 2, r) + 0.48
  for (const s of [-1, 1]) {
    const a = -s * slope
    const panel = (mat: Mat, d: number, b: number, t: number, y: number) => {
      const geo = new T.BoxGeometry(length, b, t).rotateZ(a).rotateY(angle)
      add(geo, mat, f.at(s * (w / 4 + 0.18), h + r / 2 + y, d), 1, 2.1)
    }
    panel(slate, -depth / 2, 0.14, depth + 1.54, -0.03)
    panel(m.white, 0.79, 0.22, 0.09, -0.065)
    panel(m.iron, 0.85, 0.074, 0.06, 0.023)
    f.block(m.iron, s * (w / 2 + 0.34), h - 0.16, -depth / 2, 0.13, 0.16, depth + 1.6)
  }
  f.block(slate, 0, h + r + 0.08, -depth / 2, 0.22, 0.13, depth + 1.5)
}
export function restaurantRow(root: T.Group) {
  root.name = 'Fourth Street · Restaurant Row'
  const print = lettering(),
    glass = glassPane()
  const shrubs = new T.InstancedMesh(spray(true), vegetation(true), fourth.length * 2 * 24)
  const shoot = new T.Object3D()
  let nShrubs = 0
  for (const s of fourth) {
    const { x, z, w, depth, eave: h, rise, id } = s
    const angle = s.number % 2 ? 0 : pi
    const f = facade(print, glass, x, z, angle)
    const tibet = id === 'LITTLETIBET',
      dats = id === 'DATS',
      siam = id === 'SIAMHOUSE',
      thai = id === 'BLOOMINGTHAI'
    const garden = id === 'INDIAGARDEN',
      taste = id === 'TASTEOFINDIA'
    const trim = tibet ? green : dats || siam || thai ? sand : garden ? red : cedar
    const wall = material(s.paint)
    wall.normalMap = m.cast.normalMap
    wall.normalScale.setScalar(0.34)
    // Fill the setbacks behind the porch face, avoiding overlapping GIS trim.
    const thick = thai ? 3.7 : garden ? 4.3 : id === 'KOREA' ? 2.7 : 0.5
    f.block(wall, 0, h / 2 - 0.31, 0.09 - thick / 2, w, h + 0.62, thick)
    f.block(m.stone, 0, -0.13, 0.16, w + 0.06, 1.13, 0.22)
    if (!taste && !garden) {
      for (let j = 0.52; j < h; j += 0.174)
        f.block(wall, 0, j, 0.122, w, 0.167, 0.078, 0.92 + 0.075 * Math.sin(j * 8), 0.123)
      roof(f, angle, w, h, rise, depth, wall)
    } else {
      f.block(trim, 0, h, 0.12, w + 0.29, 0.34, 0.55)
      f.block(m.white, 0, h + 0.22, 0.12, w + 0.31, 0.11, 0.58)
    }
    const door = dats ? -0.92 : siam ? -0.75 : thai ? 1.55 : id === 'KIMU' ? -1.65 : 0
    const apron = taste ? 1.56 : thai ? 1.72 : 2.05
    // Short concrete garden walks follow the slope to the public sidewalk.
    const len = Math.abs(z - 109.5) - 6.4
    const [endX, , endZ] = f.at(door, 0, len)
    const drop = level(endX, endZ) - level(x, z)
    f.block(
      m.paving,
      door,
      drop / 2 - 0.039,
      len / 2,
      1.92,
      0.14,
      Math.hypot(len, drop),
      1,
      -Math.atan2(drop, len),
    )
    f.block(m.cast, 0, -0.046, 2.07, w + 0.16, 0.196, 4.35)
    for (const side of [-1, 1]) {
      const u = side * (w / 2 - 0.46)
      f.block(tibet ? m.stone : cedar, u, 0.145, 3.12, 0.62, 0.47, 1.84)
      f.block(m.earth, u, 0.39, 3.12, 0.57, 0.035, 1.77)
      for (let j = 0; j < 24; j++) {
        shoot.position.set(...f.at(u + 0.2 * Math.sin(j * 2.4), 0.4, 2.32 + j * 0.069))
        shoot.rotation.set(0.35 * Math.sin(j), j * 2.4, 0.39 * Math.cos(j * 0.8))
        shoot.scale.setScalar(0.46 + 0.19 * Math.sin(j * 2 + s.number))
        shoot.updateMatrix()
        shrubs.setMatrixAt(nShrubs, shoot.matrix)
        shrubs.setColorAt(
          nShrubs++,
          new T.Color().setHSL(0.19 + 0.035 * Math.cos(j), 0.53, 0.23 + 0.07 * Math.sin(j)),
        )
      }
    }
    f.block(tibet ? m.stone : cedar, 0, 0.234, apron / 2, w, 0.32, apron)
    for (let i = 0; i < 3; i++)
      f.block(m.cast, door, 0.06 + i * 0.063, apron + 0.66 - i * 0.26, 1.91, 0.126 + i * 0.126, 0.31)
    f.door(door, 0.389, 1.47, 0.25, trim)
    f.text(String(s.number), door, 2.98, 0.378, 0.49, 0.195, '#251e19', '#ffe9b6')
    f.text('OPEN', door - 0.36, 1.81, 0.38, 0.47, 0.17, '#291c25', '#ffa583')
    for (const side of [-1, 1]) {
      const span = w / 2 - side * door - 1.6
      const u = door + side * (1.24 + span / 2)
      f.block(trim, side * (w / 2 - 0.08), h / 2, 0.198, 0.16, h, 0.14)
      f.block(trim, u, 1.94, 0.25, span + 0.16, 1.96, 0.12)
      f.windowBay(u, 1.03, span, 1.79, Math.ceil(span / 1.1), 0.338)
      if (garden) {
        const arch = new T.RingGeometry(span / 2 - 0.11, span / 2 + 0.02, 28, 1, 0, pi)
          .scale(1, 0.39, 1)
          .rotateY(angle)
        add(arch, red, f.at(u, 2.83, 0.49))
      }
      const end = side * (w / 2 - 0.23),
        start = door + side * 1.06
      f.block(tibet ? m.stone : trim, end, 1.84, apron - 0.18, 0.19, 3.29, 0.19)
      if (tibet) f.block(m.stone, end, 0.86, apron - 0.18, 0.52, 1.38, 0.5)
      for (const y of [0.52, 1.29])
        f.block(trim, (end + start) / 2, y, apron - 0.18, Math.abs(end - start) + 0.09, 0.078, 0.095)
      const n = Math.ceil(Math.abs(end - start) / 0.18)
      for (let i = 0; i <= n; i++)
        f.block(
          siam ? sand : m.iron,
          start + ((end - start) * i) / n,
          0.9,
          apron - 0.18,
          siam ? 0.084 : 0.029,
          0.75,
          0.045,
        )
      rail(m.iron, f.at(door + side * 0.86, 1.27, apron), f.at(door + side * 0.86, 0.93, apron + 0.82), 0.028)
      f.block(m.iron, door + side * 0.86, 0.52, apron + 0.82, 0.045, 0.87, 0.045)
    }
    if (h > 4.85 || siam || tibet) {
      const y = h > 4.85 ? 3.99 : h + 0.28
      for (const side of [-1, 1]) f.windowBay(side * 1.04, y, 1.76, 1.06, 2, h > 4.85 ? 0.26 : 0.31)
    }
    if (dats || thai) {
      const seal = new T.CircleGeometry(0.49, 36).rotateY(angle)
      add(seal, dats ? red : gold, f.at(0, h + 0.8, 0.29))
      if (thai) f.text('BT', 0, h + 0.8, 0.312, 0.59, 0.38, '#f6bd3b', '#5f2421', 'bold italic 88px Georgia')
    }
    if (id === 'KOREA') {
      for (const side of [-1, 1]) f.windowBay(side * 4.44, 3.98, 1.58, 1.28, 2, 0.27)
    }
    if (siam || tibet)
      for (const side of [-1, 1]) {
        const a = side * (w / 2 - 0.23)
        f.block(tibet ? red : m.white, a, 2.42, apron - 0.18, 0.315, 1.87, 0.33)
        f.block(trim, a, 1.47, apron - 0.18, 0.469, 0.126, 0.472)
      }
    const canvas = dats
      ? blue
      : tibet
        ? green
        : taste
          ? red
          : id === 'MYTHAI'
            ? red
            : id === 'DOKOREAN'
              ? gold
              : slate
    f.block(canvas, 0, 3.67, apron / 2, w + 0.29, 0.12, apron + 0.42, 1, 0.238)
    f.block(trim, 0, 3.34, apron + 0.18, w + 0.32, 0.22, 0.11)
    if (dats) {
      for (let j = 0; j < 42; j++)
        f.block(
          [red, sand, blue, sand][j % 4],
          ((j - 20.5) * w) / 42,
          3.63,
          apron / 2 + 0.04,
          w / 42,
          0.08,
          apron + 0.46,
          1,
          0.238,
        )
      f.text('BTOWN GYROS', 2.8, 2.46, 0.51, 2.48, 0.42, '#17335c')
      f.text('CAJUN   •   CREOLE', 0, 4.79, 0.37, 3.65, 0.35, '#ffca37', '#6a221b')
    }
    if (siam) patio(f, 0.94, 3.77, green)
    if (tibet) {
      for (let j = 0; j < 28; j++) {
        const u = (j - 13.5) * 0.3
        const y = 3.29 - 0.25 * Math.cos(u * 0.39)
        f.block(colors[j % 5], u, y - 0.18, apron + 0.34, 0.265, 0.364, 0.012, 1, Math.sin(j) * 0.19)
        rail(
          m.iron,
          f.at(u - 0.15, y, apron + 0.34),
          f.at(u + 0.15, y + 0.03 * Math.sin(u * 0.39), apron + 0.34),
          0.009,
        )
      }
    }
    if (id === 'DOKOREAN' || id === 'MYTHAI') {
      f.block(red, -w / 2 + 0.33, 1.78, apron + 0.02, 0.44, 0.46, 0.43)
      for (const y of [1.54, 2.02]) f.block(m.brass, -w / 2 + 0.33, y, apron + 0.02, 0.36, 0.055, 0.37)
      f.block(m.iron, -w / 2 + 0.33, 2.67, apron + 0.02, 0.02, 1.3, 0.02)
    }
    const titleW = Math.min(w - 0.74, Math.max(2.61, s.sign.length * 0.386))
    const titleY = tibet ? 3.85 : 3.54
    f.block(m.iron, 0, titleY, apron + 0.31, titleW + 0.13, 0.758, 0.114)
    f.text(
      s.sign,
      0,
      titleY,
      apron + 0.374,
      titleW,
      0.65,
      s.ink,
      dats ? '#ffdf70' : '#fff5de',
      siam || taste || thai ? 'italic bold 88px Georgia' : 'bold 85px Georgia',
    )
    for (const a of [-1, 1]) {
      f.block(m.iron, a * titleW * 0.37, 3.72, apron + 0.26, 0.046, 0.65, 0.05)
      rail(
        m.iron,
        f.at(a * titleW * 0.37, titleY + 0.31, apron + 0.34),
        f.at(a * titleW * 0.37, titleY + 0.54, apron + 0.61),
        0.025,
      )
      rail(
        m.iron,
        f.at(a * titleW * 0.37, titleY + 0.53, apron + 0.62),
        f.at(a * titleW * 0.37, titleY + 0.41, apron + 0.62),
        0.049,
        0.148,
      )
    }
    if (siam || taste || id === 'KOREA' || tibet || thai) {
      const u = w / 2 - 1.39
      for (const side of [-1, 1]) f.block(cedar, u + 0.95 * side, 0.9, 4.06, 0.092, 1.95, 0.092)
      f.block(trim, u, 1.39, 4.06, 2.33, 1.15, 0.13)
      f.text(s.sign, u, 1.54, 4.14, 2.19, 0.61, s.ink, '#fff6de', 'bold 84px Georgia')
      f.text(
        siam
          ? 'THAI CUISINE'
          : taste
            ? 'INDIAN CUISINE'
            : tibet
              ? 'TIBETAN   •   THAI'
              : thai
                ? 'THAI KITCHEN'
                : '한 국 식 당',
        u,
        1.035,
        4.14,
        2.19,
        0.35,
        s.ink,
      )
      patio(f, -w / 2 + 1.62, 3.49, siam ? red : tibet ? green : taste ? slate : gold)
    }
  }
  shrubs.receiveShadow = true
  root.add(shrubs)
}
