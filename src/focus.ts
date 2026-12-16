import * as T from 'three/webgpu'
import { level } from './site'

// Store ranges into the merged vertex arrays. No duplicate vertex buffers.
// First reject whole cells, then individual parts, then test actual triangles.
type Part = { box: T.Box3; start: number; stop: number; p: T.BufferAttribute; transform:T.Matrix4 }
const cells = new Map<number, { box: T.Box3; parts: Part[] }>()
export function indexParts(g: T.BufferGeometry, parts: T.BufferGeometry[],transform:T.Matrix4) {
  let start = 0
  const center = new T.Vector3(),
    v = new T.Vector3()
  for (const part of parts) {
    const stop = start + part.attributes.position.count
    const p = g.attributes.position as T.BufferAttribute
    // Split long runs of vertices, e.g. a complete arch or paving strip,
    // to avoid thousands of unnecessary triangle tests inside its bounds.
    while (start < stop) {
      const end = Math.min(start + 144, stop)
      const box = new T.Box3()
      for (let i = start; i < end; i++) box.expandByPoint(v.fromBufferAttribute(p, i))
      box.applyMatrix4(transform).getCenter(center)
      const key = Math.floor(center.x / 12) + 1024 * Math.floor(center.z / 12)
      let cell = cells.get(key)
      if (!cell) {
        cell = { box: new T.Box3(), parts: [] }
        cells.set(key, cell)
      }
      cell.box.union(box)
      cell.parts.push({ box, start, stop: end, p,transform })
      start = end
    }
  }
}

// Only trace the currently displayed side of a swappable building shell.
const visibility = new WeakMap<T.BufferAttribute,T.Group>()
export function focusGroup(mesh:T.Mesh,group:T.Group){
 visibility.set(mesh.geometry.attributes.position as T.BufferAttribute,group)
}
export function focusRay(scene: T.Scene) {
  const cast = new T.Raycaster(),
    ray = cast.ray,
    center = new T.Vector2()
  const a = new T.Vector3(),
    b = a.clone(),
    c = a.clone(),
    hit = a.clone(),
    direction = a.clone()
  let distance = 0,
    ms = 0,
    last = -Infinity,
    casts = 0,
    triangles = 0
  const hits: T.Intersection[] = []
  function sample(camera: T.PerspectiveCamera, time: number) {
    const moved = camera.position.distanceToSquared(ray.origin)
    const cos = camera.getWorldDirection(direction).dot(ray.direction)
    // Immediate refresh on jumps and large turns, otherwise no more than 8 Hz.
    if (moved < 9 && cos > 0.94 && (time - last < 125 || (time - last < 700 && moved < 0.01 && cos > 0.99995)))
      return distance
    last = time
    const start = performance.now()
    cast.setFromCamera(center, camera)
    let d = camera.far
    casts++
    triangles = 0
    for (const cell of cells.values()) {
      if (!ray.intersectsBox(cell.box)) continue
      for (const { box, start, stop, p,transform } of cell.parts) {
        if (!ray.intersectsBox(box) || visibility.get(p)?.visible===false) continue
        for (let i = start; i < stop; i += 3) {
          triangles++
          if (
            ray.intersectTriangle(
              a.fromBufferAttribute(p, i).applyMatrix4(transform),
              b.fromBufferAttribute(p, i + 1).applyMatrix4(transform),
              c.fromBufferAttribute(p, i + 2).applyMatrix4(transform),
              false,
              hit,
            )
          )
            d = Math.min(d, hit.distanceTo(ray.origin))
        }
      }
    }
    // District meshes appear over several frames. Ignore alpha cards and actors.
    for (const group of scene.children) {
      if (!group.visible || !group.userData.district) continue
      for (const mesh of group.children) {
        if (!mesh.userData.solid || !(mesh instanceof T.Mesh)) continue
        const geo = mesh.geometry
        if (!geo.boundingBox) geo.computeBoundingBox()
        if (!ray.intersectsBox(geo.boundingBox!)) continue
        cast.far = d
        hits.length = 0
        cast.intersectObject(mesh, false, hits)
        if (hits.length) d = hits[0].distance
      }
    }
    // Ground in an as yet unbuilt tile can still be targeted.
    for (let i = 1; i < d; i += 1) {
      ray.at(i, hit)
      if (hit.y <= level(hit.x, hit.z)) {
        d = i
        break
      }
    }
    distance = d < camera.far ? d : 0
    ms = performance.now() - start
    return distance
  }
  return Object.assign(sample, {
    stats: () => ({ casts, triangles, distance: +distance.toFixed(2), ms: +ms.toFixed(3) }),
  })
}

// The bake needs the original vertex order. After attachment, give large
// material batches smaller culling bounds using indices into shared buffers.
export function partition(scene: T.Object3D) {
  const sources = new Map<T.BufferAttribute, T.Mesh>()
  for (const obj of scene.children) {
    if (
      obj instanceof T.Mesh &&
      obj.geometry.attributes.indirect &&
      obj.geometry.attributes.position.count > 42000
    )
      sources.set(obj.geometry.attributes.position, obj)
  }
  type Bin = { count: number; box: T.Box3; parts: Part[] }
  const bins = new Map<T.Mesh, Map<number, Bin>>()
  const center = new T.Vector3()
  for (const cell of cells.values()) {
    for (const part of cell.parts) {
      const parent = sources.get(part.p)
      if (!parent) continue
      part.box.getCenter(center)
      const key = Math.floor((center.x + 12) / 36) + 128 * Math.floor((center.z + 16) / 36)
      let set = bins.get(parent)
      if (!set) {
        set = new Map()
        bins.set(parent, set)
      }
      let bin = set.get(key)
      if (!bin) {
        bin = { count: 0, parts: [], box: new T.Box3() }
        set.set(key, bin)
      }
      bin.parts.push(part)
      bin.count += part.stop - part.start
      bin.box.union(part.box)
    }
  }
  for (const [source, set] of bins) {
    if (set.size < 2) continue
    for (const { count, parts, box } of set.values()) {
      const index = new Uint32Array(count)
      let k = 0
      for (const { start, stop } of parts) for (let j = start; j < stop; j++) index[k++] = j
      const g = new T.BufferGeometry()
      g.setIndex(new T.BufferAttribute(index, 1))
      g.attributes = { ...source.geometry.attributes }
      box.applyMatrix4(scene.matrixWorld.clone().invert())
      g.boundingBox = box
      g.boundingSphere = box.getBoundingSphere(new T.Sphere())
      const obj = new T.Mesh(g, source.material)
      obj.receiveShadow = source.receiveShadow
      obj.castShadow = source.castShadow
      obj.userData.partition = true
      scene.add(obj)
    }
    scene.remove(source)
  }
}
