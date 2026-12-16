import { box, m, type Mat } from './builder'
import { greekHouse, type HouseSpec } from './greekHouse'
import type { HousingSite } from './housingSite'
import { level } from './site'
import type { MapData } from './world'

// Each entry lies on a surveyed front wall. The views are on the concrete
// walk layer, facing the corresponding entry across the lawn or forecourt.
const houses: Record<string, HouseSpec> = {
  // East Third Street, west to east
  BL990D: {
    name: 'Delta Phi Epsilon', letters: 'ΔΦΕ', colors: ['#4b295f', '#ffdc84'],
    entry: [317.47, 293.86], view: [316, 258, 178, 9],
    wall: 'red', floors: 2, roof: 'gable', pitch: 5.1, gables: 2, chimney: true,
    porch: 'tudor', porchWidth: 4.55, bay: 2.65,
  },
  BL990E: {
    name: 'Alpha Phi', letters: 'ΑΦ', colors: ['#72263b', '#f2efe7'],
    entry: [377.52, 278.88], view: [372, 258.33, 165, 10],
    wall: 'stone', floors: 2, roof: 'hip', pitch: 3.6, chimney: true,
    porch: 'arched', porchWidth: 10.88, columns: 4, bay: 2.9,
  },
  BL990F: {
    name: 'Pi Beta Phi', letters: 'ΠΒΦ', colors: ['#75263c', '#bce6fb'],
    entry: [450.74, 278.31], view: [455, 258.17, 192, 13],
    wall: 'white', floors: 2, roof: 'hip', pitch: 3.1, shutters: true, chimney: true,
    porch: 'colonnade', porchWidth: 6.8, columns: 2, bay: 3.55,
  },
  BL990H: {
    name: 'Kappa Kappa Gamma', letters: 'ΚΚΓ', colors: ['#18335d', '#b3dfff'],
    entry: [534.44, 291.61], view: [534, 258.17, 179, 9],
    wall: 'brick', floors: 2, roof: 'hip', pitch: 4.8, dormers: 5, chimney: true,
    porch: 'arched', porchWidth: 4.8, bay: 2.7,
  },
  // IU's footprint retains the previous house name. See the Panhellenic listing.
  BL990J: {
    name: 'Theta Phi Alpha', letters: 'ΘΦΑ', colors: ['#1d3762', '#ffe2a3'],
    entry: [674.79, 298.73], view: [669.5, 258, 173, 10],
    wall: 'brick', floors: 3, roof: 'hip', pitch: 3.2, dormers: 3, chimney: true,
    porch: 'arched', porchWidth: 11.4, columns: 4, bay: 3.05,
  },

  // Woodlawn and Eagleson avenues
  BL990N: {
    name: 'Kappa Alpha Theta', letters: 'ΚΑΘ', colors: ['#211e1b', '#ffce62'],
    entry: [239.34, -401.35], view: [261, -399, 276, 13],
    wall: 'stone', floors: 2, roof: 'gable', gables: 2, pitch: 5.35, chimney: true,
    porch: 'tudor', porchWidth: 6.15, bay: 2.55,
  },
  BL990M: {
    name: 'Delta Gamma', letters: 'ΔΓ', colors: ['#233e62', '#f6cecf'],
    entry: [862.68, -99.43], view: [892, -105, 259, 8],
    wall: 'red', floors: 2, roof: 'hip', pitch: 4.3, shutters: true, dormers: 5, chimney: true,
    porch: 'balcony', porchWidth: 6.4, bay: 2.95,
  },
  BL990R: {
    name: 'Kappa Delta', letters: 'ΚΔ', colors: ['#194939', '#fffbed'],
    entry: [1005.96, -932.38], view: [1026.33, -919, 303, 8],
    wall: 'white', floors: 2, roof: 'hip', pitch: 4.2, dormers: 4, shutters: true,
    porch: 'pediment', porchWidth: 11.7, columns: 6, bay: 3.22,
  },
  BL990S: {
    name: 'Alpha Chi Omega', letters: 'ΑΧΩ', colors: ['#823036', '#fff8e9'],
    entry: [1078.82, -923.82], view: [1058.5, -940.83, 130, 8],
    wall: 'white', floors: 2, roof: 'hip', pitch: 4.8, dormers: 8, shutters: true,
    porch: 'arched', porchWidth: 11.65, columns: 4, bay: 3.95,
  },
  BL990T: {
    name: 'Zeta Tau Alpha', letters: 'ΖΤΑ', colors: ['#126878', '#f5f5e6'],
    entry: [1134.37, -996.57], view: [1115.67, -1012.33, 130, 9],
    wall: 'brick', floors: 3, roof: 'hip', pitch: 1.6, shutters: true,
    porch: 'balcony', porchWidth: 8.8, columns: 4, bay: 3.35,
  },
  BL990Z: {
    name: 'Alpha Epsilon Phi', letters: 'ΑΕΦ', colors: ['#22553d', '#fff9e9'],
    entry: [1223.88, -1135.84], view: [1203.83, -1144, 112, 6],
    wall: 'white', floors: 2, roof: 'hip', roofTint: 'brown', pitch: 3.45, shutters: true,
    porch: 'balcony', porchWidth: 8.2, columns: 4, bay: 2.85,
  },
  BL991D: {
    name: 'Gamma Phi Beta', letters: 'ΓΦΒ', colors: ['#5e3e32', '#f9cfca'],
    entry: [1182.74, -1266.99], view: [1208, -1278, 246, 2],
    wall: 'stone', floors: 2, roof: 'gable', roofTint: 'brown', pitch: 2.7, gables: 2,
    porch: 'canopy', porchWidth: 5.6, bay: 3.52,
  },
  BL991E: {
    name: 'Alpha Gamma Delta', letters: 'ΑΓΔ', colors: ['#892536', '#ffe397'],
    entry: [1248.30, -1315.07], view: [1226, -1309.5, 76, 13],
    wall: 'stone', floors: 2, roof: 'hip', pitch: 3.7, dormers: 3,
    porch: 'colonnade', porchWidth: 10.95, columns: 4, bay: 3.4,
  },

  // David Baker Avenue and Fisher Court
  BL991G: {
    name: 'Sigma Delta Tau', letters: 'ΣΔΤ', colors: ['#244861', '#f6e2b2'],
    entry: [1375.64, -1491.86], view: [1356.83, -1493, 94, 12],
    wall: 'stone', floors: 2, roof: 'hip', pitch: 2.45, roofTint: 'brown',
    porch: 'canopy', porchWidth: 5.4, bay: 2.65,
  },
  BL991K: {
    name: 'Sigma Kappa', letters: 'ΣΚ', colors: ['#68384f', '#f5cdcf'],
    entry: [1304.27, -1566.98], view: [1329.5, -1571.83, 259, 11],
    wall: 'red', floors: 3, roof: 'gable', pitch: 5.3, gables: 2, chimney: true,
    porch: 'arched', porchWidth: 6.4, bay: 2.95,
  },
  BL991J: {
    name: 'Chi Omega', letters: 'ΧΩ', colors: ['#812735', '#ffdd79'],
    entry: [1364.09, -1606.02], view: [1339, -1597, 70, 10],
    wall: 'tan', floors: 2, roof: 'flat', roofTint: 'brown',
    porch: 'canopy', porchWidth: 3.95, columns: 0, bay: 3.9,
  },
  BL991M: {
    name: 'Alpha Omicron Pi', letters: 'ΑΟΠ', colors: ['#a32b38', '#fffbea'],
    entry: [1286.37, -1620.21], view: [1310, -1626.83, 254, 6],
    wall: 'red', floors: 3, roof: 'hip', pitch: 3.2, dormers: 3,
    porch: 'colonnade', porchWidth: 10.65, columns: 4, bay: 3.2,
  },
  BL991Q: {
    name: 'Delta Zeta', letters: 'ΔΖ', colors: ['#24513b', '#ffcfde'],
    entry: [1250.76, -1678.12], view: [1267.33, -1695.17, 224, 2],
    wall: 'stone', floors: 2, roof: 'hip', pitch: 1.95,
    porch: 'colonnade', porchWidth: 12.7, columns: 6, bay: 2.84,
  },
  BL991R: {
    name: 'Phi Mu', letters: 'ΦΜ', colors: ['#9f4260', '#fff5ed'],
    entry: [1249.84, -1769.18], view: [1232.83, -1750, 42, 10],
    wall: 'brick', floors: 3, roof: 'hip', pitch: 2.9, shutters: true,
    porch: 'balcony', porchWidth: 8.75, columns: 4, bay: 3.3,
  },
  BL991W: {
    name: 'Alpha Xi Delta', letters: 'ΑΞΔ', colors: ['#183c69', '#ffe8a7'],
    entry: [856.03, -1948.58], view: [838.33, -1931, 45, 11],
    wall: 'brick', floors: 2, roof: 'hip', roofTint: 'brown', pitch: 3.8, dormers: 5,
    porch: 'colonnade', porchWidth: 8.1, columns: 4, bay: 2.75,
  },
  BL991Y: {
    name: 'Alpha Delta Pi', letters: 'ΑΔΠ', colors: ['#286493', '#fffdf2'],
    entry: [810.53, -2028.26], view: [821, -2017, 317, 18],
    wall: 'brick', floors: 2, roof: 'hip', pitch: 4.4, dormers: 8,
    porch: 'pediment', porchWidth: 12.45, columns: 4, bay: 3.55,
  },
}

// Four glazed bays, each under a separate projecting cap, break up the
// two-storey stone entry front of Chi Omega on the bend in David Baker.
function chiOmegaFront() {
  const [x, z] = houses.BL991J.entry
  const yaw = Math.atan2(-17.14, 5.63)
  const plinth = level(x, z) + .78
  function piece(mat: Mat, u: number, y: number, v: number, w: number, h: number, depth: number) {
    box(mat, x + u*Math.cos(yaw) + v*Math.sin(yaw), plinth+y,
      z - u*Math.sin(yaw) + v*Math.cos(yaw), w, h, depth, 0, 1, yaw)
  }
  for (const u of [-6.3, -2.1, 2.1, 6.3]) {
    const low = Math.abs(u) < 3 ? 3.6 : .06
    piece(m.pane, u, (8.3+low)/2, .28, 3.48, 8.3-low, .09)
    for (const y of [2.2, 4.18, 6.24, 8.18]) {
      if (y>low) piece(m.iron,u,y,.35,3.56,.09,.1)
    }
    for (const d of [-1.12, 0, 1.12]) piece(m.iron,u+d,(8.3+low)/2,.36,.065,8.3-low,.09)
    piece(m.roof,u,8.39,.51,3.86,.26,2.05)
    piece(m.iron,u,8.55,.51,3.96,.12,2.15)
  }
  for (const u of [-8.4,-4.2,0,4.2,8.4]) {
    const low = u === 0 ? 3.6 : 0
    piece(m.stone,u,(low+8.25)/2,.28,.69,8.25-low,1.1)
  }
}

export function sororitySites(buildings: MapData['buildings']): HousingSite[] {
  const footprints = new Map(buildings.map(b => [b.code, b]))
  const sites: HousingSite[] = []
  for (const [code, spec] of Object.entries(houses)) {
    const b = footprints.get(code)
    if (!b) continue
    const site = greekHouse(b, spec, 'Sorority')
    if (code === 'BL991J') {
      const exterior = site.draw
      site.draw = group => {
        exterior(group)
        chiOmegaFront()
      }
    }
    sites.push(site)
  }
  return sites
}
