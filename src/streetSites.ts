// Local +Z points out from the backrest. These additions are props, separate
// from the surveyed street network. Keep their legs and seated feet solid.
export const readingBenches = [
  [-8.59, -4.35, 0],
  [-14.73, 4.05, -1.98],
  [12.74, 8.19, Math.PI],
  [23.86, -8.04, 0.06],
  [19.31, 4.24, Math.PI],
  [-44.85, -5.35, Math.PI],
  [-88.16, 5.27, 0],
  [-115.28, -5.28, Math.PI],
  [-160.31, -5.38, Math.PI],
]
export function seatingClear(x: number, z: number) {
  if (x > 26 || x < -163 || Math.abs(z) > 10) return true
  for (const [u, v, a] of readingBenches) {
    const dx = x - u,
      dz = z - v
    if (Math.abs(dx) > 1.52 || Math.abs(dz) > 1.52) continue
    const across = dx * Math.cos(a) - dz * Math.sin(a),
      along = dx * Math.sin(a) + dz * Math.cos(a)
    if (Math.abs(across) < 1.14 && along > -0.57 && along < 0.47) return false
    if (Math.abs(across) < 0.52 && along > 0 && along < 0.79) return false
  }
  return true
}
