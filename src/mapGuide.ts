import { walkable } from './site'

type Destination = { name: string; view: number[]; label?: string }

export const searchKey = (s: string) =>
  s
    .normalize('NFKD')
    .toLowerCase()
    .replace(/['’\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

const activities: Record<string, string> = {
  'Dagwood’s Deli & Sub Shop': 'Enter · E   /   Deli counter',
  'BuffaLouie’s at the Gables': 'Enter · E   /   Dining room & gallery',
  'Kilroy’s on Kirkwood': 'Enter · E   /   Bar & upstairs booths',
  'Gables Bagels': 'Enter · E   /   Colstone Square',
  LSD: 'Enter · E   /   Basement',
  'Video Saloon': 'Enter · E   /   Game ID check before pool',
  'The Root Cellar':'Enter · E   /   Dance downstairs · V',
  'Alley Bar':'Enter · E   /   Pull tabs at the bar · F',
  'The Bluebird': 'Enter · E   /   Live music',
  'The Comedy Attic': 'Go upstairs · E   /   Featuring Parker Busick',
  'Brothers Bar & Grill': 'Enter · E   /   Mezzanine',
  'Yogi’s Bar & Grill': 'Enter · E   /   Sports bar',
  'Kilroy’s Sports': 'Enter · E   /   Jungle & Atrium · Dance with V',
  'Taco Bell': 'Enter · E   /   Dining room',
  'Dunn Meadow': 'Hot air balloon · E',
  'Sample Gates': 'Cart tour · E',
  'Franklin Hall': 'Enter · E   /   Media School video wall',
  'Nick’s English Hut': 'Enter · E   /   Sink the Biz · B',
  'The Upstairs Pub · Dunnkirk Square': 'Go upstairs · E   /   Lemon toss',
  'IU Innovates · Von Lee': 'Enter · E   /   Demo Day',
  'Indiana Memorial Union': 'Enter · E   /   Bowling & South Lounge',
  'Wright Quadrangle': 'Enter · E   /   Wright dining hall',
  'Read Hall': 'Enter · E   /   Dorm party',
  'McNutt Quadrangle': 'Enter · E   /   Dorm & dining',
  'Ballantine · North entrance': 'Walk in · Spinning globe',
  'Football field · Memorial Stadium': 'Watch live · Kick field goals with F',
  'Memorial Stadium · South entrance': 'Go to sideline · E',
  'Red Lot tailgate': 'Cornhole · C',
  'Woodlawn Tennis Courts': 'Play tennis · E',
  'Bill Armstrong Stadium': 'Little 500 · E',
  'Assembly Hall · Basketball court': 'Basketball · B',
  'The Mill · Event hall': 'Walk in · Demo Day',
  'The Mill': 'Demo Day · B',
  'The Forge': 'Demo Day · B',
  'The Kiln': 'Demo Day · B',
}
export function mapAction(name: string) {
  if (name.startsWith('Bus ·')) return 'Board bus · Q'
  if (name.startsWith('House party ·')) return 'Beer pong · C   /   Leaderboard'
  if (name.startsWith('Upstairs ·')) return 'Order a blue AMF · O'
  if (name.startsWith('Scooters ·')) return 'Ride scooter · R'
  return activities[name] || ''
}

// Prefer the original southern approach. For blocked or off-map arrivals,
// face a real wall from the outside of the footprint rather than dropping
// at a distant free point with the camera still pointing north.
export function approach(p: number[][], bounds: number[]) {
  const [left, top, right, bottom] = bounds
  const free = (x: number, z: number) => x >= left && z >= top && x <= right && z <= bottom && walkable(x, z)
  const x = p.reduce((sum, v) => sum + v[0], 0) / p.length
  const z = Math.max(...p.map((v) => v[1])) + 6
  if (free(x, z)) return [x, z, 0, 10]
  const edges = p.map(([u, v], i) => {
    const [a, b] = p[(i + 1) % p.length]
    return {
      u: (u + a) / 2,
      v: (v + b) / 2,
      dx: a - u,
      dz: b - v,
      length: Math.hypot(a - u, b - v),
      cross: u * b - v * a,
    }
  })
  const sign = Math.sign(edges.reduce((sum, w) => sum + w.cross, 0)) || 1
  edges.sort((a, b) => b.length - a.length)
  for (const d of [8, 5, 12, 3]) {
    for (const w of edges) {
      if (w.length < 1) continue
      const offset = (sign * d) / w.length
      const a = offset * w.dz,
        b = -offset * w.dx
      const u = w.u + a,
        v = w.v + b
      if (free(u, v)) return [u, v, (Math.atan2(-a, b) * 180) / Math.PI, 10]
    }
  }
}

let dismiss: (() => void) | undefined
export function clearGuide() {
  dismiss?.()
}
export function guide(pin: Destination, position: () => number[]) {
  clearGuide()
  const ui = document.createElement('button')
  ui.id = 'mapBearing'
  ui.title = 'Dismiss walking compass'
  const arrow = document.createElement('span')
  arrow.textContent = '↑'
  const title = document.createElement('span')
  title.textContent = pin.label || pin.name
  const range = document.createElement('b')
  ui.append(arrow, title, range, ' ×')
  document.body.append(ui)
  const refresh = () => {
    const [x, z, yaw] = position()
    const dx = pin.view[0] - x,
      dz = pin.view[1] - z
    const dist = Math.hypot(dx, dz)
    arrow.style.transform = 'rotate(' + (Math.atan2(dx, -dz) - yaw) + 'rad)'
    range.textContent = dist >= 1000 ? (dist / 1000).toFixed(1) + ' km' : Math.round(dist) + ' m'
    if (dist < 4) {
      arrow.textContent = '✓'
      arrow.style.transform = ''
      range.textContent = 'Arrived'
      clearInterval(tick)
      expire = window.setTimeout(stop, 2700)
    }
  }
  let expire = 0
  const tick = window.setInterval(refresh, 100)
  function stop() {
    clearInterval(tick)
    clearTimeout(expire)
    ui.remove()
    dismiss = undefined
  }
  dismiss = stop
  ui.onclick = stop
  refresh()
}
