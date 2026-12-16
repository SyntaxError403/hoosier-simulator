import * as T from 'three/webgpu'
import { phone, safeStart } from './resources'
import { turfBlades } from './turf'
import { crowd } from './crowd'
import { field, randomSource } from './site'
import { m, material, rail, add, box } from './builder'
import { texture, positionWorld, normalMap } from 'three/tsl'

const [X, Z, Y] = field
const yard = 0.9144,
  edge = 80 * 0.3048,
  line = 0.1016
const cream = '#f6f5e9',
  crimson = '#891226'
function markings() {
  const c = document.createElement('canvas')
  c.width = phone || safeStart ? 1024 : 2048
  c.height = c.width * 2
  const g = c.getContext('2d')!
  g.translate(c.width / 2, c.height / 2)
  g.scale(c.width / 74, c.width / 74)
  const rect = (x: number, z: number, w: number, h: number, ink = cream) => {
    g.fillStyle = ink
    g.fillRect(x - w / 2, z - h / 2, w, h)
  }
  function text(
    s: string,
    x: number,
    z: number,
    w: number,
    h: number,
    font = '900 110px Georgia, serif',
    ink = cream,
  ) {
    g.save()
    g.translate(x, z)
    g.font = font
    g.fillStyle = ink
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    const met = g.measureText(s)
    g.scale(w / met.width, h / Math.max(1, met.actualBoundingBoxAscent + met.actualBoundingBoxDescent))
    g.fillText(s, 0, (met.actualBoundingBoxAscent - met.actualBoundingBoxDescent) * 0.5)
    g.restore()
  }
  rect(0, 0, 74, 148, '#225233')
  rect(0, 0, 2 * edge + 3.66, 120 * yard + 3.66)
  rect(0, 0, 2 * edge, 120 * yard, '#327343')
  for (let k = -50; k < 50; k += 5)
    rect(0, (k + 2.5) * yard, edge * 2, yard * 5, k % 10 === 0 ? '#215e32' : '#22582b')
  for (const s of [-1, 1]) {
    rect(0, s * 55 * yard, edge * 2, 10 * yard, crimson)
    g.save()
    if (s === 1) g.rotate(Math.PI)
    for (let k = 0; k < 7; k++) text('INDIANA'[k], (k - 3) * 6.08, -55 * yard, 5.45, 5.97)
    g.restore()
    for (let k = -67; k <= 67; k++) rect(edge * s + s * 3.95, k * yard, line, 0.44, '#c9d5bc')
    for (let k = -34; k < 34; k++) rect(k * yard, s * 58.8, 0.5, line, '#c9d5bc')
  }
  for (let k = -50; k <= 50; k++) {
    const z = k * yard
    if (k % 5 === 0) rect(0, z, edge * 2, line)
    else
      for (const s of [-1, 1]) {
        rect(s * (edge - 0.635), z, 0.61, line)
        rect(s * 6.4, z, 0.61, line)
      }
    if (k % 10 === 0 && Math.abs(k) < 50)
      for (const s of [-1, 1]) {
        g.save()
        g.translate(s * 17.06, z)
        g.rotate((-s * Math.PI) / 2)
        const n = String(50 - Math.abs(k))
        for (let i = 0; i < 2; i++) text(n[i], (i - 0.5) * 1.41, 0, 1.05, 1.83, 'bold 128px Arial')
        if (k) {
          const dir = Math.sign(k) * s
          g.beginPath()
          g.moveTo(dir * 1.53, -0.6)
          g.lineTo(dir * 2.32, -0.38)
          g.lineTo(dir * 1.53, -0.16)
          g.fillStyle = cream
          g.fill()
        }
        g.restore()
      }
  }
  for (const s of [-1, 1]) {
    g.save()
    g.translate(s * 11.57, -s * 22.86)
    g.rotate((-s * Math.PI) / 2)
    text('B1G', 0, 0, 6.83, 2.65, '900 124px Arial Black, Arial')
    g.restore()
    g.save()
    g.translate(s * 11.4, s * 22.86)
    g.rotate((-s * Math.PI) / 2)
    text('MERCHANTS', 0, -0.86, 8, 1.12)
    text('BANK', 0, 0.44, 4.74, 1.08)
    text('F I E L D', 0, 1.58, 3.88, 0.69)
    g.restore()
    rect(0, s * 47 * yard, 0.91, line)
  }
  // Indiana silhouette with a field-painted trident. For a south-facing camera,
  // the emblem reads from the west grandstand.
  g.save()
  g.rotate(Math.PI / 2)
  const state = new Path2D(
    'M-3.8 -5.22 L-2.7 -4.89 -1.55 -5.51 3.43 -5.51 3.6 2.28 2.49 2.44 2.13 3.09 1.44 3.05 1.06 3.95 .32 4.39 -.27 4.31 -.7 4.95 -1.48 4.5 -2.26 4.78 -2.92 4.44 -3.26 5.07 -4.04 4.92 -3.75 3.85 -3.11 2.32 -3.53 1.65 Z',
  )
  g.fillStyle = crimson
  g.fill(state)
  g.lineWidth = 0.147
  g.strokeStyle = cream
  g.stroke(state)
  rect(0, -0.4, 0.87, 5.77)
  rect(0, -3.3, 2.11, 0.59)
  rect(0, 2.53, 2.24, 0.65)
  for (const s of [-1, 1]) {
    rect(1.92 * s, -0.93, 0.74, 3.01)
    rect(1.92 * s, -2.42, 1.67, 0.61)
    g.beginPath()
    g.moveTo(1.92 * s, 0.45)
    g.lineTo(1.92 * s, 0.67)
    g.lineTo(1.39 * s, 1.24)
    g.lineTo(0, 1.24)
    g.lineWidth = 0.74
    g.stroke()
  }
  g.restore()
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 12
  return map
}
export function football(scene: T.Object3D) {
  const a = new T.MeshLambertNodeMaterial()
  const point = positionWorld.xz
  const fieldMap = markings()
  a.userData.venueMap = fieldMap
  a.colorNode = texture(fieldMap).rgb.mul(texture(m.lawn.map!, point.div(2.4)).g.mul(1.03).add(0.26))
  a.normalNode = normalMap(texture(m.lawn.normalMap!, point.div(2.4)).xyz)
  const mesh = new T.Mesh(new T.PlaneGeometry(74, 148).rotateX(-Math.PI / 2), a)
  mesh.position.set(X, Y + 0.015, Z)
  mesh.receiveShadow = true
  scene.add(mesh)
  const yellow = material(0xffd13d, '', 0.46, 0.21),
    pad = material(0x9f1030),
    orange = material(0xff5e0c)
  for (const s of [-1, 1]) {
    const back = Z + 57 * s,
      bar = Z + 60 * yard * s
    rail(pad, [X, Y, back], [X, Y + 1.88, back], 0.248, 0.243, 32)
    for (const h of [0.18, 1.64])
      rail(m.white.clone(), [X, Y + h, back], [X, Y + h + 0.03, back], 0.249, 0.249, 32)
    const curve = new T.CatmullRomCurve3(
      [
        [X, Y + 1.8, back],
        [X, Y + 2.54, back],
        [X, Y + 2.99, back - 0.45 * s],
        [X, Y + 3.048, bar],
      ].map((v) => new T.Vector3(...v)),
    )
    add(new T.TubeGeometry(curve, 25, 0.112, 14, false), yellow)
    rail(yellow, [X - 2.82, Y + 3.048, bar], [X + 2.82, Y + 3.048, bar], 0.081, 0.081, 18)
    for (const side of [-1, 1]) {
      const x = X + side * 2.8194
      rail(yellow, [x, Y + 3.048, bar], [x, Y + 12.19, bar], 0.065, 0.041, 16)
      for (const k of [50, 60])
        box(orange, X + side * (edge + 0.07), Y + 0.25, Z + s * yard * k, 0.112, 0.47, 0.112, 0.018)
    }
  }
  // Match blades to paint in the same 74 × 148 m field coordinates.
  // A quarter-size CPU mask is sufficient even for narrow hash marks.
  const patch = document.createElement('canvas')
  patch.width = 1024
  patch.height = 2048
  const paint = patch.getContext('2d')!
  paint.drawImage(fieldMap.image, 0, 0, 1024, 2048)
  const pixels = paint.getImageData(0, 0, 1024, 2048).data
  patch.width = patch.height = 0
  const at = (x: number, z: number) =>
    4 * (Math.floor(512 + ((x - X) * 1024) / 74) + 1024 * Math.floor(1024 + ((z - Z) * 1024) / 74))
  const grass = turfBlades(scene, {
    y: Y + 0.016,
    cut: 0.036,
    stripeWidth: 5 * yard,
    color: 0x245733,
    seed: 1960,
    contains(x, z) {
      return Math.abs(x - X) < edge && Math.abs(z - Z) < 50 * yard && pixels[at(x, z)] < 120
    },
  })
  const viewers = crowd(scene, field, randomSource(1960))
  return (dt: number, camera?: T.PerspectiveCamera) => {
    viewers(dt, camera)
    if (camera && Math.abs(camera.position.x - X) < edge + 15 && Math.abs(camera.position.z - Z) < 65)
      grass(camera)
  }
}
