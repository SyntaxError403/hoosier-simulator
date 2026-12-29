import * as T from 'three/webgpu'

export type Tile = {
  i: number
  j: number
  id: number
  distance: number
  rank: number
  onRay: boolean
  focus: boolean
}

// Scratch space belongs to a single viewer. The render camera has not necessarily
// been through renderer.render yet when the player turns or changes destination.
export function tilePlanner(size: number, capacity: number, overhangs?: ReadonlyMap<number, T.Box2>) {
  const forward = new T.Vector3(),
    frustum = new T.Frustum(),
    projection = new T.Matrix4()
  const area = new T.Box3(),
    ray = new T.Ray(),
    nearest = new T.Vector3()
  const candidates: Tile[] = []
  const pool: Tile[] = []
  const half = size / 2
  const priority = (a: Tile, b: Tile) => a.rank - b.rank || a.id - b.id
  return (camera: T.PerspectiveCamera, focusDistance?: number, ground?: number) => {
    camera.getWorldDirection(forward)
    ray.origin.setFromMatrixPosition(camera.matrixWorld)
    ray.direction.copy(forward)
    const { x, y, z } = ray.origin
    projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(projection, camera.coordinateSystem)
    // A balloon or high landing can be well over 33 m above the terrain.
    // Include ground below the viewer in the frustum and center-ray tests.
    const bottom = Math.min(y, ground ?? y) - 33
    const reach = Math.min(356, camera.far)
    const hit = focusDistance && focusDistance > 0 && focusDistance < reach ? focusDistance : 0
    const focusI = Math.floor((x + forward.x * hit) / size)
    const focusJ = Math.floor((z + forward.z * hit) / size)
    const across = Math.max(0.001, Math.hypot(forward.x, forward.z))
    const i0 = Math.floor(x / size),
      j0 = Math.floor(z / size)
    const radius = Math.ceil((reach + 15) / size) + (overhangs?.size ? 1 : 0)
    candidates.length = 0
    for (let i = i0 - radius; i <= i0 + radius; i++)
      for (let j = j0 - radius; j <= j0 + radius; j++) {
        const u = i * size,
          v = j * size
        const dx = u + half - x,
          dz = v + half - z
        const extra = overhangs?.get(i + j * 128)
        const west = extra?.min.x ?? u,
          east = extra?.max.x ?? u + size
        const north = extra?.min.y ?? v,
          south = extra?.max.y ?? v + size
        const distance = Math.hypot(Math.max(0, west - x, x - east), Math.max(0, north - z, z - south))
        if (distance > reach) continue
        // Include adjacent shadow casters and buildings whose footprint extends
        // past their centroid tile. The frustum includes the actual pitch and FOV.
        area.min.set(west - 13, bottom, north - 13)
        area.max.set(east + 13, y + 76, south + 13)
        const adjacent = distance < 45
        if (!adjacent && !frustum.intersectsBox(area)) continue
        area.min.set(west, bottom, north)
        area.max.set(east, y + 76, south)
        const onRay = ray.intersectBox(area, nearest) !== null && nearest.distanceTo(ray.origin) <= reach
        const focus = hit > 0 && i === focusI && j === focusJ
        const underfoot = i === i0 && j === j0
        const depth = (forward.x * dx + forward.z * dz) / across
        const offAxis = Math.abs(forward.x * dz - forward.z * dx) / across
        // Occlusion is a hint, never a visibility test. A point hit tells us
        // nothing about what is visible around its edges.
        const obstructed = hit > 0 && distance > hit + 16 && onRay
        const tier = underfoot ? 0 : focus ? 1 : adjacent ? 2 : onRay && !obstructed ? 3 : 4
        const rank = tier * 1000 + distance + 0.65 * offAxis - 0.27 * depth + (obstructed ? 108 : 0)
        const k = candidates.length
        const tile = pool[k] ?? (pool[k] = { i, j, id: 0, distance, rank, onRay, focus })
        tile.i = i
        tile.j = j
        tile.id = i + 128 * j
        tile.distance = distance
        tile.onRay = onRay
        tile.focus = focus
        tile.rank = rank
        candidates.push(tile)
      }
    candidates.sort(priority)
    if (candidates.length > capacity) candidates.length = capacity
    return candidates
  }
}

export type Chunk = {
  visible: boolean
  // Returns true on completion. Each step publishes at most one batch.
  step(): boolean
  dispose(): void
  casters: number
}

// The short cache lets a quick turn reuse uploaded buffers. The hard cap also
// applies to partial jobs, so repeated map jumps cannot retain unbounded work.
export function tileQueue(
  limit: number,
  make: (i: number, j: number) => Chunk,
  clock = () => performance.now(),
) {
  type Entry = { item: Chunk; seen: number; frame: number; complete: boolean; near: boolean }
  const cache = new Map<number, Entry>()
  let frame = 0,
    last: Tile[] = []
  let evicted = 0,
    visible = 0,
    pending = 0,
    centerPending = 0,
    center: number | null = null,
    focus: number | null = null,
    buildMs = 0
  const drop = (id: number, entry: Entry) => {
    cache.delete(id)
    entry.item.dispose()
    evicted++
  }
  let capacity = limit
  function update(ordered: Tile[], budget: number, maxResident = limit) {
    capacity = Math.min(limit, Math.max(0, maxResident))
    if (ordered.length > capacity) ordered = ordered.slice(0, capacity)
    const start = clock()
    ++frame
    last = ordered
    let recast = false
    center = focus = null
    visible = pending = centerPending = 0
    for (const t of ordered) {
      if (t.onRay && (center === null || center === ordered[0].id)) center = t.id
      if (t.focus) focus = t.id
      const entry = cache.get(t.id)
      if (entry) {
        entry.near = t.distance < 76
        if (!entry.item.visible && entry.item.casters && entry.near) recast = true
        entry.item.visible = true
        entry.seen = start
        entry.frame = frame
      }
    }
    let reaped = 0
    for (const [id, entry] of cache) {
      if (entry.frame === frame) continue
      if (entry.item.visible && entry.item.casters && entry.near) recast = true
      entry.item.visible = false
      if (cache.size > capacity || (start - entry.seen > 1750 && reaped < 2)) {
        drop(id, entry)
        reaped++
      }
    }
    let steps = 0,
      starts = 0
    for (const t of ordered) {
      let entry = cache.get(t.id)
      if (!entry && starts < 2 && steps < 28 && (!steps || clock() - start < budget)) {
        if (cache.size >= capacity) {
          let oldest: Entry | undefined,
            key = 0
          for (const [id, value] of cache)
            if (!value.item.visible && (!oldest || value.seen < oldest.seen)) {
              oldest = value
              key = id
            }
          if (oldest) drop(key, oldest)
        }
        if (cache.size < capacity) {
          const item = make(t.i, t.j)
          item.visible = true
          starts++
          entry = { item, seen: start, frame, complete: false, near: t.distance < 76 }
          cache.set(t.id, entry)
        }
      }
      if (entry) {
        visible++
        while (!entry.complete && steps < 28 && (!steps || clock() - start < budget)) {
          const before = entry.item.casters
          entry.complete = entry.item.step()
          if (entry.near && before !== entry.item.casters) recast = true
          steps++
        }
      }
      if (!entry?.complete) {
        pending++
        if (t.onRay || t.focus) centerPending++
      }
    }
    buildMs = clock() - start
    return recast
  }
  return {
    update,
    stats: () => ({
      resident: cache.size,
      priority: last.map((t) => t.id),
      visible,
      pending,
      centerPending,
      center,
      focus,
      buildMs: +buildMs.toFixed(2),
      evicted,
      limit: capacity,
    }),
  }
}
