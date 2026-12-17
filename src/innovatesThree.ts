import { atlasContext } from './atlas'
// Von Lee, top floor. All dimensions local to the upper stair landing.
// The event wall, carpet borders, window arches and holiday decorations
// are geometry. The artwork is redrawn here, never sampled from photos.
import * as T from 'three/webgpu'
import { materialColor } from 'three/tsl'
import { add, box, material, rail, type Mat, type Point } from './builder'
import { paint, runner, floorPatch, led, glass, oak, black, type Block } from './innovatesKit'
import { chair, sofa, desk, table, cafeTable } from './innovatesFurniture'
import { randomSource } from './site'

const pi = Math.PI,
  E = pi / 2,
  W = -pi / 2,
  N = pi,
  S = 0
const wine = material(0x982a39),
  candy = material(0xd32337),
  latte = material(0xaea192),
  mocha = material(0x776759)
const ochre = material(0xc88851),
  skirt = material(0x696965),
  steel = material(0xbebdbc, '', 0.33, 0.52)
const snow = material(0xf6f5ed),
  enamel = material(0xc4d5d6, '', 0.35),
  pine = material(0x32604c)
const gold = material(0xdaa346, '', 0.35, 0.5),
  screen = material(0x171c26, '', 0.24, 0.19)
const enamelBlue = material(0x4e657d),
  coffee = material(0x523c33),
  concrete = material(0xbcb8ae, 'limestone', 0.58, 0, 0.08)
const frosted = material(0xbacecf, '', 0.38)
frosted.transparent = true
frosted.opacity = 0.42
frosted.depthWrite = false

function paintMap(canvas: HTMLCanvasElement, cutout = false, gain = 0.13) {
  const art = material(0xffffff, '', 0.8)
  art.map = new T.CanvasTexture(canvas)
  art.map.colorSpace = T.SRGBColorSpace
  art.map.anisotropy = 8
  if (cutout) art.alphaTest = 0.39
  art.emissiveNode = materialColor.rgb.mul(gain)
  return art
}
function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  return atlasContext(c, w, h)
}

// One atlas for room plaques, wall graphics, the tilted IU monogram and
// translucent door lettering. Names and notes on the boards are omitted.
function artwork() {
  const ctx = canvas(2048, 2048),
    art = paintMap(ctx.canvas, true)
  ctx.fillStyle = '#f7f8f4'
  ctx.font = 'bold 74px Arial'
  ctx.fillText('the', 50, 360)
  ctx.font = 'bold 216px Arial'
  ctx.fillText('spirit of', 42, 552, 733)
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, 0, 2048, 1098)
  ctx.clip()
  ctx.translate(1338, 849)
  ctx.rotate(0.388)
  ctx.scale(0.961, 0.943)
  ctx.beginPath()
  ctx.moveTo(-355, -718)
  ctx.lineTo(-142, -718)
  ctx.lineTo(-142, -638)
  ctx.lineTo(-182, -638)
  ctx.lineTo(-182, 90)
  ctx.lineTo(-74, 198)
  ctx.lineTo(74, 198)
  ctx.lineTo(182, 90)
  ctx.lineTo(182, -638)
  ctx.lineTo(142, -638)
  ctx.lineTo(142, -718)
  ctx.lineTo(355, -718)
  ctx.lineTo(355, -638)
  ctx.lineTo(313, -638)
  ctx.lineTo(313, 141)
  ctx.lineTo(127, 327)
  ctx.lineTo(-127, 327)
  ctx.lineTo(-313, 141)
  ctx.lineTo(-313, -638)
  ctx.lineTo(-355, -638)
  ctx.closePath()
  ctx.fill()
  ctx.fillRect(-74, -811, 148, 1344)
  ctx.fillRect(-127, -898, 254, 88)
  ctx.fillRect(-127, 484, 254, 88)
  ctx.restore()
  type Rect = [number, number, number, number]
  const spirit: Rect = [0, 0, 2048, 1100]
  const tiles = new Map<string, Rect>()
  let x = 0,
    y = 1110
  function label(text: string, color: string, font = 'bold 87px Arial', bg = '') {
    const id = text + color + font + bg
    if (!tiles.has(id)) {
      ctx.font = font
      const w = Math.min(1080, Math.ceil(ctx.measureText(text).width + 16))
      if (x + w > 2048) {
        x = 0
        y += 112
      }
      if (y + 112 > 2048) throw Error('Upper floor signage overflow')
      if (bg) {
        ctx.fillStyle = bg
        ctx.fillRect(x, y, w, 110)
      }
      ctx.fillStyle = color
      ctx.textBaseline = 'middle'
      ctx.textAlign = 'center'
      ctx.fillText(text, x + w * 0.5, y + 58, w - 10)
      tiles.set(id, [x + 2, y + 2, w - 4, 106])
      x += w + 4
    }
    return tiles.get(id)!
  }
  function apply(g: T.BufferGeometry, r: Rect, p: Point) {
    const uv = g.attributes.uv
    for (let k = 0; k < uv.count; k++)
      uv.setXY(k, (r[0] + uv.getX(k) * r[2]) / 2048, 1 - (r[1] + (1 - uv.getY(k)) * r[3]) / 2048)
    add(g, art, p, 1, 1, false)
  }
  function sign(
    t: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    a = 0,
    color = '#fffdf1',
    bg = '',
    font?: string,
    tilt = 0,
  ) {
    apply(new T.PlaneGeometry(w, h).rotateZ(tilt).rotateY(a), label(t, color, font, bg), [x, y, z])
  }
  return { spirit, sign, apply }
}

export function innovatesThree(root: T.Group, blocks: Block[], finishShell: () => void) {
  const { sign, spirit, apply } = artwork(),
    rng = randomSource(5173)
  function stop(x: number, z: number, w: number, d: number, a = 0) {
    const cw = Math.abs(Math.cos(a)),
      sw = Math.abs(Math.sin(a)),
      r = (w * cw + d * sw) / 2,
      q = (d * cw + w * sw) / 2
    blocks.push([x - r, x + r, z - q, z + q])
  }
  function solid(mat: Mat, x: number, y: number, z: number, w: number, h: number, d: number, a = 0, bevel = 0) {
    box(mat, x, y, z, w, h, d, bevel, 1, a)
    stop(x, z, w, d, a)
  }
  function wall(x0: number, x1: number, z0: number, z1: number, mat: Mat = latte) {
    const x = (x0 + x1) / 2,
      z = (z0 + z1) / 2,
      w = x1 - x0,
      d = z1 - z0
    solid(mat, x, 1.6, z, w, 3.2, d)
    box(skirt, x, 0.053, z, w + 0.021, 0.106, d + 0.021)
  }
  function placeSeat(x: number, z: number, a: number, k: Parameters<typeof chair>[3] = 'red') {
    chair(x, z, a, k)
    stop(x, z, 0.49, 0.5, a)
  }
  function placeDesk(x: number, z: number, a: number, w = 1.6, monitor = true) {
    desk(x, z, a, w, monitor)
    stop(x, z, w, 0.75, a)
  }
  function bench(x: number, z: number, a: number, w: number, col = 0x28292b) {
    sofa(x, z, a, col, w)
    stop(x, z, w, 0.86, a)
  }
  function surface(x: number, z: number, w: number, d: number, a = 0) {
    table(x, z, w, d, a)
    stop(x, z, w, d, a)
  }
  function cylinder(mat: Mat, x: number, h: number, z: number, r: number, height: number, r2 = r, n = 12) {
    rail(mat, [x, h - height / 2, z], [x, h + height / 2, z], r, r2, n)
  }
  function border(mat: Mat, x: number, y: number, z: number, w: number, h: number, d: number, a: number) {
    box(mat, x, y, z, w, h, d, 0, 1, a)
  }
  // Wall-mounted accessories facing into the room, including narrow metal
  // reveals and marker ledges on the whiteboards.
  function mount(x: number, z: number, a: number) {
    const c = Math.cos(a),
      s = Math.sin(a)
    const p = (u: number, h: number, v: number): Point => [x + c * u + s * v, h, z - s * u + c * v]
    function b(mat: Mat, u: number, h: number, v: number, w: number, height: number, d: number) {
      border(mat, ...p(u, h, v), w, height, d, a)
    }
    function panel(h: number, w: number, height: number, kind: 'whiteboard' | 'tv' | 'poster' = 'whiteboard') {
      b(kind === 'whiteboard' ? steel : black, 0, h, 0.026, w, height, 0.054)
      b(kind === 'tv' ? screen : snow, 0, h, 0.059, w - 0.049, height - 0.049, 0.017)
      if (kind === 'whiteboard') {
        b(steel, 0, h - height / 2, 0.066, w, 0.028, 0.126)
        for (let i = 0; i < 3; i++)
          b(
            [wine, black, enamelBlue][i],
            w * 0.35 - 0.164 * i,
            h - height / 2 + 0.025,
            0.094,
            0.119,
            0.017,
            0.017,
          )
        for (let k = -1; k <= 1; k++)
          for (let j = 0; j < 3; j++) {
            const u = k * w * 0.258 + w * 0.027 * j
            b(
              k === -1 ? wine : k === 1 ? skirt : enamelBlue,
              u,
              h + height * 0.24 - 0.083 * j,
              0.069,
              w * (0.076 + 0.12 * rng()),
              0.009,
              0.004,
            )
          }
      }
      if (kind === 'poster') {
        b(wine, 0, h + 0.296 * height, 0.074, w * 0.84, height * 0.244, 0.01)
        b(enamelBlue, -w * 0.232, h - 0.06 * height, 0.072, w * 0.36, 0.31 * height, 0.01)
        for (let i = 0; i < 7; i++)
          b(
            skirt,
            w * 0.18,
            h + height * (0.084 - i * 0.071),
            0.076,
            w * (0.27 + 0.17 * rng()),
            height * 0.014,
            0.01,
          )
        sign('IU', ...p(0, h + 0.296 * height, 0.083), w * 0.26, height * 0.19, a)
      }
    }
    function plaque(t: string) {
      b(wine, 0, 1.44, 0.035, 0.363, 0.248, 0.024)
      sign('Von Lee', ...p(0, 1.482, 0.051), 0.294, 0.106, a, '#ffefe3', '', 'italic bold 86px Georgia')
      sign(t, ...p(0, 1.386, 0.051), 0.327, 0.069, a)
      b(snow, 0, 1.754, 0.025, 0.341, 0.301, 0.013)
      for (let i = 0; i < 8; i++) b(skirt, 0, 1.82 - i * 0.019, 0.035, 0.26, 0.003, 0.005)
    }
    return { p, b, panel, plaque }
  }
  // Frosted winter daylight and the rough silhouette of leafless trees
  // behind the lowered roller shades. The lower panes use the same atlas.
  const sky = canvas(512, 512)
  const skyGrad = sky.createLinearGradient(0, 0, 0, 512)
  skyGrad.addColorStop(0, '#b1cce4')
  skyGrad.addColorStop(0.57, '#fffcf3')
  skyGrad.addColorStop(1, '#96acba')
  sky.fillStyle = skyGrad
  sky.fillRect(0, 0, 512, 512)
  for (let j = 0; j < 8; j++) {
    const y = 350 + rng() * 107
    sky.fillStyle = j % 2 ? '#b4b2a8' : '#abb1b6'
    sky.fillRect(j * 64, y, 65, 512 - y)
    sky.fillStyle = '#d6d8d7'
    sky.fillRect(j * 64, y, 65, 6)
    for (let k = 0; k < 6; k++) sky.fillRect(j * 64 + 7 + (k % 3) * 18, y + 18 + Math.floor(k / 3) * 27, 9, 17)
  }
  function branch(x: number, y: number, d: number, a: number) {
    const x2 = x + Math.cos(a) * d,
      y2 = y + Math.sin(a) * d
    sky.strokeStyle = '#7784958e'
    sky.lineWidth = d * 0.068
    sky.beginPath()
    sky.moveTo(x, y)
    sky.lineTo(x2, y2)
    sky.stroke()
    if (d > 12) {
      branch(x2, y2, d * 0.73, a - 0.52 * rng())
      branch(x2, y2, d * 0.68, a + 0.68 * rng())
    }
  }
  branch(368, 512, 132, -1.7)
  branch(59, 512, 87, -1.69)
  const outside = paintMap(sky.canvas, false, 1.35)
  function windowBay(x: number, z: number, a: number, w: number, h: number, arch = false, tone: Mat = latte) {
    const f = mount(x, z, a)
    stop(x, z, w, 0.19, a)
    const bottom = 0.45,
      top = h - 0.25,
      mid = (top + bottom) / 2
    f.b(tone, 0, bottom / 2, 0, w, bottom, 0.19)
    f.b(tone, 0, (h + 3.2) / 2, 0, w, 3.2 - h, 0.19)
    f.b(steel, 0, bottom, 0.064, w + 0.03, 0.039, 0.222)
    f.b(snow, 0, bottom + 0.025, 0.122, w + 0.044, 0.038, 0.17)
    add(
      new T.PlaneGeometry(w, h - bottom).rotateY(a),
      a === S ? outside : glass,
      f.p(0, (h + bottom) / 2, -0.013),
      1,
      1,
      false,
    )
    const n = Math.max(1, Math.round(w / 0.98))
    for (let i = 0; i <= n; i++)
      f.b(paint, w * (i / n - 0.5), mid + 0.13, 0.016, 0.069, top - bottom + 0.29, 0.14)
    f.b(paint, 0, top - 0.3, 0.003, w, 0.039, 0.081)
    if (arch) {
      const s = new T.Shape()
      s.moveTo(-w / 2, top - 0.12)
      s.quadraticCurveTo(0, top + 0.61, w / 2, top - 0.12)
      s.lineTo(w / 2, h + 0.05)
      s.lineTo(-w / 2, h + 0.05)
      s.closePath()
      add(
        new T.ExtrudeGeometry(s, { depth: 0.21, bevelEnabled: false, curveSegments: 16 }).rotateY(a),
        tone,
        f.p(0, 0, -0.1),
      )
    } else {
      f.b(paint, 0, h - 0.33, 0.073, w, 0.64, 0.024)
      for (let i = 0; i < 16; i++) f.b(latte, 0, h - 0.05 - i * 0.039, 0.089, w, 0.009, 0.017)
    }
  }
  function windows(x: number, z0: number, z1: number, n: number, a: number, tone: Mat) {
    const dz = (z1 - z0) / n
    wall(x - 0.095, x + 0.095, z0, z0 + 0.08, tone)
    for (let j = 0; j < n; j++) {
      const z = z0 + (j + 0.5) * dz
      windowBay(x, z, a, dz - 0.16, 2.85, false, tone)
      wall(x - 0.095, x + 0.095, z + dz * 0.5 - 0.08, z + dz * 0.5 + (j === n - 1 ? 0 : 0.08), tone)
    }
  }
  // South-facing arched windows above Kirkwood, the middle one on the stair.
  wall(-11, -9.47, -4.99, -4.8)
  windowBay(-8.04, -4.895, N, 2.86, 2.77, true)
  wall(-6.61, -2.46, -4.99, -4.8)
  wall(-2.46, -1.41, -4.99, -4.8, wine)
  windowBay(-0.63, -4.895, N, 1.56, 2.74, true, wine)
  wall(0.15, 1.25, -4.99, -4.8, wine)
  wall(1.25, 2.99, -4.99, -4.8)
  windowBay(4.53, -4.895, N, 3.08, 2.74, true)
  wall(6.07, 8, -4.99, -4.8)
  wall(-11, -10.81, -38.2, -4.99)
  wall(7.81, 8, -8.39, -4.99, ochre)
  windows(7.905, -12.91, -8.39, 4, W, ochre)
  wall(7.81, 8, -16.52, -12.91)
  windows(7.905, -20.85, -16.52, 3, W, latte)
  wall(7.81, 8, -24.69, -20.85)
  windowBay(7.905, -25.35, W, 1.32, 2.78)
  wall(7.81, 8, -31.45, -26.01)
  windowBay(7.905, -32.96, W, 3.02, 2.8, true)
  wall(7.81, 8, -38.2, -34.47)
  wall(-10.81, -9.86, -38.2, -38.01)
  windowBay(-8.48, -38.105, S, 2.76, 2.79, true)
  wall(-7.1, 7.81, -38.2, -38.01)
  // Acoustic ceiling tile faces sit just inside structural depth. The shallow
  // texture lines stay stable as the player walks under the track fixtures.
  const tileNoise = randomSource(902)
  const tiles = canvas(512, 512)
  tiles.fillStyle = '#d5d3ce'
  tiles.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      tiles.fillStyle = '#a7a5a1'
      tiles.fillRect(i * 128 + 1, j * 128 + 1, 126, 126)
      const v = 226 + Math.floor(tileNoise() * 10)
      tiles.fillStyle = 'rgb(' + v + ',' + (v - 2) + ',' + (v - 6) + ')'
      tiles.fillRect(i * 128 + 3, j * 128 + 3, 123, 123)
      tiles.fillStyle = '#99979765'
      for (let k = 0; k < 279; k++)
        tiles.fillRect(i * 128 + 4 + 119 * tileNoise(), j * 128 + 4 + 119 * tileNoise(), 1 + tileNoise() * 1.66, 1)
    }
  const tile = paintMap(tiles.canvas)
  tile.map!.wrapS = tile.map!.wrapT = T.RepeatWrapping
  box(tile, -1.5, 3.252, -21.5, 19, 0.104, 33.4, 0, 1, 0, 2.44)
  finishShell()
  sign('inspire', -4.58, 2.09, -5.007, 3.76, 0.78, N, '#c2b8aa')
  sign('enterprise', 7.797, 1.62, -8.04, 3, 0.66, W, '#aa663a', '', undefined, pi / 2)
  // Carpet turns left at the landing and pinches down to meet the polished
  // concrete strip. Clipped strips don't cover the cutout at the stair.
  const path = new T.Shape()
  path.moveTo(1.68, -12.57)
  path.lineTo(-2.5, -12.57)
  path.bezierCurveTo(-5, -12.58, -5.1, -10, -8.54, -10)
  path.lineTo(-8.54, -10.78)
  path.bezierCurveTo(-6.71, -10.78, -6.12, -14.25, -8.89, -15.37)
  path.lineTo(-8.86, -18.28)
  path.lineTo(-5.1, -17.33)
  path.quadraticCurveTo(-0.59, -16.9, 0.38, -21.56)
  path.lineTo(1.68, -21.56)
  path.closePath()
  // ShapeGeometry faces local +Z. Flip its Y coordinates to keep normals up.
  function patch(mat: Mat, s: T.Shape, h = 0.008) {
    const shape = new T.Shape(s.getPoints(36).map((p) => new T.Vector2(p.x, -p.y)))
    add(new T.ShapeGeometry(shape).rotateX(-pi / 2), mat, [0, h, 0], 1, 2.4)
  }
  patch(runner, path)
  const aisle = new T.Shape()
  aisle.moveTo(-10.81, -12.8)
  aisle.lineTo(-8.45, -12.8)
  aisle.bezierCurveTo(-6.52, -12.94, -6.82, -17.9, -9.24, -18.9)
  aisle.lineTo(-10.81, -18.9)
  aisle.closePath()
  patch(oak, aisle, 0.01)
  const crescent = new T.Shape()
  crescent.moveTo(1.68, -21.56)
  crescent.lineTo(3, -21.56)
  crescent.lineTo(3, -30.8)
  crescent.lineTo(-0.26, -30.8)
  crescent.lineTo(-0.26, -26.4)
  crescent.bezierCurveTo(1.29, -23.83, 0.18, -22.41, 0.38, -21.56)
  crescent.closePath()
  patch(concrete, crescent, 0.007)
  floorPatch(concrete, 1.68, 2.16, -21.56, -18.43, 0.007)
  floorPatch(runner, -5.7, 7.81, -38.01, -30.25, 0.005)
  floorPatch(oak, -10.81, -5.63, -33.36, -26.26, 0.008)
  floorPatch(oak, 2.22, 7.81, -27.53, -21.6, 0.008)
  floorPatch(coffee, 2.22, 7.81, -34.48, -27.66, 0.009)
  floorPatch(runner, -10.8, -5.63, -38, -33.36, 0.007)
  // Swept partitions keep smooth, continuously curved reveals. The wall
  // stops beneath a band of open lights, while the ceiling rim keeps going.
  const cx = -4.9,
    cz = -21.8,
    R = 5.03
  function cp(a: number, h: number, r = R): Point {
    return [cx + Math.sin(a) * r, h, cz + Math.cos(a) * r]
  }
  function arc(mat: Mat, a: number, b: number, h: number, t: number, r: number, d: number) {
    const shape = new T.Shape()
    shape.absarc(0, 0, r + d * 0.5, a - E, b - E, false)
    shape.absarc(0, 0, r - d * 0.5, b - E, a - E, true)
    shape.closePath()
    add(
      new T.ExtrudeGeometry(shape, {
        depth: t,
        bevelEnabled: false,
        curveSegments: Math.max(4, Math.ceil((b - a) * 12)),
      }).rotateX(-E),
      mat,
      [cx, h, cz],
    )
  }
  function arcStop(a: number, b: number, r: number, depth: number) {
    const n = Math.ceil(((b - a) * r) / 0.27)
    for (let i = 0; i < n; i++) {
      const q = a + ((b - a) * (i + 0.5)) / n,
        [x, , z] = cp(q, 0, r)
      stop(x, z, (r * (b - a)) / n, depth, q)
    }
  }
  arc(wine, -0.518, 1.126, 0, 2.566, R, 0.156)
  arc(skirt, -0.518, 1.126, 0, 0.099, R, 0.187)
  arc(wine, -1.39, 2.29, 3.041, 0.157, R, 0.196)
  arcStop(-0.518, 1.126, R, 0.177)
  const logo = new T.CylinderGeometry(R + 0.083, R + 0.083, 2.448, 72, 1, true, -0.396, 1.486)
  apply(logo, spirit, [cx, 1.326, cz])
  for (const a of [-0.502, -0.125, 0.334, 0.748, 1.11]) {
    box(wine, ...cp(a, 2.81), 0.186, 0.49, 0.162, 0, 1, a)
  }
  for (const a of [-0.312, 0.064, 0.448, 0.896]) {
    box(black, ...cp(a, 0.54, R + 0.43), 0.045, 1.08, 0.046, 0, 1, a)
    box(black, ...cp(a, 0.933, R + 0.298), 0.064, 0.053, 0.419, 0, 1, a)
  }
  for (const [a, b] of [
    [-0.488, 0.307],
    [0.352, 1.12],
  ]) {
    arc(black, a, b, 1.011, 0.052, R + 0.328, 0.513)
    arcStop(a, b, R + 0.31, 0.55)
  }
  box(coffee, ...cp(0.329, 1.598, R + 0.113), 0.198, 3.19, 0.306, 0, 1, 0.329)
  const [flyX, , flyZ] = cp(0.135, 1.45, R + 0.08)
  mount(flyX, flyZ, 0.135).panel(1.61, 0.23, 0.32, 'poster')
  for (let j = 0; j < 2; j++) {
    const a = -0.41 + j * 0.082
    for (let k = 0; k < 5; k++)
      cylinder(snow, cp(a, 0, R + 0.39)[0], 1.071 + 0.012 * k, cp(a, 0, R + 0.39)[2], 0.081, 0.012, 0.097)
  }
  const [binX, , binZ] = cp(1.175, 0, R + 0.184)
  solid(skirt, binX, 0.406, binZ, 0.359, 0.792, 0.408, 0, 0.035)
  box(black, binX, 0.826, binZ, 0.391, 0.055, 0.443, 0.019)
  box(snow, binX, 0.844, binZ, 0.306, 0.032, 0.363, 0.009)
  // The structural columns continue through the event room. Only those
  // inside the curved partition have the seasonal barber-pole wrapping.
  const wrap = canvas(128, 128)
  wrap.fillStyle = '#f1e7da'
  wrap.fillRect(0, 0, 128, 128)
  wrap.strokeStyle = '#d7344b'
  wrap.lineWidth = 23
  for (let i = -2; i <= 2; i++) {
    wrap.beginPath()
    wrap.moveTo(0, i * 64)
    wrap.lineTo(128, i * 64 + 128)
    wrap.stroke()
  }
  const stripe = paintMap(wrap.canvas)
  stripe.map!.wrapS = stripe.map!.wrapT = T.RepeatWrapping
  for (const [x, z] of [
    [3.41, -8.13],
    [3.41, -12.49],
    [3.41, -17.66],
    [6.42, -11.65],
    [7.68, -15.9],
    [-6.04, -8.22],
    [-6.04, -13.97],
    [-8.25, -26.88],
    [-10.69, -30.2],
  ]) {
    solid(black, x, 1.6, z, 0.145, 3.2, 0.145)
    box(steel, x, 0.043, z, 0.161, 0.084, 0.16)
    for (const y of [0.31, 0.57]) box(paint, x, y, z + 0.074, 0.072, 0.117, 0.011)
  }
  for (const [x, z] of [
    [-3.16, -20.58],
    [-6.18, -20.58],
    [-3.16, -23.46],
    [-6.18, -23.46],
  ]) {
    box(black, x, 1.6, z, 0.171, 3.2, 0.171)
    box(stripe, x, 1.547, z, 0.21, 3.086, 0.21, 0, 1, 0, 0.324)
    box(steel, x, 0.053, z, 0.23, 0.104, 0.23)
    stop(x, z, 0.217, 0.217)
  }
  // The partition is cut diagonally like a candy cane behind the lounge.
  wall(2.16, 7.81, -21.67, -21.51, paint)
  for (let i = 0; i < 4; i++) {
    const s = new T.Shape()
    const l = 2.16 + i * 1.514 - 0.43,
      r = l + 0.741
    s.moveTo(Math.max(2.16, l), 0.107)
    s.lineTo(r, 0.107)
    s.lineTo(Math.min(7.81, r + 0.86), 3.19)
    s.lineTo(l + 0.86, 3.19)
    if (l < 2.16) s.lineTo(2.16, 1.65)
    s.closePath()
    add(new T.ShapeGeometry(s), wine, [0, 0, -21.502])
  }
  mount(5.13, -21.49, S).panel(1.636, 1.483, 0.952)
  box(candy, 2.65, 2.38, -21.454, 0.136, 0.18, 0.109, 0.009)
  box(snow, 2.65, 2.38, -21.39, 0.083, 0.065, 0.041)
  for (const x of [4.42, 5.36]) placeSeat(x, -21.06, S)
  for (const z of [-14.68, -17.58]) bench(7.224, z, W, 2.64)
  bench(3.81, -19.89, E, 0.985)
  bench(5.85, -19.45, W, 1.08)
  cafeTable(4.854, -19.866, 0.328)
  stop(4.854, -19.866, 0.61, 0.61)
  mount(7.8, -14.55, W).panel(1.825, 0.62, 0.475, 'poster')
  cafeTable(5.515, -14.08, 0.521, 1.014)
  stop(5.515, -14.08, 1.04, 1.04)
  placeSeat(5.519, -14.827, S, 'stool')
  placeSeat(5.519, -13.33, N, 'stool')
  // Opposite work zones on the south side of the landing.
  mount(7.8, -6.7, W).panel(1.57, 2.31, 1.14)
  placeDesk(4.655, -5.654, N, 1.86, false)
  placeSeat(4.68, -6.307, S, 'task')
  placeDesk(2.99, -9.559, E, 1.534)
  placeSeat(3.71, -9.581, W)
  placeDesk(5.659, -9.118, N, 1.925)
  placeSeat(5.42, -9.941, S, 'task')
  placeDesk(5.659, -11.06, S, 1.928)
  placeSeat(5.43, -10.39, N, 'task')
  cylinder(enamelBlue, 6.281, 0.88, -11.043, 0.049, 0.257)
  cylinder(black, 6.281, 1.013, -11.043, 0.043, 0.033)
  for (let j = 0; j < 3; j++) {
    const z = -9.77 + j * 0.046
    const c = new T.CatmullRomCurve3(
      [
        [2.95, 0.77, z],
        [2.63, 0.69, z],
        [2.713, 0.141, z],
        [2.97, 0.031, z + 0.27],
        [3.37, 0.021, z + 0.22],
        [3.388, 0.038, z - 0.09],
        [3.353, 0.017, z - 0.68],
      ].map(([x, y, k]) => new T.Vector3(x, y, k)),
    )
    add(new T.TubeGeometry(c, 19, 0.006, 5, false), black)
  }
  placeDesk(-8.337, -5.688, N, 2.646, false)
  for (const x of [-7.68, -8.91]) placeSeat(x, -6.341, S, 'task')
  placeDesk(-4.69, -8.183, S, 1.927)
  placeSeat(-4.5, -7.529, N, 'task')
  placeDesk(-4.69, -9.331, N, 1.927)
  placeSeat(-4.5, -9.994, S)
  // Narrow study bays at the west turn.
  for (const z of [-14.36, -16.38, -18.2]) {
    solid(mocha, -9.591, 1.09, z, 2.405, 2.18, 0.109)
    box(snow, -8.663, 1.594, z + 0.062, 0.746, 0.572, 0.014)
  }
  for (const z of [-15.35, -17.25]) {
    placeDesk(-10.256, z, E, 1.32, false)
    placeSeat(-9.565, z, W, 'white')
  }
  // Café seats face one another across 30-inch white laminate tops.
  for (const x of [-7.683, -4.643, -1.624])
    for (const z of [-19.958, -23.102]) {
      surface(x, z, 1.714, 0.853, E)
      for (const side of [-1, 1])
        for (const k of [-1, 1]) {
          if (z > -21 && k === 1 && ((side === 1 && x > -2) || (side === -1 && x < -7))) continue
          placeSeat(x + side * 0.686, z + k * 0.438, -side * E)
        }
    }
  const stage = mount(-10.81, -22.65, E)
  stage.panel(1.42, 2.34, 1.328, 'tv')
  for (const u of [-0.75, 0.75]) {
    stage.b(black, u, 0.426, 0.237, 0.068, 0.85, 0.072)
    stage.b(steel, u, 0.076, 0.293, 0.09, 0.095, 0.47)
  }
  stage.b(black, 0, 0.628, 0.217, 1.68, 0.068, 0.361)
  stop(-10.51, -22.65, 0.55, 2.39)
  for (const z of [-19.21, -24.31]) {
    const x = -10.27
    for (let i = 0; i < 3; i++) {
      const a = (i * pi * 2) / 3
      rail(black, [x, 0.547, z], [x + Math.cos(a) * 0.357, 0.02, z + Math.sin(a) * 0.357], 0.017, 0.017, 6)
    }
    cylinder(black, x, 1.1, z, 0.017, 1.347)
    box(black, x, 1.94, z, 0.289, 0.542, 0.386, 0.032)
    for (const k of [0.136, -0.087])
      rail(skirt, [x + 0.142, 1.94 + k, z], [x + 0.153, 1.94 + k, z], k > 0 ? 0.058 : 0.117, undefined, 12)
    stop(x, z, 0.62, 0.65)
  }
  solid(wine, -9.537, 0.399, -20.718, 0.749, 0.766, 1.872, 0, 0.028)
  box(candy, -9.537, 0.782, -20.718, 0.755, 0.022, 1.885, 0.009)
  sign('IU INNOVATES', -9.152, 0.426, -20.718, 1.357, 0.185, E)
  sign('IU', -9.152, 0.634, -20.718, 0.194, 0.194, E, '#fffaf4', '', 'bold 87px Georgia')
  for (let i = 0; i < 22; i++) {
    const x = -9.532 + rng() * 0.37,
      z = -21.157 + rng() * 0.867
    box(i % 4 === 0 ? wine : paint, x, 0.795 + i * 0.000812, z, 0.109, 0.002, 0.068, 0, 1, rng())
  }
  // Credenza on the north wall, with the holiday tree, gift boxes and
  // potted poinsettias from the December arrangement.
  wall(-6.933, -0.167, -27.09, -26.91, mocha)
  wall(-0.38, -0.197, -33.444, -27, latte)
  const cred = mount(-3.758, -26.9, S)
  cred.panel(1.894, 2.659, 1.24)
  sign('delight', -0.621, 1.562, -26.898, 2.471, 0.55, S, '#56483e', '', undefined, pi / 2)
  solid(skirt, -3.841, 0.42, -26.568, 5.749, 0.833, 0.65)
  box(oak, -3.841, 0.896, -26.539, 5.89, 0.089, 0.747, 0.017)
  for (let i = 0; i < 12; i++) {
    const x = -6.463 + i * 0.476
    box(latte, x, 0.492, -26.222, 0.47, 0.735, 0.049)
    box(steel, x + (i % 2 ? -0.199 : 0.199), 0.714, -26.162, 0.021, 0.165, 0.042)
    if (i % 2 === 0) box(paint, x, 1.123, -26.895, 0.08, 0.117, 0.024)
  }
  for (const x of [-4.436, -3.292, -2.006]) {
    cylinder(pine, x, 1.039, -26.466, 0.091, 0.187, 0.127)
    for (let i = 0; i < 15; i++) {
      const a = i * 2.39996
      add(
        new T.SphereGeometry(0.095, 5, 3)
          .scale(1, 0.22, 0.476)
          .rotateZ(0.34 + rng() * 0.38)
          .rotateY(a),
        i < 8 ? pine : candy,
        [x + 0.089 * Math.cos(a), 1.117 + i * 0.009, -26.466 - 0.089 * Math.sin(a)],
      )
    }
  }
  solid(skirt, -0.688, 0.373, -26.411, 0.443, 0.729, 0.503, 0, 0.035)
  box(steel, -0.688, 0.744, -26.411, 0.474, 0.075, 0.541, 0.019)
  box(black, -0.688, 0.785, -26.411, 0.371, 0.019, 0.408, 0.009)
  const tx = -5.967,
    tz = -26.534
  cylinder(wine, tx, 1.041, tz, 0.154, 0.211, 0.149)
  for (let i = 0; i < 7; i++)
    cylinder(pine, tx, 1.29 + i * 0.127, tz, 0.364 - i * 0.042, 0.419 - i * 0.025, 0.018, 11)
  for (let i = 0; i < 31; i++) {
    const a = i * 2.39996,
      r = 0.361 - 0.0091 * i
    add(new T.IcosahedronGeometry(0.029, 0), i % 3 === 2 ? candy : i % 3 === 1 ? led : gold, [
      tx + Math.cos(a) * r,
      1.142 + i * 0.029,
      tz + Math.sin(a) * r,
    ])
  }
  for (let i = 0; i < 4; i++) {
    const x = tx + 0.29 + i * 0.092
    box(i % 2 ? wine : paint, x, 1.004, -26.367, 0.101, 0.136, 0.124)
    box(gold, x, 1.004, -26.367, 0.017, 0.141, 0.131)
  }
  // Sliding doors. Fixed lights flank the real clear opening. The two
  // over-door rollers travel on a rod with standoffs above the fixed pane.
  function suite(x: number, z: number, a: number, w: number, name: string, mark: string) {
    const f = mount(x, z, a)
    function solidPart(u: number, h: number, v: number, width: number, height: number, d: number, mat: Mat) {
      f.b(mat, u, h, v, width, height, d)
      const [x, , z] = f.p(u, 0, v)
      stop(x, z, width, d, a)
    }
    const edge = w / 2,
      door = 1.128,
      left = -0.071,
      right = left + door
    f.b(latte, 0, 2.85, 0, w, 0.71, 0.156)
    for (const j of [-1, 1]) {
      solidPart(j * (edge - 0.192), 1.258, 0, 0.385, 2.51, 0.156, latte)
      const c = j < 0 ? (-edge + 0.387 + left) / 2 : (edge - 0.387 + right) / 2
      const wid = j < 0 ? edge - 0.387 + left : edge - 0.387 - right
      if (wid <= 0) continue
      solidPart(c, 1.245, 0, wid, 2.483, 0.029, glass)
      f.b(steel, c, 2.437, 0, wid, 0.058, 0.1)
      f.b(steel, c, 0.069, 0, wid, 0.109, 0.093)
      f.b(steel, c, 0.431, 0, wid, 0.04, 0.079)
      f.b(steel, c, 2.106, 0, wid, 0.039, 0.079)
      for (const k of [-1, 1]) f.b(steel, c + k * wid * 0.5, 1.242, 0, 0.061, 2.493, 0.088)
      if (j === 1) f.b(frosted, c, 1.29, 0.034, wid - 0.075, 1.6, 0.009)
    }
    rail(steel, f.p(-1.492, 2.531, 0.154), f.p(1.311, 2.531, 0.154), 0.022, 0.022)
    for (const u of [-1.363, -0.284, 0.561, 1.211])
      rail(steel, f.p(u, 2.531, 0.061), f.p(u, 2.531, 0.167), 0.029)
    solidPart(-0.695, 1.231, 0.132, 1.21, 2.409, 0.023, glass)
    for (const u of [-1.183, -0.179]) {
      f.b(steel, u, 2.455, 0.142, 0.039, 0.217, 0.056)
      rail(steel, f.p(u, 2.577, 0.13), f.p(u, 2.577, 0.182), 0.052)
    }
    for (const u of [-1.295, -0.096]) f.b(steel, u, 1.224, 0.132, 0.022, 2.431, 0.029)
    const letters = mark.split(' ')
    for (let i = 0; i < letters.length; i++)
      sign(
        letters[i],
        ...f.p(-0.955 + i * 0.504, 1.227, 0.155),
        2.159,
        0.519,
        a,
        '#adbcbe',
        '',
        'bold 92px Arial',
        pi / 2,
      )
    for (const k of [-1, 1]) {
      rail(steel, f.p(-0.168, 1.094, 0.135 + 0.093 * k), f.p(-0.168, 1.498, 0.135 + 0.093 * k), 0.016)
      for (const h of [1.094, 1.498])
        rail(steel, f.p(-0.168, h, 0.133), f.p(-0.168, h, 0.135 + 0.098 * k), 0.016)
    }
    const [px, , pz] = f.p(edge - 0.191, 0, 0.079)
    mount(px, pz, a).plaque(name)
  }
  wall(-10.81, -7.541, -8.306, -8.168)
  wall(-10.81, -7.541, -12.812, -12.67, mocha)
  suite(-7.616, -10.49, E, 4.356, 'Team Room 1', 'THINK BIG')
  floorPatch(oak, -10.81, -7.715, -12.67, -8.31, 0.012)
  mount(-10.805, -10.481, E).panel(1.595, 2.288, 1.217)
  mount(-9.24, -8.311, N).panel(1.53, 1.255, 0.731, 'tv')
  surface(-9.387, -10.462, 1.521, 0.828, E)
  for (const z of [-10.846, -10.072]) placeSeat(-10.077, z, E)
  // Clubhouse and second team room along the north corridor.
  wall(2.16, 7.81, -27.68, -27.531)
  wall(2.16, 7.81, -34.527, -34.361)
  suite(2.237, -24.6, W, 5.86, 'Clubhouse', 'GO BIG')
  suite(2.237, -31.023, W, 6.677, 'Team Room 2', 'HOO HOOSIERS')
  sign('Von Lee', 2.142, 2.762, -24.493, 1.916, 0.369, W, '#8c2332', '', 'italic bold 83px Georgia')
  bench(4.604, -22.304, N, 2.419, 0x8f2734)
  bench(3.16, -25.481, E, 1.949, 0x932734)
  mount(5.12, -27.528, S).panel(1.579, 3.399, 1.224)
  mount(7.8, -23.454, W).panel(1.683, 1.486, 0.875, 'tv')
  placeDesk(7.327, -26.383, W, 1.7, false)
  placeSeat(6.635, -26.317, E)
  cafeTable(4.51, -24.307, 0.532)
  stop(4.51, -24.307, 1.06, 1.06)
  mount(5.108, -34.351, S).panel(1.481, 1.813, 1.06, 'tv')
  mount(7.8, -29.436, W).panel(1.529, 2.854, 1.288)
  surface(5.406, -31.008, 2.649, 1.154, E)
  box(coffee, 5.406, 0.754, -31.008, 1.167, 0.024, 2.667, 0.011)
  for (const side of [-1, 1])
    for (let i = -1; i <= 1; i++)
      placeSeat(5.406 + side * 0.846, -31.008 + i * 0.845, -side * E, i === 0 ? 'task' : 'red')
  // Support rooms, lift and far end of the red-carpet loop.
  wall(-5.746, -5.59, -33.511, -27.088, mocha)
  wall(-5.746, -5.59, -38.035, -35.132)
  wall(-5.59, -4.553, -33.499, -33.356)
  wall(-3.449, -0.289, -33.499, -33.356)
  wall(-5.599, -0.289, -35.297, -35.131)
  wall(-0.439, -0.289, -38.01, -35.172)
  wall(2.164, 2.319, -38.01, -36.117)
  wall(2.31, 3.77, -36.227, -36.083)
  wall(5.06, 7.814, -36.227, -36.083)
  suite(-8.247, -33.426, S, 5.032, 'Team Room 3', 'INDIANA')
  mount(-10.803, -35.853, E).panel(1.573, 1.487, 0.876, 'tv')
  placeDesk(-8.855, -35.802, E, 1.801, false)
  placeSeat(-8.171, -35.85, W)
  bench(-6.306, -36.925, W, 1.186, 0xb0a492)
  mount(-5.749, -35.383, W).panel(1.56, 1.336, 0.819)
  const lift = mount(0.934, -38.005, S)
  lift.b(skirt, 0, 1.132, 0.07, 1.864, 2.296, 0.138)
  for (const k of [-1, 1]) {
    lift.b(steel, 0.424 * k, 1.113, 0.144, 0.838, 2.198, 0.029)
    lift.b(steel, k * 0.882, 1.14, 0.137, 0.038, 2.291, 0.081)
  }
  lift.b(steel, 0, 2.287, 0.138, 1.869, 0.074, 0.091)
  lift.b(black, 0, 2.461, 0.051, 0.331, 0.144, 0.072)
  sign('3', 0.934, 2.461, -37.915, 0.119, 0.119, S, '#ffd6ac')
  lift.b(steel, -1.059, 1.231, 0.028, 0.134, 0.289, 0.044)
  lift.b(black, -1.059, 1.237, 0.051, 0.063, 0.059, 0.019)
  stop(0.934, -37.929, 1.88, 0.158)
  const emergency = mount(-3.489, -35.126, S)
  emergency.b(skirt, 0, 1.155, 0.058, 1.118, 2.293, 0.112)
  emergency.b(latte, 0, 1.111, 0.127, 1.051, 2.205, 0.044)
  emergency.b(paint, 0, 1.604, 0.16, 0.364, 0.271, 0.029)
  emergency.b(enamel, 0, 1.604, 0.179, 0.312, 0.227, 0.018)
  emergency.b(steel, 0, 1.071, 0.188, 0.941, 0.087, 0.119)
  emergency.b(black, 0, 1.07, 0.238, 0.754, 0.057, 0.04)
  for (const z of [-28.263, -31.66]) {
    const f = mount(-0.195, z, E)
    f.b(skirt, 0, 1.124, 0.054, 1.108, 2.253, 0.11)
    f.b(oak, 0, 1.099, 0.116, 1.035, 2.202, 0.024)
    f.b(steel, -0.452, 1.03, 0.14, 0.084, 0.173, 0.043)
    f.b(steel, -0.395, 1.058, 0.18, 0.14, 0.025, 0.03)
    f.b(steel, 0, 2.075, 0.161, 0.237, 0.097, 0.078)
  }
  solid(steel, 0.046, 0.71, -29.975, 0.477, 0.301, 0.644, 0, 0.039)
  box(skirt, 0.046, 0.869, -29.975, 0.409, 0.032, 0.573, 0.015)
  cylinder(steel, 0.214, 0.95, -29.723, 0.028, 0.165)
  rail(steel, [0.214, 1.01, -29.723], [0.205, 1.027, -29.856], 0.019)
  solid(skirt, 7.203, 0.625, -35.09, 0.568, 1.239, 0.651)
  for (let i = 0; i < 4; i++) {
    box(paint, 6.904, 0.197 + i * 0.291, -35.09, 0.041, 0.282, 0.607)
    box(steel, 6.866, 0.266 + i * 0.291, -35.09, 0.035, 0.038, 0.186)
  }
  placeDesk(5.348, -35.598, S, 1.772, false)
  placeSeat(5.72, -34.93, N, 'task')
  // Workshop storage off the transverse hall. Keep the delivery cartons
  // beside the folding tables so there is a continuous passage past them.
  floorPatch(concrete, -5.581, -0.386, -33.325, -27.099, 0.012)
  placeDesk(-2.298, -27.644, N, 2.424)
  placeSeat(-2.071, -28.318, S, 'task')
  wall(-5.58, -5.451, -30.862, -27.735, wine)
  for (const x of [-1.16, -2.61]) {
    const z = -32.65
    solid(oak, x, 0.081, z, 1.205, 0.128, 0.971)
    for (let j = 0; j < 5; j++) {
      box(latte, x, 0.243 + j * 0.21, z, 1.104, 0.202, 0.911)
      for (let i = 0; i < 7; i++) {
        box(snow, x + (i - 3) * 0.154, 0.243 + j * 0.21, z + 0.455, 0.134, 0.185, 0.033)
        box(wine, x + (i - 3) * 0.154, 0.243 + j * 0.21, z + 0.476, 0.121, 0.078, 0.024)
      }
    }
    stop(x, z, 1.12, 0.933)
  }
  // Filing niche with a visitor desk behind the lift lobby.
  floorPatch(concrete, 2.328, 7.791, -38.007, -36.234, 0.011)
  placeDesk(6.215, -37.498, S, 1.821, false)
  placeSeat(6.232, -36.874, N, 'task')
  mount(3.334, -38.009, S).panel(1.543, 1.327, 0.829)
  for (let j = 0; j < 3; j++) {
    box(j === 0 ? wine : paint, 5.83 + j * 0.242, 0.754, -37.441, 0.219, 0.005, 0.271, 0, 1, 0.044 * j)
  }
  // Open library to the west.
  wall(-5.591, -5.427, -38.024, -35.191)
  mount(-10.806, -29.033, E).panel(1.492, 1.762, 1.027, 'tv')
  mount(-10.806, -31.795, E).panel(1.613, 0.787, 0.94, 'poster')
  mount(-5.75, -29.23, W).panel(1.51, 1.678, 1.019)
  mount(-5.75, -31.567, W).panel(1.598, 0.519, 0.777, 'poster')
  placeDesk(-6.171, -29.685, W, 2.231, false)
  placeDesk(-6.171, -32.028, W, 2.21, false)
  const hooks = mount(-5.75, -32.433, W)
  hooks.b(steel, 0, 1.879, 0.026, 0.744, 0.049, 0.049)
  for (let i = -2; i <= 2; i++) {
    rail(steel, hooks.p(i * 0.14, 1.892, 0.051), hooks.p(i * 0.14, 1.792, 0.087), 0.011)
    rail(steel, hooks.p(i * 0.14, 1.792, 0.087), hooks.p(i * 0.14, 1.843, 0.126), 0.011)
  }
  surface(-9.524, -31.349, 1.702, 0.96)
  box(coffee, -9.524, 0.769, -31.349, 1.706, 0.038, 0.966, 0.013)
  box(oak, -9.524, 0.791, -31.349, 1.483, 0.009, 0.73)
  for (const x of [-9.96, -9.088]) placeSeat(x, -32.092, S, 'white')
  placeSeat(-9.533, -30.618, N, 'task')
  // One fire point at the far end, another by the landing.
  for (const [x, z] of [
    [-5.299, -33.723],
    [2.368, -21.032],
  ]) {
    cylinder(candy, x, 0.466, z, 0.104, 0.561, 0.102)
    cylinder(black, x, 0.213, z, 0.108, 0.048)
    cylinder(steel, x, 0.765, z, 0.063, 0.065)
    box(black, x + 0.048, 0.812, z, 0.162, 0.034, 0.039)
    box(snow, x, 0.478, z + 0.105, 0.139, 0.188, 0.017)
    stop(x, z, 0.214, 0.21)
  }
  cylinder(enamel, -6.795, 0.288, -12.283, 0.177, 0.558, 0.221)
  cylinder(enamelBlue, -6.795, 0.566, -12.283, 0.232, 0.066)
  stop(-6.795, -12.283, 0.464, 0.464)
  // Red pull station at the edge of the stair partition.
  solid(latte, -2.698, 1.6, -12.028, 0.334, 3.195, 0.709)
  const alarm = mount(-2.531, -12.026, E)
  alarm.b(candy, 0, 1.236, 0.032, 0.128, 0.176, 0.064)
  alarm.b(black, 0, 1.216, 0.064, 0.086, 0.085, 0.023)
  alarm.b(snow, 0, 1.243, 0.078, 0.07, 0.021, 0.014)
  alarm.b(snow, 0, 1.534, 0.008, 0.138, 0.164, 0.015)
  sign('FIRE', ...alarm.p(0, 1.289, 0.066), 0.098, 0.039, E)
  for (let i = 0; i < 5; i++) alarm.b(skirt, 0, 1.578 - i * 0.019, 0.017, 0.107, 0.006, 0.004)
  // Handout rack beside the curved counter.
  const [hx, , hz] = cp(-0.472, 0, R + 0.303)
  const leaflets = mount(hx, hz, -0.472)
  leaflets.b(frosted, 0, 1.132, 0, 0.194, 0.138, 0.061)
  leaflets.b(wine, 0, 1.189, -0.012, 0.176, 0.234, 0.023)
  sign('IU', ...leaflets.p(0, 1.25, 0.014), 0.095, 0.078, -0.472)
  // Daylight wedges across the carpet mirror the divided window lights.
  const rays = canvas(128, 128)
  const fade = rays.createLinearGradient(0, 0, 0, 128)
  fade.addColorStop(0, '#fff3d46a')
  fade.addColorStop(1, '#ffe7ba05')
  rays.fillStyle = fade
  rays.fillRect(0, 0, 128, 128)
  for (let j = 0; j < 3; j++) rays.clearRect(40 * j + 22, 0, 3, 128)
  const sunlight = paintMap(rays.canvas, false, 0.79)
  sunlight.transparent = true
  sunlight.depthWrite = false
  sunlight.blending = T.AdditiveBlending
  function raysAt(x: number, z: number, w: number, span: number, a: number) {
    const g = new T.PlaneGeometry(w, span)
    const pos = g.attributes.position
    for (let k = 0; k < 4; k++) pos.setX(k, pos.getX(k) + (pos.getY(k) / span - 0.5) * span * 0.419)
    g.rotateX(-E).rotateY(a)
    add(g, sunlight, [x, 0.018, z], 1, 1, false)
  }
  raysAt(4.457, -6.267, 2.86, 2.537, N)
  raysAt(-8.101, -6.508, 2.71, 3.015, N)
  raysAt(5.379, -18.866, 3.78, 4.703, E)
  raysAt(6.042, -10.612, 4.02, 3.472, E)
  function panel(x: number, z: number, w = 0.609, d = 0.609, h = 3.16) {
    box(skirt, x, h + 0.014, z, w + 0.087, 0.043, d + 0.087)
    box(paint, x, h - 0.006, z, w + 0.046, 0.018, d + 0.046)
    box(led, x, h - 0.018, z, w - 0.019, 0.013, d - 0.019)
  }
  function spot(x: number, z: number) {
    cylinder(paint, x, 3.174, z, 0.107, 0.043)
    cylinder(led, x, 3.151, z, 0.081, 0.018)
  }
  function vent(x: number, z: number) {
    box(steel, x, 3.186, z, 0.588, 0.026, 0.591)
    box(black, x, 3.167, z, 0.543, 0.013, 0.55)
    for (let i = 0; i < 17; i++) box(skirt, x - 0.253 + i * 0.0314, 3.155, z, 0.014, 0.018, 0.553)
  }
  for (const z of [-7.006, -14.326, -21.646, -28.966, -34.456]) {
    panel(0.387, z, 0.916, 0.916, 3.085)
    vent(-1.055, z - 1.04)
  }
  for (let i = 0; i < 20; i++) {
    const z = -8.272 - i * 1.438
    if (
      Math.abs(z + 14.326) < 0.68 ||
      Math.abs(z + 21.646) < 0.68 ||
      Math.abs(z + 28.966) < 0.68 ||
      Math.abs(z + 34.456) < 0.68
    )
      continue
    spot(0.645, z)
  }
  for (const x of [-9.119, -6.069, -3.019, 3.691, 6.741]) {
    for (const z of [-6.841, -10.501, -15.381, -19.651, -23.311, -25.751, -30.021, -35.511]) {
      if (x < 0 || z < -21.7) panel(x, z, z < -18 ? 1.219 : 0.606, 0.583)
      else if (x > 4) vent(x, z)
    }
  }
  for (const x of [-8.94, -3.37, 5.26]) for (const z of [-8.705, -17.849, -27.954, -32.839]) vent(x, z)
  box(mocha, -5.759, 2.993, -26.083, 10.194, 0.384, 0.213)
  box(mocha, -6.993, 3.039, -18.611, 7.566, 0.299, 0.183)
  box(paint, 2.333, 3.101, -13.183, 0.173, 0.18, 16.312)
  for (const [x, z, w] of [
    [-5.91, -15.38, 7.077],
    [-5.92, -24.631, 8.294],
    [4.63, -7.233, 5.771],
    [4.68, -18.269, 5.796],
  ]) {
    box(black, x, 2.998, z, w, 0.039, 0.042)
    for (const k of [-0.426, 0.18, 0.431]) cylinder(black, x + w * k, 3.089, z, 0.009, 0.189)
    for (let i = 0; i < 5; i++) {
      const u = x + w * (i - 2) * 0.203
      rail(steel, [u, 2.98, z], [u, 2.875, z - 0.047], 0.039, 0.06, 9)
      rail(led, [u, 2.875, z - 0.047], [u, 2.851, z - 0.059], 0.058, 0.056, 9)
    }
  }
  for (const z of [-12.878, -36.506]) {
    box(paint, 0.435, 2.939, z, 0.576, 0.233, 0.112, 0.013)
    cylinder(steel, 0.435, 3.126, z, 0.017, 0.148)
    for (const k of [-1, 1])
      sign('EXIT', 0.435, 2.939, z + k * 0.058, 0.462, 0.201, k === 1 ? S : N, '#e02729', '#fff4d9')
  }
  // Suspended tinsel, tiny colored fairy lights, and folded star ornaments.
  // One instanced draw for the many small bulbs.
  const points: Point[] = [],
    colors: T.Color[] = []
  function string(n: number, at: (t: number) => Point) {
    const samples: T.Vector3[] = []
    for (let i = 0; i <= n; i++) {
      const t = i / n
      const [x, y, z] = at(t),
        h = y - 0.143 * Math.abs(Math.sin(pi * t * 4))
      samples.push(new T.Vector3(x, h, z))
      points.push([x, h - 0.024, z])
      colors.push(new T.Color([0xffd785, 0xd44439, 0x599ffc, 0x61d396, 0xffd99c, 0xff7985][i % 6]))
      if (i % 2 === 0) box(steel, x, h + 0.019, z, 0.085, 0.079, 0.019, 0, 0.793 + rng() * 0.461, i * 0.25)
    }
    add(new T.TubeGeometry(new T.CatmullRomCurve3(samples), n, 0.014, 4, false), steel)
  }
  string(55, (t) => cp(1.129 + t * 1.155, 3.027, R - 0.011))
  string(43, (t) => cp(-1.392 + 0.88 * t, 3.019, R - 0.015))
  string(84, (t) => [-10.591 + t * 9.81, 2.802, -26.047])
  string(62, (t) => [-10.68 + t * 7.226, 2.918, -18.571])
  const bulbs = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.022, 0),
    new T.MeshBasicNodeMaterial(),
    points.length,
  )
  const move = new T.Matrix4()
  points.forEach(([x, y, z], i) => {
    bulbs.setMatrixAt(i, move.makeTranslation(x, y, z))
    bulbs.setColorAt(i, colors[i].multiplyScalar(3.6))
  })
  bulbs.name = 'Seasonal lights · event room'
  root.add(bulbs)
  for (const [x, y, z] of [
    [-1.12, 2.484, -9.751],
    [1.061, 2.751, -10.768],
    [-6.422, 2.519, -25.921],
  ]) {
    rail(steel, [x, 3.19, z], [x, y, z], 0.003, 0.003, 4)
    for (let i = 0; i < 15; i++) {
      const a = i * 2.39996,
        h = (i - 7) * 0.019
      add(
        new T.OctahedronGeometry(0.086)
          .scale(1.536, 0.64, 0.553)
          .rotateZ(h * 8)
          .rotateY(a),
        [paint, steel, enamelBlue, gold][i % 4],
        [x + Math.cos(a) * 0.103, y + h, z - Math.sin(a) * 0.103],
      )
    }
  }
}
