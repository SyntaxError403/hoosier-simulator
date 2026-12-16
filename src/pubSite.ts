export const pubX = -151,
  pubZ = 12.5,
  pubY = -5.315
export const barViews = [
  [pubX-18.62,pubZ+9.72,180,-18],
  [pubX-28.05,pubZ+14.08,270,-13],
  [pubX-7.4,pubZ+3.18,180,-13],
]
export const railLine = [
  [3.65, 0],
  [11.14, 0],
  [11.95, -3.74],
  [15.05, -5.7],
  [20.6, -5.7],
  [20.6, 0],
  [26, 0],
  [26, -2.43],
  [32.5, -2.43],
]
export const tables = [
  [4.86, -1.22],
  [7.15, -1.03],
  [9.6, -1.12],
  [9.2, -3.1],
  [21.96, -1.09],
  [24.48, -1.16],
  [23.3, -3.38],
  [21.83, -5.07],
  [24.15, -5.55],
  [16.52, -8.95],
  [20, -8.97],
  [23.29, -8.98],
]
// Local x decreases as you climb from the arcade to the pub.
export const stepCount = 21,
  stepRun = 0.276,
  topX = 5.64,
  bottomX = topX + stepCount * stepRun,
  deckHeight = 3.55,
  stairRails = [-11.109, -9.22] as const,
  railRadius = 0.045
const railClearance = 0.24 + railRadius
const solids = [
  [0, 4, -23, 0],
  // The solid treads fill the entire recess at street level. Only the
  // inclined route between the handrails overrides this wall.
  [4, 11.75, -23, -4.3],
  [11.2, 11.75, -9.05, -3.5],
  [14.55, 15.1, -23, -3.5],
  [15.1, 20.6, -23, -5.7],
  [20.6, 32.5, -23, 0],
  [6.39, 11.18, -2.76, 0.08],
  [14.28, 15.21, -0.55, 0.55],
  [20.07, 20.61, -4.21, -2.27],
  [19.91, 20.6, -1.2, -0.59],
  [11.78, 12.35, -4.6, -4.03],
  [13.93, 14.49, -4.6, -4.03],
  [25.92, 27.7, 0.3, 2.34],
  [28.54, 31.05, 0.45, 1.31],
  ...[2.86, 13.74, 22.8, 26.08].map((x) => [x - 0.31, x + 0.31, 5.09, 5.71]),
  [13.55, 13.91, 4.5, 4.89],
]
export const pubBounds = solids.map(([a, b, c, d]) => [pubX - b, pubX - a, pubZ - d, pubZ - c])
// Run the smooth walking plane through the front edges of the treads.
// The black caps project 17.5 mm out and 23 mm up from each riser.
const slope = deckHeight / (bottomX - topX)
const firstNose = bottomX + 0.0175
export function stairHeight(u: number, v: number) {
  const x = pubX - u,
    z = pubZ - v
  // Include flat landings at both ends, extending just past the ground
  // collision boundary (11.75 + 0.24) so even tiny steps can enter.
  if (x < 4.3 || x > 12 || z < stairRails[0] + railClearance || z > stairRails[1] - railClearance) return -1
  const height = (firstNose - x + stepRun) * slope + 0.023
  return Math.min(deckHeight, Math.max(0, height))
}
export function onDeck(u: number, v: number) {
  const x = pubX - u,
    z = pubZ - v
  if (x < 4.3) {
    if (x < 2.48 || z < -18.72 || z > -4.77) return false
    if (x > 3.658) return (z > -10.802 && z < -9.58) || (z > -6.32 && z < -5.875)
    if (x > 3.352 && z < -11.44) return false
    return true
  }
  if (x > 24.31 || z > -0.34 || z < -10.92) return false
  if (x > 10.57 && x < 11.27 && z >= -5.1 && z <= -3.21) return true
  if (x < 11.62 && z < -4.33) {
    if (x < 5.032 && z > -8.73 && z < -7.132) return false
    if (Math.hypot(6.63 - x, -5.096 - z) < 0.889 || Math.hypot(9.137 - x, -5.114 - z) < 0.905) return false
    if (z < -8.73) return x < topX - railClearance
    if (z < -7.72 && x > 6.32) return false
    return z < -4.73
  }
  if (x < 12.32 && z < -4.03) return z > -6.92 && z < -5.39
  if ((x < 12.32 && z < -3.94) || (x < 15.42 && z < -7.25) || z < -10.05) return false
  if (
    x > 10.79 &&
    x < 20.93 &&
    z > Math.max(-6.02, x < 11.64 ? -5.05 * (x - 10.79) - 0.4 : -4.55 - 0.62 * (x - 11.64))
  )
    return false
  if (
    Math.abs(z + 7.713) < 0.38 &&
    [15.18, 17.905, 19.248, 20.592, 21.935, 24.63].some((a) => Math.abs(x - a) < 0.335)
  )
    return false
  return tables.every(([a, b]) => Math.hypot(a - x, b - z) > 0.92)
}
