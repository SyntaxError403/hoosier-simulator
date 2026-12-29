import * as T from 'three/webgpu'
import { level } from './site'
import { carModels, type Parking, type Stall } from './parkingData'
import { patrol } from './patrol'
import { policeKit, policeWhite } from './iupd'
import type { RoadTraffic } from './roadTraffic'
import type { WalkerFactory } from './campusPeople'

type Draw = { mesh: T.InstancedMesh; limit: number }
type Vehicle = { lod: Draw[]; rolling: Draw[]; fit: T.Matrix4 }
type Candidate = { stall: Stall; d: number }

// Keep the painted body colours but vary the finishes of the neutral cars.
const neutrals = [0xffffff, 0xdeddd8, 0x929da9, 0xf1e4d0, 0x545a62, 0x334251, 0xd2d5dd, 0x53564d]
const colors = [0xffffff, 0xdce2ee, 0xc9c3c3, 0x89848a, 0xeeeeee, 0xaba8ac, 0xffefea, 0x757783]

export function parkedCars(
  scene: T.Scene,
  parking: Parking,
  load: (key: (typeof carModels)[number]) => Promise<{ scene: T.Group }>,
  contactGeo: T.BufferGeometry,
  contactMat: T.Material,
  shadows: () => void,
  create: WalkerFactory,
) {
  const root = new T.Group()
  root.name = 'Campus parking'
  scene.add(root)
  const officer = patrol(create, root)
  const batches: Draw[] = []
  const moving: Draw[] = []
  const fleet = new T.Group()
  fleet.name = 'Street traffic'
  root.add(fleet)
  function batch(name: string, geo: T.BufferGeometry, mat: T.Material, limit: number, mobile = false) {
    const mesh = new T.InstancedMesh(geo, mat, limit)
    mesh.name = name
    mesh.frustumCulled = false // The candidate list already uses the current camera.
    mesh.visible = false
    mesh.count = 0
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    const layer = mobile ? fleet : root
    layer.add(mesh)
    const draw = { mesh, limit }
    if (mobile) moving.push(draw)
    else batches.push(draw)
    return draw
  }
  const contact = batch('Tyre contact', contactGeo, contactMat, 470)
  const tyres = batch('Street contact', contactGeo, contactMat, 32, true)
  const models: (Vehicle | undefined)[] = []
  let loading = false
  const previous = new T.Vector3(Infinity, 0, 0),
    forward = new T.Vector3()
  let lastTier = -1
  function populate() {
    loading = true
    carModels.forEach(async (key, id) => {
      try {
        const { scene } = await load(key)
        const source = scene.getObjectByProperty('isMesh', true) as T.Mesh<
          T.BufferGeometry,
          T.MeshStandardMaterial
        >
        const geo = source.geometry
        geo.computeBoundingBox()
        const box = geo.boundingBox!,
          center = box.getCenter(new T.Vector3())
        const fit = new T.Matrix4().makeTranslation(-center.x, -box.min.y, -center.z)
        const unit = 1 / (box.max.z - box.min.z)
        fit.premultiply(new T.Matrix4().makeScale(unit, unit, unit))
        const geometry = [
          geo,
          ...parking.indices[id].map((ids) => {
            const simplified = new T.BufferGeometry()
            for (const [key, attr] of Object.entries(geo.attributes)) simplified.setAttribute(key, attr)
            simplified.setIndex(new T.Uint16BufferAttribute(ids, 1))
            return simplified
          }),
        ]
        const lod = geometry.map((g, k) => {
          const draw = batch(key + ' · ' + k, g, source.material, [16, 72, 216][k])
          draw.mesh.castShadow = k < 2
          draw.mesh.receiveShadow = true
          return draw
        })
        // Moving instances share the parked models' geometry, materials and
        // LODs, but don't invalidate the cached static shadow map every frame.
        const rolling = geometry.map((g, k) => {
          const draw = batch(key + ' · street ' + k, g, source.material, 32, true)
          draw.mesh.receiveShadow = true
          return draw
        })
        models[id] = { lod, fit, rolling }
        lastTier = -1
        shadows()
      } catch (err) {
        console.warn('Parking model unavailable', key, err)
      }
    })
  }
  const sphere = new T.Sphere(new T.Vector3(), 4.2)
  const candidates: Candidate[] = [],
    pool: Candidate[] = []
  const transform = new T.Object3D(),
    tint = new T.Color()
  const m = new T.Matrix4(),
    dir = new T.Vector3()
  function place(
    draw: Draw,
    contact: Draw,
    model: Vehicle,
    x: number,
    z: number,
    fx: number,
    fz: number,
    length: number,
    id: number,
    seed: number,
    paint?: number,
  ) {
    const h = (l: number, w: number) => level(x + l * fx + w * fz, z + l * fz - w * fx)
    const front = h(1.45, 0),
      back = h(-1.45, 0)
    transform.rotation.set(
      Math.atan2(back - front, 2.9),
      Math.atan2(fx, fz),
      Math.atan2(h(0, 0.88) - h(0, -0.88), 1.76),
      'YXZ',
    )
    transform.position.set(x, (front + back) * 0.5 - 0.008, z)
    transform.scale.setScalar(length)
    transform.updateMatrix()
    const mesh = draw.mesh
    mesh.setMatrixAt(mesh.count, m.multiplyMatrices(transform.matrix, model.fit))
    mesh.setColorAt(mesh.count++, tint.setHex(paint ?? (id < 2 ? neutrals : colors)[(seed >>> 6) % 8]))
    transform.scale.set(3.5, 1, length * 1.47)
    transform.position.y += 0.049
    transform.updateMatrix()
    contact.mesh.setMatrixAt(contact.mesh.count++, transform.matrix)
  }
  // IUPD cruisers ride on the white SUV. Two liveries, two unit numbers.
  const cruisers: T.Group[] = []
  function cruiser(i: number, model: Vehicle, length: number) {
    if (!cruisers[i]) {
      cruisers[i] = policeKit(model.lod[0].mesh.geometry, length, ['91', '27'][i])
      fleet.add(cruisers[i])
    }
    return cruisers[i]
  }
  function publish(batches: Draw[]) {
    for (const { mesh } of batches) {
      mesh.visible = mesh.count > 0
      if (!mesh.visible) continue
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
  }
  return (
    cam: T.PerspectiveCamera,
    frustum: T.Frustum,
    tier: number,
    indoors: boolean,
    dt: number,
    cars?: RoadTraffic['active'],
  ) => {
    root.visible = !indoors
    const eye = cam.position
    if (cars && !indoors) {
      if (cars.length && !loading) populate()
      for (const { mesh } of moving) mesh.count = 0
      let units = 0
      for (const c of cars) {
        const model = models[c.model]
        if (!model || tyres.mesh.count >= tyres.limit) continue
        const { x, z } = c.p
        sphere.center.set(x, level(x, z) + 0.86, z)
        if (!frustum.intersectsSphere(sphere)) continue
        const d = eye.distanceToSquared(sphere.center)
        // Keep the two door wraps on their matching source shell.
        const k = d >= [71, 54, 40][tier] ** 2 ? 2 : c.police || d < [24, 18, 13][tier] ** 2 ? 0 : 1
        place(model.rolling[k], tyres, model, x, z, c.dir.x, c.dir.z, c.length, c.model, c.seed,
          c.police ? policeWhite : undefined)
        if (c.police && k < 2 && units < 2) {
          const kit = cruiser(units++, model, c.length)
          kit.matrix.copy(m)
          kit.matrixWorldNeedsUpdate = true
          kit.visible = true
        }
      }
      for (let i = units; i < cruisers.length; i++) cruisers[i].visible = false
      publish(moving)
    }
    cam.getWorldDirection(dir)
    const reuse = tier === lastTier && previous.distanceToSquared(eye) < 0.64 && forward.dot(dir) > 0.9994
    if (indoors || reuse) {
      const issued = officer.walk(candidates, cam, frustum, dt, indoors)
      if (indoors || !issued) return
    }
    lastTier = tier
    previous.copy(eye)
    forward.copy(dir)
    candidates.length = 0
    const reach = [184, 146, 95][tier]
    for (let i = Math.floor((eye.x - reach) / 32); i <= Math.floor((eye.x + reach) / 32); i++)
      for (let j = Math.floor((eye.z - reach) / 32); j <= Math.floor((eye.z + reach) / 32); j++) {
        const row = parking.lots.get(i + 256 * j)
        if (!row) continue
        for (const stall of row) {
          const { x, z } = stall,
            d = (x - eye.x) ** 2 + (z - eye.z) ** 2
          if (d > reach * reach) continue
          if (d > 23 ** 2) {
            sphere.center.set(x, level(x, z) + 0.9, z)
            if (!frustum.intersectsSphere(sphere)) continue
          }
          const n = candidates.length
          const item = pool[n] ?? (pool[n] = { stall, d })
          item.stall = stall
          item.d = d
          candidates.push(item)
        }
      }
    if (!loading && candidates.length) populate()
    candidates.sort((a, b) => a.d - b.d)
    if (!reuse) officer.walk(candidates, cam, frustum, dt, false)
    officer.tickets.count = 0
    for (const { mesh } of batches) mesh.count = 0
    let near = 0,
      mid = 0
    for (const { stall: c, d } of candidates) {
      if (contact.mesh.count >= [460, 320, 148][tier]) break
      const model = models[c.model]
      if (!model) continue
      const k =
        d < [19, 16, 11][tier] ** 2 && near < [16, 11, 6][tier]
          ? 0
          : d < [63, 53, 38][tier] ** 2 && mid < [82, 58, 30][tier]
            ? 1
            : 2
      if (k === 0) near++
      if (k === 1) mid++
      const draw = model.lod[k]
      if (draw.mesh.count >= draw.limit) continue
      const { x, z, fx, fz, length } = c
      place(draw, contact, model, x, z, fx, fz, length, c.model, c.seed)
      if (d < 26 ** 2) officer.notice(c, model.lod[0].mesh.geometry, m)
    }
    officer.tickets.instanceMatrix.needsUpdate = true
    publish(batches)
  }
}
