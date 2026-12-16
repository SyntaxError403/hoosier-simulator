import * as T from 'three/webgpu'
import { printedCard, type WalkerFactory } from './campusPeople'
import { smooth, walkable } from './site'
import { parts, chains } from './streetParts'
import { headwear } from './studentActivities'
import type { Stall } from './parkingData'

function uniform(model: T.Object3D, actor: T.Group) {
  headwear(model, 0)
  const vest = parts(actor, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }))
  vest.add(
    new T.CylinderGeometry(0.227, 0.205, 0.51, 24).scale(1, 1, 0.83).translate(0, 1.258, 0.003),
    0xafd12e,
  )
  for (const y of [1.12, 1.16, 1.415])
    vest.add(
      new T.CylinderGeometry(0.231, 0.231, 0.028, 24).scale(1, 1, 0.83).translate(0, y, 0.003),
      0xc9cabc,
    )
  for (const s of [-1, 1]) vest.box(0xeff4c9, s * 0.135, 1.31, 0.154, 0.035, 0.4, 0.032)
  vest.box(0x242331, 0, 1.025, 0.004, 0.398, 0.069, 0.321, 0.026)
  vest.box(0x292931, -0.205, 1.04, 0.093, 0.063, 0.144, 0.081, 0.015)
  vest.done()
  const patch = printedCard(0.316, 0.143, ['IU PARKING', 'OPERATIONS'], '#202327', '#ffffff')
  patch.position.set(0, 1.303, -0.203)
  patch.rotation.y = Math.PI
  actor.add(patch)
  const front = patch.clone()
  front.position.set(-0.06, 1.327, 0.203)
  front.rotation.y = 0
  front.scale.setScalar(0.55)
  actor.add(front)
}

// One officer serves the nearby rows. Only approach cars with a clear
// driver-side aisle, then leave the slip on the actual windscreen triangles.
export function patrol(create: WalkerFactory, parent: T.Group) {
  let reach: ((amount: number) => void) | undefined
  const worker = create('IU Parking Operations', 5, 1, (model, actor) => {
    uniform(model, actor)
    const { sides, bone } = chains(model)
    const hand = sides[1],
      arm = bone('upperarm_R'),
      elbow = bone('forearm_R')
    const upper = new T.Quaternion(),
      lower = new T.Quaternion()
    reach = (amount) => {
      if (!amount) return
      upper.copy(arm.quaternion)
      lower.copy(elbow.quaternion)
      const yaw = actor.rotation.y
      actor.rotation.y = 0
      actor.updateMatrixWorld(true)
      hand.arm(actor.position.clone().add(new T.Vector3(-0.14, 1.28, 0.655)), new T.Vector3(-0.65, -1, 0))
      arm.quaternion.slerp(upper, 1 - amount)
      elbow.quaternion.slerp(lower, 1 - amount)
      actor.rotation.y = yaw
    }
  })
  let target: Stall | undefined,
    time = 0,
    checkedAt = new T.Vector3(Infinity, 0, 0)
  const issued = new Set<Stall>()
  const paper = printedCard(
    0.127,
    0.205,
    ['IU', 'PARKING', 'NOTICE', '━━━━━', '▌▍▎▌▍▍▏'],
    '#ffcf49',
    '#372117',
  )
  const tickets = new T.InstancedMesh(paper.geometry, paper.material, 20)
  tickets.name = 'Windshield notices'
  tickets.frustumCulled = false
  tickets.count = 0
  parent.add(tickets)
  const anchors = new Map<Stall, T.Matrix4>()
  const normal = new T.Vector3(0, 0, 1)
  const dummy = new T.Mesh(),
    ray = new T.Raycaster()
  function notice(car: Stall, geometry: T.BufferGeometry, matrix: T.Matrix4) {
    if ((!issued.has(car) && car.seed % 29 !== 0) || tickets.count >= 20) return
    if (!anchors.has(car)) {
      dummy.geometry = geometry
      const box = geometry.boundingBox!
      const origin = box.getCenter(new T.Vector3())
      const scale = (box.max.z - box.min.z) / 4.6
      origin.add(new T.Vector3(0.59, 3, 0.838).multiplyScalar(scale))
      ray.set(origin, new T.Vector3(0, -1, 0))
      const hit = ray.intersectObject(dummy, false)[0]
      if (!hit?.face) return
      const n = hit.face.normal
      const pose = new T.Object3D()
      pose.position
        .copy(hit.point)
        .addScaledVector(n, 0.011 * scale)
        .applyMatrix4(matrix)
      pose.quaternion.setFromUnitVectors(normal, n.clone().transformDirection(matrix))
      const up = new T.Vector3(0, 1, 0).applyQuaternion(pose.quaternion)
      const right = normal.clone().set(1, 0, 0).applyQuaternion(pose.quaternion)
      pose.rotateZ(Math.atan2(-right.y, up.y) + 0.12)
      pose.updateMatrix()
      anchors.set(car, pose.matrix)
    }
    tickets.setMatrixAt(tickets.count++, anchors.get(car)!)
  }
  const clear = (c: Stall) => {
    for (let i = 0.76; i < 3.9; i += 0.23)
      if (!walkable(c.x + c.fx * i + c.fz * 1.34, c.z + c.fz * i - c.fx * 1.34)) return false
    return true
  }
  function walk(
    list: { stall: Stall; d: number }[],
    cam: T.PerspectiveCamera,
    frustum: T.Frustum,
    dt: number,
    indoors: boolean,
  ) {
    if (indoors || (target && Math.hypot(target.x - cam.position.x, target.z - cam.position.z) > 46)) {
      target = undefined
      worker.actor.visible = false
    }
    if (indoors) return false
    if (!target) {
      if (!list.length || list[0].d > 32 ** 2 || checkedAt.distanceToSquared(cam.position) < 12 ** 2)
        return false
      checkedAt.copy(cam.position)
      target = list.find(
        ({ stall: c, d }) =>
          d > 7 ** 2 &&
          d < 29 ** 2 &&
          Math.hypot(c.x - cam.position.x, c.z - cam.position.z) < 29 &&
          c.seed % 3 === 0 &&
          c.seed % 29 !== 0 &&
          !issued.has(c) &&
          clear(c),
      )?.stall
      if (!target) return false
      time = 0
    }
    const c = target
    const along = 0.78 + 3.09 * (1 - smooth(time / 3.9) + smooth((time - 8.5) / 4.1))
    const side = 1.34
    const x = c.x + c.fx * along + c.fz * side,
      z = c.z + c.fz * along - c.fx * side
    if (Math.hypot(cam.position.x - x, cam.position.z - z) < 1.06) {
      worker.actor.visible = false
      return false
    }
    time += dt
    const yaw = c.yaw - Math.PI + Math.PI * 0.5 * (smooth((time - 3) / 1.1) + smooth((time - 7.5) / 1.2))
    worker.place(x, z, yaw, dt, frustum)
    if (worker.actor.visible) reach?.(smooth((time - 5.8) / 0.72) * smooth((7.37 - time) / 0.68))
    if (time > 12.6 && (!worker.actor.visible || Math.hypot(cam.position.x - x, cam.position.z - z) > 25)) {
      worker.actor.visible = false
      target = undefined
    }
    if (time > 6.54 && !issued.has(c)) {
      issued.add(c)
      return true
    }
    return false
  }
  return { tickets, notice, walk }
}
