// Shared Walnut Street interiors. Keep repeated trim, bottles and stool hardware in RoomKit's material batches.
import * as T from 'three/webgpu'
import { RoomKit, wood, glowing, seeded, pattern, paint } from './campusFurniture'
import { studentRig } from './life'
import { chains } from './streetParts'
import { headwear } from './studentActivities'
import { dancePose } from './dancers'
import { phone, safeStart } from './resources'

export function brickwork() {
  const random = seeded(313)
  return pattern(
    paint(512, 256, (c, w, h) => {
      c.fillStyle = '#b78e75'
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 8; i++)
        for (let j = -1; j < 6; j++) {
          const x = (j * w) / 6 + ((i % 2) * w) / 12
          c.fillStyle = 'hsl(' + (9 + random() * 14) + ',43%,' + (34 + random() * 24) + '%)'
          c.fillRect(x, i * 32 + 1, 82, 29)
          c.fillStyle = '#270b0960'
          c.fillRect(x, i * 32 + 1, 82, 2)
        }
      for (let i = 0; i < 18000; i++) {
        c.fillStyle = i % 2 ? '#edd8c92e' : '#2a0c0424'
        c.fillRect(random() * w, random() * h, random() * 4, 2)
      }
    }),
    12,
    7,
  )
}

// Facing the rear, the bar runs along the right wall. z is the center of its length.
export function backbar(k: RoomKit, x: number, z: number, bays: number, club = false) {
  const timber = wood(club ? 0x7d4433 : 0xbd6b39),
    trim = wood(club ? 0x482127 : 0x7b371b),
    edge = glowing(club ? 0x35aaf3 : 0xffb660),
    rnd = seeded(323)
  const length = bays * 1.6,
    rail = x - 2.12
  k.box(trim, x - 0.09, 1.44, z, 0.16, 2.88, length)
  k.box(timber, rail, 0.51, z, 0.72, 1.02, length)
  k.box(trim, rail, 1.06, z, 1, 0.1, length + 0.1, 0.026)
  k.box(edge, rail - 0.414, 1, z, 0.025, 0.045, length)
  k.box(trim, rail - 0.4, 0.13, z, 0.12, 0.26, length)
  k.bar(k.silver, [rail - 0.57, 0.21, z - length / 2], [rail - 0.57, 0.21, z + length / 2], 0.036)
  k.block((rail + x) / 2 - 0.65, z, x - rail + 1.3, length + 0.1)
  k.shade(rail, z, 2.5, length * 1.25)
  const colors = [0x78472d, 0x966634, 0x34513e, 0x6c8b88, 0x47231e]
  for (let i = 0; i < bays; i++) {
    const a = z - length / 2 + 0.8 + i * 1.6
    k.box(timber, x - 0.22, 1.4, a - 0.78, 0.48, 2.8, 0.08)
    k.box(trim, rail - 0.37, 0.6, a - 0.78, 0.06, 0.89, 0.07)
    for (const y of [0.95, 1.39]) {
      k.box(timber, x - 0.3, y, a, 0.56, 0.065, 1.6)
      k.box(edge, x - 0.2, y + 0.065, a, 0.02, 0.045, 1.5)
      for (let j = 0; j < 9; j++) {
        const b = a - 0.65 + j * 0.16,
          h = y + 0.21 + rnd() * 0.08,
          col = colors[Math.floor(rnd() * colors.length)]
        k.bar(col, [x - 0.4, y + 0.04, b], [x - 0.4, h, b], 0.052)
        k.bar(col, [x - 0.4, h, b], [x - 0.4, h + 0.097, b], 0.024, 0.044)
        k.bar(j % 3 ? 0xf6dbae : 0xa33621, [x - 0.4, y + 0.082, b], [x - 0.4, y + 0.173, b], 0.054)
      }
    }
    for (const b of [a - 0.38, a + 0.38]) {
      const seat = rail - 0.97
      k.bar(k.black, [seat, 0, b], [seat, 0.72, b], 0.048)
      k.bar(k.black, [seat, 0.005, b], [seat, 0.055, b], 0.155, 0.245, 16)
      k.bar(club ? k.black : 0x942125, [seat, 0.72, b], [seat, 0.795, b], 0.213, 0.208, 16)
      k.add(new T.TorusGeometry(0.163, 0.015, 5, 14), k.silver, seat, 0.26, b, 0, Math.PI / 2)
      if (!club) {
        for (const d of [-0.14, 0.14]) k.box(k.black, seat - 0.19, 0.91, b + d, 0.028, 0.49, 0.029)
        k.box(k.black, seat - 0.19, 1.13, b, 0.04, 0.08, 0.34)
      }
      k.shade(seat, b, 0.98, 0.98)
    }
    if (i % 2 === 0) {
      k.bar(k.silver, [rail + 0.18, 1.1, a], [rail + 0.18, 1.46, a], 0.047)
      for (const b of [a - 0.14, a, a + 0.14]) {
        k.bar(k.silver, [rail + 0.18, 1.44, a], [rail + 0.18, 1.44, b + 0.02], 0.035)
        k.bar(k.silver, [rail + 0.18, 1.44, b], [rail + 0.29, 1.4, b], 0.02)
        k.bar(b === a ? 0x992c25 : 0xf0e3c9, [rail + 0.18, 1.44, b], [rail + 0.16, 1.62, b], 0.028, 0.016)
      }
    }
  }
}

function talking(model: T.Object3D, id: number) {
  const { sides, bone } = chains(model)
  for (const { arm, side: s } of sides) {
    const raised = (id % 2 === 0) === (s === 1)
    arm(
      new T.Vector3(s * 0.29, raised ? 1.2 : 0.86, raised ? 0.39 : 0.12),
      new T.Vector3(0.54 * s, -0.71, -0.34),
    )
  }
  const head = bone('head'),
    neutral = head.quaternion.clone(),
    turn = new T.Quaternion(),
    angles = new T.Euler()
  let time = id
  return (dt: number) => {
    time += dt
    turn.setFromEuler(angles.set(0.064 * Math.sin(time * 3.6), 0.24 * Math.sin(time * 1.24), 0))
    head.quaternion.copy(neutral).multiply(turn)
  }
}
export function patrons(k: RoomKit, spots: number[][], club: boolean) {
  const queue = spots.slice(0, phone || safeStart ? (club ? 6 : 2) : spots.length)
  const guests: { body: T.Group; move: (dt: number) => void; speed: number }[] = []
  let loading = false,
    next = 0
  async function add(i: number) {
    loading = true
    try {
      const [x, y, z, yaw, id] = queue[i]
      const { model } = await studentRig(id)
      const body = new T.Group()
      body.position.set(x, y, z)
      body.rotation.y = yaw
      body.scale.setScalar(0.94 + 0.02 * (i % 5))
      // Solve in bind space before setting any parent transform.
      const move = club ? dancePose(model, id, i === 0 ? 2 : i % 3) : talking(model, id)
      if (club && i % 5 === 1) headwear(model, i % 2)
      body.add(model)
      move(i * 0.687)
      k.scene.add(body)
      guests.push({ body, move, speed: club ? (i === 0 ? 0.42 : 0.97 + 0.02 * (i % 4)) : 1 })
    } catch (error) {
      console.warn('Walnut Street guest unavailable', error)
    } finally {
      loading = false
    }
  }
  for (const [x, y, z] of queue) {
    k.shade(x, z, 1.3, 1.3, y + 0.01)
    if (y === 0) k.block(x, z, 0.54, 0.54)
  }
  const frustum = new T.Frustum(),
    view = new T.Matrix4(),
    bounds = new T.Sphere(new T.Vector3(), 1.25)
  return (dt: number, camera: T.PerspectiveCamera) => {
    frustum.setFromProjectionMatrix(
      view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
      camera.coordinateSystem,
    )
    if (!loading && next < queue.length) void add(next++)
    for (const { body, move, speed } of guests) {
      bounds.center.copy(body.position).add(k.scene.position)
      bounds.center.y += 0.96
      body.visible =
        frustum.intersectsSphere(bounds) && camera.position.distanceToSquared(bounds.center) > 0.65
      if (body.visible && dt) move(dt * speed)
    }
  }
}
