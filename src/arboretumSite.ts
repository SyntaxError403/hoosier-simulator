// Metres east and south from the project origin. IU footprints BL161C and
// BL200C locate the gateway roof and the lift core, respectively.
export const gateX = 651.255,
  gateZ = -541.36
export const towerX = 604.58,
  towerZ = -459.71
export const arboretumView = [651.2, -573.8, 180, 0.7]
export const carillonView = [632, -487, 225, 21]
export const gatePiers = [
  [-3.1, -1.39],
  [3.1, -1.39],
  [-3.1, 1.39],
  [3.1, 1.39],
  [0, 0],
]
export const wallRuns = [
  [645.35, -537.04, 645.35, -554.45],
  [645.35, -554.45, 642.49, -557.12],
  [657.18, -537.04, 657.18, -554.45],
  [657.18, -554.45, 660.08, -557.12],
]
export const gardenTrees = [
  [638.62, -551.3, 18.9],
  [636.2, -543.3, 7.4],
  [636.95, -525.8, 11.3],
  [661.2, -547.1, 10.2],
  [663.8, -554.4, 17.6],
  [671.9, -538.1, 15],
  [675.2, -508.9, 16.2],
  [682.3, -542.3, 12.4],
  [614.1, -534.3, 11.6],
  [599, -518, 16],
  [649.3, -497.4, 9.7],
  [666.4, -488, 13.9],
]
export const towerPiers = Array.from({ length: 6 }, (_, k) => {
  const a = (k * Math.PI) / 3
  return [towerX + 3.73 * Math.cos(a), towerZ + 3.73 * Math.sin(a), a]
})
const rect = (x: number, z: number, w: number, d = w) => [x - w / 2, x + w / 2, z - d / 2, z + d / 2]
export const wallSeats = Array.from({ length: 9 }, (_, i) => [
  gateX + (i - 4) * 0.756,
  -530.8 - 0.052 * (i - 4) ** 2,
])
export const parkLamps = [
  [658.64, -543.26],
  [643.2, -537.2],
  [662.3, -530.9],
  [639.41, -510.11],
  [626.2, -493.8],
  [611.3, -483.25],
]
export const arboretumBounds = [
  ...parkLamps.map(([x, z]) => rect(x, z, 0.43)),
  ...gatePiers.map(([a, b]) => rect(gateX + a, gateZ + b, 1.02)),
  rect(gateX, -545.18, 1.23),
  ...towerPiers.map(([x, z, a]) =>
    rect(x, z, 0.7 + 0.74 * Math.abs(Math.cos(a)), 0.7 + 0.74 * Math.abs(Math.sin(a))),
  ),
  ...gardenTrees.map(([x, z, h]) => rect(x, z, h * 0.038)),
  ...wallRuns.flatMap(([a, b, c, d]) => {
    if (a === c) return [rect(a, (b + d) / 2, 0.46, Math.abs(d - b))]
    return Array.from({ length: 12 }, (_, i) => rect(a + ((c - a) * i) / 11, b + ((d - b) * i) / 11, 0.47))
  }),
  ...wallSeats.map(([x, z]) => rect(x, z, 0.78, 0.54)),
  ...[-1, 1].map((s) => rect(gateX + 2.77 * s, -533.98, 1.04, 2.5)),
]
