import * as T from 'three/webgpu'
import { studentRig, contactTexture, silhouette } from './life'
import { chains, parts } from './streetParts'
import { activity, headwear } from './studentActivities'
import { sunglasses } from './people'
import { level, smooth, sunPosition } from './site'
import { phone, safeStart } from './resources'

type Sport = 'disc' | 'football' | 'soccer'
type Role = Sport | 'book' | 'laptop' | 'picnic' | 'photo'
type Spot = { x: number; z: number; yaw: number; id: number; role: Role }
type Update = (time: number, dt: number) => void
const V = T.Vector3,
  pi = Math.PI,
  cream = 0xfff5de,
  red = 0xb31430
const trim = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.58 })
const light = phone || safeStart

// Wrist targets and ball centres are in player bind space, looking along +Z.
// Each passing game has a trap, a wind-up, a release, and a free-flight interval.
function play(kind: Sport) {
  const soccer = kind === 'soccer',
    disc = kind === 'disc'
  const hold = soccer ? 0.78 : disc ? 1.09 : 1.48
  const flight = soccer ? 1.69 : disc ? 1.72 : 1.22
  const half = hold + flight
  const catchAt = soccer
    ? new V(-0.162, 0.115, 0.43)
    : disc
      ? new V(-0.135, 1.27, 0.598)
      : new V(-0.077, 1.38, 0.55)
  const drawBack = soccer
    ? new V(-0.164, 0.115, 0.316)
    : disc
      ? new V(0.175, 1.04, 0.302)
      : new V(-0.425, 1.635, -0.163)
  const releaseAt = soccer
    ? new V(-0.18, 0.115, 0.455)
    : disc
      ? new V(-0.362, 1.229, 0.602)
      : new V(-0.29, 1.716, 0.393)
  const mid = soccer
    ? new V(-0.164, 0.115, 0.316)
    : disc
      ? new V(-0.075, 1.14, 0.395)
      : new V(-0.148, 1.23, 0.287)
  function possession(t: number, p: T.Vector3) {
    if (t < 0.32) return p.lerpVectors(catchAt, mid, smooth(t / 0.32))
    if (t < 0.75) return p.lerpVectors(mid, drawBack, smooth((t - 0.32) / 0.43))
    return p.lerpVectors(drawBack, releaseAt, ((t - 0.75) * 4) ** 1.6)
  }
  return { kind, soccer, disc, hold, half, flight, catchAt, releaseAt, possession }
}
type Game = ReturnType<typeof play>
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
  'hand_L',
  'upperarm_R',
  'forearm_R',
  'hand_R',
]

// Solve once before parenting a rig. Interpolating a dozen key poses avoids
// per-frame IK traversals and keeps both soles planted during changes of weight.
function athlete(model: T.Object3D, game: Game, second: boolean): Update {
  const { hips, bone, sides, pitch, orient } = chains(model)
  const nodes = joints.map(bone),
    height = hips.position.y
  const floor = sides[0].foot.getWorldPosition(new V()).y
  const handAxes = sides.map(({ side, hand }) =>
    bone(side > 0 ? 'middle_01_L' : 'middle_01_R')
      .getWorldPosition(new V())
      .sub(hand.getWorldPosition(new V()))
      .normalize(),
  )
  const { soccer, disc, half, hold } = game
  const marks = [
    0,
    0.16 * hold,
    0.32 * hold,
    0.59 * hold,
    0.75 * hold,
    0.86 * hold,
    0.94 * hold,
    hold,
    hold + 0.145,
    hold + 0.39,
    half,
    half + 0.56 * hold,
    half + hold,
    2 * half - 0.56,
    2 * half - 0.23,
    2 * half,
  ]
  const poses = marks.map((t) => {
    const moment = t / hold,
      received = t >= half * 2 - 0.56,
      catchReady = received ? smooth((t - half * 2 + 0.56) / 0.56) : 1 - smooth((t - hold) / 0.164)
    const wind = smooth((moment - 0.26) / 0.49) * (1 - smooth((moment - 0.75) / 0.25))
    const follow = smooth((moment - 0.77) / 0.23) * (1 - smooth((t - hold - 0.13) / 0.47))
    const low = 1 - Math.abs(2 * smooth(moment / 0.68) - 1)
    const looking =
      t > half + hold ? smooth((t - half - hold) / 0.28) * (1 - smooth((t - half - hold - 0.55) / 0.5)) : 0
    const shift = soccer ? 0.079 * wind : 0.04 * (follow - wind)
    hips.position.set(shift, height - 0.048 - 0.067 * low - 0.037 * wind, 0.02 + 0.048 * follow - 0.04 * wind)
    orient(hips, pitch(0.06 * low))
    orient(bone('spine'), pitch(0.074 + 0.07 * low))
    const turn = (disc ? 0.51 : -0.48) * wind - (disc ? 0.32 : -0.34) * follow
    orient(
      bone('chest'),
      new T.Quaternion().setFromEuler(new T.Euler(0.115 + 0.076 * low, turn, 0.084 * wind)),
    )
    orient(bone('neck'), pitch(soccer ? 0.32 : 0.055))
    orient(
      bone('head'),
      pitch(soccer ? 0.512 - 0.26 * (1 - catchReady) : 0.016 + 0.17 * low - 0.192 * looking),
    )
    const target = game.possession(received ? 0 : Math.min(1, moment), new V())
    for (const [i, { side: s, leg, arm, foot, hand }] of sides.entries()) {
      const kicking = soccer && s < 0
      const ankle = new V(s * (soccer ? 0.177 : 0.209), floor, 0.094 * s)
      if (kicking) {
        const trap = received ? 0 : smooth(moment / 0.32)
        ankle.z = -0.02 + catchReady * (0.197 - 0.092 * trap) - 0.368 * wind + 0.33 * follow
        ankle.y += 0.166 * wind + 0.062 * follow
      } else if (soccer) ankle.z = 0.025
      leg(ankle, new V(0.19 * s, 0.03, 1))
      orient(
        foot,
        new T.Quaternion().setFromEuler(
          new T.Euler(kicking ? 0.48 * wind - 0.043 * follow : 0, kicking ? 0.226 : s * 0.135, 0),
        ),
      )
      const reach = new V(s * (0.282 + 0.108 * wind), 0.91 + 0.145 * follow, 0.153)
      const handOnBall = s < 0 ? catchReady : catchReady * (received ? 1 : 1 - smooth((moment - 0.36) / 0.32))
      if (!soccer) {
        if (s > 0) reach.set(0.39, 1.11 + 0.161 * wind, 0.22 + 0.127 * wind)
        if (s < 0) reach.lerp(new V(disc ? -0.563 : -0.088, disc ? 1.146 : 1.276, 0.425), follow)
        reach.lerp(
          new V(target.x + s * (disc ? 0.115 : 0.142), target.y - 0.042, target.z - (disc ? 0.12 : 0.073)),
          handOnBall,
        )
      }
      arm(reach, new V(0.455 * s, -0.51, -0.7))
      const axis = new V(-s * 0.13, -0.72, 0.67).lerp(new V(-s * 0.418, 0.059, 0.904), handOnBall).normalize()
      const q = new T.Quaternion().setFromUnitVectors(handAxes[i], axis)
      orient(hand, q.premultiply(new T.Quaternion().setFromAxisAngle(axis, s * 0.81)))
    }
    return { point: hips.position.clone(), rotations: nodes.map((b) => b.quaternion.clone()) }
  })
  return (time: number) => {
    const t = (time + (second ? half : 0)) % (half * 2)
    let j = 1
    while (marks[j] < t) j++
    const a = poses[j - 1],
      b = poses[j],
      weight = (t - marks[j - 1]) / (marks[j] - marks[j - 1])
    hips.position.lerpVectors(a.point, b.point, weight)
    for (let i = 0; i < nodes.length; i++)
      nodes[i].quaternion.slerpQuaternions(a.rotations[i], b.rotations[i], weight)
  }
}

export function soccerBall(parent: T.Object3D) {
  return equipment(parent, play('soccer'))
}

function equipment(parent: T.Object3D, game: Game) {
  const obj = new T.Group()
  obj.name = game.disc ? 'Flying disc' : game.soccer ? 'Soccer ball' : 'Football'
  const p = parts(obj, trim)
  if (game.disc) {
    p.add(new T.CylinderGeometry(0.134, 0.144, 0.022, 36), 0xff5c17)
    p.add(new T.TorusGeometry(0.131, 0.012, 8, 36).rotateX(pi / 2), 0xff7f21)
    p.add(new T.TorusGeometry(0.103, 0.006, 5, 36).rotateX(pi / 2).translate(0, 0.011, 0), cream)
    for (const i of [-1, 0, 1]) p.box(cream, 0.042 * i, 0.012, -0.024, 0.015, 0.003, i === 0 ? 0.115 : 0.076)
    p.box(cream, 0, 0.012, 0.017, 0.099, 0.003, 0.017)
    p.box(cream, 0, 0.012, 0.048, 0.015, 0.003, 0.069)
    p.box(cream, 0, 0.012, 0.078, 0.049, 0.003, 0.013)
  } else if (game.soccer) {
    p.add(new T.SphereGeometry(0.112, 28, 20), cream)
    const vertices = new T.IcosahedronGeometry(1).attributes.position
    const seen: T.Vector3[] = []
    for (let i = 0; i < vertices.count; i++) {
      const dir = new V().fromBufferAttribute(vertices, i)
      if (seen.some((v) => v.distanceToSquared(dir) < 0.001)) continue
      const patch = new T.CircleGeometry(0.036, 5).translate(0, 0, 0.108)
      const rot = new T.Quaternion().setFromUnitVectors(new V(0, 0, 1), dir)
      patch.applyQuaternion(rot)
      p.add(patch, 0x23222c)
      for (const v of seen)
        if (v.dot(dir) > 0.43)
          p.rail(
            v.clone().multiplyScalar(0.105).toArray(),
            dir.clone().multiplyScalar(0.105).toArray(),
            0.003,
            0x41353b,
          )
      seen.push(dir)
    }
  } else {
    p.add(new T.SphereGeometry(1, 28, 18).scale(0.089, 0.089, 0.152), 0x994629)
    for (const s of [-1, 1]) p.add(new T.TorusGeometry(0.068, 0.006, 6, 22).translate(0, 0, s * 0.098), cream)
    p.rail([0, 0.087, -0.045], [0, 0.087, 0.045], 0.0025, cream)
    for (let i = -3; i <= 3; i++) p.rail([-0.014, 0.088, i * 0.013], [0.014, 0.088, i * 0.013], 0.0024, cream)
  }
  p.done()
  parent.add(obj)
  return obj
}

function passing(parent: T.Group, game: Game, spots: Spot[], shade: T.Material): Update {
  const obj = equipment(parent, game),
    spot = new T.Mesh(new T.PlaneGeometry(0.49, 0.49).rotateX(-pi / 2), shade)
  parent.add(spot)
  const { disc, soccer, hold, half, flight, catchAt, releaseAt } = game
  const frame = spots.map(({ x, z, yaw }) =>
    new T.Matrix4().makeRotationY(yaw).setPosition(x, level(x, z), z),
  )
  const release = frame.map((m) => releaseAt.clone().applyMatrix4(m)),
    receive = frame.map((m) => catchAt.clone().applyMatrix4(m))
  const axis = new V()
  return (time) => {
    const i = Math.floor(time / half) % 2,
      t = time % half,
      f = (t - hold) / flight
    const p = obj.position
    if (t < hold) {
      game.possession(t / hold, p).applyMatrix4(frame[i])
      obj.rotation.set(0, spots[i].yaw, 0)
    } else {
      const u = soccer ? f * (1.28 - 0.28 * f) : disc ? f * (1.11 - 0.11 * f) : f
      p.lerpVectors(release[i], receive[1 - i], u)
      const rise = 4 * f * (1 - f)
      if (disc) {
        p.y += 0.64 * rise
        p.z += (i ? -0.41 : 0.41) * rise
        obj.rotation.set(0.08 * rise, 24 * t, (i ? -0.21 : 0.21) * rise, 'ZXY')
      } else if (!soccer) {
        p.y += 1.22 * rise
        obj.rotation.set((f - 0.5) * 1.28, spots[i].yaw, 32 * t, 'YXZ')
      } else {
        p.y = level(p.x, p.z) + 0.115 + Math.abs(Math.sin(pi * 3 * f)) * 0.063 * (1 - f)
        obj.rotation.set(u * 94, spots[i].yaw, 0, 'YXZ')
      }
    }
    const h = level(p.x, p.z),
      a = (p.y - h) / sunPosition[1]
    axis.set(p.x - sunPosition[0] * a, 0, p.z - sunPosition[2] * a)
    spot.position.set(axis.x, level(axis.x, axis.z) + 0.018, axis.z)
  }
}

// Cross-legged friends sit just outside the books and picnic baskets already
// modelled in historic.ts. Shift the knees and feet, not the whole character.
function socialize(body: T.Group, model: T.Object3D, photo: boolean, id: number): Update {
  const { bone, hips, sides, orient, pitch } = chains(model)
  const floor = sides[0].foot.getWorldPosition(new V()).y
  const height = hips.position.y
  const axes = sides.map(({ side, hand }) =>
    bone(side > 0 ? 'middle_01_L' : 'middle_01_R')
      .getWorldPosition(new V())
      .sub(hand.getWorldPosition(new V()))
      .normalize(),
  )
  hips.position.set(0, photo ? height - 0.027 : 0.193, 0.014)
  orient(hips, pitch(photo ? 0.06 : 0.15))
  orient(bone('spine'), pitch(photo ? 0.075 : 0.083))
  orient(bone('chest'), pitch(photo ? 0.06 : 0.126))
  orient(bone('neck'), pitch(photo ? 0.23 : 0.094))
  orient(bone('head'), pitch(photo ? 0.426 : 0.117))
  for (const [i, { side: s, foot, leg, arm, hand }] of sides.entries()) {
    if (photo) {
      leg(new V(0.166 * s, floor, s * 0.08), new V(0.18 * s, 0.015, 1))
      orient(foot, new T.Quaternion().setFromAxisAngle(new V(0, 1, 0), s * 0.152))
      arm(new V(s * 0.116, 1.237, 0.315), new V(s * 0.285, -0.48, -0.48))
    } else {
      leg(new V(s * -0.059, 0.14 + s * 0.039, 0.37 + s * 0.028), new V(0.936 * s, 0.39, 0.072))
      orient(foot, new T.Quaternion().setFromEuler(new T.Euler(-0.185, -s * 1.31, 0.37 * s)))
      arm(new V(s * 0.317, 0.423, 0.197), new V(s * 0.4, -0.37, -0.61))
    }
    const dir = new V(s * -0.469, photo ? 0.52 : -0.49, 0.742).normalize()
    orient(
      hand,
      new T.Quaternion()
        .setFromUnitVectors(axes[i], dir)
        .premultiply(new T.Quaternion().setFromAxisAngle(dir, s * 0.92)),
    )
  }
  const head = bone('head'),
    neck = bone('neck'),
    shoulder = bone('upperarm_R'),
    forearm = bone('forearm_R')
  const glance = head.quaternion.clone(),
    nod = neck.quaternion.clone(),
    q = shoulder.quaternion.clone(),
    elbow = forearm.quaternion.clone()
  if (photo) {
    const phone = parts(body, trim)
    phone.box(0x182027, 0, 1.329, 0.404, 0.169, 0.09, 0.015, 0.006)
    phone.box(0x9db8ce, 0, 1.329, 0.395, 0.151, 0.077, 0.003, 0.001)
    for (const dx of [0.047, 0.066])
      phone.add(
        new T.CylinderGeometry(0.008, 0.008, 0.009, 16).rotateX(pi / 2).translate(dx, 1.347, 0.414),
        0x576982,
      )
    phone.done()
  }
  return (time) => {
    const t = time + id * 1.49
    head.quaternion.copy(glance)
    neck.quaternion.copy(nod)
    const beat = (t % 6.4) / 6.4
    const lift = smooth((beat - 0.29) / 0.19) * (1 - smooth((beat - 0.66) / 0.23))
    neck.rotateX(0.041 * Math.sin(t * 3.49) - lift * (photo ? 0.31 : 0.068))
    head.rotateY((photo ? 0.058 : 0.234) * Math.sin(t * 0.91))
    if (!photo) {
      shoulder.quaternion.copy(q)
      forearm.quaternion.copy(elbow)
      shoulder.rotateX(lift * 0.203)
      forearm.rotateX(lift * (0.466 + 0.175 * Math.cos(t * 4.11)))
    }
  }
}
function placements() {
  const groups: { spots: Spot[]; game?: Game }[] = []
  function pair(kind: Sport, x: number, z: number, u: number, v: number, a: number, b: number) {
    const yaw = Math.atan2(u - x, v - z)
    groups.push({
      game: play(kind),
      spots: [
        { role: kind, x, z, yaw, id: a },
        { role: kind, x: u, z: v, yaw: yaw + pi, id: b },
      ],
    })
  }
  // Keep throws off the north-south footway at x=91.6 and the river walk,
  // and out of the balloon launch clearing at (111,-194).
  pair('disc', 105.61, -177.52, 118.84, -178.16, 1, 4)
  pair('football', 66.18, -179.24, 82, -185.4, 0, 5)
  pair('soccer', 131.34, -192.2, 142.7, -185.33, 3, 2)
  for (const [id, x, z, a] of [
    [0, 85.38, -174.31, -0.41],
    [1, 100.2, -180.41, 0.63],
    [2, 123.51, -186.72, 0.24],
  ]) {
    const spot = (u: number, v: number, yaw: number, id: number, role: Role = 'picnic'): Spot => ({
      x: x + u * Math.cos(a) + v * Math.sin(a),
      z: z + v * Math.cos(a) - u * Math.sin(a),
      id,
      yaw: yaw + a,
      role,
    })
    const spots = [spot(-0.268, -0.742, 0.31, 2 * id), spot(0.445, 0.934, pi + 0.426, 2 * id + 1)]
    if (id === 1) spots.push(spot(-2.02, 0.09, pi / 2 + 0.065, 5, 'photo'))
    groups.push({ spots })
  }
  // The third bench, near x=97.6, is already occupied by the campus route.
  groups.push({ spots: [{ x: 112.338, z: -168.312, yaw: pi, id: 3, role: 'laptop' }] })
  groups.push({ spots: [{ x: 76.913, z: -162.257, yaw: 2.7, id: 0, role: 'book' }] })
  return groups
}

export function meadowLife(scene: T.Scene) {
  const lawn = new T.Group()
  lawn.name = 'Dunn Meadow · lawn games and picnics'
  lawn.visible = false
  scene.add(lawn)
  const shadow = new T.MeshBasicMaterial({
    map: contactTexture(),
    transparent: true,
    depthWrite: false,
    opacity: 0.62,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })
  const ground = new T.PlaneGeometry(1.25, 1.1).rotateX(-pi / 2)
  const groups = placements().map(({ spots, game }, index) => {
    const root = new T.Group()
    root.name = 'Dunn Meadow · ' + spots[0].role
    root.visible = false
    lawn.add(root)
    const center = new V()
    for (const s of spots) center.add(new V(s.x, level(s.x, s.z) + 0.9, s.z))
    center.divideScalar(spots.length)
    const radius = Math.max(...spots.map(({ x, z }) => Math.hypot(center.x - x, center.z - z))) + 1.43
    const actors: { body: T.Group; move: Update; cast?: ReturnType<typeof silhouette> }[] = []
    const bounds = new T.Sphere(center, radius)
    return {
      index,
      root,
      bounds,
      game,
      spots,
      actors,
      distance: Infinity,
      failed: false,
      ball: undefined as Update | undefined,
    }
  })
  let busy = false,
    time = 0
  // One cached student per animation frame. Keep each group hidden until
  // the entire interaction is ready, so a ball cannot fly to an empty spot.
  async function load(g: (typeof groups)[number]) {
    busy = true
    try {
      const j = g.actors.length
      const { role, x, z, yaw, id } = g.spots[j]
      const { model } = await studentRig(id)
      const body = new T.Group()
      body.name = 'Meadow student · ' + role
      const y = level(x, z)
      let move: Update
      if (g.game) move = athlete(model, g.game, j === 1)
      else if (role === 'laptop' || role === 'book') {
        const slope = level(x + Math.sin(yaw) * 0.46, z + Math.cos(yaw) * 0.46) - y
        const read = activity(body, model, role, id, 0.49, slope)
        move = (_, dt) => read(dt, 0)
      } else move = socialize(body, model, role === 'photo', id)
      if (id === 0 || id === 4) headwear(model, id === 4 ? 1 : 0)
      if (id === 2 || id === 5) sunglasses(model)
      const cast = light ? undefined : silhouette(body, model, false, false, 0)
      const contact = new T.Mesh(ground, shadow)
      contact.position.y = role === 'picnic' ? 0.058 : 0.031
      body.add(contact, model)
      body.position.set(x, y, z)
      body.rotation.y = yaw
      g.root.add(body)
      g.actors.push({ body, move, cast })
      if (g.game && j === 1) g.ball = passing(g.root, g.game, g.spots, shadow)
    } catch (error) {
      g.failed = true
      console.warn('Could not load a Dunn Meadow group', error)
    } finally {
      busy = false
    }
  }
  const frustum = new T.Frustum(),
    matrix = new T.Matrix4()
  const eye = new V()
  return (dt: number, camera: T.PerspectiveCamera, tier = 0, indoors = false) => {
    const p = camera.position
    lawn.visible = !indoors && Math.abs(p.x - 104) < 133 && Math.abs(p.z + 180) < 94 && p.y < 83
    if (!lawn.visible) return
    time += dt
    frustum.setFromProjectionMatrix(
      matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
      camera.coordinateSystem,
    )
    const range = light ? 43 : tier === 2 ? 47 : 73
    let budget = light ? (safeStart || tier === 2 ? 4 : 6) : tier === 0 ? 15 : tier === 1 ? 11 : 7
    for (const g of groups) {
      const d = p.distanceTo(g.bounds.center)
      g.distance =
        !g.failed && d < range + g.bounds.radius && frustum.intersectsSphere(g.bounds) ? d : Infinity
      g.root.visible = false
    }
    groups.sort((a, b) => a.distance - b.distance || a.index - b.index)
    for (const g of groups) {
      if (g.distance === Infinity) break
      if (g.spots.length > budget) continue
      budget -= g.spots.length
      if (g.actors.length < g.spots.length) {
        if (!busy) void load(g)
        continue
      }
      g.root.visible = true
      const t = time + g.index * 0.97
      g.ball?.(t, dt)
      for (const { body, move, cast } of g.actors) {
        eye.copy(body.position)
        eye.y += 0.94
        const d = p.distanceToSquared(eye)
        body.visible = d > 0.79 && d < (range + 10) ** 2
        if (!body.visible) continue
        move(t, dt)
        cast?.(dt, d)
      }
    }
  }
}
