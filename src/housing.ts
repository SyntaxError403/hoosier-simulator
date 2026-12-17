import { luddySites } from './luddy'
import { ballantineSites } from './ballantine'
import { residenceSites } from './residences'
import { fraternitySites } from './fraternities'
import { sororitySites } from './sororities'
import { jacobsSites } from './jacobs'
import { alumniSites } from './alumni'
import { districts, cell, type MapData } from './world'
import type { HousingSite } from './housingSite'

const searchTerms = {
  'Residence hall': 'dorms residence halls apartments',
  Fraternity: 'frats fraternities greek',
  Sorority: 'sororities greek',
  Landmark: 'alumni',
}
const aliases: Record<string, string> = {
  BL237: 'Wright dining hall Wright Eatery food court dining commons',
  BL227: 'Read Hall dorm party Read party student DJ double room',
  BL404: 'Luddy School of Informatics Computing Engineering Woodlawn',
  BL111: 'Ballentine Hall BH Elisha west entrance stairs flights',
  BL150: 'Jacobs School of Music East Studio Building Eagleson Third Music sculpture',
  BL177: 'Jacobs School of Music MAC Peau Rouge Indiana Calder',
  BL181: 'Jacobs School of Music Simon Recital Hall',
  BL147: 'Jacobs School of Music Merrill',
  BL095: 'weddings chapel',
  BL407: 'alumni association',
  BL155: 'rare books Fine Arts Plaza',
}

// Keep mapped courtyards and obstacles, replacing only the generic district shells.
export function housing(data: MapData) {
  const buildings = data.buildings
  const sites: HousingSite[] = [
    ...residenceSites(buildings),
    ...fraternitySites(buildings),
    ...sororitySites(buildings),
    ...[...ballantineSites(buildings), ...jacobsSites(buildings), ...alumniSites(buildings), ...luddySites(buildings)].map((site) => ({
      ...site,
      kind: 'Landmark' as const,
    })),
  ]
  const keys = new Map<string, HousingSite>()
  for (const h of sites) {
    if (h.codes.includes('BL990D') && !/former/i.test(h.name)) h.name += ' · former house'
    if (h.codes.includes('BL990B') && !/historic/i.test(h.name)) h.name += ' · historic'
    for (const code of h.codes) keys.set(code, h)
    // Only index the narrow approach to each entrance in the tiles that it crosses.
    const [x, z, angle] = h.view,
      s = Math.sin((angle * Math.PI) / 180),
      c = Math.cos((angle * Math.PI) / 180)
    const tiles = new Set<number>()
    for (let n = -3; n <= 54; n += 3)
      for (const dx of [-3, 3]) for (const dz of [-3, 3]) tiles.add(cell(x + n * s + dx, z - n * c + dz))
    for (const id of tiles) {
      const d = districts.get(id)
      if (d) (d.approaches ??= []).push([x, z, s, c])
    }
  }
  for (const d of districts.values()) d.blocks = d.blocks.filter((b) => !keys.has(b.code || b.name))
  for (const b of buildings) {
    const h = keys.get(b.code || b.name)
    if (h && (h.kind === 'Fraternity' || h.kind === 'Sorority')) b.name = h.name
  }
  const pins = sites.map(({ view, name, kind, codes }) => ({
    view,
    name,
    alias: [kind, ...codes, searchTerms[kind], ...codes.map((code) => aliases[code])].filter(Boolean).join(' '),
  }))
  function nearby(x: number, z: number) {
    let nearest: HousingSite | undefined,
      dist = 31
    for (const s of sites) {
      // Fine Arts Plaza is shared. The library label belongs south of the pool.
      if (s.codes.includes('BL155') && z < -204) continue
      const d = Math.hypot(s.view[0] - x, s.view[1] - z)
      if (d < dist) {
        nearest = s
        dist = d
      }
    }
    return nearest
  }
  return { sites, pins, nearby }
}
