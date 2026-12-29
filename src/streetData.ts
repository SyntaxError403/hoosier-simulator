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

// A café inside a university building should not determine the architecture
// or replace the building name above the main entrance.
export function buildingFront(b: MapData['buildings'][number], front: Front): Front {
  if (!b.code || !b.name || b.type !== 'university' || ![2, 3].includes(front[2])) return front
  const result: Front = [...front]
  result[2] = 3
  const name = b.name.replace(/\s+/g, ' ').trim().replace('Archaeologyand', 'Archaeology and')
  const short = name.split(' (')[0]
  if (!/^\d/.test(name)) result[6] = name.length <= 44 ? name : short.length <= 44 ? short : b.code
  return result
}

export function attachStreets(data: MapData, survey: StreetData | undefined) {
  if (
    !survey ||
    survey.version !== 1 ||
    survey.ways !== data.roads.length ||
    survey.fronts.length !== data.buildings.length
  )
    return
  data.links = survey.links
  for (const [index, oneWay] of survey.links) data.roads[index].oneWay = oneWay
  for (const [i, b] of data.buildings.entries()) b.front = buildingFront(b, survey.fronts[i])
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
