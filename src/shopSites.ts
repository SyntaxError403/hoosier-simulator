import { fourth, fourthPins } from './fourthSites'
// Street-level arrivals, also used as search results and shared links. No door triggers.
const square = 'Jordan Square · 1400 E 3rd Street'
export const shopPins = [
  ...fourthPins,
  {
    id: 'MRCOPY',
    name: 'Mr. Copy',
    alias: 'Mr Copy mister copy printing Dunn',
    street: '501 E 10th Street',
    view: [-132, -574.4, 20, 4],
  },
  {
    id: 'SERENDIPITY',
    name: 'Serendipity Martini Bar',
    label: 'Serendipity',
    alias: 'Moose Lodge Fourth',
    street: '201 S College Avenue',
    view: [-716.5, 125, 108, 8],
    side: -1,
  },
  {
    id: 'BACKDOOR',
    name: 'The Back Door',
    label: 'Back Door',
    alias: 'Backdoor bar patio Atlas Ballroom alley',
    street: '207 S College Avenue · Alley',
    view: [-660.6, 151.7, 266, 7],
  },
  {
    id: 'JORDAN',
    name: 'Dragon Express',
    label: 'Jordan Square',
    alias: 'Dragon Express Chinese restaurant Jordan Plaza',
    street: square,
    view: [896.4, 260.4, 105, 3],
  },
  {
    id: 'HAIRJORDAN',
    name: 'Hair Jordan Salon',
    alias: 'Hair Jordan haircut',
    street: square,
    view: [900.5, 280, 95, 3],
  },
  {
    id: 'SOMAEAST',
    name: 'Soma East',
    alias: 'Soma Campus coffeehouse juice bar',
    street: square,
    view: [898.3, 275.8, 178, 3],
    side: -1,
  },
  {
    id: 'SUNNY',
    name: 'Sunny Poke & Tea',
    alias: 'Poke bubble tea',
    street: '1420 E 3rd Street',
    view: [935, 242.48, 186, 5],
  },
  {
    id: 'BEARS',
    name: 'Mother Bear’s Pizza',
    alias: 'Mother Bears pizza campus',
    street: '1428 E 3rd Street',
    view: [948, 242, 150, 7],
  },
].map((p) => ({ ...p, alias: p.alias + ' ' + p.street }))

const byId = new Map(shopPins.map((p) => [p.id, p]))
export function shopAt(x: number, z: number) {
  if (x >= -323 && x < -140 && z >= 95 && z <= 126) {
    const shop = fourthPins
      .filter((p) => Math.abs(x - p.view[0]) < 4.9 && Math.abs(z - p.view[1]) < 1.1)
      .sort((a, b) => Math.abs(x - a.view[0]) - Math.abs(x - b.view[0]))[0]
    if (shop) return byId.get(shop.id)
    const front = fourth.find((s) => Math.abs(x - s.x) < s.w / 2 && Math.abs(z - s.z) < 7)
    return byId.get(front?.id ?? 'FOURTH')
  }
  if (z > 239 && z < 257 && x > 928 && x < 976) return x < 945 ? byId.get('SUNNY') : byId.get('BEARS')
  if (x > 889 && x < 914 && z > 254 && z < 291) {
    if (z < 272) return byId.get('JORDAN')
    return x < 900 || z > 286 ? byId.get('SOMAEAST') : byId.get('HAIRJORDAN')
  }
  if (x > -142 && x < -120 && z > -600 && z < -572) return byId.get('MRCOPY')
  if (x > -720 && x < -701 && z > 116 && z < 139) return byId.get('SERENDIPITY')
  if (x > -674 && x < -659 && z > 139 && z < 164) return byId.get('BACKDOOR')
}

// Keep the GIS roof and masonry, omitting procedural windows on the dressed elevations.
export function shopWall(x: number, z: number) {
  return (
    (x > 930 && x < 976 && z > 255 && z < 258) ||
    (x > -135 && x < -120 && z > -601 && z < -586 && (x < -133 || z > -588)) ||
    (x > -703 && x < -674 && z > 121 && z < 138 && (x < -701 || z < 123)) ||
    (x > -674 && x < -673 && z > 141 && z < 161) ||
    (x > 890 && x < 926 && z > 256 && z < 292 && (z < 258.6 || x < 914))
  )
}
