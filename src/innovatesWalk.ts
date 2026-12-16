import type { Block } from './innovatesKit'

// Measured along the common northbound axis, relative to the street threshold.
// Both northbound flights overlap in plan. Only the landing joins adjacent runs.
export const second = 5.4,
  third = 9.4,
  turn = 7.4
export const frontWall = -4.8,
  landingFront = frontWall - 1.65,
  halfway = landingFront - 1.75,
  mouth = -3.55,
  top = -12.55
export const eastRun = 0.33,
  westRun = -1.54
export const officeViews = [
  // x, z, eye bearing, tilt, floor height
  [eastRun, -0.65, 0, 9, 0],
  [0.9, -12.88, 13, -2, second],
  [eastRun, -13.08, 0, -2, third],
  [-3.26, -3.88, 236, -8, second],
  [1.03, -21.83, 263, -4, third],
  [1.26, -16.06, 325, -7, second],
  [-3.06, -13.21, 218, -7, second],
  [1.07, -27.9, 26, -3, third],
  [eastRun, -4.6, 0, 23, (mouth + 4.6) * 0.6],
]
export const secondFloorViews = [
  [-6.37, -6.32, 96, -5, second], // from the island, past the stair
  [4.62, -9.62, 207, -6, second], // lounge and Kirkwood windows
  [-6.94, -16.04, 357, -4, second], // west work area
  [-6.98, -36.85, 90, -3, second], // connecting hall
  [3.22, -29.17, 184, -4, second], // east aisle
  [-0.83, -36.15, 68, -4, second], // elevator lobby
  [3.17, -35.51, 153, -4, second], // east work area
]
export const firstOfficeView = 40
export type Rooms = { two: Block[]; three: Block[] }
export function stepInside(x: number, z: number, y: number, rooms: Rooms) {
  const radius = 0.2
  const east = Math.abs(x - eastRun) < 0.655
  const west = Math.abs(x - westRun) < 0.655
  const near = (h: number) => (Math.abs(h - y) < 0.12 ? h : undefined)
  if (z > top && y < second - 0.001) {
    if (z > -0.23) return
    if (z >= mouth) {
      if (
        x < -1.03 ||
        x > 0.99 ||
        (x < -0.35 && z < mouth + 0.24) ||
        (x > 0.68 && z < -1.15 && z > -2.95) ||
        (x < -0.38 && z < -1.55)
      )
        return
      return near(0)
    }
    if (east) return near((mouth - z) * 0.6)
    return
  }
  // Keep the stair edge solid all the way to the end posts. On level three
  // the west side ends at a guard rail instead of a second descending flight.
  const inPassage = z >= landingFront + radius && near(second) !== undefined
  if (!inPassage && x > -2.69 && x < 1.48 && z > top - 0.22) {
    if (z >= halfway && z <= landingFront - 0.35 && x > -2.17 && x < 0.98 && Math.abs(y - turn) < 0.12)
      return turn
    if (z > top) {
      if (z >= halfway) return
      const rise = (z - top) / (halfway - top)
      if (west) return near(second + rise * (turn - second))
      if (east) return y < turn ? near((mouth - z) * 0.6) : near(third - rise * (third - turn))
      return
    }
    if (!east && (!west || y > turn)) return
  }
  if (x < -10.76 || x > 7.76 || z < -37.96 || z > -0.22) return
  const upper = y > turn
  if (z > frontWall - radius && (upper || x > -2.69)) return
  for (const [a, b, c, d] of upper ? rooms.three : rooms.two) {
    if (x > a - radius && x < b + radius && z > c - radius && z < d + radius) return
  }
  return near(upper ? third : second)
}
