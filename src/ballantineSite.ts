// World metres. The west approach is uphill from the north (globe) lobby.
export const westView = [401.5, 41.02, 90, 19]
export const northView = [447.35, -37.7, 180, 15]
export const globeView = [447.35, -14.7, 180, -2]
export const stairView = [438.36, 40.84, 90, 5]
export const centre = 42.15,
  entrance = 12.48,
  north = 7.11
export const storey = 3.58,
  top = 8,
  run = 3.19,
  risers = 11,
  start = 447.15,
  back = start + run
export const globeZ = -8.8,
  globeX = 447.35
export const floorAt = (f: number) => entrance + f * storey
export const clamp01 = (n: number) => Math.min(1, Math.max(0, n))
export const levelName = (f: number) => (f === 0 ? 'Lobby' : 'Floor ' + f)

// The same runs drive the tread geometry and continuous eye height. In the
// stacked stairwell only the surface adjoining the previous height is valid.
export function ballantineStep(x: number, z: number, previous?: number) {
  const side = z - centre,
    a = Math.abs(side)
  const near = (y: number) => (previous === undefined || Math.abs(previous - y) < 0.18 ? y : null)
  if (x < 418.25 || x > 463 || z < -30.2 || z > 51.9) return undefined
  if (x < 435) {
    if (a > 3.35) return undefined
    if (a > 2.2 || (x < 420.32 && (a < 0.19 || a > 1.91)) || (x > 433.9 && a > 1.37)) return null
    return near(11.22 + 0.78 * clamp01((x - 418.25) / 1.9) + 0.48 * clamp01((x - 432) / 1.03))
  }
  if (z < -18.5) {
    if (Math.abs(x - globeX) > 2.04) return undefined
    if (Math.abs(x - globeX) > 1.54) return null
    return near(4.12 + 1.95 * clamp01((z + 30.2) / 3.55) + 1.04 * clamp01((z + 20.89) / 2.32))
  }
  if (z < 33.9) {
    // North vestibule, viewing platform, side aisle and the north wing.
    if (z < -17.92 && Math.abs(x - globeX) <= 1.52) return near(north)
    if (z >= -17.92 && z <= -1.36 && x >= 441.67 && x <= 453.05) {
      if (x > 444.38 && x < 449.74 && z > -11.1 && z < -6.78) return null
      if (x >= 449.74 && x < 451.84 && z >= -10.5 && z < -6.78) {
        return near(north + 0.64 * clamp01((z + 10.5) / 1.32))
      }
      if (x > 451.84 && x < 452.15 && z > -10.7 && z < -6.5) return null
      return near(north)
    }
    if (x >= 453 && x <= 461.45 && z >= -5.92 && z <= -2.55) return near(north)
    if (x >= 458.54 && x <= 461.45 && z >= -2.55) {
      const rise = [6, 14, 22].reduce((s, p) => s + clamp01((z - p) / run), 0)
      return near(north + (rise * storey) / 2)
    }
    return null
  }
  if (x > 453.24) {
    if (x <= 461.45 && z < 37.12) return near(entrance)
    return null
  }
  if (a > 8.33) return null
  if (x >= start && a < 2.42) {
    if (x < back && a < 0.28) return null
    const delta =
      x >= back ? 0.5 : side < 0 ? clamp01((x - start) / run) / 2 : 1 - clamp01((x - start) / run) / 2
    const flight = Math.round(((previous ?? entrance) - entrance) / storey - delta)
    if (flight < 0 || flight >= top) return null
    return near(floorAt(flight + delta))
  }
  if (x >= start && !(z < 37.12 && z >= 33.9)) return null
  const floor = Math.round(((previous ?? entrance) - entrance) / storey)
  if (floor < 0 || floor > top) return null
  if (x < 435.55 && (a > 1.37 || floor !== 0)) return null
  if (side < -3.12) {
    if (floor === 0 && x >= 442.05) return near(entrance)
    if (floor !== 3 || x > 446.58) return null
    if (side > -3.94 && (x < 442.2 || x > 444.18)) return null
    if (x < 436.1 || side < -7.98) return null
    if (
      x > 437.3 &&
      x < 445.88 &&
      ((side < -4.53 && side > -5.8) || (side < -6.49 && side > -7.64)) &&
      (x < 441.98 || x > 444.46)
    )
      return null
  } else if (side > 3.12) return null
  if (x > 446.8 && a > 2.42) return null
  return near(floorAt(floor))
}
export function ballantineLabel(x: number, z: number, y: number) {
  if (z < 0 && x < 454) return 'North lobby · The globe'
  if (z < 33.9) return 'North wing · Main lobby ↑'
  if (x >= start && Math.abs(z - centre) < 2.5) {
    const f = Math.min(top - 1, Math.max(0, Math.floor((y - entrance) / storey)))
    return levelName(f) + ' – ' + levelName(f + 1)
  }
  if (x < 435) return 'West entrance'
  const floor = Math.round((y - entrance) / storey)
  if (floor === 3 && z < centre - 3.4) return 'Floor 3 · Classroom'
  return levelName(floor)
}

// The public map can place a visitor on either exterior stair, never in an
// upper-floor room whose height cannot be inferred from a 2D click.
export const onApproach = (x: number, z: number) =>
  (x >= 418.25 && x < 435 && Math.abs(z - centre) <= 3.35) ||
  (x >= globeX - 2.04 && x <= globeX + 2.04 && z >= -30.2 && z < -18.5)
