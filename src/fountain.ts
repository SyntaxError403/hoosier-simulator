// Fine Arts Plaza. Pool outline and facade positions from the county ortho.
// Relative profiles follow the west view in the Library of Congress Highsmith collection.
import * as T from 'three/webgpu'
import { m, material, add, box, rail, type Point, type Mat } from './builder'
import { randomSource, level } from './site'
import { lettering } from './lettering'
const pi = Math.PI
export const fountainCenter = [658.95, -216.34]
export function fineArts(group: T.Group) {
  const [x, z] = fountainCenter,
    h = level(x, z) + 0.04
  const rng = randomSource(1961)
  const metal = material(0x5e4c40, 'bark', 0.42, 0.64, 0.084)
  const bronze = material(0x4f4842, 'concrete', 0.38, 0.62, 0.14)
  const shade = material(0x485946, 'limestone', 0.68)
  const stone = material(0xe5ddcf, 'concrete', 0.97, 0, 0.31)
  const sign = lettering()
  function local(u: number, y: number, d: number): Point {
    return [x + d, h + y, z + u]
  }
  function band(r: number, y: number, w: number, d: number, mat: Mat) {
    const path = new T.Shape()
    path.absellipse(0, 0, r + w, (r + w) * 1.26, 0, 2 * pi, false, 0)
    const hole = new T.Path()
    hole.absellipse(0, 0, r, r * 1.26, 0, 2 * pi, true, 0)
    path.holes.push(hole)
    add(
      new T.ExtrudeGeometry(path, { depth: d, bevelEnabled: false, curveSegments: 80 }).rotateX(-pi / 2),
      mat,
      local(0, y - d, 0),
      1,
      3.2,
    )
  }
  band(7.01, 0.49, 0.63, 0.95, stone)
  band(7.05, 0.427, 0.72, 0.19, m.cast)
  band(7.32, 0.08, 3.6, 0.69, stone)
  band(9.04, 0.088, 0.153, 0.02, m.stone)
  for (let j = 0; j < 72; j++) {
    const a = (j * 2 * pi) / 72
    rail(
      bronze,
      local(Math.sin(a) * 9, 0.492, 7.14 * Math.cos(a)),
      local(Math.sin(a) * 9.66, 0.492, 7.66 * Math.cos(a)),
      0.006,
    )
  }
  const water = new T.MeshPhysicalMaterial({
    color: 0x62847b,
    roughness: 0.208,
    metalness: 0.34,
    clearcoat: 0.45,
    normalMap: m.street.normalMap,
    normalScale: new T.Vector2(0.45, 0.47),
  })
  const pool = new T.Mesh(new T.CircleGeometry(7.16, 160).rotateX(-pi / 2).scale(1, 1, 1.26), water)
  pool.position.set(...local(0, 0.33, 0))
  pool.receiveShadow = true
  group.add(pool)
  const v = (p: Point) => new T.Vector3(...p)
  function oval(mat: Mat, u: number, y: number, d: number, a: number, b: number, c: number, tilt = 0) {
    add(new T.SphereGeometry(1, 24, 16).scale(c, b, a).rotateX(tilt), mat, local(u, y, d))
  }
  function curve(mat: Mat, r: number, ps: Point[], end = r) {
    const line = new T.CatmullRomCurve3(ps.map((p) => v(local(...p))))
    const g = new T.TubeGeometry(line, 32, r, 10, false)
    const pos = g.attributes.position
    for (let j = 0; j <= 32; j++)
      for (let k = 0; k <= 10; k++) {
        const index = j * 11 + k
        const pt = line.getPointAt(j / 32)
        pos.setXYZ(
          index,
          ...new T.Vector3()
            .fromBufferAttribute(pos, index)
            .lerp(pt, (j / 32) * (1 - end / r))
            .toArray(),
        )
      }
    g.computeVertexNormals()
    add(g, mat)
  }
  // Fluted shell and a stylized, draped reclining figure in dark cast bronze.
  oval(bronze, 0, 0.55, 0, 1.1, 0.42, 0.94)
  for (let j = -9; j <= 9; j++) {
    const a = j * 0.135
    curve(
      metal,
      0.12,
      [
        [0, 0.55, 0],
        [0.98 * Math.sin(a), 0.76, 0.57 * Math.cos(a)],
        [1.56 * Math.sin(a), 1.07, 0.86 * Math.cos(a)],
        [1.66 * Math.sin(a), 1.21, 1.07 * Math.cos(a)],
      ],
      0.154,
    )
  }
  oval(bronze, 0.28, 1.5, 0, 1.03, 0.45, 0.54, -0.1)
  oval(metal, 0.99, 1.92, 0, 0.79, 0.402, 0.39, -0.62)
  oval(bronze, 1.53, 2.24, 0.13, 0.395, 0.354, 0.488, -0.37)
  oval(metal, 1.67, 2.65, 0.22, 0.283, 0.34, 0.27, -0.3)
  oval(bronze, 1.78, 2.77, 0.29, 0.26, 0.287, 0.257)
  for (const side of [-1, 1]) {
    const d = 0.235 * side
    curve(
      bronze,
      0.267,
      [
        [-0.12, 1.46, d],
        [-1.08, 1.56 + 0.15 * side, d],
        [-1.73, 1.63 + 0.12 * side, d * 1.4],
        [-2.18, 1.94 + 0.16 * side, d * 1.47],
      ],
      0.092,
    )
    oval(metal, -2.21, 2.045 + 0.16 * side, d * 1.47, 0.112, 0.238, 0.101, -0.23)
    curve(
      metal,
      0.142,
      [
        [1.42, 2.21, d],
        [1.78, 2.35, d * 1.75],
        [2.06, 2.79, d * 1.51],
        [1.88, 3.13, d],
        [1.52, 3.11, d * 0.26],
      ],
      0.084,
    )
    for (let j = 0; j < 8; j++) {
      const u = j * 0.133 - 0.46
      curve(
        bronze,
        0.055,
        [
          [u, 1.935, 0],
          [u - 0.29, 1.77, 0.39 * side],
          [u - 0.54, 1.41, 0.53 * side],
          [u - 0.6, 1.19, 0.54 * side],
        ],
        0.085,
      )
    }
  }
  const spouts: T.Vector3[] = []
  for (let i = 0; i < 5; i++) {
    const a = (2 * pi * i) / 5 + 0.12
    const pt = (r: number, y: number, t = 0): Point => [
      1.18 * r * Math.sin(a) + t * Math.cos(a),
      y,
      -r * Math.cos(a) + t * Math.sin(a),
    ]
    curve(
      bronze,
      0.21,
      [pt(3.65, 1.02), pt(3.56, 0.67), pt(3.22, 0.51), pt(2.82, 0.684), pt(2.66, 1.17)],
      0.079,
    )
    for (const s of [-1, 1]) {
      curve(metal, 0.081, [pt(2.66, 1.13), pt(2.65, 1.24, s * 0.118), pt(2.49, 1.37, s * 0.215)], 0.034)
      curve(metal, 0.074, [pt(3.45, 0.52), pt(3.62, 0.61, s * 0.171), pt(3.72, 0.84, s * 0.248)], 0.027)
      oval(shade, ...pt(3.682, 0.966, s * 0.149), 0.047, 0.047, 0.047)
    }
    spouts.push(v(local(...pt(3.67, 1.08))))
    for (let k = 0; k < 5; k++) {
      const r = 0.13 + k * 0.089
      add(new T.TorusGeometry(r, 0.006, 4, 38).rotateX(pi / 2), m.lamp, local(...pt(4.52, 0.344)), 0.68)
    }
  }
  const drops = new T.InstancedMesh(
    new T.SphereGeometry(1, 5, 4),
    new T.MeshBasicMaterial({ color: 0xeafaff, transparent: true, opacity: 0.66, depthWrite: false }),
    1200,
  )
  drops.frustumCulled = false
  group.add(drops)
  const temp = new T.Object3D()
  let time = 0
  const data = Array.from({ length: drops.count }, () => [rng(), rng() - 0.5, rng() - 0.5, rng() - 0.5])
  auditorium(sign, stone)
  return (dt: number) => {
    time += dt
    for (let j = 0; j < data.length; j++) {
      const [a, b, c, d] = data[j]
      const t = (time * 0.61 + a) % 1
      const src = spouts[j % 5]
      const spread = 0.028 + 0.16 * t
      temp.position.set(
        src.x + (src.x - x) * 0.295 * t + b * spread,
        src.y + 4 * t * (1 - t) * (2.9 + d * 0.31) - 0.764 * t,
        src.z + (src.z - z) * 0.295 * t + c * spread,
      )
      temp.scale.set(0.011, 0.019 + 0.038 * Math.abs(1 - 2 * t), 0.012)
      temp.updateMatrix()
      drops.setMatrixAt(j, temp.matrix)
    }
    drops.instanceMatrix.needsUpdate = true
  }
}

// Draw one ceremonial textile, then hang five portions in the recessed bays.
// The three center panels read as one open book and sunburst from the plaza.
function auditoriumBanners() {
  const sheet = document.createElement('canvas')
  sheet.width = 1600
  sheet.height = 960
  const c = sheet.getContext('2d')!
  c.fillStyle = '#a50932'
  c.fillRect(0, 0, sheet.width, sheet.height)
  c.fillStyle = c.strokeStyle = '#fff6e5'
  c.textBaseline = 'middle'
  c.textAlign = 'center'
  function text(s: string, x: number, y: number, size: number, width = 279) {
    c.font = 'bold ' + size + 'px Georgia, serif'
    c.fillText(s, x, y, width)
  }
  for (const [x, lines] of [
    [160, ['the PROMISE of', 'A LIFETIME', 'of SUCCESS']],
    [1440, ['the PROMISE of', 'DEGREES for', 'DREAMERS,', 'DOERS, and', 'LEADERS']],
  ] as const) {
    lines.forEach((s, i) => text(s, x, 480 + (i - lines.length / 2) * 36, i === 0 ? 21 : 37))
  }
  c.save()
  c.translate(800, 480)
  for (const [r, w] of [
    [466, 18],
    [370, 6],
    [360, 3],
  ]) {
    c.beginPath()
    c.lineWidth = w
    c.arc(0, 0, r, 0, 2 * pi)
    c.stroke()
  }
  function arc(s: string, center: number) {
    for (let j = 0; j < s.length; j++) {
      c.save()
      c.rotate(center + (j - (s.length - 1) / 2) * 0.115)
      text(s[j], 0, -414, 57)
      c.restore()
    }
  }
  arc('INDIANENSIS', -pi / 2)
  arc('SIGILLUM', pi / 2)
  arc('UNIVERSITATIS', 0)
  arc('MDCCCXX', pi)
  c.lineWidth = 8
  for (let i = 0; i < 26; i++) {
    c.rotate((2 * pi) / 26)
    c.beginPath()
    c.moveTo(-19, -199)
    c.lineTo(-19, -276)
    c.lineTo(0, -329)
    c.lineTo(19, -276)
    c.lineTo(19, -199)
    c.stroke()
  }
  c.fillStyle = '#a50932'
  c.fillRect(-230, -200, 460, 400)
  c.fillStyle = '#fff6e5'
  text('LUX', 0, -155, 56)
  text('ET VERITAS', 0, 156, 43)
  for (const s of [-1, 1]) {
    c.save()
    c.scale(s, 1)
    c.beginPath()
    c.moveTo(0, -88)
    c.quadraticCurveTo(64, -125, 194, -99)
    c.lineTo(194, 94)
    c.quadraticCurveTo(77, 70, 0, 106)
    c.closePath()
    c.stroke()
    for (let j = 0; j < 7; j++) {
      c.beginPath()
      c.moveTo(26, -67 + 21 * j)
      c.quadraticCurveTo(70, -83 + 21 * j, 166, -70 + 21 * j)
      c.stroke()
    }
    c.restore()
  }
  c.restore()
  for (let j = 0; j < 5; j++) {
    const g = c.createLinearGradient(j * 320, 0, j * 320 + 320, 0)
    for (const [at, color] of [
      [0, '#24001255'],
      [0.1, '#47000c0c'],
      [0.38, '#ffb9c310'],
      [0.52, '#55002016'],
      [0.85, '#ffffff08'],
      [1, '#23001244'],
    ] as const)
      g.addColorStop(at, color)
    c.fillStyle = g
    c.fillRect(j * 320, 0, 320, 960)
  }
  const mat = material(0xffffff)
  mat.map = new T.CanvasTexture(sheet)
  mat.map.colorSpace = T.SRGBColorSpace
  mat.map.anisotropy = 8
  return mat
}

// BL171. Local u runs south along the west face. d runs east into the hall.
// Widths, rotation and setbacks follow the mapped wall returns. The low
// entrance, shallow hall ridge and rear fly tower follow the 3DEP profiles.
function auditorium(sign: ReturnType<typeof lettering>, stone: Mat) {
  const base = level(699.45, -216.7)
  const a = 0.01265,
    c = Math.cos(a),
    s = Math.sin(a)
  const yaw = -pi / 2 - a
  const point = (u: number, y: number, d: number): Point => [
    706.58 + c * d - s * u,
    base + y,
    -216.79 + s * d + c * u,
  ]
  const block = (
    mat: Mat,
    u: number,
    y: number,
    d: number,
    w: number,
    height: number,
    depth: number,
    tint = 1,
  ) => box(mat, ...point(u, y, d), depth, height, w, 0, tint, -a, 3.4)
  const line = (mat: Mat, p: Point, q: Point, r: number, end = r, n = 8) =>
    rail(mat, point(...p), point(...q), r, end, n)
  const ledge = material(0xb8b3a8, 'limestone')
  const aluminum = material(0xd6dad9, '', 0.42, 0.47)
  const lit = material(0xffe3ae)
  const green = material(0x205342, '', 0.55, 0.27)
  const banners = auditoriumBanners()
  const rng = randomSource(1941)
  const petals = [material(0xbb1a3a), material(0xe5455d), material(0xffd35c), material(0xfff5dc)]
  const leaf = material(0x40622c)
  function blooms(p: Point, r: number, n: number) {
    add(new T.IcosahedronGeometry(r, 0).scale(1, 0.65, 1), leaf, p)
    for (let i = 0; i < n; i++) {
      const t = i * 2.4,
        y = (i + 0.5) / n,
        size = r * (0.135 + 0.144 * rng()),
        f = r * Math.sqrt(1 - y * y)
      add(
        new T.OctahedronGeometry(size, 0),
        petals[i % petals.length],
        [p[0] + Math.cos(t) * f, p[1] + y * r * 0.67, p[2] + Math.sin(t) * f],
        0.66 + rng() * 0.36,
      )
    }
  }

  // Three volumes with separate eaves. Keep the roof and wings inside the
  // narrow public gap separating the fly tower from IU Cinema.
  block(m.stone, 0, 9.02, 40.12, 45.11, 20.7, 52.74)
  block(m.stone, 0, 6.75, 72.14, 45.11, 15.9, 11.48)
  block(m.stone, 0, 11.97, 72.14, 34.4, 26.84, 11.54)
  block(m.stone, 0, 10.09, 14.1, 31.6, 22.67, 0.93)
  block(ledge, 0, 21.48, 14, 31.9, 0.17, 0.93)
  block(ledge, 0, 25.48, 72.14, 34.65, 0.19, 11.74)
  block(m.cast, 0, 25.61, 72.14, 33.93, 0.1, 11.08)
  const gable = new T.Shape([new T.Vector2(-22.55, 0), new T.Vector2(22.55, 0), new T.Vector2(0, 2.24)])
  add(
    new T.ExtrudeGeometry(gable, { depth: 52.57, bevelEnabled: false }).rotateY(yaw),
    m.stone,
    point(0, 19.31, 66.36),
    1,
    3.4,
  )
  for (const k of [-1, 1]) {
    const slab = new T.BoxGeometry(51.98, 0.31, 22.69).rotateX(k * 0.098).rotateY(-a)
    add(slab, stone, point(11.25 * k, 20.49, 40.38), 1, 5.5)
    block(ledge, 22.54 * k, 19.51, 40.11, 0.33, 0.34, 52.77)
    block(ledge, 22.54 * k, 14.79, 72.14, 0.34, 0.26, 11.63)
    block(ledge, 22.54 * k, 1.92, 45.76, 0.28, 0.19, 64.2)
    block(m.stone, 21.39 * k, 8.95, 13.67, 2.24, 20.76, 0.62)
    block(ledge, 21.39 * k, 19.35, 13.67, 2.42, 0.23, 0.83)
    // Set-back stair towers and the recessed doorways on each side.
    for (const u of [18.82, 19.76]) {
      block(m.pane, k * u, 6.8, 13.71, 0.6, 7.4, 0.11)
      for (let j = 0; j <= 15; j++) block(m.cast, k * u, 3.12 + j * 0.49, 13.632, 0.63, 0.034, 0.05, 0.63)
      block(ledge, k * u, 3, 13.62, 0.72, 0.23, 0.42)
    }
    for (let i = 0; i < 8; i++) {
      const d = 16.44 + i * 6.68
      block(m.stone, k * 22.57, 8.64, d, 0.36, 17.1, 1.43)
      block(ledge, k * 22.57, 17.27, d, 0.48, 0.16, 1.62)
      if (i % 3 === 0) {
        block(ledge, k * 22.59, 2.01, d + 2.81, 0.31, 3.12, 3.48)
        block(m.iron, k * 22.77, 1.84, d + 2.81, 0.1, 2.74, 2.32)
        block(aluminum, k * 22.85, 1.84, d + 2.81, 0.06, 2.74, 0.075)
        block(aluminum, k * 22.85, 1.61, d + 2.81, 0.06, 0.055, 2.24)
        block(stone, k * 23, 3.61, d + 2.81, 1.14, 0.17, 3.68)
      }
      for (const j of [-1, 1]) {
        const v = d + 3.1 + j * 0.57
        block(m.pane, k * 22.59, 11.36, v, 0.12, 5.78, 0.73, 0.72)
        block(ledge, k * 22.65, 8.41, v, 0.26, 0.18, 0.9)
        for (let b = 0; b < 6; b++) block(ledge, k * 22.675, 9 + b * 0.934, v, 0.075, 0.047, 0.75)
      }
    }
    for (let i = 0; i < 4; i++) {
      const d = 21 + i * 13
      block(ledge, k * 10, 20.84, d, 2.54, 0.66, 3.42)
      block(m.cast, k * 10, 21.24, d, 2.7, 0.18, 3.62)
    }
    for (const u of [4.9, 11.6, 16.8]) {
      block(m.stone, k * u, 12.8, 77.96, 0.79, 24.92, 0.3)
      block(ledge, k * u, 25.31, 77.96, 0.86, 0.21, 0.44)
    }
  }
  block(ledge, 0, 21.66, 40.31, 0.52, 0.17, 51.92)
  block(m.cast, 0, 3.85, 77.93, 7.9, 5.91, 0.19, 0.44)
  for (let i = 0; i < 16; i++) block(ledge, 0, 1.18 + i * 0.356, 78.06, 7.52, 0.051, 0.12)
  block(m.iron, 0, 7.01, 78.44, 8.54, 0.26, 1.37)

  // Hall of Murals exterior. The tall reveal behind each banner continues
  // down to a stone transom, a wall light and a pair of glazed leaves.
  block(m.stone, 0, 6.58, 7.34, 34.7, 15.9, 13.14)
  block(m.stone, 0, 13.12, 0.39, 34.7, 2.82, 0.85)
  block(m.stone, 0, 14.72, 3.67, 19.65, 0.69, 7.65)
  block(ledge, 0, 15.08, 3.67, 19.82, 0.13, 7.84)
  block(ledge, 0, 14.58, 7.04, 34.94, 0.15, 13.97)
  for (let j = -2; j <= 2; j++) {
    const u = j * 3.62
    block(m.iron, u, 8.03, 0.71, 2.67, 7.43, 0.2, 0.55)
    block(m.stone, u, 2.26, 0.51, 2.72, 4.43, 0.66)
    block(ledge, u, 4.26, 0.19, 2.7, 0.32, 0.41)
    block(stone, u, 4.53, 0.16, 2.79, 0.21, 0.52)
    block(m.iron, u, 4.66, 0.08, 0.5, 0.071, 0.18)
    block(lit, u, 4.707, 0.079, 0.38, 0.044, 0.15)
    const fabric = new T.PlaneGeometry(2.16, 6.25, 16, 3)
    const { uv, position } = fabric.attributes
    for (let i = 0; i < uv.count; i++) {
      const x = uv.getX(i)
      position.setZ(i, 0.026 * Math.sin(x * 8 * pi) + 0.017 * Math.sin(x * pi))
      uv.setX(i, (j + 2 + 0.008 + x * 0.984) / 5)
    }
    fabric.computeVertexNormals()
    add(fabric.rotateY(yaw), banners, point(u, 8.04, 0.38), 1, 1, false)
    for (const y of [4.91, 11.17]) line(m.iron, [u - 1.16, y, 0.38], [u + 1.16, y, 0.38], 0.025)
    block(m.iron, u, 1.92, 0.14, 1.91, 2.44, 0.12)
    for (const k of [-1, 1]) {
      const v = u + k * 0.434
      block(aluminum, v, 1.91, 0.065, 0.869, 2.31, 0.09)
      block(m.pane, v, 1.939, 0.01, 0.762, 2.103, 0.05, 0.67)
      block(aluminum, v, 1.88, -0.027, 0.791, 0.054, 0.048)
      block(aluminum, v, 1.99, -0.04, 0.75, 0.023, 0.049)
      block(aluminum, u + k * 0.078, 1.96, -0.086, 0.035, 0.34, 0.087)
      block(aluminum, v, 0.802, -0.02, 0.84, 0.087, 0.045)
    }
    block(m.cast, u, 3.29, 0.054, 0.44, 0.238, 0.31, 0.54)
    block(lit, u, 3.194, -0.056, 0.36, 0.09, 0.15)
    block(ledge, u, 3.478, 0.038, 2.02, 0.133, 0.27)
  }
  for (let j = 0; j < 6; j++) {
    const u = (j - 2.5) * 3.62
    block(m.stone, u, 6.04, 0.285, 1.145, 12.59, 1.03)
    block(ledge, u, 2.36, -0.219, 1.21, 0.21, 0.265)
    block(ledge, u, 12.39, -0.142, 1.21, 0.178, 0.34)
  }
  // Four narrow grid windows, paired shields and recessed quatrefoils.
  for (const k of [-1, 1]) {
    for (const [u, w] of [
      [10.91, 2.59],
      [13.18, 0.69],
      [15.89, 2.92],
    ]) {
      block(m.stone, k * u, 5.72, 0.36, w, 13.11, 0.95)
      block(ledge, k * u, 2.36, -0.107, w + 0.041, 0.24, 0.26)
      block(ledge, k * u, 12.32, -0.077, w + 0.072, 0.145, 0.26)
    }
    for (const u of [12.51, 13.99]) {
      block(m.stone, k * u, 6.02, 0.679, 1.03, 12.32, 0.64)
      block(m.pane, k * u, 6.36, 0.273, 0.664, 7.14, 0.216, 0.66)
      for (let j = -2; j <= 2; j++) block(ledge, k * u + j * 0.139, 6.36, 0.148, 0.018, 7.15, 0.036, 0.62)
      for (let j = 0; j < 37; j++)
        block(ledge, k * u, 2.87 + j * 0.194, 0.143, 0.676, j % 9 === 0 ? 0.051 : 0.018, 0.045, 0.74)
      block(ledge, k * u, 2.66, 0.062, 0.782, 0.37, 0.53)
      block(m.rough, k * u, 10.61, 0.273, 0.84, 1.4, 0.21, 0.47)
      for (let j = 0; j < 4; j++) {
        const t = (j * pi) / 2
        const ring = new T.TorusGeometry(0.19, 0.047, 5, 18).rotateY(yaw)
        add(ring, m.stone, point(k * u + 0.178 * Math.cos(t), 10.66 + 0.245 * Math.sin(t), 0.068))
      }
      block(stone, k * u, 10.64, 0.006, 0.335, 0.478, 0.169)
      for (const side of [-1, 1])
        line(m.stone, [k * u + side * 0.424, 10.96, 0.06], [k * u, 11.55, 0.061], 0.064)
    }
    // Carved vertical relief separating the paired windows.
    const u = k * 13.2
    block(m.stone, u, 9.86, -0.149, 0.42, 5.48, 0.29)
    add(new T.SphereGeometry(0.185, 9, 8).scale(1, 1.33, 1), ledge, point(u, 12.89, -0.281))
    add(new T.CylinderGeometry(0.204, 0.26, 1.33, 7), ledge, point(u, 11.99, -0.299))
    for (const side of [-1, 1])
      line(ledge, [u + side * 0.211, 12.5, -0.329], [u + side * 0.094, 11.77, -0.498], 0.086, 0.056)
    block(ledge, k * 17.31, 2.39, 6.98, 0.22, 0.19, 13.84)
    for (const d of [3.37, 10.1]) {
      block(m.stone, k * 17.36, 5.63, d, 0.32, 13.89, 1.43)
      block(ledge, k * 17.36, 12.63, d, 0.46, 0.18, 1.65)
    }
  }
  for (let i = -40; i <= 40; i++) {
    const u = i * 0.416
    block(ledge, u, 12.655, -0.061, 0.343, 0.318, 0.092, 0.89)
    add(new T.BoxGeometry(0.081, 0.188, 0.188).rotateX(pi / 4).rotateY(-a), m.stone, point(u, 12.655, -0.115))
    block(ledge, u, 12.655, -0.166, 0.068, 0.068, 0.048, 0.72)
  }

  // Broad landing, five shallow risers and two freestanding handrails.
  block(stone, 0, 0.2, -2.152, 21.1, 1.1, 5.904)
  for (let i = 0; i < 5; i++) {
    const top = 0.15 * (i + 1),
      d = -6.99 + i * 0.42
    block(m.cast, 0, top - 0.421, d, 21.1, 0.78, 0.42)
    block(stone, 0, top - 0.034, d - 0.021, 21.14, 0.069, 0.445)
  }
  for (const k of [-1, 1]) {
    const u = k * 1.21
    for (const [d, h] of [
      [-7.042, 0.15],
      [-6.12, 0.45],
      [-5.263, 0.75],
    ])
      line(aluminum, [u, h, d], [u, h + 0.858, d], 0.026)
    line(aluminum, [u, 0.941, -7.266], [u, 1.64, -5.181], 0.032)
    line(aluminum, [u, 1.64, -5.181], [u, 1.64, -4.844], 0.032)
    line(aluminum, [u, 0.782, -7.266], [u, 0.941, -7.266], 0.032)
    const v = k * 9.65
    block(m.stone, v, 0.301, -8.52, 0.493, 0.144, 2.45)
    for (const d of [-9.31, -7.76]) block(ledge, v, 0.055, d, 0.38, 0.45, 0.29)
    line(m.stone, [v, 0.365, -7.935], [v, 0.672, -7.935], 0.437, 0.722, 20)
    line(m.stone, [v, 0.665, -7.935], [v, 0.742, -7.935], 0.741, 0.741, 20)
    for (let i = 0; i < 7; i++) {
      const t = (i * pi) / 3
      blooms(
        point(v + (i === 6 ? 0 : 0.413) * Math.cos(t), 0.746, -7.935 + (i === 6 ? 0 : 0.413) * Math.sin(t)),
        0.248,
        9,
      )
    }
    for (const j of [1, 3]) {
      const v = k * j * 1.81
      line(stone, [v, 0.748, -0.677], [v, 1.144, -0.677], 0.245, 0.335, 12)
      line(green, [v, 1.144, -0.677], [v, 1.873, -0.677], 0.036)
      blooms(point(v, 1.145, -0.677), 0.386, 15)
      blooms(point(v, 1.912, -0.677), 0.376, 19)
    }
  }
  // Access ramp on the north end, bordered by coursed walls and flowers.
  const slope = Math.atan2(0.926, 7.22)
  add(new T.BoxGeometry(1.67, 0.231, 7.28).rotateX(-slope).rotateY(-a), stone, point(-14.153, 0.164, -1.074))
  block(m.stone, -13.97, 0.212, -2.115, 6.85, 1.017, 0.449)
  block(ledge, -13.97, 0.764, -2.115, 6.96, 0.103, 0.52)
  block(m.stone, -16.327, 0.011, -3.219, 2.12, 0.947, 2.021)
  block(m.stone, -14.856, 0.316, -4.19, 5.012, 1.75, 0.298)
  block(ledge, -14.856, 1.227, -4.19, 5.065, 0.124, 0.354)
  block(m.stone, -10.737, 0.543, -4.732, 0.359, 1.52, 5.37)
  block(ledge, -10.737, 1.337, -4.732, 0.438, 0.114, 5.46)
  block(ledge, -12.943, 0.933, -2.772, 4.61, 0.496, 0.784)
  for (let j = 0; j < 13; j++) blooms(point(-15.065 + 0.357 * j, 1.197, -2.779), 0.196, 8)
  for (let j = 0; j <= 5; j++) {
    const u = -17.58 + j * 1.388,
      y = -0.157 + j * 0.184
    line(aluminum, [u, 0.475, -1.925], [u, y + 0.87, -1.925], 0.024)
  }
  line(aluminum, [-17.58, 0.713, -1.925], [-10.64, 1.633, -1.925], 0.028)

  // The apron meets the sloping sidewalk at the east curb of Seventh Street.
  // Individual courses share the sampled terrain height along their edges.
  function paver(u: number, d: number): Point {
    const [x, , z] = point(u, 0, d)
    return [x, level(x, z) + 0.061, z]
  }
  for (let j = 0; j < 11; j++)
    for (let i = 0; i < 4; i++) {
      const u = -10.56 + j * 1.92,
        d = -14.56 + i * 1.84
      const p = paver(u, d),
        q = paver(u + 1.91, d),
        r = paver(u + 1.91, d + 1.83),
        t = paver(u, d + 1.83)
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute([...p, ...q, ...r, ...p, ...r, ...t], 3))
      g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(12), 2))
      g.computeVertexNormals()
      add(g, stone, [0, 0, 0], 0.87 + 0.09 * rng(), 2.44)
    }

  // Plaza lamps and hanging flower baskets. Keep the pool and fountain fixed.
  const [cx, cz] = fountainCenter
  for (const k of [-1, 1])
    for (const j of [-1, 1]) {
      const x = cx + j * 10.79,
        z = cz + k * 9.12,
        y = level(x, z)
      const p = (h: number, d = 0, u = 0): Point => [x + d, y + h, z + u]
      rail(green, p(-0.15), p(0.25), 0.204, 0.183, 10)
      rail(green, p(0.21), p(1.17), 0.179, 0.099, 10)
      rail(green, p(1.16), p(4.25), 0.099, 0.067, 10)
      rail(green, p(4.19), p(4.36), 0.081, 0.197)
      rail(lit, p(4.34), p(4.85), 0.179, 0.266, 6)
      rail(green, p(4.85), p(5.13), 0.314, 0.048, 6)
      rail(green, p(5.09), p(5.26), 0.061, 0.012)
      for (let i = 0; i < 6; i++) {
        const t = (i * pi) / 3
        rail(
          green,
          p(4.331, 0.18 * Math.cos(t), 0.18 * Math.sin(t)),
          p(4.864, 0.271 * Math.cos(t), 0.271 * Math.sin(t)),
          0.018,
          0.018,
          5,
        )
      }
      rail(green, p(3.84, -0.57), p(3.84, 0.57), 0.026)
      for (const side of [-1, 1]) {
        rail(green, p(3.84, 0.416 * side), p(3.18, 0.416 * side), 0.011)
        rail(green, p(2.857, 0.416 * side), p(3.017, 0.416 * side), 0.119, 0.259)
        blooms(p(3.107, 0.416 * side), 0.35, 20)
      }
      const bed = cz + k * 10.93
      box(ledge, x, y + 0.027, bed, 3.96, 0.37, 1.578)
      box(m.earth, x, y + 0.233, bed, 3.68, 0.061, 1.346)
      for (let i = 0; i < 12; i++) {
        blooms([x + ((i % 6) - 2.5) * 0.598, y + 0.343, bed + (i < 6 ? -0.28 : 0.28)], 0.36, 10)
      }
    }
  // A small directional sign by the side approach. The limestone frieze
  // above the main doors is ornamental and has no large painted title.
  block(green, 12.05, 0.825, -5.99, 1.776, 1.394, 0.13)
  block(m.iron, 12.05, 0.815, -6.032, 1.69, 1.28, 0.086)
  sign(
    'IU AUDITORIUM',
    ...point(12.05, 1.228, -6.087),
    1.57,
    0.267,
    yaw,
    '#8b1023',
    '#f9f1dc',
    'bold 86px Georgia',
  )
  sign('BOX OFFICE', ...point(12.05, 0.864, -6.088), 1.174, 0.213, yaw, '#242a27', '#f9f1dc')
  sign('←  MAIN ENTRANCE', ...point(12.05, 0.542, -6.088), 1.464, 0.174, yaw, '#242a27', '#f9f1dc')
}
