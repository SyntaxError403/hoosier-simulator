// In-game pickup points. View is a clear place to stand beside the pair,
// angled towards the curb. Parked scooters lie parallel to that curb.
export const pickupRange = 4.25
const sites: [string, number, number, number, number?][] = [
  ['Sample Gates', -17.76, 0.24, 60, 3.5],
  ['Von Lee', -78.4, -4.65, 8],
  ['Kirkwood & Dunn', -170.5, 4.45, 155],
  ['Courthouse Square', -617, -44, 270],
  // Continue the line of bike racks westward, away from the Mill steps.
  ['Trades District · The Mill', -908.67, -628.35, 0],
  ['Dunn Meadow', 91.82, -144.93, 315],
  ['Memorial Union', 204.84, -198.2, 90],
  ['Ballantine Hall', 413, 41.3, 180],
  ['Eskenazi Museum', 545.7, -231.7, 90],
  ['Showalter Fountain', 642, -216.34, 0],
  ['Jacobs School of Music', 868, 9, 180],
  ['Wells Library', 837.78, -427.37, 135],
  ['Kelley', 644.5, -557.4, 90],
  ['O’Neill', 773.75, -559.85, 90],
  ['Luddy Hall', 337.83, -742.62, 135],
  ['Woodlawn & 10th', 278.5, -576.5, 0],
  ['Fee Lane', 653.4, -954, 90],
  ['Greek Row', 1040, -1371.5, 180],
  ['Memorial Stadium', 82.55, -1449.4, 90],
  ['Assembly Hall', 358.7, -1505, 90],
  ['Bill Armstrong Stadium', 1040, -1462, 270],
]
export const pickupSites = sites.map(([name, x, z, angle, distance = 2.65]) => {
  const bearing = (angle * Math.PI) / 180
  const right = Math.cos(bearing),
    forward = Math.sin(bearing)
  const pair = [-0.56, 0.56].map((offset) => ({
    x: x + distance * forward + right * offset,
    z: z - distance * right + forward * offset,
    heading: bearing + 1.12,
  }))
  // Follow the north flower bed, keeping the central walk unobstructed.
  if (name === 'Sample Gates') {
    pair[0] = { x: -13.89, z: -1.44, heading: (132 * Math.PI) / 180 }
    pair[1] = { x: -14.97, z: -2.32, heading: (144 * Math.PI) / 180 }
  }
  return { name, view: [x, z, angle, -15], pair }
})
