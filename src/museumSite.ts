// BL153 footprint, state 2026 Monroe orthophoto, 0.1 m/pixel working crop.
// Keep site coordinates available to the map and collision code without Three.
export const museumView = [547.7, -231.7, 44, 15]
export const arcX = 567.35,
  arcZ = -246.85,
  totemX = 563.52,
  totemZ = -249.36
export function lawnClearance(x: number, z: number) {
  const u = x - arcX,
    v = z - arcZ
  // The piece rests on two flared tips. Allow a close walk around both ends.
  return (
    ((u * 0.79 - v * 0.613) / 2.17) ** 2 + ((u * 0.613 + v * 0.79) / 1.02) ** 2 > 1 &&
    Math.hypot(x - totemX, z - totemZ) > 0.76
  )
}
