import * as T from 'three/webgpu'
import { RoomKit, wood, rug, paint, pattern, seeded, glowing } from './campusFurniture'
import { trident } from './arenaFloor'
import { dancePose } from './dancers'
import { studentRig } from './life'
import { headwear } from './studentActivities'
import { phone, safeStart } from './resources'

// A condensed route between two parts of Read. The public lounge draws on
// IU's Phase I atrium photos. The double uses the Phase II window layout.
// The student DJ night and room decorations are fictional.
const pi = Math.PI,
  cream = 0xf2e9d8,
  crimson = 0xa90f2d,
  slate = 0x353744
const party = [
  // Leave a continuous aisle down the centre to the booth.
  [0, -8.32, 0, 1],
  [-1.25, -4.58, 1.02, 4],
  [1.13, -4.38, -1.23, 3],
  [-1.7, -6.21, 0.41, 2],
  [1.72, -6.16, -0.73, 5],
  [1.85, -2.61, -2.68, 0],
  [-2.24, -3.01, 2.62, 1],
  [2.95, -4.98, -1.73, 4],
  [-2.96, -5.12, 1.47, 3],
]
function guests(k: RoomKit) {
  const spots = party.slice(0, phone || safeStart ? 6 : party.length)
  const dancers: { rig: T.Group; dance: (dt: number) => void; rate: number }[] = []
  const root = new T.Group()
  root.name = 'Read Hall · Dance floor'
  k.scene.add(root)
  // Fetch through the existing campus rig cache. Add one guest per frame
  // so the room can open before any character uploads are ready.
  let next = 0,
    loading = false
  async function invite(i: number) {
    loading = true
    try {
      const [x, z, yaw, id] = spots[i]
      const { model } = await studentRig(id)
      const dance = dancePose(model, id)
      if (i % 3 === 0) headwear(model, i % 2)
      const rig = new T.Group()
      rig.name = i === 0 ? 'Student DJ' : 'Read dancer'
      rig.position.set(x, 0, z)
      rig.rotation.y = yaw
      rig.scale.setScalar(0.938 + ((i * 5) % 7) * 0.017)
      rig.add(model)
      root.add(rig)
      dance(i * 0.531)
      dancers.push({ rig, dance, rate: i === 0 ? 0.5 : 1 })
    } catch (e) {
      console.warn('Read Hall guest unavailable', e)
    } finally {
      loading = false
    }
  }
  for (const [i, [x, z]] of spots.entries()) {
    k.shade(x, z, 1.35, 1.27)
    if (i) k.block(x, z, 0.52, 0.49)
  }
  const view = new T.Frustum(),
    clip = new T.Matrix4(),
    bounds = new T.Sphere(new T.Vector3(), 1.22)
  return (dt: number, cam: T.PerspectiveCamera) => {
    if (!loading && next < spots.length) void invite(next++)
    view.setFromProjectionMatrix(
      clip.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse),
      cam.coordinateSystem,
    )
    for (const { rig, dance, rate } of dancers) {
      bounds.center.copy(rig.position)
      bounds.center.y = 1.1
      rig.visible = view.intersectsSphere(bounds) && cam.position.distanceToSquared(bounds.center) > 0.68
      if (dt) dance(dt * rate)
    }
  }
}

function masonry() {
  const random = seeded(227)
  const t = paint(256, 256, (c, w, h) => {
    c.fillStyle = '#827262'
    c.fillRect(0, 0, w, h)
    for (let j = 0; j < 16; j++) {
      for (let i = -1; i < 5; i++) {
        const x = i * 64 + (j % 2) * 32,
          y = j * 16
        const b = 154 + random() * 66
        c.fillStyle = 'rgb(' + b + ',' + (b - 13) + ',' + (b - 38) + ')'
        c.fillRect(x, y, 63, 15)
        c.fillStyle = '#fff5da70'
        c.fillRect(x, y, 63, 1.5)
        for (let d = 0; d < 14; d++) {
          c.fillStyle = random() > 0.6 ? '#fff4c922' : '#58391f29'
          c.fillRect(x + random() * 51, y + random() * 13, 2 + random() * 9, 0.8 + random() * 1.5)
        }
      }
    }
  })
  return pattern(t, 1, 3)
}

function lounge(k: RoomKit, oak: T.Material) {
  const { black, silver, lamp } = k
  const stone = masonry()
  k.box(wood(0xbb8050, 18, 0.36, 3, 2), 0, -0.065, -4.05, 10.8, 0.13, 11.1)
  k.box(0xd5cec0, 0, 1.9, -9.69, 10.8, 3.8, 0.18)
  k.box(cream, 0, 3.9, -4.05, 10.8, 0.2, 11.1)
  for (let i = -4; i <= 4; i++) k.box(0x9e9386, i * 1.2, 3.796, -4.05, 0.009, 0.01, 11.1)
  for (let i = 0; i < 18; i++) k.box(0x9e9386, 0, 3.795, 1.3 - i * 0.61, 10.8, 0.01, 0.009)
  for (const s of [-1, 1]) {
    k.box(cream, s * 5.5, 1.9, -4.05, 0.2, 3.8, 11.1)
    k.box(black, s * 5.38, 0.065, -4.05, 0.045, 0.13, 11.1)
    for (const z of [0.3, -3.55, -7.4]) {
      k.box(stone, 5.19 * s, 1.4, z, 0.44, 2.8, 0.73)
      k.box(cream, 5.19 * s, 3.3, z, 0.44, 1, 0.73)
      k.box(silver, 5.19 * s, 2.8, z, 0.46, 0.032, 0.75)
      k.bar(black, [4.8 * s, 3.799, z], [4.8 * s, 3.769, z], 0.13, 0.13, 16)
      k.bar(lamp, [4.8 * s, 3.769, z], [4.8 * s, 3.761, z], 0.09, 0.09, 16)
    }
    // Bent wood acoustic clouds and a satin metal rail at the aisle.
    for (let i = 0; i < 5; i++) {
      const panel = new T.PlaneGeometry(1.1, 2.65, 10, 1).rotateX(pi / 2)
      const v = panel.attributes.position
      for (let j = 0; j < v.count; j++) v.setY(j, -0.55 * v.getX(j) ** 2)
      panel.computeVertexNormals()
      k.add(panel, oak, s * 3.4, 3.53, 0.14 - i * 2.05, pi / 2)
    }
    for (const x of [2.08, 3.49, 4.88]) k.bar(silver, [x * s, 0.01, -0.83], [x * s, 1.03, -0.83], 0.027)
    for (const y of [0.17, 0.39, 0.61, 0.83, 1.04])
      k.bar(silver, [2.06 * s, y, -0.83], [4.92 * s, y, -0.83], y > 1 ? 0.04 : 0.013)
    k.block(3.49 * s, -0.83, 2.84, 0.09)
    for (const z of [-2.07, -5.42]) {
      const x = 4.77 * s
      k.box(slate, x, 0.228, z, 1.02, 0.44, 2.46, 0.08)
      k.box(slate, x + 0.39 * s, 0.66, z, 0.25, 0.85, 2.46, 0.085)
      for (const d of [-1, 1]) {
        k.box(0x696168, x - 0.083 * s, 0.47, z + 0.58 * d, 0.84, 0.145, 1.12, 0.07)
        k.box(crimson, x + 0.195 * s, 0.795, z + 0.606 * d, 0.21, 0.592, 1.164, 0.08, 0, 0, -s * 0.12)
        k.box(slate, x, 0.54, z + 1.157 * d, 1, 0.34, 0.137, 0.06)
      }
      k.shade(x, z, 1.73, 3.32)
      k.block(x, z, 1.12, 2.48)
    }
    // A broad plaque on the back of each seating bay.
    k.label(
      s < 0 ? 'HOOSIER DEN' : 'PERFORMING ARTS',
      5.38 * s,
      2.31,
      -1.7,
      2.18,
      0.365,
      (-s * pi) / 2,
      '#502433',
      '#ffe3ba',
      'bold 75px Georgia',
    )
    k.label('IU', 5.38 * s, 2.15, -5.42, 1.64, 1.64, (-s * pi) / 2)
  }
}

function booth(k: RoomKit, oak: T.Material) {
  const { black, silver, lamp } = k
  const ice = glowing(0x30c5ff, 3),
    rose = glowing(0xff224e, 3)
  // Pleated curtains and a lit handbill behind the DJ.
  for (let i = 0; i < 47; i++) {
    const x = (i - 23) * 0.211
    k.bar(i % 2 ? 0x55162d : 0x74132e, [x, 0.03, -9.44], [x, 3.73, -9.44], 0.14, 0.135, 12)
  }
  const marquee = paint(1024, 256, (c, w, h) => {
    const bg = c.createLinearGradient(0, 0, w, h)
    bg.addColorStop(0, '#290f39')
    bg.addColorStop(1, '#51122a')
    c.fillStyle = bg
    c.fillRect(0, 0, w, h)
    c.textAlign = 'center'
    c.shadowColor = '#fd285a'
    c.shadowBlur = 22
    c.fillStyle = '#ffdac7'
    c.font = 'bold 138px Georgia'
    c.fillText('READ HALL', w / 2, 150)
    c.font = 'bold 35px sans-serif'
    c.fillStyle = '#ffbc91'
    c.fillText('A F T E R    H O U R S', w / 2, 216)
    c.strokeStyle = '#ff747e'
    c.lineWidth = 5
    c.strokeRect(12, 12, w - 24, h - 24)
  })
  k.box(black, 0, 2.68, -9.26, 4.86, 1.27, 0.18, 0.04)
  k.flat(new T.MeshBasicMaterial({ map: marquee }), 0, 2.68, -9.162, 4.79, 1.2)
  k.box(black, 0, 0.498, -7.52, 2.66, 0.996, 0.74, 0.045)
  k.box(oak, 0, 1.008, -7.52, 2.75, 0.074, 0.793, 0.016)
  k.box(rose, 0, 0.922, -7.144, 2.58, 0.02, 0.026)
  k.label('IU', 0, 0.49, -7.143, 0.66, 0.66)
  for (const d of [-1, 1]) {
    // Decks with a vinyl platter, cue light and tonearm.
    const x = 0.746 * d
    k.box(slate, x, 1.077, -7.55, 0.586, 0.067, 0.476, 0.023)
    k.bar(black, [x, 1.11, -7.57], [x, 1.123, -7.57], 0.207, 0.207, 26)
    k.bar(crimson, [x, 1.124, -7.57], [x, 1.13, -7.57], 0.065, 0.065, 16)
    k.bar(silver, [x + 0.235, 1.129, -7.71], [x + 0.131, 1.136, -7.51], 0.008)
    k.box(ice, x - 0.252, 1.115, -7.67, 0.037, 0.01, 0.059)
    const u = 2.46 * d
    k.box(black, u, 0.468, -8.5, 1.03, 0.936, 0.84, 0.045)
    k.bar(silver, [u, 0.91, -8.52], [u, 1.565, -8.52], 0.031)
    k.box(slate, u, 2.07, -8.52, 0.73, 1.113, 0.619, 0.055)
    for (const [h, r, z] of [
      [0.47, 0.405, -8.075],
      [1.94, 0.295, -8.208],
      [2.404, 0.103, -8.208],
    ]) {
      k.bar(black, [u, h, z], [u, h, z + 0.03], r, r, 26)
      k.add(new T.TorusGeometry(r * 0.9, 0.012, 5, 30), d === 1 ? ice : rose, u, h, z + 0.033)
      k.add(new T.SphereGeometry(r * 0.37, 16, 9).scale(1, 1, 0.52), slate, u, h, z + 0.027)
    }
    k.block(u, -8.52, 1.08, 0.99)
    k.shade(u, -8.5, 2.06, 1.89)
    for (let i = 0; i < 4; i++) {
      const a = d * (3.25 + i * 0.35)
      k.box(i % 2 ? lamp : rose, a, 1.91, -9.23, 0.048, 3.14 - Math.abs(i - 1) * 0.42, 0.048)
    }
  }
  k.box(black, 0, 1.08, -7.58, 0.65, 0.079, 0.49, 0.015)
  for (let i = -4; i <= 4; i++)
    for (let j = 0; j < 4; j++)
      k.bar(
        j === 0 ? ice : silver,
        [i * 0.068, 1.117, -7.73 + j * 0.076],
        [i * 0.068, 1.151, -7.73 + j * 0.076],
        0.017,
      )
  k.block(0, -7.52, 2.78, 0.85)
  k.block(0, -8.42, 0.69, 0.7)
  k.shade(0, -7.52, 4.36, 1.93)
}

function double(k: RoomKit, oak: T.Material) {
  const { lamp, black, silver } = k
  // Open door and jambs along the shared hall.
  for (const s of [-1, 1]) {
    k.box(cream, 3.07 * s, 1.9, 1.55, 4.66, 3.8, 0.16)
    k.box(oak, 0.754 * s, 1.133, 1.55, 0.091, 2.266, 0.212)
    k.box(slate, 3.071 * s, 0.061, 1.45, 4.6, 0.122, 0.052)
    k.box(cream, 2.33 * s, 1.39, 4.18, 0.16, 2.78, 5.2)
    k.box(slate, 2.24 * s, 0.059, 4.18, 0.031, 0.118, 5.2)
    k.box(0xdbc7ac, s * 3.44, 1.77, 1.45, 1.71, 1.224, 0.067)
    k.box(black, s * 3.44, 1.77, 1.409, 1.644, 1.157, 0.021)
    k.label(
      s === 1 ? 'Open Mic' : 'Jazz Night',
      s * 3.44,
      1.922,
      1.392,
      1.451,
      0.51,
      pi,
      '#221e27',
      '#ffe0a6',
    )
    k.label(
      s === 1 ? 'THURSDAY  •  8 PM' : 'FRIDAY  •  9 PM',
      s * 3.44,
      1.494,
      1.392,
      1.428,
      0.188,
      pi,
      '#221e27',
      '#ef8a91',
      'bold 72px sans-serif',
    )
  }
  k.box(cream, 0, 3.03, 1.55, 1.49, 1.54, 0.16)
  k.box(oak, 0, 2.26, 1.55, 1.594, 0.098, 0.213)
  k.label('READ   •   227', 0, 2.505, 1.461, 1.09, 0.2, pi, '#681322', '#ffedd4', 'bold 70px sans-serif')
  k.box(wood(0xb5ac9c, 16, 0.58, 1, 1), 0, -0.068, 4.14, 4.54, 0.136, 5.28)
  k.box(cream, 0, 2.84, 4.18, 4.6, 0.12, 5.32)
  k.box(black, 0, 2.728, 3.97, 0.68, 0.102, 0.68)
  k.box(lamp, 0, 2.67, 3.97, 0.65, 0.023, 0.65)
  k.box(cream, 0, 1.39, 6.86, 4.54, 2.78, 0.16)
  k.box(cream, 0, 0.794, 6.61, 2.52, 0.074, 0.345, 0.017)
  const campus = new T.TextureLoader().load('/rooms/north.jpg')
  campus.colorSpace = T.SRGBColorSpace
  k.flat(new T.MeshBasicMaterial({ map: campus, color: 0x687fbc }), 0, 1.584, 6.768, 2.284, 1.46, pi)
  for (const x of [-1.152, -0.752, 0.752, 1.152]) k.box(cream, x, 1.58, 6.716, 0.058, 1.55, 0.092)
  for (const y of [0.846, 2.334]) k.box(cream, 0, y, 6.711, 2.36, 0.064, 0.124)
  k.box(cream, 0, 1.27, 6.702, 1.5, 0.065, 0.092)
  k.bar(black, [-1.61, 2.448, 6.48], [1.61, 2.448, 6.48], 0.018)
  const cloth = rug(0xa44759, 2, 3),
    blue = rug(0x617797, 2, 3)
  const stripe = pattern(
    paint(128, 128, (c, w, h) => {
      c.fillStyle = '#f7ede0'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#aa203e'
      c.fillRect(0, 0, 64, h)
      c.fillStyle = '#faf4d739'
      for (let i = 0; i < h; i += 4) c.fillRect(0, i, w, 1)
    }),
    7,
    1,
  )
  const banner = paint(384, 512, (c, w, h) => {
    c.fillStyle = '#9d1235'
    c.fillRect(0, 0, w, h)
    trident(c, 192, 210, 280, '#ffe9cd')
    c.font = 'bold 52px Georgia'
    c.textAlign = 'center'
    c.fillStyle = '#ffe9cd'
    c.fillText('INDIANA', w / 2, 440)
  })
  k.flat(new T.MeshStandardMaterial({ map: banner }), -2.245, 1.71, 2.62, 0.969, 1.292, pi / 2)
  for (const s of [-1, 1]) {
    const x = 1.683 * s,
      z = 4.809
    for (let j = 0; j < 7; j++)
      k.bar(
        cream,
        [s * (1.088 + j * 0.056), 0.825, 6.51 + (j % 2) * 0.043],
        [s * (1.088 + j * 0.056), 2.459, 6.51 + (j % 2) * 0.043],
        0.042,
      )
    // Raised XL beds with desk and three-drawer chest beneath.
    for (const a of [-1, 1]) {
      for (const b of [-1, 1]) k.box(oak, x + a * 0.482, 0.97, z + b * 1.052, 0.081, 1.94, 0.094, 0.009)
      for (let i = 0; i < 6; i++) k.box(oak, x, 0.271 + i * 0.279, z + a * 1.057, 0.925, 0.072, 0.047, 0.005)
      k.box(oak, x + 0.48 * a, 1.385, z, 0.072, 0.169, 2.135)
    }
    k.box(cream, x, 1.551, z, 0.982, 0.21, 2.056, 0.073)
    k.box(s === -1 ? cloth : blue, x, 1.644, z - 0.159, 1.01, 0.173, 1.699, 0.082)
    k.box(stripe, x, 1.724, z - 0.704, 1.028, 0.044, 0.411, 0.02)
    k.add(new T.SphereGeometry(0.394, 20, 12).scale(1, 0.267, 0.6), cream, x, 1.72, z + 0.742, 0.071)
    k.box(oak, x, 0.453, z + 0.653, 0.892, 0.888, 0.694, 0.015)
    for (let i = 0; i < 3; i++) {
      k.box(oak, 0.453 * -s + x, 0.19 + i * 0.278, z + 0.653, 0.044, 0.26, 0.666, 0.008)
      k.bar(
        silver,
        [x - s * 0.495, 0.252 + i * 0.278, z + 0.556],
        [x - s * 0.495, 0.252 + i * 0.278, z + 0.756],
        0.012,
      )
    }
    k.box(oak, x + s * 0.113, 0.739, z - 0.367, 0.755, 0.052, 1.204, 0.013)
    for (const d of [-1, 1]) k.box(oak, x + s * 0.197, 0.364, z - 0.367 + d * 0.566, 0.562, 0.718, 0.048)
    k.box(black, x, 0.794, z - 0.367, 0.259, 0.033, 0.36, 0.009)
    k.box(black, x + s * 0.128, 0.928, z - 0.367, 0.024, 0.242, 0.36, 0.009)
    k.box(0x657f9a, x + s * 0.113, 0.928, z - 0.367, 0.01, 0.227, 0.342)
    k.box(crimson, x - s * 0.43, 0.434, z - 0.367, 0.41, 0.054, 0.41, 0.026)
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        k.bar(
          black,
          [x - s * 0.43 + a * 0.18, 0.013, z - 0.367 + b * 0.18],
          [x - s * 0.43 + a * 0.154, 0.423, z - 0.367 + b * 0.154],
          0.014,
        )
    k.shade(x, z, 1.61, 3.22)
    k.block(x - s * 0.054, z, 1.27, 2.21)
  }
  // Mini fridge under the window with a bowl of oranges and class reminders.
  k.box(silver, 0.86, 0.452, 6.16, 0.566, 0.904, 0.56, 0.041)
  k.box(black, 0.86, 0.656, 5.877, 0.53, 0.027, 0.014)
  k.box(crimson, 0.738, 0.472, 5.866, 0.156, 0.161, 0.009)
  k.box(cream, 0.905, 0.365, 5.867, 0.12, 0.158, 0.008)
  k.bar(cream, [0.86, 0.906, 6.16], [0.86, 0.985, 6.16], 0.168, 0.096, 19)
  for (let i = 0; i < 6; i++)
    k.add(
      new T.SphereGeometry(0.046, 10, 8),
      0xff9b33,
      0.86 + 0.083 * Math.cos(i),
      0.994,
      6.16 + 0.083 * Math.sin(i),
    )
  k.block(0.86, 6.16, 0.58, 0.56)
  k.shade(0.86, 6.16, 0.97, 0.96)
  // A sagging string of dorm lights with student flyers clipped to it.
  let last: [number, number, number] = [-2.21, 2.67, 6.271]
  for (let i = 1; i <= 18; i++) {
    const x = -2.21 + i * (4.42 / 18),
      y = 2.242 + 0.428 * (x / 2.21) ** 2
    const p: [number, number, number] = [x, y, 6.271]
    k.bar(black, last, p, 0.006, 0.006, 5)
    last = p
    if (i === 18) continue
    k.bar(black, p, [x, y - 0.035, 6.271], 0.011)
    k.add(new T.SphereGeometry(0.021, 8, 6), lamp, x, y - 0.052, 6.271)
    if (i % 3 === 0) {
      const roll = Math.sin(i) * 0.16
      k.box(cream, x + 0.073, y - 0.096, 6.273, 0.116, 0.149, 0.007, 0, 0, 0, roll)
      k.box(i % 2 ? crimson : slate, x + 0.072, y - 0.084, 6.268, 0.099, 0.104, 0.007, 0, 0, 0, roll)
      k.box(oak, x + 0.083, y - 0.012, 6.261, 0.019, 0.071, 0.014, 0, 0, 0, roll)
    }
  }
  // Pothos and a stack of course readers on the wide window ledge.
  k.bar(0xa9512f, [-0.667, 0.833, 6.583], [-0.667, 0.988, 6.583], 0.103, 0.079, 18)
  for (let j = 0; j < 18; j++) {
    const a = j * 2.39996,
      r = 0.028 + (0.139 * j) / 18
    const x = -0.667 + Math.cos(a) * r,
      z = 6.583 + Math.sin(a) * r,
      y = 1.234 - r * 1.49
    k.bar(0x547341, [-0.667, 0.955, 6.583], [x, y, z], 0.004, 0.004, 5)
    k.add(
      new T.SphereGeometry(0.063, 9, 6).scale(0.63, 1.1, 0.237),
      j % 3 ? 0x597945 : 0x97ae60,
      x,
      y,
      z,
      pi / 2 - a,
      1.6 * r * 5,
    )
  }
  for (let j = 0; j < 4; j++) {
    const y = 0.85 + 0.038 * j,
      yaw = Math.sin(j * 5) * 0.17
    k.box([slate, crimson, cream, slate][j], -0.315, y, 6.594, 0.246, 0.038, 0.168, 0, yaw)
    k.box(cream, -0.315, y, 6.588, 0.221, 0.031, 0.172, 0, yaw)
  }
  // A practice keyboard just inside the entrance, facing the room.
  keyboard(k, 1.967, 2.601, 1.245)
  k.flat(rug(0xb7a896, 3, 4), 0, 0.004, 4.37, 1.726, 2.27, 0, -pi / 2)
  k.point(0, 2.32, 4.19, 7, 4.75, 0xffe4ac)
}

function keyboard(k: RoomKit, x: number, z: number, width: number) {
  for (const s of [-1, 1]) {
    k.bar(k.black, [x, 0.048, z - 0.42 * width * s], [x, 0.768, z + 0.387 * width * s], 0.025)
    for (const y of [0.04, 0.756]) {
      const v = z + 0.412 * width * s
      k.bar(k.black, [x - 0.186, y, v], [x + 0.186, y, v], 0.023)
    }
  }
  k.box(k.black, x, 0.809, z, 0.368, 0.099, width, 0.024)
  const step = (width - 0.11) / 36
  for (let i = 0; i < 36; i++) {
    const v = z + (17.5 - i) * step
    k.box(cream, x - 0.067, 0.868, v, 0.207, 0.028, step - 0.002)
    if (![2, 6].includes(i % 7) && i < 35) k.box(slate, x - 0.028, 0.893, v - step / 2, 0.121, 0.029, 0.016)
  }
  for (let i = 0; i < 7; i++)
    k.bar(
      k.silver,
      [x + 0.126, 0.854, z + 0.224 + i * 0.032],
      [x + 0.126, 0.871, z + 0.224 + i * 0.032],
      0.01,
    )
  k.box(glowing(0x547cbb), x + 0.112, 0.858, z, 0.074, 0.006, 0.156)
  k.shade(x, z, 0.97, width * 1.19)
  k.block(x, z, 0.429, width)
}

function refreshments(k: RoomKit, oak: T.Material) {
  const { black } = k
  const x = 4.306,
    z = -8.395
  k.box(oak, x, 0.842, z, 0.83, 0.079, 2.027, 0.022)
  for (const a of [-1, 1])
    for (const b of [-1, 1]) k.box(black, x + a * 0.364, 0.406, z + b * 0.96, 0.053, 0.82, 0.053)
  k.block(x, z, 0.86, 2.04)
  k.shade(x, z, 1.54, 2.72)
  for (let j = 0; j < 2; j++) {
    const v = z - 0.541 + j * 0.62
    k.box(cream, x, 0.899, v, 0.552, 0.039, 0.527)
    k.box(cream, x + 0.304, 1.155, v, 0.018, 0.535, 0.527, 0, 0, 0, -0.126)
    k.bar(0xc98333, [x, 0.922, v], [x, 0.946, v], 0.24, 0.24, 27)
    k.bar(0xffca65, [x, 0.946, v], [x, 0.954, v], 0.214, 0.214, 27)
    for (let i = 0; i < 9; i++) {
      const a = i * 2.39996,
        r = 0.055 + i * 0.016,
        u = x + Math.sin(a) * r,
        w = v + Math.cos(a) * r
      k.bar(crimson, [u, 0.954, w], [u, 0.958, w], 0.028)
    }
  }
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 4; i++) {
      const u = x - 0.22 + i * 0.144,
        v = z + 0.492 + j * 0.147
      k.bar(crimson, [u, 0.881, v], [u, 1.01, v], 0.049, 0.034)
      k.add(new T.TorusGeometry(0.048, 0.003, 5, 15).rotateX(pi / 2), cream, u, 1.011, v)
    }
  k.label('PIZZA', 5.39, 1.677, z, 1.154, 0.368, -pi / 2)
}

function partyLights(k: RoomKit) {
  const { black, lamp, silver, scene } = k
  const random = seeded(913)
  // Miniature pendant lamps hang from the wire at equal intervals.
  for (const z of [-2.38, -6.59]) {
    let prev: [number, number, number] = [-5.23, 3.57, z]
    for (let i = 1; i <= 24; i++) {
      const u = i / 24,
        x = -5.23 + u * 10.46,
        y = 3.57 - 2.45 * u * (1 - u)
      const next: [number, number, number] = [x, y, z]
      k.bar(black, prev, next, 0.008, 0.008, 5)
      prev = next
      if (i < 24) {
        k.bar(black, [x, y, z], [x, y - 0.071, z], 0.024)
        k.add(new T.SphereGeometry(0.044, 9, 6).scale(1, 1.22, 1), lamp, x, y - 0.102, z)
      }
    }
  }
  // A faceted ball and soft floor reflections share an angular velocity.
  const mirrors = paint(512, 256, (c, w, h) => {
    c.fillStyle = '#413d57'
    c.fillRect(0, 0, w, h)
    const colors = ['#adbbe2', '#75bde7', '#e496c5', '#372144', '#ffe6ca', '#ffeedd']
    for (let i = 0; i < 64; i++)
      for (let j = 0; j < 32; j++) {
        c.fillStyle = colors[Math.floor(random() * colors.length)]
        c.fillRect(8 * i, 8 * j, 7, 7)
      }
  })
  const ball = new T.Mesh(new T.SphereGeometry(0.302, 48, 24), new T.MeshBasicMaterial({ map: mirrors }))
  ball.name = 'Mirror ball'
  ball.position.set(0, 3.083, -4.438)
  scene.add(ball)
  k.bar(silver, [0, 3.785, -4.438], [0, 3.37, -4.438], 0.012)
  const dots = paint(256, 256, (c, w, h) => {
    for (let i = 0; i < 72; i++) {
      const a = random() * pi * 2,
        r = Math.sqrt(random()) * 116
      const x = w / 2 + r * Math.sin(a),
        y = h / 2 + r * Math.cos(a)
      const g = c.createRadialGradient(x, y, 0, x, y, 3.68)
      g.addColorStop(0, i % 2 ? '#ffd090e6' : '#8ebbffe6')
      g.addColorStop(0.5, i % 2 ? '#ff98cb55' : '#559fff55')
      g.addColorStop(1, '#f7eaff00')
      c.fillStyle = g
      c.fillRect(x - 4, y - 4, 8, 8)
    }
  })
  const reflections = new T.Mesh(
    new T.PlaneGeometry(8.52, 8.52).rotateX(-pi / 2),
    new T.MeshBasicMaterial({
      map: dots,
      transparent: true,
      opacity: 0.42,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  )
  reflections.position.set(0, 0.005, -4.438)
  scene.add(reflections)
  const rose = k.point(-2.21, 2.43, -4.86, 12, 6.7, 0xff185d)
  const cyan = k.point(2.21, 2.62, -4.24, 13, 7.1, 0x488bff)
  k.point(0, 2.85, -7.88, 6, 5.4, 0xffb677)
  k.point(0, 2.5, -0.35, 4.8, 4.6, 0xff9761)
  // Peak meters across the booth are a single instanced draw.
  const meters = new T.InstancedMesh(
    new T.BoxGeometry(0.039, 1, 0.012).translate(0, 0.5, 0),
    glowing(0xffffff, 1.85),
    26,
  )
  meters.name = 'Read Hall · Mixer'
  const matrix = new T.Matrix4()
  for (let i = 0; i < 26; i++) meters.setColorAt(i, new T.Color(i < 13 ? 0xff3963 : 0x5bcaff))
  scene.add(meters)
  let t = 0
  function animate(dt: number) {
    t += dt
    ball.rotation.y = reflections.rotation.y = 0.294 * t
    const bass = Math.cos(4 * pi * t),
      drift = Math.sin(0.91 * t)
    rose.intensity = 12 + 0.78 * bass + 1.8 * drift
    cyan.intensity = 13 + 0.71 * bass - 1.8 * drift
    for (let i = 0; i < 26; i++) {
      const j = i % 13
      const h =
        0.082 + 0.311 * Math.abs(Math.sin(0.57 * j - t * 3.14)) * Math.abs(Math.cos(t * 6.28 + i * 0.24))
      matrix.makeScale(1, h, 1).setPosition((0.443 + j * 0.062) * (i < 13 ? -1 : 1), 0.283, -7.142)
      meters.setMatrixAt(i, matrix)
    }
    meters.instanceMatrix.needsUpdate = true
  }
  animate(0)
  return animate
}

export function readHall() {
  const k = new RoomKit('Read Hall · Dorm party', true),
    { scene } = k
  for (const light of scene.children) {
    if (light instanceof T.HemisphereLight) {
      light.intensity = 0.79
      light.color.set(0xc7c7f8)
    }
    if (light instanceof T.DirectionalLight) light.intensity = 0.54
  }
  const oak = wood(0xcf9b67, 8, 0.52)
  lounge(k, oak)
  booth(k, oak)
  double(k, oak)
  refreshments(k, oak)
  const dance = guests(k),
    lights = partyLights(k)
  k.done()
  function allowed(x: number, z: number) {
    if (z <= -9.01 || z >= 6.25) return false
    const side = Math.abs(x)
    if (z < 1.236 ? side >= 5.08 : z < 1.9 ? side >= 0.493 : side >= 2.02) return false
    return k.clear(x, z)
  }
  function update(dt: number, camera: T.PerspectiveCamera, still: boolean) {
    dance(still ? 0 : dt, camera)
    if (!still) lights(dt)
  }
  return { scene, allowed, update, leave() {} }
}
