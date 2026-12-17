// South Lounge references: the IMU's accessible tour (views 31–32) and
// Indiana University News, "Summer refresh: What's new in the IMU".
// The connector compresses the walk from the bowling level to the first floor.
import * as T from 'three/webgpu'
import { RoomKit, wood, rug, finish, pattern, paint, glowing, seeded } from './campusFurniture'
import { uniform, smoothstep, uv, vec2, vec3, texture } from 'three/tsl'
import { trident } from './arenaFloor'

const pi = Math.PI
export const stairX = 8.45
const base = 3.6,
  center = 14,
  entrance = 12.4
const plaster = 0xe9ebee,
  umber = 0x493126,
  oak = 0x785038,
  cream = 0xf4dcaf
const brass = finish(0xb48949, 0.34, 0.37)

function stairs(k: RoomKit) {
  const x = stairX
  k.label('SOUTH LOUNGE   ↑', x, 2.86, 4.509, 2.48, 0.339, pi)
  k.box(umber, 1.296, 2.139, -3.624, 1.108, 0.183, 0.044)
  for (const offset of [-0.44, 0.44])
    k.bar(brass, [1.296 + offset, 2.2, -3.628], [1.296 + offset, 2.315, -3.628], 0.007)
  k.label('SOUTH LOUNGE   →', 1.296, 2.139, -3.594, 1.077, 0.156, 0, '#5b1e25', '#fff3d8', 'bold 62px Arial')
  k.box(plaster, x, 6.83, 8.5, 3, 0.16, 7.8)
  k.box(plaster, x, 5, 4.66, 3, 3.6, 0.14)
  k.box(oak, x, -0.07, 4.8, 2.8, 0.14, 0.4)
  k.box(oak, x, base - 0.1, 12, 2.8, 0.2, 0.8)
  for (const d of [-1, 1]) {
    k.box(plaster, x + d * 1.47, 3.36, 8.5, 0.14, 6.9, 7.8)
    const a = x + 1.26 * d
    k.bar(umber, [a, 1.03, 5], [a, base + 1.03, 11.6], 0.043)
    for (let i = 0; i < 6; i++) {
      const y = 1.02 + (i * base) / 5,
        z = 5 + i * 1.32
      k.bar(brass, [a, y, z], [a + d * 0.14, y - 0.09, z], 0.022)
      if (i % 2) k.box(k.lamp, a + 0.115 * d, y - 0.52, z, 0.06, 0.08, 0.25)
    }
  }
  for (let i = 0; i < 22; i++) {
    const h = ((i + 1) * base) / 22,
      z = 5.15 + i * 0.3
    k.box(0xb5a997, x, h - 0.105, z, 2.8, 0.21, 0.3)
    k.box(0x913446, x, h - 0.096, z - 0.006, 1.83, 0.2, 0.304)
    k.box(brass, x, h - 0.011, z - 0.151, 2.79, 0.034, 0.042)
  }
  for (const z of [6.4, 10.3]) k.box(k.lamp, x, 6.727, z, 0.81, 0.04, 0.18)
}

function parquet() {
  const rand = seeded(55)
  const map = paint(512, 512, (c) => {
    c.fillStyle = '#774225'
    c.fillRect(0, 0, 512, 512)
    // Each plank is one unit wide and four long. Offset rows turn the
    // diagonal seam back on itself at the end of each four-board run.
    // Three more rows wrap the rotated boards at the texture's bottom edge.
    for (let j = 0; j < 35; j++)
      for (let i = -1; i < 6; i++) {
        const x = ((((j % 8) + 8) % 8) + i * 8) * 16
        const y = j * 16
        for (let v = 0; v < 2; v++) {
          c.save()
          c.translate(x + 64 * v, y + 16 * v)
          if (v) c.rotate(-pi / 2)
          c.fillStyle = 'hsl(' + (32 + rand() * 6) + ', 31%, ' + (44 + rand() * 9) + '%)'
          c.fillRect(0, 0, 64, 16)
          for (let n = 0; n < 12; n++) {
            c.fillStyle = n % 2 ? '#50220925' : '#fff0be26'
            c.fillRect(0, rand() * 16, 63, 0.75)
          }
          c.restore()
        }
      }
  })
  return pattern(map, 6.4, 7.2, 0xeadaca, 0.31)
}

function daylight(k: RoomKit) {
  const rand = seeded(32)
  const sky = paint(512, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256)
    g.addColorStop(0, '#81b8eb')
    g.addColorStop(0.57, '#f5fafc')
    g.addColorStop(1, '#93ab6e')
    c.fillStyle = g
    c.fillRect(0, 0, 512, 256)
    for (let i = 0; i < 24; i++) {
      const x = rand() * 512,
        y = rand() * 105 + 99
      c.fillStyle = '#665745'
      c.fillRect(x, y, 2, 256 - y)
      for (let j = 0; j < 130; j++) {
        c.fillStyle = ['#55773384', '#9ba9379c', '#dfb2467f', '#7b9b4587'][j % 4]
        c.beginPath()
        c.arc(x + (rand() - 0.5) * 74, y + (rand() - 0.5) * 62, 1 + rand() * 7, 0, pi * 2)
        c.fill()
      }
    }
  })
  const glass = new T.MeshBasicMaterial({ map: sky, color: new T.Color(1.72, 1.8, 1.98) })
  const frame = 0x413b30
  for (const [z, w, n] of [
    [3.48, 3.2, 4],
    [10.57, 7.8, 10],
    [15.5, 1.6, 2],
  ]) {
    const view = new T.PlaneGeometry(w, 4.72)
    const tex = view.attributes.uv
    for (let i = 0; i < tex.count; i++) tex.setX(i, (tex.getX(i) * w + z - w / 2) / 17)
    k.add(view, glass, 7.924, 3.091, z, -pi / 2)
    for (let i = 0; i <= n; i++) {
      const s = z - w / 2 + (i * w) / n
      k.box(frame, 7.89, 3.08, s, 0.138, 4.74, 0.061)
      if (i % 2 === 0) k.box(plaster, 7.801, 3.08, s, 0.19, 4.82, 0.119)
    }
    for (const y of [0.75, 2.79, 3.05, 4.53, 5.42]) k.box(frame, 7.824, y, z, 0.12, 0.094, w)
    k.box(oak, 7.68, 0.732, z, 0.54, 0.079, w + 0.24)
  }
  const rays = paint(256, 128, (c) => {
    const g = c.createLinearGradient(0, 0, 256, 0)
    g.addColorStop(0, '#faf6cd00')
    g.addColorStop(1, '#fff6d869')
    c.fillStyle = g
    for (let i = 0; i < 10; i++) {
      c.fillRect(0, 12.8 * i, 118, 10.7)
      c.fillRect(127, 12.8 * i, 128, 10.7)
    }
  })
  const spill = new T.MeshBasicMaterial({
    map: rays,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  const floor = new T.PlaneGeometry(5.2, 7.8).rotateX(-pi / 2)
  const p = floor.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + (2.6 - p.getX(i)) * 0.37)
  k.add(floor, spill, 5.24, 0.006, 10.57)
}

function fire(k: RoomKit) {
  const stone = 0xcabfad,
    soot = 0x291b17
  k.box(stone, 0, 3, 17.81, 5.82, 6, 0.376)
  for (let i = 0; i < 15; i++) {
    k.box(0xb4a082, 0, 0.4 * i, 17.61, 5.8, 0.009, 0.04)
    for (let j = -1; j < 2; j++)
      k.box(0xb4a082, j * 1.77 + (i % 2) * 0.86, 0.4 * i + 0.2, 17.61, 0.009, 0.4, 0.04)
  }
  k.box(soot, 0, 0.766, 17.52, 2.3, 1.48, 0.19)
  k.box(0x9b8b73, 0, 0.04, 16.93, 3.34, 0.087, 1.45)
  k.block(0, 17.11, 3.37, 1.18)
  for (const d of [-1, 1]) {
    k.box(stone, 1.35 * d, 0.95, 17.246, 0.41, 1.9, 0.74)
    k.bar(stone, [1.27 * d, 0.08, 16.86], [1.27 * d, 2.16, 16.86], 0.074)
    k.box(soot, 1.131 * d, 0.785, 17.272, 0.05, 1.39, 0.54)
    k.box(brass, 1.083 * d, 0.737, 17, 0.05, 1.39, 0.06)
  }
  k.box(stone, 0, 1.76, 17.25, 3.1, 0.58, 0.76)
  for (let i = 0; i < 4; i++)
    k.box(stone, 0, 2.05 + i * 0.054, 17.21 - i * 0.028, 3.12 + 0.052 * i, 0.072, 0.79, 0.022)
  for (let j = -3; j <= 3; j++) {
    k.add(new T.TorusGeometry(0.147, 0.02, 5, 16), 0xb09873, 0.36 * j, 1.779, 16.855)
    for (const i of [-1, 1]) k.box(0xb09873, 0.36 * j, 1.779, 16.85, 0.196, 0.054, 0.03, 0, 0, 0, (i * pi) / 4)
  }
  for (let i = 0; i < 18; i++) {
    const a = (i - 9) / 9
    const pt = (t: number): [number, number, number] => [t * 1.1, 1.26 + 0.21 * (1 - t * t), 16.974]
    k.bar(brass, pt(a), pt(a + 1 / 9), 0.036)
  }
  // Carbon deposits feather out along the high stone surround.
  const stain = new T.MeshBasicMaterial({
    map: paint(128, 128, (c) => {
      const color = c.createRadialGradient(64, 117, 0, 64, 117, 64)
      color.addColorStop(0, '#27160e4a')
      color.addColorStop(1, '#371c1000')
      c.fillStyle = color
      c.fillRect(0, 0, 128, 128)
    }),
    transparent: true,
    depthWrite: false,
  })
  k.flat(stain, 0, 4.12, 17.574, 4.26, 3.84, pi)
  k.box(brass, 2.16, 1.641, 17.557, 0.77, 0.578, 0.042)
  const plaque = paint(256, 192, (c) => {
    c.fillStyle = '#322722'
    c.fillRect(0, 0, 256, 192)
    trident(c, 128, 48, 62, '#c7a172')
    c.textAlign = 'center'
    c.fillStyle = '#f1d39e'
    c.font = 'bold 20px Georgia'
    c.fillText('MEMORIAL UNION', 128, 113, 242)
    c.font = '24px Georgia'
    c.fillText('1932', 128, 154)
  })
  k.flat(new T.MeshBasicMaterial({ map: plaque }), 2.16, 1.641, 17.532, 0.712, 0.524, pi)
  const coals = glowing(0x95280b, 1.9)
  for (let j = -3; j <= 3; j++)
    k.bar(
      j % 2 ? soot : coals,
      [-0.76 + 0.071 * j, 0.18 - j * 0.036, 17.27 + j * 0.047],
      [0.67 + 0.071 * j, 0.231 + j * 0.041, 17.27 - j * 0.047],
      0.073,
    )
  for (const y of [0.34, 1.255]) k.box(brass, 0, y, 16.967, 2.21, 0.024, 0.034)
  for (let i = -18; i <= 18; i++) k.box(k.black, i * 0.058, 0.683, 16.99, 0.006, 1.19, 0.008)
  // Two layers of rising turbulence bend the flame tips. Evaluate only on
  // the small hearth surface, with no per-frame canvas or texture uploads.
  const rnd = seeded(227)
  const noise = new T.DataTexture(
    Uint8Array.from({ length: 1024 }, () => rnd() * 255),
    32,
    32,
    T.RedFormat,
  )
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  noise.magFilter = noise.minFilter = T.LinearFilter
  noise.needsUpdate = true
  const t = uniform(0),
    coord = uv()
  const vertical = coord.y
  const bend = texture(noise, coord.mul(vec2(0.125, 0.14)).sub(vec2(0, t.mul(0.175)))).r.sub(0.5)
  const curl = coord.x.add(bend.mul(vertical).mul(0.239))
  const flicker = texture(noise, vec2(curl.mul(0.74), vertical.mul(0.142).sub(t.mul(0.102)))).r
  const sparks = texture(noise, vec2(curl.mul(1.75), vertical.mul(0.321).sub(t.mul(0.293)))).r
  const envelope = smoothstep(0.28, 0.5, coord.x.sub(0.5).abs()).oneMinus()
  const hot = flicker.mul(0.65).add(sparks.mul(0.251)).add(0.16).mul(envelope).sub(vertical)
  const flames = new T.MeshBasicNodeMaterial()
  flames.colorNode = vec3(3.8, hot.mul(2.95).max(0.18), hot.mul(hot).mul(1.681))
  flames.opacityNode = smoothstep(0, 0.27, hot).mul(smoothstep(0, 0.109, vertical))
  flames.transparent = true
  flames.blending = T.AdditiveBlending
  flames.depthWrite = false
  k.flat(flames, 0, 0.724, 17.239, 2.03, 1.158, pi)
  return (time: number) => {
    t.value = time
  }
}

function seating(k: RoomKit) {
  const green = finish(0x24473d, 0.52),
    leather = finish(0x684130, 0.45)
  const carpet = rug(0x865944, 7, 9)
  const books = [0x814636, 0x284758, 0x576444, cream]
  function sofa(x: number, z: number, yaw: number, seats = 1) {
    const covering = seats === 1 ? green : leather
    const cos = Math.cos(yaw),
      sin = Math.sin(yaw),
      w = 0.586 * seats + 0.264
    function cushion(u: number, h: number, v: number, width: number, height: number, depth: number, tilt = 0) {
      k.box(covering, x + u * cos + v * sin, h, z + v * cos - u * sin, width, height, depth, 0.069, yaw, tilt)
    }
    k.shade(x, z, 1.48 + Math.abs(cos) * w, 1.48 + Math.abs(sin) * w)
    k.block(x, z, Math.abs(cos) * w + Math.abs(sin) * 0.944, Math.abs(sin) * w + Math.abs(cos) * 0.944)
    cushion(0, 0.238, 0, w, 0.27, 0.896)
    for (const d of [-1, 1]) {
      cushion((w / 2 - 0.069) * d, 0.5, -0.028, 0.148, 0.425, 0.862)
      for (const e of [-1, 1]) {
        const u = (w / 2 - 0.103) * d,
          v = e * 0.34
        k.box(umber, x + u * cos + v * sin, 0.098, z + v * cos - u * sin, 0.063, 0.196, 0.068, 0, yaw)
      }
    }
    for (let i = 0; i < seats; i++) {
      const u = (i - (seats - 1) / 2) * 0.586
      cushion(u, 0.409, 0.117, 0.581, 0.174, 0.693)
      cushion(u, 0.658, -0.327, 0.584, 0.683, 0.251, -0.111)
    }
  }
  function table(x: number, z: number, w: number, d: number, h: number) {
    k.block(x, z, w, d)
    k.shade(x, z, w + 0.79, d + 0.75)
    k.box(oak, x, h - 0.037, z, w, 0.074, d, 0.013)
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const u = x + a * (w / 2 - 0.11),
          v = z + b * (d / 2 - 0.11)
        k.bar(umber, [u, 0, v], [u, h - 0.06, v], 0.046, 0.031, 8)
      }
    k.box(umber, x, h - 0.108, z, w - 0.15, 0.092, d - 0.15)
  }
  function deskLamp(x: number, z: number, y: number) {
    k.bar(brass, [x, y, z], [x, y + 0.034, z], 0.117, 0.14, 16)
    k.bar(brass, [x, y, z], [x, y + 0.421, z], 0.018)
    k.add(new T.SphereGeometry(0.182, 16, 6, 0, pi * 2, 0, pi / 2), k.lamp, x, y + 0.379, z)
    k.bar(brass, [x, y + 0.379, z], [x, y + 0.389, z], 0.187, 0.187, 16)
  }
  function book(x: number, z: number, y: number, n: number) {
    const a = 0.117 * n
    k.box(books[n % 4], x, y + 0.025, z, 0.208, 0.045, 0.269, 0, a)
    k.box(cream, x, y + 0.025, z - 0.003, 0.211, 0.033, 0.264, 0, a)
  }
  for (const [x, z] of [
    [-4.54, 7.029],
    [2.68, 5.38],
  ]) {
    k.flat(carpet, x, 0.002, z, 4.57, 5.05, 0, -pi / 2)
    for (const d of [-1, 1]) {
      sofa(x, z + d * 1.876, d > 0 ? pi : 0, 3)
      for (const b of [-1, 1]) sofa(x + 1.648 * d, z + 0.608 * b, (-pi / 2) * d)
      for (const edge of [1, 2]) {
        k.box(edge === 1 ? cream : umber, x + d * (2.28 - 0.091 * edge), 0.004, z, 0.043, 0.002, 4.89)
        k.box(edge === 1 ? cream : umber, x, 0.004, z + d * (2.52 - 0.09 * edge), 4.39, 0.002, 0.047)
      }
    }
    table(x, z, 1.31, 0.774, 0.448)
    book(x - 0.328, z, 0.448, 2)
    book(x - 0.32, z, 0.496, 1)
    book(x + 0.271, z, 0.448, 3)
  }
  for (const d of [-1, 1]) {
    sofa(2.29 * d, 15.46, (-pi / 2) * d)
    sofa(2.29 * d, 13.99, (-pi / 2) * d)
    table(3.12 * d, 14.7, 0.61, 0.59, 0.59)
    deskLamp(3.12 * d, 14.7, 0.59)
    sofa(5.394 * d, 15.917, pi, 3)
  }
  // The long community table in the bay has an inset trident, power
  // sockets and space to share a desk with other visitors.
  table(6.297, 10.6, 1.234, 4.946, 0.774)
  const seal = paint(128, 128, (c) => {
    c.fillStyle = '#cea169'
    c.beginPath()
    c.arc(64, 64, 62, 0, 2 * pi)
    c.fill()
    trident(c, 64, 64, 94, '#692e19')
  })
  k.flat(
    new T.MeshBasicMaterial({ map: seal, transparent: true }),
    6.297,
    0.777,
    10.6,
    0.549,
    0.549,
    pi / 2,
    -pi / 2,
  )
  for (const d of [-1, 1]) {
    deskLamp(6.297, 10.6 + d * 1.924, 0.775)
    for (const s of [-1, 1]) {
      const z = 10.6 + 1.024 * d + 0.47 * s
      k.box(k.black, 6.297, 0.781, z, 0.094, 0.012, 0.178)
      for (const q of [-1, 1]) k.box(k.silver, 6.297, 0.788, z + 0.035 * q, 0.045, 0.004, 0.011)
      book(6.02, z, 0.775, Math.round(z))
    }
  }
  for (const [x, z] of [
    [-7.18, 2.67],
    [-7.18, 11.49],
    [1.1, 0.689],
    [4.24, 0.689],
  ]) {
    table(x, z, 1.246, 0.827, 0.754)
    deskLamp(x + 0.323, z, 0.754)
    book(x - 0.196, z, 0.754, 3)
    book(x - 0.206, z, 0.802, 1)
  }
  function chair(x: number, z: number, yaw: number) {
    const cos = Math.cos(yaw),
      sin = Math.sin(yaw)
    k.block(x, z, 0.45, 0.49)
    k.shade(x, z, 0.89, 0.89)
    k.box(oak, x, 0.449, z, 0.447, 0.057, 0.442, 0.021, yaw)
    k.box(umber, x - 0.215 * sin, 0.762, z - 0.215 * cos, 0.439, 0.252, 0.037, 0.015, yaw, -0.059)
    for (const d of [-1, 1])
      for (const b of [-1, 1]) {
        const u = x + 0.18 * d * cos + 0.183 * b * sin,
          v = z + 0.183 * b * cos - 0.18 * d * sin
        k.box(umber, u, b === 1 ? 0.22 : 0.438, v, 0.038, b === 1 ? 0.44 : 0.876, 0.042, 0, yaw)
      }
  }
  for (let j = -2; j <= 2; j++)
    for (const d of [-1, 1]) chair(6.297 + 0.87 * d, 10.6 + j * 0.873, (-pi / 2) * d)
  for (const z of [2.67, 11.49]) chair(-6.38, z, -pi / 2)
  for (const x of [1.1, 4.24]) chair(x, 1.373, pi)
}

function fixtures(k: RoomKit) {
  const woodwork = wood(0x815844, 15, 0.57, 3, 1)
  const wash = new T.MeshBasicMaterial({
    map: paint(16, 128, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 128)
      g.addColorStop(0, '#30211688')
      g.addColorStop(0.32, '#46322200')
      g.addColorStop(0.87, '#46322205')
      g.addColorStop(1, '#35200f47')
      c.fillStyle = g
      c.fillRect(0, 0, 16, 128)
    }),
    transparent: true,
    depthWrite: false,
  })
  k.flat(parquet(), 0, 0, 9, 16, 18, 0, -pi / 2)
  k.box(plaster, 0, 6.099, 9, 16.2, 0.2, 18.2)
  function panel(x: number, z: number, w: number, a: number) {
    const ux = Math.cos(a),
      uz = -Math.sin(a)
    const strip = (
      u: number,
      y: number,
      v: number,
      width: number,
      h: number,
      depth: number,
      m: T.Material | number,
    ) => {
      k.box(m, x + u * ux - v * uz, y, z + u * uz + v * ux, width, h, depth, 0, a)
    }
    strip(0, 3, -0.093, w, 6, 0.197, plaster)
    k.flat(wash, x - 0.012 * uz, 4.425, z + 0.012 * ux, w, 3.13, a)
    strip(0, 5.67, 0.024, w, 0.093, 0.055, plaster)
    strip(0, 5.764, 0.045, w, 0.097, 0.106, plaster)
    strip(0, 1.441, 0.022, w, 2.882, 0.05, woodwork)
    for (const h of [0.126, 0.323, 1.095, 2.519, 2.82]) strip(0, h, 0.052, w, 0.073, 0.044, umber)
    const count = Math.ceil(w / 1.02)
    for (let i = 0; i <= count; i++) strip((i * w) / count - w / 2, 1.481, 0.05, 0.059, 2.766, 0.039, umber)
  }
  panel(-8, 9, 18, pi / 2)
  panel(8, 9, 18, -pi / 2)
  panel(0, 18, 16, pi)
  panel(-7.475, 0, 1.05, 0)
  panel(1.925, 0, 12.15, 0)
  k.box(plaster, -5.55, 4.391, -0.07, 2.8, 3.22, 0.17)
  k.label(
    'BOWLING   ·   BILLIARDS   ↓',
    -5.55,
    3.037,
    0.073,
    2.11,
    0.314,
    0,
    '#681622',
    '#fff7e5',
    'bold 61px Arial',
  )
  k.label('SOUTH LOUNGE', -5.55, 3.037, -0.16, 2.11, 0.314, pi)
  for (const d of [-1, 1]) {
    const x = -5.55 + d * 1.385
    k.box(umber, x, 1.385, 0.05, 0.141, 2.77, 0.24)
    k.box(woodwork, x - d * 0.102, 1.327, 0.644, 0.081, 2.647, 1.284)
    for (let i = 0; i < 4; i++) k.box(umber, x - d * 0.151, 0.377 + 0.626 * i, 0.639, 0.017, 0.456, 0.627)
    k.block(x, 0.635, 0.304, 1.278)
  }
  k.box(umber, -5.55, 2.74, 0.037, 2.92, 0.165, 0.25)
  for (const d of [-1, 1]) {
    for (const z of [0.051, 17.949]) {
      const x = d * 4.377
      if (z < 1 && d < 0) continue
      k.box(0x51473d, x, 4.309, z, 1.839, 0.413, 0.049)
      for (let i = 0; i < 9; i++) k.box(0x958b7f, x, 4.102 + i * 0.051, z, 1.855, 0.018, 0.082)
    }
    for (const i of [-1, 1]) {
      const x = d * 5.373 + i * 1.231
      k.box(brass, x, 2.153, 17.9, 0.125, 0.259, 0.084)
      k.bar(brass, [x, 2.116, 17.889], [x, 2.098, 17.69], 0.021)
      k.bar(k.lamp, [x, 2.097, 17.69], [x, 2.329, 17.69], 0.072, 0.112, 16)
      k.bar(brass, [x, 2.093, 17.69], [x, 2.109, 17.69], 0.114, 0.114, 16)
    }
  }
  for (let j = 0; j < 12; j++) k.box(oak, 0, 5.877, 0.75 + j * 1.5, 16, 0.25, 0.17)
  for (const x of [-5.36, 0, 5.36]) {
    k.box(plaster, x, 5.506, 9, 0.454, 0.938, 18)
    k.box(0xc2b7a8, x, 5.112, 9, 0.54, 0.112, 18)
  }
  for (const x of [-3.769, 3.769])
    for (const z of [3.68, 9.07, 14.48]) {
      k.bar(brass, [x, 4.618, z], [x, 6, z], 0.022)
      k.add(new T.TorusGeometry(0.507, 0.043, 5, 24), brass, x, 4.421, z, 0, pi / 2)
      for (let i = 0; i < 8; i++) {
        const u = x + 0.502 * Math.cos((i * pi) / 4),
          v = z + 0.502 * Math.sin((i * pi) / 4)
        k.bar(brass, [u, 4.379, v], [u, 4.578, v], 0.059, 0.043)
        k.add(new T.SphereGeometry(0.074, 8, 6).scale(1, 1.64, 1), k.lamp, u, 4.68, v)
        if (i % 2 === 0) k.bar(brass, [u, 4.399, v], [x, 4.755, z], 0.013)
      }
    }
}

function paintings(k: RoomKit) {
  // Framed Indiana landscapes, in the dark wood and gilded frames above
  // the leather seating. A single atlas holds four studies of the seasons.
  const landscape = paint(768, 512, (c) => {
    for (let index = 0; index < 4; index++) {
      c.save()
      c.translate((index % 2) * 384, Math.floor(index / 2) * 256)
      c.beginPath()
      c.rect(0, 0, 384, 256)
      c.clip()
      const rand = seeded(180 + index)
      const sky = ['#7094ac', '#e7b286', '#608699', '#47476b'][index]
      const leaves = [
        ['#816350', '#639162', '#6a7746', '#d69da2'],
        ['#355731', '#4d5642', '#7a9341', '#314c39'],
        ['#7e3d14', '#ab7429', '#544925', '#c87c27'],
        ['#afb3c3', '#6f7382', '#344656', '#9ca8b3'],
      ][index]
      const g = c.createLinearGradient(0, 0, 0, 256)
      g.addColorStop(0, sky)
      g.addColorStop(0.45, '#fae7c4')
      g.addColorStop(0.46, '#806a4d')
      g.addColorStop(1, index === 3 ? '#a8bacb' : '#302d21')
      c.fillStyle = g
      c.fillRect(0, 0, 384, 256)
      for (let i = 0; i < 400; i++) {
        const x = rand() * 384,
          y = 102 + 18 * Math.sin(x / 40) + 22 * rand()
        c.fillStyle = ['#687667', '#4d675c', '#907342', '#576251'][i % 4]
        c.beginPath()
        c.arc(x, y, 18 * rand(), 0, pi * 2)
        c.fill()
      }
      if (index === 1) {
        c.fillStyle = '#616958'
        c.fillRect(0, 127, 384, 129)
        for (let i = 0; i < 120; i++) {
          c.fillStyle = i % 2 ? '#fbddaacc' : '#d6af72'
          c.fillRect(162 + rand() * 61, 130 + rand() * 118, rand() * 26, 1 + rand())
        }
      } else if (index === 2) {
        c.fillStyle = '#d4bb98'
        for (const x of [149, 230]) {
          c.fillRect(x, 84, 22, 75)
          c.fillRect(x - 5, 81, 32, 6)
          c.fillRect(x + 3, 56, 16, 30)
          c.fillRect(x, 54, 22, 4)
          c.fillRect(x < 160 ? 99 : 249, 91, 53, 11)
          c.fillRect(x < 160 ? 96 : 295, 91, 12, 65)
        }
      } else {
        c.fillStyle = '#d0ba98'
        c.fillRect(179, 62, 27, 78)
        c.beginPath()
        c.moveTo(176, 63)
        c.lineTo(193, 37)
        c.lineTo(210, 63)
        c.fillStyle = '#a85d44'
        c.fill()
        c.fillStyle = '#634e3b'
        for (const x of [182, 190, 198]) c.fillRect(x, 81, 4, 14)
      }
      for (let i = 0; i < 2400; i++) {
        const x = rand() * 384,
          y = rand() * 256
        const tree = Math.abs(x - 197) > 115 && y > 37 && y < 164
        c.fillStyle = tree ? leaves[i % 4] : i % 2 ? '#fbe39a25' : '#32220f29'
        c.fillRect(x, y, 3 + rand() * 13, rand() * (tree ? 17 : 4))
      }
      c.font = 'italic 13px Georgia'
      c.fillStyle = '#d1bb92'
      c.fillText('Bloomington', 285, 241)
      c.restore()
    }
  })
  const art = new T.MeshBasicMaterial({ map: landscape })
  for (const [index, z] of [2.679, 6.93, 11.583, 15.82].entries()) {
    const w = z === 6.93 ? 2.731 : 1.768
    k.box(umber, -7.849, 1.815, z, 0.107, w * 0.66 + 0.16, w + 0.161)
    k.box(brass, -7.779, 1.815, z, 0.06, w * 0.66 + 0.088, w + 0.088)
    const frame = new T.PlaneGeometry(w, w * 0.66)
    const tex = frame.attributes.uv
    for (let j = 0; j < tex.count; j++)
      tex.setXY(
        j,
        (tex.getX(j) * 0.99 + 0.005 + (index % 2)) / 2,
        (tex.getY(j) * 0.99 + 1.005 - Math.floor(index / 2)) / 2,
      )
    k.add(frame, art, -7.743, 1.815, z, pi / 2)
    k.box(brass, -7.8, 1.733 - w * 0.33, z, 0.04, 0.066, 0.259)
  }
}

export function southLounge(hall: RoomKit) {
  stairs(hall)
  let lounge: RoomKit | undefined
  const upper = new T.Group()
  upper.position.set(center, base, entrance)
  upper.name = 'Indiana Memorial Union · South Lounge'
  hall.scene.add(upper)
  let animate: ((time: number) => void) | undefined
  let clock = 0
  function furnish() {
    if (lounge) return lounge
    const k = new RoomKit(upper.name, true)
    fixtures(k)
    daylight(k)
    seating(k)
    paintings(k)
    animate = fire(k)
    animate(0)
    k.done()
    // Reuse the Union's ambient lighting. Only the room meshes transfer.
    upper.add(...k.scene.children.filter((c) => c instanceof T.Mesh))
    lounge = k
    return k
  }
  const hearth = hall.point(center, base + 0.72, entrance + 16.62, 4.7, 5, 0xff8733)
  hall.point(center + 6.88, base + 3.46, entrance + 10.47, 11.8, 8, 0xdcf0ff)
  function height(x: number, z: number) {
    if (z < 4.27) return
    const stair = Math.abs(x - stairX) < 1.047
    if (z < entrance + 0.31) {
      if (!stair) return
      return base * T.MathUtils.clamp((z - 5) / 6.6, 0, 1)
    }
    const u = x - center,
      v = z - entrance
    if (Math.abs(u) > 7.64 || v > 17.607 || !furnish().clear(u, v)) return
    return base
  }
  function update(dt: number, camera: T.PerspectiveCamera, still: boolean) {
    const p = camera.position
    // From the lane, both the header and the stair rise mask this room.
    upper.visible = p.z > -1 && p.x > 5.65
    if (!upper.visible) return
    furnish()
    if (still) return
    clock += dt
    animate?.(clock)
    hearth.intensity = 4.71 + 0.41 * Math.sin(clock * 13) + 0.242 * Math.sin(clock * 21.7)
  }
  return { height, update }
}
