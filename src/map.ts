import { balloonView } from './balloon'
import { shopPins } from './shopSites'
import { walnutPins } from './walnutSite'
import { approach, guide, mapAction, searchKey } from './mapGuide'
import { franklinView } from './franklinSite'
import { mapPlayers, type WorldPlayers } from './mapPlayers'
import { barViews } from './pubSite'
import {busPins} from './busStops'
import { tradePins } from './tradesSite'
import { courts, tennisView, woodlawn } from './tennisSite'
import { pickupSites } from './scooterSites'
import {northView} from './ballantineSite'
import {auditoriumView} from './world'
import {museumView} from './museumSite'
import { arboretumView, carillonView } from './arboretumSite'
import { traceSurface, type Surfaces } from './surfaces'
import { unit } from './world'
import './map.css'
import { unionBlocks } from './unionSite'
import { tailgateView } from './tailgate'
import { trackView } from './trackSite'
import { assembly } from './site'
import { sidelineView } from './sideline'
import { marathonView, parties, tableView } from './eventSites'

export type CampusData = {
  surfaces?: Map<number, Surfaces>
  bounds: number[]
  roads: { p: number[][]; type: string; name: string }[]
  buildings: { p: number[][]; name: string; holes?: number[][][]; code?: string }[]
  water: number[][][]
  woods: number[][][]
  fields: number[][][]
}
type MapOptions = {
  players: WorldPlayers
  position: () => number[]
  jump: (x: number, z: number, heading?: number, pitch?: number) => void
  data?: CampusData
  housingPins?: Pin[]
  parkedView?: number[]
}
type Pin = { name: string; view: number[]; label?: string; alias?: string; side?: number }
type Rect = { x: number; y: number; w: number; h: number }
const landmarks: Pin[] = [
  { name: 'Sample Gates', view: [-17.76, 0.24, 90, 7.5], alias: 'Old Crescent Golf cart tour' },
  { name: 'Franklin Hall', label: 'Media School', view: franklinView,
    alias: 'The Media School Commons big screens IUSTV Indiana Daily Student IDS newsroom BL007 601 East Kirkwood Avenue' },
  {
    name: 'IU Innovates · Von Lee',
    label: 'Von Lee',
    view: [-73, 6.8, 327, 14],
    alias: '517 East Kirkwood Avenue',
    side: -1,
  },
  { name: 'Nick’s English Hut', label: 'Nick’s', view: [-184.51,-6.7,0,9], alias: "Nicks Nick's Sink the Biz 423 East Kirkwood Avenue" },
  { name:'KOK · The Backyard',label:'KOK patio',view:[-135.3,46,90,7],alias:'Kilroys on Kirkwood backyard bar Dunn gate deck' },
  { name: 'Starbucks · Indiana Avenue', view: [-26,56.3,316,10], alias:'Bapu Teahouse coffee 110 S Indiana' },
  { name: 'South Kirkwood shops', view: [-86.9,-7.6,164,4], alias:'Lennies Fish Beef Underground Printing Urban Outfitters' },
  { name: 'Greetings · North Dunn', view: [-140.9,-21.7,270,8], alias:'Hartzells ice cream shirts' },
  { name: 'East Kirkwood Avenue', label: 'Kirkwood', view: [-168.5, 7.7, 79, 4], alias: 'Dunn Street' },
  {
    name: 'The Upstairs Pub · Dunnkirk Square',
    label: 'Upstairs Pub',
    alias: 'Jimmy John’s Insomnia Cookies Dunkirk Dunnkirk Square lemon toss secret Library',
    view: [-166.9, -6.9, 180, 7],
  },
  {name:'Upstairs · Terrace bar', label:'Terrace bar', alias:'Blue AMF order Upstairs Pub drink', view:barViews[0]},
  {name:'Upstairs · Scoreboard bar', label:'Sports bar', alias:'Blue AMF order Upstairs Pub drink', view:barViews[1]},
  ...walnutPins,
  ...shopPins,
  ...tradePins,
  { name: 'Fountain Square Mall', view: [-650.9, -12, 180, 11], alias: '101 W Kirkwood downtown shops' },
  { name: 'Courthouse Square', view: [-684, -19.8, 33, 15], alias: 'Monroe County downtown', side: -1 },
  {
    name: 'Dunn’s Woods · Old Crescent',
    label: 'Dunn’s Woods',
    view: [35.2, -1.13, 82, 2],
    alias: 'Woodland paths Dunns Woods',
  },
  { name: 'Herman Wells statue', view: [212.2, -12.2, 45, -14], alias: 'handshake luck bench Herman B Wells Plaza' },
  { name: 'Rose Well House', view: [184.5, 11.8, 84, 8], alias: 'Dunn Woods' },
  { name: 'Kirkwood Observatory', view: [65.7, 100.8, 313, 11], alias: 'Daniel Kirkwood' },
  { name: 'Sundial Circle', view: [144.4, -29.3, 297, 10], alias: 'Klopsch sundial' },
  { name: 'Dunn Meadow', view: balloonView, alias: 'Hot air balloon flights picnic frisbee New Year’s Eve fireworks' },
  { name: 'Indiana Memorial Union', label: 'Memorial Union', view: [206.84, -196.7, 180, 20.5], alias: 'IMU bowling billiards IMU South Lounge fireplace' },
  {name:'Eskenazi Museum of Art',label:'Art Museum',view:museumView,alias:'Indiana Arc red sculpture Perry light totem BL153',side:-1},
  { name: 'Showalter Fountain', view: [642, -216.34, 90, 6], alias: 'Fine Arts Plaza' },
  { name: 'IU Auditorium', view: auditoriumView, alias: 'Fine Arts Plaza auditorium BL171', side:-1 },
  {name:'Ballantine · North entrance',label:'Globe',view:northView,alias:'geophysical globe spinning Ballentine'},
  { name: 'Wells Library', view: [840, -424.5, 8, 18], alias: 'Herman B Wells Library' },
  {
    name: 'Hodge Hall · Kelley School of Business',
    label: 'Kelley',
    view: [644.5, -557.4, 38, 13],
    alias: 'Kelley Hodge Hall BL451 Fee Lane Business',
  },
  {
    name: 'O’Neill School · SPEA',
    label: 'SPEA',
    view: [773.75, -559.85, 0, 12.4],
    alias: "O'Neill ONEILL SPEA BL452 Public Environmental Affairs",
  },
  { name: 'Cox Arboretum · 10th and Fee', label: 'Arboretum', alias: 'Kelley Godfrey Plaza entrance BL161C', view: arboretumView, side: -1 },
  { name: 'Metz Bicentennial Carillon', label: 'Carillon', alias: 'Bell tower BL200C', view: carillonView },
  { name: 'Football field · Memorial Stadium', label: 'Football field', view: sidelineView, alias: 'Midfield live game watch football sideline field goals kick', side: -1 },
  { name: 'Memorial Stadium · South entrance', label: 'South entrance', view: [76, -1440, 0, 9], alias: 'Football' },
  { name: 'Red Lot tailgate', view: tailgateView, alias: 'Cornhole Game day East 17th' },
  { name: 'Woodlawn Tennis Courts', label:'Tennis', view:tennisView, alias:'HPER outdoor singles Woodlawn Avenue' },
  { name: 'IU Dance Marathon', label:'IUDM', view:marathonView, alias:'Tennis Center IUDM Riley For the Kids BL602' },
  ...parties.map(p=>({name:'House party · '+p.street,label:'Beer pong',view:tableView(p),alias:'Frats fraternity house party beer pong leaderboard'})),
  {
    name: 'Assembly Hall · Basketball court',
    label: 'Assembly Hall',
    view: assembly,
    alias: 'Simon Skjodt Assembly Hall basketball banners hoops chair toss Bob Knight 1985',
  },
  {
    name: 'Assembly Hall plaza',
    label: 'South lobby',
    view: [367, -1505, 0, 11],
    alias: 'Assembly Hall exterior',
    side: -1,
  },
  {
    name: 'Bill Armstrong Stadium',
    label: 'Armstrong Stadium',
    view: trackView(27, 35, 231, 6),
    alias: 'Little 500 Little Five Little 5 cycling bike race',
  },
]
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const distance = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1])
const inside = (x: number, y: number, r: Rect) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h
const overlap = (a: Rect, b: Rect) =>
  a.x < b.x + b.w + 3 && b.x < a.x + a.w + 3 && a.y < b.y + b.h + 3 && b.y < a.y + a.h + 3
const reading = (m: number) => (m < 1000 ? Math.round(m) + ' m' : (m / 1000).toFixed(1) + ' km')

function shapes(parts: number[][][], close = true) {
  const path = new Path2D()
  for (const p of parts) {
    if (!p.length) continue
    path.moveTo(p[0][0], p[0][1])
    for (let i = 1; i < p.length; i++) path.lineTo(p[i][0], p[i][1])
    if (close) path.closePath()
  }
  return path
}

function prepare(data: CampusData) {
  const pavement = Array.from({ length: 6 }, () => new Path2D())
  data.surfaces?.forEach((layers, key) => {
    const j = Math.round(key / 128),
      i = key - j * 128
    for (let l = 0; l < 6; l++)
      for (const feature of layers[l]) traceSurface(pavement[l], feature, i * unit, j * unit)
  })
  const buildings = shapes([
    ...data.buildings.flatMap((b) => [b.p, ...(b.holes || [])]),
    ...unionBlocks.map(([x, u, z, v]) => [
      [x, z],
      [u, z],
      [u, v],
      [x, v],
    ]),
  ])
  const woods = shapes(data.woods),
    water = shapes(data.water),
    fields = shapes(data.fields)
  const routes: number[][][][] = [[], [], [], []]
  const streets: { name: string; u: number; v: number; length: number; theta: number; rank: number }[] = []
  const roadPins = new Map<string, Pin>()
  for (const { type, p, name } of data.roads) {
    const rank = /^(footway|steps|path|cycleway)$/.test(type)
      ? 0
      : type === 'service'
        ? 1
        : /^(residential|unclassified)$/.test(type)
          ? 2
          : 3
    routes[rank].push(p)
    if (!name || p.length < 2) continue
    const m = Math.floor(p.length / 2)
    if (!roadPins.has(name))
      roadPins.set(name, {
        name,
        view: [...p[m], (Math.atan2(p[m][0] - p[m - 1][0], p[m - 1][1] - p[m][1]) * 180) / Math.PI, 3],
      })
    if (rank < 2) continue
    for (let i = 1; i < p.length; i++) {
      const [x, z] = p[i],
        [X, Z] = p[i - 1],
        length = distance(p[i], p[i - 1])
      if (length < 7) continue
      const theta = Math.atan2(z - Z, x - X)
      streets.push({
        name: name
          .replace(/^(North|South|East|West) /, '')
          .replace(' Street', ' St')
          .replace(' Avenue', ' Ave')
          .replace(' Lane', ' Ln'),
        u: (x + X) / 2,
        v: (z + Z) / 2,
        length,
        theta: Math.cos(theta) < 0 ? theta - Math.PI : theta,
        rank,
      })
    }
  }
  const ways = routes.map((ps) => shapes(ps, false))
  streets.sort((a, b) => b.rank - a.rank || b.length - a.length)
  const halls: Pin[] = []
  for (const { name, p } of data.buildings) {
    if (!name || !p.length || name === 'Simon Skjodt Assembly Hall') continue
    if (name === 'Herman B Wells Library') continue
    const alias = name.startsWith('Student Recreational') ? 'SRSC'
      : name === 'Bart Kaufman Field' ? 'Baseball stadium' : ''
    const view = alias === 'SRSC' ? [1252.8,-822,180,9] : approach(p,data.bounds)
    if (view) halls.push({ name, view, alias })
  }
  return {
    pavement: data.surfaces ? pavement : null,
    buildings,
    woods,
    water,
    fields,
    ways,
    streets,
    halls,
    roads: [...roadPins.values()],
    bounds: data.bounds,
  }
}

const reunionStops = ['Sample Gates', 'Ballantine · North entrance', 'Indiana Memorial Union',
  'Dunn Meadow', 'Nick’s English Hut', 'Fountain Square Mall']

let atlas: ReturnType<typeof prepare> | undefined

export async function openMap({ position, jump, data, housingPins=[], parkedView, players }: MapOptions) {
  const places=[...landmarks,...housingPins,...busPins]
  const you = position()
  const pickups: Pin[] = pickupSites.map(({name,view})=>({
    name:'Scooters · '+name, label:name, alias:'scooter '+name, view
  })).sort((a,b)=>distance(a.view,you)-distance(b.view,you))
  if (parkedView) pickups.unshift({name:'My parked scooter',label:'My scooter',alias:'scooters',view:parkedView})
  let destinations: Pin[]=places
  if (document.getElementById('atlas')) return
  const dialog = document.createElement('dialog')
  dialog.id = 'atlas'
  dialog.setAttribute('aria-label', 'Bloomington map')
  dialog.innerHTML = `
    <aside>
      <h2>Bloomington</h2>
      <input type="search" aria-label="Search campus and streets" placeholder="Find a place or try “Class of 91”">
      <div class="map-mode" role="group" aria-label="Travel mode">
        <button aria-pressed="true" id="mapJump">Jump</button>
        <button aria-pressed="false" id="mapWalk">Walk with compass</button>
      </div>
      <div class="places" aria-label="Choose a destination"></div>
      <div class="key"><span>Detailed areas</span><span>Map context</span><span>You</span></div>
      <p>Choose a place or tap the map. The compass points straight to your destination. Drag to pan and scroll or pinch to zoom.</p>
    </aside>
    <div class="sheet">
      <canvas aria-label="Map of IU Bloomington and Kirkwood Avenue" tabindex="0"></canvas>
      <div class="playerPins"></div>
      <button class="playerCount" hidden aria-expanded="false" aria-controls="playerList"></button>
      <div id="playerList" hidden>
        <div class="playerHeading"><strong>Player locations</strong><button aria-label="Close player list">×</button></div>
        <small>Last reported positions</small>
        <div class="playerRows"></div>
      </div>
      <div class="tools">
        <button data-action="plus" aria-label="Zoom in">+</button>
        <button data-action="minus" aria-label="Zoom out">−</button>
        <button data-action="locate" aria-label="Show my position" title="Show my position">◎</button>
        <button data-action="reset" aria-label="Show campus" title="Show campus">⛶</button>
      </div>
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">IU GIS · City of Bloomington · © OpenStreetMap contributors</a>
      <output>Loading map…</output>
    </div>
    <button class="dismiss" aria-label="Close map" autofocus>×</button>`
  document.body.append(dialog)
  const canvas = dialog.querySelector('canvas')!,
    ctx = canvas.getContext('2d')!
  const list = dialog.querySelector<HTMLDivElement>('.places')!
  const search = dialog.querySelector('input')!
  const status = dialog.querySelector('output')!
  const close = () => dialog.close()
  let walking = false
  const direct = dialog.querySelector<HTMLButtonElement>('#mapJump')!
  const compass = dialog.querySelector<HTMLButtonElement>('#mapWalk')!
  for (const mode of [direct,compass]) mode.onclick = () => {
    walking = mode === compass
    direct.setAttribute('aria-pressed', String(!walking))
    compass.setAttribute('aria-pressed', String(walking))
  }
  const go = (p: Pin) => {
    close()
    if (walking) return guide(p,position)
    const [x, z, heading, pitch] = p.view
    jump(x, z, heading, pitch)
  }
  dialog.querySelector<HTMLButtonElement>('.dismiss')!.onclick = close
  let width = 0,
    height = 0,
    cx = 0,
    cz = 0,
    scale = 1,
    redraw = 0,
    active: Pin | undefined
  const hits: (Rect & { pin: Pin })[] = []
  const screen = (x: number, z: number) => [width / 2 + (x - cx) * scale, height / 2 + (z - cz) * scale]
  const world = (u: number, v: number) => [cx + (u - width / 2) / scale, cz + (v - height / 2) / scale]
  let mapReady = false
  const request = () => {
    if (mapReady && !redraw) redraw = requestAnimationFrame(draw)
  }
  const reset = () => {
    const [x, z] = you
    const base = Math.min(width / 2130, height / 2130)
    cx = 288
    cz = -733
    scale = base
    if (height > width * 1.25) {
      cx = 140
      cz = -1025
      scale = Math.max(base, height / 3150)
    }
    if (x < -740 || x > 1250 || z < -1710 || z > 260) {
      cx = 875
      cz = -1025
      scale = Math.min(width / 4090, height / 3270)
    }
    request()
  }
  function zoom(amount: number, x = width / 2, y = height / 2) {
    const [X, Z] = world(x, y)
    scale = clamp(scale * amount, Math.min(width / 4090, height / 3270), 11)
    cx = X - (x - width / 2) / scale
    cz = Z - (y - height / 2) / scale
    request()
  }
  function resize() {
    const ratio = Math.min(window.devicePixelRatio, 2)
    if (width === canvas.clientWidth && height === canvas.clientHeight &&
      canvas.width === Math.round(width * ratio) && canvas.height === Math.round(height * ratio)) return
    width = canvas.clientWidth
    height = canvas.clientHeight
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    reset()
  }
  const watcher = new ResizeObserver(resize)
  const people = mapPlayers(dialog, players, screen, (x, z) => {
    cx = x
    cz = z
    scale = Math.max(2.8, scale)
    request()
  })
  dialog.addEventListener(
    'close',
    () => {
      watcher.disconnect()
      people.dispose()
      cancelAnimationFrame(redraw)
      canvas.width = canvas.height = 0
      dialog.remove()
    },
    { once: true },
  )
  dialog.showModal()
  resize()
  watcher.observe(canvas)

  function display() {
    const query = searchKey(search.value)
    const scooterSearch = query.includes('scoot') || query.includes('parked') || query === 'sco' || query === 'scoo'
    const reunion = /^(class of (19)?91|1991|reunion)$/.test(query)
    destinations = reunion ? reunionStops.flatMap(name => places.filter(p => p.name === name))
      : scooterSearch ? pickups : places
    active=undefined
    request()
    const choices = atlas && query && !reunion ? [...destinations, ...atlas.halls, ...atlas.roads] : destinations
    const seen = new Set<string>()
    list.replaceChildren()
    for (const pin of choices) {
      const action = mapAction(pin.name)
      const key = searchKey(pin.name)
      if (seen.has(key) || (!reunion && query && !searchKey([pin.name,pin.alias,action].join(' ')).includes(query))) continue
      seen.add(key)
      const button = document.createElement('button')
      button.type = 'button'
      const title = document.createElement('span')
      title.textContent = reunion ? seen.size + '. ' + pin.name : pin.name
      if (action) {
        const detail = document.createElement('em')
        detail.textContent = action
        title.append(detail)
      }
      const howFar = document.createElement('small')
      howFar.textContent = reading(distance(pin.view, you))
      button.append(title, howFar)
      button.onclick = () => go(pin)
      button.onmouseenter = button.onfocus = () => {
        active = pin
        request()
      }
      button.onmouseleave = button.onblur = () => {
        active = undefined
        request()
      }
      list.append(button)
      if (query&&seen.size === 60) break
    }
    if (!seen.size) list.textContent = 'No places found'
    list.scrollTop = list.scrollLeft = 0
  }
  display()
  search.oninput = display
  search.onkeydown = (e) => {
    if (e.key === 'Enter') list.querySelector('button')?.click()
  }
  dialog.querySelectorAll<HTMLButtonElement>('button[data-action]').forEach(
    (button) =>
      (button.onclick = () => {
        switch (button.dataset.action) {
          case 'plus':
            zoom(1.65)
            break
          case 'minus':
            zoom(1 / 1.65)
            break
          case 'locate':
            cx = you[0]
            cz = you[1]
            scale = Math.max(2.8, scale)
            request()
            break
          default:
            reset()
        }
      }),
  )
  dialog.onkeydown = (e) => {
    if (e.target === search) return
    if (e.target !== canvas && e.key.startsWith('Arrow')) return
    switch (e.key.toLowerCase()) {
      case 'm':
        close()
        break
      case '+':
      case '=':
        zoom(1.65)
        break
      case '-':
        zoom(1 / 1.65)
        break
      case 'arrowleft':
        cx -= 72 / scale
        break
      case 'arrowright':
        cx += 72 / scale
        break
      case 'arrowup':
        cz -= 72 / scale
        break
      case 'arrowdown':
        cz += 72 / scale
        break
      case 'home':
        reset()
        break
      case 'enter':
        if (e.target === canvas) {
          close()
          jump(cx, cz)
        } else return
        break
      default:
        return
    }
    e.preventDefault()
    e.stopPropagation()
    request()
  }
  const touches = new Map<number, number[]>()
  let origin: number[] | undefined
  const pixels = (e: MouseEvent) => {
    const b = canvas.getBoundingClientRect()
    return [e.clientX - b.left, e.clientY - b.top]
  }
  const pick = ([x, y]: number[]) => hits.find((r) => inside(x, y, r))?.pin
  canvas.onpointerdown = (e) => {
    if (e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    touches.set(e.pointerId, pixels(e))
    origin = touches.size === 1 ? pixels(e) : undefined
  }
  canvas.onpointermove = (e) => {
    const p = pixels(e),
      last = touches.get(e.pointerId)
    if (!last) {
      const chosen = pick(p)
      canvas.style.cursor = chosen ? 'pointer' : 'crosshair'
      if (active !== chosen) {
        active = chosen
        request()
      }
      return
    }
    if (origin && distance(origin, p) > 5) origin = undefined
    if (touches.size === 2) {
      const other = [...touches.entries()].find(([id]) => id !== e.pointerId)![1]
      zoom(distance(p, other) / Math.max(1, distance(last, other)), other[0], other[1])
    } else if (!origin) {
      cx -= (p[0] - last[0]) / scale
      cz -= (p[1] - last[1]) / scale
      canvas.style.cursor = 'grabbing'
      request()
    }
    touches.set(e.pointerId, p)
  }
  canvas.onpointerup = (e) => {
    touches.delete(e.pointerId)
    canvas.style.cursor = 'crosshair'
    if (touches.size || !origin) return
    const p = pixels(e),
      pin = pick(p)
    origin = undefined
    if (pin) {
      go(pin)
      return
    }
    const [x, z] = world(p[0], p[1])
    if (!atlas || x < atlas.bounds[0] || z < atlas.bounds[1] || x > atlas.bounds[2] || z > atlas.bounds[3])
      return
    go({name:'Map pin',view:[x,z]})
  }
  canvas.onpointercancel = canvas.onlostpointercapture = (e) => {
    touches.delete(e.pointerId)
    origin = undefined
  }
  canvas.onwheel = (e) => {
    e.preventDefault()
    const [x, y] = pixels(e)
    zoom(Math.exp(-clamp((e.deltaMode ? e.deltaY * 22 : e.deltaY) * 0.003, -0.7, 0.7)), x, y)
  }
  function draw() {
    redraw = 0
    if (!atlas || width < 10 || height < 10 || !dialog.open) return
    status.hidden = true
    const {
      bounds: [l, t, r, b],
      woods,
      water,
      fields,
      ways,
      buildings,
    } = atlas
    hits.length = 0
    cx = clamp(cx, l, r)
    cz = clamp(cz, t, b)
    people.update(width, height)
    const paper = '#f4f1e8',
      ink = '#23342e',
      red = '#9d2742',
      youColor = '#006b78'
    ctx.fillStyle = '#d5d9d1'
    ctx.fillRect(0, 0, width, height)
    ctx.save()
    ctx.translate(width / 2 - scale * cx, height / 2 - scale * cz)
    ctx.scale(scale, scale)
    ctx.beginPath()
    ctx.rect(l, t, r - l, b - t)
    ctx.clip()
    ctx.fillStyle = paper
    ctx.fillRect(l, t, r - l, b - t)
    ctx.fillStyle = '#bccfb0'
    ctx.fill(woods)
    ctx.fillStyle = '#cdddbe'
    ctx.fill(fields)
    if (scale > .45) for (const p of courts) {
      ctx.save()
      ctx.translate(p.x,p.z)
      ctx.rotate(woodlawn.angle)
      ctx.fillStyle='#8cb6be'
      ctx.fillRect(-5.49,-11.89,10.98,23.78)
      ctx.strokeStyle='#f6f6eb'
      ctx.lineWidth=.65/scale
      ctx.strokeRect(-4.12,-6.4,8.24,12.8)
      ctx.beginPath()
      ctx.moveTo(-5.49,0)
      ctx.lineTo(5.49,0)
      ctx.stroke()
      ctx.restore()
    }
    ctx.fillStyle = '#a2cbd2'
    ctx.fill(water)
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    if (atlas.pavement && scale > 0.28) {
      atlas.pavement.forEach((path, index) => {
        ctx.fillStyle = ['#deded2', '#e3e1d9', '#fffefa', '#d9d8cb', '#fffefa', '#c7c6b9'][index]
        ctx.fill(path)
      })
    } else
      ways.forEach((p, i) => {
        if (!i && scale < 0.2) return
        const w = [1.9, 3.8, 7.1, 10.4][i]
        if (i > 0) {
          ctx.lineWidth = w + 0.95 / scale
          ctx.strokeStyle = i === 1 ? '#dfdfd4' : '#d7d4c9'
          ctx.stroke(p)
        }
        ctx.lineWidth = Math.max(w, (i < 2 ? 0.71 : 1.5) / scale)
        ctx.strokeStyle = i ? '#fffefa' : '#d7d5c9'
        ctx.stroke(p)
      })
    ctx.fillStyle = '#d5c8b5'
    ctx.fill(buildings)
    ctx.strokeStyle = '#b1a18c'
    ctx.lineWidth = 0.45 / scale
    ctx.stroke(buildings)
    // Detail zones indicate where the walkthrough has custom architecture.
    ctx.fillStyle = 'rgba(152,31,60,.19)'
    ctx.strokeStyle = 'rgba(156,43,68,.86)'
    ctx.lineWidth = 1.14 / scale
    for (const [x, z, w, h] of [
      [-202, -18, 238, 36],
      [-30, -1731, 203, 279],
      [311, -1651, 112, 120],
    ]) {
      ctx.fillRect(x, z, w, h)
      ctx.strokeRect(x, z, w, h)
    }
    ctx.restore()
    const used: Rect[] = [
      { x: width - 55, y: 2, w: 55, h: 246 },
      { x: 0, y: height - 31, w: width, h: 31 },
      { x: 0, y: 0, w: 55, h: 61 },
    ]
    const [px, py] = screen(you[0], you[1])
    used.push({ x: px - 13, y: py - 13, w: 26, h: 26 })
    const free = (rect: Rect) =>
      rect.x > 1 &&
      rect.y > 1 &&
      rect.x + rect.w < width - 1 &&
      rect.y + rect.h < height - 1 &&
      !used.some((old) => overlap(old, rect))
    const pins = active && !destinations.includes(active) ? [active, ...destinations] : destinations
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const size = width < 520 ? 11.3 : 12.7
    ctx.font = '600 ' + size + 'px "Avenir Next", Arial, sans-serif'
    // Reserve the anchor dots before fitting text, so a later marker never covers a name.
    for (const pin of pins) {
      const [x, y] = screen(pin.view[0], pin.view[1])
      used.push({ x: x - 6, y: y - 6, w: 12, h: 12 })
    }
    for (const pin of pins) {
      const [x, y] = screen(pin.view[0], pin.view[1])
      if (x < 0 || y < 0 || x > width || y > height) continue
      const title = pin.label || pin.name
      const w = ctx.measureText(title).width + 16,
        h = size + 10
      const side = pin.side || 1
      const dot = { x: x - 6, y: y - 6, w: 12, h: 12 }
      let rect: Rect | undefined
      const offset = distance([x, y], [px, py]) < 20 ? 20 : 13
      for (const [dir, dy] of [
        [side, 0],
        [side, -1],
        [side, 1],
        [-side, 0],
        [-side, -1],
        [-side, 1],
        [side, -2],
        [-side, 2],
      ]) {
        const trial = { x: x + (dir > 0 ? offset : -offset - w), y: y - h / 2 + dy * (h + 4), w, h }
        if (free(trial)) {
          rect = trial
          break
        }
      }
      if (!rect) continue
      const hot = active === pin
      {
        ctx.strokeStyle = red
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(rect.x + (rect.x > x ? 0 : w), rect.y + h / 2)
        ctx.stroke()
        ctx.fillStyle = hot ? red : '#fffef7f5'
        ctx.strokeStyle = hot ? red : '#a68b7e85'
        ctx.beginPath()
        ctx.roundRect(rect.x, rect.y, w, h, 5)
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = hot ? 'white' : red
        ctx.fillText(title, rect.x + w / 2, rect.y + h / 2 + 0.55)
        hits.push({ ...rect, pin })
        used.push(rect)
      }
      ctx.beginPath()
      ctx.arc(x, y, hot ? 6 : 4.4, 0, Math.PI * 2)
      ctx.fillStyle = red
      ctx.fill()
      ctx.strokeStyle = 'white'
      ctx.lineWidth = 1.6
      ctx.stroke()
      used.push(dot)
      hits.push({ ...dot, pin })
    }
    // Sparse labels are oriented with their streets and kept clear of callouts.
    ctx.font = '500 10.8px "Avenir Next", Arial, sans-serif'
    ctx.lineJoin = 'round'
    ctx.lineWidth = 3.3
    ctx.strokeStyle = paper
    ctx.fillStyle = '#535954'
    const seen = new Set<string>()
    for (const { u, v, name, length, theta, rank } of atlas.streets) {
      if ((rank < 3 && scale < 0.55) || length * scale < 27 || seen.has(name)) continue
      const [x, y] = screen(u, v)
      if (x < 0 || y < 0 || x > width || y > height || u < l || u > r || v < t || v > b) continue
      const w = ctx.measureText(name).width,
        h = 13
      if (length * scale < w * 0.72) continue
      const a = Math.abs(Math.cos(theta)),
        d = Math.abs(Math.sin(theta))
      const W = w * a + h * d,
        H = w * d + h * a
      const rect = { x: x - W / 2, y: y - H / 2, w: W, h: H }
      if (!free(rect)) continue
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(theta)
      ctx.strokeText(name, 0, 0)
      ctx.fillText(name, 0, 0)
      ctx.restore()
      used.push(rect)
      seen.add(name)
    }
    if (scale > 1.35) {
      ctx.font = '500 11px "Avenir Next", Arial, sans-serif'
      ctx.fillStyle = '#473c30'
      for (const hall of atlas.halls) {
        const [x, y] = screen(hall.view[0], hall.view[1] - 10)
        if (x < 0 || y < 0 || x > width || y > height) continue
        const w = ctx.measureText(hall.name).width
        const rect = { x: x - w / 2, y: y - 7, w, h: 14 }
        if (!free(rect)) continue
        ctx.strokeText(hall.name, x, y)
        ctx.fillText(hall.name, x, y)
        hits.push({ ...rect, pin: hall })
        used.push(rect)
      }
    }
    ctx.save()
    ctx.translate(px, py)
    ctx.rotate(you[2] || 0)
    ctx.fillStyle = '#006b7830'
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.arc(0, 0, 36, -2.17, -0.97)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = youColor
    ctx.strokeStyle = 'white'
    ctx.lineWidth = 2.3
    ctx.beginPath()
    ctx.moveTo(0, -12)
    ctx.lineTo(8.2, 8)
    ctx.lineTo(0, 4)
    ctx.lineTo(-8.2, 8)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.restore()
    // Grid north and a scale bar that follows the current zoom.
    ctx.fillStyle = ink
    ctx.strokeStyle = ink
    ctx.lineWidth = 1.55
    ctx.font = '700 11px "Avenir Next", Arial, sans-serif'
    ctx.fillText('N', 24, 16)
    ctx.beginPath()
    ctx.moveTo(24, 24)
    ctx.lineTo(30, 42)
    ctx.lineTo(24, 37)
    ctx.lineTo(18, 42)
    ctx.closePath()
    ctx.fill()
    const metres = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].filter((n) => n * scale < 95).pop() || 1
    const bar = metres * scale
    ctx.fillStyle = '#fffef7e8'
    ctx.fillRect(8, height - 31, bar + 18, 29)
    ctx.fillStyle = ink
    ctx.fillText(reading(metres), 17 + bar / 2, height - 20)
    ctx.beginPath()
    ctx.moveTo(17, height - 13)
    ctx.lineTo(17, height - 8)
    ctx.lineTo(17 + bar, height - 8)
    ctx.lineTo(17 + bar, height - 13)
    ctx.stroke()
  }

  try {
    // Paint the searchable destinations and close control before building
    // the GIS paths or rasterizing thousands of building footprints.
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    if (!dialog.open) return
    if (!atlas) {
      const raw =
        data ||
        (await fetch('/campus.json').then((r) => {
          if (!r.ok) throw Error(String(r.status))
          return r.json() as Promise<CampusData>
        }))
      if (!raw) throw Error('Missing map data')
      if (!dialog.open) return
      atlas = prepare(raw)
      if (search.value) display()
    }
    mapReady = true
    request()
  } catch {
    status.textContent = 'Map unavailable. You can still choose a place.'
  }
}
