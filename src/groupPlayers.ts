import {dancePose} from './dancers'
import * as T from 'three/webgpu'
import { studentRig, contactTexture, silhouette } from './life'
import { gait } from './gait'
import { activity } from './studentActivities'
import type { Member, Spot } from './groupNetwork'

export function avatar(index: number,self=false) {
  const actor = new T.Group()
  actor.name = 'Group visitor'
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 104
  const ctx = canvas.getContext('2d')!,
    map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const tag = new T.Sprite(
    new T.SpriteMaterial({ map, depthWrite: false, transparent: true, toneMapped: false }),
  )
  tag.position.y = 2.13
  const patch = new T.Mesh(
    new T.PlaneGeometry(1, 1.25).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ map: contactTexture(), depthWrite: false, transparent: true, opacity: 0.72 }),
  )
  patch.position.y = 0.025
  tag.visible=!self
  actor.add(tag, patch)
  let pose: ReturnType<typeof gait> | undefined, shadow: ReturnType<typeof silhouette> | undefined
  // Bind a second pose only for slots that actually see a rider. Keep
  // walking animation and riding IK on separate skeletons.
  let riderShadow: ReturnType<typeof silhouette> | undefined
  let walking: T.Object3D | undefined, cycle: ReturnType<typeof activity> | undefined
  const rider = new T.Group()
  rider.name = 'Group rider'
  rider.visible = false
  let requested = false,
    wheelDistance = 0
  function prepareRider() {
    requested = true
    void studentRig(index + 1)
      .then(({ model }) => {
        rider.add(model)
        cycle = activity(rider, model, 'scooter', 0)
        actor.add(rider)
        riderShadow = silhouette(actor, model, false, false, 1.2, true)
      })
      .catch(() => console.warn('Could not load scooter rider'))
  }
  void studentRig(index + 1)
    .then(({ model, clip }) => {
      // Bind the skeleton at the origin even if the network position arrived first.
      const saved = actor.position.clone(),
        rotation = actor.rotation.y
      actor.position.set(0, 0, 0)
      actor.rotation.y = 0
      walking = model
      actor.add(model)
      pose = gait(model, clip, index + 1, () => actor.position.y)
      pose(0, 0, 0, 0)
      actor.position.copy(saved)
      actor.rotation.y = rotation
      shadow = silhouette(actor, model, false, false, 0.72)
    })
    .catch(() => {
      console.warn('Could not load visitor model')
    })
  const poses = new Map<string,{root:T.Group,tick?:(dt:number)=>void}>()
  function gesture(kind:'dance'|'read') {
    const existing = poses.get(kind)
    if(existing)return existing
    const root=new T.Group()
    const entry:{root:T.Group,tick?:(dt:number)=>void}={root}
    poses.set(kind,entry)
    void studentRig(index+1).then(({model})=>{
      root.add(model)
      if(kind==='dance')entry.tick=dancePose(model,index+1)
      else {
        const read=activity(root,model,'book',index+1)
        entry.tick=dt=>read(dt,0)
      }
      actor.add(root)
    }).catch(()=>console.warn('Could not load pose'))
    return entry
  }
  const goal = new T.Vector3()
  let identity = '',
    display = ''
  return {
    actor,
    look:(index+1)%6,
    get id() {
      return identity
    },
    hide() {
      identity = ''
      actor.removeFromParent()
    },
    update(dt: number, p: Member, space: T.Scene, d: number) {
      goal.set(p.x, p.y, p.z)
      const first = p.id !== identity || actor.parent !== space || actor.position.distanceToSquared(goal) > 49
      if (actor.parent !== space) space.add(actor)
      if (identity !== p.id || display !== p.name) {
        display = p.name
        identity = p.id
        ctx.clearRect(0, 0, 512, 104)
        ctx.font = '600 44px system-ui'
        const w = Math.min(506, ctx.measureText(p.name).width + 74)
        ctx.fillStyle = '#25191cef'
        ctx.beginPath()
        ctx.roundRect(256 - w / 2, 10, w, 84, 28)
        ctx.fill()
        ctx.fillStyle = '#fa4351'
        ctx.beginPath()
        ctx.arc(256 - w / 2 + 24, 52, 9, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = 'white'
        ctx.textAlign = 'center'
        ctx.fillText(p.name, 268, 67, w - 64)
        map.needsUpdate = true
      }
      const k = first || self ? 1 : 1 - Math.exp(-dt * 10)
      const delta = Math.PI - p.yaw - actor.rotation.y
      const angle = Math.atan2(Math.sin(delta), Math.cos(delta)) * k
      const moved = first ? 0 : k * actor.position.distanceTo(goal)
      const travel = Math.min(dt * 1.95, moved)
      actor.position.lerp(goal, k)
      actor.rotation.y += angle
      const scale = T.MathUtils.clamp(d * 0.22, 1, 6)
      tag.scale.set(scale, 0.203 * scale, 1)
      tag.position.y = 1.96 + 0.17 * scale
      if (p.riding && !requested) prepareRider()
      rider.visible = !!(p.riding && cycle)
      const action=p.pose&&!rider.visible ? gesture(p.pose) : undefined
      for(const item of poses.values())item.root.visible=item===action
      action?.tick?.(dt)
      if (walking) walking.visible = !rider.visible && !action?.tick
      if (rider.visible) {
        wheelDistance += moved
        cycle?.(dt, wheelDistance, Math.min(1, moved / Math.max(0.001, dt * 6)))
      } else pose?.(dt, travel, travel / Math.max(0.001, dt), first ? 0 : angle)
      patch.scale.set(rider.visible ? 0.55 : 1, rider.visible ? 1.25 : 1, 1)
      shadow?.(dt, !action && !rider.visible && p.space === 'campus' ? d * d : 1e5)
      riderShadow?.(dt, rider.visible ? d * d : 1e5)
    },
  }
}

// Keep a small pool. No rig, texture or animation allocation on position packets.
export function visitors() {
  const pool: ReturnType<typeof avatar>[] = []
  const frustum = new T.Frustum()
  const projection = new T.Matrix4()
  const bounds = new T.Sphere(new T.Vector3(), 2.2)
  const nearby: { p: Member; distanceSq: number }[] = []
  return (
    dt: number,
    scene: T.Scene,
    camera: T.PerspectiveCamera,
    here: Spot,
    peers: Map<string, Member> | undefined,
    compact: boolean,
  ) => {
    // Skinned visitors disable mesh-level culling for animated limbs.
    // Cull the whole person before binding a rig or updating poses and shadows.
    projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(projection, camera.coordinateSystem)
    nearby.length = 0
    const limit = compact ? 3 : 6
    if (peers) for (const p of peers.values()) {
      if (p.space !== here.space || p.space === 'busy') continue
      const distanceSq = (p.x - here.x) ** 2 + (p.y - here.y) ** 2 + (p.z - here.z) ** 2
      if (distanceSq <= 0.95 ** 2 || distanceSq >= 68 ** 2) continue
      if (nearby.length === limit && distanceSq >= nearby[limit - 1].distanceSq) continue
      bounds.center.set(p.x, p.y + 1.2, p.z)
      if (!frustum.intersectsSphere(bounds)) continue
      let i = nearby.length
      while (i && nearby[i - 1].distanceSq > distanceSq) i--
      nearby.splice(i, 0, { p, distanceSq })
      if (nearby.length > limit) nearby.pop()
    }
    for (const rig of pool) if (rig.id && !nearby.some(({ p }) => rig.id === p.id && (p.look === undefined || rig.look === p.look))) rig.hide()
    for (const { p, distanceSq } of nearby) {
      let rig = pool.find((a) => a.id === p.id) ?? pool.find((a) => !a.id && (p.look===undefined||a.look===p.look))
      if (!rig) {
        rig = avatar(p.look===undefined?pool.length:(p.look+5)%6)
        pool.push(rig)
      }
      rig.update(dt, p, scene, Math.sqrt(distanceSq))
    }
  }
}
