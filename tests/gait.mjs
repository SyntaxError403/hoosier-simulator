// CPU-only. Load the real packaged GLBs and measure skinned vertices, not screenshots.
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { gait, pedestrian, stepPedestrian, gatePath } from '../src/gait.ts'

// The material maps are irrelevant to joint positions. Keep the original
// skeleton, animation, weights and mesh, without creating a graphics context.
globalThis.self = globalThis
globalThis.createImageBitmap = async () => ({ width: 1, height: 1 })

for (const name of ['hoodie', 'hiker', 'campus-0', 'campus-1', 'campus-2', 'campus-3']) {
  const bytes = await fs.readFile(new URL('../public/life/' + name + '.glb', import.meta.url))
  const { scene, animations } = await new GLTFLoader().parseAsync(new Uint8Array(bytes).buffer, '')
  const actor = new T.Group()
  actor.add(scene)
  actor.updateMatrixWorld(true)
  const mesh = scene.getObjectByProperty('isSkinnedMesh', true)
  const shoe = [],
    vertex = new T.Vector3()
  for (let i = 0; i < mesh.geometry.attributes.position.count; i++) {
    mesh.getVertexPosition(i, vertex)
    if (vertex.y < 0.12 && vertex.x > 0) shoe.push(i)
  }
  assert.ok(shoe.length > 40)
  const pose = gait(scene, animations[0], 0, () => 0)
  const joint = (id) => scene.getObjectByName(id).getWorldPosition(new T.Vector3())
  const angle = (a, b, c) =>
    (joint(b)
      .sub(joint(a))
      .angleTo(joint(c).sub(joint(b))) *
      180) /
    Math.PI
  const samples = []
  for (let i = 0; i <= 100; i++) {
    actor.position.z = i * 0.01233
    pose(0.01, i === 0 ? 0 : 0.01233, 1.233, 0)
    actor.updateMatrixWorld(true)
    samples.push({
      z: joint('foot_L').z,
      hand: joint('hand_L').z - actor.position.z,
      head: joint('head').z - joint('hips').z,
      lead: joint('upperarm_L').z - joint('upperarm_R').z,
      finger: joint('middle_03_L').x - joint('middle_01_L').x,
      knee: angle('thigh_L', 'calf_L', 'foot_L'),
      elbow: angle('upperarm_L', 'forearm_L', 'hand_L'),
      wrist: angle('forearm_L', 'hand_L', 'middle_01_L'),
      sole: Math.min(...shoe.map((index) => mesh.getVertexPosition(index, vertex).y)),
    })
  }
  const plant = samples.slice(10, 41).map((s) => s.z)
  const travel = Math.max(...plant) - Math.min(...plant)
  const bottom = Math.min(...samples.map((s) => s.sole))
  const lift = Math.max(...samples.map((s) => s.sole))
  assert.ok(travel < 0.003, 'sliding foot')
  assert.ok(bottom > -0.006 && lift > 0.05 && lift < 0.12, 'sole clearance')
  assert.ok(Math.min(...samples.map((s) => s.hand)) < -0.06, 'missing back swing')
  const arc = (key) => Math.max(...samples.map((s) => s[key])) - Math.min(...samples.map((s) => s[key]))
  const kneePeak = Math.max(...samples.map((s) => s.knee))
  assert.ok(
    samples.every((s) => s.head > 0.018 && s.head < 0.086),
    'leaning backward or excessively forward',
  )
  assert.ok(samples[0].lead < -0.025 && samples[50].lead > 0.025, 'shoulders not counter-rotating')
  assert.ok(arc('wrist') > 3 && arc('elbow') > 11, 'rigid arm')
  assert.ok(
    samples.every((s) => s.finger < 0),
    'fingers bending away from palm',
  )
  assert.ok(samples[0].knee < 13 && samples[25].knee < 23 && kneePeak > 52 && kneePeak < 70, 'knee travel')
  assert.ok(samples[0].hand < -0.103 && samples[50].hand > 0.2, 'arm and stride out of phase')
  for (let i = 0; i < 120; i++) pose(1 / 60, 0, 0, 0)
  const idle = joint('head')
  for (let i = 0; i < 40; i++) pose(1 / 60, 0, 0, 0)
  assert.ok(joint('head').distanceTo(idle) > 0.001, 'frozen idle')
  const hand = joint('hand_L')
  for (let i = 0; i < 120; i++) pose(0, 0, 0, 0)
  assert.ok(joint('hand_L').distanceTo(hand) < 0.0001, 'reduced-motion drift')
  console.log(name, {
    kneePeak,
    wristArc: arc('wrist'),
    elbowArc: arc('elbow'),
    stanceSlipMm: travel * 1000,
    minClearanceMm: bottom * 1000,
    swingLiftMm: lift * 1000,
  })
}

// Stand in either walking lane or pass through it in both directions. Check
// camera spacing, inter-person spacing and maximum frame displacement.
for (const [speed, z] of [
  [0, -0.93],
  [0, 0.93],
  [1.62, -0.93],
  [1.62, 0.93],
  [5.85, -0.93],
  [5.85, 0.93],
  [6.48, -0.93],
  [6.48, 0.93],
  [10, -0.93],
  [10, 0.93],
  [10, 0],
]) {
  const path = new T.CatmullRomCurve3(
    gatePath.map(([x, z]) => new T.Vector3(x, 0, z)),
    true,
  )
  const people = [16, 34, 61, 85].map((d, i) => pedestrian(path, d, 1.22 + i * 0.052, i))
  const camera = new T.Vector3(-9, 0, z)
  let personal = Infinity,
    pair = Infinity,
    jump = 0
  const clear = (x, z) => Math.abs(z) < 1.84 || x < -15 || x > 27
  for (let j = 0; j < 60 * 155; j++) {
    const t = ((j / 60) * speed) % 88
    if (speed) camera.x = -13.7 + (t > 44 ? 88 - t : t)
    for (const w of people) {
      const previous = w.p.clone()
      stepPedestrian(w, people, camera, 1 / 60, clear)
      jump = Math.max(jump, w.p.distanceTo(previous))
      personal = Math.min(personal, w.p.distanceTo(camera))
    }
    for (const a of people) for (const b of people) if (a !== b) pair = Math.min(pair, a.p.distanceTo(b.p))
  }
  assert.ok(jump < 0.05, 'abrupt change of position')
  assert.ok(pair > 0.87 && personal > 1.02, 'crowding')
  console.log({ speed, z, viewerClearance: personal, walkerClearance: pair, maxFrameTravel: jump })
}

// The far end is visible in this test. The walker should brake, turn and
// return instead of disappearing at the last metre and respawning at zero.
{
  const line = new T.CatmullRomCurve3([new T.Vector3(), new T.Vector3(0, 0, 8)])
  const w = pedestrian(line, 5, 1.25, 4),
    eye = new T.Vector3(6, 0, 6)
  let yaw = 0,
    maxJump = 0
  for (let i = 0; i < 60 * 10; i++) {
    const p = w.p.clone()
    stepPedestrian(w, [w], eye, 1 / 60, () => true)
    yaw = Math.max(yaw, Math.abs(w.yaw))
    maxJump = Math.max(maxJump, p.distanceTo(w.p))
  }
  assert.ok(yaw > 3 && maxJump < 0.03 && w.p.z < 5, 'turnaround')
  const p = w.p.clone()
  for (let i = 0; i < 60; i++) stepPedestrian(w, [w], eye, 0, () => true)
  assert.ok(p.distanceTo(w.p) < 1e-8, 'reduced motion')
}
