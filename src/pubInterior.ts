// The room above the sandwich shop. The photo sequence is looking towards
// the logo wall, through the patio opening and down the narrow west hall.
import * as T from 'three/webgpu'
import { materialColor } from 'three/tsl'
import { add, box, material, m, rail, type Mat, type Point } from './builder'
import { lettering } from './lettering'
import { randomSource } from './site'
import type { artwork } from './pubRoof'

const pi = Math.PI
function joinery(chevron = false) {
  const r = randomSource(chevron ? 441 : 530)
  const c = document.createElement('canvas')
  c.width = c.height = 1024
  const p = c.getContext('2d')!
  p.fillStyle = '#3c2318'
  p.fillRect(0, 0, 1024, 1024)
  for (let j = 0; j < (chevron ? 4 : 1); j++) {
    p.save()
    if (chevron) {
      p.translate(j * 256, 0)
      p.transform(1, j % 2 ? -1 : 1, 0, 1, 0, j % 2 ? 256 : 0)
    }
    for (let i = -4; i < 17; i++) {
      const w = chevron ? 254 : 1024,
        y = 64 * i
      const g = p.createLinearGradient(0, y, 0, y + 64)
      const tone = 77 + r() * 42
      const rgb = (f: number) =>
        'rgb(' + [tone * f, tone * f * 0.595, tone * f * 0.326].map(Math.round).join(',') + ')'
      for (const [a, b] of [
        [0, 1.5],
        [0.045, 0.95],
        [0.89, 1],
        [1, 0.44],
      ])
        g.addColorStop(a, rgb(b))
      p.fillStyle = g
      p.fillRect(0, y, w, 63)
      for (let k = 0; k < 46; k++) {
        p.strokeStyle = r() > 0.32 ? '#39150425' : '#fdb85c33'
        p.lineWidth = r() * 1.9
        const u = y + 5 + r() * 51
        p.beginPath()
        p.moveTo(0, u)
        p.bezierCurveTo(w * 0.37, u + r() * 22 - 11, w * 0.75, u + r() * 15 - 8, w, u + 1)
        p.stroke()
      }
      for (const x of [7, w - 7])
        for (const v of [y + 11, y + 51]) {
          p.fillStyle = '#392318'
          p.fillRect(x, v, 2.5, 2.8)
        }
    }
    p.restore()
  }
  const a = material(0xffffff, '', 0.55)
  const map = new T.CanvasTexture(c)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  a.map = map
  a.emissiveNode = materialColor.rgb.mul(0.26)
  return a
}
export function pubInterior(graphics: ReturnType<typeof artwork>) {
  const rng = randomSource(500)
  const { sign } = graphics,
    print = lettering()
  const oak = joinery(),
    parquet = joinery(true),
    wainscot = material(0x592911, 'bark', 0.48, 0.09, 0.12)
  const dark = material(0x241e21, '', 0.49, 0.25),
    metal = material(0x908581, '', 0.4, 0.53)
  const cherry = material(0xb21d21, 'concrete', 0.225, 0, 0.18)
  const top = material(0x85351e, 'bark', 0.23, 0.1, 0.1)
  const glow = (color: number, power: number) => {
    const mat = material(color)
    mat.emissiveNode = materialColor.rgb.mul(power)
    return mat
  }
  const warm = glow(0xffb466, 4.6),
    bulbs = [warm, glow(0xde1223, 4.8), glow(0x264af8, 6.3), glow(0x47ab55, 4)]
  const along = pi / 2
  // Entry desk wall with two openings and a third glazed light.
  for (const [z, w] of [
    [-11.19, 0.3],
    [-7.95, 2.69],
    [-5.349, 0.448],
    [-4.456, 0.31],
  ]) {
    box(parquet, 4.026, 5.055, z, 0.156, 2.97, w, 0, 1, 0, 2.13)
    box(wainscot, 4.123, 4.036, z, 0.066, 0.971, w)
    for (let i = 0; i < w - 0.067; i += 0.067)
      box(wainscot, 4.163, 4.036, z - w / 2 + i + 0.036, 0.028, 0.954, 0.042, 0, 0.85 + 0.45 * rng())
    box(top, 4.171, 4.555, z, 0.147, 0.117, w + 0.017)
  }
  box(oak, 4.011, 6.127, -7.8, 0.286, 0.568, 6.974)
  box(dark, 4.072, 6.418, -7.8, 0.282, 0.086, 6.974)
  for (const z of [-11.023, -9.308, -6.617, -5.582, -5.126, -4.59]) {
    box(wainscot, 4.046, 4.716, z, 0.232, 2.347, 0.063)
  }
  box(m.pane, 4.029, 4.726, -4.846, 0.039, 2.32, 0.53)
  box(dark, 4.04, 4.433, -4.846, 0.074, 0.052, 0.575)
  // Circular enamel pub crest and the enamel Kirkwood blade from the photos.
  rail(m.white, [4.111, 5.216, -8.078], [4.164, 5.216, -8.078], 0.603, 0.603, 64)
  sign(graphics.badge, 4.173, 5.216, -8.078, 1.187, 1.187, along, 1.19)
  print('E  K I R K W O O D   AV   500', 4.167, 6.084, -5.769, 1.786, 0.257, along, '#13514a', '#e7efdf')
  box(dark, 4.17, 5.937, -10.132, 0.172, 0.312, 0.552)
  print('EXIT', 4.262, 5.942, -10.132, 0.506, 0.247, along, '#07734b', '#c9ffca')
  box(bulbs[3], 4.214, 6.107, -10.132, 0.166, 0.035, 0.442)
  box(cherry, 4.21, 4.866, -5.353, 0.173, 0.27, 0.173)
  // Framed ink panoramas in a single shared print, behind the bevels.
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#caa575'
  ctx.fillRect(0, 0, 1024, 512)
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 15; i++) {
      const x = i * 69 - 12 + 22 * rng(),
        v = 133 + j * 69,
        y = v - rng() * 71
      ctx.fillStyle = ['#764b36', '#ab8a60', '#313338', '#712421', '#c8b599'][Math.floor(rng() * 5)]
      ctx.fillRect(x, y, 69, 114)
      ctx.fillStyle = '#40221a'
      ctx.fillRect(x - 4, y - 5, 76, 9)
      for (let n = 0; n < 3; n++)
        for (let k = 0; k < 4; k++) {
          ctx.fillStyle = rng() > 0.7 ? '#e2c8a2' : '#272628'
          ctx.fillRect(x + 5 + k * 16, y + 12 + n * 24, 9, 16)
        }
    }
  ctx.fillStyle = '#e8cec0'
  ctx.font = 'bold 28px Georgia'
  ctx.fillText('B L O O M I N G T O N', 36, 475)
  const photo = material(0xffffff)
  photo.map = new T.CanvasTexture(canvas)
  photo.map.colorSpace = T.SRGBColorSpace
  photo.emissiveNode = materialColor.rgb.mul(0.35)
  const frame = (x: number, y: number, z: number, w: number, h: number, rot: number) => {
    box(dark, x, y, z, w + 0.102, h + 0.102, 0.067, 0, 0.77, rot)
    add(
      new T.PlaneGeometry(w, h).rotateY(rot),
      photo,
      [x + 0.037 * Math.sin(rot), y, z + 0.037 * Math.cos(rot)],
      1,
      1,
      false,
    )
  }
  for (const z of [-8.956, -7.198]) for (const y of [4.879, 5.492]) frame(4.15, y, z, 0.432, 0.457, along)
  box(top, 4.437, 4.053, -7.942, 0.487, 0.986, 0.968, 0.021)
  box(dark, 4.499, 4.573, -7.942, 0.728, 0.065, 1.057, 0.019)
  box(dark, 4.54, 3.578, -10.12, 1.025, 0.017, 1.05)
  for (const i of [-1, 0, 1]) {
    const z = -8.936 + 0.138 * i
    rail(i === 0 ? metal : cherry, [4.245, 4.621, z], [4.245, 4.842, z], 0.034)
    rail(dark, [4.245, 4.842, z], [4.245, 4.91, z], 0.017)
  }
  // The full opening has a rolled sash and a drink shelf facing the terrace.
  for (let i = 0; i < 6; i++) box(dark, 7.717, 6.081 - i * 0.038, -4.434, 4.719, 0.031, 0.118)
  box(top, 7.717, 4.513, -4.369, 4.626, 0.096, 0.374)
  for (let j = 0; j < 4; j++) box(wainscot, 7.714, 3.674 + j * 0.229, -4.322, 4.72, 0.226, 0.098)
  for (const x of [5.34, 10.081]) box(dark, x, 4.82, -4.375, 0.103, 2.56, 0.219)
  for (const u of [3.947, 11.58]) {
    rail(dark, [u, 5.536, -4.29], [u, 5.694, -4.023], 0.038)
    for (const side of [-1, 1]) {
      box(dark, u + side * 0.125, 5.69, -4.002, 0.217, 0.163, 0.099, 0, 1, side * 0.56)
      box(m.lamp, u + side * 0.16, 5.69, -3.949, 0.17, 0.14, 0.024, 0, 1, side * 0.56)
    }
  }
  function stool(x: number, z: number) {
    rail(dark, [x, 4.249, z], [x, 4.319, z], 0.184, 0.172, 22)
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        rail(dark, [x + 0.169 * s, 3.55, z + 0.169 * t], [x + 0.113 * s, 4.25, z + 0.113 * t], 0.022, 0.017, 6)
        rail(
          dark,
          [x + 0.148 * s, 3.815, z + 0.148 * t],
          [x + 0.148 * t, 3.815, z - 0.148 * s],
          0.014,
          0.014,
          5,
        )
      }
  }
  function high(x: number, z: number, r: number, mat: Mat) {
    rail(dark, [x, 3.558, z], [x, 3.591, z], 0.268, 0.243, 16)
    rail(dark, [x, 3.56, z], [x, 4.6, z], 0.039)
    rail(mat, [x, 4.558, z], [x, 4.622, z], r, r - 0.012, 40)
    for (const a of [0, 2.15, 4.22]) stool(x + 0.64 * Math.sin(a), z + 0.64 * Math.cos(a))
    rail(dark, [x, 4.624, z], [x, 4.713, z], 0.097, 0.069)
  }
  high(6.63, -5.096, 0.479, top)
  high(9.137, -5.114, 0.448, top)
  // West corridor and tap room. Open spans lead off the stair landing.
  box(oak, 2.05, 4.995, -4.372, 3.92, 3, 0.127)
  box(oak, 3.982, 5.031, -16.42, 0.162, 3, 10.27)
  box(wainscot, 2.072, 5.01, -21.57, 3.99, 3.11, 0.162)
  box(oak, 0.29, 5.037, -12.932, 0.127, 2.981, 17.273)
  box(wainscot, 0.398, 4.051, -12.938, 0.127, 0.954, 17.292)
  box(top, 0.455, 4.55, -12.938, 0.255, 0.073, 17.28)
  for (let i = 0; i < 5; i++) {
    const z = -5.667 - i * 3.164
    high(1.39, z, 0.473, i % 2 ? top : cherry)
    if (i % 2 === 0) frame(0.416, 5.317, z, 1.372, 0.77, along)
    else {
      box(wainscot, 1.31, 5, z + 0.811, 1.881, 3, 0.109)
      frame(1.334, 5.299, z + 0.888, 1.196, 0.725, 0)
      box(top, 1.31, 4.669, z + 0.916, 1.932, 0.076, 0.215)
      print('DUNNKIRK  SQUARE', 1.232, 6.035, z + 0.887, 1.596, 0.269, 0, '#214377')
    }
  }
  for (let i = 0; i < 3; i++) {
    const z = -12.433 - i * 2.71
    box(dark, 3.791, 5.717, z, 1.437, 0.849, 0.11, 0, 1, -along)
    sign(i === 1 ? graphics.neon : graphics.tv, 3.723, 5.716, z, 1.352, 0.764, -along, 1.48)
    box(m.pane, 3.839, 4.824, z, 1.36, 0.742, 0.081, 0, 0.94, -along)
    box(top, 3.715, 4.465, z, 0.341, 0.073, 1.534)
    box(dark, 3.753, 4.813, z, 0.11, 0.783, 0.069)
  }
  sign(graphics.neon, 0.381, 5.433, -8.77, 0.889, 0.663, along, 1.77)
  sign(graphics.bar, 2.274, 5.949, -21.463, 2.381, 0.516, 0, 1.64)
  for (const y of [4.916, 5.413]) sign(graphics.shelf, 2.147, y, -21.421, 3.32, 0.421)
  box(wainscot, 2.06, 4.031, -20.166, 3.518, 0.914, 0.691)
  box(top, 2.06, 4.523, -20.155, 3.665, 0.112, 0.81)
  for (const x of [1.11, 2.02, 2.961]) stool(x, -19.489)
  // Distinct flooring, suspended conduit, warm downlights and colored lamps.
  for (const [x, z, w, d] of [
    [2.043, -12.949, 3.888, 17.333],
    [7.944, -6.684, 7.928, 4.782],
  ]) {
    const g = new T.PlaneGeometry(w, d).rotateX(-pi / 2)
    const planks = x < 4
    const floor = planks ? oak : material(0xb2735c, 'brick', 0.98, 0, 0.14)
    add(g, floor, [x, 3.562, z], planks ? 0.49 : 0.65, planks ? 2.44 : 2.1)
    box(dark, x, 6.399, z, w, 0.075, d)
    for (let i = 0; i < 4; i++) {
      const a = x + (i - 1.5) * w * 0.234
      rail(i === 1 ? cherry : metal, [a, 6.26, z - d * 0.5], [a, 6.26, z + d * 0.5], 0.018)
    }
  }
  rail(metal, [3.56, 6.044, -21.2], [3.56, 6.044, -5.1], 0.18, 0.18, 18)
  for (let i = 0; i < 22; i++)
    add(new T.TorusGeometry(0.18, 0.011, 5, 18), dark, [3.56, 6.044, -5.52 - i * 0.735])
  for (let i = 0; i < 3; i++) {
    const z = -5.16 - i * 1.494
    rail(dark, [4.14, 6.227, z], [11.64, 6.227, z], 0.029)
    for (let j = 0; j < 4; j++) rail(warm, [4.72 + 2.035 * j, 6.344, z], [4.72 + 2.035 * j, 6.351, z], 0.079)
  }
  for (let i = 0; i < 69; i++) {
    const z = -4.855 - i * 0.239
    const y = 6.15 + 0.116 * Math.cos(i * 0.579)
    rail(dark, [1.735, y, z], [1.735, 6.15 + 0.116 * Math.cos((i + 1) * 0.579), z - 0.239], 0.012)
    rail(dark, [1.735, y, z], [1.735, y - 0.065, z], 0.028)
    add(new T.SphereGeometry(0.038, 9, 7), bulbs[i % 4], [1.735, y - 0.095, z])
  }
}
