import { plazaLights } from './plaza'
import { fireworks } from './fireworks'
import { fourthTrees } from './fourthParking'
import { restaurantRow } from './restaurantRow'
import { beginChatter, showChatter } from './chatter'
import { barLife, sidewalkCrowd } from './barLife'
import { studioName, staffHeight } from './studioSite'
import { alleyFront, cellarFront } from './kirkwoodBars'
import { walnutNames, walnutPins, walnutDoor } from './walnutSite'
import { shopAt, shopPins } from './shopSites'
import { collegeFronts, mrCopy, jordanSquare } from './shopFronts'
import { kokYard } from './kokYard'
import { colstone, deliBlock } from './foodBlocks'
import { srsc } from './srsc'
import { clarkHouse } from './clarkHouse'
import { walnutFronts } from './walnutFronts'
import { atticFront } from './atticFront'
import { poolTable } from './pool'
import {portrait} from './portrait'
import {busRide} from './campusBus'
import {busPins} from './busStops'
import { barOrder } from './barOrder'
import { trades, demoTick } from './trades'
import { makeCampusRoom } from './campusRooms'
import { report, startTrace, traceReady, traceStage } from './clientLog'
import { entranceAt, entrances, type Entrance } from './imuPlan'
import type { ImuInterior } from './imuInterior'
import { franklinView } from './franklinSite'
import { makeNicks } from './nicks'
import { match } from './tableMatch'
import { journal } from './journal'
import { galleryHeight, galleryStep, tradeName, tradePins, wingStep, southAccess, loft as millLoft } from './tradesSite'
import { courtAt, tennisView, woodlawn } from './tennisSite'
import { woodlawnCourts } from './woodlawn'
import { createTennis } from './tennis'
import { scooterFleet } from './scooterFleet'
import { pickupSites } from './scooterSites'
import { luddyApproach } from './luddySite'
import { beerPong } from './pong'
import { inject } from '@vercel/analytics'
import { danceMarathon } from './danceMarathon'
import { gatherings } from './dancers'
import { parties, inMarathon, marathonView, tableView } from './eventSites'
import {ballantineStep,ballantineLabel,westView,northView,globeView,stairView,onApproach,entrance,top,storey,floorAt,centre} from './ballantineSite'
import { bronzes, philView } from './fijiSite'
import { fijiStatues } from './fijiStatues'
import {greekLife} from './greekLife'
import {housing} from './housing'
import { museum } from './museum'
import {museumView} from './museumSite'
import { atBalloon, balloonView } from './balloon'
import { atPickup,tours } from './tour'
import { groups } from './group'
import { setupSharing } from './share'
import type { Spot,Member } from './groupNetwork'
import { arboretum, carillon } from './arboretum'
import { arboretumView, carillonView, gateX, gateZ, towerX, towerZ } from './arboretumSite'
import { tenthStreet } from './tenth'
import { kelley } from './kelley'
import { oneill } from './oneill'
import './style.css'
import { textureResidency } from './textureResidency'
import { FrameClock, profiles, pixelRatio, safeStart, phone, ios, liteStart } from './resources'
import { budget, renderMeter, watchPower } from './resourcePanel'
import { PlazaAudio } from './audio'
const sound = new PlazaAudio()
import * as T from 'three/webgpu'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import { pending, bounce, finish, textureMemory, m } from './builder'
import { assembly, courtWalkable, inside, cameras, clamp, level, sunPosition, walkable } from './site'
import { crowdSun } from './crowd'
import { outdoorColor,vibrance,daylight, aerialPerspective, skyRadiance, sunDirection } from './daylight'
import { landmarks } from './landmarks'
import { focusRay, partition, focusGroup } from './focus'
import { fetchLight, applyLight } from './transfer'
import { openMap } from './map'
import { clearGuide } from './mapGuide'
import { auditoriumView, loadWorld, landing, walkLift, districtName, type MapData } from './world'
import { streamedWorld } from './districts'
import { streetProps } from './streetProps'
import { stadium } from './stadium'
import { football } from './football'
import { createLiveFootball } from './liveFootball'
import { inFootballBowl, sidelineView, spectatorAccess } from './sideline'
import { createFieldGoals } from './fieldGoals'
import { tailgate, tailgateView, atTailgate, tailgateClear } from './tailgate'
import { southLobby } from './assemblyExterior'
import { life } from './life'
import { woodline } from './woodline'
import { crescent, seat } from './crescent'
import { readingBenches } from './streetSites'
import { union } from './union'
import { wells } from './wells'
import { fineArts } from './fountain'
import { fountainDetails } from './fountainDetails'
import { traditions } from './traditions'
import { wellsStatue } from './wellsStatue'
import { onPlazaTrunk, onWellsBench, wellsSpot, wellsView } from './traditionSites'
import { historic } from './historic'
import { freePlay, pitches, soccerView } from './soccer'
import { trackX, trackY, trackZ, trackAngle, trackView } from './trackSite'
import { armstrong } from './armstrong'
import { race } from './race'
import { sprintUI } from './sprintUI'
import { track } from './track'
import { pubX, pubY, pubZ, barViews, onDeck, stairHeight, deckHeight } from './pubSite'
import { pub } from './pub'
import type { createHoops } from './hoops'
import { vonView, doorX, doorZ, threshold } from './vonlee'
import { buildInnovates } from './innovates'
import { firstOfficeView, officeViews, secondFloorViews, second, third, stepInside } from './innovatesWalk'
// Interior views carry their elevation in the optional fifth camera coordinate.
const fromDoor = ([a, b, h, p, y]: number[]) => [doorX + a, doorZ + b, h, p, y]
cameras.push(
  vonView,
  [-168.5, 7.7, 79, 4],
  [76, -1440, 0, 9],
  sidelineView,
  [assembly[0] + 8.05, assembly[1] - 6.3, 199, 13.5],
  [-28, 0, 242.103, 35],
  [-166.9, -6.9, 180, 7],
  [pubX - 12.86, pubZ + 5.74, 250, 9],
  trackView(27, 35, 231, 6),
  [35.2, -1.13, 82, 2],
  [pubX - 13.15, pubZ - 1.78, 180, 3],
  [pubX - 12.86, pubZ + 5.74, 341.86, -6],
  [-684, -19.8, 33, 15],
  [184.5, 11.8, 84, 8],
  [65.7, 100.8, 313, 11],
  [83.6, -153.3, 43, -2],
  [206.84, -196.7, 180, 20.5],
  [840, -424.5, 8, 18],
  [642, -216.34, 90, 6],
  [144.4, -29.3, 297, 10],
  [pubX - 7.31, pubZ + 7.18, 94, 0],
  [pubX - 2.82, pubZ + 9.83, 178, 2],
  [pubX - 7.34, pubZ + 1.897, 187, 12],
  [pubX - 25.67, pubZ + 6.45, 219, 13],
  [pubX - 25.54, pubZ + 14.07, 270, 17],
  [pubX - 23.66, pubZ + 14.55, 168, 0],
  [pubX - 19.26, pubZ + 14.34, 174, -7],
  [pubX - 21.82, pubZ + 16.8, 101, -5],
  [644.5, -557.4, 38, 13],
  [773.75, -559.85, 0, 12.4],
  [653.8, -606, 8, 9],
  [692.6, -561.8, 13, 14],
  trackView(6, 32, 17, -21),
  arboretumView,
  carillonView,
  ...officeViews.map(fromDoor),
  [doorX, -7.87, 0, 9],
  [-125, -4, 182, 9],
  [-26, 56.3, 316, 10],
  [-24, 63.8, 270, 9],
  [-86.9, -7.6, 164, 4],
  [-140.9, -21.7, 270, 8],
  [-141.1, -36.8, 289, 8],
  [-56, -6.06, 0, 2],
  ...secondFloorViews.map(fromDoor),
  [-11.54, -1.38, 44, -11.6],
  [-54.93, -3.34, 86, 5],
  [19.42, -2.13, 93, -10],
  tailgateView,
  museumView,
  auditoriumView,
  westView, northView, globeView, stairView,
  ...barViews,
)
const theresaView = cameras.push(fromDoor([6.18, -23.28, 171, -29, second]))
const pitchView = cameras.push(fromDoor([-5.99, -21.69, 283, -6, third]))
const whiteboardView = cameras.push(fromDoor([3.86, -24.93, 31, -7, third]))
const workstationView = cameras.push(fromDoor([3.64, -26.54, 129, -14, second]))

const get = <U extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id)! as U
const canvas = get<HTMLCanvasElement>('view'),
  settings = get<HTMLDialogElement>('settings'),
  scan = get<HTMLDialogElement>('scan')
const params = new URLSearchParams(location.search)
const directFiji = ['FIJI', 'IUPHIL'].includes((params.get('place') || '').toUpperCase())
let revealFiji = directFiji
if (import.meta.env.PROD && !params.has('study') && !params.has('studyRealm')) {
  inject({
    // Group invites carry a private token in the URL fragment.
    beforeSend: event => ({ ...event, url: event.url.split('#')[0] }),
  })
}
function loading(amount:number,message:string){
  get<HTMLProgressElement>('loadProgress').value=amount
  get('loading').textContent=message
  get('percent').textContent=amount+'%'
  traceStage(amount,message)
}
let stopped = false,
  lastView = 2
function lowPowerUrl(home = false) {
  const url = new URL(location.href)
  if (home) {
    url.searchParams.delete('place')
    url.searchParams.set('view', '2')
  }
  url.searchParams.set('safe', '1')
  // A restart from safe mode steps down once more, to the lite set.
  if (safeStart) url.searchParams.set('lite', '1')
  url.searchParams.set('gpu', 'gl')
  url.searchParams.delete('hdr')
  return url
}
const slowStart = get<HTMLAnchorElement>('slowStart')
const slowTimer = setTimeout(() => {
  slowStart.href = lowPowerUrl(safeStart).href
  if (safeStart) slowStart.textContent = 'Restart at Sample Gates'
  slowStart.hidden = false
  report('slow-start')
}, 10000)
function finishStartup() {
  clearTimeout(slowTimer)
  slowStart.hidden = true
  get('boot').hidden = true
  traceReady()
}
const dayTime = get<HTMLSelectElement>('dayTime')
dayTime.value = params.get('time') || 'sunset'
if (!dayTime.value) dayTime.value = 'sunset'
const bounceScale = () => atmosphere.bounceScale()
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(64, 1, 0.06, 376)
const soccer = freePlay(scene, (u,v,yaw) => {
  x=u
  z=v
  heading=yaw
  pitch=-.29
  pose()
})
const focus = focusRay(scene)
let atmosphere: ReturnType<typeof daylight>
let baked = false
let renderer: T.WebGPURenderer
let residency: ReturnType<typeof textureResidency>
let homes:ReturnType<typeof housing>
let data: MapData, stream: ReturnType<typeof streamedWorld>
let upstairs = false
let hallDoor: ReturnType<typeof pub>['hall'] | undefined
const orderTick = barOrder(sound)
let lemonsTick: ((dt: number, camera: T.PerspectiveCamera, upper: boolean) => void) | undefined
let hoops: ReturnType<typeof createHoops> | undefined
type Office = Awaited<ReturnType<typeof buildInnovates>>
let office: Office | undefined, loadingOffice: Promise<void> | undefined
let ballantineY:number|undefined
let officeY: number | undefined
const checkIn=journal()
const joinDance = get<HTMLButtonElement>('joinDance')
const danceFloor = () => (roomID==='cellar' && localZ < -8 && Math.abs(localX)<3.2) || roomID === 'read' || (roomID === 'sports' && (localY >= 3.49 || localX > 15))
const photo = portrait(scene, canvas, settings, reset, () =>
  danceFloor() || (outdoors() && !scooters?.active && !atTailgate(x, z) && !courtAt(x, z))
)
const nicksView=[-184.51,-6.7,0,9]
const roomNames = {
  ...walnutNames,
  nicks:'Nick’s English Hut', union:'Indiana Memorial Union', dorm:'McNutt Quadrangle',
  media:'The Media School', wright:'Wright Dining Hall', read:'Read Hall',
}
type RoomID = keyof typeof roomNames
const entryNames = { ...walnutNames, nicks:'Nick’s', union:'IMU', dorm:'McNutt', media:'Media School', wright:'Wright dining', read:'Read Hall party' }
const residenceCodes = { dorm: 'BL439', wright: 'BL237', read: 'BL227' }
const residenceDoors = new Map<RoomID, number[]>()
function interiorShortcut(id?: string): RoomID | undefined {
  if (id && Object.hasOwn(walnutNames,id.toLowerCase())) return id.toLowerCase() as keyof typeof walnutNames
  if (id === 'WRIGHT') return 'wright'
  if (id === 'READ') return 'read'
  if (id === 'IMU') return 'union'
  if (id === 'MEDIA') return 'media'
}
function isRoom(space: Spot['space']): space is RoomID {
  return Object.hasOwn(roomNames, space)
}
type Interior = {
  admitted?:()=>boolean
  scene: T.Scene
  update: (dt:number,camera:T.PerspectiveCamera,still:boolean)=>void
  leave: ()=>void
} & ({allowed:(x:number,z:number)=>boolean} | {step:(x:number,z:number,y:number)=>number|undefined})
let pool: ReturnType<typeof poolTable> | undefined
const rooms = new Map<RoomID,Interior>()
let nicks:ReturnType<typeof makeNicks>|undefined
let room:Interior|undefined, roomID:RoomID|undefined
let localX=0,localY=0,localZ=0,returnYaw=0,returnPitch=0
// The IMU has several working doors; remember which one the player is at.
let imuEntrance:Entrance|undefined
const imu=()=>roomID==='union'?room as unknown as ImuInterior:undefined
function roomDoor():RoomID|undefined {
  if(!outdoors())return
  imuEntrance=entranceAt(x,z)
  if(imuEntrance)return 'union'
  for (const [key, view] of residenceDoors)
    if (Math.hypot(x - view[0], z - view[1]) < (key === 'dorm' ? 22 : 16)) return key
  if(Math.abs(x-franklinView[0])<3.9 && z>=-30 && z< -22)return 'media'
  if(Math.abs(x+184.51)<5 && z>=-13 && z< -3.8)return 'nicks'
  return walnutDoor(x,z)
}
function closeRoom(){
  if(!room)return
  if (photo.active) photo.leave()
  joinDance.hidden = true
  if (roomID === 'vid') pool?.leave()
  room.leave()
  room=roomID=undefined
  orderTick(0, camera, scene)
  heading=returnYaw;pitch=returnPitch
  lastLocation=0
  pose()
}
function openRoom(key:RoomID){
  reset()
  hide()
  if(!rooms.has(key)){
    if(key==='nicks')rooms.set(key,nicks=makeNicks(sound))
    else rooms.set(key,makeCampusRoom(key,()=>{ reset(); closeRoom() }))
  }
  if(!rooms.has(key))return
  roomID=key;room=rooms.get(key)
  joinDance.hidden = key !== 'read'
  returnYaw=heading;returnPitch=pitch
  localX=localY=localZ=heading=0
  if(key==='kok'){
    localX=z>35?1.3:x< -125?6.3:-4.4
    if(z>35){localZ=-22.6;heading=Math.PI}
  }
  if (key === 'sports' && z < -288.4) localX = 12.8
  if (key === 'union') {
    const start=(room as unknown as ImuInterior).spawn(imuEntrance ?? entrances[0])
    localX=start.x;localY=start.y;localZ=start.z;heading=start.heading
    imuEntrance=undefined
  }
  if (room && key === 'vid') pool ??= poolTable(room.scene, camera, sound, reset, pose)
  pitch = key === 'lsd' ? -.245 : key === 'media' ? .205 : key === 'cellar' ? -.28 : key === 'vid' ? .34 : key === 'sports' ? .045 : -.07
  lastLocation=0
  pose()
}
const shell = new T.Group()
function atOffice() {
  return (
    Math.hypot(x - doorX, z - doorZ) < 3.7 ||
    (x > -94 && x < -72 && Math.abs(z) < 10 && Math.cos(heading) > 0.25)
  )
}
function updateOfficeDetail() {
  if (!office || officeY === undefined) return
  // At the entrance only the stairs and the building shell are visible.
  // Bring the next office into view as soon as its flight starts.
  const two = officeY > 0 && officeY < third
  const three = officeY > second
  if (two === office.two.visible && three === office.three.visible) return
  watchBuffers(office.two, two)
  watchBuffers(office.three, three)
  shadowDirty = true
}
function switchOffice(height?: number) {
  officeY = height
  const inside = height !== undefined
  if (office) {
    watchBuffers(office.room, inside)
    updateOfficeDetail()
  }
  if (shell.visible !== (height === undefined)) shadowDirty = true
  watchBuffers(shell, !inside)
  if (inside && !office && !loadingOffice) {
    get('boot').hidden = false
    // Keep the builder in the same release as the running game. An older
    // tab cannot fetch the previous deployment's hashed room chunk.
    loadingOffice = buildInnovates((percent, message) => {
      loading(ready ? percent : 29 + Math.round(percent / 10), message)
      return paint()
    })
      .then((built) => {
        office = built
        scene.add(office.room)
        watchBuffers(office.room, officeY !== undefined)
        updateOfficeDetail()
        shadowDirty = true
      })
      .catch((e) => {
        console.error(e)
        recover('Von Lee could not open. Retry this view in low power or return to Sample Gates.')
      })
      .finally(() => {
        loadingOffice = undefined
        if (ready && !loadingHall) get('boot').hidden = true
      })
  }
}
function nearPub() {
  return x < pubX - 1 && x > pubX - 32.5 && z >= -10.1 && z < pubZ + 23.4
}
let hallFans: ReturnType<typeof football> | undefined
let hall: T.Scene | undefined,
  loadingHall = false,
  inHall = false
let hallFootprint: number[][] = []
function atArenaEntrance() {
  return Math.hypot(x - 367, z + 1533) < 34
}
async function loadHall() {
  if (hall || loadingHall) return
  loadingHall = true
  get('boot').hidden = false
  loading(ready?25:95,'Lighting the court…')
  try {
    const [{ basketballHall }, { createHoops }] = await Promise.all([import('./court'), import('./hoops')])
    const arena = basketballHall(renderer)
    hall = arena.room
    hallFans = arena.crowd
    hoops = createHoops(hall, camera, () => {
      reset()
      inspection(assembly[0], assembly[1] - 8.53, 0, 15)
      camera.updateMatrixWorld()
    })
  } catch (e) {
    console.error(e)
    jump(367, -1505, 0, 11)
    get('hint').textContent = 'Unable to load the court. Press 9 to retry.'
    get('hint').style.opacity = '1'
  } finally {
    loadingHall = false
    if (ready) get('boot').hidden = true
  }
}
let name = '',
  lastLocation = 0
function jump(u: number, v: number, yaw = 0, tilt = 4) {
  clearGuide()
  if (stairHeight(u, v) > 0) {
    u = pubX - 13.12
    v = pubZ + 10.17
  }
  if (inFootballBowl(u,v) && (!spectatorAccess(u,v) || (u === sidelineView[0] && v === sidelineView[1]))) return shot(8)
  const bar = barViews.find(p => p[0] === u && p[1] === v)
  if (bar) return shot(cameras.indexOf(bar) + 1)
  if (inside(u, v, hallFootprint)) {
    shot(9)
    return
  }
  const p = landing(u, v, data.bounds)
  inspection(p[0], p[1], yaw, tilt)
  lastLocation = 0
}
const portal = get<HTMLButtonElement>('portal')
const launchFirework = get<HTMLButtonElement>('launchFirework')
let show: ReturnType<typeof fireworks> | undefined
// The Mill shares the outdoor scene so that the pitch menu works inside.
function fireworksOutside() {
  if (!outdoors() || millSouth) return false
  const site = tradeName(x, z)
  return site !== 'The Mill · Event hall' && site !== 'The Mill · Coworking'
}
launchFirework.onclick = () => {
  if (launchFirework.hidden || launchFirework.disabled || !atmosphere.isNight() || !fireworksOutside()) return
  // The map arrival faces the balloon, which fills the sky above its basket.
  const balloonAngle = Math.atan2(111-x, z+194)
  if (!reduced.checked && Math.hypot(x-111,z+194) < 40 && Math.cos(heading-balloonAngle) > .65) heading = balloonAngle - 2.2
  show?.launch(camera, heading)
  if (!reduced.checked) pitch = .73
  launchFirework.disabled = true
}
const tourEntry=get<HTMLButtonElement>('tourEntry')
let tour:ReturnType<typeof tours>|undefined
let tennis: ReturnType<typeof createTennis> | undefined
let scooters: ReturnType<typeof scooterFleet> | undefined
let rituals: ReturnType<typeof traditions> | undefined
function outdoors() {
  return !busRide.active && !room && !inHall && !upstairs && officeY === undefined && ballantineY === undefined &&
    !inMarathon(x,z) && !tennis?.active && !sprint.game && !kicks?.active && !tour?.active && stairHeight(x,z) < 0
}
function rideable(u: number, v: number) {
  return !inFootballBowl(u,v) && !inMarathon(u,v) && !onApproach(u,v) && stairHeight(u,v) < 0 && tailgateClear(u,v) && walkable(u,v)
}
function toggleScooter() {
  if (!scooters || !outdoors() || document.querySelector('dialog[open]')) return
  if (scooters.active) scooters.park(x, z, heading)
  else {
    if (!scooters.take(x, z)) return
    // The pickup view looks toward the scooters beside the planting bed.
    // Point down the brick walk when starting from that map view.
    const [gateX, gateZ, bearing] = pickupSites[0].view
    if (Math.hypot(x - gateX, z - gateZ) < 0.2 && Math.abs(heading - bearing * Math.PI / 180) < 0.03)
      heading = Math.PI / 2
    pitch = clamp(pitch, -0.075, 0.035)
  }
  reset()
  hide()
  pose()
  lastLocation=0
}
let ridersReady: boolean | undefined
const atTrack = () => Math.hypot(x - trackX, z - trackZ) < 105
const exposure = get<HTMLInputElement>('exposure')
let kicks: ReturnType<typeof createFieldGoals> | undefined
const kickEntry = get<HTMLButtonElement>('kickEntry')
let inBowl = false
let liveGame: ReturnType<typeof createLiveFootball> | undefined
function locationLabel(t: number) {
  if (lastLocation && t - lastLocation < 240) return
  lastLocation = t
  tour?.offer(x,z,outdoors()&&!scooters?.active&&!photo.active)
  const lot = atTailgate(x, z)
  if(!lot&&match.seat?.kind==='bags')match.clear()
  document.body.classList.toggle('in-red-lot', lot)
  const shops = x > -97 && x < -58 && Math.abs(z) < 10 && Math.cos(heading) < -0.25
  const court = courtAt(x,z)
  const door=roomDoor()
  const n = roomID ? roomNames[roomID] : door ? roomNames[door] : court || courtAt(x,z,2.7) ? 'Woodlawn Tennis Courts' : inMarathon(x,z) ? 'IU Dance Marathon' :
    parties.some(p=>Math.hypot(p.x-x,p.z-z)<6) ? 'House party' :
    ballantineY!==undefined ? 'Ballantine Hall' :
    officeY !== undefined
      ? 'IU Innovates'
      : shops
        ? 'Kirkwood shops'
        : upstairs
          ? x > pubX - 22.65 && x < pubX - 14.7 && z > pubZ + 13.6
            ? 'The Dunnkirk Library'
            : x < pubX - 24.8
              ? 'Upstairs · Sports bar'
              : 'The Upstairs Pub'
          : nearPub()
            ? 'Dunnkirk Square'
            : inHall
              ? 'Assembly Hall'
              : atArenaEntrance()
                ? 'Assembly Hall plaza'
                : atTrack()
                  ? 'Bill Armstrong Stadium'
                  : lot
                    ? 'Game day · Red Lot'
                    : millSouth ? 'The Mill · Coworking' : (shopAt(x,z)?.name??homes.nearby(x,z)?.name??districtName(x, z))
  const inside = n === 'Football field'
  portal.disabled = atTrack() && !ridersReady
  portal.hidden =
    !court &&
    !atTrack() &&
    officeY === undefined &&
    !atOffice() &&
    (!nearPub() || (!upstairs && z > pubZ + 2.5)) &&
    !inHall &&
    !atArenaEntrance() &&
    !inside &&
    Math.hypot(x - 76.45, z + 1457) > 25
  if (!portal.hidden)
    portal.textContent = court ? 'Play tennis · E' : atTrack()
      ? ridersReady
        ? 'Race Little 500 · E'
        : ridersReady === false
          ? 'Riders unavailable'
          : 'Loading riders…'
      : officeY !== undefined
        ? 'Back to Kirkwood · E'
        : atOffice()
          ? 'Enter IU Innovates · E'
          : upstairs
            ? hallDoor?.prompt(x, z) || 'Back to Kirkwood · E'
            : nearPub()
              ? 'Go upstairs · E'
              : inHall
                ? 'Leave Assembly Hall'
                : atArenaEntrance()
                  ? 'Enter Assembly Hall'
                  : inside
                    ? 'Return to south entrance'
                    : 'Watch from sideline · E'
  const entranceRoom = roomID || door
  if(entranceRoom){
    portal.hidden=false
    portal.textContent=roomID==='kok' ? (localY===0 && localZ< -19 ? 'To the backyard · E' : 'To Kirkwood · E')
      : roomID==='union' ? 'Exit · '+imu()!.nearestExit(localX,localY,localZ).label+' · E'
      : roomID ? 'Go outside · E'
      : entranceRoom==='union' && imuEntrance ? 'Enter IMU · '+imuEntrance.label+' · E'
      : 'Enter '+entryNames[entranceRoom]+' · E'
  }
  if(!tour?.flying) checkIn(n,x,z)
  inBowl = inside && !tour?.flying
  const entrance = Math.hypot(x - 76.45, z + 1457) <= 25
  kickEntry.hidden = !inside && !entrance
  if (!kickEntry.hidden) kickEntry.textContent = inside ? 'Kick field goals · F' : 'Red Lot tailgate · T'
  const label = tour?.flying ? 'Balloon flight' : innerWidth < 560 && n === roomNames.union ? 'IMU'
    : innerWidth < 560 && n === roomNames.wright ? 'Wright Dining'
    : innerWidth < 560 && n === studioName ? 'East Studio'
    : innerWidth < 560 && n === 'Serendipity Martini Bar' ? 'Serendipity'
    : innerWidth < 560 && n === 'Mother Bear’s Pizza' ? 'Mother Bear’s' : n
  const place = get('place')
  if (place.textContent !== label) place.textContent = label
  if (tour?.flying) {
    name='Balloon flight'
    get('subtitle').textContent=tour.name
    return
  }
  if (n === name) {
    if (roomID || door || n==='Woodlawn Tennis Courts' || n==='Ballantine Hall' || officeY !== undefined || n === 'IU Innovates') {
      const sub = get('subtitle')
      const description = subtitle(n)
      if (sub.textContent !== description) sub.textContent = description
    }
    return
  }
  if (inHall || name === 'Assembly Hall') {
    camera.fov = camera.aspect < 1 ? 79 : inHall ? 68 : 59
    camera.updateProjectionMatrix()
  }
  name = n
  get('subtitle').textContent = subtitle(n)
}

function subtitle(place: string) {
  if (place === studioName) return 'Jacobs · Third & Eagleson'
  const shop = shopPins.find(p => p.name === place)
  if (shop) return shop.street
  const stop = walnutPins.find(p => p.name === place)
  if (stop) {
    if (!roomID) return stop.street
    if (roomID === 'kok') return localY >= 3.39 ? 'Upstairs booths' : 'Stairs on the left · Backyard through the rear door'
    if (roomID === 'buffalouies') return localY >= 2.87 ? 'Upstairs seating' : 'Stairs at the back left · Order straight ahead'
    if (roomID === 'sports') return localY >= 3.49 ? 'The Jungle' : localX > 15 ? 'The Atrium' : stop.inside
    if (roomID === 'vid') return localY < 4 ? 'Head upstairs for pool' : localZ > -13 ? 'Mike · Pool straight ahead' : stop.inside
    return stop.inside
  }
  if (innerWidth < 560) {
    if (place === roomNames.union) return roomID ? imu()!.area(localX,localY,localZ) : '7th Street'
    if (place === roomNames.wright) return roomID ? 'Seven food stations' : 'Wright Quadrangle'
    if (place === roomNames.read) return roomID && localZ > 1.8 ? 'Double room' : 'Dorm party'
  }
  if(place===roomNames.nicks)return roomID?'Front room · Sink the Biz':'423 E Kirkwood Avenue'
  if(place===roomNames.union)return roomID
    ? imu()!.area(localX,localY,localZ)+' · '+imu()!.levelName(localY)
    : 'Indiana Memorial Union · 7th Street'
  if(place===roomNames.wright)return roomID?'Food stations · Dining hall':'Wright Quadrangle'
  if(place===roomNames.read)return roomID
    ? localZ > 1.8 ? 'Double room · Party down the hall' : 'Dorm party · Double room behind you'
    : 'Dorm party'
  if(place===roomNames.dorm&&roomID)return 'Dining atrium · Double room behind you'
  if(place===roomNames.media)return roomID?'Franklin Hall · The Commons':'Franklin Hall · 601 E Kirkwood Avenue'
  if(tradePins.some(p=>p.name===place))return 'Trades District · Bloomington'
  if (place === 'Woodlawn Tennis Courts') {
    const court = courtAt(x,z)
    return court ? 'Court '+court.id+' · Singles' : 'Woodlawn Avenue · Outdoor tennis'
  }
  if(place==='IU Dance Marathon')return 'Tennis Center · For the Kids'
  if(place==='House party')return 'Fraternity row · Beer pong'
  if(place==='Ballantine Hall')return ballantineY!==undefined ? ballantineLabel(x,z,ballantineY) : z<0?'North entrance · Globe':'West entrance · Stairs'
  const home=homes.nearby(x,z)
  if(home?.name===place && home.kind==='Landmark')return 'Bloomington, Indiana'
  if(home?.name===place)return home.kind+' · Bloomington'
  if (place === 'IU Innovates') {
    if (officeY === undefined) return '517 E Kirkwood Ave'
    if (officeY === 0) return 'Von Lee · Entrance'
    if (officeY === second) return z > doorZ - 4.8 ? 'Von Lee · Kirkwood terrace' : 'Von Lee · Floor 2'
    if (officeY === third) return 'Von Lee · Floor 3'
    return 'Von Lee · Stairwell'
  }
  if (nearPub() || place === 'Kirkwood shops') return 'East Kirkwood Avenue'
  if (inHall) return 'Simon Skjodt · Basketball court'
  if (atArenaEntrance()) return 'Bloomington, Indiana'
  switch (place) {
    case 'Game day · Red Lot':
      return 'Memorial Stadium · East 17th Street'
    case 'Bill Armstrong Stadium':
      return 'Little 500 · Race day'
    case 'IU Auditorium':
    case 'Showalter Fountain':
      return 'Fine Arts Plaza'
    case 'Eskenazi Museum of Art':
      return 'Indiana Arc · East 7th Street'
    case 'Cox Arboretum':
    case 'Hodge Hall · Kelley':
    case 'O’Neill School · SPEA':
      return 'East 10th Street'
    case 'Greetings · North Dunn':
    case 'Hartzell’s':
      return 'North Dunn Street'
    case 'KOK · The Backyard':
      return 'Kilroy’s on Kirkwood · Dunn Street gate'
    case 'Kilroy’s on Kirkwood':
      return '502 E Kirkwood Ave'
    case 'Starbucks · Indiana Ave':
      return '110 S Indiana Ave'
    case 'BuffaLouie’s · The Gables':
      return '114 S Indiana Ave'
    case 'Metz Bicentennial Carillon':
      return 'Cox Arboretum'
    case 'Football field':
      return 'Memorial Stadium · Sideline'
    case 'Kirkwood Avenue':
    case 'Sample Gates':
    case 'Memorial Stadium':
      return 'Bloomington, Indiana'
    default:
      return 'Campus map · Approximate'
  }
}
const reduced = get<HTMLInputElement>('motion'),
  native = get<HTMLInputElement>('native')
reduced.checked = matchMedia('(prefers-reduced-motion: reduce)').matches
let x = 0,
  z = 0,
  heading = 0,
  pitch = 0,
  steps = 0,
  ready = 0,
  last = 0,
  nowFps = 0
let padPointer = -1,
  padX = 0,
  padY = 0,
  drag = -1,
  mx = 0,
  my = 0
const times: number[] = [],
  keys = new Set<string>()
const sprint = sprintUI(keys)
let preRace: { x: number; z: number } | undefined
let millGallery = false
let millSouth = false
function footHeight(x: number, z: number) {
  if (millGallery) return galleryHeight(x)
  if(millSouth && southAccess(x,z)) return millLoft
  const court = courtAt(x,z)
  if (court) return court.y+.01
  if(inMarathon(x,z))return 4.38
  const ramp = luddyApproach(x, z)
  if (typeof ramp === 'number') return ramp
  if(Math.abs(z+690.48)<2.08 && x>277.59 && x<283.52){
    const step=clamp(Math.round((283.14-x)/.298),0,18)
    return Math.max(20.39-.178*step,level(x,z))
  }
  const y = level(x, z)
  const step = staffHeight(x, z)
  if (step) return y + step
  const climb = stairHeight(x, z)
  if (climb >= 0) return pubY + climb
  if (x > 811.7 && x < 897.04 && z > -455.19 && z < -442.99) return y + 0.067
  if (x > 839.58 && x < 853.79 && z >= -442.99 && z < -440.384) return y + 0.067
  if (x > 754 && x < 788.9 && z >= -590 && z < -582.2) return Math.max(y, 16.44 - Math.max(0, z + 585.1) * 0.23)
  if (x >= 754 && x <= 758.7 && z >= -599.5 && z <= -588.2)
    return Math.max(y, 16.44 + ((-588.2 - z) * 4.04) / 11.3)
  if (z > -195 && z < -159.1 && Math.abs(x - 206.8) < 2.12)
    return Math.max(y, -2.49 + clamp((z + 172) / 8.4, 0, 1) * 3.66)
  if (x > 88 && x < 152 && z > -174 && z < -153) {
    const a = x < 120 ? 92.31 : 148.115,
      b = x < 120 ? -161.272 : -165.024,
      d = Math.abs(z - b)
    if (Math.abs(a - x) < 1.81 && d < 7.4) {
      const base = level(a, b) + 0.326,
        deck =
          d <= 4.654
            ? base + 0.016 - 0.0097 * d * d
            : base - 0.194 + ((level(a, z) + 0.025 - base + 0.194) * (d - 4.654)) / 2.746
      return Math.max(y, deck)
    }
  }
  if (
    Math.abs(x - 658.95) < 12 &&
    Math.abs(z + 216.34) < 14 &&
    ((x - 658.95) / 10.94) ** 2 + ((z + 216.34) / 13.78) ** 2 < 1
  )
    return Math.max(y, level(658.95, -216.34) + 0.12)
  return y + walkLift(x, z)
}
function pose() {
  const height =
    ballantineY!==undefined?ballantineY:officeY !== undefined ? threshold() + officeY : inHall ? 0 : upstairs ? pubY + deckHeight : footHeight(x, z)
  const lift = scooters?.active ? .15 : reduced.checked ? 0 : .012 * Math.sin(steps * 8.1)
  if(room)camera.position.set(localX,localY+1.65+lift,localZ)
  else camera.position.set(x, height + 1.65 + lift, z)
  camera.rotation.set(pitch, -heading, 0, 'YXZ')
}
function shot(id: number) {
  clearGuide()
  liveGame?.leave(camera)
  liveGame?.reset()
  if(photo.active)photo.leave()
  closeRoom()
  tennis?.close()
  scooters?.park(x, z, heading)
  tour?.cancel()
  busRide.cancel()
  lastView = cameras[id - 1] ? id : 2
  if (sprint.game) sprint.close()
  if (kicks?.active) kicks.close()
  preRace = undefined
  hoops?.close()
  upstairs = id === 12 || id === 16 || (id >= 25 && id <= 32) || (id>=74 && id<=76)
  inHall = id === 9
  const p = cameras[id - 1] || cameras[1]
  ballantineY=id===72||id===73?ballantineStep(p[0],p[1])??undefined:undefined
  switchOffice(p[4])
  if (inHall && ready) void loadHall()
  millGallery = false
  millSouth = false
  x = p[0]
  z = p[1]
  heading = (p[2] * Math.PI) / 180
  pitch = (p[3] * Math.PI) / 180
  steps = 0
  lastLocation = 0
  pose()
  orderTick(0, camera, scene, upstairs ? "pub" : undefined)
}
function resize() {
  if (stopped || !innerWidth || !innerHeight) return
  // Slow frames can also be GPU-bound. Scale down on large Retina displays
  // without reducing a smaller desktop below its CSS resolution.
  const slow = !phone && budget.tier === 2 && budget.reason === 'Slow frames'
  const ratio = slow
    ? Math.min(devicePixelRatio, Math.sqrt(1550000 / (innerWidth * innerHeight)))
    : pixelRatio(innerWidth, innerHeight, devicePixelRatio, budget.tier, native.checked)
  renderer.setDrawingBufferSize(innerWidth, innerHeight, ratio)
  camera.aspect = innerWidth / innerHeight
  camera.fov = camera.aspect < 1 ? 79 : inHall ? 68 : 59
  camera.updateProjectionMatrix()
}
function isWebGPU() {
  return 'isWebGPUBackend' in renderer.backend && renderer.backend.isWebGPUBackend
}
function allocation() {
  const mem = renderer.info.memory
  return { graphicsMB: Math.round(mem.total / 1e6), texturesMB: Math.round(mem.texturesSize / 1e6) }
}
function meter(sample = false) {
  const { resident, limit } = stream.stats()
  const tier = budget.tier,reason=budget.reason
  const { drawCalls, triangles } = renderer.info.render
  renderMeter(
    {
      backend: isWebGPU() ? 'WebGPU' : 'WebGL 2',
      fps: nowFps,
      ...allocation(),
      width: canvas.width,
      height: canvas.height,
      resident,
      maxTiles: limit,
      draws: drawCalls,
      triangles,
    },
    sample,
  )
  if (tier !== budget.tier || reason !== budget.reason) resize()
}
function diagnostics() {
  const frame = [...times].sort((a, b) => a - b)
  return {
    backend: isWebGPU() ? 'WebGPU' : 'WebGL 2',
    output: renderer.outputColorSpace === 'srgb-linear' ? 'extended HDR requested' : 'SDR',
    size: [canvas.width, canvas.height],
    exposure: renderer.toneMappingExposure,
    time: dayTime.value,
    sun: sunDirection.value.toArray(),
    bounce: bounce.value,
    baked,
    resources: {
      ...allocation(),
      tier: budget.tier,
      profile: profiles[budget.tier].name,
      reason: budget.reason,
      safeStart,
      released,
      textureReleases: residency.released,
    },
    ray: focus.stats(),
    stream: stream.stats(),
    textureMB: Math.round(textureMemory / 1e6),
    readyMs: Math.round(ready),
    fps: nowFps,
    p95: +(frame[Math.floor(0.95 * frame.length)] || 0).toFixed(2),
    position: camera.position.toArray(),
    inHall,
    roomID,
    upstairs,
    loadingHall,
    officeY,
    scooting: !!scooters?.active,
    speed: scooters?.active
      ? scooters.drive.speed
      : keys.has('ShiftLeft') || keys.has('ShiftRight') ? 10 : 6.48,
    heading,
    pitch,
    draws: renderer.info.render.drawCalls,
    triangles: renderer.info.render.triangles,
  }
}
function reset() {
  soccer.cancel()
  rituals?.cancel()
  nicks?.cancel()
  scooters?.drive.stop()
  tennis?.pause()
  sprint.pause()
  keys.clear()
  padX = padY = 0
  padPointer = drag = -1
  get('pad').firstElementChild!.removeAttribute('style')
}
function hide() {
  get('hint').style.opacity = '0'
}
let groupFrame:ReturnType<typeof groups>|undefined
function groupSpot():Spot{
 const busy=!!(busRide.active||tennis?.active||kicks?.active||sprint.game||tour?.active)
 return {
   seat:match.seat,
   x:+(room?localX:x).toFixed(2),z:+(room?localZ:z).toFixed(2),y:room?+localY.toFixed(2):+(camera.position.y-(scooters?.active ? 1.8 : 1.65)).toFixed(1),
   riding:scooters?.active || undefined,
   yaw:+(heading%(2*Math.PI)).toFixed(2),
   look:photo.look,
   ...(photo.active ? photo.spot(room ? localX : x, room ? localY : footHeight(x,z), room ? localZ : z,
     Math.atan2(Math.sin(heading),Math.cos(heading))) : {}),
   space:roomID??(busy?'busy':inHall?'hall':officeY!==undefined?'office':upstairs?'pub':'campus'),
   place:busRide.active?'Campus bus':tennis?.active?'Woodlawn · Tennis':tour?.active?'Tour · '+tour.name:busy?(sprint.game?'Little 500 race':'Field goals'):officeY!==undefined?subtitle(name):name
 }
}
function roomView(id: RoomID) {
  const stop = walnutPins.find(p => p.id === id)
  if (stop) return stop.view
  if(id==='media')return franklinView
  return id === 'nicks' ? nicksView : id === 'union' ? cameras[20] : residenceDoors.get(id)!
}
function playerPosition(p: Member) {
  // These rooms use local coordinates. Show their campus entrance on the map.
  return isRoom(p.space)
    ? roomView(p.space) : [p.x, p.z]
}
function meetPlayer(p:Member){
 if(isRoom(p.space)){
   const view=roomView(p.space)
   jump(view[0],view[1],view[2],view[3])
   openRoom(p.space)
   return
 }
 if(p.space==='office'){
   const floor=p.y-threshold()
   shot(firstOfficeView+(floor>7.4?2:floor>2.7?1:0))
 }else if(p.space==='pub'){
   shot(p.x<pubX-24.8?28:12)
 }else if(p.space==='hall')shot(9)
 else if(p.space==='campus'){
   if(p.place==='Ballantine Hall' && typeof ballantineStep(p.x,p.z,p.y)==='number'){
     if(p.z<33.9)shot(72)
     else{
       shot(73)
       ballantineY=floorAt(Math.min(top,Math.max(0,Math.round((p.y-entrance)/storey))))
       pose()
     }
     return
   }
   // Only legal ground landings, with room to see the player ahead.
   const bearing=p.yaw*180/Math.PI
   jump(p.x-3*Math.sin(p.yaw),p.z+3*Math.cos(p.yaw),bearing,-3)
 }
}
function destination(id:string | undefined) {
  const code = id?.toUpperCase()
  const shop = shopPins.find(p => p.id === id?.toUpperCase())
  if (shop) return shop.view
  const interior = interiorShortcut(id)
  if (interior) return roomView(interior)
  if(id==='BALLOON'||id==='MEADOW')return balloonView
  if (code === 'FIJI' || code === 'IUPHIL') return philView()
  if(id==='BUS')return busPins[0].view
  if(code==='KOKYARD')return [-135.3,46,90,7]
  if(id==='NICKS')return nicksView
  if(id==='BL007')return franklinView
  if(id==='FORGE')return tradePins[2].view
  if(id==='KILN')return tradePins[3].view
  if(id==='PITCH')return tradePins[1].view
  if(id==='COWORKING')return tradePins[6].view
  if(id==='KITCHEN')return [-901.36,-659.32,139,-6]
  if(id==='RECEPTION')return [-912.85,-673.6,193,-12]
  if(id==='MILLHALL')return [-912.74,-669.83,147,-5]
  if(id==='MILLROOMS')return [-902.96,-672.35,310,-3]
  if(id==='BIKES')return [-881.1,-656.77,0,-9]
  if(id==='TALIAFERRO'||id==='LANDING')return [-901.26,-651,108,-8]
  if(id==='WALKWAY')return [-887.55,-637.51,270,22]
  if(id==='PATIO')return [-921.4,-634,54,3]
  if(id==='MORTON')return [-883,-629,90,3]
  if(id==='MILL')return tradePins[0].view
  if(code==='SOCCER')return soccerView
  if(id==='TENNIS')return tennisView
  if(id==='IUDM'||id==='BL602') return marathonView
  if(id==='SCOOTER') return pickupSites[0].view
  if(id==='WELLS') return wellsView
  if(id==='PONG') return tableView(parties[0])
  return homes.sites.find(h=>h.codes.includes(id||''))?.view
}
function events() {
  joinDance.onclick = () => photo.joinDance()
  const traditionButton = get<HTMLButtonElement>('tradition')
  rituals = traditions(scene, traditionButton, sound, () => reduced.checked)
  traditionButton.onclick = () => {
    reset()
    hide()
    rituals?.start()
  }
  setupSharing(reset)
  groupFrame=groups(groupSpot,meetPlayer,reset,()=>!photo.active&&!pool?.active&&!nicks?.seated&&!tennis?.active&&!sprint.game&&!kicks?.active&&!stopped)
  watchPower(() => {
    resize()
    meter()
  })
  let sleepTimer = 0
  document.addEventListener('visibilitychange', () => {
    reset()
    last = sampleStart = samples = 0
    window.clearTimeout(sleepTimer)
    if (document.hidden)
      sleepTimer = window.setTimeout(() => {
        if (!document.hidden || stopped) return
        stream.clear()
        shadowDirty = true
        retireBuffers(true)
      }, 5000)
  })
  get('rideScooter').onclick = toggleScooter
  kickEntry.onclick = () => {
    if (scooters?.active) return
    if (!inBowl && !kickEntry.hidden) {
      reset()
      shot(67)
      return
    }
    if (!kicks || !inBowl || sprint.game) return
    reset()
    hide()
    liveGame?.leave(camera)
    kicks.start()
  }
  portal.onclick = () => {
    if (scooters?.active) return
    reset()
    if(roomID==='kok'){
      const rear=localY===0 && localZ< -19
      if(inspection(rear?-125.6:localX>0?-130.62:-119.92,rear?40.38:9.1,rear?180:0,4))return
    }
    if(roomID==='union'){
      const exit=imu()!.nearestExit(localX,localY,localZ)
      if(inspection(exit.out[0],exit.out[1],exit.out[2],4))return
    }
    if(room)return closeRoom()
    const door=roomDoor()
    if(door)return openRoom(door)
    const court = courtAt(x,z)
    if (court) {
      hide()
      tennis ??= createTennis(scene, camera, sound, () => {
        reset()
        lastLocation = 0
        pose()
      })
      tennis.start(court)
      return
    }
    if (atTrack()) {
      if (!ridersReady) return
      preRace = { x, z }
      hide()
      sprint.start()
      return
    }
    if (officeY !== undefined) {
      shot(49)
      return
    }
    if (atOffice()) {
      shot(firstOfficeView)
      return
    }
    if (upstairs && hallDoor?.toggle(x, z)) {
      lastLocation = 0
      return
    }
    if (upstairs) jump(pubX - 13.22, pubZ - 2.52, 180, 8)
    else if (nearPub()) shot(12)
    else if (inHall) jump(367, -1505, 0, 11)
    else if (atArenaEntrance()) shot(9)
    else shot(inBowl ? 7 : 8)
  }
  get('map').onclick = () => {
    reset()
    hide()
    openMap({
      position: () => [x, z, heading], jump, data, housingPins: homes.pins, parkedView: scooters?.parkedView,
      players: { read: () => groupFrame?.worldPlayers(), position: playerPosition, meet: meetPlayer },
    })
  }
  get('audio').onclick = async () => {
    const on = await sound.toggle()
    const button = get('audio')
    button.textContent = on ? 'Sound on' : 'Sound off'
    button.setAttribute('aria-pressed', String(on))
    button.title = on ? 'Mute game audio' : 'Turn on game audio'
  }
  let resizeFrame = 0
  function scheduleResize() {
    if (resizeFrame) return
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0
      resize()
    })
  }
  window.addEventListener('resize', scheduleResize)
  window.addEventListener('orientationchange', reset)
  window.addEventListener('blur', reset)
  document.addEventListener('keydown', (e) => {
    if (loadingOffice || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return
    if (roomID === 'vid' && room?.admitted?.() && pool?.key(e)) return
    if (rituals?.busy) return
    if(photo.active){
      if(e.target===get('outfit')&&e.code!=='Escape')return
      if((e.code==='KeyV'||e.code==='Escape')&&!e.repeat)photo.leave()
      return
    }
    if (e.code === 'KeyV' && !e.repeat && danceFloor()) { photo.joinDance(); return }
    if(e.code==='KeyV'&&!e.repeat&&outdoors()){photo.toggle();return}
    if(roomID==='nicks' && nicks?.key(e))return
    if(busRide.active){
      if(!e.repeat&&(e.code==='KeyQ'||e.code==='Escape'))busRide.stepOff()
      if(e.code==='ArrowLeft'||e.code==='ArrowRight')keys.add(e.code)
      return
    }
    if(e.code==='KeyQ'&&!e.repeat&&outdoors()&&!scooters?.active){busRide.board();return}
    if(tour?.active){
      if(!e.repeat&&(e.code==='KeyE'||e.code==='Escape'))tour.stepOff()
      if(e.code==='ArrowLeft'||e.code==='ArrowRight')keys.add(e.code)
      return
    }
    if (tennis?.active) return tennis.keydown(e)
    if (kicks?.active) return kicks.keydown(e)
    if (sprint.game) return sprint.keydown(e)
    if (e.code === 'KeyJ' && !e.repeat && !launchFirework.hidden) {
      launchFirework.click()
      return
    }
    if (e.code === 'KeyR') {
      if (!e.repeat) toggleScooter()
      return
    }
    if (scooters?.active && (e.code === 'KeyE' || e.code === 'KeyF')) return
    if (scooters?.active && e.code === 'Space') e.preventDefault()
    if (soccer.key(e)) return
    if (e.code === 'KeyF' && !e.repeat && inBowl) {
      kickEntry.click()
      return
    }
    if (e.code==='KeyE'&&!e.repeat&&!tourEntry.hidden&&(atPickup(x,z)||atBalloon(x,z))){tourEntry.click();return}
    if (e.code === 'KeyE' && !e.repeat && !get('tradition').hidden) {
      get('tradition').click()
      return
    }
    if (e.code === 'KeyE' && !e.repeat && !portal.hidden) {
      portal.click()
      return
    }
    if (e.code === 'KeyG' && !e.repeat) {
      get<HTMLInputElement>('gi').click()
      return
    }
    if (e.code === 'KeyM' && !e.repeat) {
      get('map').click()
      return
    }
    if (e.code === 'Escape') {
      get('menu').click()
      return
    }
    keys.add(e.code)
    hide()
    if (e.repeat) return
    if (e.code === 'KeyL') shot(13)
    if (e.code === 'KeyT') shot(67)
    if (e.code === 'KeyP') {
      const atFiji = Math.abs(x - 216) < 36 && Math.abs(z + 346) < 40
      if (!e.repeat && atFiji && !room && !inHall && officeY === undefined) {
        revealFiji = true
        updatePlaces(0)
      }
      return
    }
    if (/^[0-9]$/.test(e.key)) shot(Number(e.key) || 10)
  })
  document.addEventListener('keyup', (e) => {
    keys.delete(e.code)
    if (e.code === 'KeyF') soccer.release()
  })
  canvas.onpointerdown = (e) => {
    if (nicks?.seated || tennis?.active || sprint.game || kicks?.active) return
    if (drag !== -1) return
    drag = e.pointerId
    mx = e.clientX
    my = e.clientY
    canvas.setPointerCapture(drag)
    hide()
  }
  canvas.onpointermove = (e) => {
    if (e.pointerId !== drag) return
    const factor = 2.05 / Math.min(innerWidth, innerHeight)
    if(busRide.active)busRide.lookAround((mx-e.clientX)*factor,(e.clientY-my)*factor)
    else if(tour?.active)tour.lookAround((mx-e.clientX)*factor,(e.clientY-my)*factor)
    else {
      liveGame?.freeLook()
      heading -= (e.clientX - mx) * factor
      pitch = clamp(pitch + (e.clientY - my) * factor, -1.47, 1.47)
    }
    mx = e.clientX
    my = e.clientY
  }
  canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = (e) => {
    if (drag === e.pointerId) drag = -1
  }
  const pad = get('pad')
  const move = (e: PointerEvent) => {
    const r = pad.getBoundingClientRect()
    padX = (e.clientX - r.left - r.width / 2) / 36
    padY = (e.clientY - r.top - r.height / 2) / 36
    const l = Math.max(1, Math.hypot(padX, padY))
    padX /= l
    padY /= l
    get('pad').querySelector('i')!.style.transform = 'translate(' + padX * 34 + 'px,' + padY * 34 + 'px)'
  }
  pad.onpointerdown = (e) => {
    if (padPointer !== -1) return
    padPointer = e.pointerId
    pad.setPointerCapture(e.pointerId)
    move(e)
    hide()
  }
  pad.onpointermove = (e) => {
    if (padPointer === e.pointerId) move(e)
  }
  pad.onpointerup = pad.onpointercancel = pad.onlostpointercapture = (e) => {
    if (e.pointerId !== padPointer) return
    padPointer = -1
    padX = padY = 0
    pad.firstElementChild!.removeAttribute('style')
  }
  if (matchMedia('(pointer:coarse)').matches) get('hint').textContent = 'Left thumb to walk · Drag to look'
  get('menu').onclick = () => {
    reset()
    const s = diagnostics()
    get('stats').textContent =
      s.backend + ' · ' + s.size.join(' × ') + ' · ' + s.output + ' · ' + s.fps + ' fps'
    get('fixTraffic').hidden = !tick || !!room || inHall || officeY !== undefined || upstairs
    settings.showModal()
  }
  get('fixTraffic').onclick = () => {
    tick?.clearTraffic(camera.position)
    shadowDirty = true
    settings.close()
  }
  get('close').onclick = () => settings.close()
  document.querySelectorAll<HTMLButtonElement>('[data-place]').forEach((b) => {
    const site = destination(b.dataset.place)
    if (!site) { b.hidden=true; return }
    const interior = interiorShortcut(b.dataset.place)
    b.onclick=()=>{
      const [u,v,yaw,tilt]=site
      jump(u,v,yaw,tilt)
      if (interior && (interior === 'wright' || interior === 'read' || Object.hasOwn(walnutNames,interior))) openRoom(interior)
      settings.close()
    }
  })
  document.querySelectorAll<HTMLButtonElement>('[data-shot]').forEach(
    (b) =>
      (b.onclick = () => {
        shot(Number(b.dataset.shot))
        settings.close()
      }),
  )
  if (safeStart) {
    native.parentElement!.hidden = true
    get('detailRestart').hidden = false
    get('detailRestart').onclick = () => {
      const url = new URL(location.href)
      url.searchParams.delete('safe')
      url.searchParams.set('view', String(lastView))
      location.replace(url)
    }
  }
  native.onchange = resize
  get<HTMLInputElement>('gi').onchange = (e) => {
    bounce.value = (e.target as HTMLInputElement).checked ? bounceScale() : 0
  }
  if (!document.documentElement.requestFullscreen) get('full').hidden = true
  get('full').onclick = () => {
    settings.close()
    if (document.fullscreenElement) document.exitFullscreen()
    else document.documentElement.requestFullscreen?.()
  }
  get('compare').onclick = () => {
    settings.close()
    const frame = document.createElement('iframe')
    frame.src = 'https://superspl.at/s?id=0dd9c07a'
    frame.title = 'Sample Gates by IU3D'
    frame.allowFullscreen = true
    scan.append(frame)
    scan.showModal()
  }
  get('return').onclick = () => scan.close()
  scan.onclose = () => scan.querySelector('iframe')?.remove()
}
function walk(f: number, r: number, dt: number) {
  if(nicks?.seated || pool?.active)return 0
  const fast = keys.has('ShiftLeft') || keys.has('ShiftRight')
  const s = (dt * (room ? (fast ? 3.7 : 2.1) : ballantineY!==undefined?(fast?5.1:3.2):fast ? 10 : 6.48)) / Math.max(1, Math.hypot(f, r))
  const dx = (Math.sin(heading) * f + Math.cos(heading) * r) * s,
    dz = (-Math.cos(heading) * f + Math.sin(heading) * r) * s
  if(room){
    const ox=localX,oz=localZ,oy=localY,n=Math.ceil(Math.hypot(dx,dz)/.08)
    const interior=room
    const step=(u:number,v:number)=>{
      if('step' in interior){
        const y=interior.step(u,v,localY)
        if(y===undefined)return
        localY=y
      }else if(!interior.allowed(u,v))return
      localX=u
      localZ=v
    }
    for(let i=0;i<n;i++){
      step(localX+dx/n,localZ)
      step(localX,localZ+dz/n)
    }
    // Ease the initial stair view back to eye level on reaching the landing.
    if(roomID==='vid' && localY>oy && pitch>0)
      pitch=Math.max(0,pitch-.17*(Math.max(2,localY)-Math.max(2,oy)))
    const gait=Math.hypot(localX-ox,localZ-oz)/1.61
    steps+=gait
    return gait
  }
  const ox = x,
    oz = z
  // Take short collision steps even when a frame stalls during a sprint.
  function allowed(u: number, v: number) {
    const deck = galleryStep(millGallery, x, z, u, v)
    if (deck) {
      if (deck === 'blocked') return false
      millGallery = deck === 'deck'
      return true
    }
    const wing = wingStep(millSouth, x, z, u, v)
    if (wing) {
      if (wing === 'blocked') return false
      millSouth = wing === 'wing'
      return true
    }
    if (officeY !== undefined) {
      if (!office) return false
      const next = stepInside(u - doorX, v - doorZ, officeY, office.rooms)
      if (next === undefined) return false
      officeY = next
      return true
    }
    if (inHall) return courtWalkable(u, v)
    if (ballantineY!==undefined || onApproach(u,v)) {
      const next=ballantineStep(u,v,ballantineY)
      if(typeof next==='number'){
        if(ballantineY===undefined && !((u<418.4 && Math.abs(v-centre)<2)||(v< -30.04)))return false
        ballantineY=next
        return true
      }
      if(next===null || !(u<418.25 || v< -30.2) || !walkable(u,v))return false
      ballantineY=undefined
      return true
    }
    const prev = stairHeight(x, z),
      next = stairHeight(u, v)
    if (next >= 0) {
      // Only join the staircase from the landing on our current floor.
      if (prev < 0 && next !== (upstairs ? deckHeight : 0)) return false
      upstairs = next === deckHeight
      return true
    }
    if (prev > 0 && prev < deckHeight) return false
    if (!spectatorAccess(u,v)) return false
    // Stop short of the statue so the camera never ends up inside it.
    if (onWellsBench(u, v) || onPlazaTrunk(u, v)) return false
    return upstairs ? (hallDoor?.allowed(u, v) ?? onDeck(u, v)) : tailgateClear(u, v) && walkable(u, v)
  }
  const n = Math.ceil(Math.hypot(dx, dz) / 0.105)
  for (let i = 0; i < n; i++) {
    if (dx && allowed(x + dx / n, z)) x += dx / n
    if (dz && allowed(x, z + dz / n)) z += dz / n
  }
  const d = Math.hypot(x - ox, z - oz)
  const gaitDistance = d / (fast ? 4.5 : 4)
  steps += gaitDistance
  return gaitDistance
}
const inspection = (east: number, south: number, angle: number, tilt: number) => {
  tour?.cancel()
  busRide.cancel()
  const indoor = inHall && courtWalkable(east, south)
  if (!indoor && (!walkable(east, south) || !spectatorAccess(east,south))) return false
  // A destination picked immediately after leaving the race takes
  // precedence over restoring the rider's starting point on the next frame.
  preRace = undefined
  liveGame?.leave(camera)
  liveGame?.reset()
  if(photo.active)photo.leave()
  closeRoom()
  tennis?.close()
  scooters?.park(x, z, heading)
  ballantineY=onApproach(east,south)?ballantineStep(east,south)??undefined:undefined
  switchOffice()
  upstairs = false
  inHall = indoor
  if (!indoor) lastView = 2
  millGallery = false
  millSouth = false
  x = east
  z = south
  heading = (angle * Math.PI) / 180
  pitch = (tilt * Math.PI) / 180
  steps = 0
  pose()
  return true
}
let tick: ReturnType<typeof life> | undefined
let illuminate: ReturnType<typeof streetProps>
let skyLight: T.HemisphereLight
let shadowDirty = false
let updateLighting = () => {}
let updateStadium = () => {}
let updatePlaces = (_dt: number) => {}
let spectators: ReturnType<typeof football> | undefined
// Only discard uploads owned by a single landmark. Keep CPU data for
// raycasts and re-entry. Shared tree meshes, actors and maps stay intact.
const inactive = new Map<T.Object3D, number>()
let released = 0
function watchBuffers(root: T.Object3D, visible: boolean) {
  if (visible) inactive.delete(root)
  else if (root.visible && root.children.length) inactive.set(root, performance.now())
  root.visible = visible
}
function retireBuffers(force = false) {
  const now = performance.now()
  residency.sweep(budget.tier > 0 || allocation().graphicsMB > budget.softMB * .94, force)
  for (const [root, at] of inactive) {
    if (!force && now - at < (budget.tier ? 1000 : 4500)) continue
    inactive.delete(root)
    if (root.visible) continue
    root.traverse((obj) => {
      if (obj instanceof T.Mesh && obj.geometry.attributes.indirect) obj.geometry.dispose()
    })
    released++
  }
}
function recover(message: string) {
  if (stopped) return
  report('recover', { message })
  stopped = true
  reset()
  finishStartup()
  get('recoveryMessage').textContent = message
  const dialog = get<HTMLDialogElement>('recovery')
  dialog.oncancel = (e) => e.preventDefault()
  function restart(view: number, home = false) {
    const url = lowPowerUrl(home)
    if (officeY !== undefined) url.searchParams.delete('place')
    url.searchParams.set('view', String(view))
    location.replace(url)
  }
  get('retry').onclick = () => restart(lastView)
  get('home').onclick = () => restart(2, true)
  dialog.showModal()
}
const clock = new FrameClock()
let samples = 0,
  sampleStart = 0
function draw(t: number) {
  if (stopped) return
  if (loadingOffice || document.hidden || document.querySelector('dialog[open]')) {
    last = sampleStart = samples = 0
  } else if (clock.take(t, budget.targetFPS, !last)) {
    try {
      frame(t)
      if (!sampleStart) sampleStart = t
      else samples++
      if (t - sampleStart >= 1000) {
        nowFps = Math.round((samples * 1000) / (t - sampleStart))
        sampleStart = t
        samples = 0
        retireBuffers()
        meter(true)
      }
    } catch (error) {
      console.error(error)
      recover('The scene stopped drawing. Restart with fewer map tiles and a smaller image.')
      return
    }
  }
  requestAnimationFrame(draw)
}
function frame(t: number) {
  // The play clock also runs inside venues. Pausing or hiding the tab
  // clears last, and the physics step cap must not slow sunset on phones.
  if (last > 0 && atmosphere.sunset(Math.max(0, t - last) / 1000)) {
    crowdSun.value.copy(sunDirection.value)
    bounce.value = get<HTMLInputElement>('gi').checked ? bounceScale() : 0
    shadowDirty = true
  }
  const dt = clamp((t - last) * 0.001, 0, 0.08)
  if (last > 0 && t > last) {
    times.push(t - last)
    if (times.length > 240) times.shift()
  }
  last = t
  const rider = sprint.update(dt, camera)
  let walked = 0
  const steering=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'))
  const ride=busRide.update(dt,camera,steering,outdoors()&&!scooters?.active,x,z,jump,reset) ?? tour?.update(dt,camera,steering)
  if(ride){
    x=ride.x;z=ride.z;heading=ride.heading;pitch=ride.pitch
  }else if (kicks?.active) kicks.update(dt, camera)
  else if (tennis?.active) tennis.update(dt,reduced.checked)
  else if (rider) {
    x = rider.x
    z = rider.z
  } else {
    if (preRace) {
      x = preRace.x
      z = preRace.z
      preRace = undefined
      lastLocation = 0
    }
    if (rituals?.busy || hoops?.tossing) {
      keys.clear()
      padX = padY = 0
    }
    const down = (k: string) => Number(keys.has(k))
    const throttle = down('KeyW') - down('KeyS') + down('ArrowUp') - down('ArrowDown') - padY
    const turn = down('KeyD') - down('KeyA') + padX
    const arrows = down('ArrowRight') - down('ArrowLeft')
    if (scooters?.active) {
      const drive = scooters.drive
      heading += drive.step(dt, throttle, turn + arrows, keys.has('Space'))
      const moved = drive.travel(x, z, heading, dt, rideable, footHeight)
      x = moved.x
      z = moved.z
    } else {
      if (arrows || throttle || turn) liveGame?.freeLook()
      heading += arrows * dt * 1.6
      walked = walk(throttle,turn,dt)
    }
    pose()
  }
  soccer.update(dt,x,z,heading,outdoors() && !scooters?.active && !photo.active)
  if (photo.active) liveGame?.freeLook()
  const tracking = liveGame?.update(camera, dt, inFootballBowl(x,z) && !kicks?.active && !room && !inHall &&
    !sprint.game && !tennis?.active && !busRide.active && !tour?.active, reduced.checked, heading, pitch)
  if (tracking) {
    heading = tracking.heading
    pitch = tracking.pitch
    pose()
  }
  rituals?.update(dt, camera, x, z, outdoors() && !scooters?.active && !photo.active)
  const party = danceFloor() ? room : undefined
  if (roomID === 'sports' || roomID === 'cellar') joinDance.hidden = !party
  photo.update(dt, camera, party ? localX : x, party ? localZ : z, heading, reduced.checked, party, localY)
  scooters?.update(camera, outdoors()&&!photo.active, reduced.checked)
  const musicZ = roomID === 'sports' ? party ? 2 + (localZ + 12) * .45 : 2 - Math.max(localY, localX * .16) :
    roomID === 'cellar' ? 2+(localZ+12)*.45 : roomID === 'bluebird' ? 2 + localZ * .4 : party ? localZ : undefined
  sound.move(x, z, walked, inHall, scooters?.kind === 'bike' ? 0 : scooters?.drive.speed, !!room, musicZ)
  camera.updateMatrixWorld()
  locationLabel(t)
  const dark = atmosphere.isNight()
  const nye = dayTime.value === 'nye'
  const fireworksEnabled = dark && fireworksOutside()
  launchFirework.hidden = !fireworksEnabled || photo.active || !!scooters?.active
  if (fireworksEnabled && !show) show = fireworks(scene, skyLight)
  launchFirework.disabled = !!show?.advance(dt, camera, fireworksEnabled, nye && !reduced.checked)
  demoTick(x,z,outdoors() && !scooters?.active,jump,reset)
  groupFrame?.update(dt,room?.scene||(inHall&&hall)||scene,camera,phone||budget.tier===2)
  const ordering = !photo.active && !pool?.active && !nicks?.seated && !inHall && !scooters?.active
  const bar = room ? (roomID === 'vid' && !room.admitted?.() ? undefined : roomID) :
    upstairs ? 'pub' : x > -135 && x < -114 && z > 39.5 && z < 52 && outdoors() ? 'yard' : undefined
  orderTick(dt, camera, room?.scene ?? scene, ordering ? bar : undefined)
  lemonsTick?.(dt, camera, upstairs && !inHall)
  if (office && officeY === second && !reduced.checked)
    office.theresa(dt, x - doorX, z - doorZ)
  hallDoor?.tick(dt, reduced.checked)
  hoops?.update(dt, inHall, reduced.checked, get('audio').textContent === 'Sound on')
  beginChatter(t,!photo.active&&!ride&&!sprint.game&&!kicks?.active&&!tennis?.active&&!rituals?.busy&&!pool?.active&&!nicks?.seated&&!inHall&&!upstairs&&officeY===undefined)
  if(room){
    sound.vehicles(undefined,x,z,heading)
    if(stream.stats().resident){stream.clear();shadowDirty=true}
    room.update(dt,camera,reduced.checked)
    if(roomID)barLife(roomID,room.scene,camera,reduced.checked?0:dt)
    if (roomID === 'vid' && room.admitted?.()) pool?.update(dt,localX,localY,localZ,groupFrame?.worldPlayers())
    renderer.toneMappingExposure=Number(exposure.value)
    showChatter(room.scene)
    renderer.render(room.scene,camera)
    photo.capture()
    return
  }
  if (inHall) {
    sound.vehicles(undefined, x, z, heading)
    const beer=get('beerPong')
    if(beer)beer.hidden=true
    if (stream.stats().resident) {
      stream.clear()
      shadowDirty = true
    }
    if (hall) {
      hallFans?.(reduced.checked ? 0 : dt, camera)
      renderer.toneMappingExposure = Number(exposure.value)
      renderer.render(hall, camera)
    }
    return
  }
  updateOfficeDetail()
  if (officeY !== undefined) office?.founders(reduced.checked ? 0 : dt, camera)
  updatePlaces(reduced.checked ? 0 : dt)
  updateStadium()
  if (spectators && Math.hypot(x - 76, z + 1593) < 376) spectators(reduced.checked ? 0 : dt, camera)
  atmosphere.position.copy(camera.position)
  const sheltered = officeY !== undefined || upstairs || ballantineY !== undefined ||
    inMarathon(x, z) || name === 'The Mill · Event hall' || name === 'The Mill · Coworking' || busRide.active
  if (atmosphere.advance(reduced.checked ? 0 : dt, camera, sheltered)) {
    crowdSun.value.copy(sunDirection.value)
    bounce.value = get<HTMLInputElement>('gi').checked ? bounceScale() : 0
  }
  illuminate(camera, atmosphere.darkness())
  if (stream(camera, focus(camera, t), budget.tier, officeY !== undefined)) shadowDirty = true
  renderer.toneMappingExposure = Number(exposure.value) * (inBowl ? 0.86 : 1.035)
  updateLighting()
  const interior = officeY !== undefined || inMarathon(x,z)
  const traffic = tick?.(reduced.checked ? 0 : dt, camera, budget.tier, interior)
  sound.vehicles(interior || upstairs || tour?.flying || ballantineY !== undefined ? undefined : traffic, x, z, heading)
  showChatter(scene)
  renderer.render(scene, camera)
  photo.capture()
}
// Yield a complete paint between expensive first-frame passes so Safari
// can update the splash and process input before the next batch of uploads.
const paint = () => new Promise<void>(resolve =>
  requestAnimationFrame(() => requestAnimationFrame(() => resolve())))

async function prepareFirstFrame(sun: T.DirectionalLight) {
  loading(70, 'Lighting the scene…')
  await paint()
  if (stopped) return
  if (phone || safeStart) {
    // Direct draws compile on demand without polling the driver's parallel
    // compile extension. Bring up the base world first, then vegetation and
    // other instanced detail. Only render shadows for the complete scene.
    const detail: T.InstancedMesh[] = []
    scene.traverseVisible(obj => {
      if (obj instanceof T.InstancedMesh) detail.push(obj)
    })
    sun.shadow.autoUpdate = false
    for (const mesh of detail) mesh.visible = false
    try {
      renderer.render(scene, camera)
    } finally {
      for (const mesh of detail) mesh.visible = true
      sun.shadow.needsUpdate = true
    }
    loading(84, 'Drawing trees and shadows…')
  } else {
    // A driver can leave compileAsync pending indefinitely. A fresh page
    // also drops the old renderer and its outstanding compilation callbacks.
    // Background tabs suspend animation frames, so only time visible waits.
    let timer: number | undefined
    const arm = () => {
      clearTimeout(timer)
      if (!document.hidden) timer = window.setTimeout(() => {
        if (stopped) return
        stopped = true
        report('compile-timeout')
        loading(70, 'Restarting in low power…')
        location.replace(lowPowerUrl())
      }, 18000)
    }
    document.addEventListener('visibilitychange', arm)
    arm()
    try {
      await renderer.compileAsync(scene, camera)
    } finally {
      document.removeEventListener('visibilitychange', arm)
      clearTimeout(timer)
    }
    loading(84, 'Drawing the first view…')
  }
  await paint()
}

async function init() {
  loading(7,'Setting up the view…')
  const sky = new HDRLoader().loadAsync('/materials/sky.hdr')
  const maps = Promise.all([sky, new T.TextureLoader().loadAsync('/materials/day.webp'), ...pending])
  const world = Promise.all([loadWorld(), fetchLight()])

  // Prefer the tested WebGL path on iPhones and iPads. A simulator without a
  // WebGPU adapter otherwise takes a different path than Safari on device,
  // and WebGPU on iPad held the first frame at 70% for some players.
  const api = params.get('gpu')
  const gl = safeStart || api === 'gl' || (phone && ios && api !== 'webgpu')
  const hdr = !safeStart && !gl && matchMedia('(dynamic-range: high)').matches && params.get('hdr') === '1'
  renderer = new T.WebGPURenderer({
    canvas,
    antialias: !safeStart && !phone,
    forceWebGL: gl,
    alpha: false,
    ...(hdr ? { outputType: T.HalfFloatType } : {}),
  })
  renderer.onDeviceLost = ({ api, message, reason }) => {
    report('device-lost', { api, message: String(message).slice(0, 500), reason })
    recover(api + ' lost its graphics connection. Restart in low power to reopen your last starting view.')
  }
  const previousError = renderer.onError.bind(renderer)
  renderer.onError = (error) => {
    const info = error as unknown as { type?: string; message?: string }
    report(/out.?of.?memory/i.test((info.type ?? '') + (info.message ?? String(error))) ? 'renderer-out-of-memory' : 'renderer-error', {
      type: info.type,
      message: String(info.message ?? error).slice(0, 500),
    })
    if (/out.?of.?memory/i.test((info.type ?? '') + (info.message ?? String(error)))) {
      recover('The renderer ran out of graphics memory. Restart in low power to use smaller buffers.')
    } else previousError(error)
  }
  await renderer.init()
  if (stopped) return
  residency = textureResidency(renderer)
  const useHDR = hdr && isWebGPU()
  renderer.outputColorSpace = useHDR ? T.LinearSRGBColorSpace : T.SRGBColorSpace
  renderer.toneMapping = useHDR ? T.NoToneMapping : outdoorColor(renderer)
  const grade=get<HTMLInputElement>('grade')
  if(useHDR)get('color-control').style.display='none'
  const changeGrade=()=>{vibrance.value=Number(grade.value)}
  grade.oninput=changeGrade
  changeGrade()
  renderer.toneMappingExposure = 1.12
  resize()
  renderer.shadowMap.enabled = !liteStart
  renderer.shadowMap.type = T.PCFShadowMap
  const sun = new T.DirectionalLight(0xfff2df, 5.2)
  sun.position.fromArray(sunPosition)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 44, bottom: -43, near: 0.5, far: 143 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.setScalar(safeStart || phone ? 1024 : budget.tier ? 2048 : 3072)
  sun.shadow.bias = -0.00019
  sun.shadow.normalBias = 0.021
  sun.shadow.radius = 1.85
  sun.shadow.intensity = 0.876
  skyLight = new T.HemisphereLight()
  scene.add(sun.target, sun, skyLight)
  loading(16,'Loading the streets and terrain…')
  const [loaded, light] = await world
  data = loaded
  homes=housing(data)
  for (const [id, code] of Object.entries(residenceCodes)) {
    const view = destination(code)
    if (view) residenceDoors.set(id as RoomID, view)
  }
  hallFootprint = data.buildings.find((b) => b.name === 'Simon Skjodt Assembly Hall')?.p || []
  loading(28,'Building Sample Gates…')
  await new Promise((resolve) => requestAnimationFrame(resolve))
  const exterior = landmarks(scene)
  baked = applyLight(scene, light)
  shell.name = 'Von Lee · exterior'
  shell.add(...exterior)
  scene.add(shell)
  for (const mesh of exterior) if (mesh instanceof T.Mesh) focusGroup(mesh, shell)
  if (!baked) {
    const gi = get<HTMLInputElement>('gi')
    gi.checked = false
    gi.disabled = true
    bounce.value = 0
  }
  partition(scene)
  type Visit = {
    x: number
    z: number
    root: T.Group
    setup: (group: T.Group) => void | ReturnType<typeof football>
    tick?: ReturnType<typeof football>
    built?: boolean
    housing?: boolean
    unlocked?: () => boolean
  }
  const destinations: Visit[] = []
  const register = (x: number, z: number, setup: Visit['setup'], unlocked?: Visit['unlocked']) => {
    const root = new T.Group()
    scene.add(root)
    destinations.push({ x, z, root, setup, unlocked })
    return root
  }
  for(const h of homes.sites){
    const root=new T.Group()
    root.name=h.name
    scene.add(root)
    destinations.push({x:h.view[0],z:h.view[1],root,setup:h.draw,housing:true})
  }
  const pubRoot = register(-166, 18, (root) => {
    root.name = 'Dunnkirk Square'
    root.position.set(pubX, pubY, pubZ)
    root.rotation.y = Math.PI
    const result = pub(root)
    lemonsTick = result.toss
    hallDoor = result.hall
    return result.update
  })
  for (const zone of [0, -113])
    register(zone, 0, () => {
      for (const [bx, bz, yaw] of readingBenches) if (bx < -33 === (zone !== 0)) seat(bx, bz, yaw)
    })
  register(-927,-657,trades)
  register(1220,-790,root=>srsc(root,data.buildings.find(b=>b.code==='BL475')))
  register(-124,46,root=>kokYard(root,()=>reduced.checked))
  register(-184,186,colstone)
  register(-35,84,deliBlock)
  register(-230,110,restaurantRow)
  register(-339,86,root=>woodline(root,fourthTrees))
  register(-615,-220,walnutFronts)
  register(-619,86,atticFront)
  register(1858.64,49.19,clarkHouse)
  register(-766,-14,alleyFront)
  register(-560,11,cellarFront)
  register(-682,144,collegeFronts)
  register(-688,140,root=>sidewalkCrowd(root,false))
  register(-132,24,root=>sidewalkCrowd(root,true))
  register(-127,-591,mrCopy)
  register(909,275,jordanSquare)
  register(120, 0, woodline)
  register(134, -34, crescent)
  register(wellsSpot.x, wellsSpot.z, wellsStatue)
  register(263, -125, union)
  register(845, -494, wells)
  register(769, -636, oneill)
  register(697, -656, (root) => {
    kelley(root)
    tenthStreet()
  })
  register(gateX, gateZ, arboretum)
  register(towerX, towerZ, carillon)
  register(660, -216, fineArts)
  register(660, -216, fountainDetails)
  register(590,-277,museum)
  register(193, 11, (root) => historic(root, 'well'))
  register(50, 88, (root) => historic(root, 'observatory'))
  register(90, -156, (root) => historic(root, 'meadow'))
  register(-659, -57, (root) => historic(root, 'square'))
  register(76.45, -1368, (root) =>
    tailgate(root, () => {
      shadowDirty = true
    }),
  )
  for (const field of pitches) register(field.x, field.z, field.draw)
  register(trackX, trackZ, (root) => {
    root.name = 'Little 500'
    root.position.set(trackX, trackY, trackZ)
    root.rotation.y = trackAngle
    track()
    const fans = armstrong(root)
    const riders = race(root, (ok) => {
      ridersReady = ok
      lastLocation = 0
    })
    return (dt, camera) => {
      fans(dt, camera, sprint.game)
      if (camera) riders(sprint.paused ? 0 : dt, camera, sprint.game)
    }
  })
  register(woodlawn.x,woodlawn.z,(root)=>woodlawnCourts(root,()=>!!tennis?.active))
  register(bronzes[0].x, bronzes[0].z, root => fijiStatues(root, () => { shadowDirty = true }), () => revealFiji)
  register(397,-1814,danceMarathon)
  const yards = greekLife(scene, homes.sites)
  const guests = gatherings(scene)
  const pong=beerPong(jump, () => groupFrame?.profile(), reset)
  let pongTime=performance.now()
  for(const p of parties)register(p.x,p.z,root=>pong.build(p,root))
  updatePlaces = (dt) => {
    yards(dt,camera,budget.tier)
    guests(dt,camera,budget.tier)
    pong.tick(clamp((performance.now()-pongTime)*.001,0,.08),camera)
    pongTime=performance.now()
    let builtHouse=false
    let builtLandmark=false
    for (const item of destinations) {
      const { root } = item
      if (!item.built && item.unlocked && !item.unlocked()) {
        root.visible = false
        continue
      }
      const distance = Math.hypot(x - item.x, z - item.z)
      const range = item.housing ? (budget.tier===2 ? 248:345):item.setup === colstone ? 390 : item.setup === trades ? 340 : item.setup === museum ? 369 : item.setup === woodline ? 244 : 175
      const indoor = officeY !== undefined && !(officeY === second && z > doorZ - 4.8)
      // Do not build the pub interior and its patrons while spawning at
      // Sample Gates. The two sites are only 149 m apart.
      const reach = phone && root === pubRoot ? 90 : range
      const show = distance < (indoor ? 55 : reach)
      if (item.built) watchBuffers(root, show)
      else root.visible = show
      if (!root.visible) continue
      if (!item.built) {
        if(item.housing){
          if(builtHouse&&distance>65)continue
          builtHouse=true
        }
        // A map jump can bring a dozen custom landmarks into range at
        // once. Give the arrival point priority and stage the wider area
        // over subsequent frames, including the initial spawn.
        if (!item.housing && distance > 85 && builtLandmark) continue
        if (!item.housing) builtLandmark = true
        item.tick = item.setup(root) || undefined
        finish(root)
        partition(root)
        item.built = true
        shadowDirty = true
      }
      if (distance < 130) item.tick?.(dt, camera)
    }
  }
  const entrance = new T.Group()
  let hasEntrance = false
  scene.add(entrance)
  const bowl = new T.Group()
  let built = false
  scene.add(bowl)
  updateStadium = () => {
    watchBuffers(entrance, Math.hypot(x - assembly[0], z - assembly[1]) < 322)
    if (entrance.visible && !hasEntrance) {
      southLobby(entrance, hallFootprint)
      finish(entrance)
      partition(entrance)
      hasEntrance = true
      shadowDirty = true
    }
    watchBuffers(bowl, Math.hypot(x - 76, z + 1593) < 376)
    if (!bowl.visible || built) return
    stadium()
    spectators = football(bowl)
    finish(bowl)
    partition(bowl)
    kicks = createFieldGoals(bowl)
    liveGame = createLiveFootball(bowl, sound)
    built = true
  }
  const officeStart = new Map([
    ['REHEARSAL', pitchView],
    ['WHITEBOARD', whiteboardView],
    ['WORKSTATION', workstationView],
    ['THERESA', theresaView],
    ['INNOVATES', firstOfficeView + 1],
  ])
  const first = officeStart.get(params.get('place') || '') ??
    (params.get('view') === '0' ? 10 : Number(params.get('view')) || 2)
  const startSite=destination(params.get('place')||undefined)
  if(startSite){
    const [u,v,yaw,tilt]=startSite
    jump(u,v,yaw,tilt)
  } else shot(first === 9 ? 2 : first)
  if (loadingOffice) await loadingOffice
  if (stopped) return
  updatePlaces(0)
  illuminate = streetProps(scene, data, plazaLights)
  stream = streamedWorld(scene, data.bounds)
  camera.updateMatrixWorld()
  updateStadium()
  spectators?.(0, camera)
  for (let i = 0; i < 4; i++) {
    loading(40+i*4,'Mapping the neighborhood…')
    stream(camera, focus(camera, performance.now()), budget.tier, officeY !== undefined)
    if (!stream.stats().centerPending && stream.stats().visible >= 4) break
    await new Promise((resolve) => requestAnimationFrame(resolve))
  }
  locationLabel(performance.now())
  loading(56,'Adding limestone, brick and sky…')
  const [hdrMap, blueSky] = await maps
  if (stopped) return
  scene.environment = skyRadiance(hdrMap)
  atmosphere = daylight(blueSky, scene, sun, skyLight, m)
  function applyTime() {
    atmosphere.align(dayTime.value === 'nye' ? 'night' : dayTime.value)
    illuminate(camera, atmosphere.darkness())
    crowdSun.value.copy(sunDirection.value)
    bounce.value = get<HTMLInputElement>('gi').checked ? bounceScale() : 0
    shadowDirty = true
  }
  applyTime()
  atmosphere.position.copy(camera.position)
  scene.add(atmosphere)
  scene.fogNode = aerialPerspective()
  let refreshProbe = () => {}
  dayTime.onchange = () => {
    applyTime()
    refreshProbe()
    const url = new URL(location.href)
    url.searchParams.set('time', dayTime.value)
    history.replaceState(history.state, '', url)
  }
  events()
  await prepareFirstFrame(sun)
  if (stopped) return
  renderer.render(scene, camera)
  sun.shadow.autoUpdate = false
  updateLighting = () => {
    if (shadowDirty) {
      sun.shadow.needsUpdate = true
      shadowDirty = false
    }
    // During a kick the camera can move to either end of the field while
    // the free-roam position stays where the player entered the challenge.
    const { x: east, z: south } = camera.position
    if (Math.hypot(sun.target.position.x - east, sun.target.position.z - south) < 19) return
    sun.target.position.set(east, level(east, south), south)
    sun.position.fromArray(sunPosition).add(sun.target.position)
    sun.shadow.needsUpdate = true
  }
  updateLighting()
  if (!safeStart && !phone) {
    const reflection = new T.CubeRenderTarget(256, {
      type: T.HalfFloatType,
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
    })
    const probe = new T.CubeCamera(0.25, 170, reflection)
    probe.position.set(-4, 4.4, -3)
    refreshProbe = () => {
      atmosphere.position.copy(probe.position)
      probe.update(renderer, scene)
      atmosphere.position.copy(camera.position)
    }
    refreshProbe()
    for (const mat of [m.lamp, m.pane, m.iron]) {
      mat.envMap = reflection.texture
      mat.envMapIntensity = 1.02
      mat.needsUpdate = true
    }
  }
  loading(90,'Finishing the first view…')
  await paint()
  if (stopped) return
  renderer.render(scene, camera)
  loading(94,'Bringing the streets to life…')
  scooters = scooterFleet(scene, footHeight, rideable)
  tick = life(scene, footHeight, data.parking, () => { shadowDirty = true }, data)
  tour=tours(scene,()=>{reset();hide();lastLocation=0},jump)
  const startRoom = interiorShortcut(params.get('place') || undefined)
  if (startRoom && startSite) {
    openRoom(startRoom)
    locationLabel(performance.now())
  }
  if (!startSite && first === 9) {
    shot(9)
    await loadHall()
    locationLabel(performance.now())
    if (inHall && hall) {
      renderer.toneMappingExposure = 1
      renderer.render(hall, camera)
    }
  }
  loading(100,'Welcome to Bloomington')
  await new Promise(resolve=>requestAnimationFrame(resolve))
  if (stopped) return
  ready = performance.now()
  finishStartup()
  if (params.has('study'))
    Object.assign(window, {
      walkStudy: {
        scene,
        venue: () => room?.scene ?? (inHall ? hall : scene),
        biz:()=>nicks?.snapshot(),
        pool:()=>pool?.snapshot(),
        jump,
        diagnostics,
        hoops: () => hoops?.snapshot(),
        sprint,
        tour,
        housing:homes.pins,
        ballantine:()=>ballantineY,
        kicks: () => kicks?.snapshot(),
        football: () => liveGame?.snapshot(),
        tennis: () => tennis?.snapshot() ?? null,
        shot,
        walk,
        pose,
        inspection,
        // Place the player inside the open room, in its local metres.
        indoor: (u: number, v: number, w: number, h: number) => {
          if (!room) return false
          localX = u
          localY = v
          localZ = w
          heading = h
          lastLocation = 0
          pose()
          return true
        },
        clear: () => {
          times.length = 0
        },
        light: (v: number) => {
          bounce.value = v
        },
      },
    })
  meter()
  requestAnimationFrame(draw)
  setTimeout(hide, 8500)
}
startTrace(() => {
  if (!renderer) return {}
  const d = diagnostics()
  return {
    backend: d.backend,
    fps: d.fps,
    p95: d.p95,
    graphicsMB: d.resources.graphicsMB,
    texturesMB: d.resources.texturesMB,
    profile: d.resources.profile,
    reason: d.resources.reason,
    triangles: d.triangles,
    draws: d.draws,
    room: d.roomID,
    at: [Math.round(x), Math.round(z)],
  }
})
init().catch((e) => {
  console.error(e)
  report('init-failed', { message: String(e).slice(0, 500), stack: (e as Error)?.stack?.slice(0, 3000) })
  recover('The scene could not start. ' + String(e).slice(0, 160))
})
