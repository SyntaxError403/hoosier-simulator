import * as T from 'three/webgpu'
import type { HousingSite } from './housingSite'
import { cell, districts, treeSite } from './world'
import { level } from './site'
import { parties } from './eventSites'
import { studentRig, contactTexture } from './life'
import { chains } from './streetParts'
import { animateFounder } from './innovatesFounders'

type Activity = 'catch' | 'study' | 'chat' | 'frisbee'
const activities: Activity[] = ['catch', 'study', 'chat', 'frisbee']

// Sample across the lawn parallel to the facade, keeping the central approach open.
export function planYards(sites: HousingSite[]) {
  const spots: { name: string; x: number; z: number; yaw: number; activity: Activity; r: number }[] = []
  for (const h of sites) {
    if (!h.entry) continue
    const [a, b] = h.entry
    const yaw = Math.atan2(h.view[0] - a, h.view[1] - b),
      s = Math.sin(yaw),
      c = Math.cos(yaw)
    const id = spots.length
    const preferred = activities[id % activities.length]
    function find(activity: Activity, relaxed = false) {
      const r = activity === 'chat' ? 1.3 : activity === 'study' ? 1.65 : 3.25
      for (const depth of [9, 12, 7, 15, 18, 5, 21])
        for (const offset of [r + 3.8, r + 6, r + 2.3, r + 9, r + 12])
          for (const side of [1, -1]) {
            const u = side * (id % 2 ? 1 : -1) * offset
            const x = a + c * u + s * depth,
              z = b - s * u + c * depth
            if (
              parties.some((p) => Math.hypot(x - p.x, z - p.z) < r + 5.7) ||
              spots.some((p) => Math.hypot(x - p.x, z - p.z) < r + p.r + 1)
            )
              continue
            let ok = true
            for (let i = -2; i <= 2 && ok; i++)
              for (const j of [0, -0.85, 0.85]) {
                const px = x + (c * i * r) / 2 + s * j,
                  pz = z - (s * i * r) / 2 + c * j
                if (
                  !treeSite(px, pz, relaxed ? 0 : 0.55) ||
                  Math.abs(level(px, pz) - level(x, z)) > (activity === 'study' ? 0.11 : 0.7)
                ) {
                  ok = false
                  break
                }
              }
            if (ok) return { name: h.name, x, z, yaw, activity, r }
          }
    }
    const spot = find(preferred) ?? find('chat', true)
    if (!spot) {
      console.warn('No open lawn at', h.name)
      continue
    }
    spots.push(spot)
    const radius = spot.r + 1.4
    const ids = new Set<number>()
    for (const dx of [-radius, radius])
      for (const dz of [-radius, radius]) ids.add(cell(spot.x + dx, spot.z + dz))
    for (const id of ids) {
      const district = districts.get(id)
      if (district) (district.yards ??= []).push([spot.x, spot.z, radius])
    }
  }
  return spots
}

// Bake two arm positions on the unparented rig, then blend in local space.
// The receiving player reaches forward before the ball arrives.
function receiver(model: T.Object3D, index: number, phase: (time: number) => number) {
  const { sides, bone, orient, pitch } = chains(model)
  const head = bone('head'),
    rest = head.quaternion.clone()
  const arms = sides.map(({ side, arm, hand }) => {
    const suffix = side > 0 ? '_L' : '_R'
    const joints = [bone('upperarm' + suffix), bone('forearm' + suffix), hand]
    const poses = [0, 1].map((k) => {
      arm(
        new T.Vector3(side * (0.26 - 0.12 * k), 0.94 + 0.26 * k, 0.15 + 0.26 * k),
        new T.Vector3(side * 0.42, -0.86, -0.64),
      )
      orient(hand, pitch(-0.1))
      return joints.map((j) => j.quaternion.clone())
    })
    return (weight: number) =>
      joints.forEach((j, i) => j.quaternion.slerpQuaternions(poses[0][i], poses[1][i], weight))
  })
  return (t: number) => {
    const distance = Math.abs(1 - Math.abs(phase(t) - 1) - index)
    const weight = 1 - T.MathUtils.smoothstep(distance, 0.14, 0.58)
    for (const move of arms) move(weight)
    head.quaternion.copy(rest)
    head.rotateX(-0.28 * Math.sin(distance * Math.PI))
  }
}

export function greekLife(scene: T.Scene, sites: HousingSite[]) {
  const patch = new T.PlaneGeometry(1.15, 0.84).rotateX(-Math.PI / 2)
  const shade = new T.MeshBasicMaterial({
    map: contactTexture(),
    transparent: true,
    depthWrite: false,
    opacity: 0.74,
  })
  const ball = new T.SphereGeometry(0.135, 16, 10),
    disc = new T.CylinderGeometry(0.145, 0.145, 0.032, 24)
  const leather = new T.MeshStandardMaterial({ color: 0xae522a }),
    white = new T.MeshStandardMaterial({ color: 0xfffaf4 })
  const cube = new T.BoxGeometry()
  const cedar = new T.MeshStandardMaterial({ color: 0xac7647 }),
    steel = new T.MeshStandardMaterial({ color: 0x253034 }),
    screen = new T.MeshBasicMaterial({ color: 0x81bbcf })
  const yards = planYards(sites).map(({ name, x, z, yaw, activity, r }, id) => {
    const root = new T.Group()
    root.name = 'Greek life · ' + name + ' · ' + activity
    root.position.set(x, level(x, z), z)
    root.rotation.y = yaw
    root.visible = false
    scene.add(root)
    const bounds = new T.Sphere(root.position.clone().add(new T.Vector3(0, 1, 0)), r + 1)
    const height = (u: number, v: number) =>
      level(x + Math.cos(yaw) * u + Math.sin(yaw) * v, z - Math.sin(yaw) * u + Math.cos(yaw) * v) -
      root.position.y
    const ticks: ((t: number) => void)[] = []
    const phase = (t: number) => (t * (activity === 'catch' ? 0.55 : 0.42) + id) % 2
    function actor(u: number, v: number, angle: number, pose: 'pitch' | 'keyboard' | 'talk', index: number) {
      const person = new T.Group()
      person.position.set(u, pose === 'pitch' ? height(u, v) : 0, v)
      person.rotation.y = angle
      root.add(person)
      const shadow = new T.Mesh(patch, shade)
      shadow.position.y = 0.035
      person.add(shadow)
      const seed = id * 5 + index
      studentRig(seed % 12)
        .then(({ model }) => {
          const move =
            activity === 'catch' || activity === 'frisbee'
              ? receiver(model, index, phase)
              : animateFounder(model, pose, seed)
          move(0)
          person.add(model)
          ticks.push(move)
        })
        .catch((e) => console.warn('Student unavailable', name, e))
    }
    function setup() {
      if (activity === 'chat') {
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI * 2) / 3 + 0.34
          actor(Math.sin(a) * 0.86, Math.cos(a) * 0.86, a + Math.PI, 'pitch', i)
        }
      } else if (activity === 'study') {
        function box(mat: T.Material, u: number, y: number, v: number, w: number, h: number, d: number) {
          const mesh = new T.Mesh(cube, mat)
          mesh.position.set(u, y, v)
          mesh.scale.set(w, h, d)
          root.add(mesh)
          return mesh
        }
        for (let i = -2; i <= 2; i++) box(cedar, 0, 0.738, i * 0.165, 2.32, 0.075, 0.156)
        for (const k of [-1, 1]) {
          box(cedar, 0, 0.444, k * 0.73, 2.32, 0.07, 0.32)
          for (const a of [-1, 1]) box(steel, a * 0.87, 0.17, k * 0.73, 0.08, 0.5, 0.08)
          box(steel, k * 0.87, 0.3, 0, 0.1, 0.8, 0.16)
          box(steel, k * 0.87, 0.387, 0, 0.09, 0.08, 1.67)
          actor(-0.5, k * 0.73, k > 0 ? Math.PI : 0, 'keyboard', k + 1)
          actor(0.5, k * 0.73, k > 0 ? Math.PI : 0, 'talk', k + 2)
          box(steel, -0.5, 0.79, k * 0.257, 0.36, 0.024, 0.242)
          box(steel, -0.5, 0.91, k * 0.125, 0.36, 0.24, 0.017).rotation.x = -k * 0.14
          box(screen, -0.5, 0.91, k * 0.137, 0.328, 0.207, 0.012).rotation.x = -k * 0.14
          box(white, 0.5, 0.79, k * 0.255, 0.235, 0.025, 0.29).rotation.y = 0.18 * k
        }
      } else {
        actor(-2.85, 0, Math.PI / 2, 'pitch', 0)
        actor(2.85, 0, -Math.PI / 2, 'pitch', 1)
        const football = activity === 'catch'
        const prop = new T.Mesh(football ? ball : disc, football ? leather : white)
        if (football) prop.scale.set(1.2, 0.68, 0.68)
        root.add(prop)
        const left = height(-2.85, 0),
          right = height(2.85, 0)
        ticks.push((t) => {
          const f = T.MathUtils.clamp((1 - Math.abs(phase(t) - 1) - 0.13) / 0.74, 0, 1)
          prop.position.set(
            4.74 * (f - 0.5),
            1.17 + left * (1 - f) + right * f + (football ? 5.8 : 1.35) * f * (1 - f),
            0,
          )
          prop.rotation.x = football ? t * 11 : 0.16 * Math.sin(t * 4)
          prop.rotation.z = football ? 0.6 * (1 - 2 * f) : 0.14
        })
      }
    }
    return { root, bounds, setup, ticks, started: false }
  })
  const frustum = new T.Frustum(),
    matrix = new T.Matrix4()
  let time = 0
  return (dt: number, camera: T.PerspectiveCamera, tier: number) => {
    time += dt
    frustum.setFromProjectionMatrix(
      matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
      camera.coordinateSystem,
    )
    for (const y of yards) {
      y.root.visible =
        camera.position.distanceToSquared(y.root.position) < (tier === 2 ? 52 : 82) ** 2 &&
        frustum.intersectsSphere(y.bounds)
      if (!y.root.visible) continue
      if (!y.started) {
        y.started = true
        y.setup()
      }
      for (const tick of y.ticks) tick(time)
    }
  }
}
