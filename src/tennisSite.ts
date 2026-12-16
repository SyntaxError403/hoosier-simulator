// Woodlawn's ten mapped doubles outlines, in the local campus survey frame.
// Positive v follows the sidelines south. Keep the public east-west path between banks.
export const woodlawn = { x: 320.2, z: -380.04, angle: 0.0078 }
export const halfWidth = 37.8,
  inner = 2.65,
  outer = 38.1,
  row = 20.12,
  spacing = 14.58
const c = Math.cos(woodlawn.angle),
  s = Math.sin(woodlawn.angle)
export const banks = [
  { sign: -1, y: 3.06 },
  { sign: 1, y: 2.68 },
]
export function courtWorld(u: number, v: number) {
  return { x: woodlawn.x + u * c - v * s, z: woodlawn.z + v * c + u * s }
}
function local(x: number, z: number) {
  const dx = x - woodlawn.x,
    dz = z - woodlawn.z
  return { u: dx * c + dz * s, v: dz * c - dx * s }
}
export const courts = banks.flatMap(({ sign, y }, b) =>
  Array.from({ length: 5 }, (_, i) => {
    const u = (i - 2) * spacing,
      v = sign * row
    return { u, v, y, id: b * 5 + i + 1, ...courtWorld(u, v) }
  }),
)
export type Court = (typeof courts)[number]
const entry = courtWorld(-3.4, -row + 14.8)
export const tennisView = [entry.x, entry.z, 14, -6]
export function courtAt(x: number, z: number, margin = 0) {
  if (Math.abs(x - woodlawn.x) > 39 + margin || Math.abs(z - woodlawn.z) > 39 + margin) return
  const { u, v } = local(x, z)
  if (Math.abs(u) > halfWidth + margin || Math.abs(v) > outer + margin || Math.abs(v) < inner - margin) return
  const i = Math.max(0, Math.min(4, Math.round(u / spacing) + 2))
  return courts[(v < 0 ? 0 : 5) + i]
}
export function tennisGround(x: number, z: number, ground: number) {
  const { u, v } = local(x, z)
  const f = Math.min(
    1,
    Math.max(0, (halfWidth + 5 - Math.abs(u)) / 3),
    Math.max(0, (outer + 5 - Math.abs(v)) / 3),
  )
  const grade = 2.77 - 0.19 * Math.min(1, Math.max(-1, v / inner))
  return ground + (grade - ground) * f * f * (3 - 2 * f)
}
// Gaps centered on each baseline let walkers reach every court from the path.
export const gateHalf = 1.15
export const benches = [-1.5 * spacing, 1.5 * spacing]
export function tennisBlocked(x: number, z: number) {
  const court = courtAt(x, z, 0.32)
  if (!court) return false
  const { u, v } = local(x, z),
    d = Math.abs(v),
    a = Math.abs(u - court.u)
  if (Math.abs(u) >= halfWidth - 0.3 || d >= outer - 0.3) return true
  if (d <= inner + 0.3) return a > gateHalf - 0.3
  if (Math.abs(d - row) < 0.29 && a < 6.68) return true
  return d < inner + 1.35 && benches.some((px) => Math.abs(u - px) < 1.62)
}
