// Address points b8yb-iwu6, City of Bloomington, and public/campus.json
// frontage edges. x/z locate the street elevation, not the parcel centroid.
// Tenant list: https://www.idsnews.com/article/2026/03/bloomington-fourth-street-restaurants-guide
export const fourth = [
  {
    id: 'TASTEOFINDIA',
    name: 'Taste of India',
    number: 316,
    x: -315.43,
    z: 121.49,
    w: 8.5,
    eave: 4.35,
    depth: 21,
    sign: 'Taste of India',
    paint: 0xcab9a5,
    ink: '#9e285c',
    rise: 0,
  },
  {
    id: 'MYTHAI',
    name: 'My Thai Downtown',
    number: 402,
    x: -259.62,
    z: 122.77,
    w: 7.22,
    eave: 5.05,
    depth: 12,
    sign: 'MY THAI',
    paint: 0xe8bd82,
    ink: '#802a23',
    rise: 2.2,
  },
  {
    id: 'DOKOREAN',
    name: 'Do Korean Restaurant',
    number: 404,
    x: -251.04,
    z: 122.71,
    w: 6.8,
    eave: 5.05,
    depth: 12,
    sign: 'DO   Korean',
    paint: 0xeadbb7,
    ink: '#85221e',
    rise: 2.2,
  },
  {
    id: 'BLOOMINGTHAI',
    name: 'Blooming Thai',
    number: 405,
    x: -246.95,
    z: 99.24,
    w: 10.4,
    eave: 3.69,
    depth: 13,
    sign: 'Blooming Thai',
    paint: 0xe1e1d8,
    ink: '#273849',
    rise: 1.91,
  },
  {
    id: 'DATS',
    name: 'Dat’s Cajun Creole Cafe',
    number: 408,
    x: -232.9,
    z: 124.04,
    w: 10.58,
    eave: 4.05,
    depth: 14,
    sign: 'DAT’S',
    paint: 0xf8b415,
    ink: '#913327',
    rise: 2.9,
  },
  {
    id: 'KOREA',
    name: 'Korea Restaurant',
    number: 409,
    x: -232.43,
    z: 97.34,
    w: 13.36,
    eave: 5.66,
    depth: 18,
    sign: 'KOREA  RESTAURANT',
    paint: 0xb64330,
    ink: '#612320',
    rise: 2.4,
  },
  {
    id: 'KIMU',
    name: 'Kimu Asian Restaurant',
    number: 413,
    x: -215.34,
    z: 97.38,
    w: 8.13,
    eave: 5.31,
    depth: 16,
    sign: 'KIMU',
    paint: 0xeee1c7,
    ink: '#283c36',
    rise: 2.45,
  },
  {
    id: 'LITTLETIBET',
    name: 'Anyetsang’s Little Tibet',
    number: 415,
    x: -203.83,
    z: 97.46,
    w: 8.52,
    eave: 4.43,
    depth: 16,
    sign: 'Little Tibet',
    paint: 0xeee6d2,
    ink: '#125256',
    rise: 2.85,
  },
  {
    id: 'INDIAGARDEN',
    name: 'India Garden',
    number: 420,
    x: -180.75,
    z: 120.16,
    w: 9.7,
    eave: 4.14,
    depth: 14,
    sign: 'INDIA GARDEN',
    paint: 0xf0d9a8,
    ink: '#23564f',
    rise: 0,
  },
  {
    id: 'SIAMHOUSE',
    name: 'Siam House',
    number: 430,
    x: -154.55,
    z: 124.96,
    w: 10.11,
    eave: 3.92,
    depth: 15,
    sign: 'Siam House',
    paint: 0xd4b098,
    ink: '#243979',
    rise: 1.95,
  },
]
export const fourthPins = fourth.map((s) => ({
  id: s.id,
  name: s.name,
  street: s.number + ' E 4th Street',
  alias:
    'Fourth Street International Restaurant Row ' + s.sign + (s.id === 'DOKOREAN' ? ' Do Asian Fusion' : ''),
  view:
    s.id === 'INDIAGARDEN'
      ? [-184.7, 104, 166, 6]
      : [s.x, s.number % 2 ? 115 : 104, s.number % 2 ? 0 : 180, 6],
  side: s.number % 2 ? -1 : 1,
}))
fourthPins.push({
  id: 'BTOWNGYROS',
  name: 'Btown Gyros',
  street: '408 E 4th Street',
  alias: 'Fourth Street B-town Gyros Mediterranean Restaurant Row',
  view: [-229.6, 104, 189, 5],
  side: 1,
})
fourthPins.push({
  id: 'FOURTH',
  name: 'Fourth Street · Restaurant Row',
  street: 'East 4th Street',
  alias: '4th street restaurants international row',
  view: [-144, 115, 271, 3],
  side: 1,
})

// Only lower the generic masonry to the eaves where we supply pitched roofs.
export function fourthShell(p: number[][]) {
  const [x, z] = p[0]
  if (x < -325 || x > -140 || z < 73 || z > 155) return
  return fourth.find((s) =>
    p.some(([a, b]) => Math.abs(a - s.x) < s.w / 2 + 0.15 && Math.abs(b - s.z) < 0.24),
  )
}

// The City's footprint does not consistently include steps or freestanding
// porch rails. Reserve the raised deck, leaving the public sidewalk open.
export function fourthPorch(x: number, z: number) {
  if (x < -322 || x > -147 || z < 94 || z > 126) return false
  return fourth.some((s) => {
    if (Math.abs(x - s.x) > s.w / 2 + 0.15) return false
    const d = (z - s.z) * (s.number % 2 ? 1 : -1)
    return d >= -2 && d <= 2.34
  })
}
