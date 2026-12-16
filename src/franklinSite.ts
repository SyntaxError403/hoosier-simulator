// Arrival faces the former library's carved south portal, a few metres short
// of the exterior steps (which are part of Franklin Hall's solid footprint).
export const franklinView = [29.27, -25.6, 0, 13]

export const landingY = 2.4,
  galleryY = landingY * 2
export const stairStart = -1.65,
  stairEnd = 2.85,
  stairRun = stairEnd - stairStart
export const stairInner = 4.1,
  stairOuter = 6.1
export const sidePiers = [-11.6, -5.6, 1.7, 5.65]
export const rearEdge = 4.13

// Follow the right flight up to the crosswalk and the left flight up to
// the gallery. Keep independent surfaces where the floors overlap.
export function commonsStep(x: number, z: number, y: number) {
  const u = Math.abs(x)
  if (u > 8.7 || z < -13.95 || z > 5.26) return
  if (Math.abs(u - stairOuter) < 0.42 && sidePiers.some((at) => Math.abs(z - at) < 0.42)) return
  if (Math.abs(u - 3.42) < 0.44 && Math.abs(z + 11.6) < 0.44) return

  const flight = u > stairInner - 0.22 && u < stairOuter + 0.22
  if (flight && z > stairStart && z < stairEnd) {
    if (u < stairInner + 0.22 || u > stairOuter - 0.22) return
    const rise = ((z - stairStart) / stairRun) * landingY
    const floor = x > 0 ? rise : galleryY - rise
    if (Math.abs(y - floor) < 0.09) return floor
    return
  }
  if (Math.abs(y - landingY) < 0.09 && z >= stairEnd && u <= stairOuter - 0.22) {
    if (u <= stairInner + 0.22 && z < stairEnd + 0.24) return
    if (u < 2.62 && z < 4.46) return // long study bench and stools
    return landingY
  }
  if (Math.abs(y - galleryY) < 0.09) {
    if (x < -stairInner - 0.22 && z <= stairStart && z >= -5.36) return galleryY
    if (z >= rearEdge + 0.24) {
      if (Math.abs(u - 2.97) < 0.42 && z < rearEdge + 0.61) return
      return galleryY
    }
    if (z < -11.84 || u > stairOuter + 0.24) return galleryY
    return
  }
  if (y > 0.09) return
  if (x < -stairInner + 0.22 && flight && z > stairStart - 0.2 && z < stairEnd + 0.2) return
  if (flight && z >= stairEnd && z < stairEnd + 0.2) return
  return 0
}
