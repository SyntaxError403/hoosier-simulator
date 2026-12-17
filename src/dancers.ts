import * as T from 'three/webgpu'
import { chains } from './streetParts'
import { studentRig, contactTexture } from './life'
import { headwear } from './studentActivities'
import { sunglasses } from './people'
import { randomSource, level } from './site'
import { parties, inMarathon } from './eventSites'

const V = T.Vector3
const joints = [
  'hips',
  'spine',
  'chest',
  'neck',
  'head',
  'thigh_L',
  'calf_L',
  'foot_L',
  'thigh_R',
  'calf_R',
  'foot_R',
  'upperarm_L',
  'forearm_L',
  'upperarm_R',
  'forearm_R',
]
const frames = 64
type Step = { q: T.Quaternion[]; pos: T.Vector3 }
const routines = new Map<number, Step[]>()

// Solve four beats at bind scale once per skeleton. The outside foot
// taps on two and four while the weight-bearing ankle stays planted.
function choreography(rig: T.Object3D, style: number) {
  const { hips, bone, sides, pitch, orient } = chains(rig)
  const nodes = joints.map(bone)
  const seq: Step[] = []
  const { sin, cos, PI } = Math
  const height = hips.position.y
  const floor = sides[0].foot.getWorldPosition(new V()).y
  const rest = new T.Quaternion()
  for (let f = 0; f < frames; f++) {
    const a = (f * 2 * PI) / frames,
      beat = 4 * a
    const bend = (1 + cos(beat)) * 0.5
    const shift = sin(2 * a)
    const energy = style === 2 ? 0.28 : 1
    hips.position.set(
      0.127 * energy * shift,
      height - 0.025 - 0.108 * energy * bend,
      0.024 * energy * sin(beat),
    )
    hips.quaternion.copy(rest)
    orient(bone('spine'), pitch(0.085 + 0.063 * bend))
    orient(
      bone('chest'),
      new T.Quaternion().setFromEuler(new T.Euler(0.09 + 0.066 * bend, 0.214 * shift, 0.092 * shift)),
    )
    orient(bone('neck'), pitch(0.03))
    orient(
      bone('head'),
      new T.Quaternion().setFromEuler(new T.Euler(0.04 + 0.083 * cos(beat - 0.6), 0.21 * sin(a), 0)),
    )
    for (const { side: s, leg, arm, foot } of sides) {
      const tap = Math.max(0, -shift * s)
      leg(
        new V(
          s * (0.215 - 0.094 * tap * energy),
          floor + 0.127 * tap * energy,
          0.11 * tap * energy + 0.055 * s,
        ),
        new V(s * 0.19, 0, 1),
      )
      orient(foot, rest)
      const up = style === 2 ? 0 : style === 1 ? 0.39 + 0.36 * sin(2 * a + s * 0.89) : 0.51 + 0.49 * cos(a)
      arm(
        new V(s * (0.27 + 0.18 * up), 1.03 + 0.99 * up + 0.052 * sin(beat), 0.23 + 0.26 * sin(up * PI)),
        new V(0.67 * s, -0.4, -0.3),
      )
    }
    seq.push({ q: nodes.map((b) => b.quaternion.clone()), pos: hips.position.clone() })
  }
  return seq
}

export function gatherings(scene: T.Scene) {
  const root = new T.Group()
  root.name = 'Event guests'
  scene.add(root)
  const rng = randomSource(1965)
  const shade = new T.MeshBasicMaterial({
    map: contactTexture(),
    transparent: true,
    depthWrite: false,
    opacity: 0.76,
  })
  const geo = new T.PlaneGeometry(0.98, 1.18).rotateX(-Math.PI / 2)
  const dancers: { actor: T.Group; nodes: T.Object3D[]; seq: Step[]; offset: number; style: number }[] = []
  const spots = Array.from({ length: 54 }, (_, i) => {
    const side = i % 2 === 0 ? 1 : -1
    const u = i < 4 ? i * 3 - 4.5 : side * (1.66 + (((i - 4) >> 1) % 5) * 1.98 + rng() * 0.72)
    const v = i < 4 ? -12.4 : -8.5 + Math.floor((i - 4) / 10) * 3.49 + rng() * 1.49
    return { u, v, scale: 0.926 + 0.132 * rng(), angle: (rng() - 0.5) * 0.6 }
  })
  let pending = false
  const add = async (i: number) => {
    pending = true
    try {
      const id = [1, 4, 5, 3, 0, 2, 3, 5, 2, 1, 4, 0][i % 12]
      const { model } = await studentRig(id)
      const actor = new T.Group()
      const style = i < 4 ? 0 : i % 3
      const key = (id % 2) * 3 + style
      if (!routines.has(key)) routines.set(key, choreography(model, style))
      const seq = routines.get(key)!
      if (i % 5 === 2 || i === 0) headwear(model, i % 2)
      if (i % 6 === 3) sunglasses(model)
      actor.name = 'Dancer'
      actor.add(model)
      const spot = new T.Mesh(geo, shade)
      spot.position.y = 0.028
      actor.add(spot)
      actor.visible = false
      root.add(actor)
      dancers.push({ actor, nodes: joints.map((n) => model.getObjectByName(n)!), seq, offset: rng(), style })
    } catch (err) {
      console.warn('Event guest unavailable', err)
      failed = true
    } finally {
      pending = false
    }
  }
  let failed = false,
    time = 0
  const box = new T.Sphere(new T.Vector3(), 1.6),
    frustum = new T.Frustum(),
    matrix = new T.Matrix4()
  return (dt: number, cam: T.PerspectiveCamera, tier: number) => {
    const { x, z } = cam.position
    const hall = inMarathon(x, z) || (Math.abs(x - 397) < 12 && Math.abs(z + 1832) < 13)
    const party = parties.find((p) => Math.hypot(x - p.x, z - p.z) < 54)
    root.visible = hall || !!party
    if (!root.visible) return
    const max = hall ? [54, 38, 24][tier] : [12, 10, 7][tier]
    if (!pending && !failed && dancers.length < max) void add(dancers.length)
    frustum.setFromProjectionMatrix(
      matrix.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse),
      cam.coordinateSystem,
    )
    time += dt
    for (const [i, { actor, nodes, seq, style, offset }] of dancers.entries()) {
      if (i >= max) {
        actor.visible = false
        continue
      }
      const { u, v, scale, angle } = spots[i]
      if (hall) {
        actor.position.set(397 - u, i < 4 ? 5.53 : 4.38, -1814 - v)
        actor.rotation.y = (i < 4 ? Math.PI : 0) + angle
      } else if (party) {
        const s = i % 2 ? 1 : -1
        const right = s * (1.72 + 0.78 * offset),
          depth = -3.49 + Math.floor(i / 2) * 1.26 + angle
        const a = party.x + (party.yaw ? depth : right),
          b = party.z + (party.yaw ? -right : depth)
        actor.position.set(a, level(a, b), b)
        actor.rotation.y = Math.atan2(party.x - a, party.z - b) + angle
      }
      box.center.copy(actor.position)
      box.center.y += 0.96
      actor.visible = frustum.intersectsSphere(box) && cam.position.distanceToSquared(box.center) > 0.83
      if (!actor.visible) continue
      actor.scale.setScalar(scale)
      const cycle = time * (hall ? 0.5 : 0.46) + (hall ? offset * 0.056 : offset) + (style === 2 ? 0.25 : 0)
      const frame = (cycle % 1) * frames,
        a = seq[Math.floor(frame)],
        b = seq[(Math.floor(frame) + 1) % frames],
        w = frame % 1
      nodes[0].position.lerpVectors(a.pos, b.pos, w)
      for (let j = 0; j < nodes.length; j++) nodes[j].quaternion.slerpQuaternions(a.q[j], b.q[j], w)
    }
  }
}

// Reuse the event choreography for player portraits and remote visitors.
export function dancePose(model:T.Object3D,id:number,style=0) {
  const key = (id%2)*3 + style
  if(!routines.has(key))routines.set(key,choreography(model,style))
  const seq=routines.get(key)!
  const nodes=joints.map(n=>model.getObjectByName(n)!)
  let time=0
  return (dt:number)=>{
    time+=dt
    const f=(time*.5%1)*frames,a=seq[Math.floor(f)],b=seq[(Math.floor(f)+1)%frames]
    nodes[0].position.lerpVectors(a.pos,b.pos,f%1)
    nodes.forEach((o,j)=>o.quaternion.slerpQuaternions(a.q[j],b.q[j],f%1))
  }
}
