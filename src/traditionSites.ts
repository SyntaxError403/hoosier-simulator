// Where the campus traditions happen. World metres, X east and Z south.
// Herman B Wells Plaza, between the Rose Well House and Owen Hall, which stands
// behind the bench. Position from OpenStreetMap node 2716373772;
// he faces southwest, away from Owen Hall. `a` turns the bench as `seat` does.
export const wellsSpot = { x: 214.3, z: -14.3, a: -Math.PI / 4 }
// Where the map and journal set you down, facing him.
export const wellsView = [212.2, -12.2, 45, -14]
// Matches fountainCenter in fountain.ts. The pool is 1.26 times longer north to south.
export const splashPool = { x: 658.95, z: -216.34, rim: 7.16, stretch: 1.26, reach: 15 }

// The bench, its statue and the wall behind, in bench-local terms.
export function onWellsBench(x: number, z: number) {
  const { x: u, z: v, a } = wellsSpot
  const along = Math.cos(a) * (x - u) - Math.sin(a) * (z - v),
    out = Math.sin(a) * (x - u) + Math.cos(a) * (z - v)
  return Math.abs(along) < 1.15 && out > -1 && out < 0.75
}

export type Tradition = 'wells' | 'fountain'

export function traditionAt(x: number, z: number): Tradition | undefined {
  if (Math.hypot(x - wellsSpot.x, z - wellsSpot.z) < 3.2) return 'wells'
  const { x: u, z: v, stretch, reach } = splashPool
  if (Math.hypot(x - u, (z - v) / stretch) < reach) return 'fountain'
}

// Where a jump from (x, z) comes down: the near side of the pool, clear of the sculpture.
export function splashLanding(x: number, z: number) {
  const { x: u, z: v, rim, stretch } = splashPool
  const east = x - u,
    south = (z - v) / stretch
  const d = Math.hypot(east, south) || 1
  return { x: u + (east / d) * rim * 0.75, z: v + (south / d) * rim * 0.75 * stretch }
}

// x, z, height, crown radius, trunk radius, pale sycamore bark
export const plazaTrees: [number, number, number, number, number, boolean?][] = [
  [642.7, -233.5, 18, 8.5, 0.46],
  [676.6, -234.2, 11, 4.5, 0.24],
  [642.5, -208, 15, 6.5, 0.32],
  [677.5, -198, 17, 7.5, 0.42, true],
  [680.5, -211.5, 13, 5, 0.26],
  [606, -211, 14, 6.5, 0.34],
  [621, -210, 11, 4.5, 0.24],
  [613, -192, 14, 6, 0.3],
  [636, -184, 15, 7, 0.36],
  [681.5, -184, 15, 7, 0.36],
  [698, -171, 16, 8, 0.4],
  [624, -169, 16, 8, 0.4],
]

export function onPlazaTrunk(x: number, z: number) {
  return plazaTrees.some(([u, v, , , r]) => Math.hypot(x - u, z - v) < r + 0.25)
}
