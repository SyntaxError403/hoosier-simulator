// The source grid uses integer centimetres relative to the northwest corner
// of each 112 m district. Store views of the downloaded buffer until a tile
// becomes visible. A closed feature can contain multiple interior rings.
export type Surfaces = Int16Array[][][]
export function readSurfaces(raw: ArrayBuffer, unit: number) {
  const bytes = new Int16Array(raw)
  let offset = 0
  if (bytes[offset++] !== unit) throw Error('Incompatible surface grid')
  const tiles = new Map<number, Surfaces>()
  const n = bytes[offset++]
  for (let j = 0; j < n; j++) {
    const i = bytes[offset++],
      k = bytes[offset++],
      count = bytes[offset++]
    const layers: Surfaces = Array.from({ length: 8 }, () => [])
    for (let p = 0; p < count; p++) {
      const layer = bytes[offset++],
        num = bytes[offset++]
      const rings: Int16Array[] = []
      for (let r = 0; r < num; r++) {
        const size = 2 * bytes[offset++]
        rings.push(bytes.subarray(offset, offset + size))
        offset += size
      }
      layers[layer].push(rings)
    }
    tiles.set(i + 128 * k, layers)
  }
  if (offset !== bytes.length) throw Error('Truncated surface data')
  return tiles
}
export function traceSurface(
  path: CanvasRenderingContext2D | Path2D,
  rings: Int16Array[],
  x: number,
  z: number,
  closed = true,
) {
  for (const ring of rings) {
    path.moveTo(x + 0.01 * ring[0], z + 0.01 * ring[1])
    for (let i = 2; i < ring.length; i += 2) path.lineTo(x + 0.01 * ring[i], z + 0.01 * ring[i + 1])
    if (closed) path.closePath()
  }
}
export function paintSurface(ctx: CanvasRenderingContext2D, layers: Surfaces, x: number, z: number) {
  // Red = asphalt, green = concrete, blue = water. Paint and step nosings
  // are thin polylines. A single stroke covers every stripe in a parking lot.
  const colors = ['#00ef00', '#d20c00', '#ed0000', '#00fa00', '#f50000', '#00bc00']
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = colors[i]
    for (const f of layers[i]) {
      ctx.beginPath()
      traceSurface(ctx, f, x, z)
      ctx.fill('evenodd')
    }
  }
  for (let i = 6; i < 8; i++) {
    ctx.beginPath()
    for (const f of layers[i]) traceSurface(ctx, f, x, z, false)
    ctx.strokeStyle = i === 6 ? '#20ff00' : '#008400'
    ctx.lineWidth = i === 6 ? 0.14 : 0.102
    ctx.stroke()
  }
}
// Extra clearance for hand-placed trees, which are built before lane masks.
export function paved(tile: Surfaces, localX: number, localZ: number, first = 0, end = 6) {
  const x = localX * 100,
    z = localZ * 100
  for (let k = first; k < end; k++)
    for (const rings of tile[k]) {
      let inside = false
      for (const p of rings) {
        for (let a = 0, b = p.length - 2; a < p.length; b = a, a += 2) {
          const u = p[a + 1],
            v = p[b + 1]
          if (u > z !== v > z && x < ((p[b] - p[a]) * (z - u)) / (v - u) + p[a]) inside = !inside
        }
      }
      if (inside) return true
    }
  return false
}
