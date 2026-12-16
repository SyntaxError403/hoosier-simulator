// Local east/south metre grid. The three anchor buildings already have City
// of Bloomington polygons in campus.json. Match only these exact records.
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
    view: [-897.35, -640.9, 38, 11],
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
]
export const millFloor = 10.38
export const door = -898
export const desks = [
  [-890, -645.1],
  [-885, -645.1],
  [-890, -650],
  [-885, -650],
]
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
  [-908.12, -637.03],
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
  if (x < -997 || x > -875 || z < -800 || z > -570) return
  if (z < -741 || (z < -732 && x < -922)) return 'Upland Brewing Company'
  if ((x < -932 && z > -635) || (x < -920 && z > -614 && z < -579)) return 'The Forge'
  if (x < -931 || z > -614) return 'Trades District'
  if (z < -713) return 'Soma Coffeehouse · The Kiln'
  if (z < -689) return 'The Kiln'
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
  // Mill perimeter remains solid except at the south entrance and event space.
  if (x > -903.36 && x < -878.82 && z > -652.72 && z < -638) {
    if (z >= -639.25) return Math.abs(x - door) < 1.12
    if (x <= -902.83 || x >= -879.84 || z <= -652.19) return false
    if (x > -900.34 && x < -899.63 && z < -642.12) return false
    if (Math.abs(x + 894) < 0.43 && Math.abs(z + 646) < 0.43) return false
    if (desks.some(([a, b]) => Math.abs(x - a) < 1.9 && Math.abs(z - b) < 1.42)) return false
    return true
  }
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
    [-903.29, -900.76, -895.24, -889.8, -884.4, -879.3].some(
      (a) => Math.abs(x - a) < 0.32 && Math.abs(z + 636.73) < 0.32,
    )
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
  if (x > -905.7 && x < -890.1 && z <= -723.35 && z >= -727.65)
    return z >= -725.2 ? 12.64 : 12.64 - 0.171 * Math.ceil((-725.2 - z) / 0.35)
  if (x <= -903.44 || x >= -879.14 || z <= -652.72 || z >= -633.55) return
  if (x < -900 && z < -642.51)
    return millFloor + Math.min(3.285, 0.171 * Math.ceil((-642.51 - z) / 0.32) + 0.084)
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
