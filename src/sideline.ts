import { field } from './site'

export const sidelineView = [field[0] - 26.8, field[1], 90, 1]
export const inFootballBowl = (x: number, z: number) =>
  Math.abs(x - field[0]) < 32 && Math.abs(z - field[1]) < 67

// The app keeps the actual pitch walkable for field geometry tests and for
// the kick challenge. Visitors can circle it on the apron in spectator mode.
export function spectatorAccess(x: number, z: number) {
  const side = Math.abs(x - field[0]),
    end = Math.abs(z - field[1])
  if (side < 25.35 && end < 56.3) return false
  if (end >= 67 || side >= 32) return true
  if (side > 30 && end > 50 && end < 64) return false
  if (side > 28.84 && side < 30.41 && end > 2.96 && end < 25.04 && Math.abs(((end + 6) % 8) - 4) < 3.04)
    return false
  return true
}
