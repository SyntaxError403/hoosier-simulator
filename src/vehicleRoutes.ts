import { CatmullRomCurve3, Vector3 } from 'three/webgpu'

// Lane guides in the same metre grid as campus.json. Offset from the
// surveyed centerlines onto the travel lane, with entry/exit arcs at turns.
export type Path = [number, number][]
const start: Path = [
  [-21.14, 3.6],
  [-22, 1.62],
  [-23.7, 0.16],
  [-24.9, -1.48],
]
const indiana: Path = [
  ...start,
  [-25.8, -4.2],
  [-26.25, -9],
  [-26.4, -38],
  [-27.4, -59],
  [-29, -107],
  [-30.5, -161],
  [-30.7, -206],
]
const seventh: Path = [
  ...indiana,
  [-30.4, -211],
  [-28.3, -215.3],
  [-24.6, -217.4],
  [-15, -217.7],
  [67, -217],
  [174, -216.2],
  [257, -215.5],
]
const tenth: Path = [
  [278, -566.65],
  [359, -565.4],
  [482, -563.55],
  [553, -563.25],
  [608, -563.75],
  [641, -564.15],
]
const north: Path = [
  ...seventh,
  [263, -215.8],
  [268, -217],
  [271.5, -221.1],
  [272, -229],
  [268.8, -549],
  [269.5, -558],
  [272, -563.9],
  ...tenth,
]
const stadium: Path = [
  ...indiana,
  [-31, -230],
  [-32.9, -564],
  [-36, -948],
  [-43.8, -1358],
  [-44, -1374],
  [-42, -1379.7],
  [-38, -1382.4],
  [-25, -1383.1],
  [63, -1384],
]
const kirkwood: Path = [...start, [-27, -1.79], [-34, -1.75], [-56, -1.61], [-78, -1.51]]
const woodlawn: Path = [
  [268.6, -578],
  [264.1, -765],
  [261.7, -865],
  [257, -951],
  [255, -970],
  [251.3, -1254],
  [251.6, -1279],
  [257.5, -1328],
  [257.4, -1377],
]
const east: Path = [
  [276, -1385.6],
  [596, -1387.25],
  [653, -1387.6],
  [702, -1388.25],
  [884, -1376.5],
  [965, -1374.9],
  [1036, -1372.8],
]
const fee: Path = [
  [655, -579],
  [661.6, -749],
  [650.5, -955],
  [653, -990],
  [663.3, -1094],
  [667.8, -1207],
  [666.2, -1268],
  [661.8, -1328],
  [656.3, -1378],
]
export type Stop = { name: string; via: string; path: Path; exit: [number, number, number, number] }
export const stops: Stop[] = [
  { name: 'IU Innovates', via: 'Kirkwood · Von Lee', path: [...kirkwood, [-83, -2]], exit: [-83, -6.2, 0, 9] },
  {
    name: 'The Upstairs Pub',
    via: 'Kirkwood · Dunnkirk Square',
    path: [...kirkwood, [-139, -1.3], [-164, -1.46]],
    exit: [-166.9, 6.65, 180, 8],
  },
  {
    name: 'Courthouse Square',
    via: 'Downtown Bloomington',
    path: [
      ...kirkwood,
      [-142, -1.3],
      [-276, -1.85],
      [-388, -2.65],
      [-547, -3.37],
      [-594, -3.7],
      [-602, -6.6],
      [-604, -14],
      [-604, -41],
    ],
    exit: [-611, -44, 270, 13],
  },
  {
    name: 'Indiana Memorial Union',
    via: 'Dunn Meadow · 7th St',
    path: [...seventh, [302, -215.55]],
    exit: [302, -210, 180, 9],
  },
  {
    name: 'Eskenazi Museum of Art',
    via: '7th St · Indiana Arc',
    path: [
      ...seventh,
      [357, -214.92],
      [369, -214.7],
      [376, -213.8],
      [384, -214.8],
      [471, -214.5],
      [556, -214.22],
    ],
    exit: [552, -227, 35, 11],
  },
  {
    name: 'Showalter Fountain',
    via: '7th St · Fine Arts Plaza',
    path: [
      ...seventh,
      [357, -214.92],
      [369, -214.7],
      [376, -213.8],
      [384, -214.8],
      [471, -214.5],
      [620, -214.4],
      [628, -214],
      [632, -209],
      [634, -198],
      [642, -191.6],
      [650, -191.5],
    ],
    exit: [651, -197, 20, 5],
  },
  {
    name: 'Kelley & O’Neill',
    via: 'Woodlawn · 10th St',
    path: [...north, [675, -564], [704, -564], [734, -562.3], [756, -561.6]],
    exit: [751, -575.6, 338, 9],
  },
  {
    name: 'Memorial Stadium',
    via: 'Indiana Ave · Red Lot',
    path: [...stadium, [76, -1384.15]],
    exit: [76.45, -1393, 0, 7],
  },
  {
    name: 'Assembly Hall',
    via: '17th St · Athletics',
    path: [...stadium, [255, -1385.5], [366, -1386]],
    exit: [366, -1395, 0, 6],
  },
  {
    name: 'Bill Armstrong Stadium',
    via: 'Woodlawn · Little 500',
    path: [
      ...seventh,
      [262, -216],
      [268, -219],
      [272, -227],
      [269, -554],
      ...woodlawn,
      [258, -1381],
      [262, -1385],
      ...east,
      [1052, -1373],
      [1058, -1376],
      [1060, -1384],
      [1060, -1450],
      [1057, -1456],
      [1040, -1457],
    ],
    exit: [1040, -1462, 0, 9],
  },
]
// Two continuous sightseeing loops. They don't represent a timetable.
export const shuttlePaths: Path[] = [
  [
    [-26.15, 228],
    [-26.15, 82],
    [-26.15, 0],
    ...indiana.slice(6),
    ...seventh.slice(indiana.length),
    [263, -216],
    [269, -219],
    [272, -227],
    [269, -555],
    ...woodlawn,
    [256, -1384],
    [251, -1389],
    [240, -1390],
    [76, -1388.5],
    [-144, -1384.4],
    [-154, -1381],
    [-157.6, -1372],
    [-157, -1047],
    [-151, -866],
    [-150.8, -569],
    [-146.5, -221],
    [-144.3, 0],
    [-141.4, 220],
    [-139, 229],
    [-131, 232.6],
    [-40, 244.6],
    [-32, 244.1],
    [-27, 239],
  ],
  [
    [-32.7, -547],
    [-31, -561],
    [-26, -567],
    [-15, -567],
    [150, -566.3],
    [267, -566.8],
    ...tenth,
    [649, -566],
    [654, -571],
    ...fee,
    [652, -1387],
    [645, -1392],
    [520, -1391.4],
    [266, -1390],
    [257, -1388],
    [253.5, -1380],
    [253.2, -1329],
    [247.2, -1268],
    [251, -970],
    [258, -861],
    [265, -569],
    [268, -229],
    [266, -223],
    [261, -220],
    [245, -219.7],
    [-19, -221.5],
    [-28, -224],
    [-31, -231],
  ],
]
export function driveCurve(points: Path, loop = false) {
  const samples: Vector3[] = []
  // Long straights need intermediate knots to keep corner tangents local.
  for (let i = 0; i < points.length; i++) {
    const [x, z] = points[i]
    samples.push(new Vector3(x, 0, z))
    const next = points[i + 1] || (loop ? points[0] : null)
    if (!next) continue
    const n = Math.ceil(Math.hypot(next[0] - x, next[1] - z) / 13)
    for (let j = 1; j < n; j++)
      samples.push(new Vector3(x + ((next[0] - x) * j) / n, 0, z + ((next[1] - z) * j) / n))
  }
  const curve = new CatmullRomCurve3(samples, loop)
  curve.arcLengthDivisions = samples.length * 9
  return curve
}
