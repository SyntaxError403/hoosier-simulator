// Coin-op tables are numbered from the entrance, center first in each row.
export const vidTables = [-19, -24.67].flatMap((z) => [0, -4.14, 4.14].map((x) => ({ x, y: 4.82, z })))

// Use the same rounded coordinates as the multiplayer position packets.
// Adjacent interaction zones overlap in the aisles. Match only the nearest table.
export function poolAt(x: number, y: number, z: number) {
  if (Math.abs(y - 4) > 0.05 || !Number.isFinite(x + y + z)) return 0
  x = +x.toFixed(2)
  z = +z.toFixed(2)
  let found = 0,
    best = 9
  for (let i = 0; i < vidTables.length; i++) {
    const t = vidTables[i],
      d = (x - t.x) ** 2 + (z - t.z) ** 2
    if (d < best) {
      best = d
      found = i + 1
    }
  }
  return found
}
