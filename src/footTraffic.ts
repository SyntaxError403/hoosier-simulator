import * as T from 'three/webgpu'
import { cell, districts, type Road } from './world'
import { walkable } from './site'

export type Walk = { p: number[][]; x: number; z: number; distance: number }
const segments = new WeakMap<Road, Walk[]>()
function footways(road: Road) {
  const cached = segments.get(road)
  if (cached) return cached
  const list: Walk[] = []
  segments.set(road, list)
  if (!['footway', 'path', 'pedestrian'].includes(road.type)) return list
  // Divide long paths into local stretches. On a polyline with many small
  // edges, retain the bends instead of cutting across lawns at corners.
  let points: number[][] = [road.p[0]],
    length = 0
  function finish() {
    if (length >= 14) {
      const [a, b] = points[0],
        [u, v] = points[points.length - 1]
      const x = (a + u) / 2,
        z = (b + v) / 2
      // The gates, Kirkwood and on-field crowds have hand-authored paths.
      if (
        !(x < 34 && x > -218 && Math.abs(z) < 23) &&
        !(Math.abs(x - 76) < 98 && Math.abs(z + 1593) < 153) &&
        !(Math.abs(x - 1040) < 117 && Math.abs(z + 1580) < 86)
      )
        list.push({ x, z, p: points, distance: 0 })
    }
    points = [points[points.length - 1]]
    length = 0
  }
  for (let i = 1; i < road.p.length; i++) {
    const [x, z] = road.p[i - 1],
      [a, b] = road.p[i]
    const d = Math.hypot(a - x, b - z)
    if (d < 0.1) continue
    if (length > 18 && length + d > 56) finish()
    const n = Math.ceil(d / 56)
    for (let j = 1; j <= n; j++) {
      points.push([x + ((a - x) * j) / n, z + ((b - z) * j) / n])
      length += d / n
      if (length >= 38) finish()
    }
  }
  finish()
  return list
}

const validated = new WeakMap<Walk, boolean>()
function clear(walk: Walk) {
  if (validated.has(walk)) return validated.get(walk)
  const curve = new T.CatmullRomCurve3(walk.p.map(([a, b]) => new T.Vector3(a, 0, b)))
  const open = curve.getSpacedPoints(Math.ceil(curve.getLength() / 1.3)).every((p) => walkable(p.x, p.z))
  validated.set(walk, open)
  return open
}

export function footTraffic() {
  const local = new Set<Walk>()
  let lastX = Infinity,
    lastZ = Infinity,
    capacity = -1
  let selected: Walk[] = []
  return (x: number, z: number, limit: number) => {
    if (capacity === limit && (x - lastX) ** 2 + (z - lastZ) ** 2 < 9 ** 2) return
    lastX = x
    lastZ = z
    capacity = limit
    if (!limit) return (selected = [])
    local.clear()
    const center = cell(x, z)
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        const area = districts.get(center + i + 128 * j)
        if (!area) continue
        for (const road of area.roads)
          for (const path of footways(road)) {
            path.distance = Math.hypot(path.x - x, path.z - z)
            if (path.distance < 82) local.add(path)
          }
      }
    // Retain a walking student when their path is still nearby. Replace
    // those behind the player first, leaving room for new paths ahead.
    const next = selected
      .filter((p) => local.has(p) && p.distance < 56)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, limit)
    for (const p of [...local].sort((a, b) => a.distance - b.distance)) {
      if (next.length >= limit) break
      if (p.distance < 4 || next.some((q) => (p.x - q.x) ** 2 + (p.z - q.z) ** 2 < 14 ** 2) || !clear(p))
        continue
      next.push(p)
    }
    selected = next
    return next
  }
}
