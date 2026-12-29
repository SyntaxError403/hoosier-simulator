import { fourthPorch } from './fourthSites'
import { attachStreets, type StreetData, type Front, type Link } from './streetData'
import { garageWalls, garageX, garageZ } from './clarkSite'
import { fijiBounds } from './fijiSite'
import { studioWalls, studioTrees } from './studioSite'
import { inFootballBowl } from './sideline'
import { tradeShell, tradesAccess, tradeName, millHeight, tradePavement } from './tradesSite'
import { tennisBlocked } from './tennisSite'
import { luddyApproach } from './luddySite'
import {onApproach,ballantineStep} from './ballantineSite'
import {lawnClearance} from './museumSite'
import {parking} from './kirkwoodSite'
import { readParking, type Parking } from './parkingData'
import { socialSpace } from './eventSites'
import { arboretumBounds, towerX, towerZ } from './arboretumSite'
import { readSurfaces, paved, type Surfaces } from './surfaces'
import { unionBlocks } from './unionSite'
import { connections, freeVerge } from './paths'
import { trackBlocked } from './trackSite'
import { pubBounds } from './pubSite'
import { inside, level, field, setLand, walkable, clamp } from './site'

export type Poly = number[][]
export type Road = { p: Poly; name: string; type: string; oneWay?: number }
export type Building = Road & { front?: Front; h?: number; holes?: Poly[]; floors?: number; source?: string; code?: string }
export type MapData = {
  links?: Link[]
  parking?: Parking
  surfaces: Map<number, Surfaces>
  roads: Road[]
  buildings: Building[]
  bounds: number[]
  fields: Poly[]
  woods: Poly[]
  water: Poly[]
  trees: Poly
}
export const unit = 112
export const cell = (x: number, z: number) => Math.floor(x / unit) + 128 * Math.floor(z / unit)
export type District = {
  surface?: Surfaces
  walks?: Surfaces
  blocks: Building[]
  roads: Road[]
  woods: Poly[]
  fields: Poly[]
  water: Poly[]
  trees: Poly
  obstacles: Poly[]
  yards?: [number, number, number][]
  approaches?: [number,number,number,number][]
}
export const districts = new Map<number, District>()
export const auditoriumView = [673.4, -213, 84, 12]
const custom = [
  ...garageWalls,
  [1824,1824.53,45.76,48.02], // Tool rack against the rear garage wall.
  // Clark Street front steps, hedge and two tree trunks.
  [1858.55,1859.8,45.05,46.97], [1859,1860.55,47.35,53.53],
  [1863.67,1864.33,44.52,45.18], [1862.8,1863.2,54.12,54.52],
  ...fijiBounds,
  [-769.67,-762.69,-25.81,-13.08], // Alley Bar beyond the larger shared GIS shell
  [-566.55,-562.06,9.39,11.2],[-557.44,-552.95,9.39,11.2], // FARM patio rails
  [109.81,112.19,-195.07,-192.93], // Dunn Meadow balloon basket
  // Copy shop sign, storefronts, patio and East Studio sculpture.
  [-139.85,-139.3,-577.45,-574.9],[-134.45,-120.56,-587.02,-586.18],
  [-708.63,-701.39,126.89,132.56],[-702.56,-701.42,121.9,137.55],[-673.5,-669.68,141.6,160.6],
  [-670,-666.48,143.8,146.9],[-670,-664.85,153.68,160.45],[-670,-668.54,147.85,153.66],
  [912.98,913.86,258.4,290.5],[891,913.86,289.93,291.78],
  [930.36,936.82,255.26,256.86],[936.82,975.04,255.89,257.2],
  [897.6,901,288.88,290.54],
  ...studioTrees.map(([x,z]) => [x-.16,x+.19,z-.16,z+.16]),
  [901.98,902.13,231,232.7],[905.87,906.02,231,232.7],
  [902.94,905.06,226,228], [930.8,933.6,219.4,220.08],
  // Shopfront setbacks, Vid porch and Yogi’s fenced tables.
  [-639.24,-617.03,-209.24,-208.59],[-634.18,-631.82,-211.96,-209.2],
  [-617.55,-616.51,-196.6,-167.8], [-593.44,-592.44,-189.35,-167.9],
  [-594.46,-593.38,-179.5,-169.28],
  [-593.32,-592.3,-254.44,-233.01],[-593.31,-571.44,-233.5,-232.61],
  [-595.24,-593.25,-253,-240.64],[-595.24,-593.25,-236.57,-233.86],
  [-629.18,-628.19,-272.54,-259.21],[-655.45,-629.1,-259.41,-258.7],
  [-616.45,-615.74,-297.28,-276.98],[-624.94,-615.98,-313.9,-297.18], // Sports frontage and fenced patio
  [646, 672.3, -180.2, -171.9], // Lilly Library stairs
  [406.85, 409.15, -1378.2, -1376.3], // DeVault flagpole
  ...[[853,-1.7],[853,-12.3],[857,-7],[849,-7]].map(([x,z])=>[x-.52,x+.52,z-.52,z+.52]),
  [861.76,862.24,1.44,4.56], [854.36,855.04,103.5,106.5], // Jacobs wayfinding
  [-95.65, -37, 10.3, 35.5],
  [-79,-55,35.5,45],
  ...[ -152.54,-150.85,-149.16 ].map(x=>[x-.72,x+.72,186.84,188.37]),
  [-35.14,-33.42,73.78,79.72],[-35.14,-33.42,81.55,84.14],
  [-185.38,-182.62,205.94,206.8],
  [-35.24,-33.76,65.89,69.41],[-33.45,-33.29,63.96,64.12],
  [-33.86,-33.28,58.15,58.75],[-33.82,-33.28,49.13,49.62],
  ...parking.map(([x,z])=>[x-2.29,x+2.29,z-.93,z+.93]),
  [-189, -180, -11.8, -10.4],
  [-107, -96, -32, -12],
  [-133.73, -114.93, 12.78, 39.34],
  // Front fence breaks line up with the two recessed doors.
  [-133.8,-131.86,10.35,10.5],[-129.37,-121.13,10.35,10.5],[-118.7,-114.87,10.35,10.5],
  [-133.8,-133.65,10.35,12.8],[-115.02,-114.85,10.35,12.8],
  ...[1.874,8.733,11.632,17.536].map(u=>[-115.9-u,-113.96-u,10.75,12.34]),
  [-133.72,-133.51,39.3,44.4],[-133.72,-133.51,47.6,52.2],
  [-133.73,-114.86,51.93,52.24],[-118.4,-114.86,39.34,52.12],
  [-133.39,-125.54,49.66,51.9],[-124.38,-119.85,49.33,51.92],
  ...[-131.4,-128.4,-125.4,-122.4].flatMap(x=>[41.9,48.19].map(z=>[x-1.08,x+1.08,z-.49,z+.49])),
  [-151,-149.86,-27.65,-25.39],
  [-151,-150.3,-33.83,-28.75],
  [-55,-37.1,35.5,51.8],
  [-202, -183.5, 11, 45],
  [675, 694, -584.58, -582.53],
  [714.66, 742, -584.41, -582.37],
  [664.72, 666.84, -629.7, -606.62],
  [677.9, 682.8, -581.6, -579.4],
  [729, 734, -579.65, -578.98],
  [771.65, 776.75, -578.66, -578.18],
  ...pubBounds,
  ...arboretumBounds,
  ...unionBlocks,
  [133.51, 136.08, -35.38, -32.89],
  [191.55, 195.45, 8.28, 10.19],
  [191.55, 195.45, 11.41, 13.32],
  [193.33, 193.68, 10.61, 11.19],
  [90.28, 90.7, -165.95, -156.6],
  [93.92, 94.34, -165.95, -156.6],
  [146.17, 146.59, -169.7, -160.3],
  [149.64, 150.06, -169.7, -160.3],
  [-202, -151, -54, -11.8],
  [-56.2,-55.6,-25.89,-25.27],
  [-67.23,-66.63,-15.92,-15.32],
  [-44.2,-43.61,-15.63,-15.03],
  [-53.44,-52.84,-46.33,-45.73],
  [-74, -58, -11.2, -10],
  [-54, -37, -11.2, -10],
  [-9.5, 10.68, -81, -14],
  [-2.9, 4.2, -14, -12.15],
  [10.68, 47.9, -80.7, -33.46],
  [26.7, 31.8, -33.46, -29.8],
  [-6, 14.8, 16.39, 40.8],
  [-8.91, 17.7, 23.55, 39.4],
  [-3.04, 17.51, 39.4, 79.57],
  [-12.5, -8.9, 28.9, 34.0],
  [68.5, 121.5, -90, -47],
  [89, 97, -47, -41],
  [12.38, 14.5, -11.6, -11],
  [-11.35, -10.54, 19.06, 21.2],
]
function region(i: number, j: number) {
  const k = i + j * 128
  if (!districts.has(k))
    districts.set(k, { roads: [], fields: [], water: [], woods: [], blocks: [], obstacles: [], trees: [] })
  return districts.get(k)!
}
function index(p: Poly, pad: number, put: (d: District) => void) {
  const xx = p.map((a) => a[0]),
    zz = p.map((a) => a[1])
  const x0 = Math.floor((Math.min(...xx) - pad) / unit),
    x1 = Math.floor((Math.max(...xx) + pad) / unit)
  const z0 = Math.floor((Math.min(...zz) - pad) / unit),
    z1 = Math.floor((Math.max(...zz) + pad) / unit)
  for (let i = Math.max(-13, x0); i <= Math.min(28, x1); i++)
    for (let j = Math.max(-26, z0); j <= Math.min(7, z1); j++) put(region(i, j))
}
export async function loadWorld(withParking = true) {
  const streets = fetch('/streets.json',{signal: AbortSignal.timeout?.(8000)}).then(r => r.json() as Promise<StreetData>)
    .catch(error => { console.warn('Street survey unavailable', error); return undefined })
  const lots = withParking ? fetch('/parking.bin').then(r => r.arrayBuffer()).then(readParking)
    .catch(error => { console.warn('Campus parking unavailable', error); return undefined }) : undefined
  const [data, heights, vector, walks]: [MapData, ArrayBuffer, ArrayBuffer, ArrayBuffer] = await Promise.all([
    fetch('/campus.json').then((r) => r.json()),
    fetch('/height.bin').then((r) => r.arrayBuffer()),
    fetch('/surfaces.bin').then((r) => r.arrayBuffer()),
    fetch('/walks.bin').then((r) => r.arrayBuffer()),
  ])
  if (heights.byteLength !== 1088 * 896 * 2) throw Error('Invalid height grid')
  attachStreets(data, await streets)
  data.surfaces = readSurfaces(vector, unit)
  tradePavement(data.surfaces, unit)
  for (const [key, s] of data.surfaces) {
    const j = Math.round(key / 128)
    region(key - j * 128, j).surface = s
  }
  for (const [key, s] of readSurfaces(walks, unit)) {
    const j = Math.round(key / 128)
    region(key - j * 128, j).walks = s
  }
  const interior = new Map<Poly, Poly[]>()
  for (const p of connections) data.roads.push({ name: '', type: 'footway', p })
  for (const r of data.roads) index(r.p, 10, (d) => d.roads.push(r))
  for (const [x, z] of data.trees) region(Math.floor(x / unit), Math.floor(z / unit)).trees.push([x, z])
  for (const k of ['woods', 'water', 'fields'] as const)
    for (const p of data[k])
      index(p, 1, (d) => {
        d[k].push(p)
        if (k === 'water') d.obstacles.push(p)
      })
  for (const p of studioWalls) index(p, 1, (d) => d.obstacles.push(p))
  for (const [x0, x1, z0, z1] of custom) {
    const p = [
      [x0, z0],
      [x0, z1],
      [x1, z1],
      [x1, z0],
    ]
    index(p, 1, (d) => d.obstacles.push(p))
  }
  for (const b of data.buildings) {
    const x = b.p.reduce((s, a) => s + a[0], 0) / b.p.length,
      z = b.p.reduce((s, a) => s + a[1], 0) / b.p.length
    if (
      // The open Clark garage uses the individual wall colliders above.
      (b.source === 'city' && Math.abs(x - (garageX - 4.075)) < 0.1 && Math.abs(z - garageZ) < 0.1) ||
      b.code === 'BL161C' ||
      (x >= -202 && x < -34 && Math.abs(z) < 51) ||
      ['Franklin Hall', 'Bryan Hall', 'Student Building', 'Memorial Stadium'].includes(b.name)
    )
      continue
    // The projection on College is an outdoor stair, not a full-height wing.
    // Keep the step bounds solid when cutting it back to the actual wall.
    if (x < -690 && z > 120 && z < 140 && b.p.some(([u,v]) => Math.abs(u + 708.54) < .04 && Math.abs(v - 132.48) < .04)) {
      b.p = b.p.filter(([u])=>u > -706)
    }
    // At the narrow Mother Bear’s parcel the measured roof includes the pitched gable.
    if (b.name === "Mother Bear's Pizza" && x < 960) b.h = 4.21
    const trades = x < -870 && x > -985 && z < -565 && z > -800 && tradeShell(b.p[0])
    if (trades && !b.name) b.name = trades
    if (
      !trades &&
      // Keep the Clark house collision polygon and map outline, omit its generic shell.
      !(b.type === 'house' && x > 1840 && x < 1858 && z > 44 && z < 54) &&
      b.code !== 'BL602' &&
      b.code !== 'BL153' &&
      b.code !== 'BL001C' &&
      b.code !== 'BL200C' &&
      b.code !== 'BL451' &&
      b.code !== 'BL452' &&
      ![
        'Colstone Square',
        'Simon Skjodt Assembly Hall',
        'Daniel Kirkwood Observatory',
        'Monroe County Courthouse',
        'Herman B Wells Library',
        'IU Auditorium',
      ].includes(b.name)
    )
      region(Math.floor(x / unit), Math.floor(z / unit)).blocks.push(b)
    if (b.holes) interior.set(b.p, b.holes)
    index(b.p, 0.5, (d) => d.obstacles.push(b.p))
  }
  const solid = (x: number, z: number, p: Poly) =>
    inside(x, z, p) && !interior.get(p)?.some((hole) => inside(x, z, hole))
  const [west, north, east, south] = data.bounds
  data.parking = await lots
  setLand(new Int16Array(heights), (x, z) => {
    const tradeAccess = tradesAccess(x, z)
    if (tradeAccess !== undefined) return tradeAccess
    if (tennisBlocked(x,z) || fourthPorch(x,z)) return false
    if (luddyApproach(x, z) === null) return false
    const event = socialSpace(x,z)
    if (event !== undefined) return event
    if (data.parking && !data.parking.clear(x, z)) return false
    if (onApproach(x,z)) return typeof ballantineStep(x,z)==='number'
    if (x>560&&x<572&&z< -241&&z> -253&&!lawnClearance(x,z))return false
    if (x > 205.44 && x < 208.17 && z >= -195 && z <= -170) return true
    if (((x - 658.95) / 7.95) ** 2 + ((z + 216.34) / 9.96) ** 2 < 1) return false
    if (x > 925 && x < 1156 && z < -1460 && z > -1700 && trackBlocked(x, z)) return false
    if (x < west || z < north || x > east || z > south) return false
    const dx = Math.abs(x - field[0]),
      dz = Math.abs(z - field[1])
    if (dx < 5.8 && z - field[1] > 136.88 && z - field[1] < 142.3) return false
    if (dx < 97 && dz < 133) {
      if (inFootballBowl(x,z)) return !(dx < 0.5 && Math.abs(dz - 57) < 0.6)
      if (z - field[1] < 125 && (dx / 97) ** 2 + (dz / 132) ** 2 < 1.08) return false
    }
    const d = districts.get(cell(x, z))
    if (d) {
      for (const p of d.obstacles)
        if (
          solid(x, z, p) ||
          solid(x + 0.24, z, p) ||
          solid(x - 0.24, z, p) ||
          solid(x, z + 0.24, p) ||
          solid(x, z - 0.24, p)
        )
          return false
    }
    return true
  })
  return data
}
// Match the walk mesh above the terrain. Keep the underlying elevation
// field unchanged so other geometry still meets the ground.
export function walkLift(x: number, z: number) {
  if (Math.abs(x-1253.45)<3.55 && z>=-804 && z<=-795)
    return Math.max(.03,level(1253.45,-804)+Math.min(18,1+Math.floor((z+804)/.37))*.15-level(x,z))
  const floor = millHeight(x, z)
  if (floor !== undefined) return floor - level(x, z)
  if (x > 698 && x < 708 && z > -228 && z < -205) {
    // The auditorium faces a few degrees off the map grid.
    const u = z + 216.79 - (x - 706.58) * .01265
    const d = x - 706.58 + (z + 216.79) * .01265
    if (Math.abs(u) <= 10.55 && d >= -7.2 && d <= 0) {
      const rise = .15 * Math.min(5, 1 + Math.floor((d + 7.2) / .42))
      return Math.max(.029, level(699.45, -216.7) + rise - level(x, z))
    }
  }
  if (z >= -574.63 && z < -530.47 && Math.abs(x - 651.255) <= (z < -537 ? 5.94 : 2.19)) return 0.038
  const tile = districts.get(cell(x, z))?.walks
  if (!tile) return 0
  return paved(tile, x - unit * Math.floor(x / unit), z - unit * Math.floor(z / unit)) ? 0.029 : 0
}
export function landing(x: number, z: number, bounds: number[]) {
  x = clamp(x, bounds[0], bounds[2])
  z = clamp(z, bounds[1], bounds[3])
  if (walkable(x, z)) return [x, z]
  for (let r = 0.6; r <= 155; r += 0.82) {
    const n = Math.max(12, Math.round(r * 2.8))
    for (let j = 0; j < n; j++) {
      const a = (2 * Math.PI * j) / n,
        u = x + r * Math.sin(a),
        v = z + r * Math.cos(a)
      if (walkable(u, v)) return [u, v]
    }
  }
  return [-17.76, 0.24]
}
export function districtName(x: number, z: number) {
  const trade = tradeName(x, z)
  if (trade) return trade
  if (Math.hypot(x - field[0], z - field[1]) < 160)
    return inFootballBowl(x,z) ? 'Football field' : 'Memorial Stadium'
  if (x > -159 && x < -133 && z < -12 && z> -48) return z< -33?'Hartzell’s':'Greetings · North Dunn'
  if(x > -136 && x < -114 && z > 39.34 && z < 52.25)return 'KOK · The Backyard'
  if (x > -136 && x < -114 && Math.abs(z)<13) return 'Kilroy’s on Kirkwood'
  if (x >= -38 && x < -19 && z >=34 && z <58) return 'Starbucks · Indiana Ave'
  if (x >= -37 && x < -19 && z >=58 && z <71) return 'BuffaLouie’s · The Gables'
  if (x > -99 && x < -70 && Math.abs(z) < 13) return 'IU Innovates'
  if (x < -32 && x > -600 && Math.abs(z) < 16) return 'Kirkwood Avenue'
  if (Math.abs(z) < 17 && x >= -32 && x < 31) return 'Sample Gates'
  if (Math.hypot(x - 193.5, z - 10.8) < 18) return 'Rose Well House'
  if (Math.hypot(x - 49, z - 86) < 35) return 'Kirkwood Observatory'
  if (x > -703 && x < -616 && z > -16 && z < 12) return 'Fountain Square Mall'
  if (Math.hypot(x + 659, z + 57) < 59) return 'Courthouse Square'
  if (x > 22 && x < 188 && z > -218 && z < -125) return 'Dunn Meadow'
  if (x > 184 && x < 404 && z > -205 && z < -51) return 'Indiana Memorial Union'
  if(x>541&&x<622&&z> -330&&z< -213)return 'Eskenazi Museum of Art'
  if (x >= 672 && x < 708 && z > -242 && z < -193) return 'IU Auditorium'
  if (x>431&&x<468&&z>=-47&&z< -18.5)return 'Ballantine Hall'
  if (x > 608 && x < 707 && z > -254 && z < -181) return 'Showalter Fountain'
  if (x > 755 && x < 926 && z > -548 && z < -408) return 'Herman B Wells Library'
  if (Math.hypot(x - 136, z + 34) < 15) return 'Sundial Circle'
  if (Math.hypot(x - towerX, z - towerZ) < 45) return 'Metz Bicentennial Carillon'
  if (x > 555 && x < 755 && z > -557 && z < -380) return 'Cox Arboretum'
  if (x >= 752 && x < 811 && z > -712 && z < -548) return 'O’Neill School · SPEA'
  if (x > 640 && x < 752 && z > -766 && z < -548) return 'Hodge Hall · Kelley'
  if (x >= 31 && x < 195 && z > -26 && z < 56) return 'Dunn’s Woods'
  let nearest = 56,
    name = 'IU Bloomington'
  const here = cell(x, z)
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++)
      for (const b of districts.get(here + i + j * 128)?.blocks || []) {
        if (!b.name || b.name.length > 35) continue
        for (const pt of b.p) {
          const dist = Math.hypot(x - pt[0], z - pt[1])
          if (dist < nearest) {
            name = b.name
            nearest = dist
          }
        }
      }
  return name
}

export function treeSite(x: number, z: number, clearance: number) {
  const d = districts.get(cell(x, z))
  if (!d) return true
  if (d.surface && paved(d.surface, x - unit * Math.floor(x / unit), z - unit * Math.floor(z / unit)))
    return false
  return freeVerge(x, z, d.roads, clearance) && !d.obstacles.some((p) => inside(x, z, p))
}
