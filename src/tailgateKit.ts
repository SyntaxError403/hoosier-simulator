import * as T from 'three/webgpu'
import { parts } from './streetParts'
import { randomSource } from './site'

const red = 0xa81029,
  ivory = 0xfff3d9,
  steel = 0x818385,
  black = 0x252226
const body = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.66, metalness: 0.11 })
const pi = Math.PI
function print(w: number, h: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  paint(canvas.getContext('2d')!)
  const map = new T.CanvasTexture(canvas)
  map.anisotropy = 4
  map.colorSpace = T.SRGBColorSpace
  return new T.MeshStandardMaterial({ map, side: T.DoubleSide, roughness: 0.86 })
}
// Match the interlocked monogram on the other campus banners.
function monogram(c: CanvasRenderingContext2D, x: number, y: number, height: number) {
  c.save()
  c.translate(x, y)
  c.scale(height / 155, height / 155)
  c.fill(
    new Path2D(
      'M-24 0 H24 V12 H13 V94 H35 V30 H27 V18 H67 V30 H59 V106 L48 118 H13 V143 H27 V155 H-27 V143 H-13 V118 H-48 L-59 106 V30 H-67 V18 H-27 V30 H-35 V94 H-13 V12 H-24Z',
    ),
  )
  c.restore()
}

export function shadeTent(style: number) {
  const group = new T.Group()
  const p = parts(group, body)
  const light = style === 1
  const ink = light ? '#90142a' : '#fff4d9',
    fabric = light ? '#fff4d9' : '#a91025'
  const canopy = print(1024, 512, (c) => {
    c.fillStyle = fabric
    c.fillRect(0, 0, 1024, 512)
    c.fillStyle = ink
    if (style === 2) for (let i = 0; i < 12; i++) c.fillRect(14 + 85 * i, 0, 32, 512)
    else monogram(c, 512, 172, 174)
    const shade = c.createLinearGradient(0, 0, 0, 512)
    shade.addColorStop(0, '#ffffff30')
    shade.addColorStop(0.8, '#08090e12')
    shade.addColorStop(1, '#07090a30')
    c.fillStyle = shade
    c.fillRect(0, 0, 1024, 512)
  })
  const hem = print(1024, 96, (c) => {
    c.fillStyle = style === 2 ? ink : fabric
    c.fillRect(0, 0, 1024, 96)
    c.fillStyle = style === 2 ? fabric : ink
    c.fillRect(0, 1, 1024, 3)
    c.fillRect(0, 88, 1024, 6)
    c.font = '900 62px Georgia'
    c.textAlign = 'center'
    c.fillText(['I N D I A N A', 'H O O S I E R S', 'G O   I U'][style], 512, 69)
    for (const x of [92, 932]) monogram(c, x, 13, 64)
  })
  // Correct for perspective by tapering the UV coordinates with the roof.
  const roof = new T.PlaneGeometry(3.32, 1, 20, 10)
  const { position, uv } = roof.attributes
  for (let i = 0; i < position.count; i++) {
    const u = position.getX(i),
      v = 1 - uv.getY(i)
    const sag = 0.067 * Math.sin(pi * v) * Math.cos((pi * u) / 3.32)
    position.setXYZ(i, u * v, 3.38 - 1.014 * v - sag, 1.66 * v - sag)
    uv.setX(i, 0.5 + (u * v) / 3.32)
  }
  roof.computeVertexNormals()
  const skirt = new T.PlaneGeometry(3.32, 0.285).translate(0, 2.225, 1.66)
  for (let i = 0; i < 4; i++) {
    const a = (i * pi) / 2
    for (const mesh of [new T.Mesh(roof, canopy), new T.Mesh(skirt, hem)]) {
      mesh.rotation.y = a
      mesh.castShadow = mesh.receiveShadow = true
      group.add(mesh)
    }
    const x = 1.58 * Math.sign(Math.sin(a + pi / 4)),
      z = 1.58 * Math.sign(Math.cos(a + pi / 4))
    p.rail([x, -0.23, z], [x, 2.34, z], 0.024, steel)
    p.rail([x, 2.32, z], [0, 3.35, 0], 0.016, steel)
    p.box(black, x, 1.27, z, 0.066, 0.118, 0.066)
    p.box(black, x, 2.179, z, 0.074, 0.171, 0.074)
    p.box(light ? red : ivory, x, 1.191, z, 0.056, 0.031, 0.056)
    for (let j = 0; j < 5; j++)
      for (const s of [-1, 1]) {
        const a = (j / 5) * 2 - 1,
          b = ((j + 1) / 5) * 2 - 1
        const y = 2.19 + s * 0.112
        p.rail([x * a, y, z], [x * b, 4.38 - y, z], 0.01, steel)
        p.rail([x, y, z * a], [x, 4.38 - y, z * b], 0.01, steel)
      }
  }
  p.done().castShadow = true
  return group
}

// Flags share two deforming cloth meshes regardless of the number of poles.
export function pennant(invert: boolean) {
  const group = new T.Group()
  const p = parts(group, body)
  p.rail([0, -0.1, 0], [0, 5.12, 0], 0.023, steel)
  p.add(new T.SphereGeometry(0.063, 12, 9).translate(0, 5.156, 0), 0xe9c984)
  p.done()
  const fabric = print(512, 320, (c) => {
    c.fillStyle = invert ? '#fef0cb' : '#ac1028'
    c.fillRect(0, 0, 512, 320)
    c.fillStyle = invert ? '#a41025' : '#fff2d9'
    c.fillRect(0, 0, 16, 320)
    if (invert)
      for (let i = 0; i < 5; i++) {
        c.fillRect(i * 112, 0, 49, 35)
        c.fillRect(i * 112, 285, 49, 35)
      }
    monogram(c, 252, 52, 216)
  })
  const g = new T.PlaneGeometry(1, 1, 26, 9)
  const flag = new T.Mesh(g, fabric)
  flag.rotation.y = 0.43
  flag.frustumCulled = false
  group.add(flag)
  const { position, uv } = g.attributes
  function tick(t: number) {
    for (let i = 0; i < position.count; i++) {
      const u = uv.getX(i),
        v = uv.getY(i)
      const beat = 11 * u - 4.8 * t + v * 0.92 + (invert ? 1.4 : 0)
      position.setXYZ(
        i,
        1.61 * u + u * 0.044 * Math.cos(beat),
        3.94 + v - 0.22 * u + u * 0.071 * Math.cos(beat * 0.68),
        u * 0.17 * Math.sin(beat) + u * 0.045 * Math.sin(2.4 * beat),
      )
    }
    position.needsUpdate = true
    g.computeVertexNormals()
  }
  tick(0)
  return { group, tick }
}
export function foldout(variant: number) {
  const group = new T.Group(),
    p = parts(group, body)
  const top = variant % 2 ? red : ivory
  p.box(top, 0, 0.77, 0, 1.89, 0.06, 0.76, 0.022)
  p.box(top, 0, 0.6, 0.35, 1.875, 0.3, 0.042)
  for (const s of [-1, 1]) {
    for (const d of [-1, 1]) {
      p.rail([s * 0.78, -0.05, d * 0.31], [s * 0.72, 0.75, d * 0.3], 0.021, steel)
      p.rail([s * 0.75, 0.23, d * 0.3], [s * 0.22, 0.75, d * 0.3], 0.011, steel)
    }
    p.rail([s * 0.76, 0.25, -0.304], [s * 0.76, 0.25, 0.304], 0.015, steel)
  }
  // Insulated drinks urn, spigot and stacked cups.
  p.add(
    new T.CylinderGeometry(0.148, 0.141, 0.372, 24).translate(0.692, 0.991, -0.11),
    variant % 2 ? 0xe66729 : red,
  )
  p.add(new T.CylinderGeometry(0.155, 0.155, 0.042, 24).translate(0.692, 1.198, -0.11), ivory)
  p.box(black, 0.692, 0.872, 0.054, 0.041, 0.056, 0.069)
  for (let i = 0; i < 4; i++) {
    const x = 0.298 + i * 0.14
    p.add(new T.CylinderGeometry(0.047, 0.032, 0.12, 14).translate(x, 0.86, 0.212), i === 3 ? 0x284998 : red)
    p.add(new T.CylinderGeometry(0.049, 0.049, 0.009, 14).translate(x, 0.922, 0.212), ivory)
    p.add(new T.CylinderGeometry(0.043, 0.043, 0.004, 14).translate(x, 0.928, 0.212), 0x4c2f23)
  }
  for (let i = 0; i < 2; i++) {
    const x = -0.1 + i * 0.16
    p.add(new T.CylinderGeometry(0.033, 0.05, 0.168, 12).translate(x, 0.884, -0.14), i ? 0xe8b916 : 0xb62c1e)
    p.add(new T.CylinderGeometry(0.005, 0.026, 0.047, 12).translate(x, 0.99, -0.14), ivory)
  }
  p.box(steel, -0.516, 0.816, 0, 0.59, 0.031, 0.495, 0.013)
  for (let i = 0; i < 6; i++) {
    const x = -0.704 + (i % 3) * 0.186,
      z = i < 3 ? -0.109 : 0.112
    p.add(new T.CylinderGeometry(0.074, 0.064, 0.032, 16).translate(x, 0.845, z), 0xe49a5e)
    p.add(new T.CylinderGeometry(0.075, 0.075, 0.027, 14).translate(x, 0.873, z), 0x66381f)
    p.box(0xffb32f, x, 0.891, z, 0.138, 0.007, 0.138)
    p.add(
      new T.SphereGeometry(0.072, 18, 7, 0, 2 * pi, 0, pi / 2).scale(1, 0.55, 1).translate(x, 0.897, z),
      0xd78542,
    )
  }
  p.done().castShadow = true
  return group
}

export function cookout() {
  const group = new T.Group(),
    p = parts(group, body)
  p.add(new T.SphereGeometry(0.36, 28, 12, 0, 2 * pi, pi / 2, pi / 2).translate(0, 0.861, 0), 0x201f20)
  p.add(
    new T.SphereGeometry(0.36, 28, 12, 0, 2 * pi, 0, pi / 2).rotateX(-1.33).translate(0, 1.211, -0.265),
    black,
  )
  for (const s of [-1, 1]) {
    for (const d of [-1, 1]) p.rail([s * 0.25, -0.08, d * 0.205], [s * 0.145, 0.661, d * 0.133], 0.021, steel)
    p.box(black, s * 0.38, 0.79, 0, 0.111, 0.037, 0.146, 0.01)
  }
  p.rail([-0.27, 0.061, -0.213], [0.27, 0.061, -0.213], 0.021, steel)
  for (const x of [-0.255, 0.255]) {
    p.add(new T.CylinderGeometry(0.11, 0.11, 0.046, 18).rotateZ(pi / 2).translate(x, 0.073, -0.21), black)
    p.add(new T.CylinderGeometry(0.035, 0.035, 0.052, 18).rotateZ(pi / 2).translate(x, 0.073, -0.21), steel)
  }
  const rng = randomSource(17)
  for (let i = 0; i < 43; i++) {
    const a = i * 2.381,
      r = Math.sqrt(i / 43) * 0.298
    p.add(
      new T.DodecahedronGeometry(0.053).translate(Math.sin(a) * r, 0.792, Math.cos(a) * r),
      rng() > 0.57 ? 0x493331 : 0xf46029,
    )
  }
  for (let k = -14; k <= 14; k++) {
    const x = k * 0.025,
      z = Math.sqrt(0.36 ** 2 - x * x)
    p.rail([x, 0.861, -z], [x, 0.861, z], 0.0046, steel)
  }
  for (let i = 0; i < 4; i++) {
    const x = (i % 2) * 0.17 - 0.124,
      z = i < 2 ? -0.102 : 0.092
    p.add(new T.CylinderGeometry(0.077, 0.076, 0.029, 16).translate(x, 0.881, z), 0x8e492c)
    for (let j = -2; j <= 2; j++) p.box(0x49231a, x + j * 0.024, 0.897, z, 0.006, 0.003, 0.113)
  }
  for (let i = 0; i < 3; i++)
    p.rail([0.166 + i * 0.041, 0.886, -0.081], [0.166 + i * 0.041, 0.886, 0.093], 0.018, 0xb7512e)
  p.done().castShadow = true
  return group
}

export function cooler() {
  const group = new T.Group(),
    p = parts(group, body)
  p.box(red, 0, 0.159, 0, 0.678, 0.398, 0.383, 0.034)
  p.box(ivory, 0, 0.381, 0, 0.697, 0.075, 0.398, 0.025)
  p.box(ivory, 0, 0.323, 0.211, 0.101, 0.098, 0.021, 0.01)
  p.box(black, 0, 0.333, 0.225, 0.071, 0.029, 0.012)
  for (const s of [-1, 1]) p.box(ivory, s * 0.344, 0.277, 0, 0.04, 0.042, 0.221, 0.008)
  p.done().castShadow = true
  return group
}

export function chair() {
  const group = new T.Group(),
    p = parts(group, body)
  for (const s of [-1, 1]) {
    p.rail([s * 0.25, -0.066, 0.222], [s * 0.25, 0.635, -0.23], 0.014, steel)
    p.rail([s * 0.25, -0.066, -0.22], [s * 0.25, 0.64, 0.24], 0.014, steel)
    p.rail([s * 0.25, 0.414, -0.185], [s * 0.25, 0.902, -0.313], 0.016, black)
    p.box(black, s * 0.25, 0.626, 0, 0.085, 0.03, 0.456, 0.008)
  }
  p.box(red, 0, 0.436, 0, 0.514, 0.044, 0.427, 0.019)
  p.box(red, 0, 0.729, -0.267, 0.518, 0.331, 0.039, 0.018, -0.24)
  p.box(ivory, 0, 0.803, -0.268, 0.517, 0.018, 0.042, 0, -0.24)
  p.done().castShadow = true
  return group
}
