import type { MapData } from './world'

// Indices refer to the same ordered campus.json used by scripts/streets.py.
// Wall numbers use the clockwise, unclosed exterior ring from districts.ts.
export type Front = [
  edge: number,
  percent: number,
  style: number,
  street: number,
  mapped: number,
  clear: number,
  name: string,
]
export type Link = [road: number, oneWay: number, controls: [index: number, kind: number][]]
export type StreetData = { version: number; ways: number; links: Link[]; fronts: Front[] }

export function attachStreets(data: MapData, survey: StreetData | undefined) {
  if (
    !survey ||
    survey.version !== 1 ||
    survey.ways !== data.roads.length ||
    survey.fronts.length !== data.buildings.length
  )
    return
  data.links = survey.links
  for (const [i, b] of data.buildings.entries()) b.front = survey.fronts[i]
}

// Only project onto unclaimed walls. A location with an authored frontage
// must not acquire a second generic entrance or an extra shop sign.
export function specialWall(name: string, x: number, z: number) {
  if (Math.abs(x + 559.715) < 0.2 && Math.abs(z - 11.21) < 0.25) return true
  if (name === "Kilroy's Sports Bar" && x > -625.1 && z < -277) return true
  if (x <= -660 || x >= -580 || z <= -279 || z >= -167) return false
  return (
    (Math.abs(z + 208.7) < 0.4 && x < -617 && x > -640) ||
    (Math.abs(x + 617.4) < 0.4 && z > -209) ||
    (Math.abs(x + 592.7) < 0.4 && z > -190) ||
    (Math.abs(x + 629.1) < 0.25 && z < -259)
  )
}
