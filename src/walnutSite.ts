// Street-side map arrivals and the corresponding first-person door triggers.
// The first two view coordinates stay outside the GIS collision polygons.
export const walnutNames = {
  lsd: 'LSD',
  vid: 'Video Saloon',
  alley: 'Alley Bar',
  cellar: 'The Root Cellar',
  bluebird: 'The Bluebird',
  brothers: 'Brothers Bar & Grill',
  yogis: 'Yogi’s Bar & Grill',
  taco: 'Taco Bell',
  sports: 'Kilroy’s Sports',
}
export type WalnutID = keyof typeof walnutNames
type Stop = {
  id: WalnutID
  label: string
  alias: string
  view: number[]
  side: number
  door: [number, number]
  street: string
  inside: string
}
const stops: Stop[] = [
  {
    id: 'lsd',
    label: 'LSD',
    alias: 'Green Acres basement ping pong 124 South Clark Street 124 S Clark St Bloomington IN 47408',
    view: [1867, 48.6, 270, 5],
    door: [1859.8, 46],
    side: -1,
    street: '124 S Clark Street',
    inside: 'Basement',
  },
  {
    id: 'alley',
    label: 'Alley Bar',
    alias: 'The Alley Bar 13s thirteen pull tabs Gentry',
    view: [-764.7, -4.85, 351, 10],
    door: [-764.35, -13.1],
    side: -1,
    street: '210 W Kirkwood Avenue',
    inside: '13’s · Pull tabs at the bar',
  },
  {
    id: 'cellar',
    label: 'Root Cellar',
    alias: 'Roots Root Cellar FARM Bloomington DJ dancing basement',
    view: [-558.45, 2.6, 187, 12],
    door: [-558.43, 10.56],
    side: 1,
    street: '108 E Kirkwood Avenue',
    inside: 'Downstairs · DJ & dance floor',
  },
  {
    id: 'vid',
    label: 'The Vid',
    alias: 'The Vid Mike stairs billiards pool hall',
    view: [-633, -217.45, 174, 9],
    side: -1,
    door: [-633, -209.15],
    street: '105 W 7th Street',
    inside: 'Pool room · Six tables',
  },
  {
    id: 'brothers',
    label: 'Brothers',
    alias: 'Brothers sports bar',
    view: [-609.4, -184, 270, 10],
    side: -1,
    door: [-617, -184],
    street: '215 N Walnut Street',
    inside: 'Bar & mezzanine',
  },
  {
    id: 'bluebird',
    label: 'The Bluebird',
    alias: 'Bluebird nightclub live music concerts',
    view: [-601.4, -181, 81, 8],
    side: 1,
    door: [-593, -181],
    street: '216 N Walnut Street',
    inside: 'Main stage',
  },
  {
    id: 'yogis',
    label: 'Yogi’s',
    alias: 'Yogis sports bar',
    view: [-601.2, -238.5, 85, 14],
    side: 1,
    door: [-593, -238.5],
    street: '302 N Walnut Street',
    inside: 'Seventh & Walnut',
  },
  {
    id: 'taco',
    label: 'Taco Bell',
    alias: 'Tacos late night drive thru',
    view: [-620.3, -265.8, 270, 5],
    side: -1,
    door: [-628.9, -265.8],
    street: '309 N Walnut Street',
    inside: 'Downtown Bloomington',
  },
  {
    id: 'sports',
    label: 'Kilroy’s Sports',
    alias: 'Kilroys Sports Bar The Jungle Nightclub The Atrium DJ dance floor',
    view: [-607.15, -284.8, 280, 12],
    side: -1,
    door: [-616.1, -282],
    street: '319 N Walnut Street',
    inside: 'Jungle upstairs · Atrium right',
  },
]
export const walnutPins = stops.map((p) => ({
  ...p,
  name: walnutNames[p.id],
  alias: p.alias + ' ' + p.street,
}))
export function walnutDoor(x: number, z: number) {
  if (x >= 1858.5 && x <= 1867.5 && z >= 44 && z <= 49.8) return 'lsd'
  if (x < -779 || x > -548 || z < -305 || z > 14) return
  if (Math.abs(z) < 18)
    return walnutPins.find(
      (p) => (p.id === 'alley' || p.id === 'cellar') && Math.hypot(x - p.door[0], z - p.door[1]) < 9.55,
    )?.id
  if (x < -643 || x > -590 || z < -305 || z > -168) return
  if (Math.hypot(x + 616.1, z + 294.8) < 9.6) return 'sports'
  return walnutPins.find(({ door: [u, v] }) => Math.hypot(x - u, z - v) < 9.6)?.id
}
