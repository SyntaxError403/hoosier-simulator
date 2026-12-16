import * as T from 'three/webgpu'
import { m, add, box, rail, material, type Point, type Mat } from './builder'
import { level, randomSource } from './site'
import { glazed } from './facades'

// IU Archives P0025871 shows the projecting hood and Roman dial, two
// louver bays and eighteen courses of interlocking pantiles.
// https://digitalcollections.iu.edu/concern/images/vx023h12d?locale=en
const pi = Math.PI
const clay = material(0xc26941, 'concrete', 1, 0, 0.196)
clay.roughnessMap = null
clay.envMapIntensity = 0.265
const iron = material(0x272a29, '', 0.71, 0.18)
const chalk = material(0xf4efdf, 'limestone', 1, 0, 0.179)
const sill = material(0xe4ded0, 'limestone', 0.988, 0, 0.281)
const eaves = 28.21,
  reach = 3.73,
  rise = 7.265

// Each course overlaps the next. Raised arcs, shadowed upstands and lower
// returns give the red clay its silhouette even at grazing angles.
function pantiles(x: number, y: number, z: number, a: number, seed: number) {
  const rnd = randomSource(seed)
  const xyz: number[] = [],
    tint: number[] = []
  const quad = (p: Point, q: Point, r: Point, s: Point, value: number) => {
    xyz.push(...p, ...q, ...r, ...p, ...r, ...s)
    for (let k = 0; k < 6; k++) tint.push(value)
  }
  for (let row = 0; row < 18; row++) {
    const h0 = row / 18,
      h1 = (row + 1) / 18
    const r0 = reach * (1 - h0),
      r1 = reach * (1 - h1)
    const n = Math.ceil((r0 * 2) / 0.209)
    for (let tile = 0; tile < n; tile++) {
      const u0 = -r0 + (2 * r0 * tile) / n,
        u1 = u0 + (2 * r0) / n
      const shade = 0.797 + rnd() * 0.318
      const points = (t: number): [Point, Point, Point] => {
        const u = u0 + (u1 - u0) * t
        const h = 0.047 * Math.sin(pi * t)
        const top = Math.max(-r1, Math.min(r1, u))
        return [
          [u, eaves + h0 * rise - 0.032, r0 + 0.036],
          [u, eaves + h0 * rise, r0 + 0.061 + h],
          [top, eaves + h1 * rise, r1 + h * 0.89],
        ]
      }
      let [lip, p, q] = points(0)
      for (let k = 1; k <= 3; k++) {
        const [nextLip, b, c] = points(k / 3)
        quad(p, b, c, q, shade)
        quad(lip, nextLip, b, p, shade * 0.579)
        lip = nextLip
        p = b
        q = c
      }
    }
    const hip = (t: number): Point => {
      const r = reach * (1 - t) + 0.029
      return [
        x + Math.cos(a) * r + Math.sin(a) * r,
        y + eaves + t * rise + 0.046,
        z + Math.cos(a) * r - Math.sin(a) * r,
      ]
    }
    rail(clay, hip(h0 - 0.003), hip(h1 + 0.002), 0.123, 0.094, 8, 0.958 + rnd() * 0.186)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(2 * tint.length), 2))
  g.computeVertexNormals()
  add(g.rotateY(a), clay, [x, y, z], 1, 1.78)
  const color = g.getAttribute('color')
  tint.forEach((v, i) => color.setXYZ(i, v, v, v))
}

function dial() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 768
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#f4edde'
  ctx.fillRect(0, 0, 768, 768)
  ctx.translate(384, 384)
  ctx.fillStyle = ctx.strokeStyle = '#202426'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = 'bold 105px Georgia, serif'
  for (const [r, w] of [
    [375, 7],
    [327, 4],
    [208, 3],
    [44, 9],
  ]) {
    ctx.lineWidth = w
    ctx.beginPath()
    ctx.arc(0, 0, r, 0, pi * 2)
    ctx.stroke()
  }
  for (let k = 0; k < 60; k++) {
    ctx.fillRect(k % 5 ? -3 : -5, -372, k % 5 ? 6 : 10, k % 5 ? 20 : 37)
    if (k % 5 === 0)
      ctx.fillText(
        ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][k / 5],
        0,
        -263,
        112,
      )
    ctx.rotate(pi / 30)
  }
  const mat = material(0xffffff, '', 0.94)
  mat.map = new T.CanvasTexture(canvas)
  mat.map.colorSpace = T.SRGBColorSpace
  mat.map.anisotropy = 8
  return mat
}

export function studentTower() {
  const x = 93,
    z = -45,
    y = level(x, z)
  const face = dial()
  box(m.stone, x, y + 13.623, z, 6.686, 28.521, 6.686, 0, 0.922, 0, 2.78)
  for (const [h, w, t] of [
    [0.192, 7.115, 0.564],
    [0.612, 7.174, 0.204],
    [5.21, 7.178, 0.162],
    [16.586, 7.083, 0.187],
    [27.886, 7.13, 0.18],
    [28.012, 7.384, 0.114],
    [28.135, 7.553, 0.147],
  ])
    box(sill, x, y + h, z, w, t, w)
  for (const u of [-1, 1])
    for (const v of [-1, 1]) box(m.stone, x + u * 3.139, y + 12.287, z + v * 3.139, 0.783, 24.842, 0.783)
  for (let i = 0; i < 4; i++) {
    const a = (i * pi) / 2
    const point = (u: number, h: number, d: number): Point => [
      x + u * Math.cos(a) + d * Math.sin(a),
      y + h,
      z + d * Math.cos(a) - u * Math.sin(a),
    ]
    const block = (mat: Mat, u: number, h: number, d: number, w: number, b: number, l: number, tint = 1) =>
      box(mat, ...point(u, h, d), w, b, l, 0, tint, a)
    for (let j = 0; j < 22; j++) block(m.cast, 0, 0.912 + j * 0.711, 3.351, 5.55, 0.016, 0.023, 0.763)
    for (const [u, h, w, b] of [
      [0, 2.816, 0.972, 3.776],
      [-0.864, 7.528, 0.974, 3.956],
      [0.864, 7.528, 0.974, 3.956],
      [0, 13.923, 0.98, 4.213],
    ]) {
      glazed(...point(u, h, 3.364), w, b, a)
      block(sill, u, h - b * 0.5 - 0.072, 3.428, w + 0.262, 0.154, 0.259)
      block(sill, u, h + b * 0.5 + 0.117, 3.428, w + 0.726, 0.224, 0.323)
      for (const s of [-1, 1]) block(m.stone, u + s * (w * 0.5 + 0.091), h, 3.392, 0.122, b, 0.161)
    }
    // Twin acoustic shutters below the clock.
    block(m.iron, 0, 19.321, 3.392, 3.205, 4.825, 0.081)
    for (let j = 0; j < 25; j++)
      add(
        new T.BoxGeometry(3.125, 0.112, 0.198).rotateX(0.586).rotateY(a),
        sill,
        point(0, 17.097 + j * 0.184, 3.529),
        0.89,
      )
    for (const u of [-1.622, 0, 1.622]) block(m.stone, u, 19.313, 3.579, 0.127, 4.851, 0.204)
    for (const h of [16.842, 21.741, 22.211]) block(sill, 0, h, 3.529, 3.623, 0.204, 0.529)
    for (const s of [-1, 1]) {
      block(m.stone, s * 1.831, 19.367, 3.431, 0.267, 5.356, 0.327)
      block(iron, s * 2.586, 27.26, 3.364, 0.386, 0.467, 0.081)
      block(m.stone, s * 2.953, 24.999, 3.476, 1.469, 0.458, 0.681)
      block(sill, s * 2.953, 25.258, 3.597, 1.596, 0.154, 0.927)
      block(sill, s * 2.961, 24.303, 3.558, 0.596, 0.961, 0.447)
      for (let t = -1; t <= 1; t++) block(sill, s * 2.961 + t * 0.212, 23.727, 3.52, 0.162, 0.229, 0.334)
    }
    const center = 24.963
    // A semicircular limestone archivolt projects above each clock.
    const arch = (radius: number, t: number, d: number, depth: number, mat: Mat) => {
      const path = new T.Shape()
      path.absarc(0, 0, radius + t, 0, pi, false)
      path.absarc(0, 0, radius, pi, 0, true)
      path.closePath()
      add(
        new T.ExtrudeGeometry(path, { depth, bevelEnabled: false, curveSegments: 20 }).rotateY(a),
        mat,
        point(0, center, d),
      )
    }
    arch(2.073, 0.453, 3.289, 0.577, m.stone)
    arch(2.414, 0.138, 3.324, 0.673, sill)
    arch(2.051, 0.112, 3.761, 0.122, m.cast)
    rail(m.stone, point(0, center, 3.292), point(0, center, 3.526), 2.08, 2.08, 56)
    rail(m.cast, point(0, center, 3.521), point(0, center, 3.622), 1.967, 1.877, 56)
    const ring = (radius: number, d: number, r: number, mat: Mat) =>
      add(new T.TorusGeometry(radius, r, 6, 56).rotateY(a), mat, point(0, center, d))
    ring(1.866, 3.63, 0.088, chalk)
    ring(1.768, 3.644, 0.041, iron)
    add(new T.CircleGeometry(1.765, 64).rotateY(a), face, point(0, center, 3.647), 1, 1, false)
    for (const [angle, length, width, d] of [
      [pi / 6, 1.491, 0.061, 3.702],
      [(-2.916 * pi) / 6, 1.134, 0.078, 3.754],
    ]) {
      const hand = new T.Shape([
        new T.Vector2(-width, -0.282),
        new T.Vector2(-width * 0.637, length * 0.631),
        new T.Vector2(-width * 1.498, length * 0.756),
        new T.Vector2(0, length),
        new T.Vector2(width * 1.498, length * 0.756),
        new T.Vector2(width * 0.637, length * 0.631),
        new T.Vector2(width, -0.282),
      ])
      add(
        new T.ExtrudeGeometry(hand, { depth: 0.035, bevelEnabled: false }).rotateZ(angle).rotateY(a),
        iron,
        point(0, center, d),
      )
    }
    rail(iron, point(0, center, 3.647), point(0, center, 3.858), 0.131, 0.118, 18)
    rail(m.brass, point(0, center, 3.857), point(0, center, 3.886), 0.069, 0.069, 16)
    pantiles(x, y, z, a, 7603 + i)
  }
  rail(iron, [x, y + 35.445, z], [x, y + 35.826, z], 0.146, 0.076, 12)
  add(new T.SphereGeometry(0.136, 12, 8), m.brass, [x, y + 35.859, z], 0.743)
}
