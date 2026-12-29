import * as T from 'three/webgpu'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { kit } from './life'
import { gameBall } from './kickingBall'
import { person, sunglasses } from './people'
import { headwear } from './studentActivities'
import { chains } from './streetParts'
import { chair, cookout, cooler, foldout, pennant, shadeTent } from './tailgateKit'
import { cornhole, pickup } from './tailgateGame'
import { level, randomSource } from './site'
import { safeStart } from './resources'

// The Red Lot is the grass south of E 17th. Leave the Fess entrance, parking
// aisle and crossing to the stadium clear. Tent positions vary by game.
// https://iuhoosiers.com/sports/2015/4/1/GEN_2014010174
export const tailgateView = [76.45, -1364.8, 0, -2]
export const atTailgate = (x: number, z: number) => x > 49 && x < 127 && z > -1380 && z < -1338
const bounds: number[][] = []
export const tailgateClear = (x: number, z: number) =>
  !atTailgate(x, z) || !bounds.some(([a, b, w, d]) => Math.abs(x - a) < w && Math.abs(z - b) < d)
const pi = Math.PI
const V = T.Vector3
type Position = [number, number, number]
type Job = 'seated' | 'chat' | 'cook' | 'wave' | 'pitch' | 'west' | 'east'
type Supporter = [...Position, Job]
function pose(rig: T.Object3D, job: Job, id: number) {
  const { hips, pitch, bone, orient, sides } = chains(rig)
  const seated = job === 'seated'
  const h = hips.position.y
  const head = bone('head')
  const neck = bone('neck')
  const handDirs = sides.map(({ hand, side }) =>
    bone('middle_01_' + (side === 1 ? 'L' : 'R'))
      .getWorldPosition(new V())
      .sub(hand.getWorldPosition(new V()))
      .normalize(),
  )
  hips.position.set(0, seated ? 0.591 : h - 0.021, seated ? 0.017 : 0)
  orient(hips, pitch(0.062))
  orient(bone('spine'), pitch(seated ? 0.12 : 0.048))
  orient(bone('chest'), pitch(seated ? 0.161 : 0.06))
  orient(neck, pitch(job === 'cook' ? 0.29 : 0.124))
  orient(head, pitch(job === 'cook' ? 0.57 : 0.06))
  for (const [i, { side: s, arm, leg, hand, foot }] of sides.entries()) {
    leg(
      new V(s * (seated ? 0.156 : 0.118), 0.082, seated ? 0.371 + s * 0.047 : s * 0.079),
      new V(s * 0.15, 0, 1),
    )
    orient(foot, new T.Quaternion().setFromAxisAngle(new V(0, 1, 0), s * 0.15))
    const raised = job === 'wave' && i === 1,
      forward = job === 'cook' || (job === 'chat' && i === id % 2)
    const y = seated ? 0.666 : raised ? h + 0.94 : forward ? h + 0.129 : h - 0.05
    const z = seated ? 0.266 : raised ? 0.21 : forward ? 0.357 : 0.09
    arm(new V(s * (seated ? 0.191 : raised ? 0.325 : 0.239), y, z), new V(s * 0.32, -0.4, -0.96))
    const to = new V(
      -s * 0.14,
      raised ? 1 : forward ? 0.06 : -0.76,
      raised ? 0.18 : forward ? 1 : 0.35,
    ).normalize()
    orient(hand, new T.Quaternion().setFromUnitVectors(handDirs[i], to))
  }
  // Key the exchange in bind space to keep feet planted while the right
  // shoulder winds back. Both catchers use the same clip, half a cycle apart.
  const pair = job === 'west' || job === 'east'
  const passBones = pair
    ? ['upperarm_R', 'forearm_R', 'hand_R', 'upperarm_L', 'forearm_L', 'hand_L'].map(bone)
    : []
  const keys = pair
    ? [
        [0, -0.22, 1.68, 0.46, 0.18, 1.24, 0.22],
        [0.27, 0.12, 1.34, 0.47, 0.22, 1.15, 0.19],
        [1.03, -0.22, 1.06, 0.22, 0.22, 1.11, 0.21],
        [3.35, -0.18, 1.14, 0.18, 0.18, 1.15, 0.23],
        [3.88, -0.146, 1.48, 0.43, 0.146, 1.48, 0.43],
        [4.21, -0.146, 1.26, 0.28, 0.146, 1.26, 0.28],
        [4.84, -0.146, 1.26, 0.28, 0.146, 1.26, 0.28],
        [5.18, -0.315, 1.68, -0.13, 0.154, 1.34, 0.36],
        [5.4, -0.22, 1.68, 0.46, 0.18, 1.24, 0.22],
      ].map(([at, x, y, z, u, v, w]) => {
        for (const [i, { arm, hand, side }] of sides.entries()) {
          arm(i ? new V(x, y, z) : new V(u, v, w), new V(side * 0.72, -0.32, -0.77))
          orient(
            hand,
            new T.Quaternion().setFromUnitVectors(handDirs[i], new V(-side * 0.67, 0, 1).normalize()),
          )
        }
        return { at, q: passBones.map((b) => b.quaternion.clone()) }
      })
    : []
  const gaze = head.quaternion.clone()
  const arm = bone('upperarm_R'),
    wrist = bone('forearm_R')
  const q = arm.quaternion.clone(),
    elbow = wrist.quaternion.clone()
  const face = rig.getObjectByProperty('isSkinnedMesh', true) as T.SkinnedMesh
  return (t: number) => {
    const a = t + id * 1.61
    head.quaternion.copy(gaze)
    head.rotateY(0.16 * Math.sin(a * 1.52) + 0.084 * Math.sin(a * 0.916))
    head.rotateX(Math.sin(a * 2.53) * 0.041)
    if (face.morphTargetInfluences)
      face.morphTargetInfluences[0] = Math.max(0, 1 - Math.abs((a % 3.52) - 0.105) / 0.105)
    arm.quaternion.copy(q)
    wrist.quaternion.copy(elbow)
    if (pair) {
      const phase = (t + (job === 'east' ? 2.7 : 0)) % 5.4
      const i = keys.findIndex((k) => k.at > phase)
      const lo = keys[i - 1],
        hi = keys[i]
      const f = (phase - lo.at) / (hi.at - lo.at)
      for (let j = 0; j < passBones.length; j++) passBones[j].quaternion.slerpQuaternions(lo.q[j], hi.q[j], f)
      head.rotateX(-0.24 * Math.sin(Math.min(1, (phase % 2.7) / 1.18) * pi))
    } else if (job === 'pitch') {
      const phase = t % 4.5
      arm.rotateX(phase < 1 ? 0.82 * Math.cos(pi * phase) : -0.82 * Math.max(0, 2 - phase))
    } else if (job === 'wave') wrist.rotateZ(Math.sin(a * 5.3) * 0.264)
    else wrist.rotateX(Math.sin(a * 2.6) * 0.11)
  }
}

function haze() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const c = canvas.getContext('2d')!
  const g = c.createRadialGradient(64, 64, 1, 64, 64, 64)
  g.addColorStop(0, 'white')
  g.addColorStop(0.6, '#fff5')
  g.addColorStop(1, '#fff0')
  c.fillStyle = g
  c.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(canvas)
}

export function tailgate(root: T.Group, refreshShadows?: () => void) {
  root.name = 'Red Lot · football tailgate'
  bounds.length = 0
  const rng = randomSource(1913)
  const tents = [0, 1, 2].map(shadeTent),
    flags = [pennant(false), pennant(true)]
  const tables = [0, 1].map(foldout),
    grill = cookout(),
    seat = chair(),
    ice = cooler()
  const fans: Supporter[] = [],
    vehicles: Position[] = []
  const plume = haze()
  const smoke: ((t: number) => void)[] = []
  // Reuse each canopy, table, pole, chair, grill and plate of food in one
  // batch per mesh. Split the east and west rows to retain frustum culling.
  const batches = new Map<T.BufferGeometry, T.Mesh[][]>()
  function batch(mesh: T.Mesh) {
    let groups = batches.get(mesh.geometry)
    if (!groups) batches.set(mesh.geometry, (groups = [[], []]))
    groups[mesh.matrixWorld.elements[12] > 87 ? 1 : 0].push(mesh)
  }
  function flush() {
    for (const groups of batches.values())
      for (const items of groups) {
        if (!items.length) continue
        const first = items[0]
        const merged = new T.InstancedMesh(first.geometry, first.material, items.length)
        merged.castShadow = first.castShadow
        merged.receiveShadow = first.receiveShadow
        for (const [index, item] of items.entries()) merged.setMatrixAt(index, item.matrixWorld)
        root.add(merged)
      }
    batches.clear()
  }
  const shadowMaterial = new T.MeshBasicMaterial({
    transparent: true,
    opacity: 0.71,
    map: plume,
    color: 0x13141b,
    depthWrite: false,
  })
  const patch = new T.PlaneGeometry(1, 1).rotateX(-pi / 2)
  function shadow(x: number, z: number, w: number, d: number) {
    const obj = new T.Mesh(patch, shadowMaterial)
    obj.scale.set(w, 1, d)
    obj.position.set(x, level(x, z) + 0.036, z)
    obj.rotation.set(
      (level(x, z - d * 0.4) - level(x, z + d * 0.4)) / (d * 0.8),
      0,
      (level(x + w * 0.4, z) - level(x - w * 0.4, z)) / (w * 0.8),
    )
    obj.updateMatrixWorld()
    batch(obj)
  }
  function place(source: T.Group, x: number, z: number, yaw: number, w = 0, d = 0) {
    const obj = source.clone()
    obj.position.set(x, level(x, z), z)
    if (w > 0 && w < 0.4) {
      obj.rotation.x = (level(x, z - 0.3) - level(x, z + 0.3)) / 0.6
      obj.rotation.z = (level(x + 0.3, z) - level(x - 0.3, z)) / 0.6
    }
    obj.rotateY(yaw)
    obj.updateMatrixWorld()
    for (const child of obj.children) if (child instanceof T.Mesh) batch(child)
    if (w && d) bounds.push([x, z, w + 0.153, d + 0.153])
    return obj
  }
  function social(x: number, z: number, yaw: number, job: Job) {
    fans.push([x, z, yaw, job])
    if (job !== 'seated') bounds.push([x, z, 0.29, 0.29])
    shadow(x, z, 0.92, 1.19)
  }
  function parkAt(x: number, z: number, turn: number) {
    vehicles.push([x, z, turn + (rng() - 0.5) * 0.037])
    bounds.push([x, z, 1.249, 2.583])
    shadow(x, z, 3.38, 6.5)
  }
  function camp(x: number, z: number, s: number, id: number) {
    const yaw = s === 1 ? 0 : pi
    place(tents[id % 3], x, z, yaw)
    for (const d of [-1, 1]) for (const v of [-1, 1]) bounds.push([x + 1.58 * d, z + 1.58 * v, 0.185, 0.185])
    place(tables[id % 2], x, z + s * 0.703, yaw, 0.95, 0.38)
    place(ice, x - 1.14, z - s * 0.718, yaw, 0.345, 0.21)
    place(flags[id % 2].group, x - 1.52, z - s * 1.41, 0)
    shadow(x, z, 3.53, 3.44)
    const grillX = x - 1.382,
      grillZ = z + s * 1.952
    if (id % 3 !== 2) {
      const cook = place(grill, grillX, grillZ, yaw, 0.426, 0.39)
      const column = new T.Group()
      column.position.copy(cook.position)
      column.rotation.copy(cook.rotation)
      root.add(column)
      for (let j = 0; j < 5; j++) {
        const wisp = new T.Sprite(
          new T.SpriteMaterial({ map: plume, color: 0xf5f0eb, transparent: true, depthWrite: false }),
        )
        wisp.material.opacity = 0
        column.add(wisp)
        smoke.push((t) => {
          const k = (t * 0.416 + j * 0.2 + id * 0.356) % 1
          wisp.position.set(
            s * (k * 0.65 + Math.sin(k * 7 + t) * 0.107),
            0.921 + 1.615 * k,
            0.043 * Math.cos(8 * k),
          )
          wisp.scale.setScalar(0.23 + k * 0.87)
          wisp.material.opacity = 0.19 * Math.sin(k * pi)
        })
      }
      if (id % 3 === 0) social(grillX, grillZ + s * 0.728, yaw + pi, 'cook')
    }
    place(seat, x + 0.76, z - 0.579 * s, yaw, 0.31, 0.31)
    if (id % 2 === 0) social(x + 0.76, z - 0.579 * s, yaw, 'seated')
    else social(x - 0.187, z - 0.137 * s, yaw, 'chat')
    social(x + 0.98, z + s * 2.37, -1.76 * s, id % 3 === 1 ? 'wave' : 'chat')
    if (id % 3 !== 0) social(x - 0.185, z + s * 2.47, 1.47 * s, 'chat')
  }
  for (const [i, x] of [54, 62.1, 70.8, 80.69, 90.45, 104.36, 114].entries())
    camp(x, -1372.53 + rng() * 0.82, 1, i)
  for (const [i, x] of [56.63, 67.53, 78.54, 89.12, 100.24, 111.54].entries())
    camp(x, -1351.46 + rng() * 0.71, -1, i + 7)
  // The painted stalls are at a slight angle to E 17th St. Centers below
  // use the surveyed striping in surfaces.bin. Preserve the empty bays
  // before the boards and an unbroken aisle running east from Fess.
  for (const [i, x] of [
    58.56, 64.02, 66.74, 85.82, 88.56, 93.96, 102.13, 104.89, 110.29, 115.77, 118.49,
  ].entries()) {
    parkAt(
      x,
      -1367.22 + (x - 53.14) * 0.056 + (i === 1 ? 0.178 : (rng() - 0.5) * 0.166),
      i % 3 === 0 ? -0.055 : pi - 0.055,
    )
  }
  parkAt(74.16, -1373.29, pi - 0.043)
  for (const [i, x] of [60.46, 63.71, 71.19, 74.67, 82.94, 93.91, 104.78, 115.72].entries()) {
    parkAt(x, -1354.07 + (x - 60.46) * 0.057, i % 4 === 0 ? pi - 0.051 : -0.051)
  }
  social(75.78, -1373.061, 1.03, 'wave')
  social(78.316, -1372.23, -0.893, 'chat')
  social(74.29, -1368.87, -1.73, 'chat')
  social(98.32, -1365.91, pi, 'pitch')
  social(99.48, -1373.1, -0.612, 'chat')
  const ends = [new V(53.61, level(53.61, -1361.11), -1361.11), new V(67.21, level(67.21, -1361.11), -1361.11)]
  social(ends[0].x, ends[0].z, pi / 2, 'west')
  social(ends[1].x, ends[1].z, -pi / 2, 'east')
  const { cover, shadow: spot } = gameBall()
  cover.name = 'Red Lot · playing catch'
  root.add(cover, spot)
  const launch = new V(),
    catchAt = new V()
  function exchange(t: number) {
    const phase = t % 2.7
    const i = Math.floor(t / 2.7) % 2
    const a = ends[i],
      b = ends[1 - i],
      s = i === 0 ? 1 : -1
    launch.set(a.x + s * 0.52, a.y + 1.68, a.z + s * 0.19)
    catchAt.set(b.x - s * 0.5, b.y + 1.48, b.z)
    const f = Math.min(1, phase / 1.18)
    cover.position.lerpVectors(launch, catchAt, f)
    cover.position.y += 6.83 * f * (1 - f)
    if (phase > 1.18) {
      const k = Math.min(1, (phase - 1.18) / 0.33),
        r = Math.min(1, Math.max(0, (phase - 2.14) / 0.34)),
        release = Math.max(0, (phase - 2.48) / 0.22)
      cover.position.set(
        b.x - s * (0.5 - 0.152 * k - 0.41 * r + 0.582 * release),
        b.y + 1.48 - 0.22 * k + 0.42 * r,
        b.z - s * (0.276 * r - 0.086 * release),
      )
    }
    cover.rotation.set(0, 0, -pi / 2 + Math.atan2(s * 6.83 * (1 - 2 * f), 12.6))
    cover.rotateY(f * 32)
    spot.position.set(cover.position.x, level(cover.position.x, cover.position.z) + 0.025, cover.position.z)
    spot.scale.setScalar(0.384 + 0.052 * (cover.position.y - spot.position.y))
    cover.visible = spot.visible =
      crowd.length === fans.length && crowd.every((f) => !f.pass || f.actor.visible)
  }
  flush()
  const toss = cornhole(root)
  const neighbouring = pickup(root, 98.32, -1373.71)

  // Fetch and pose one source mesh per wardrobe. The rig, fixed pose and
  // texture variants are retained across visits, outside the campus walk.
  const loader = new GLTFLoader()
  const crowd: { actor: T.Object3D; pass: boolean; animate: (t: number) => void }[] = []
  const assets = ['white-suv', 'red-sedan-car', 'blue-crossover-suv']
  const fail = (e: unknown) => console.warn('Tailgate model unavailable', e)
  let loaded = false
  function populate() {
    const types = safeStart ? assets.slice(0, 2) : assets
    // One shadow pass when all async uploads have landed, including when
    // a model fails and the others are ready for play.
    let pending = types.length + 2
    const settled = () => {
      if (--pending === 0 && root.visible) refreshShadows?.()
    }
    for (const [i, key] of types.entries())
      loader
        .loadAsync('/life/' + key + '.glb')
        .then(({ scene }) => {
          const box = new T.Box3().setFromObject(scene)
          const ratio = (i === 0 ? 4.8 : 4.52) / (box.max.z - box.min.z)
          const center = box.getCenter(new V())
          scene.scale.setScalar(ratio)
          scene.position.set(-center.x * ratio, -box.min.y * ratio, -center.z * ratio)
          scene.updateMatrixWorld(true)
          const parked: T.Matrix4[] = []
          for (const [j, [x, z, yaw]] of vehicles.entries()) {
            if (j % types.length !== i) continue
            const park = new T.Object3D()
            park.position.set(x, level(x, z) - 0.016, z)
            park.rotation.set(
              (level(x, z - 2) - level(x, z + 2)) / 4,
              0,
              (level(x + 1, z) - level(x - 1, z)) / 2,
            )
            park.rotateY(yaw)
            park.updateMatrix()
            parked.push(park.matrix)
          }
          scene.traverse((o) => {
            if (!(o instanceof T.Mesh)) return
            const group = new T.InstancedMesh(o.geometry, o.material, parked.length)
            group.castShadow = group.receiveShadow = true
            for (const [j, park] of parked.entries()) group.setMatrixAt(j, park.clone().multiply(o.matrixWorld))
            root.add(group)
          })
        })
        .catch(fail)
        .finally(settled)
    for (const [i, key] of (['hoodie', 'hiker'] as const).entries())
      loader
        .loadAsync('/life/' + key + '.glb')
        .then(({ scene }) => {
          const skin = scene.getObjectByProperty('isSkinnedMesh', true) as T.SkinnedMesh
          const style = person(skin,key)
          const uniforms = (i === 1 ? [1, 2] : [0, 1, 2]).slice(0, safeStart ? 1 : 3).map((k) => {
            const m = (skin.material as T.MeshStandardMaterial).clone()
            m.map = kit(key, k, m.map!, style.cloth)
            m.roughnessMap = null
            m.vertexColors = true
            m.roughness = 0.83
            m.normalScale.setScalar(0.37)
            return m
          })
          for (const [j, [x, z, yaw, job]] of fans.entries()) {
            if (j % 2 !== i) continue
            const rig = clone(scene)
            const mesh = rig.getObjectByProperty('isSkinnedMesh', true) as T.SkinnedMesh
            mesh.geometry = style.geometry
            mesh.updateMorphTargets()
            mesh.material = [uniforms[Math.floor(j / 2) % uniforms.length], style.eyes]
            mesh.castShadow = mesh.receiveShadow = true
            if (j % 3 !== 1) headwear(rig, j % 2)
            if (j % 4 === 0 || j % 5 === 3) sunglasses(rig)
            const animate = pose(rig, job, j)
            animate(0)
            const actor = new T.Group()
            actor.add(rig)
            actor.position.set(x, level(x, z), z)
            actor.rotation.y = yaw
            if (!['seated', 'west', 'east'].includes(job)) actor.scale.setScalar(0.946 + rng() * 0.118)
            root.add(actor)
            crowd.push({ actor, animate, pass: job === 'west' || job === 'east' })
          }
        })
        .catch(fail)
        .finally(settled)
  }
  let time = 0
  return (dt: number, camera?: T.PerspectiveCamera) => {
    if (!camera) return
    time += dt
    if (!loaded) {
      loaded = true
      populate()
    }
    toss(camera)
    neighbouring(time)
    if (dt) for (const f of flags) f.tick(time)
    for (const f of smoke) f(time)
    for (const { actor, animate, pass } of crowd) {
      const d = actor.position.distanceToSquared(camera.position)
      actor.visible = d < (safeStart ? 22 : 54) ** 2
      if (actor.visible && (d < 24 ** 2 || pass)) animate(time)
    }
    exchange(time)
  }
}
