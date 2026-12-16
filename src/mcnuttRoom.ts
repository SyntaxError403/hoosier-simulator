import * as T from 'three/webgpu'
import { RoomKit, paint, wood, pattern, rug, finish, seeded } from './campusFurniture'
import { trident } from './arenaFloor'
import { cameraPosition, positionWorld, texture, vec2 } from 'three/tsl'

// A second plane beyond the glazing gives the quad some parallax without
// streaming the outdoor district or its traffic through an indoor camera.
function quadView(bedroom: boolean) {
  const t = new T.TextureLoader().load(bedroom ? '/rooms/north.jpg' : '/rooms/quad.jpg')
  t.colorSpace = T.SRGBColorSpace
  t.wrapS = T.MirroredRepeatWrapping
  const m = new T.MeshBasicNodeMaterial()
  m.map = t
  const ray = positionWorld.sub(cameraPosition)
  const d = (bedroom ? ray.z : ray.x).max(1.3)
  const depth = bedroom ? 3.3 : 5
  const point = positionWorld.add(ray.div(d).mul(depth))
  const u = bedroom ? point.x.negate().div(12).add(0.49) : point.z.add(7).div(29).add(0.5)
  const v = point.y
    .sub(bedroom ? 1.8 : 2.51)
    .div(bedroom ? 5.2 : 12.7)
    .add(0.5)
  m.colorNode = texture(t, vec2(u, v)).rgb.mul(2.5).add(0.27)
  return m
}

const pi = Math.PI
const wall = 0xf3efe8,
  white = 0xf6f3ec,
  crimson = 0xab1d2f,
  trim = 0xd4c7b3
function tiles() {
  const patternMap = paint(128, 128, (c, w, h) => {
    c.fillStyle = '#627576'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#e3d7bb'
    c.lineWidth = 2
    c.strokeRect(1, 1, 126, 126)
    c.translate(64, 64)
    for (let i = 0; i < 8; i++) {
      c.rotate(pi / 4)
      c.beginPath()
      c.moveTo(1, 5)
      c.bezierCurveTo(38, 19, 7, 29, 0, 54)
      c.bezierCurveTo(-7, 29, -38, 19, 1, 5)
      c.stroke()
    }
  })
  return pattern(patternMap, 1, 3)
}
function servery(k: RoomKit, oak: T.Material) {
  const { silver, black, lamp } = k
  const tile = tiles()
  const glass = new T.MeshStandardMaterial({
    color: 0xbddce7,
    transparent: true,
    depthWrite: false,
    opacity: 0.16,
    roughness: 0.26,
  })
  const thyme = 0x317e41
  for (const [z, name, color] of [
    [-10.69, 'STONE', 0x6f2631],
    [-4.38, 'Spice Road', 0x175759],
  ] as const) {
    k.box(silver, -8.49, 0.49, z, 1.06, 0.98, 5.48)
    k.box(white, -8.46, 1.013, z, 1.139, 0.082, 5.52, 0.016)
    k.box(wall, -9.64, 2.921, z, 2.72, 0.45, 5.94)
    k.box(silver, -10.59, 1.76, z, 0.47, 1.87, 5.88)
    k.box(0x4f4c42, -10.31, 1.45, z, 0.11, 0.973, 2.16)
    k.box(0x6d3921, -10.234, 1.49, z, 0.075, 0.61, 1.42)
    k.box(silver, -10.32, 2.34, z, 0.74, 0.51, 3.15, 0.03)
    k.box(silver, -10.19, 0.52, z, 1.24, 1, 5.29)
    k.box(lamp, -9.819, 2.079, z, 0.46, 0.028, 2.66)
    for (let j = -9; j <= 9; j++) {
      k.box(oak, -9.435, 2.832, z + j * 0.303, 3.09, 0.258, 0.077)
      k.flat(tile, -7.951, 0.572, z + j * 0.288, 0.288, 0.788, pi / 2)
    }
    for (let i = -1; i <= 1; i++) {
      const a = z + i * 1.61
      k.box(lamp, -9.33, 2.681, a, 2.459, 0.045, 0.079)
      k.box(silver, -8.431, 1.06, a, 0.58, 0.06, 1.036, 0.014)
      for (const d of [-1, 0, 1]) {
        k.box(black, -8.431, 1.094, a + d * 0.33, 0.52, 0.039, 0.31, 0.012)
        const tone = [0xecbb53, thyme, 0xa74b17][i + 1]
        for (let j = -2; j <= 2; j++) {
          const u = -8.431 + j * 0.084
          k.add(
            new T.IcosahedronGeometry(tone === thyme ? 0.075 : 0.063, 1).scale(1, 0.81, 1.6),
            tone,
            u,
            1.132,
            a + d * 0.33,
          )
        }
      }
    }
    for (let i = 0; i < 4; i++) {
      const a = z - 2.28 + i * 1.52
      k.bar(silver, [-8.178, 1.014, a], [-8.178, 1.591, a], 0.018)
      k.bar(silver, [-8.734, 1.57, a], [-8.178, 1.57, a], 0.014)
    }
    k.box(silver, -8.178, 1.59, z, 0.035, 0.052, 4.62)
    k.box(glass, -8.178, 1.381, z, 0.016, 0.434, 4.588)
    k.box(glass, -8.478, 1.59, z, 0.61, 0.012, 4.588)
    k.box(black, -8.023, 1.18, z + 2.43, 0.033, 0.243, 0.346, 0.009, pi / 2, -0.24)
    k.box(color, -7.868, 2.814, z, 0.09, 0.428, 1.94, 0.014)
    k.label(name, -7.819, 2.814, z, 1.898, 0.404, pi / 2, '#' + color.toString(16).padStart(6, '0'))
    k.shade(-8.11, z, 1.77, 8.6)
    k.block(-9.5, z, 3.1, 5.55)
  }
}

function chair(k: RoomKit, x: number, y: number, z: number, s: number, seat: T.Material) {
  const legs = k.black
  k.box(seat, x, y + 0.454, z, 0.436, 0.064, 0.441, 0.032)
  k.box(seat, x, y + 0.66, z + 0.211 * s, 0.432, 0.409, 0.049, 0.023, 0, 0.14 * s)
  k.box(0x856643, x, y + 0.79, z + 0.224 * s, 0.146, 0.024, 0.053, 0.01)
  for (const a of [-1, 1]) {
    const u = x + 0.183 * a
    k.bar(legs, [u, y + 0.016, z - 0.222], [u, y + 0.016, z + 0.222], 0.013)
    for (const b of [-1, 1]) k.bar(legs, [u, y + 0.016, z + 0.222 * b], [u, y + 0.438, z + 0.127 * b], 0.012)
  }
  k.shade(x, z, 1.06, 1.14, y + 0.01)
}

function diningTable(k: RoomKit, x: number, y: number, z: number, oak: T.Material, seat: T.Material) {
  k.box(oak, x, y + 0.736, z, 1.391, 0.061, 0.86, 0.028)
  k.shade(x, z, 2.45, 2.5, y + 0.008)
  k.bar(k.black, [x, y, z], [x, y + 0.726, z], 0.056)
  for (const s of [-1, 1]) {
    k.bar(k.black, [x - 0.54, y + 0.027, z + s * 0.32], [x + 0.54, y + 0.027, z - s * 0.32], 0.028)
    for (const a of [-1, 1]) chair(k, x + 0.329 * a, y, z + 0.643 * s, s, seat)
  }
  if (!y) k.block(x, z, 1.386, 1.71)
}
function fireplace(k: RoomKit) {
  const { black } = k
  const rand = seeded(724)
  const x = 1.926
  const stone = paint(512, 512, (c, w, h) => {
    c.fillStyle = '#928074'
    c.fillRect(0, 0, w, h)
    for (let row = 0; row < 11; row++) {
      const a = (row * h) / 11,
        b = h / 11
      for (let at = -rand() * 125; at < w; ) {
        const wide = 72 + rand() * 168
        const shade = 168 + rand() * 48
        c.fillStyle = 'rgb(' + shade + ',' + (shade - 11) + ',' + (shade - 24) + ')'
        c.fillRect(at, a, wide - 1, b - 1)
        c.fillStyle = '#fff4e1a5'
        c.fillRect(at, a, wide, 2)
        for (let i = 0; i < 280; i++) {
          c.fillStyle = rand() < 0.5 ? '#f6eee526' : '#47341c21'
          c.fillRect(at + rand() * (wide - 2), a + rand() * (b - 3), rand() * 11, 0.68 + rand() * 2.5)
        }
        at += wide
      }
    }
  })
  const block = pattern(stone, 2.2, 2.5)
  k.box(block, x, 3.73, -15.58, 5.69, 7.46, 0.49)
  k.box(trim, x, 0.283, -15.071, 3.63, 0.566, 0.619, 0.046)
  k.box(black, x, 1.318, -15.211, 3.15, 1.71, 0.343)
  k.box(0x402a21, x, 1.341, -15.028, 2.989, 1.432, 0.024)
  k.box(trim, x, 2.284, -15.106, 3.74, 0.31, 0.538)
  k.box(trim, x, 4.539, -15.116, 3.661, 2.136, 0.51)
  k.box(0x906e52, x, 4.551, -14.849, 3.15, 1.847, 0.035)
  k.box(oakTrim, x, 4.537, -14.811, 3.106, 1.798, 0.043)
  for (let i = -8; i <= 8; i++)
    k.bar(k.silver, [x + 0.167 * i, 3.616, -14.764], [x + 0.167 * i, 4.427, -14.764], 0.012)
  k.bar(k.silver, [x - 1.525, 4.434, -14.764], [x + 1.525, 4.434, -14.764], 0.037)
  for (const side of [-1, 1]) {
    k.box(0x72452c, x + side * 0.78, 4.036, -14.791, 0.525, 0.59, 0.021)
    k.box(0xf0ceb1, x + side * 1.08, 4.932, -14.792, 0.571, 0.628, 0.009)
  }
  for (let i = 0; i < 17; i++) {
    const u = x - 1.29 + 0.163 * i
    k.bar(0x472014, [u - 0.145, 0.682, -14.989], [u + 0.15, 0.71 + rand() * 0.08, -14.963], 0.064, 0.058, 8)
  }
  const glow = paint(256, 128, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h, 0, w / 2, h, 120)
    g.addColorStop(0, '#fffde7')
    g.addColorStop(0.33, '#ff993a')
    g.addColorStop(0.7, '#ff510323')
    g.addColorStop(1, '#ed300100')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
  })
  const mat = new T.MeshBasicMaterial({
    map: glow,
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  })
  const flame = new T.Group()
  flame.position.set(x, 0.704, -14.906)
  for (let j = 0; j < 21; j++) {
    const h = 0.225 + rand() * 0.32
    const fire = new T.Mesh(new T.PlaneGeometry(0.21 + rand() * 0.14, h).translate(0, h / 2, 0), mat)
    fire.position.x = (j - 10) * 0.132
    flame.add(fire)
  }
  k.scene.add(flame)
  const light = k.point(x, 1.03, -14.234, 5.2, 4.6, 0xff8d33)
  k.block(x, -15.458, 4.1, 1.62)
  k.box(0x1c1110, x, 0.683, -14.946, 2.94, 0.106, 0.06)
  const motion = document.querySelector<HTMLInputElement>('#motion')
  let t = 0
  return (dt: number) => {
    if (motion?.checked) return
    t += dt
    light.intensity = 4.7 + 0.42 * Math.sin(t * 15.34) + 0.33 * Math.sin(t * 8.27)
    flame.children.forEach(
      (a, i) => (a.scale.y = 1 + 0.18 * Math.sin(i * 17 + t * 7.6) + 0.13 * Math.sin(i * 5.1 + t * 11.8)),
    )
  }
}
const oakTrim = 0xc19d78

function club(k: RoomKit, x: number, z: number, yaw: number, cloth: T.Material) {
  k.shade(x, z, 1.68, 1.52)
  k.block(x, z, 0.788, 0.793)
  const body = new T.LatheGeometry(
    [
      new T.Vector2(0, 0.32),
      new T.Vector2(0.224, 0.34),
      new T.Vector2(0.31, 0.392),
      new T.Vector2(0.396, 0.55),
      new T.Vector2(0.411, 0.632),
      new T.Vector2(0.38, 0.66),
      new T.Vector2(0.352, 0.643),
      new T.Vector2(0.31, 0.53),
      new T.Vector2(0.257, 0.434),
      new T.Vector2(0, 0.421),
    ],
    32,
  )
  const vertex = body.attributes.position
  for (let i = 0; i < vertex.count; i++) {
    const y = vertex.getY(i)
    if (y > 0.42) vertex.setY(i, y - (y - 0.42) * 1.71 * vertex.getZ(i))
  }
  body.computeVertexNormals()
  k.add(body, cloth, x, 0, z, yaw)
  k.add(new T.SphereGeometry(0.294, 22, 10).scale(1, 0.26, 1), cloth, x, 0.462, z)
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      k.bar(
        oakTrim,
        [x + sx * 0.22, 0.014, z + sz * 0.22],
        [x + 0.146 * sx, 0.388, z + 0.146 * sz],
        0.027,
        0.019,
      )
}
function workspace(k: RoomKit, oak: T.Material) {
  const crimsonSeat = finish(0xaa2033)
  for (const s of [-1, 1]) {
    const x = s * 1.832
    k.box(oak, x, 0.869, 4.296, 0.73, 1.778, 1.309, 0.023)
    for (let j = 0; j < 2; j++) {
      const z = 4.296 + (j - 0.5) * 0.645
      k.box(oak, s * 1.443, 0.887, z, 0.042, 1.726, 0.624, 0.017)
      k.bar(
        k.silver,
        [s * 1.391, 0.75, 4.296 + (j - 0.5) * 0.131],
        [s * 1.391, 0.941, 4.296 + (j - 0.5) * 0.131],
        0.016,
      )
    }
    k.block(x, 4.296, 0.811, 1.309)
    const side = s * 1.571
    for (const z of [5.266, 7.365]) {
      for (const i of [-1, 1]) k.box(oak, side + i * 0.482, 0.783, z, 0.077, 1.564, 0.084, 0.01)
      for (let i = 1; i <= 6; i++) k.box(oak, side, 0.242 * i, z, 0.942, 0.105, 0.036, 0.007)
    }
    k.box(0x414148, side, 0.907, 6.32, 0.983, 0.101, 2.062, 0.013)
    k.box(white, side, 1.023, 6.32, 0.981, 0.153, 2.064, 0.06)
    k.box(s === 1 ? crimson : 0x355269, side, 1.128, 6.062, 0.998, 0.133, 1.569, 0.06)
    for (let i = 0; i < 10; i++)
      k.box(s === 1 ? 0x912034 : 0x344c62, side, 1.185, 5.371 + i * 0.149, 0.883, 0.026, 0.031, 0.011)
    k.box(0xfff6f1, side, 1.188, 7.049, 0.737, 0.207, 0.4, 0.094, 0, 0.11)
    k.box(oak, side, 0.387, 6.316, 0.764, 0.747, 1.827, 0.018)
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 2; j++) {
        const z = 5.861 + j * 0.91
        k.box(oak, side - 0.395 * s, 0.173 + 0.227 * i, z, 0.051, 0.213, 0.887, 0.006)
        k.box(k.black, side - 0.425 * s, 0.259 + 0.227 * i, z, 0.016, 0.028, 0.243, 0.008)
      }
    }
    k.shade(side, 6.32, 2.1, 3.23)
    k.block(side, 6.32, 1.03, 2.215)
    const d = s * 1.374
    k.box(oak, d, 0.739, 8.53, 1.458, 0.066, 0.662, 0.011)
    k.box(oak, d + s * 0.522, 0.372, 8.53, 0.361, 0.672, 0.594, 0.012)
    k.box(oak, d - s * 0.628, 0.372, 8.53, 0.089, 0.683, 0.58)
    k.box(crimson, d, 1.157, 8.872, 1.362, 0.771, 0.049)
    for (const i of [-1, 1]) k.box(k.silver, d + 0.671 * i, 1.147, 8.838, 0.036, 0.795, 0.141)
    k.box(oak, d, 1.582, 8.783, 1.442, 0.052, 0.276)
    k.box(k.silver, d, 0.79, 8.448, 0.379, 0.023, 0.222, 0.006)
    k.box(0x272623, d, 0.915, 8.59, 0.391, 0.248, 0.016, 0.005, 0, -0.164)
    k.box(0x4d6984, d, 0.915, 8.58, 0.36, 0.216, 0.006, 0.002, 0, -0.164)
    k.box(crimson, d + s * 0.399, 0.812, 8.51, 0.281, 0.062, 0.219, 0.009)
    k.box(0x253f58, d + s * 0.399, 0.862, 8.51, 0.261, 0.041, 0.219, 0.009)
    chair(k, d, 0, 7.938, -1, crimsonSeat)
    k.block(d, 8.401, 1.458, 1.467)
    for (let j = 0; j < 8; j++)
      k.box(
        j % 2 === 0 ? 0x38506a : 0x96354a,
        d + 0.382 * s + j * 0.03,
        1.731,
        8.781,
        0.029,
        0.251 - 0.036 * (j % 3),
        0.201,
      )
    k.box(0xb5a79a, 2.17 * s, 1.428, 6.333, 0.037, 0.913, 1.377)
    k.label(s === 1 ? 'HOOSIERS' : 'INDIANA', s * 2.14, 1.43, 6.333, 1.346, 0.868, (-s * pi) / 2)
  }
  k.flat(wood(0xf2c385, 17, 0.41, 2, 2), 0, 0.002, 6.041, 4.4, 5.99, 0, -pi / 2)
  k.flat(rug(0xded7c2, 2, 4), 0, 0.006, 6.316, 1.726, 2.543, 0, -pi / 2)
  k.box(wall, 0, 2.778, 6, 4.6, 0.181, 6.1)
  k.box(k.lamp, 0, 2.659, 6.481, 0.477, 0.067, 1.208)
  const print = new T.TextureLoader().load('/nicks/print8.jpg')
  print.colorSpace = T.SRGBColorSpace
  k.flat(new T.MeshStandardMaterial({ map: print }), -0.961, 1.18, 8.813, 0.296, 0.192, pi)
  k.flat(new T.MeshStandardMaterial({ map: print }), 1.836, 1.221, 8.815, 0.273, 0.174, pi)
  for (const d of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const x = d * 1.45 + j * 0.117
      k.box(
        [0xe4ca83, 0xa6d0e1, 0xf1e1cc][j],
        x,
        1.38 - 0.102 * j,
        8.832,
        0.094,
        0.085,
        0.005,
        0.001,
        0,
        0,
        j * 0.088,
      )
      k.add(new T.SphereGeometry(0.0075, 8, 6), 0x292124, x, 1.411 - 0.102 * j, 8.824)
    }
  }
  for (const s of [-1, 1]) k.box(wall, s * 2.239, 1.464, 6, 0.094, 3, 6.1)
  k.box(wall, 0, 1.489, 9.067, 4.59, 3, 0.12)
  k.box(0x59554b, 0, 1.519, 8.99, 1.214, 1.833, 0.06)
  k.flat(quadView(true), 0, 1.52, 8.916, 1.148, 1.786, pi)
  for (const s of [-1, 1]) {
    k.box(white, 0.24 * s, 1.521, 8.898, 0.043, 1.8, 0.054)
    for (let j = 0; j < 4; j++)
      k.box(0xcfc3ad, s * (0.579 + j * 0.043), 1.344, 8.84, 0.067, 2.27, 0.089, 0.03)
  }
  k.box(white, 0, 1.2, 8.886, 1.2, 0.041, 0.063)
  k.box(white, 0, 0.624, 8.829, 1.318, 0.054, 0.267, 0.007)
  k.point(0, 2.351, 7.363, 6.4, 5.1, 0xe4efff)
}

export function mcnuttRoom() {
  const k = new RoomKit('McNutt · Dining atrium & model double', false)
  const { lamp, black, silver, scene } = k
  const windows = quadView(false)
  const oak = wood(0xe7bf87, 7)
  const pale = finish(0xebe6db, 0.6)
  const leather = finish(0xb16a3f, 0.59)
  const dark = rug(0xb51a31)
  k.box(wall, -2, 7.52, -6.5, 18.16, 0.227, 19.17)
  k.box(wall, -11.058, 3.692, -6.48, 0.119, 7.486, 19.22)
  k.box(wall, 7.048, 3.692, -6.48, 0.117, 7.486, 19.22)
  k.box(wall, -2, 3.726, -16.08, 18.332, 7.5, 0.19)
  k.box(wall, -2, 4.871, 3.012, 18.238, 5.037, 0.147)
  for (const [x, w] of [
    [-5.995, 9.99],
    [4, 6],
  ]) {
    k.box(wall, x, 1.18, 3.012, w, 2.36, 0.145)
    k.box(trim, x, 0.077, 2.919, w, 0.153, 0.061)
  }
  k.box(0x9d1c31, 0, 2.738, 2.897, 3.541, 0.42, 0.07)
  k.label(
    'McNUTT    /    MODEL DOUBLE',
    0,
    2.739,
    2.856,
    3.493,
    0.391,
    pi,
    '#831b2b',
    '#fff0de',
    'bold 58px Arial',
  )
  for (const s of [-1, 1]) k.box(oak, s * 1.01, 1.18, 3.015, 0.113, 2.36, 0.317, 0.01)
  k.box(oak, 0, 2.346, 3.015, 2.12, 0.104, 0.314, 0.009)
  k.flat(wood(0xe8d2b0, 12, 0.56, 21, 5), -2, 0, -6.5, 18, 19, 0, -pi / 2)
  k.flat(rug(0x8b7565, 18, 31), -0.39, 0.002, -7.91, 10.769, 13.661, 0, -pi / 2)
  k.flat(rug(0x692c29, 7, 23), 5.168, 0.006, -7.76, 3.61, 14.28, 0, -pi / 2)
  const tick = fireplace(k)
  const mural = new T.TextureLoader().load('/nicks/print2.jpg')
  mural.colorSpace = T.SRGBColorSpace
  k.box(0x694222, 3.914, 1.773, 2.817, 2.59, 1.648, 0.094)
  k.box(0xfff8ee, 3.914, 1.773, 2.758, 2.527, 1.587, 0.023)
  k.flat(new T.MeshStandardMaterial({ map: mural }), 3.914, 1.773, 2.743, 2.247, 1.339, pi)
  for (const z of [-8.3, -4.7, -11.9]) {
    k.bar(crimson, [-0.02, 0.769, z], [-0.02, 0.927, z], 0.042, 0.032, 19)
    k.bar(0x432b22, [-0.02, 0.9271, z], [-0.02, 0.929, z], 0.039, 0.042, 20)
    for (let i = 0; i < 3; i++)
      k.box(
        i % 2 === 0 ? 0x173947 : 0x75122c,
        -0.62,
        0.789 + i * 0.031,
        z,
        0.223,
        0.028,
        0.277,
        0.005,
        -0.1 + i * 0.12,
      )
    k.bar(white, [-4.62, 0.771, z], [-4.62, 0.798, z], 0.133, 0.111, 22)
    k.bar(0xc78437, [-4.62, 0.799, z], [-4.62, 0.821, z], 0.096, 0.099, 24)
    k.bar(white, [-4.62, 0.822, z], [-4.62, 0.825, z], 0.093, 0.094, 24)
    k.bar(0xe9ac54, [-4.62, 0.826, z], [-4.62, 0.847, z], 0.097, 0.099, 24)
    k.bar(crimson, [-4.392, 0.771, z + 0.082], [-4.392, 0.913, z + 0.082], 0.048, 0.038, 16)
  }
  // Suspended tube clusters and the open mezzanine overlooking the hearth.
  const rand = seeded(739)
  for (const x of [-0.77, 2.19, 4.59])
    for (const z of [-2.89, -8.56, -12.29])
      for (const [dx, dz] of [
        [0, 0.42],
        [-0.37, -0.18],
        [0.37, -0.18],
      ]) {
        const h = 4.86 + rand() * 1.32,
          u = x + dx,
          v = z + dz
        k.bar(0xb5b3ac, [u, h, v], [u, 7.42, v], 0.007)
        k.bar(lamp, [u, h - 1.31, v], [u, h, v], 0.067, 0.067, 20)
        k.bar(silver, [u, h, v], [u, h + 0.035, v], 0.068)
      }
  const side = -2.034
  k.box(white, -6.496, 3.314, -6.49, 9.025, 0.589, 19.09)
  k.box(white, side, 3.482, -6.49, 0.241, 1.005, 19.06)
  k.box(white, side, 6.941, -6.49, 0.219, 0.927, 19.02)
  k.box(trim, side, 3.972, -6.49, 0.299, 0.064, 19.02)
  for (let j = 0; j < 11; j++) {
    const z = 1.43 - j * 1.57
    for (const y of [3.479, 6.929]) {
      k.bar(silver, [-1.94, y, z], [-1.867, y, z], 0.113, 0.131, 22)
      k.bar(black, [-1.866, y, z], [-1.86, y, z], 0.078, 0.078, 22)
    }
  }
  for (const z of [-1.73, -8.14, -14.61]) {
    k.box(wall, side, 3.7, z, 0.418, 7.42, 0.486)
    k.block(side, z, 0.418, 0.486)
    k.shade(side, z, 1.13, 1.21)
  }
  k.bar(silver, [side, 4.928, -15.968], [side, 4.928, 2.909], 0.039)
  for (let j = 0; j < 146; j++) {
    const v = -15.953 + j * 0.129
    k.bar(silver, [side, 3.92, v], [side, 4.928, v], 0.013, 0.013, 7)
  }
  for (const h of [2.98, 7.36])
    for (let j = 0; j < 9; j++) {
      const z = 0.754 - j * 1.87
      k.box(lamp, -5.538, h, z, 3.72, 0.034, 0.083)
    }
  for (const z of [-1.1, -4.7, -8.3, -11.9]) {
    diningTable(k, -4.113, 3.61, z, oak, dark)
    diningTable(k, -4.291, 0, z, oak, pale)
    if (z < -2) diningTable(k, -0.348, 0, z, oak, pale)
  }
  servery(k, oak)
  for (const z of [-2.63, -6.64, -10.73]) {
    for (const d of [-1, 1]) club(k, 4.928, z + d * 1.022, d < 0 ? 0.251 : pi - 0.251, leather)
    k.bar(oak, [4.598, 0.011, z], [4.598, 0.501, z], 0.097, 0.19)
    k.bar(oak, [4.598, 0.48, z], [4.598, 0.516, z], 0.391, 0.391, 27)
    k.block(4.598, z, 0.808, 0.808)
    k.shade(4.598, z, 1.322, 1.307)
    k.box(crimson, 4.513, 0.554, z, 0.211, 0.059, 0.241, 0.01, 0.13)
  }
  for (let j = 0; j < 6; j++) {
    const z = 1.269 - j * 2.84
    k.box(0xc6c4b9, 6.945, 3.931, z, 0.106, 6.947, 2.731)
    k.flat(windows, 6.862, 3.887, z, 2.631, 6.836, -pi / 2)
    for (const y of [2.662, 4.617]) k.box(0xc7beb3, 6.813, y, z, 0.097, 0.072, 2.743)
    for (const a of [-1, 1])
      for (let i = 0; i < 4; i++)
        k.box(0xdfd7cc, 6.771, 3.731, z + a * (1.127 + i * 0.056), 0.149, 7.239, 0.078, 0.032)
  }
  for (const s of [-1, 1]) club(k, 1.93 + 1.48 * s, -13.928, -0.77 * s, dark)
  const logo = paint(384, 384, (c, w, h) => {
    c.clearRect(0, 0, w, h)
    trident(c, w / 2, h / 2, 355, '#de994a')
  })
  k.box(wood(0xa86c3d, 25, 0.38), -4.172, 1.514, 2.832, 2.544, 3, 0.185)
  k.flat(new T.MeshStandardMaterial({ map: logo, alphaTest: 0.5 }), -4.171, 1.628, 2.727, 1.891, 1.891, pi)
  k.box(leather, -4.174, 0.691, 2.549, 2.512, 0.548, 0.196, 0.065)
  k.box(leather, -4.174, 0.392, 2.24, 2.512, 0.213, 0.767, 0.085)
  k.box(oak, -4.174, 0.162, 2.325, 2.458, 0.319, 0.614, 0.025)
  k.block(-4.174, 2.402, 2.515, 0.912)
  k.shade(-4.174, 2.3, 3.78, 1.86)
  for (const d of [-1, 1]) {
    const x = -4.174 + d * 0.647
    k.bar(black, [x, 0, 1.42], [x, 0.724, 1.42], 0.053)
    k.bar(black, [x, 0, 1.42], [x, 0.029, 1.42], 0.243, 0.254, 22)
    k.bar(white, [x, 0.728, 1.42], [x, 0.768, 1.42], 0.409, 0.401, 30)
    k.shade(x, 1.42, 1.211, 1.211)
    k.block(x, 1.42, 0.789, 0.789)
  }
  for (const z of [-1, -6, -11]) k.point(5.946, 3.416, z, 27, 7, 0xfff8ee)
  k.point(-5.47, 2.776, -7.63, 12.43, 6)
  workspace(k, oak)
  k.done()
  // A single cached sun map lets the mullions, table feet and chairs cast
  // onto the floor, without a shadow pass per ceiling light or per frame.
  const sun = new T.DirectionalLight(0xffebc7, 1.52)
  sun.target.position.set(1, 0.3, -6.28)
  sun.position.set(12, 11, -3.27)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -11.8, right: 11.8, top: 8.6, bottom: -8.6, near: 0.5, far: 32 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.setScalar(1024)
  sun.shadow.radius = 2
  sun.shadow.bias = -0.00019
  sun.shadow.normalBias = 0.023
  sun.shadow.autoUpdate = false
  sun.shadow.needsUpdate = true
  scene.add(sun, sun.target)
  function allowed(x: number, z: number) {
    if (z <= -15.32 || z >= 8.52 || x <= -7.594 || x >= 6.452) return false
    if (z >= 2.517 && Math.abs(x) >= (z < 3.41 ? 0.739 : 1.954)) return false
    return k.clear(x, z)
  }
  return { scene, allowed, update: tick, leave() {} }
}
