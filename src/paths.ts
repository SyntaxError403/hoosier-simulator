// The same centerlines and widths drive pavement, map and plant setbacks.
// Widths around the Old Crescent are estimated from the spring county ortho.
type Way = { p: number[][]; type: string }
export function footway(type: string) {
  return ['steps', 'cycleway', 'footway', 'path'].includes(type)
}
export function width({ p, type }: Way) {
  if (!footway(type))
    return ['primary', 'trunk', 'secondary'].includes(type)
      ? 12
      : type === 'service'
        ? 4.7
        : type === 'tertiary'
          ? 9.1
          : 7.5
  if (type === 'cycleway') return 2.8
  if (p.some(([u, v]) => Math.abs(u - 64.9) < 1 && Math.abs(v + 5.2) < 1)) return 4.16
  if (p.some(([u, v]) => u > 17 && u < 125 && Math.abs(v) < 38)) return 2.68
  return 2.12
}
export function roadDistance(x: number, z: number, route: Way) {
  const p = route.p
  let best = Infinity
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1],
      b = p[i],
      u = b[0] - a[0],
      v = b[1] - a[1]
    const dx = x - a[0],
      dz = z - a[1]
    const f = Math.min(1, Math.max(0, (u * dx + v * dz) / (u * u + v * v || 1)))
    best = Math.min(best, (dx - f * u) ** 2 + (dz - f * v) ** 2)
  }
  return Math.sqrt(best) - width(route) * 0.5
}
export function freeVerge(x: number, z: number, roads: Way[], buffer: number) {
  return roads.every((route) => roadDistance(x, z, route) >= buffer)
}
// Additional connectors at Franklin and the Student Building. Traced in
// metre coordinates, keeping the stored OSM download unchanged.
export const connections = [
  [
    [19.5, -26.8],
    [19.2, -32.8],
  ],
  [
    [19.12, -20],
    [12.6, -19.85],
    [10.62, -19.9],
  ],
  [
    [19.32, 24.45],
    [26.5, 24.7],
    [45.1, 25.04],
    [60.64, 19.9],
  ],
  [
    [64.8, -27],
    [65.1, -40.1],
    [65.1, -54.8],
    [65.9, -66.7],
  ],
  [
    [55.5, -37.5],
    [65.1, -40.1],
    [78.5, -40.4],
    [93.8, -39.9],
    [93.8, -33.3],
  ],
  [
    [93.8, -39.9],
    [93.8, -46.6],
  ],
  [
    [153.9, -9.1],
    [154.3, -35.8],
    [165, -36.1],
    [188.7, -36.3],
  ],
]
