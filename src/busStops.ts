// Sightseeing loops on the simulator’s lane guides. Each pair is the
// stopping point on the lane and the landing on its right-hand sidewalk.
const routes: [string, number, number, number, number, number][][] = [
  [
    ['Sample Gates', -26, 17, -20.6, 17, 270],
    ['Dunn Meadow', 99, -216, 99, -210.2, 0],
    ['Woodlawn Avenue', 269, -510, 274.7, -510, 270],
    ['Memorial Stadium', 190, -1389, 190, -1395.3, 180],
    ['North Dunn Street', -158, -1200, -163, -1200, 90],
    ['Kirkwood & Dunn', -145, -118, -150.8, -118, 90],
  ],
  [
    ['Indiana & 10th', -13, -568, -13, -561.2, 0],
    ['Cox Arboretum', 616, -564, 616, -557.8, 0],
    ['Fee Lane', 656, -864, 661.6, -864, 270],
    ['Assembly Hall', 516, -1391, 516, -1397, 180],
    ['Luddy Hall', 263, -599, 259, -599, 90],
    ['Seventh Street', 118, -220, 118, -225.2, 180],
  ],
]
export const busPins = routes.flatMap((stops, line) =>
  stops.map(([stop, x, z, u, v, yaw], i) => ({
    name: 'Bus · ' + stop,
    label: 'Bus',
    alias: 'Campus bus shuttle ' + (line ? 'Fee Lane' : 'Stadium'),
    view: [u, v, yaw, 2],
    stop,
    x,
    z,
    line,
    i,
  })),
)
export type BusPin = (typeof busPins)[number]
