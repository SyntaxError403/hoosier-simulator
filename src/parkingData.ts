import { millStalls } from './millSite'
import { fourthStalls } from './fourthParking'
// Each record is a stall centre (decimetres), heading (1/10000 radian) and a
// stable appearance seed. Keep the same cars in the same spots for all players.
export const carModels = ['silver-sedan-car', 'white-suv', 'blue-crossover-suv', 'red-sedan-car'] as const
export const carLengths = [4.57, 4.69, 4.25, 4.53]
export type Stall = {
  x: number
  z: number
  yaw: number
  seed: number
  model: number
  fx: number
  fz: number
  length: number
}
export const parkingKey = (x: number, z: number) => Math.floor(x / 32) + 256 * Math.floor(z / 32)

export function readParking(raw: ArrayBuffer) {
  const words = new Int16Array(raw)
  if (words[0] !== 1) throw Error('Unknown parking data version')
  const stalls: Stall[] = []
  const lots = new Map<number, Stall[]>()
  const blockers = new Map<number, Stall[]>()
  function add(grid: Map<number, Stall[]>, key: number, car: Stall) {
    const list = grid.get(key)
    if (list) list.push(car)
    else grid.set(key, [car])
  }
  function stall(x: number, z: number, yaw: number, seed: number) {
    const model = seed % 4
    const length = carLengths[model] + (((seed >> 2) % 9) - 4) * 0.027
    const car = { x, z, yaw, seed, model, fx: Math.sin(yaw), fz: Math.cos(yaw), length }
    stalls.push(car)
    add(lots, parkingKey(x, z), car)
    for (let a = Math.floor((x - 3) / 8); a <= Math.floor((x + 3) / 8); a++)
      for (let b = Math.floor((z - 3) / 8); b <= Math.floor((z + 3) / 8); b++)
        add(blockers, a + 1024 * b, car)
  }
  let i = 2
  for (let n = 0; n < words[1]; n++) stall(words[i++] / 10, words[i++] / 10, words[i++] / 10000, words[i++])
  fourthStalls(stall)
  millStalls(stall)
  // The small storefront lots lie outside the striped campus lot survey.
  // Leave a clear approach to the bagel shop and the aisle through to Dunn.
  for (const bay of [1, 3, 4, 6, 9, 12, 14, 15, 18, 19, 23])
    stall(-218.41 + bay * 2.98, 191.34, bay % 3 ? Math.PI : 0, 31 + bay * 7)
  for (const bay of [2, 5, 8, 13, 17, 20])
    stall(-218.41 + bay * 2.98, 202.1, bay % 2 ? 0 : Math.PI, 49 + bay * 5)
  stall(-122.42, -582.96, Math.PI, 22)
  stall(-133.78, -582.96, 0, 32)
  stall(909.12, 259.99, Math.PI / 2, 17)
  stall(909.12, 271.8, -Math.PI / 2, 36)
  stall(909.12, 286.4, Math.PI / 2, 11)
  stall(894.48, 286.1, 0, 30)
  stall(905.1, 286.1, Math.PI, 13)
  // Lower-detail meshes reuse the GLB vertex buffers and paint textures.
  const indices = carModels.map(() =>
    [0, 1].map(() => {
      const count = words[i++]
      const ids = new Uint16Array(raw, i * 2, count)
      i += count
      return ids
    }),
  )
  if (words.length !== i) throw Error('Unexpected parking data length')
  function clear(x: number, z: number) {
    const near = blockers.get(Math.floor(x / 8) + 1024 * Math.floor(z / 8))
    if (near)
      for (const c of near) {
        const dx = x - c.x,
          dz = z - c.z
        if (Math.abs(dx * c.fx + dz * c.fz) < c.length * 0.5 + 0.13 && Math.abs(dx * c.fz - dz * c.fx) < 1.12)
          return false
      }
    return true
  }
  return { stalls, lots, indices, clear }
}

export type Parking = ReturnType<typeof readParking>
