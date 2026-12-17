import * as T from 'three/webgpu'
import { add, box, material, rail } from './builder'
import { randomSource } from './site'
import { paint, black } from './innovatesKit'

export const deskX = 6.39,
  deskZ = -22.19
const pi = Math.PI,
  tau = 2 * pi
const { sin, cos } = Math

// Redraw the marker sketches so the room doesn't need the source photographs.
export function domainBoard() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 640
  const c = canvas.getContext('2d')!
  c.fillStyle = '#faf9f5'
  c.fillRect(0, 0, 1024, 640)
  c.lineWidth = 2.5
  c.lineCap = 'round'
  c.strokeStyle = '#962034'
  c.stroke(
    new Path2D(
      'M42 535 L19 369 L53 393 L38 294 Q90 386 132 306 Q166 392 207 321 Q228 383 310 316 L324 406 L350 380 L364 554 L324 537 Q266 596 50 573 Z',
    ),
  )
  c.fillStyle = '#28242c'
  c.font = '54px "Bradley Hand", cursive'
  c.fillText('Theresa’s', 62, 438, 262)
  c.fillText('Domain', 83, 522, 242)
  const rand = randomSource(481)
  for (const [x, y, angle, size] of [
    [78, 81, -0.18, 1],
    [274, 134, 0.17, 0.89],
    [447, 87, -0.26, 1.3],
    [715, 105, 0.21, 1],
    [892, 72, -0.2, 0.68],
    [524, 330, 0.17, 1.04],
    [805, 277, -0.15, 1.4],
    [421, 424, -0.1, 0.67],
    [706, 500, 0.05, 0.93],
    [931, 485, 0.23, 0.7],
  ]) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.scale(size, size)
    c.strokeStyle = x === 274 || x === 421 ? '#24579a' : '#292327'
    c.stroke(
      new Path2D(
        'M-32 -12 Q-52 -53 -16 -27 Q0 -35 16 -27 Q52 -53 32 -12 Q40 11 0 32 Q-40 11 -32 -12 M-14 14 Q0 30 14 14 M0 21 L0 10 M-8 7 L8 7 L0 14 Z M-26 13 L-52 9 M-26 17 L-55 24 M26 13 L52 9 M26 17 L55 24',
      ),
    )
    for (const a of [-14, 14]) {
      c.beginPath()
      c.arc(a, -4, 4, 0, tau)
      c.fill()
    }
    if (x === 447 || x === 421 || x === 78)
      c.stroke(
        new Path2D(
          'M-20 21 Q-72 66 -42 102 L-26 57 L-19 162 M18 159 L26 56 L47 97 Q65 62 20 21 M14 139 Q97 91 55 161 Q81 112 17 156',
        ),
      )
    if (x === 805 || x === 706 || x === 274)
      c.stroke(
        new Path2D(
          'M-30 10 Q-91 -18 -134 59 L-202 98 L-133 78 L-128 99 L-112 99 L-110 63 Q-80 35 -38 60 L-37 92 L-23 92 L-20 24',
        ),
      )
    for (let i = 0; i < 10; i++) {
      const u = rand() * 36 - 18
      c.beginPath()
      c.moveTo(u, -23)
      c.lineTo(u + 3, -18 + rand() * 4)
      c.stroke()
    }
    c.restore()
  }
  const sheet = material(0xffffff)
  sheet.map = new T.CanvasTexture(canvas)
  sheet.map.colorSpace = T.SRGBColorSpace
  const metal = material(0xb9baba, '', 0.45, 0.35),
    red = material(0xb21530)
  box(metal, deskX, 1.411, -21.703, 1.47, 0.93, 0.042, 0.008)
  add(new T.PlaneGeometry(1.43, 0.89).rotateY(pi), sheet, [deskX, 1.411, -21.726], 1, 1, false)
  box(metal, deskX, 0.949, -21.745, 1.47, 0.015, 0.108)
  for (const side of [-1, 1]) {
    box(material(0xffeb56), deskX + 0.696 * side, 1.12, -21.731, 0.087, 0.086, 0.004)
    add(new T.SphereGeometry(0.034, 12, 8), black, [6.1 + side * 0.035, 0.99, -21.759])
  }
  for (const [i, m] of [red, material(0x2667aa), black].entries()) {
    const x = 6.79 - i * 0.43
    rail(m, [x, 0.966, -21.763], [x + 0.13, 0.966, -21.763], 0.009)
  }
  for (let row = 0; row < 4; row++)
    for (let i = 0; i <= row; i++) {
      const x = 7.015 + 0.06 * row,
        z = -22.42 + 0.061 * (i - row / 2)
      const profile = [
        [0.014, 0],
        [0.021, 0.025],
        [0.022, 0.048],
        [0.01, 0.092],
        [0.01, 0.108],
        [0.014, 0.126],
        [0.01, 0.137],
        [0, 0.141],
      ]
      add(
        new T.LatheGeometry(
          profile.map(([a, b]) => new T.Vector2(a, b)),
          12,
        ),
        paint,
        [x, 0.75, z],
      )
      for (const y of [0.846, 0.854]) add(new T.CylinderGeometry(0.011, 0.011, 0.004, 12), red, [x, y, z])
    }
  rail(paint, [5.73, 0.787, -21.803], [6.91, 0.787, -21.803], 0.036, 0.036, 16)
  for (let i = 0; i < 11; i++)
    for (let k = 0; k < 3; k++)
      add(new T.SphereGeometry(1, 8, 5).scale(0.03, 0.008, 0.005).rotateZ((k * pi) / 3), red, [
        5.79 + i * 0.106,
        0.788,
        -21.838,
      ])
}

// Follow a capsule by arc length. Each vertebra samples the same track a
// little farther back, so the tail rounds each corner after the shoulders.
const radius = 0.227,
  straight = 0.55,
  half = straight + pi * radius
function path(distance: number, side = 0) {
  const u = ((distance % (2 * half)) + 2 * half) % (2 * half)
  const sign = u >= half ? -1 : 1,
    d = u % half
  const a = Math.max(0, d - straight) / radius
  return {
    x: -0.065 + sign * (Math.min(d, straight) - straight / 2 + (radius - side) * sin(a)),
    z: -0.035 - sign * (radius - side) * cos(a),
    yaw: pi / 2 - a + (sign < 0 ? pi : 0),
  }
}

export function makeTheresa(parent: T.Group) {
  const root = new T.Group()
  root.name = 'Theresa'
  parent.add(root)
  root.position.set(deskX, 0.75, deskZ)
  const head = new T.Group()
  root.add(head)
  const espresso = 0x392421,
    cocoa = 0x52372d,
    cream = 0xf9e4bd,
    ink = 0x160f13
  const sphere = new T.SphereGeometry(1, 16, 12)
  const mats = new Map<number, T.MeshStandardMaterial>()
  function oval(
    group: T.Group,
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    l: number,
  ) {
    if (!mats.has(color))
      mats.set(color, new T.MeshStandardMaterial({ color, roughness: color === ink ? 0.26 : 0.85 }))
    const obj = new T.Mesh(sphere, mats.get(color))
    obj.position.set(x, y, z)
    obj.scale.set(w, h, l)
    group.add(obj)
    return obj
  }
  oval(head, cocoa, 0, 0, 0.039, 0.051, 0.046, 0.062)
  oval(head, cream, 0, -0.014, 0.075, 0.042, 0.03, 0.045)
  for (const s of [-1, 1]) {
    oval(head, cream, s * 0.034, 0.031, 0.024, 0.021, 0.022, 0.012)
    oval(head, 0x945e50, s * 0.034, 0.031, 0.03, 0.015, 0.016, 0.009)
    oval(head, cream, s * 0.024, 0.014, 0.071, 0.024, 0.013, 0.024).rotation.z = -s * 0.36
    oval(head, espresso, s * 0.026, 0.001, 0.078, 0.022, 0.018, 0.022)
    oval(head, ink, s * 0.03, 0.004, 0.094, 0.009, 0.009, 0.009)
    oval(head, 0xffffff, s * 0.031, 0.007, 0.101, 0.0022, 0.0022, 0.0022)
    oval(head, 0xfff0d9, s * 0.012, -0.014, 0.106, 0.018, 0.015, 0.018)
    for (let j = 0; j < 3; j++)
      oval(head, espresso, s * 0.044, -0.016 + j * 0.004, 0.106, 0.03, 0.00052, 0.00052).rotation.z =
        s * (j - 1) * 0.23
  }
  oval(head, 0x995e56, 0, -0.009, 0.121, 0.012, 0.008, 0.007)
  oval(head, ink, 0, -0.01, 0.126, 0.009, 0.005, 0.003)
  const band = document.createElement('canvas')
  band.width = 512
  band.height = 48
  const label = band.getContext('2d')!
  label.fillStyle = '#ed1931'
  label.fillRect(0, 0, 512, 48)
  label.fillStyle = '#2c1616'
  label.textAlign = 'center'
  label.font = 'bold 32px sans-serif'
  for (const x of [128,384]) label.fillText('Theresa', x, 36)
  const ribbon = new T.CanvasTexture(band)
  ribbon.colorSpace = T.SRGBColorSpace
  const collar = new T.Mesh(
    new T.CylinderGeometry(0.049, 0.048, 0.024, 32).rotateX(pi / 2),
    new T.MeshStandardMaterial({ map: ribbon }),
  )
  head.add(collar)
  const bell = oval(head, 0xffbc32, 0, -0.058, 0.007, 0.014, 0.014, 0.014)
  bell.material.metalness = 0.38
  bell.material.roughness = 0.24
  oval(head, ink, 0, -0.06, 0.02, 0.003, 0.003, 0.002)
  const paws = [-1, 1, -1, 1].map((s, i) => {
    const leg = new T.Group()
    root.add(leg)
    oval(leg, espresso, 0, 0.062, 0, 0.024, 0.064, i > 1 ? 0.033 : 0.022)
    oval(leg, ink, 0, 0.011, 0.012, 0.016, 0.012, 0.029)
    return leg
  })
  // Vertex colours with short streaks of guard hair across the saddle.
  const g = new T.BufferGeometry()
  const count = 76,
    n = 48
  const positions = new T.BufferAttribute(new Float32Array(count * n * 3), 3).setUsage(T.DynamicDrawUsage)
  const colors = [],
    index = [],
    rand = randomSource(213)
  const profile = [
    0.039, 0.047, 0.052, 0.056, 0.058, 0.061, 0.068, 0.067, 0.051, 0.029, 0.026, 0.024, 0.022, 0.019, 0.014,
    0.002,
  ]
  const hair = Array.from({ length: n }, () => rand())
  for (let i = 0; i < count; i++)
    for (let j = 0; j < n; j++) {
      const k = i * n + j,
        b = i * n + ((j + 1) % n)
      if (i) index.push(k - n, k, b - n, k, b, b - n)
      const y = sin((tau * j) / n)
      const shade = new T.Color(espresso).lerp(
        new T.Color(0xc59a6d),
        Math.exp(-(((i - 27) / 13) ** 2)) * (0.88 - 0.55 * y * y + 0.1 * y),
      )
      shade.multiplyScalar(0.53 + hair[j] * 0.63 + 0.44 * rand())
      colors.push(shade.r, shade.g, shade.b)
    }
  g.setIndex(index)
  g.setAttribute('position', positions)
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.boundingSphere = new T.Sphere(new T.Vector3(), 0.85)
  const coat = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }))
  root.add(coat)
  const shadow = new T.Mesh(
    new T.PlaneGeometry(0.21, 0.49).rotateX(-pi / 2),
    new T.MeshBasicMaterial({ transparent: true, opacity: 0.35, depthWrite: false, color: 0x301c18 }),
  )
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const ctx = c.getContext('2d')!,
    fade = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  fade.addColorStop(0, 'black')
  fade.addColorStop(1, 'transparent')
  ctx.fillStyle = fade
  ctx.fillRect(0, 0, 64, 64)
  shadow.material.map = new T.CanvasTexture(c)
  root.add(shadow)
  let time = 0,
    distance = 0.42
  function update(dt: number, x: number, z: number) {
    if (Math.hypot(x - deskX, z - deskZ) > 10) return
    time += dt
    const walk = T.MathUtils.smoothstep(time % 5, 0, 0.45) * (1 - T.MathUtils.smoothstep(time % 5, 3.45, 4))
    distance += dt * walk * 0.243
    const gait = (tau * distance) / 0.161
    const nose = path(distance)
    const neck = 0.112 + 0.006 * sin(2 * gait) + 0.019 * (1 - walk) * sin(time * 4)
    head.position.set(nose.x, neck, nose.z)
    head.rotation.set(
      0.19 + 0.16 * sin(time * 5),
      nose.yaw + 0.45 * (1 - walk) * sin(time * 3),
      0.06 * sin(gait),
      'YXZ',
    )
    bell.position.x = 0.006 * sin(gait)
    const center = path(distance - 0.148)
    shadow.position.set(center.x, 0.002, center.z)
    shadow.rotation.y = center.yaw
    paws.forEach((leg, i) => {
      const phase = gait + (i === 0 || i === 3 ? 0 : pi)
      const point = path(distance - (i < 2 ? 0.063 : 0.253) + 0.034 * cos(phase), i % 2 ? 0.034 : -0.034)
      leg.position.set(point.x, 0.016 * Math.max(0, -sin(phase)), point.z)
      leg.rotation.y = point.yaw
    })
    for (let i = 0; i < count; i++) {
      const r = T.MathUtils.lerp(
        profile[Math.floor(i / 5)],
        profile[Math.min(15, Math.floor(i / 5) + 1)],
        (i % 5) / 5,
      )
      const tail = T.MathUtils.smoothstep(i, 37, 75)
      const p = path(distance - i * 0.008, 0.042 * tail * sin(time * 4 - i * 0.08))
      const h =
        0.108 +
        0.035 * sin(pi * Math.min(1, i / 39)) +
        0.006 * sin(2 * gait - i * 0.18) +
        (neck - 0.108) * Math.max(0, 1 - i / 10) -
        0.076 * T.MathUtils.smoothstep(i, 36, 55) +
        0.019 * tail
      for (let j = 0; j < n; j++) {
        const w = r * cos((tau * j) / n)
        positions.setXYZ(i * n + j, p.x + w * cos(p.yaw), h + r * sin((tau * j) / n), p.z - w * sin(p.yaw))
      }
    }
    positions.needsUpdate = true
    g.computeVertexNormals()
  }
  update(0, deskX, deskZ)
  return update
}
