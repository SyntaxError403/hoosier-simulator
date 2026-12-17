// Shared layout for the plaza mesh, pedestrian height and collision polygons.
export const studioName = 'Jacobs School of Music · East Studio'
export const studioBeds = [
  [937, 227, 17, 8.2, 1.2],
  [969, 230, 17, 7.5, 0.51],
  [901, 213, 12, 6.1, 1.95],
]
export const studioTrees = [
  [929, 191],
  [927, 207],
  [915, 211],
  [933, 228],
  [969, 229],
  [999, 226],
  [899, 194],
]
export const bedStep = 0.151
export function bedPoint(x: number, z: number, r: number, angle: number) {
  return [x + r * Math.sin(angle), z - r * Math.cos(angle)]
}
export const studioWalls = studioBeds.map(([x, z, n, r, a]) => {
  const edge = (radius: number) =>
    Array.from({ length: n + 1 }, (_, i) => bedPoint(x, z, radius, a + (i - 0.5) * bedStep))
  return [...edge(r + 0.29), ...edge(r - 0.29).reverse()]
})
export const staffSteps = [
  [5.72, 0.12],
  [5.33, 0.235],
  [4.94, 0.35],
]
export function staffHeight(x: number, z: number) {
  if (x < 898 || x > 910 || z < 221 || z > 233) return 0
  const radius = Math.hypot(x - 904, z - 227)
  for (let i = staffSteps.length - 1; i >= 0; i--) if (radius <= staffSteps[i][0]) return staffSteps[i][1]
  return 0
}
