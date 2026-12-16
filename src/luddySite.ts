// Rotated northeast approach, in metres out from the entry landing.
export const landingX = 317.56,
  landingZ = -723.1
export const rampHeight = (d: number) => 20.67 - Math.max(0, d - 6) * 0.085
export function luddyApproach(x: number, z: number) {
  // The glass vestibules project past the surveyed building outline.
  if (x > 315 && x < 318.6 && Math.abs(z + 721.16) < 2.06) return null
  if (x > 282.8 && x < 286 && Math.abs(z + 690.48) < 2.06) return null
  if (x > 337 && x < 339.45 && Math.abs(z + 693.7) < 2.06) return null
  if (x < 315 || x > 331 || z < -736 || z > -720) return
  const u = Math.abs((x - landingX + z - landingZ) * Math.SQRT1_2)
  const d = (x - landingX - z + landingZ) * Math.SQRT1_2
  if (d < 0 || d > 13.5) return
  if (d > 4.9 && d < 12.6 && u >= 1.96 && u < 2.48) return null
  if (d > 6.8 && d < 9.44 && u >= 2.46 && u < 6.35) return null
  if (u < 2.16) return rampHeight(d)
}
