// From the four corners of the mapped soccer pitch, +X runs down the home straight.
export const trackX = 1040.17,
  trackZ = -1580.31,
  trackY = 25.44,
  trackAngle = Math.atan2(26.71, 103.74)
const c = Math.cos(trackAngle),
  s = Math.sin(trackAngle)
export const stadiumLocal = (x: number, z: number) => [
  (x - trackX) * c - (z - trackZ) * s,
  (x - trackX) * s + (z - trackZ) * c,
]
export const trackView = (x: number, z: number, heading: number, pitch: number) => [
  trackX + x * c + z * s,
  trackZ + z * c - x * s,
  heading - (trackAngle * 180) / Math.PI,
  pitch,
]
export function trackLevel(x: number, z: number, base: number) {
  const [u, v] = stadiumLocal(x, z)
  const d = Math.hypot(Math.max(0, Math.abs(u) - 40), v)
  const alpha = Math.max(0, Math.min(1, Math.max(d - 88, Math.abs(u) - 96, Math.abs(v) - 82) / 9))
  return trackY + (base - trackY) * alpha * alpha * (3 - 2 * alpha)
}
export function trackBlocked(x: number, z: number) {
  const [u, v] = stadiumLocal(x, z)
  const a = Math.abs(u)
  if (v >= 54.6 && v <= 71.23 && a < 54.29) return true
  if (v <= -56.43 && v >= -76.92 && (a < 22 || (a >= 30.58 && a <= 49.31))) return true
  if (Math.hypot(a - 69.8, v + 45.73) < 10.45) return true
  if (Math.hypot(u - 67, v - 55) < 6.4) return true
  if (u >= -12.4 && u <= -2.8 && v >= 30 && v <= 36.98) return true
  if (u >= -24.4 && u <= -15.1 && v >= 29.6 && v <= 34.7) return true
  if (Math.abs(u) < 0.485 && Math.min(Math.abs(v - 38.15), Math.abs(v - 50.8)) < 0.48) return true
  if ((a < 57.2 || a > 64.8) && a <= 87 && Math.abs(v + 81.5) < 0.5) return true
  if ((u < -64.8 || u > -56.3) && a <= 82 && Math.abs(v - 77.5) < 0.5) return true
  return false
}
