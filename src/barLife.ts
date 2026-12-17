import * as T from 'three/webgpu'
import { studentRig } from './life'
import { chatter } from './chatter'
import { chains } from './streetParts'
import { phone, safeStart } from './resources'
import { level, randomSource } from './site'
import { walkLift } from './world'

const pi = Math.PI,
  small = phone || safeStart
// Seat surface height (including the floor), x and z follow each room's furniture.
type Seat = [x: number, y: number, z: number, yaw: number]
function pair(x: number, h: number, z: number, offset: number): Seat[] {
  return [
    [x, h, z - offset, 0],
    [x, h, z + offset, pi],
  ]
}
function stools(x: number, z: number, count: number): Seat[] {
  return Array.from({ length: count }, (_, i) => [x - 3.09, 0.795, z + 0.42 + i * 1.6, pi / 2])
}
const seating: Record<string, Seat[]> = {
  nicks: [
    ...pair(1.43, 0.505, -2.18, 0.69),
    ...pair(-1.52, 0.505, -4.245, 0.69),
    ...pair(1.28, 0.505, -8.375, 0.69),
    ...pair(-1.45, 0.505, -10.44, 0.69),
  ],
  kok: [
    ...pair(-3, 0.79, -4, 0.89),
    ...pair(2.8, 0.79, -9, 0.89),
    ...pair(-3, 4.19, -14, 0.89),
    ...pair(2.8, 4.19, -4, 0.89),
  ],
  cade: [...pair(-3.8, 0.56, -3.45, 0.99), ...stools(4.87, -8.25, 4), ...pair(-3.8, 0.56, -6.45, 0.99)],
  vid: [
    [-4.42, 4.75, -9.842, -pi / 2],
    [-4.42, 4.75, -10.684, -pi / 2],
    [-4.42, 4.75, -13.21, -pi / 2],
    [-6.95, 4.75, -18.75, pi / 2],
    [6.95, 4.75, -21.21, -pi / 2],
  ],
  brothers: stools(6.22, -19.37, 8).reverse(),
  sports: [...stools(8.12, -8.63, 4), ...stools(14.76, -29.65, 4)],
  bluebird: stools(6.06, -8.65, 5).reverse(),
  // Comedy Attic audience, on chairs behind the two-tops, facing the stage.
  attic: (
    [
      [-1.25, -8.3], [0.1, -8.3], [1.45, -6.9], [-2.6, -6.9],
      [0.1, -5.5], [2.8, -5.5], [-1.25, -4.1], [1.45, -2.7],
    ] as const
  ).map(([x, z], i): Seat => [x + (i % 2 ? 0.24 : -0.24), 0.48, z + 0.48, pi]),
  yogis: [-1.43, -2.33, -10.43, -11.33].map((z) => [-6.65, 0.76, z, -pi / 2]),
  alley: [-3.533, -5.127, -8.315, -10.706].map((z) => [-1.339, 0.78, z, -pi / 2]),
  cellar: [
    ...[-7.55, -10.1, -12.65, -14.19].map((z): Seat => [-2.79, -1.98, z, -pi / 2]),
    [4.58, -2.295, -15.82, -pi / 2],
    [4.58, -2.295, -13.86, -pi / 2],
  ],
}
// Reparent the same seated rigs between cached rooms. Only one room renders at a time.
const regulars = new T.Group()
regulars.name = 'Bar regulars'
const poses: ((time: number) => void)[] = []
let loading = false,
  time = 0
async function addGuest(i: number) {
  loading = true
  try {
    const { model } = await studentRig(i + 3)
    const { hips, orient, pitch, bone, sides } = chains(model)
    hips.position.set(0, 0.13, 0)
    orient(hips, pitch(0.1))
    orient(bone('chest'), pitch(0.16))
    for (const { side: s, leg, foot, arm } of sides) {
      leg(new T.Vector3(0.14 * s, -0.412, 0.36 + s * 0.04), new T.Vector3(0.13 * s, 0, 1))
      orient(foot, new T.Quaternion())
      arm(new T.Vector3(0.22 * s, 0.33, 0.39 + s * 0.04), new T.Vector3(0.27 * s, -0.31, -1))
    }
    const head = bone('head'),
      neutral = head.quaternion.clone()
    poses.push((t) => {
      head.quaternion.copy(neutral)
      head.rotateY(0.29 * Math.sin(1.16 * t + i * 2))
      head.rotateX(0.07 * Math.sin(t * 2 + i))
    })
    const actor = new T.Group()
    actor.visible = false
    actor.add(model)
    regulars.add(actor)
  } catch {
    regulars.add(new T.Group())
    poses.push(() => {})
  } finally {
    loading = false
  }
}
export function barLife(id: string, scene: T.Scene, camera: T.PerspectiveCamera, dt: number) {
  const seats = seating[id]
  if (!seats) return
  if (regulars.parent !== scene) scene.add(regulars)
  const count = Math.min(seats.length, small ? 3 : 8)
  if (!loading && regulars.children.length < count) void addGuest(regulars.children.length)
  time += dt
  regulars.children.forEach((actor, i) => {
    actor.visible = i < count
    if (!actor.visible) return
    const [x, y, z, a] = seats[i]
    actor.position.set(x, y, z)
    actor.rotation.y = a
    actor.visible =
      Math.abs(camera.position.y - y) < 2.3 &&
      camera.position.distanceToSquared(actor.position) < (small ? 225 : 784)
    if (actor.visible) {
      poses[i](time)
      chatter(actor, camera, x, y + 1.23, z, id)
    }
  })
}

function idle(model: T.Object3D, id: number) {
  const { sides, bone } = chains(model)
  for (const { arm, side: s } of sides) {
    const folded = id % 3 === 0,
      raised = id % 3 === 1 && s === 1
    arm(
      new T.Vector3(
        s * (folded ? 0.07 : 0.24),
        folded ? 1.05 : raised ? 1.21 : 0.82,
        folded ? 0.27 : raised ? 0.33 : 0.08,
      ),
      new T.Vector3(0.46 * s, -0.72, -0.34),
    )
  }
  bone('head').rotateY(0.23 * Math.sin(id * 4))
  const head = bone('head'),
    spine = bone('chest'),
    forearm = bone(id % 2 ? 'forearm_R' : 'forearm_L')
  const rest = head.quaternion.clone(),
    chest = spine.quaternion.clone(),
    elbow = forearm.quaternion.clone()
  let t = id * 2.71
  return (dt: number) => {
    t += dt * (0.89 + 0.06 * (id % 4))
    const talking = Math.max(0, Math.sin(t * 0.91))
    head.quaternion.copy(rest)
    head.rotateY(0.17 * Math.sin(1.27 * t))
    head.rotateX(0.04 * Math.sin(t * 2) + talking * 0.055 * Math.sin(t * 6.2))
    spine.quaternion.copy(chest)
    spine.rotateZ(0.032 * Math.sin(t * 1.72))
    spine.rotateY(0.065 * Math.sin(t * 0.83))
    forearm.quaternion.copy(elbow)
    forearm.rotateX(talking * 0.18 * Math.sin(t * 3.2))
  }
}

// Freeze a posed copy for the sidewalk queue. Each outfit shares geometry and
// draw calls across the line, without a skeleton update per waiting patron.
async function standing(id: number) {
  const { model } = await studentRig(id)
  idle(model, id)(0)
  model.updateMatrixWorld(true)
  const parts: { geometry: T.BufferGeometry; material: T.Material | T.Material[] }[] = []
  model.traverse((mesh) => {
    if (!(mesh instanceof T.SkinnedMesh)) return
    const source = mesh.geometry as T.BufferGeometry
    const geometry = new T.BufferGeometry(),
      v = new T.Vector3()
    const pos = new T.BufferAttribute(new Float32Array(source.attributes.position.count * 3), 3)
    for (let i = 0; i < pos.count; i++) {
      mesh.getVertexPosition(i, v).applyMatrix4(mesh.matrixWorld)
      pos.setXYZ(i, v.x, v.y, v.z)
    }
    geometry.setAttribute('position', pos)
    for (const name of ['uv', 'color'])
      if (source.attributes[name]) geometry.setAttribute(name, source.attributes[name])
    geometry.setIndex(source.index)
    geometry.groups = source.groups.slice()
    geometry.computeVertexNormals()
    parts.push({ geometry, material: mesh.material })
  })
  return parts
}
const models = new Map<number, ReturnType<typeof standing>>()
export function sidewalkCrowd(root: T.Group, dunn: boolean) {
  const deck: Seat[] = []
  const points: Seat[] = [],
    rnd = randomSource(502)
  function wait(x: number, z: number, a: number, y = level(x, z) + walkLift(x, z)) {
    points.push([x, y, z, a])
  }
  if (dunn) {
    for (let i = 0; i < 5; i++)
      wait(-130.72 - i * 0.835, 9.55 + rnd() * 0.25, i === 0 ? 0 : 1.39 + rnd() * 0.35)
    for (let i = 0; i < 23; i++) {
      const z = 10.49 + i * 0.91
      if (Math.abs(z - 29.56) < 1.15) continue
      wait(-134.68 + (rnd() - 0.5) * 0.55, z, pi + (rnd() - 0.5) * (i % 3 ? 1 : 2.8))
    }
    const y = level(-125, 45) + 0.048
    deck.push([-122.12, y + 0.62, 51.03, pi])
    for (const x of [-130.4, -127.4, -124.5]) {
      const z = 44.15 + rnd() * 0.6
      deck.push([x, y, z, 0.43], [x + 0.45, y, z + 1.14, -2.81])
    }
  } else {
    for (const z of [125, 133]) {
      wait(-703.63, z, 0.31)
      wait(-703.3, z + 1.08, -2.83)
    }
    const top = level(-673.14, 151.026) + 1.46
    for (const z of [147.95, 154.44]) {
      wait(-671.78, z, 1.42, top)
      wait(-670.66, z + 0.23, -1.81, top)
    }
  }
  const crowd = new T.Group()
  crowd.name = dunn ? 'Kilroy’s · Dunn queue and DJ deck' : 'Serendipity and Back Door guests'
  root.add(crowd)
  const ready: Seat[] = []
  const count = small ? 3 : 6
  let next = 0,
    busy = false
  async function build(i: number) {
    busy = true
    try {
      if (!models.has(i)) models.set(i, standing(i))
      const parts = await models.get(i)!
      const subset = points.filter((_, j) => j % count === i)
      ready.push(...subset)
      const obj = new T.Object3D()
      for (const part of parts) {
        const mesh = new T.InstancedMesh(part.geometry, part.material, subset.length)
        subset.forEach(([x, y, z, yaw], j) => {
          obj.position.set(x, y, z)
          obj.rotation.y = yaw
          obj.scale.setScalar(0.91 + rnd() * 0.15)
          obj.updateMatrix()
          mesh.setMatrixAt(j, obj.matrix)
          mesh.setColorAt(
            j,
            new T.Color().setRGB(0.72 + rnd() * 0.28, 0.72 + rnd() * 0.28, 0.72 + rnd() * 0.28),
          )
        })
        crowd.add(mesh)
      }
    } catch (error) {
      console.warn('Sidewalk group unavailable', error)
    } finally {
      busy = false
    }
  }
  const actors: { body: T.Group; move: (dt: number) => void }[] = []
  let guest = 0
  async function arrive(i: number) {
    busy = true
    try {
      const [x, y, z, a] = deck[i],
        id = [4, 2, 3, 5, 0, 7, 6][i]
      const { model } = await studentRig(id)
      const body = new T.Group(),
        move = idle(model, id)
      body.position.set(x, y, z)
      body.rotation.y = a
      body.add(model)
      crowd.add(body)
      actors.push({ body, move })
    } catch (err) {
      console.warn('Deck patron unavailable', err)
    } finally {
      busy = false
    }
  }
  return (dt: number, camera?: T.PerspectiveCamera) => {
    if (!camera) return
    const { x, z } = camera.position
    crowd.visible = Math.hypot(x + (dunn ? 132 : 688), z - (dunn ? 24 : 140)) < (small ? 47 : 82)
    if (crowd.visible)
      for (const p of ready)
        chatter(p, camera, p[0], p[1] + 2.04, p[2], dunn ? (p[2] > 39 ? 'kok' : 'queue') : 'kirkwood')
    if (!crowd.visible) return
    const nearby = dunn && Math.hypot(x + 126, z - 46) < (small ? 21 : 35)
    if (!busy) {
      if (nearby && guest < deck.length) void arrive(guest++)
      else if (next < count) void build(next++)
    }
    for (const { body, move } of actors) {
      const p = body.position
      body.visible = nearby && camera.position.distanceToSquared(p) > 1.06
      if (body.visible) {
        if (dt) move(dt)
        chatter(body, camera, p.x, p.y + 1.96, p.z, 'kok')
      }
    }
  }
}
