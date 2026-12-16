// The Tennis Center (BL602) has a north vestibule. The central event floor
// uses the surveyed court elevation, with access from the apron.
export const marathonView = [397, -1815.8, 180, 7]
export const inMarathon = (x: number, z: number) => Math.abs(x - 397) < 23.7 && z > -1832.6 && z < -1795.8
export const parties = [
  { x: 974, z: -869, yaw: 270, street: 'Eagleson Avenue' },
  { x: 1186, z: -1218, yaw: 270, street: 'Greek Row' },
  { x: 1373, z: -1402, yaw: 0, street: 'North campus' },
  { x: 1292, z: -1707, yaw: 0, street: 'Fraternity row' },
]
export type Party = (typeof parties)[number]
export function tableView(p: Party) {
  return [p.x + (p.yaw ? 2.22 : 0), p.z + (p.yaw ? 0 : 2.22), p.yaw, -19]
}
export function socialSpace(x: number, z: number) {
  if (Math.abs(x - 397) < 24.3 && z > -1833.9 && z < -1795) {
    const side = Math.abs(x - 397)
    if (z < -1831.93) return side < 2.43
    return side < 23.58 && z < -1795.93 && !(side < 10.36 && z > -1803.6)
  }
  for (const p of parties) {
    const a = Math.abs(x - p.x),
      b = Math.abs(z - p.z)
    if (a < (p.yaw ? 1.44 : 0.61) && b < (p.yaw ? 0.61 : 1.44)) return false
  }
  return undefined
}
