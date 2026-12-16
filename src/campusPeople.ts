import * as T from 'three/webgpu'
import { gait, type Pedestrian } from './gait'
import { headwear } from './studentActivities'
import { sunglasses } from './people'
import { clamp, smooth, walkable } from './site'
import type { Walk } from './footTraffic'

type Ground = (x: number, z: number) => number
export type RigLoader = (index: number) => Promise<{ model: T.Object3D; clip: T.AnimationClip }>

export function printedCard(width: number, height: number, lines: string[], bg: string, ink: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = Math.round((512 * height) / width)
  const g = canvas.getContext('2d')!
  g.fillStyle = bg
  g.fillRect(0, 0, 512, canvas.height)
  g.fillStyle = g.strokeStyle = ink
  g.lineWidth = 6
  g.strokeRect(11, 11, 490, canvas.height - 22)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const h = (canvas.height - 40) / lines.length
  lines.forEach((line, i) => {
    g.font = 'bold ' + Math.round(h * 0.84) + 'px Arial'
    g.fillText(line, 256, 20 + (i + 0.53) * h, 454)
  })
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return new T.Mesh(new T.PlaneGeometry(width, height), new T.MeshBasicMaterial({ map, side: T.DoubleSide }))
}

export function pedestrians(
  parent: T.Group,
  load: RigLoader,
  ground: Ground,
  geo: T.BufferGeometry,
  shade: T.Material,
) {
  return function walker(
    name: string,
    id: number,
    scale: number,
    accessory?: (model: T.Object3D, actor: T.Group) => void,
  ) {
    const actor = new T.Group()
    actor.name = name
    actor.visible = false
    parent.add(actor)
    const spot = new T.Mesh(geo, shade)
    spot.position.y = 0.034
    spot.scale.set(scale, 1, scale * 1.18)
    let pose: ReturnType<typeof gait> | undefined
    let requested = false
    const sphere = new T.Sphere(new T.Vector3(), 1.38)
    function prepare() {
      requested = true
      load(id)
        .then(({ model, clip }) => {
          actor.add(model, spot)
          model.scale.setScalar(scale)
          if (scale < 0.86) model.getObjectByName('head')!.scale.multiplyScalar(1.14)
          accessory?.(model, actor)
          actor.traverse((m) => {
            if (m instanceof T.SkinnedMesh) {
              m.frustumCulled = false
              m.receiveShadow = true
            }
          })
          pose = gait(model, clip, id + 28, ground)
        })
        .catch((err) => console.warn('Pedestrian unavailable', err))
    }
    const place = (x: number, z: number, yaw: number, dt: number, frustum: T.Frustum) => {
      if (!requested) prepare()
      if (!pose) return
      const y = ground(x, z)
      sphere.center.set(x, y + 0.9, z)
      const start = !actor.visible || Math.hypot(actor.position.x - x, actor.position.z - z) > 1.5
      actor.visible = frustum.intersectsSphere(sphere)
      if (!actor.visible) return
      const diff = yaw - actor.rotation.y
      const turn = start ? 0 : clamp(Math.atan2(Math.sin(diff), Math.cos(diff)), -dt * 3.5, dt * 3.5)
      const distance = start ? 0 : Math.hypot(actor.position.x - x, actor.position.z - z, 0.12 * turn)
      actor.position.set(x, y, z)
      actor.rotation.y = start ? yaw : actor.rotation.y + turn
      pose(dt, distance, dt ? distance / dt : 0, dt ? (turn / dt) * 0.21 : 0)
    }
    return { actor, place }
  }
}
export type WalkerFactory = ReturnType<typeof pedestrians>

function guide(model: T.Object3D, actor: T.Group) {
  headwear(model, 0)
  const pole = new T.Mesh(
    new T.CylinderGeometry(0.011, 0.011, 1.35, 8),
    new T.MeshStandardMaterial({ color: 0xb0aba2 }),
  )
  pole.position.set(0.315, 1.65, -0.155)
  actor.add(pole)
  for (const side of [-1, 1]) {
    const flag = printedCard(0.56, 0.26, ['IU CAMPUS', 'TOUR'], '#9b152a', '#fff5df')
    flag.position.set(0.315, 2.21, -0.155 + side * 0.006)
    flag.rotation.y = side > 0 ? 0.48 : Math.PI + 0.48
    actor.add(flag)
  }
}

export function campusGroups(create: WalkerFactory) {
  const make = (id: number, tour = false) => {
    const members = tour
      ? [1.025, 1.04, 0.958, 0.78, 0.99, 0.705].map((scale, i) => ({
          ...create(
            [
              'Campus tour guide',
              'Visiting parent',
              'Visiting parent',
              'Visiting child',
              'Visiting parent',
              'Visiting child',
            ][i],
            [3, 5, 4, 1, 2, 3][i],
            scale,
            i === 0
              ? guide
              : (m) => {
                  if (i === 1) sunglasses(m)
                  if (i === 3 || i === 4) headwear(m, i % 2)
                },
          ),
          offset: [0, 1.82, 1.56, 3.08, 3.4, 4.52][i],
          side: [0, -0.55, 0.54, 0.53, -0.47, 0.23][i],
        }))
      : Array.from({ length: id % 2 ? 3 : 2 }, (_, i) => ({
          ...create('Between classes', id * 3 + i, [1.01, 0.968, 1.04, 0.941][(id + i) % 4], (m) => {
            if ((id + i) % 4 === 0) headwear(m, id % 2)
            if ((id + i) % 5 === 1) sunglasses(m)
          }),
          offset: [0, 0.26, 1.32][i],
          side: [-0.49, 0.51, -0.13][i],
        }))
    let road: Walk | undefined, curve: T.CatmullRomCurve3
    let length = 0,
      distance = 0,
      speed = 0,
      direction = 1,
      time = 0,
      wait = 0
    const end = tour ? 5.6 : 2.3
    const pos = new T.Vector3(),
      tangent = new T.Vector3()
    const hide = () => {
      for (const m of members) m.actor.visible = false
    }
    return {
      get road() {
        return road
      },
      set(path: Walk | undefined) {
        if (path === road) return
        road = path
        hide()
        if (!road) return
        curve = new T.CatmullRomCurve3(road.p.map(([x, z]) => new T.Vector3(x, 0, z)))
        length = curve.getLength()
        distance = length * (0.38 + 0.08 * (id % 4))
        direction = id % 2 ? 1 : -1
        speed = wait = time = 0
      },
      tick(dt: number, eye: T.Vector3, frustum: T.Frustum, people: Pedestrian[], others: T.Vector3[]) {
        if (!road) return
        const pace = tour ? 1.04 : 1.22 + 0.078 * id
        const remain = direction > 0 ? length - end - distance : distance - end
        time += dt
        if (wait > 0) {
          wait = Math.max(0, wait - dt)
          if (!wait) direction *= -1
        } else if (remain < 0.06 && dt > 0) wait = tour ? 6 : 1.5 + 0.32 * id
        speed += clamp((wait ? 0 : pace * clamp(remain, 0, 1)) - speed, -dt * 1.95, dt * 1.56)
        distance = clamp(distance + direction * dt * speed, end, length - end)
        curve.getPointAt(distance / length, pos)
        if (Math.hypot(eye.x - pos.x, eye.z - pos.z) > 68) {
          hide()
          return
        }
        for (const [i, m] of members.entries()) {
          // Leave the guide at the end of the group. At stops she turns
          // inward, then the family leads the way back down the path.
          const t = clamp((distance - m.offset + 0.067 * Math.sin(i + time * 1.3)) / length, 0, 1)
          curve.getPointAt(t, pos)
          curve.getTangentAt(t, tangent)
          let side = m.side + 0.052 * Math.sin(time * 0.91 + i * 2.17)
          const room = (s: number) => walkable(pos.x + s * tangent.z, pos.z - s * tangent.x)
          if (!room(side)) side *= 0.52
          if (!room(side)) side = 0
          let x = pos.x + side * tangent.z,
            z = pos.z - side * tangent.x
          const avoid = (p: T.Vector3, r: number) => {
            const dx = x - p.x,
              dz = z - p.z,
              d = Math.hypot(dx, dz)
            if (d >= r) return
            const a = x + (d > 0.02 ? dx / d : tangent.z) * (r - d),
              b = z + (d > 0.02 ? dz / d : -tangent.x) * (r - d)
            if (walkable(a, b)) {
              x = a
              z = b
            }
          }
          for (const w of people) avoid(w.p, 0.83)
          for (const p of others) avoid(p, 0.79)
          avoid(eye, 1.18)
          const facing = tour && wait ? (i === 0 ? -1 : 1) : direction
          let yaw = Math.atan2(tangent.x * facing, tangent.z * facing)
          if (tour && wait) yaw += m.side * 0.4
          else if (i < 2) yaw -= side * direction * 0.44 * smooth(Math.sin(time * 1.19 + i))
          m.place(x, z, yaw, dt, frustum)
          if (m.actor.visible) others.push(m.actor.position)
        }
      },
    }
  }
  const groups = [make(1), make(2), make(3), make(4)]
  const tour = make(5, true)
  const targets = [
    [49, 3],
    [195, 5],
    [203, -184],
    [644, -222],
    [649, -536],
    [416, 42],
    [855, 5],
    [835, -428],
    [354, -1487],
  ]
  const others: T.Vector3[] = []
  return {
    assign(paths: Walk[], x: number, z: number, tier: number) {
      const available = new Set(
        paths.filter(
          (p) => p.distance < 62 && Math.hypot(p.p[0][0] - p.p.at(-1)![0], p.p[0][1] - p.p.at(-1)![1]) > 18,
        ),
      )
      const reserved = new Set<Walk>()
      function choose(g: typeof tour, enabled: boolean, visitors = false) {
        let pick = g.road
        if (!pick || !enabled || !available.has(pick)) {
          pick = enabled
            ? [...available].find(
                (p) =>
                  p.distance > 8 &&
                  (!visitors ||
                    (targets.some(([u, v]) => Math.hypot(u - p.x, v - p.z) < 42) && p.distance < 49)),
              )
            : undefined
        }
        g.set(pick)
        if (pick) {
          reserved.add(pick)
          available.delete(pick)
        }
      }
      choose(
        tour,
        targets.some(([a, b]) => Math.hypot(x - a, z - b) < 73),
        true,
      )
      groups.forEach((g, i) => choose(g, i < [4, 3, 1][tier]))
      return paths.filter((p) => !reserved.has(p))
    },
    tick(dt: number, eye: T.Vector3, frustum: T.Frustum, people: Pedestrian[]) {
      others.length = 0
      tour.tick(dt, eye, frustum, people, others)
      for (const g of groups) g.tick(dt, eye, frustum, people, others)
    },
  }
}
