// Street-side map arrivals and the corresponding first-person door triggers.
// The first two view coordinates stay outside the GIS collision polygons.
export const walnutNames = {
  vid: 'Video Saloon',
  bluebird: 'The Bluebird',
  brothers: 'Brothers Bar & Grill',
  yogis: 'Yogi’s Bar & Grill',
  taco: 'Taco Bell',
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
]
export const walnutPins = stops.map((p) => ({
  ...p,
  name: walnutNames[p.id],
  alias: p.alias + ' ' + p.street,
}))
export function walnutDoor(x: number, z: number) {
  if (x < -643 || x > -590 || z < -277 || z > -168) return
  return walnutPins.find(({ door: [u, v] }) => Math.hypot(x - u, z - v) < 9.6)?.id
}
