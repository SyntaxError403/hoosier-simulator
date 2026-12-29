import * as T from 'three/webgpu'
import { districts, unit, type District, type Poly } from './world'
import { level, randomSource, inside } from './site'
import { width, footway, freeVerge } from './paths'
import type { Tile } from './stream'

// Low-detail scenery shares the survey, but has no colliders, shadow maps,
// individual windows, or dependency on the high-detail tile work queue.
export function distantCity(scene: T.Scene, bounds: number[]) {
  const root = new T.Group()
  root.name = 'Distant Bloomington'
  scene.add(root)
  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  const crown = new T.IcosahedronGeometry(1, 0).attributes.position
  const cache = new Map<number, ReturnType<typeof build>>()
  const [west, north, east, south] = bounds
  function beyond(x: number, z: number) {
    return Math.max(west - x, north - z, x - east, z - south)
  }
  type Batch = T.Mesh<T.BufferGeometry, T.MeshLambertMaterial>
  function build({ i, j, id }: Tile) {
    const d = districts.get(id)
    const x = i * unit,
      z = j * unit
    const random = randomSource(id * 173 + 27135)

    const points: number[] = [],
      colors: number[] = []
    const dye = new T.Color()
    function vertex(x: number, y: number, z: number, tint = 1) {
      points.push(x, y, z)
      colors.push(dye.r * tint, dye.g * tint, dye.b * tint)
    }
    function batch() {
      const geometry = new T.BufferGeometry()
      geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3))
      geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
      geometry.computeVertexNormals()
      const obj = new T.Mesh(geometry, material)
      points.length = colors.length = 0
      return obj
    }
    function shells(blocks: District['blocks']) {
      for (const b of blocks) {
        if (b.p.length < 3) continue
        const rings = [b.p, ...(b.holes || [])].map((r) => r.map(([u, v]) => new T.Vector2(u, v)))
        const ys = b.p.map(([u, v]) => level(u, v)).sort((a, b) => a - b)
        const low = ys[0] - 2
        const roof =
          ys[ys.length >> 1] + (b.h || (b.floors ? b.floors * (b.code ? 3.94 : 3.53) : b.code ? 12 : 7.4))
        const faces = T.ShapeUtils.triangulateShape(rings[0], rings.slice(1))
        const flat = rings.flat()
        dye.setHex(b.code ? 0xbab4a7 : random() < 0.52 ? 0x996655 : 0xb9ab97)
        for (const ring of rings)
          for (let k = 0; k < ring.length; k++) {
            const a = ring[k],
              c = ring[(k + 1) % ring.length]
            vertex(a.x, low, a.y, 0.42)
            vertex(c.x, low, c.y, 0.42)
            vertex(a.x, roof, a.y)
            vertex(c.x, low, c.y, 0.42)
            vertex(c.x, roof, c.y)
            vertex(a.x, roof, a.y)
          }
        dye.setHex(0x656261)
        for (const face of faces) for (const k of face) vertex(flat[k].x, roof, flat[k].y)
      }
    }
    shells(d?.blocks || [])
    const ground = base(x, z, d)
    const buildings = batch()
    // Outside the survey a planted horizon hides the clipped ends of the
    // street grid. It is visual scenery only, beyond the playable boundary.
    const edge = beyond(x + unit / 2, z + unit / 2) > -unit / 2
    const tries = edge ? 92 : d?.woods.length ? 85 : 48
    const surveyed = d?.trees || []
    for (let k = 0; k < tries + surveyed.length; k++) {
      const [u, v] = surveyed[k] || [x + random() * unit, z + random() * unit]
      if (k >= surveyed.length + 48 && beyond(u, v) < 9 && !d?.woods.some((p) => inside(u, v, p))) continue
      if (
        d &&
        (d.yards?.some(([a, b, r]) => Math.hypot(a - u, b - v) < r) ||
          !freeVerge(u, v, d.roads, 1) ||
          d.obstacles.some((p) => inside(u, v, p)) ||
          d.fields.some((p) => inside(u, v, p)))
      )
        continue
      const y = level(u, v),
        h = 7 + random() * 8,
        w = h * 0.32
      dye.setHex(0x4a392c)
      vertex(u - 0.29, y - 1, v)
      vertex(u + 0.29, y - 1, v)
      vertex(u, y + h * 0.68, v)
      vertex(u, y - 1, v - 0.29)
      vertex(u, y - 1, v + 0.29)
      vertex(u, y + h * 0.68, v)
      dye.setHSL(0.19 + random() * 0.09, 0.26 + random() * 0.17, 0.22 + random() * 0.09)
      for (let n = 0; n < crown.count; n++) {
        const dy = crown.getY(n)
        vertex(u + w * crown.getX(n), y + h * (0.66 + 0.43 * dy), v + w * crown.getZ(n), 0.78 + dy * 0.35)
      }
    }
    const trees = batch()
    const group = new T.Group()
    group.name = 'Context ' + i + ',' + j
    group.add(ground, buildings, trees)
    root.add(group)
    return { group, ground, buildings, trees }
  }
  function base(x: number, z: number, d?: District) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = unit
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#78834d'
    ctx.fillRect(0, 0, unit, unit)
    ctx.translate(-x, -z)
    ctx.lineJoin = ctx.lineCap = 'round'
    function trace(points: Poly) {
      ctx.beginPath()
      for (const [u, v] of points) ctx.lineTo(u, v)
    }
    if (d) {
      for (const p of d.woods) {
        trace(p)
        ctx.fillStyle = '#4a623e'
        ctx.fill()
      }
      for (const r of d.roads) {
        trace(r.p)
        ctx.strokeStyle = footway(r.type) ? '#bcb4a6' : '#625e59'
        ctx.lineWidth = width(r)
        ctx.stroke()
      }
      for (const p of d.water) {
        trace(p)
        ctx.fillStyle = '#395962'
        ctx.fill()
      }
    }
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    const g = new T.PlaneGeometry(unit, unit, 28, 28)
      .rotateX(-Math.PI / 2)
      .translate(x + unit / 2, 0, z + unit / 2)
    const pos = g.attributes.position
    for (let k = 0; k < pos.count; k++) pos.setY(k, level(pos.getX(k), pos.getZ(k)) - 0.125)
    g.computeVertexNormals()
    return new T.Mesh(g, new T.MeshLambertMaterial({ map }))
  }
  function drop(id: number) {
    const tile = cache.get(id)!
    root.remove(tile.group)
    tile.ground.material.map!.dispose()
    tile.ground.material.dispose()
    for (const mesh of [tile.ground, tile.buildings, tile.trees]) mesh.geometry.dispose()
    cache.delete(id)
  }
  // Stage 1 has pavement, 2 adds buildings, 3 includes the full canopy.
  function update(targets: Tile[], stages: Map<number, number>) {
    for (const t of cache.values()) t.group.visible = false
    for (const tile of targets) {
      const stage = stages.get(tile.id) ?? 0
      if (stage === 3) continue
      let t = cache.get(tile.id)
      if (!t) {
        t = build(tile)
        cache.set(tile.id, t)
      }
      t.group.visible = true
      t.ground.visible = stage < 1
      t.buildings.visible = stage < 2
    }
    for (const [id, t] of cache) if (!t.group.visible && (cache.size > 48 || !targets.length)) drop(id)
  }
  return update
}
