import * as T from 'three/webgpu'

const V = T.Vector3,
  Q = T.Quaternion,
  tau = Math.PI * 2
const sat = (v: number) => Math.min(1, Math.max(0, v))
const ease = (v: number) => {
  v = sat(v)
  return v * v * (3 - 2 * v)
}
const move = (from: number, to: number, step: number) => from + Math.max(-step, Math.min(step, to - from))
const delta = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle))
type Ground = (x: number, z: number) => number
type Clear = (x: number, z: number) => boolean

// All angles are applied in the model's bind frame. Keeping independent world
// targets for the pelvis, rib cage and face prevents an extra backward lean
// from accumulating at each link of the spine.
function upperBody(model: T.Object3D, seed: number) {
  const bone = (name: string) => model.getObjectByName(name)!
  const e = new T.Euler(0, 0, 0, 'YXZ'),
    rot = new Q()
  function frame(name: string) {
    const node = bone(name),
      bind = node.getWorldQuaternion(new Q()),
      absolute = new Q()
    return (parent: T.Quaternion, pitch: number, yaw: number, roll: number) => {
      absolute.setFromEuler(e.set(pitch, yaw, roll)).multiply(bind)
      node.quaternion.copy(parent).invert().multiply(absolute)
      return absolute
    }
  }
  const spine = frame('spine'),
    lumbar = frame('spine1'),
    chest = frame('chest'),
    neck = frame('neck'),
    head = frame('head')
  const arms = [1, -1].map((s) => {
    const key = (name: string) => name + (s > 0 ? '_L' : '_R')
    const shoulder = frame(key('shoulder'))
    const arm = (name: string, child: string) => {
      const joint = bone(key(name)),
        rest = joint.getWorldQuaternion(new Q()),
        absolute = new Q()
      const axis = bone(key(child)).position.clone().normalize().applyQuaternion(rest)
      const direction = new V()
      return (parent: T.Quaternion, angle: number, out: number, twist: number) => {
        direction.set(out * s, -Math.cos(angle), Math.sin(angle)).normalize()
        absolute.setFromUnitVectors(axis, direction).multiply(rest)
        absolute.premultiply(rot.setFromAxisAngle(direction, twist * s))
        joint.quaternion.copy(parent).invert().multiply(absolute)
        return absolute
      }
    }
    const upper = arm('upperarm', 'forearm'),
      lower = arm('forearm', 'hand'),
      wrist = bone(key('hand'))
    const cuff = wrist.quaternion.clone(),
      fingerQ = new Q(),
      across = new V(1, 0, 0)
    // The baked clip hyperextends the fingers. Start with the relaxed curl
    // in the rest mesh, then bend the outer fingers slightly more.
    const fingers = ['index', 'middle', 'ring', 'pinky'].map((id, i) => {
      const knuckle = bone(key(id + '_01')),
        bend = bone(key(id + '_02')),
        tip = bone(key(id + '_03'))
      const rest = knuckle.quaternion.clone()
      bend.rotateX(-0.238 - i * 0.055)
      tip.rotateX(-0.086 - i * 0.026)
      return (softness: number) =>
        knuckle.quaternion.copy(rest).multiply(fingerQ.setFromAxisAngle(across, -0.08 - 0.036 * i - softness))
    })
    const accent = 1 + 0.061 * Math.sin(seed * 1.6 + s * 2.11)
    return (
      trunk: T.Quaternion,
      cycle: number,
      weight: number,
      turn: number,
      time: number,
      forward: number,
      twist: number,
    ) => {
      // On heel strike the opposite arm leads. Clavicle, wrist and elbow
      // reach their extrema at different times. Reduce the arc while turning.
      const p = cycle + (s < 0 ? Math.PI : 0)
      const amount = weight * accent * (1 - 0.13 * Math.abs(turn))
      const swing = -Math.cos(p - 0.132) * amount
      const bend = (0.5 - 0.5 * Math.cos(p - 0.48)) * amount
      const lift = Math.sin(p - 0.5) * amount
      const clavicle = shoulder(
        trunk,
        forward,
        twist + 0.031 * Math.cos(cycle - 0.05) * amount,
        -s * (0.115 + 0.024 * lift),
      )
      const u = upper(
        clavicle,
        -0.113 + 0.319 * swing + 0.012 * Math.sin(time * 1.49 + s),
        0.171 - 0.026 * lift + 0.01 * Math.sin(time * 1.35),
        0.038,
      )
      lower(
        u,
        0.065 + 0.331 * swing + 0.267 * bend - 0.041 * lift,
        0.079 - 0.11 * bend - 0.092 * lift,
        -0.11 + 0.016 * lift,
      )
      // Let the wrist fall after the forearm instead of pinning it rigidly.
      wrist.quaternion
        .copy(cuff)
        .multiply(rot.setFromEuler(e.set(-0.126 - 0.139 * bend - 0.046 * lift, 0.041 * s, 0.062 * s)))
      const softness = 0.025 * Math.sin(1.27 * time + s) + 0.041 * bend
      for (const pose of fingers) pose(softness)
    }
  })
  const lean = 0.098 + 0.009 * Math.sin(seed * 1.27),
    sway = 0.104 + 0.014 * Math.cos(seed)
  return (pelvis: T.Quaternion, cycle: number, weight: number, turn: number, time: number) => {
    const swing = Math.cos(cycle - 0.22) * weight
    const balance = Math.sin(cycle - 0.24) * weight
    const breath = 0.008 * Math.sin(time * 1.51)
    const pitch = lean * (0.48 + 0.52 * weight) + 0.014 * Math.sin(2 * cycle - 0.64) * weight + breath
    const twist = sway * swing + 0.102 * turn + 0.018 * Math.sin(0.83 * time)
    const bank = 0.019 * balance - 0.081 * turn
    const root = spine(pelvis, pitch * 0.76, -0.026 * swing, bank * 0.24)
    const core = lumbar(root, pitch, 0.42 * twist, bank * 0.61)
    const rib = chest(core, pitch, twist, bank)
    // A look to the side is a brief, held glance with a return, not a
    // continuous head swivel. The neck anticipates the next bend.
    const beat = (time + 2.3 * seed) % (5.86 + 0.31 * (seed % 6))
    const glance = (seed % 2 ? 1 : -1) * 0.282 * ease((beat - 1.47) / 0.39) * (1 - ease((beat - 2.71) / 0.57))
    const aim = 0.018 * Math.sin(time * 1.1) + 0.025 * swing + 0.48 * turn + glance
    const n = neck(rib, 0.126 + 0.5 * breath, 0.52 * aim + 0.28 * twist, 0.57 * bank)
    head(
      n,
      0.058 +
        0.013 * Math.sin(2 * cycle + 0.56) * weight +
        0.022 * Math.sin(0.84 * time) +
        0.09 * Math.abs(glance),
      aim,
      bank * 0.26,
    )
    for (const pose of arms) pose(rib, cycle, weight, turn, time, pitch, twist)
  }
}

// The Tevy gait clip gives a cadence reference. The reconstructed walk uses
// the bind skeleton for its limb lengths, foot pivots and shoulder widths.
export function gait(model: T.Object3D, clip: T.AnimationClip, seed: number, ground: Ground) {
  const actor = model.parent!,
    scale = model.scale.x
  const bone = (id: string) => model.getObjectByName(id)!
  const hips = bone('hips'),
    restHeight = hips.position.y,
    hipRest = hips.quaternion.clone()
  const torso = upperBody(model, seed)
  const inv = new Q(),
    hipRot = new Q(),
    tmp = new V(),
    joint = new V(),
    target = new V()
  const across = new V(1, 0, 0),
    euler = new T.Euler(0, 0, 0, 'YXZ')
  const position = (b: T.Object3D) => b.getWorldPosition(new V()).multiplyScalar(1 / scale)
  const legs = [1, -1].map((side) => {
    const limb = (id: string) => bone(id + (side > 0 ? '_L' : '_R'))
    const thigh = limb('thigh'),
      knee = limb('calf'),
      foot = limb('foot')
    const thighRest = thigh.getWorldQuaternion(new Q()),
      kneeRest = knee.getWorldQuaternion(new Q()),
      footRest = foot.getWorldQuaternion(new Q())
    const ankle = position(foot),
      u = position(knee).sub(position(thigh)),
      v = ankle.clone().sub(position(knee))
    const l = u.length(),
      m = v.length(),
      heel = ankle.y
    u.normalize()
    v.normalize()
    const thighQ = new Q(),
      kneeQ = new Q(),
      pitchQ = new Q(),
      origin = new V(),
      anchor = new V()
    let locked = false,
      lastPhase = 1
    return (phase: number, weight: number, advance: number, cos: number, sin: number) => {
      const p = (phase + (side > 0 ? 0 : 0.5)) % 1
      const swing = ease((p - 0.586) / 0.414)
      const pitch =
        weight *
        (-0.205 * (1 - ease(p / 0.095)) +
          0.58 * ease((p - 0.415) / 0.215) * (1 - ease((p - 0.661) / 0.223)) -
          0.205 * ease((p - 0.846) / 0.14))
      const roll = pitch < 0 ? 0.062 : -0.148
      const lift = weight * (p > 0.61 ? 0.054 * Math.sin(Math.PI * sat((p - 0.61) / 0.39)) ** 1.15 : 0)
      // Heel and toe pivots are calibrated against sole vertices, in metres.
      let z = (0.332 + advance * (swing - p)) * weight + 0.038 * side * (1 - weight)
      let x = side * (0.098 - 0.035 * weight + 0.016 * Math.sin(Math.PI * swing))
      const stance = p <= 0.61 && weight > 0.085
      const wx = actor.position.x,
        wz = actor.position.z
      if (stance) {
        if (!locked || p < lastPhase) {
          anchor.set(wx + scale * (x * cos + z * sin), 0, wz + scale * (z * cos - x * sin))
        }
        const ax = (anchor.x - wx) / scale,
          az = (anchor.z - wz) / scale
        // On tight corners progressively release the trailing heel.
        const dx = ax * cos - az * sin - x,
          dz = az * cos + ax * sin - z
        const grip = ease((weight - 0.085) / 0.24) * (1 - ease((p - 0.45) / 0.16))
        x += move(0, dx, 0.092) * grip
        z += move(0, dz, 0.065) * grip
      }
      locked = stance
      lastPhase = p
      z += heel * Math.sin(pitch) + roll * (Math.cos(pitch) - 1)
      const slope =
        (ground(wx + scale * (x * cos + z * sin), wz + scale * (z * cos - x * sin)) - actor.position.y) /
        scale
      // The shoe mesh extends past the toe bone. Include the sole overhang
      // at maximum plantar flexion rather than sinking it into the pavers.
      const shoe = 0.034 * ease((pitch - 0.211) / 0.415) + 0.006 * ease(-pitch / 0.18)
      const y = heel * Math.cos(pitch) - roll * Math.sin(pitch) + lift + 0.006 + shoe + move(0, slope, 0.13)
      origin.copy(thigh.position).applyQuaternion(hipRot).add(hips.position)
      target.set(x, y, z).sub(origin)
      const d = Math.min(l + m - 0.002, target.length())
      target.normalize()
      const a = (l * l + d * d - m * m) / (2 * d)
      joint.set(side * 0.035, 0, 1)
      joint
        .addScaledVector(target, -joint.dot(target))
        .normalize()
        .multiplyScalar(Math.sqrt(Math.max(0, l * l - a * a)))
        .addScaledVector(target, a)
      tmp.copy(target).multiplyScalar(d).sub(joint).normalize()
      thighQ.setFromUnitVectors(u, joint.normalize()).multiply(thighRest)
      kneeQ.setFromUnitVectors(v, tmp).multiply(kneeRest)
      thigh.quaternion.copy(inv).multiply(thighQ)
      knee.quaternion.copy(thighQ).invert().multiply(kneeQ)
      pitchQ.setFromAxisAngle(across, pitch)
      foot.quaternion.copy(kneeQ).invert().multiply(pitchQ).multiply(footRest)
    }
  })
  let phase = (seed * 0.618034) % 1,
    time = seed * 1.93,
    weight = 1,
    first = true
  const face = model.getObjectByProperty('isSkinnedMesh', true) as T.SkinnedMesh | undefined
  // Map the 31-frame source cadence to approximately 1.19 m/s. At a given
  // travel speed the shorter and taller rigs then step at different rates.
  const stride = clip.duration * ((1.233 * 30) / 31) + 0.041 * Math.sin(seed * 2.141)
  return (dt: number, travel: number, speed: number, turn: number) => {
    if (first && dt === 0) weight = 0
    first = false
    time += dt
    if (face?.morphTargetInfluences?.length) {
      const t = (time + 1.14) % (3.01 + (seed % 7) * 0.32)
      face.morphTargetInfluences[0] = ease(t / 0.067) * (1 - ease((t - 0.075) / 0.11))
    }
    weight = move(weight, ease(speed / 0.82), dt * 3.1)
    // During a slow turn shorten the step while still transferring weight.
    // Otherwise a 180° change takes place on two stationary soles.
    phase = (phase + travel / (scale * stride * Math.max(0.3, weight))) % 1
    const cycle = phase * tau
    const shift = Math.sin(cycle + 0.137) * weight
    const balance = 0.008 * Math.sin(time * 1.22) * (1 - weight)
    hips.position.x = 0.028 * shift + balance
    hips.position.y = restHeight - 0.011 + weight * (-0.014 + 0.019 * Math.cos(2 * cycle - 3.48))
    hips.position.z = 0
    hips.quaternion
      .setFromEuler(
        euler.set(
          0.039 + 0.01 * weight * Math.sin(2 * cycle),
          -0.089 * Math.cos(cycle - 0.097) * weight,
          0.046 * shift,
        ),
      )
      .multiply(hipRest)
    hipRot.copy(hips.quaternion)
    inv.copy(hipRot).invert()
    const yaw = actor.rotation.y
    for (const pose of legs) pose(phase, weight, stride, Math.cos(yaw), Math.sin(yaw))
    torso(hipRot, cycle, weight, turn, time)
  }
}

export const gatePath = [
  [-19.95, 0],
  [-18, -1.14],
  [-15, -0.925],
  [1, -0.928],
  [15, -0.902],
  [28, -0.96],
  [32, -1.31],
  [34, -0.58],
  [32, 0.56],
  [29, 0.765],
  [14, 0.92],
  [-14, 0.962],
  [-18, 1.085],
]

type Path = T.CatmullRomCurve3
export function pedestrian(path: Path, offset: number, speed: number, id: number) {
  path.arcLengthDivisions = Math.max(380, path.points.length * 126)
  const length = path.getLength(),
    distance = offset % length
  const p = path.getPointAt(distance / length),
    dir = path.getTangentAt(distance / length)
  return {
    path,
    length,
    distance,
    id,
    p,
    dir,
    speed,
    pace: speed,
    yaw: Math.atan2(dir.x, dir.z),
    previousEye: new V(Infinity, 0, Infinity),
    closing: 0,
    lateral: 0,
    side: 0,
    wait: 0,
    reverse: false,
    travel: 0,
    turn: 0,
    velocity: speed,
  }
}
export type Pedestrian = ReturnType<typeof pedestrian>
const centre = new V(),
  ahead = new V(),
  look = new V()

// Steer relative to a path in metres, so a stationary viewer becomes a
// passable obstacle instead of freezing one walker after another in a queue.
export function stepPedestrian(
  w: Pedestrian,
  people: Pedestrian[],
  eye: T.Vector3,
  dt: number,
  clear: Clear,
) {
  const { path, p, dir, length } = w
  const near = (p.x - eye.x) ** 2 + (p.z - eye.z) ** 2 < 22 ** 2
  const direction = w.reverse ? -1 : 1
  let reversing = false
  const oldX = p.x,
    oldZ = p.z
  path.getPointAt(w.distance / length, centre)
  path.getTangentAt(w.distance / length, dir).multiplyScalar(direction)
  const follow = w.distance + direction * 1.12
  path
    .getTangentAt(
      path.closed ? T.MathUtils.euclideanModulo(follow, length) / length : sat(follow / length),
      look,
    )
    .multiplyScalar(direction)
  const bend = delta(Math.atan2(look.x, look.z) - Math.atan2(dir.x, dir.z))
  let goal = w.speed * (1 - 0.47 * ease(Math.abs(bend) / 1.32))
  let lateral = 0
  if (near) {
    const dx = eye.x - centre.x,
      dz = eye.z - centre.z
    const front = dx * dir.x + dz * dir.z,
      side = dx * dir.z - dz * dir.x
    // Predict fast passers from actual displacement. At 10 m/s a reactive
    // sidestep leaves half a second to clear the lane. Allow a full stride.
    const ux = eye.x - w.previousEye.x,
      uz = eye.z - w.previousEye.z
    const incoming =
      dt > 0 && ux * ux + uz * uz < 1 ? (-(ux * dir.x + uz * dir.z) * Math.sign(front)) / dt : 0
    w.closing = move(w.closing, Math.max(0, incoming), dt * 88)
    const horizon = Math.min(19.5, 5.4 + 1.48 * w.closing)
    const cross = dt > 0 && incoming > 0 ? (ux * dir.z - uz * dir.x) / dt : 0
    const closest = side + move(0, cross * Math.min(1.42, Math.abs(front) / Math.max(1, incoming)), 1.55)
    if (Math.abs(front) < horizon && Math.abs(closest) < 1.54) {
      if (!w.side) {
        w.side = closest > 0.015 ? -1 : 1
        // Commit to a side with enough room for an entire pass, not just the
        // first centimetres of the turn. In the gate corridor pass on the inside.
        if (Math.abs(closest) < 0.39 && centre.x > -18 && centre.x < 30 && Math.abs(centre.z) < 1.6)
          w.side = centre.z * dir.x > 0 ? 1 : -1
        if (!clear(eye.x + dir.z * w.side * 1.32, eye.z - dir.x * w.side * 1.32)) w.side *= -1
      }
      const room = closest + w.side * 1.34
      const amount = ease((horizon - Math.abs(front)) / (horizon - 2.25 - 0.42 * w.closing))
      lateral = move(0, room, 1.8) * amount
      if (front > 0 && Math.abs(side - w.lateral) < 0.97) goal *= 0.46 + 0.54 * ease((front - 1.42) / 2.1)
    } else w.side = 0
    for (const other of people) {
      if (w === other) continue
      const u = other.p.x - p.x,
        v = other.p.z - p.z
      if (u * u + v * v > 15) continue
      const front = u * dir.x + v * dir.z,
        beside = u * dir.z - v * dir.x
      if (front < -0.38 || Math.abs(beside) > 1.13) continue
      if (dir.dot(other.dir) > 0.43) {
        if (front > 0) goal *= 0.18 + 0.82 * ease((front - 1.33) / 1.51)
      } else {
        const pass = beside > 0.17 ? -1 : 1
        lateral +=
          pass * (w.side ? 0.28 : 0.68) * ease((3.5 - front) / 2.33) * ease((1.13 - Math.abs(beside)) / 0.59)
      }
    }
    // Look ahead before stepping sideways near the beds and limestone piers.
    ahead.copy(centre).addScaledVector(dir, 0.73)
    const free = (d: number) => clear(ahead.x + dir.z * d, ahead.z - dir.x * d)
    if (Math.abs(lateral) > 0.04 && !free(lateral)) {
      if (w.side && Math.abs(w.lateral) < 0.26 && free(-lateral)) {
        w.side *= -1
        lateral *= -1
      } else {
        lateral = w.lateral
        goal *= 0.24
      }
    }
  }
  w.previousEye.copy(eye)
  // Open walks turn around at their endpoints. A walker never teleports
  // between the two ends of a path, even when the viewer follows them.
  if (!path.closed) {
    const left = w.reverse ? w.distance : length - w.distance
    goal *= ease(left / 1.31)
    if (left < 0.27 && w.wait === 0 && dt > 0) {
      w.wait = 1.85
      reversing = true
    }
  }
  if (w.wait > 0) {
    goal = 0
    w.wait = Math.max(0, w.wait - dt)
  }
  w.pace = move(w.pace, goal, dt * (goal > w.pace ? 1.16 : 2.27))
  w.lateral = move(w.lateral, lateral, Math.min(1.16 * dt, Math.abs(lateral - w.lateral) * dt * 3.75))
  const oldDistance = w.distance
  w.distance += direction * dt * w.pace
  w.distance = path.closed
    ? T.MathUtils.euclideanModulo(w.distance, length)
    : sat(w.distance / length) * length
  path.getPointAt(w.distance / length, p)
  p.x += dir.z * w.lateral
  p.z -= dir.x * w.lateral
  if (near) {
    // Safeguard personal space for sudden player turns and fast movement.
    const nominalX = p.x,
      nominalZ = p.z
    const separate = (x: number, z: number, r: number) => {
      const u = p.x - x,
        v = p.z - z,
        d = Math.hypot(u, v)
      if (d >= r) return
      const k = (r - d) / Math.max(0.001, d)
      let nx = p.x + u * k,
        nz = p.z + v * k
      if (d < 0.001) {
        nx = p.x + dir.z * r
        nz = p.z - dir.x * r
      }
      if (!clear(nx, nz)) {
        const side = w.side || 1
        nx = p.x + dir.z * side * (r - d)
        nz = p.z - dir.x * side * (r - d)
        if (!clear(nx, nz)) {
          nx = oldX
          nz = oldZ
        }
      }
      p.x = nx
      p.z = nz
    }
    for (const other of people) if (other !== w) separate(other.p.x, other.p.z, 0.96)
    separate(eye.x, eye.z, 1.05)
    // Feed collision displacement back into path coordinates. Otherwise the
    // spline continues through a blocked observer and the walker snaps across.
    const shiftX = p.x - nominalX,
      shiftZ = p.z - nominalZ
    if (shiftX || shiftZ) {
      w.distance += direction * (shiftX * dir.x + shiftZ * dir.z)
      w.distance = path.closed
        ? T.MathUtils.euclideanModulo(w.distance, length)
        : sat(w.distance / length) * length
      w.lateral += shiftX * dir.z - shiftZ * dir.x
    }
    if (Math.abs(w.lateral) > 0.001 && !clear(p.x, p.z)) {
      p.set(oldX, 0, oldZ)
      w.distance = oldDistance
      w.lateral = (oldX - centre.x) * dir.z - (oldZ - centre.z) * dir.x
    }
  }
  if (reversing) {
    w.reverse = !w.reverse
    w.side *= -1
    w.lateral *= -1
  }
  const dx = p.x - oldX,
    dz = p.z - oldZ,
    d = Math.hypot(dx, dz)
  const intended = Math.atan2(dir.x, dir.z)
  const target =
    w.wait > 0 || d < 0.0001 ? intended : intended + move(0, delta(Math.atan2(dx, dz) - intended), 0.78)
  const angle = delta(target - w.yaw)
  const rotation = move(0, angle, Math.min(2.25 * dt, Math.abs(angle) * dt * 7.2))
  w.yaw += rotation
  // Turning in place also involves several small steps.
  w.travel = Math.hypot(Math.min(d, dt * 2.45), 0.143 * rotation)
  w.velocity = dt > 0 ? w.travel / dt : w.velocity
  w.turn = move(w.turn, move(0, bend + angle, 0.87), dt * 2.7)
}
