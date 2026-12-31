// Local east/south metre grid. The three anchor buildings already have City
// of Bloomington polygons in campus.json. Match only these exact records.
import { terrace, benches } from './millSite'
export const tradePins = [
  {
    name: 'The Mill',
    label: 'The Mill',
    alias: 'Trades District Dimension Mill coworking demo day 642 N Madison',
    view: [-911, -625.5, 39, 10],
  },
  {
    name: 'The Mill · Event hall',
    label: 'Event hall',
    alias: 'Trades District inside demo day founders',
    view: [-890, -641, 0, -2],
  },
  {
    name: 'The Forge',
    label: 'Forge',
    alias: 'Trades District Tech Center Maker Way 617 N Madison demo day',
    view: [-921.6, -602.45, 268, 14],
  },
  {
    name: 'The Kiln',
    label: 'Kiln',
    alias: 'Trades District Showers pergola 648 N Madison',
    view: [-920, -703, 68, 4],
  },
  {
    name: 'Soma Coffeehouse · The Kiln',
    label: 'Soma',
    alias: 'Trades District juice bar 648 North Madison demo day',
    view: [-903.7, -733.5, 157, 4],
  },
  {
    name: 'Upland Brewing Company',
    label: 'Upland',
    alias: 'Brewpub West 11th Street',
    view: [-948, -735.6, 34, 6],
  },
  {
    name: 'The Mill · Coworking',
    label: 'Coworking',
    alias: 'Dimension Mill upstairs classroom cafe offices Taliaferro kitchen bike room',
    view: [-902.95, -662, 30, -6],
  },
]
export const millFloor = 10.38
export const door = -898
export const loft = millFloor + 3.285
export const hallStair = {
  start: -642.51,
  end: -652.94,
  run: 0.32,
  count: 19,
}
export const hallRise = (loft - millFloor) / hallStair.count
export const stageX = -890
export const demoDayUrl = 'https://innovate.iu.edu/signature-events/demo-day-26.html'
// IU's FAQ order. Keep the model with the nameplate even when the audience
// density changes. Campus IDs select the simulator's shared campus avatars.
export const judgeSeats = [
  { name: 'Sue Aquila', campusId: 3, glasses: true, shirt: 0x292b34, hair: [2, 2, 2] },
  { name: 'Dr. Jennifer Satterfield-Siegel', campusId: 3, glasses: true, shirt: 0x293854, complexion: [.44, .32, .28] },
  { name: 'Mike Kelly', campusId: 0, glasses: true, shirt: 0x282634, hair: [1.65, 1.21, 1] },
  { name: 'Bill White', campusId: 0, glasses: true, shirt: 0x232e49, hair: [5, 5, 5] },
  { name: 'David Glass', campusId: 0, glasses: false, shirt: 0x52828a },
  { name: 'Kristin Marcuccilli Green', campusId: 1, glasses: false, shirt: 0xc99042, hair: [5, 4, 2.3] },
].map((profile, i) => ({
  ...profile,
  x: stageX + (i < 3 ? -3.08 : 3.08) + ((i % 3) - 1) * 1.49,
  z: -648.61,
}))
export const demoJudges = judgeSeats.map(({ name }) => name)
export const seatRows = Array.from({ length: 7 }, (_, i) => -647.66 + i * 1.005)
export const seatXs = [-1, 1].flatMap((side) =>
  Array.from({ length: 8 }, (_, i) => stageX + side * (1.06 + i * 0.58)),
)
// Level 1, AIA Indiana submission p.6, rotated with north toward -Z.
// Each room uses a local frame: u runs along the entry wall, d goes inside.
function room(
  label: string,
  x: number,
  z: number,
  width: number,
  depth: number,
  face: 'east' | 'west' | 'south',
  kind = 'studio',
) {
  const nx = face === 'east' ? 1 : face === 'west' ? -1 : 0,
    nz = face === 'south' ? 1 : 0
  const point = (u: number, d: number): [number, number] => [x + nz * u - nx * d, z - nx * u - nz * d]
  return { label, x, z, width, depth, nx, nz, point, kind }
}
export const millRooms = [
  room('CLASSROOM', -912.85, -675.61, 5.68, 11.85, 'south', 'class'),
  room('108', -905.7, -684.44, 5.98, 4.18, 'east', 'meeting'),
  room('102', -905.7, -679.9, 3, 4.18, 'east', 'meeting'),
  room('103', -905.7, -676.85, 3, 4.18, 'east', 'meeting'),
  room('PODCAST', -901.85, -683.35, 4.1, 4.09, 'south'),
  room('STUDIO 01', -897.7, -683.35, 4.1, 4.09, 'south'),
  room('STUDIO 02', -893.45, -683.35, 4.3, 4.09, 'south'),
  room('STUDIO 03', -889.45, -684.45, 3.58, 2.99, 'south'),
  room('STUDIO 04', -885.1, -682.2, 10.45, 5.4, 'west'),
  room('STUDIO 05', -889.45, -679.42, 2.73, 4.27, 'west'),
  room('STUDIO 06', -889.45, -676.65, 2.73, 4.27, 'west'),
  room('STUDIO 07', -889.45, -672.25, 6, 9.75, 'west'),
  room('STUDIO 08', -889.45, -666.15, 6.1, 9.75, 'west'),
  room('STUDIO 09', -889.45, -660.1, 5.9, 6.75, 'west'),
  room('BIKE ROOM', -881.1, -657.15, 2.96, 5.89, 'south', 'bike'),
]
// Approximate office subdivisions within the south extension. Keep the
// event floor below independent even where its chairs share these coordinates.
export const wingRooms = [-650.21, -645.97, -641.73].map((z, i) =>
  room('TALIAFERRO 0' + (i + 1), -884.56, z, 4.2, 4.68, 'west', 'private'),
)
export const westDoor = -672.35
export const receptionDesk = { x: -913.61, z: -670.18, width: 3.55, depth: 0.836 }
export const westSteps = 21,
  westEnd = -917.14 - westSteps * 0.275
export const westStep = (x: number) =>
  loft - 0.17 * Math.min(westSteps, Math.max(0, Math.ceil((-917.14 - x) / 0.275)))
// Raised walk (21) on the Level 1 plan, AIA Indiana, The Mill, p. 6.
// The south end crosses directly over the public entrance.
export const gallery = {
  foot: -889,
  rise: (loft - millFloor) / 20,
  run: 0.32,
  steps: 20,
  outer: -636.35,
  inner: -638.68,
  end: westDoor + 1.71,
  corner: -905.16,
}
export const railX = (z: number) => gallery.corner + 0.405 * (z - gallery.outer)
// Two seats per table, aligned with the rail or the diagonal brick facade.
export const galleryTables = [
  ...[-897.2, -901.42].map((x) => ({ x, z: gallery.outer - 0.49, angle: 0 })),
  ...[-643.7, -649.3, -655, -660.65, -666.3].map((z) => ({
    x: z > -663 ? railX(z) + 0.54 : -904.08 + 0.405 * (z - gallery.inner),
    z,
    angle: -Math.atan2(1, 0.405),
  })),
]
export const patioBeds = [-648, -655.8, -661.5, -667.2].map((z) => ({ x: railX(z) - 0.76, z }))
export const patioSide = { edge: -908.4, centre: -638.27, run: 0.31, rise: 0.166, steps: 8 }
export function galleryHeight(x: number) {
  return (
    millFloor +
    gallery.rise * Math.min(gallery.steps, Math.max(0, Math.ceil((gallery.foot - x) / gallery.run)))
  )
}
export function galleryStep(active: boolean, x: number, z: number, u: number, v: number) {
  const { foot, outer, inner, end } = gallery
  const stair = v < outer - 0.46 && v > inner + 0.46
  const landing = u > -916.95 && u < -916.48
  // Switch levels only at the bottom tread or the upper entrance landing.
  if (!active) {
    if (!((x >= foot && u < foot && stair) || (z <= end - 0.72 && v > end - 0.72 && landing))) return
  }
  if (u >= foot) return stair ? 'exit' : 'blocked'
  if (v <= end - 0.72) return landing ? 'exit' : 'blocked'
  if (v < end + 0.3) return landing ? 'deck' : 'blocked'
  // This level alone has furniture. The event entrance stays open below.
  for (const table of galleryTables) {
    const dx = u - table.x,
      dz = v - table.z
    if (Math.abs(dx) > 1.3 || Math.abs(dz) > 1.3) continue
    const c = Math.cos(table.angle),
      s = Math.sin(table.angle)
    const along = Math.abs(dx * c - dz * s),
      across = Math.abs(dx * s + dz * c)
    if (Math.hypot(dx, dz) < 0.61 || (along < 1.16 && across < 0.49)) return 'blocked'
  }
  if (v > outer - 0.35 || u < railX(v) + 0.39) return 'blocked'
  if (u > foot - gallery.steps * gallery.run) return stair ? 'deck' : 'blocked'
  if (v < inner + 0.38 && u > Math.max(-916.58, -903.78 + 0.405 * (v - inner))) return 'blocked'
  return 'deck'
}
export const workTables = [-679.5, -673.6, -667.7].flatMap((z) => [-899.45, -893.35].map((x) => [x, z]))
workTables.push([-886.7, -655.27])
// The five extra six-place banks occupy the infilled south bay.
export const southTables = [
  [-896, -648.28],
  [-889.85, -648.28],
  [-896, -644.44],
  [-889.85, -644.44],
  [-896, -640.87],
]
export const cafeSeats = [
  [-905.2, -654.68],
  [-904.5, -657.4],
]
export function millWest(z: number) {
  return Math.max(-915.8, -902.89 + 0.405 * (z + 638.68))
}
const deskClear = (x: number, z: number, tables: number[][]) =>
  !tables.some(([a, b]) => Math.abs(x - a) < 2.45 && Math.abs(z - b) < 1.64)
export function southAccess(x: number, z: number) {
  return (
    x >= -900.34 &&
    x < -879.95 &&
    z > -652.18 &&
    z < -639.58 &&
    (x > -899.61 || (z < -650.07 && z > -651.99)) &&
    deskClear(x, z, southTables) &&
    roomClear(x, z, wingRooms)
  )
}
function roomClear(x: number, z: number, rooms: typeof millRooms) {
  for (const { x: a, z: b, nx, nz, width, depth, kind } of rooms) {
    const u = Math.abs((x - a) * nz - (z - b) * nx),
      d = -(x - a) * nx - (z - b) * nz
    if (u > width / 2 + 0.29 || d < -0.29 || d > depth + 0.29) continue
    if (u > width / 2 - 0.3 || d > depth - 0.3 || (d < 0.32 && u > 0.55)) return false
    if (kind === 'bike') return d < 1.48 || (x < -881.85 && x > -882.27)
    if (kind === 'class') return d < 1.15 || d > 10.35 || u < 0.42
    if (d > depth * 0.57 - 1.18 && d < depth * 0.57 + 1.18 && u < Math.min(width * 0.31, 2.1)) return false
  }
  return true
}
// Cross the rail only through the side opening at the kitchen landing.
export function wingStep(upper: boolean, x: number, z: number, u: number, v: number) {
  const entering = x < -900.34 && u >= -900.34
  const leaving = x >= -900.34 && u < -900.34
  const crossing = (entering || leaving) && z < -650.07 && z > -651.99
  if (!upper && !crossing) return
  if (crossing && u < -900.34 && upper) return 'landing'
  return southAccess(u, v) ? 'wing' : 'blocked'
}
function loftAccess(x: number, z: number) {
  if (x < millWest(z) + 0.29 || x > -879.87 || z < -687.26) return false
  if (z > -653.19) return Math.abs(x + 901.26) < 1
  if (!roomClear(x, z, millRooms)) return false
  if (x > -900.25 && x < -891.1 && z > -657.71 && (z > -654.1 || z < -655.68)) return false
  if (x < -905.43 && x > -910.91 && z > -669.4 && z < -662.2) return false
  if (
    Math.abs(x - receptionDesk.x) < receptionDesk.width / 2 + 0.29 &&
    Math.abs(z - receptionDesk.z) < receptionDesk.depth / 2 + 0.29
  )
    return false
  if (cafeSeats.some(([a, b]) => Math.hypot(x - a, z - b) < 1.22)) return false
  return deskClear(x, z, workTables)
}
export const patios = [
  [-949, -600.8],
  [-945, -600.8],
  [-945, -598.3],
  [-903, -729.35],
  [-893, -729.35],
  [-955, -754],
  [-959, -754],
  [-955, -758],
  [-959, -758],
]
export const planters = [
  [-910.18, -640.61],
  [-902.74, -632.27],
  [-894.97, -632.27],
  [-883.29, -632.27],
  [-910.85, -717],
  [-910.85, -710.54],
  [-910.85, -699.41],
  [-909.86, -729],
  [-886.45, -728.34],
  [-938.01, -608.61],
  [-938.01, -590.21],
  [-949.43, -749.83],
  [-933.27, -749.83],
  [-928.93, -749.83],
]
export const racks = [
  [-906.45, -631],
  [-905.52, -631],
  [-904.6, -631],
  [-914.51, -697],
  [-915.49, -697],
  [-916.47, -697],
]
export const fixtures = [
  [-919.45, -633.63],
  [-917.85, -654.98],
  [-920.75, -687.91],
  [-919.41, -724.58],
  [-936.78, -612.85],
  [-936.78, -581.87],
]
export function tradeName(x: number, z: number) {
  if (x > -874.8 && x < -812 && z < -566 && z > -699) {
    if (x < -827 && z > -606) return 'Showers Administration Building'
    return x < -827 ? 'Trades District' : 'North Morton Street'
  }
  if (x < -997 || x > -875 || z < -800 || z > -570) return
  if (z < -741 || (z < -732 && x < -922)) return 'Upland Brewing Company'
  if ((x < -932 && z > -635) || (x < -920 && z > -614 && z < -579)) return 'The Forge'
  if (x < -931 || z > -614) return 'Trades District'
  if (z < -713) return 'Soma Coffeehouse · The Kiln'
  if (z < -689) return 'The Kiln'
  if (z <= -652.7 && z >= -687.54 && x > millWest(z) && x < -879.55) return 'The Mill · Coworking'
  if (x > -903.5 && x < -879 && z < -638.75 && z > -652.7) return 'The Mill · Event hall'
  return 'The Mill'
}
export function tradeShell(first: number[]) {
  const [x, z] = first
  switch (x + ',' + z) {
    case '-879.35,-687.94':
      return 'The Mill'
    case '-939.99,-596':
      return 'The Forge'
    case '-890.13,-723.44':
      return 'The Kiln'
    case '-881.9,-704.67':
      return 'The Kiln · East'
    case '-940.95,-789.5':
      return 'Upland Brewing Company'
  }
}
export function tradesAccess(x: number, z: number) {
  if (x < -982 || x > -875 || z < -795 || z > -575) return
  if (Math.abs(x + 897) < 0.77 && z > -621 && z < -583) return false
  if (x >= westEnd && x < -915.05 && Math.abs(z - westDoor) < 1.83)
    return Math.abs(z - westDoor) < (x < -917.14 ? 1.38 : 1.05)
  // Only the stair landing joins the event floor to the upper workspaces.
  if (z <= -652.72 && z >= -687.94 && x > millWest(z) - 0.48 && x < -879.1) return loftAccess(x, z)
  if (x > -903.36 && x < -878.82 && z > -652.72 && z < -638) {
    if (z >= -639.25) return Math.abs(x - door) < 1.12
    if (z <= -652.19) return Math.abs(x + 901.26) < 1
    if (x <= -902.83 || x >= -879.84) return false
    if (x > -900.34 && x < -899.63 && z < -642.12) return false
    if (
      Math.abs(x - stageX) < 5.64 &&
      Math.abs(x - stageX) > 0.57 &&
      seatRows.some((row) => Math.abs(row - z) < 0.52)
    )
      return false
    if (Math.abs(x - stageX) < 5.65 && z < -648.15 && z > -649.97 && Math.abs(x - stageX) > 0.55) return false
    if (Math.abs(x - stageX) < 5.8 && z < -650.02) return false
    if (x > -882.11 && z > -646.65 && z < -641.15) return false
    return true
  }
  if (z > -638.5 && z < -636.35 && x >= -895.39 && x < gallery.foot) return false
  if (
    x >= patioSide.edge - patioSide.run * patioSide.steps &&
    x < -907.95 &&
    Math.abs(z - patioSide.centre) < 1.44
  )
    return Math.abs(z - patioSide.centre) < 0.91
  if (x > -908.66 && x <= -903.36 && z > -643.94 && z < -633.55)
    return (
      x > -908 &&
      z > -643.1 &&
      x < Math.min(-903.36, -903.64 + 0.405 * (z + 638.68)) &&
      Math.hypot(x + 904.82, z + 636.61) > 0.3 &&
      Math.hypot(x - railX(-639.41) - 0.29, z + 639.41) > 0.31
    )
  if (
    x < -908 &&
    x > -921 &&
    patioBeds.some((b) => {
      const u = x - b.x,
        v = z - b.z
      return Math.abs(0.927 * u - 0.375 * v) < 1.45 && Math.abs(0.375 * u + 0.927 * v) < 2.48
    })
  )
    return false
  if (terrace.some(([a, b]) => Math.hypot(x - a, z - b) < 1.19)) return false
  if (benches.some(([a, b]) => Math.abs(x - a) < 1.13 && Math.abs(z - b) < 0.48)) return false
  if (planters.some(([a, b]) => Math.abs(x - a) < 1.37 && Math.abs(z - b) < 0.636)) return false
  if (racks.some(([a, b]) => Math.abs(x - a) < 0.25 && Math.abs(z - b) < 0.6)) return false
  if (fixtures.some(([a, b]) => Math.hypot(x - a, z - b) < 0.35)) return false
  if (z > -636.5 && z < -633.56 && [-901.26, -893.17, -886.33, -881.1].some((a) => Math.abs(x - a) < 0.24))
    return false
  if (z > -727.66 && z < -723.1 && [-903.24, -893.21].some((a) => Math.abs(x - a) < 0.24)) return false
  if (z > -727.66 && z < -723.1 && [-905.7, -890.1].some((a) => Math.abs(x - a) < 0.19)) return false
  if (
    z > -638.5 &&
    z < -636.1 &&
    [-902.03, -900.14, -895.54].some((a) => Math.abs(x - a) < 0.32 && Math.abs(z + 636.61) < 0.32)
  )
    return false
  if (x > -907.93 && x < -903.38 && z > -645.5 && z < -635.72) return false
  if (x > -938.8 && x < -937.65 && z > -600.39 && z < -593.11) return false
  if (
    z < -690.5 &&
    z > -724.9 &&
    Math.abs(x + 909.25) < 0.32 &&
    Math.abs((z + 723.38) / 4.1 - Math.round((z + 723.38) / 4.1)) < 0.08
  )
    return false
  if (patios.some(([a, b]) => Math.hypot(x - a, z - b) < 1.12)) return false
  // The old GIS shell includes fragments of floor above the Forge courtyard.
  if (x > -953.18 && x < -939.6 && z < -596.65 && z > -604.88) return true
}
export function millHeight(x: number, z: number) {
  if (x >= westEnd && x < -915.05 && Math.abs(z - westDoor) < 1.83) return westStep(x)
  if (x > -905.7 && x < -890.1 && z <= -723.35 && z >= -727.65)
    return z >= -725.2 ? 12.64 : 12.64 - 0.171 * Math.ceil((-725.2 - z) / 0.35)
  if (z <= -652.72 && z >= -687.54 && x > millWest(z) && x < -879.55) return loft
  if (
    x >= patioSide.edge - patioSide.steps * patioSide.run &&
    x <= patioSide.edge &&
    Math.abs(z - patioSide.centre) < 1.44
  )
    return millFloor - patioSide.rise * Math.ceil((patioSide.edge - x) / patioSide.run)
  if (x > -908.4 && x <= -903.36 && z > -643.55 && z < -633.55)
    return z <= -636.35 ? millFloor : millFloor - 0.162 * Math.ceil((z + 636.35) / 0.35)
  if (x <= -903.44 || x >= -879.14 || z <= -652.72 || z >= -633.55) return
  if (x < -900 && z < hallStair.start)
    return millFloor + hallRise * Math.min(hallStair.count, Math.ceil((hallStair.start - z) / hallStair.run))
  return z <= -636.35 ? millFloor : millFloor - 0.162 * Math.ceil((z + 636.35) / 0.35)
}

// The city's hard-surface layer predates several Trades plazas. Extend that
// layer itself so ground rendering, map and procedural tree rejection agree.
export function tradePavement(tiles: Map<number, Int16Array[][][]>, unit: number) {
  function rectangle(x: number, a: number, z: number, b: number, layer = 3) {
    for (let i = Math.floor(x / unit); i <= Math.floor(a / unit); i++)
      for (let j = Math.floor(z / unit); j <= Math.floor(b / unit); j++) {
        const X = i * unit,
          Z = j * unit
        const left = Math.round(100 * Math.max(x - X, 0)),
          right = Math.round(100 * Math.min(a - X, unit))
        const top = Math.round(100 * Math.max(z - Z, 0)),
          bottom = Math.round(100 * Math.min(b - Z, unit))
        if (left >= right || top >= bottom) continue
        const key = i + 128 * j
        let layers = tiles.get(key)
        if (!layers) {
          layers = Array.from({ length: 8 }, () => [])
          tiles.set(key, layers)
        }
        layers[layer].push([new Int16Array([left, top, right, top, right, bottom, left, bottom])])
      }
  }
  rectangle(-933.1, -925.15, -737, -567, 2) // North Madison
  rectangle(-1035, -930, -633, -625, 2) // Maker Way
  rectangle(-924.66, -921.8, -737, -576)
  rectangle(-936.7, -934.18, -737, -577)
  rectangle(-954.7, -936.3, -606.5, -594.6)
  rectangle(-941.1, -936.3, -618.5, -580)
  rectangle(-921.95, -878, -640.4, -622.9)
  rectangle(-922, -906, -693.5, -637)
  rectangle(-906.2, -902.8, -655, -638.5)
  rectangle(-917.1, -901.6, -727, -690)
  rectangle(-921.9, -880.97, -731.7, -722.8)
  rectangle(-915.83, -913.19, -737.25, -731.6)
  rectangle(-898.87, -896.41, -737.25, -731.6)
  rectangle(-963.68, -951.4, -761.66, -748.85)
  rectangle(-952, -919, -750.74, -747.58)
}
