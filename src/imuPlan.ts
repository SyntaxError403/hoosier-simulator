// Indiana Memorial Union interior plan, registered to campus coordinates.
//
// Source: IMU Building Directory, Fall 2022
// https://imu.indiana.edu/pdfs/F22%20IMU%20Building%20Map%20Update%208.5%20x%2011%20Final.pdf
// Rectangles are traced in the PDF's page pixels (page rendered 1233 px wide,
// north up). The main-level and first-floor pages share one scale; overlaying
// the union footprint (unionSite.ts) and the north door the game already uses
// (x 206.84) lines up within about 2 m. The lobby-level page is schematic
// (its hotel wing is drawn nearly twice as wide), so lobby rooms are anchored
// to the modelled Biddle lobby front at x 329, z −145.8 instead.
//
// Floor heights come from terrain at the doors: the Biddle porte-cochère is at
// grade −0.75, the main level's west and garden doors at about +2.9 and the
// first floor's south doors at about +6.2 (the building steps up the hill
// from 7th Street toward the Old Crescent).

export type Level = 'lobby' | 'main' | 'first'
export const floorY: Record<Level, number> = { lobby: -0.7, main: 2.9, first: 6.5 }

// Page pixels → campus metres. x grows east, z grows south.
const sx = 0.1953,
  sz = 0.2119
export const planX = (px: number) => 154.2 + (px - 67) * sx
export const planZ = (py: number) => -158.51 + (py - 225) * sz

export type Area = {
  id: string
  name: string
  level: Level
  // Page pixel rectangle: left, top, right, bottom.
  px: [number, number, number, number]
  kind: 'dining' | 'lounge' | 'retail' | 'recreation' | 'event' | 'office' | 'circulation' | 'hotel' | 'outdoor'
  ref?: string
  // Campus-metre rectangle (x0, x1, z0, z1) for areas the page cannot place.
  world?: [number, number, number, number]
}

const tour = (n: number | string) => `https://imu.indiana.edu/images/imu-virtual-tour${n}.png`

export const areas: Area[] = [
  // Main level (page 2).
  { id: 'lab', name: 'University Computer Lab', level: 'main', px: [67, 225, 157, 355], kind: 'office', ref: tour(27) },
  { id: 'bowling', name: 'Bowling & Billiards', level: 'main', px: [157, 225, 298, 410], kind: 'recreation', ref: tour(23) },
  { id: 'crimson', name: 'Crimson Card Office', level: 'main', px: [67, 395, 135, 450], kind: 'office' },
  { id: 'dean', name: 'Office of the Dean of Students', level: 'main', px: [140, 430, 295, 475], kind: 'office', ref: tour(26) },
  { id: 'court', name: 'Restaurants · Quarry Pie Co. · Whitfield Grill', level: 'main', px: [298, 275, 518, 445], kind: 'dining', ref: tour(22) },
  { id: 'stage', name: 'Main Stage', level: 'main', px: [385, 380, 470, 445], kind: 'event', ref: tour(24) },
  { id: 'servery', name: 'Lantern · The Globe · The Mix', level: 'main', px: [518, 255, 652, 388], kind: 'dining', ref: tour(19) },
  { id: 'store-main', name: 'IU Bookstore', level: 'main', px: [518, 388, 640, 525], kind: 'retail', ref: tour(15) },
  { id: 'sugar', name: 'Sugar & Spice · Chocolate Moose', level: 'main', px: [652, 355, 798, 400], kind: 'dining' },
  { id: 'escalator-main', name: 'Escalator to First Floor', level: 'main', px: [690, 462, 775, 495], kind: 'circulation' },
  { id: 'frangipani', name: 'Frangipani Room', level: 'main', px: [798, 262, 935, 400], kind: 'event', ref: tour(14) },
  { id: 'east-lounge', name: 'East Lounge', level: 'main', px: [935, 300, 1010, 400], kind: 'lounge', ref: tour(6) },
  { id: 'market', name: 'Union Market', level: 'main', px: [828, 445, 890, 500], kind: 'retail', ref: tour(13) },
  { id: 'meeting-services', name: 'Meeting Room Services', level: 'main', px: [890, 445, 965, 495], kind: 'office' },
  { id: 'tree-suites', name: 'Tree Suites Lounge', level: 'main', px: [965, 440, 1045, 490], kind: 'lounge' },
  { id: 'hoosier', name: 'Hoosier · Charter · Distinguished Alumni Rooms', level: 'main', px: [1010, 392, 1175, 422], kind: 'event', ref: tour(9) },
  { id: 'tree-rooms', name: 'Oak · Walnut · Maple · Poplar · Redbud Rooms', level: 'main', px: [1080, 448, 1175, 575], kind: 'event' },
  { id: 'south-rooms', name: 'Sassafras · Persimmon · Dogwood Rooms', level: 'main', px: [1045, 590, 1175, 765], kind: 'event', ref: tour(12) },
  { id: 'centennial', name: 'Centennial Patio', level: 'main', px: [385, 245, 518, 275], kind: 'outdoor', ref: tour(5) },
  { id: 'garden', name: 'IMU Garden', level: 'main', px: [965, 495, 1040, 560], kind: 'outdoor', ref: tour(11) },

  // First floor (page 3).
  { id: 'alumni', name: 'Alumni Hall · Solarium', level: 'first', px: [67, 237, 305, 488], kind: 'event', ref: tour(37) },
  { id: 'upper-patio', name: 'Upper Patio', level: 'first', px: [305, 237, 385, 400], kind: 'outdoor' },
  { id: 'restrooms-1', name: 'All Gender Restrooms', level: 'first', px: [395, 290, 470, 350], kind: 'circulation' },
  { id: 'starbucks', name: 'Starbucks', level: 'first', px: [395, 375, 478, 405], kind: 'dining', ref: tour(33) },
  { id: 'south-lounge', name: 'South Lounge', level: 'first', px: [470, 385, 530, 432], kind: 'lounge', ref: tour(31) },
  { id: 'memorial', name: 'Memorial Room', level: 'first', px: [415, 432, 485, 488], kind: 'event', ref: tour(35) },
  { id: 'tudor', name: 'Tudor Room', level: 'first', px: [518, 268, 705, 362], kind: 'dining', ref: tour(30) },
  { id: 'store-first', name: 'IU Bookstore', level: 'first', px: [530, 395, 675, 535], kind: 'retail', ref: tour(15) },
  { id: 'georgian', name: 'Georgian Room', level: 'first', px: [705, 362, 785, 410], kind: 'event', ref: tour(29) },
  { id: 'whittenberger', name: 'Whittenberger Auditorium', level: 'first', px: [798, 237, 935, 410], kind: 'event', ref: tour(28) },
  { id: 'escalator-first', name: 'Escalator to Second Floor', level: 'first', px: [705, 465, 780, 500], kind: 'circulation' },
  { id: 'involvement', name: 'Student Involvement and Leadership Center', level: 'first', px: [850, 455, 955, 590], kind: 'office' },

  // Lobby level, anchored to the modelled hotel front (see header).
  { id: 'biddle-lobby', name: 'Biddle Hotel Lobby & Front Desk', level: 'lobby', px: [775, 200, 965, 300], kind: 'hotel', ref: tour(1), world: [318.5, 339.5, -145.8, -131.2] },
  { id: 'visitor', name: 'IU Visitor Information Center', level: 'lobby', px: [775, 290, 865, 360], kind: 'office', ref: tour('v2'), world: [309.5, 318.5, -145.8, -136] },
]

export type Door = {
  name: string
  level: Level
  px: [number, number]
  facing: 'north' | 'south' | 'east' | 'west'
  world?: [number, number]
}
export const doors: Door[] = [
  { name: 'North doors by Centennial Patio (stairs up from 7th St)', level: 'main', px: [340, 262], facing: 'north' },
  { name: 'West doors by the Crimson Card Office', level: 'main', px: [100, 470], facing: 'south' },
  { name: 'South doors by the Student Involvement Tower', level: 'main', px: [330, 490], facing: 'south' },
  { name: 'IMU Garden doors by Tree Suites Lounge', level: 'main', px: [995, 490], facing: 'south' },
  { name: 'East wing doors to the garden', level: 'main', px: [1040, 540], facing: 'east' },
  { name: 'Upper Patio doors', level: 'first', px: [360, 400], facing: 'north' },
  { name: 'South doors by the Memorial Room', level: 'first', px: [360, 495], facing: 'south' },
  { name: 'South doors by Student Involvement', level: 'first', px: [828, 495], facing: 'south' },
  // Lobby page is schematic; the hotel door is the modelled front at x 331, z −145.8.
  { name: 'Biddle Hotel entrance under the porte-cochère', level: 'lobby', px: [950, 240], facing: 'north', world: [331, -145.8] },
]

// Vertical links between levels.
export const links = [
  { name: 'Escalator · lobby to main', from: 'lobby', to: 'main', px: [645, 418] },
  { name: 'Escalator · main to first', from: 'main', to: 'first', px: [732, 478] },
  { name: 'Bookstore stair and elevator', from: 'main', to: 'first', px: [535, 405] },
  { name: 'Student Involvement Tower stair and elevator', from: 'main', to: 'first', px: [395, 460] },
  { name: 'Biddle Hotel elevator', from: 'lobby', to: 'first', px: [983, 380] },
] as const

export function rect(a: Area) {
  const [l, t, r, b] = a.px
  const [x0, x1, z0, z1] = a.world ?? [planX(l), planX(r), planZ(t), planZ(b)]
  return { x0, x1, z0, z1, y: floorY[a.level] }
}
export const doorAt = (d: Door): [number, number] => d.world ?? [planX(d.px[0]), planZ(d.px[1])]

// Working entrances. `out` is where the player stands outdoors (campus x, z
// and the yaw in degrees to face away from the door on leaving); `in` is the
// spawn inside (campus x, z, level and heading in radians, 0 = north).
export type Entrance = {
  id: string
  label: string
  out: [number, number, number]
  in: [number, number, Level, number]
  reach: number
}
const north = 0,
  south = Math.PI,
  eastward = Math.PI / 2
export const entrances: Entrance[] = [
  { id: 'north', label: 'North doors · Food court', out: [206.84, -161, 0], in: [207.5, -155.4, 'main', south], reach: 0 },
  { id: 'west', label: 'West doors · Dean of Students', out: [160.6, -106.8, 180], in: [156.4, -104.2, 'main', eastward], reach: 3.4 },
  { id: 'tower', label: 'Student Involvement Tower · Main level', out: [205.4, -101.9, 180], in: [205.4, -104, 'main', north], reach: 2.8 },
  { id: 'memorial', label: 'South doors · First floor', out: [211.6, -100.9, 180], in: [209, -102.6, 'first', north], reach: 2.8 },
  { id: 'involvement', label: 'South doors · Whittenberger', out: [302.8, -100.6, 180], in: [297.5, -102.2, 'first', north], reach: 3.4 },
  { id: 'garden', label: 'IMU Garden · Tree Suites Lounge', out: [335.4, -100.6, 180], in: [335.4, -103.6, 'main', north], reach: 3.6 },
  { id: 'biddle', label: 'Biddle Hotel', out: [331, -148.6, 0], in: [331, -144.4, 'lobby', south], reach: 4.2 },
]
export function entranceAt(x: number, z: number) {
  // The covered walk from 7th Street leads to the north doors.
  if (Math.abs(x - 206.84) < 4.3 && z >= -200 && z < -158) return entrances[0]
  let best: Entrance | undefined,
    d = Infinity
  for (const e of entrances) {
    const r = Math.hypot(x - e.out[0], z - e.out[1])
    if (e.reach && r < e.reach && r < d) (best = e), (d = r)
  }
  return best
}
