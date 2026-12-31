import {campusOutfit,schoolBag,campusFabric,type Outfit} from './wardrobe'
import {carModels,carLengths} from './parkingData'
import { phone } from './resources'
import { meadowLife } from './meadowLife'
import { chatter } from './chatter'
import { RoadTraffic } from './roadTraffic'
import type { MapData } from './world'
import type {Vehicle} from './trafficAudio'
import { campusBuses } from './campusBus'
import { millWalks } from './millSite'
import { parkedCars } from './parking'
import { campusGroups, pedestrians } from './campusPeople'
import type { Parking } from './parkingData'
import { footTraffic } from './footTraffic'
import { squirrels } from './squirrels'
import { banners } from './streetBanners'
import { parking } from './kirkwoodSite'
import { readingBenches } from './streetSites'
import { crescentSeats } from './crescent'
import { activity, headwear, type Activity } from './studentActivities'
import { gateX } from './arboretumSite'

import { person, sunglasses,helmetStraps } from './people'
import * as T from 'three/webgpu'
import { bibStyle, drawAeroBib } from './aeroBib'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { chains, parts } from './streetParts'
import { level, clamp, sunPosition, walkable, smooth } from './site'
import { gait, pedestrian, stepPedestrian, gatePath, type Pedestrian } from './gait'

const V = T.Vector3,
  pi = Math.PI,
  tau = pi * 2
type Vec = [number, number, number]

type Tick = (dt: number, cam: T.PerspectiveCamera) => void

// Prefit two-bone chains to the bars and the pedal orbit. The resulting clip
// can be sampled by distance, even when the rider slows near a crossing.
export function fit(rig: T.Object3D) {
  const { hips, bone, sides, pitch, orient, clips } = chains(rig)
  hips.position.set(0, 0.985, -0.135)
  orient(hips, pitch(0.32))
  orient(bone('spine'), pitch(0.62))
  orient(bone('chest'), pitch(0.88))
  orient(bone('neck'), pitch(0.52))
  orient(bone('head'), pitch(0.18))
  for (const { side: s, arm, hand } of sides) {
    arm(new V(s * 0.188, 0.948, 0.462), new V(s * 0.22, 0, -1))
    orient(hand, new T.Quaternion().setFromEuler(new T.Euler(-0.09, -s * 0.97, -s * 0.38)))
  }
  const frames = 48
  for (let i = 0; i < frames; i++) {
    const a = (i * tau) / frames
    for (const { side: s, leg, foot } of sides) {
      leg(
        new V(s * 0.122, 0.39 + s * 0.164 * Math.cos(a), -0.105 + s * 0.164 * Math.sin(a)),
        new V(s * 0.07, 0, 1),
      )
      orient(foot, pitch(0.055 - 0.118 * s * Math.sin(a)))
    }
    clips.forEach((q, b) => q.push(b.quaternion.clone()))
  }
  return (a: number) => {
    const f = (T.MathUtils.euclideanModulo(a, tau) * frames) / tau,
      i = Math.floor(f)
    clips.forEach((q, b) => b.quaternion.slerpQuaternions(q[i], q[(i + 1) % frames], f - i))
  }
}

export function cycle(parent: T.Group, rig: T.Object3D, variant: number) {
  helmetStraps(rig)
  const animate = fit(rig),
    material = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.35, roughness: 0.47 })
  const tire = 0x19191c,
    chrome = 0xc2c6cd,
    tape = 0xf7eede
  const paint = [0xbd182b, 0xefdebb, 0xe5af36][variant % 3]
  const frame = parts(parent, material),
    crank = parts(parent, material)
  const back: Vec = [0, 0.343, -0.407],
    hub: Vec = [0, 0.293, 0],
    seat: Vec = [0, 0.79, -0.134],
    head: Vec = [0, 0.792, 0.396]
  const wheels = [-0.407, 0.593].map((z) => {
    const w = parts(parent, material)
    w.ring(0.327, 0.016, tire)
    w.ring(0.315, 0.007, 0x956037)
    w.ring(0.303, 0.009, chrome)
    w.rail([-0.06, 0, 0], [0.06, 0, 0], 0.016, chrome)
    for (let i = 0; i < 32; i++) {
      const a = (i * tau) / 32
      w.rail([0.032 * (i % 2 ? 1 : -1), 0, 0], [0, 0.301 * Math.cos(a), 0.301 * Math.sin(a)], 0.0011, chrome)
    }
    const o = w.done()
    o.position.set(0, 0.343, z)
    return o
  })
  frame.rail(hub, seat, 0.015, paint)
  frame.rail(seat, head, 0.014, paint)
  frame.rail(hub, [0, 0.66, 0.438], 0.017, paint)
  frame.rail(head, [0, 0.645, 0.444], 0.019, paint)
  frame.rail(seat, [0, 0.897, -0.164], 0.012, chrome)
  frame.add(new T.SphereGeometry(1, 18, 12).scale(0.071, 0.024, 0.133).translate(0, 0.893, -0.14), tire)
  frame.rail(head, [0, 0.909, 0.362], 0.013, chrome)
  frame.rail([0, 0.909, 0.362], [0, 0.909, 0.48], 0.013, chrome)
  frame.rail([-0.197, 0.909, 0.48], [0.197, 0.909, 0.48], 0.013, chrome)
  for (const s of [-1, 1]) {
    const end: Vec = [s * 0.05, 0.343, -0.407]
    frame.rail(seat, end, 0.008, paint)
    frame.rail(hub, end, 0.011, paint)
    frame.rail([s * 0.028, 0.669, 0.436], [s * 0.051, 0.343, 0.593], 0.011, paint)
    const path = new T.CatmullRomCurve3(
      [
        [0.128, 0.909, 0.48],
        [0.19, 0.909, 0.495],
        [0.196, 0.896, 0.55],
        [0.196, 0.827, 0.574],
        [0.196, 0.788, 0.532],
        [0.196, 0.777, 0.42],
      ].map(([x, y, z]) => new V(x * s, y, z)),
    )
    frame.add(new T.TubeGeometry(path, 24, 0.015, 10, false), tape)
    frame.rail([-0.066, 0.343 + s * 0.035, -0.407], [-0.066, 0.293 + s * 0.086, 0], 0.004, tire)
    crank.rail([s * 0.079, 0, 0], [s * 0.112, s * 0.164, 0], 0.011, chrome)
    crank.rail([s * 0.11, s * 0.164, 0], [s * 0.175, s * 0.164, 0], 0.015, tire)
  }
  frame.ring(0.035, 0.009, tire, -0.066, back[1], back[2])
  crank.ring(0.086, 0.01, chrome, -0.066)
  for (let i = 0; i < 5; i++)
    crank.rail(
      [-0.066, 0, 0],
      [-0.066, 0.09 * Math.cos((i * tau) / 5), 0.09 * Math.sin((i * tau) / 5)],
      0.009,
      tire,
    )
  frame.done()
  const axle = crank.done()
  axle.position.set(...hub)
  const rider = rig.getObjectByProperty('isSkinnedMesh',true) as T.SkinnedMesh
  let seconds=variant*.97
  return (distance: number, dt=0) => {
    seconds+=dt
    if(rider?.morphTargetInfluences?.length){
      const t=seconds%(3.97+variant*.17)
      rider.morphTargetInfluences[0]=T.MathUtils.smoothstep(t,0,.07)*(1-T.MathUtils.smoothstep(t,.082,.19))
    }
    const theta = distance / 0.343
    const phase = (theta * 18) / 46
    axle.rotation.x = phase
    wheels.forEach((o) => (o.rotation.x = theta))
    animate(phase)
  }
}

type Asset =
  'cyclist' | 'hoodie' | 'hiker' | 'blue-crossover-suv' | 'silver-sedan-car' | 'red-sedan-car' | 'white-suv'
export function kit(asset: Asset, index: number, map: T.Texture, clothMask: Uint8Array) {
  const cloth =
    asset === 'hoodie'
      ? [
          [169, 23, 43],
          [211, 202, 181],
          [82, 96, 117],
        ]
      : asset === 'hiker'
        ? [
            [24, 111, 127],
            [144, 51, 47],
            [74, 94, 68],
          ]
        : [
            [193, 20, 50],
            [239, 172, 28],
            [26, 77, 173],
          ]
  const color = cloth[index % 3],
    canvas = document.createElement('canvas')
  const size = Math.sqrt(clothMask.length)
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(map.image as CanvasImageSource, 0, 0, size, size)
  const img = ctx.getImageData(0, 0, size, size),
    px = img.data
  for (let i = 0; i < px.length; i += 4) {
    const r = px[i],
      g = px[i + 1],
      b = px[i + 2]
    if (!clothMask[i >> 2]) continue
    const match =
      asset === 'hoodie'
        ? r > 62 && r < 195 && Math.abs(r - g) < 14 && Math.abs(r - b) < 19
        : asset === 'hiker'
          ? g - r > 29 && b - r > 35
          : b - r > 57 && b - g > 38
    if (!match) continue
    const val = asset === 'hoodie' ? r / 136 : asset === 'hiker' ? g / 102 : b / 163
    for (let j = 0; j < 3; j++) px[i + j] = color[j] * val
  }
  ctx.putImageData(img, 0, 0)
  if (asset === 'cyclist') {
    // Align fabric print to this mesh's rotated rear jersey atlas island.
    ctx.scale(size / 1024, size / 1024)
    ctx.translate(455, 631)
    ctx.rotate(1.94)
    ctx.translate(-49, -28)
    drawAeroBib(ctx, 98, 64, bibStyle(index))
  }
  const out = new T.CanvasTexture(canvas)
  out.flipY = false
  out.colorSpace = T.SRGBColorSpace
  out.anisotropy = 4
  return out
}

export function contactTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')!,
    gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  gradient.addColorStop(0, '#14101bdf')
  gradient.addColorStop(0.31, '#17101abb')
  gradient.addColorStop(0.68, '#1c162453')
  gradient.addColorStop(1, '#221d3100')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(canvas)
}

// The plaza uses a cached sun shadow map. Project each nearby moving actor
// onto its own small opacity tile so it can cast a directional shadow without
// forcing all the buildings and leaves to re-render to the map every frame.
export function silhouette(
  actor: T.Group,
  rig: T.Object3D,
  car: boolean,
  bike: boolean,
  length: number,
  scooter = false,
) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')!,
    map = new T.CanvasTexture(canvas)
  const size = car ? 7.6 : 4
  let span = size,
    lastSun = Infinity
  map.generateMipmaps = false
  map.minFilter = T.LinearFilter
  const material = new T.MeshBasicMaterial({
    map,
    color: 0x0a0b11,
    transparent: true,
    depthWrite: false,
    opacity: 0.42,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  })
  const shadow = new T.Mesh(new T.PlaneGeometry(size, size).rotateX(-pi / 2), material)
  actor.add(shadow)
  const names = ['hips', 'head', 'chest', 'neck']
  for (const side of ['_L', '_R'])
    for (const id of ['thigh', 'calf', 'foot', 'toe', 'upperarm', 'forearm', 'hand']) names.push(id + side)
  const bones = names.map((id) => rig.getObjectByName(id))
  const point = new V(), base = new V()
  const project = (p: T.Vector3) => {
    const u = p.x - (p.y * sunPosition[0]) / sunPosition[1],
      v = p.z - (p.y * sunPosition[2]) / sunPosition[1]
    return [u, v]
  }
  let timer = 1
  return (dt: number, distance: number) => {
    shadow.visible = distance < 40 ** 2
    if (!shadow.visible) return
    shadow.position.set(0, 0.023, 0)
    shadow.quaternion.copy(actor.quaternion).invert()
    // Court actors live inside an oriented group. Compare bone and root positions in world space.
    const {x,z} = actor.getWorldPosition(base)
    shadow.rotateZ(Math.atan((level(x + 0.55, z) - level(x - 0.55, z)) / 1.1))
    shadow.rotateX(-Math.atan((level(x, z + 0.55) - level(x, z - 0.55)) / 1.1))
    timer += dt
    if (timer < 1 / 24 && lastSun === sunPosition[0]) return
    if (lastSun !== sunPosition[0]) {
      lastSun = sunPosition[0]
      // Expand the tile for oblique light so evening shadows keep their tips.
      span = Math.max(
        size,
        (car ? 4.5 : 0.95) +
          ((car ? 2.55 : 3.75) * Math.hypot(sunPosition[0], sunPosition[2])) / sunPosition[1],
      )
      shadow.scale.setScalar(span / size)
    }
    timer = 0
    ctx.setTransform(128 / span, 0, 0, 128 / span, 64, 64)
    ctx.clearRect(-span / 2, -span / 2, span, span)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    const line = (a: number[], b: number[], width: number) => {
      ctx.beginPath()
      ctx.lineWidth = width
      ctx.moveTo(a[0], a[1])
      ctx.lineTo(b[0], b[1])
      ctx.stroke()
    }
    const world = (x: number, y: number, z: number) =>
      project(point.set(x, y, z).applyQuaternion(actor.quaternion))
    if (car) {
      line(world(0, 0.33, -length * 0.32), world(0, 0.33, length * 0.32), 2)
      line(world(0, 1.22, -length * 0.24), world(0, 1.22, length * 0.18), 1.83)
    } else {
      actor.updateMatrixWorld(true)
      const pts = bones.map((b) => project(point.setFromMatrixPosition(b!.matrixWorld).sub(base)))
      line(pts[0], pts[2], 0.34)
      line(pts[2], pts[3], 0.28)
      line(pts[3], pts[1], 0.18)
      line(pts[1], pts[1], 0.23)
      line(pts[8], pts[15], 0.14)
      for (const start of [4, 11]) {
        line(pts[start], pts[start + 1], 0.142)
        line(pts[start + 1], pts[start + 2], 0.1)
        line(pts[start + 2], pts[start + 3], 0.095)
        line(pts[start + 4], pts[start + 5], 0.099)
        line(pts[start + 5], pts[start + 6], 0.082)
      }
      if (scooter) {
        line(world(0, 0.119, -0.48), world(0, 0.119, 0.505), 0.17)
        line(world(0, 0.119, 0.505), world(0, 1.146, 0.395), 0.06)
        line(world(-0.27, 1.146, 0.395), world(0.27, 1.146, 0.395), 0.04)
      }
      if (bike) {
        for (const z of [-0.407, 0.593]) {
          let a = world(0, 0.343, z + 0.336)
          for (let j = 1; j <= 24; j++) {
            const b = world(0, 0.343 + 0.336 * Math.sin((j * tau) / 24), z + 0.336 * Math.cos((j * tau) / 24))
            line(a, b, 0.04)
            a = b
          }
          line(world(0, 0.343, z), world(0, 0.294, 0), 0.047)
        }
        line(world(0, 0.343, 0.593), world(0, 0.909, 0.48), 0.043)
        line(world(0, 0.294, 0), world(0, 0.894, -0.146), 0.043)
      }
    }
    map.needsUpdate = true
  }
}

// All clips, materials and textures are loaded independently of the first frame.
// A route is an open passage, or a loop through a plaza and back on a parallel path.
const assets = new Map<string, ReturnType<GLTFLoader['loadAsync']>>()
const kits = new Map<string, T.Texture>()
export function loadAsset(asset:Asset, variant=0) {
  const human=asset==='hoodie'||asset==='hiker'
  const key=human?'campus-'+((asset==='hiker'?1:0)+(Math.abs(variant)%2)*2):asset
  if (!assets.has(key)) {
    const loader = new GLTFLoader()
    const model = loader.loadAsync('/life/'+key+'.glb').catch(error => {
      if (!human) throw error
      console.warn('Falling back to original student', key, error)
      return loader.loadAsync('/life/'+asset+'.glb')
    }).then(gltf => {
      // Downsample each shared map once, before any student or car clones
      // it and before the first GPU upload. GLTF color space stays intact.
      if (phone) gltf.scene.traverse(obj => {
        if (!(obj instanceof T.Mesh)) return
        const materials: T.MeshStandardMaterial[] = Array.isArray(obj.material) ? obj.material : [obj.material]
        for (const m of materials) {
          for (const map of [m.map, m.normalMap, m.roughnessMap, m.metalnessMap, m.aoMap]) {
            const img = map?.image as HTMLImageElement | ImageBitmap | undefined
            const limit = human ? 1024 : 512
            if (!map || !img || Math.max(img.width, img.height) <= limit) continue
            const scale = limit / Math.max(img.width,img.height)
            const canvas = document.createElement('canvas')
            canvas.width = Math.max(1,Math.round(img.width*scale))
            canvas.height = Math.max(1,Math.round(img.height*scale))
            const ctx = canvas.getContext('2d')
            if (!ctx) continue
            ctx.drawImage(img,0,0,canvas.width,canvas.height)
            map.image = canvas
            map.needsUpdate = true
          }
        }
      })
      if(key.startsWith('campus-')) gltf.scene.traverse(o=>{
        if(o instanceof T.SkinnedMesh)o.userData.campusId=Number(key.slice(-1))
      })
      return gltf
    })
    assets.set(key, model)
  }
  return assets.get(key)!
}
export async function studentRig(index:number, outfit?: Outfit){
  const asset=index%2?'hoodie':'hiker'
  const gltf=await loadAsset(asset, Math.floor(index/2))
  const model=clone(gltf.scene)
  dress(model,asset,index,outfit)
  model.traverse(o=>{
    if(o instanceof T.Mesh){o.receiveShadow=true;o.frustumCulled=false}
  })
  return {model,clip:gltf.animations[0]}
}
export function dress(model:T.Object3D,asset:Asset,index:number,outfit?: Outfit){
  model.traverse((m) => {
    if (!(m instanceof T.Mesh)) return
    if (!(m instanceof T.SkinnedMesh)) return
    if ((m.material as T.Material).name === 'Campus portrait') {
      m.geometry=campusOutfit(m.geometry,m.userData.campusId,index,outfit)
      m.material=campusFabric(m.material as T.MeshStandardMaterial)
      m.updateMorphTargets()
      return
    }
    const style = person(m,asset==='hoodie'||asset==='hiker'?asset:'cyclist')
    const mat = (m.material as T.MeshStandardMaterial).clone()
    const key = asset + (asset === 'cyclist' ? index : index % 3)
    if (!kits.has(key)) kits.set(key, kit(asset, index, mat.map!, style.cloth))
    mat.map = kits.get(key)!
    mat.map.name = key
    mat.roughnessMap = null
    mat.roughness = 0.78
    mat.vertexColors = true
    mat.normalScale.setScalar(0.38)
    m.geometry = style.geometry
    m.updateMorphTargets()
    m.material = [mat, style.eyes]
  })
}
export function life(scene: T.Scene, soleHeight: (x: number, z: number) => number, lots?: Parking, shadows = () => {}, data?: MapData) {
  const grouped = new T.Group()
  grouped.name = 'Little 500 practice · Indiana Avenue'
  scene.add(grouped)
  const texture = contactTexture(),
    ticks: Tick[] = []
  const shadowMat = new T.MeshBasicMaterial({
    map: texture,
    color: 0x000000,
    transparent: true,
    depthWrite: false,
    opacity: 0.82,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -3,
  })
  const shadowGeo = new T.PlaneGeometry(1, 1).rotateX(-pi / 2)
  const signs = banners(grouped)
  const wildlife = squirrels(
    grouped,
    shadowMat,
    shadowGeo,
    new URLSearchParams(location.search).has('study') ? 1895 : Math.floor(Math.random() * 2147483647),
  )
  let tier = 0,
    indoors = false
  const people: Pedestrian[] = []
  const resting = new Set<Pedestrian>()
  const waiting: { local: boolean; position: T.Vector3; bounds: T.Box3; start: () => void }[] = []
  const view = new V()
  const pavement = (x: number, z: number) =>
    soleHeight(x, z) + 0.026 * smooth((1.16 - Math.abs(x)) / 0.15) * smooth((1.39 - Math.abs(z)) / 0.15)
  const create = pedestrians(grouped, studentRig, pavement, shadowGeo, shadowMat)
  const classes = campusGroups(create)
  const parkingTick = lots && parkedCars(scene, lots, loadAsset, shadowGeo, shadowMat, shadows, create)
  const traffic: Vehicle[] = []
  const buses=campusBuses(scene,traffic)
  const meadow = meadowLife(scene)
  const network = lots && data?.links?.length ? new RoadTraffic(data, traffic) : undefined
  const frustum = new T.Frustum(),
    matrix = new T.Matrix4()
  function route(
    asset: Asset,
    points: number[][],
    offset: number,
    speed: number,
    index = 0,
    closed = false,
    stop = 0,
    remote = false,
    role?: { kind: Activity; yaw?: number; seat?: number },
  ) {
    const scooter = role?.kind === 'scooter',
      seated = !!role && !scooter
    const bike = asset === 'cyclist',
      student = asset === 'hoodie' || asset === 'hiker',
      car = !student && !bike
    const path = new T.CatmullRomCurve3(
      points.map(([x, z]) => new V(x, 0, z)),
      closed,
    )
    const walker = student && !role ? pedestrian(path, offset, speed, people.length) : undefined
    if (walker) people.push(walker)
    const len = path.getLength()
    let distance = T.MathUtils.euclideanModulo(offset, len),
      halt = 0,
      waited = offset > stop,
      pace = 1
    const start = () => {
      loadAsset(asset, Math.floor(index/2))
        .then((gltf) => {
          const actor = new T.Group(),
            model = clone(gltf.scene),
            contact = new T.Mesh(shadowGeo, shadowMat)
          actor.name = role?.kind ?? asset
          if (remote) actor.userData.footway = true
          actor.visible = false
          actor.add(model, contact)
          grouped.add(actor)
          const scale = student ? [1, 0.97, 1.036][index % 3] : 1
          let animate = (d: number) => {}
          let gesture: ReturnType<typeof activity> | undefined
          let stride: ReturnType<typeof gait> | undefined
          const length = car
            ? carLengths[carModels.findIndex(key=>key===asset)]
            : bike
              ? 1.75
              : scooter
                ? 1.24
                : 0.72
          if (car) {
            const box = new T.Box3().setFromObject(model)
            const ratio = length / (box.max.z - box.min.z)
            model.scale.setScalar(ratio)
            model.position.y = -box.min.y * ratio
          } else {
            dress(model,asset,index)
            if (walker && !role && !bike && !scooter && !phone && walker.id % 5 < 2) schoolBag(model)
            if (bike || (asset === 'hiker' && index % 3 === 0) || (asset === 'hoodie' && index % 3 === 2))
              sunglasses(model)
            if (scooter) headwear(model, index === 1 ? 0 : 2)
            else if (seated && index === 0) headwear(model, 1)
            else if (walker && walker.id % 4 === 1) headwear(model, walker.id % 8 === 1 ? 0 : 1)
            if (role) {
              const [x, z] = points[0]
              const shoes = seated
                ? pavement(x + Math.sin(role.yaw!) * 0.46, z + Math.cos(role.yaw!) * 0.46) - level(x, z)
                : 0
              gesture = activity(actor, model, role.kind, index, role.seat, clamp(shoes, -0.07, 0.1))
            } else if (bike) animate = cycle(actor, model, index)
            else {
              model.scale.setScalar(scale)
              stride = gait(model, gltf.animations[0], walker!.id, pavement)
            }
          }
          actor.traverse((o) => {
            if (o instanceof T.Mesh && o !== contact) {
              o.receiveShadow = true
              o.frustumCulled = false
            }
          })
          contact.position.set(0, 0.027, 0)
          contact.scale.set(car ? 3.16 : bike ? 0.82 : 1.03, 1, car ? length * 1.39 : bike ? 2.35 : 1.2)
          if (bike)
            for (const z of [-0.407, 0.593]) {
              const patch = new T.Mesh(shadowGeo, shadowMat)
              patch.position.set(0, 0.023, z)
              patch.scale.set(0.28, 1, 0.51)
              actor.add(patch)
            }
          if (seated && gesture) {
            const [x, z] = points[0],
              y = level(x, z)
            const pose = gesture,
              shade = silhouette(actor, model, false, false, 0.73)
            actor.position.set(x, y, z)
            actor.rotation.y = role!.yaw!
            contact.position.z = 0.27
            contact.scale.set(1.32, 1, 1.05)
            const bounds = new T.Sphere(new V(x, y + 0.81, z), 1.18)
            ticks.push((dt, cam) => {
              const d = cam.position.distanceToSquared(bounds.center)
              actor.visible = !indoors && d < (tier === 2 ? 27 : 43) ** 2 && frustum.intersectsSphere(bounds)
              if (!actor.visible) return
              pose(dt, 0)
              shade(dt, d)
            })
            return
          }
          if (scooter) contact.scale.set(0.57, 1, 1.62)
          if (car && speed === 0) {
            const center = path.getPointAt(0.5),
              dir = path.getTangentAt(0.5)
            const { x, z } = center
            const lift = Math.abs(z) > 12 ? 0.06 : 0.005
            actor.position.set(x, level(x, z) + lift, z)
            actor.rotation.set(
              -Math.atan2(level(x + dir.x, z) - level(x - dir.x, z), 2),
              Math.atan2(dir.x, dir.z),
              0,
              'YXZ',
            )
            const bounds = new T.Sphere(actor.position, 3.1)
            ticks.push((_dt, cam) => {
              actor.visible =
                cam.position.distanceToSquared(actor.position) < 72 * 72 && frustum.intersectsSphere(bounds)
            })
            return
          }
          const shade = remote ? undefined : silhouette(actor, model, car, bike, length, scooter)
          const p = new V(),
            dir = new V(),
            nextDir = new V(),
            sphere = new T.Sphere(new V(), car ? 3 : 1.65)
          if (walker && stride) {
            const pose = stride
            let travel = 0
            ticks.push((dt, cam) => {
              if (resting.has(walker)) {
                actor.visible = false
                travel = 0
                return
              }
              const { x, z } = walker.p
              travel += walker.travel
              const distanceSquared = (cam.position.x - x) ** 2 + (cam.position.z - z) ** 2
              actor.visible = distanceSquared < (remote ? 60 : 84) ** 2
              if (!actor.visible) return
              const y = pavement(x, z)
              sphere.center.set(x, y + 0.91, z)
              actor.visible = frustum.intersectsSphere(sphere)
              if (!actor.visible) return
              actor.position.set(x, y, z)
              chatter(actor,cam,x,y+1.98,z)
              actor.rotation.set(0, walker.yaw, 0, 'YXZ')
              const u = 0.32 * Math.sin(walker.yaw),
                v = 0.32 * Math.cos(walker.yaw)
              contact.rotation.x = -Math.atan2(pavement(x + u, z + v) - pavement(x - u, z - v), 0.64)
              pose(dt, travel, walker.velocity, walker.turn)
              travel = 0
              shade?.(dt, distanceSquared)
            })
            return
          }
          const roadUser = { p, dir, length, car, speed: 0 }
          traffic.push(roadUser)
          ticks.push((dt, cam) => {
            path.getPointAt(distance / len, p)
            path.getTangentAt(distance / len, dir)
            const dx = cam.position.x - p.x,
              dz = cam.position.z - p.z
            const ahead = dx * dir.x + dz * dir.z,
              beside = dx * dir.z - dz * dir.x
            const yieldToViewer =
              ahead > 0 &&
              ahead < length / 2 + speed * 0.84 &&
              Math.abs(beside) < (car ? 1.42 : bike || scooter ? 0.84 : 0.52)
            if (stop && !waited && distance >= stop - 0.09) {
              halt = 1.45
              waited = true
            }
            let queued = false
            for (const other of traffic) {
              if (other.p === p || other.dir.lengthSq() < 0.5) continue
              const u = other.p.x - p.x,
                v = other.p.z - p.z,
                d = u * dir.x + v * dir.z
              const lane = Math.abs(u * dir.z - v * dir.x)
              if (
                d > 0.01 &&
                d < (length + other.length) / 2 + 0.46 + speed * pace * 0.51 &&
                lane < (car || other.car ? 1.42 : 0.72)
              )
                queued = true
              // Hold at a stop line for a vehicle already crossing from Kirkwood or Indiana.
              if (
                stop &&
                Math.abs(distance - stop) < 1.35 &&
                dir.dot(other.dir) < 0.73 &&
                Math.abs(other.p.x + 28.4) < 4.6 &&
                Math.abs(other.p.z) < 6.15
              )
                queued = true
            }
            const goal =
              yieldToViewer || queued || halt > 0
                ? 0
                : stop && !waited
                  ? clamp((stop - distance) / 6, 0.11, 1)
                  : 1
            pace += clamp(goal - pace, -dt * 1.8, dt * 0.83)
            halt = Math.max(0, halt - dt)
            roadUser.speed = dt > 0 ? speed * pace : 0
            distance += dt * speed * pace
            if (distance >= len) {
              distance -= len
              waited = false
            }
            if (
              (scooter && indoors) ||
              dx * dx + dz * dz > (scooter && tier === 2 ? 40 : remote ? 52 : 72) ** 2
            ) {
              actor.visible = false
              return
            }
            const ground =
              level(p.x, p.z) +
              ((car || scooter) && p.z > -574.63 && p.z < -560.57
                ? 0.038 * smooth(7.6 - Math.abs(p.x - 651.255))
                : 0)
            sphere.center.set(p.x, ground + 0.91, p.z)
            actor.visible =
              frustum.intersectsSphere(sphere) && (closed || (distance > 1.6 && distance < len - 1.6))
            if (!actor.visible) return
            const lift = !remote && Math.abs(p.x) < 1.1 && Math.abs(p.z) < 1.35 ? 0.026 : 0
            actor.position.set(p.x, ground + lift, p.z)
            const rise =
              level(p.x + 0.45 * dir.x, p.z + 0.45 * dir.z) - level(p.x - 0.45 * dir.x, p.z - 0.45 * dir.z)
            // Lean into the upcoming bend, easing upright as the rider slows.
            let roll = 0
            if (scooter) {
              path.getTangentAt(Math.min(1, (distance + 1.5) / len), nextDir)
              roll =
                clamp(((dir.x * nextDir.z - dir.z * nextDir.x) * speed * speed) / (1.5 * 9.81), -0.22, 0.22) *
                pace *
                pace
            }
            actor.rotation.set(
              -Math.atan2(rise, 0.9),
              Math.atan2(dir.x, dir.z),
              bike ? 0.019 * pace * Math.sin((distance * 18) / 46 / 0.343) : roll,
              'YXZ',
            )
            gesture?.(dt, distance, pace)
            animate(distance + index * 1.73)
            shade?.(dt, dx * dx + dz * dz)
          })
        })
        .catch((e) => console.warn('Street model unavailable', asset, e))
    }
    const bounds = new T.Box3().setFromPoints(path.points)
    bounds.min.y = -100
    bounds.max.y = 100
    const position = path.getPointAt(distance / len)
    waiting.push({ position, bounds, start, local: !!role || remote })
    // Ambient walkers can be reassigned without allocating a second rig,
    // material, texture or animation handler for their next district.
    if (!remote || !walker) return
    return {
      points,
      park() {
        resting.add(walker)
        walker.p.set(1e6, 0, 1e6)
        bounds.setFromCenterAndSize(walker.p, new V(1, 1, 1))
      },
      move(points: number[][], offset: number) {
        const curve = new T.CatmullRomCurve3(points.map(([u, v]) => new V(u, 0, v)))
        Object.assign(walker, pedestrian(curve, offset, speed, walker.id))
        position.copy(walker.p)
        bounds.setFromPoints(curve.points)
        bounds.min.y = -100
        bounds.max.y = 100
        this.points = points
        resting.delete(walker)
      },
      walker,
    }
  }

  // Keep two unevenly spaced streams through the central opening, with
  // broad corners beyond the beds and different natural walking speeds.
  const path = gatePath
  for(const [i,points] of millWalks.entries()){
    for(const [j,offset] of [[0,[43,19,5,13,24][i]],[1,[56,30,11,32,53][i]]]){
      route(j?'hoodie':'hiker',points,offset,1.12+.08*((i+j)%4),i*2+j)
    }
  }
  route('hiker', path, 16, 1.22, 0, true)
  route('hoodie', path, 34, 1.272, 1, true)
  route('hoodie', path, 61, 1.324, 0, true)
  route('hiker', path, 85, 1.376, 2, true)
  route(
    'hoodie',
    [
      [-21.43, -60],
      [-21.43, -20],
      [-21.43, 15],
      [-21.43, 60],
    ],
    52,
    1.34,
    2,
  )
  route(
    'hiker',
    [
      [-22.24, 61],
      [-22.24, -62],
    ],
    52,
    1.18,
    1,
  )
  route(
    'hoodie',
    [
      [-132, -8],
      [-70, -8.94],
      [-42, -7.95],
      [-35.9, -7.65],
      [-35.5, -13],
      [-35.5, -62],
    ],
    51,
    1.28,
    0,
  )
  route(
    'hiker',
    [
      [-36.5, -64],
      [-36.5, -13],
      [-37, -7.35],
      [-47, -7.22],
      [-55, -7.33],
      [-70, -8.32],
      [-83, -7.28],
      [-132, -7.2],
    ],
    78,
    1.37,
    2,
  )
  route(
    'hoodie',
    [
      [-132, 8.17],
      [-66, 8.17],
      [-40, 8.15],
      [-35.6, 8.23],
      [-35.5, 16],
      [-35.5, 63],
    ],
    65,
    1.4,
    1,
  )

  if (!network) {
    // Northbound Indiana Avenue, three-way stop at the south crosswalk.
    route(
      'silver-sedan-car',
      [
        [-26.56, 72],
        [-26.56, -72],
      ],
      52,
      6.7,
      0,
      false,
      61.8,
    )
    route(
      'blue-crossover-suv',
      [
        [-26.56, 72],
        [-26.56, -72],
      ],
      113,
      6.7,
      0,
      false,
      61.8,
    )
    route(
      'white-suv',
      [
        [-30.82, 72],
        [-30.82, -72],
      ],
      17,
      5.8,
      0,
      false,
      61.6,
    )
    route(
      'red-sedan-car',
      [
        [-30.82, 72],
        [-30.82, -72],
      ],
      84,
      5.8,
      0,
      false,
      61.6,
    )
  }
  const parked: Asset[] = ['silver-sedan-car', 'white-suv', 'blue-crossover-suv', 'red-sedan-car']
  for (const [i, [x, z, yaw]] of parking.entries()) {
    const d = yaw === 90 ? 3 : -3
    route(
      parked[i % parked.length],
      [
        [x - d, z],
        [x + d, z],
      ],
      3,
      0,
    )
  }
  // Pairs approach from Kirkwood and turn north, single file. Distances are
  // measured along the path and clipped to a slow roll at the intersection.
  const practice = [
    [-145, 1.31],
    [-78, 1.31],
    [-43, 2.58],
    [-34, 2.58],
    [-30.6, 1],
    [-28.57, -4],
    [-28.57, -16],
    [-28.57, -70],
  ]
  route('cyclist', practice, 93, 5.1, 0, false, 109)
  route('cyclist', practice, 88, 5.1, 1, false, 109)
  route(
    'cyclist',
    [
      [-24.42, 70],
      [-24.42, -70],
    ],
    65,
    4.63,
    2,
    false,
    61,
  )

  // Keep pedestrians in the two open bays and off the central planter.
  const eastWalk = [
    [689, -558.4],
    [666, -558.4],
    [659, -557.8],
    [655.8, -554.6],
    [653.03, -547],
    [653, -541.4],
    [653.16, -538.2],
    [656.94, -530.39],
    [663.03, -524.78],
    [671.85, -518.88],
  ]
  route('hiker', eastWalk, 35.6, 1.28, 2)
  route('hoodie', eastWalk, 38.7, 1.34, 1)
  route(
    'hoodie',
    [
      [644.78, -513.51],
      [646.03, -527.86],
      [649.45, -537.2],
      [649.45, -543.3],
      [648.69, -551.36],
      [644.8, -557.93],
      [619, -558.4],
    ],
    28.2,
    1.36,
    0,
  )
  route(
    'hiker',
    [
      [634, -574.75],
      [651, -575.6],
      [666, -575.16],
      [711, -574.82],
      [767, -575],
      [782, -576],
    ],
    53,
    1.31,
    1,
  )
  route(
    'hoodie',
    [
      [790, -575.3],
      [761, -574.8],
      [722, -575.1],
      [685, -574.65],
      [663, -575.6],
    ],
    36,
    1.26,
    0,
  )
  if (!network) {
    route(
      'silver-sedan-car',
      [
        [534, -563.2],
        [648, -563.77],
        [763, -562.64],
        [873, -562.91],
      ],
      66,
      7.19,
    )
    route(
      'blue-crossover-suv',
      [
        [884, -570.83],
        [770, -571.13],
        [721, -570.49],
        [594, -568.85],
        [522, -568.23],
      ],
      97,
      8.2,
    )
  }
  // The scooter lanes use the street, clear of parked cars, sidewalk
  // furniture and the flower beds. Share the stop and queue logic with bikes.
  scooterRoute(
    'hoodie',
    [
      [-34.5, -1.29],
      [-60, -1.32],
      [-125, -1.3],
      [-205, -1.36],
    ],
    12.33,
    4.3,
    0,
  )
  scooterRoute(
    'hiker',
    [
      [-35, -1.26],
      [-122, -1.32],
      [-204, -1.26],
    ],
    82,
    4.15,
    2,
  )
  scooterRoute(
    'hiker',
    [
      [-209, 1.24],
      [-98, 1.29],
      [-46, 1.24],
      [-35, 1.3],
      [-32, -0.4],
      [-29.75, -7.3],
      [-29.75, -78],
    ],
    116,
    4.51,
    1,
    172,
  )
  scooterRoute(
    'hoodie',
    [
      [-24.33, 85],
      [-24.33, -89],
    ],
    56,
    4.15,
    1,
    76,
  )
  scooterRoute(
    'hiker',
    [
      [550, -562],
      [722, -561.97],
      [863, -562.1],
    ],
    82,
    4.3,
    0,
  )
  scooterRoute(
    'hoodie',
    [
      [871, -572.25],
      [734, -572.25],
      [551, -572.22],
    ],
    117,
    4.55,
    2,
  )
  function scooterRoute(
    model: 'hoodie' | 'hiker',
    points: number[][],
    start: number,
    speed: number,
    color: number,
    stop = 0,
  ) {
    route(model, points, start, speed, color, false, stop, false, { kind: 'scooter' })
  }
  const seating = [
    ...readingBenches.filter((_,i)=>i%2===0),
    ...crescentSeats().filter((_, i) => i % 3 === 0),
    [gateX - 2.51, -533.98, Math.PI / 2, 0.533],
    [gateX + 2.51, -533.98, -Math.PI / 2, 0.533],
    [97.617, -167.644, Math.PI, 0.49],
    [198.72, 8.47, 0, 0.49],
    [-662.629, -28.207, Math.PI / 2, 0.49],
  ]
  seating.forEach(([x, z, yaw, seat], i) => {
    route(
      i % 3 === 1 ? 'hiker' : 'hoodie',
      [
        [x, z],
        [x + 0.01, z],
      ],
      0,
      0,
      [0, 1, 2, 1, 2, 1, 0, 2][i % 8],
      false,
      0,
      false,
      { kind: i % 2 ? 'book' : 'laptop', yaw, seat },
    )
  })

  // Stagger the two sides of Kirkwood and the side walks at the Gates.
  route(
    'hoodie',
    [
      [-195, -7.18],
      [-150, -7.17],
      [-108, -7.55],
      [-84, -7.4],
      [-73, -7.98],
    ],
    43,
    1.34,
    1,
  )
  route(
    'hiker',
    [
      [-80, 7.14],
      [-111, 7.12],
      [-145, 6.75],
      [-196, 6.93],
    ],
    70,
    1.25,
    0,
  )
  route(
    'hoodie',
    [
      [-194, 7.81],
      [-130, 7.74],
      [-88, 7.9],
      [-71, 7.56],
    ],
    29,
    1.17,
    2,
  )
  route(
    'hiker',
    [
      [-38.7, 7.17],
      [-54, 7.34],
      [-64, 7.91],
      [-80, 7.28],
      [-99, 7.17],
    ],
    6,
    1.22,
    1,
  )
  route(
    'hoodie',
    [
      [-17.58, -6.36],
      [-5.5, -6.29],
      [8, -6.12],
      [25, -6.33],
      [28, -9],
      [28, -25],
    ],
    8,
    1.21,
    2,
  )
  route(
    'hiker',
    [
      [29, 6.24],
      [14, 6.46],
      [-3, 6.2],
      [-18, 6.14],
    ],
    18,
    1.28,
    1,
  )
  route('hoodie', gatePath, 47, 1.305, 2, true)
  route('hiker', gatePath, 99, 1.245, 1, true)
  // Traversals on the Union bridge and library landings use the same
  // walking surface as the player, including the elevated bridge deck.
  route(
    'hoodie',
    [
      [206.2, -193],
      [206.2, -178],
      [206.2, -172.6],
    ],
    6.8,
    1.27,
    0,
  )
  route(
    'hiker',
    [
      [207.37, -172.4],
      [207.37, -189],
      [207.37, -193],
    ],
    8.7,
    1.33,
    0,
  )
  route(
    'hoodie',
    [
      [821, -449.47],
      [843, -449.47],
      [870, -449.47],
    ],
    22.6,
    1.34,
    1,
  )
  route(
    'hiker',
    [
      [871, -448.62],
      [851, -448.62],
      [832, -448.62],
    ],
    22.4,
    1.28,
    1,
  )
  route(
    'hoodie',
    [
      [845.3, -440.9],
      [846.13, -432.43],
      [848.14, -422.4],
    ],
    3.71,
    1.31,
    0,
  )
  const nearby = footTraffic()
  const pool: NonNullable<ReturnType<typeof route>>[] = []
  const updateLife = (dt: number, cam: T.PerspectiveCamera, quality = 0, interior = false) => {
    tier = quality
    indoors = interior
    const paths = nearby(cam.position.x, cam.position.z, indoors ? 0 : [15, 11, 5][tier])
    if (paths) {
      const active = classes.assign(paths, cam.position.x, cam.position.z, tier).slice(0, [11, 8, 4][tier])
      for (const member of pool) if (!active.some((p) => p.p === member.points)) member.park()
      for (const { p } of active) {
        if (pool.some((m) => m.points === p && !resting.has(m.walker))) continue
        const available = pool.find((m) => resting.has(m.walker))
        const id = available ? pool.indexOf(available) : pool.length
        const offset = 4 + ((id * 7) % 9)
        if (available) available.move(p, offset)
        else
          pool.push(route(id % 2 ? 'hoodie' : 'hiker', p, offset, 1.17 + 0.074 * (id % 5), id, false, 0, true)!)
      }
    }
    cam.updateMatrixWorld()
    frustum.setFromProjectionMatrix(
      matrix.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse),
      cam.coordinateSystem,
    )
    meadow(dt,cam,tier,indoors)
    signs(dt, cam, frustum, indoors ? 32 : tier === 2 ? 54 : 92)
    wildlife(dt, cam, frustum, indoors ? 0 : tier === 2 ? 14 : 25)
    // Wide turns should reveal the street in stages, with the nearest
    // people already in view and distant routes still just paths.
    if (waiting.length) {
      cam.getWorldDirection(view)
      let best = Infinity,
        choice = -1
      for (let i = 0; i < waiting.length; i++) {
        const job = waiting[i],
          distance = job.bounds.distanceToPoint(cam.position)
        if (job.local ? indoors || distance > (tier === 2 ? 45 : 72) : distance > 96) continue
        const x = job.position.x - cam.position.x,
          z = job.position.z - cam.position.z
        const score =
          Math.hypot(x, z) - 0.68 * (view.x * x + view.z * z) + 0.83 * Math.abs(x * view.z - z * view.x)
        if (score < best) {
          best = score
          choice = i
        }
      }
      if (choice >= 0) waiting.splice(choice, 1)[0].start()
    }
    for (const w of people) if (!resting.has(w)) stepPedestrian(w, people, cam.position, dt, walkable)
    classes.tick(dt,cam.position,frustum,people)
    buses(dt,cam,indoors)
    for (const update of ticks) update(dt, cam)
    network?.update(dt,cam.position,tier,indoors)
    parkingTick?.(cam, frustum, tier, indoors, dt, network?.active)
    return traffic
  }
  updateLife.clearTraffic = (eye: T.Vector3) => {
    network?.clearTraffic()
    buses.clearTraffic(eye)
  }
  return updateLife
}
