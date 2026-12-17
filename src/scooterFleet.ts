import * as T from 'three/webgpu'
import { scooter } from './studentActivities'
import { contactTexture } from './life'
import { pickupSites, pickupRange } from './scooterSites'
import { ScooterDrive, cruise } from './scooterDrive'
import { bike, barY, barZ } from './bike'
import './scooter.css'

type Spot = { x: number; z: number; heading: number }
type Kind = 'scooter' | 'bike'
const pedal = 8.2
type Ground = (x: number, z: number) => number
type Clear = (x: number, z: number) => boolean
const radians = Math.PI / 180

// A perspective-scaled view of the same scooter, close enough to keep the
// bars in front of scenery. The LCD stays legible across portrait and desktop.
function handlebars(scene: T.Scene, kind: Kind) {
  const bars = new T.Group()
  bars.name = kind === 'bike' ? 'Bike handlebars' : 'Scooter handlebars'
  bars.visible = false
  const frame = kind === 'bike' ? bike(0) : scooter(0)
  if (kind === 'bike') frame.position.set(0, -barY, barZ)
  else frame.position.set(0, -1.146, 0.395)
  frame.rotation.y = Math.PI
  bars.add(frame)
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 158
  const ctx = canvas.getContext('2d')!
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const display = new T.Mesh(
    new T.PlaneGeometry(0.081, 0.05),
    new T.MeshBasicMaterial({ map, toneMapped: false }),
  )
  display.position.set(0, 0.018, 0.062)
  display.rotation.x = -0.39
  bars.add(display)
  scene.add(bars)
  let last = -1
  return (camera: T.PerspectiveCamera, active: boolean, drive: ScooterDrive, still: boolean) => {
    bars.visible = active
    if (!active) return
    const mph = Math.round(Math.abs(drive.speed) * 2.237)
    if (mph !== last) {
      ctx.fillStyle = '#0d1820'
      ctx.fillRect(0, 0, 256, 158)
      ctx.fillStyle = '#71f4cb'
      for (let i = 0; i < 5; i++) ctx.fillRect(180 + i * 12, 25, 8, 20)
      ctx.fillStyle = '#f3fff9'
      ctx.textAlign = 'center'
      ctx.font = 'bold 124px monospace'
      ctx.fillText(String(mph).padStart(2, '0'), 90, 122)
      ctx.font = 'bold 29px sans-serif'
      ctx.fillText('MPH', 208, 119)
      map.needsUpdate = true
      last = mph
    }
    const half = Math.tan(camera.fov * radians * 0.5)
    const depth = 0.32
    bars.scale.setScalar(depth * half * Math.min(1.88, camera.aspect * 2.68))
    bars.position
      .set(0, -depth * half * (camera.aspect < 0.85 ? 0.56 : 0.76), -depth)
      .applyQuaternion(camera.quaternion)
      .add(camera.position)
    bars.quaternion.copy(camera.quaternion)
    if (!still) {
      bars.rotateZ(-drive.lean * 0.105)
      bars.rotateY(-drive.lean * 0.18)
    }
  }
}

export function scooterFleet(scene: T.Scene, height: Ground, clear: Clear) {
  const drive = new ScooterDrive()
  const cockpits = { scooter: handlebars(scene, 'scooter'), bike: handlebars(scene, 'bike') }
  let kind: Kind = 'scooter'
  const button = document.getElementById('rideScooter') as HTMLButtonElement
  const label = button.querySelector('span')!
  const hint = document.getElementById('rideHint')!
  const root = new T.Group()
  root.name = 'Scooter pickups'
  scene.add(root)
  const shade = new T.Mesh(
    new T.PlaneGeometry(0.46, 1.55).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ map: contactTexture(), transparent: true, opacity: 0.78, depthWrite: false }),
  )
  const stand = new T.Mesh(
    new T.CylinderGeometry(0.009, 0.013, 0.18, 8),
    new T.MeshStandardMaterial({ color: 0x24272b }),
  )
  stand.rotation.z = -0.76
  stand.position.set(-0.145, 0.068, -0.185)

  function parkModel(p: Spot, variant: number, type: Kind = 'scooter') {
    const model = type === 'bike' ? bike(variant) : scooter(variant)
    const under = shade.clone()
    if (type === 'bike') under.scale.set(1.25, 1, 1.3)
    model.add(under, stand.clone())
    model.visible = false
    model.name = type === 'bike' ? 'Parked bike' : 'Parked scooter'
    root.add(model)
    const locate = ({ x, z, heading }: Spot) => {
      const u = Math.sin(heading) * 0.5,
        v = -Math.cos(heading) * 0.5
      const front = height(x + u, z + v),
        back = height(x - u, z - v)
      model.position.set(x, (front + back) * 0.5 + 0.013, z)
      model.rotation.set(Math.atan(back - front), Math.PI - heading, 0, 'YXZ')
    }
    locate(p)
    return { model, locate, spot: p, kind: type }
  }
  const fleet = pickupSites.flatMap((site) => site.pair.map((p, i) => parkModel(p, i)))
  // Each pickup also has a bike, beside the pair where it fits.
  pickupSites.forEach((site, n) => {
    const [a, b] = site.pair
    const dx = b.x - a.x,
      dz = b.z - a.z,
      d = Math.hypot(dx, dz) || 1
    for (const [from, sign] of [[a, -1], [b, 1]] as const) {
      const p = { x: from.x + (sign * dx * 1.05) / d, z: from.z + (sign * dz * 1.05) / d, heading: from.heading }
      if (!fit(p, 0.9)) continue
      fleet.push(parkModel(p, n, 'bike'))
      break
    }
  })
  const personals = { scooter: parkModel(fleet[0].spot, 0), bike: parkModel(fleet[0].spot, 0, 'bike') }
  let personal = personals.scooter
  let parked = false
  let lastLabel = ''
  let borrowed: typeof personal | undefined
  let riding = false
  let hintUntil = 0
  let returnView: number[] | undefined
  function accessible(x: number, z: number, p: Spot) {
    for (let i = 1; i <= 8; i++) if (!clear(x + ((p.x - x) * i) / 8, z + ((p.z - z) * i) / 8)) return false
    return true
  }
  function fit(p: Spot, reach = 0.56) {
    const u = Math.sin(p.heading) * reach,
      v = -Math.cos(p.heading) * reach
    return (
      clear(p.x + u, p.z + v) &&
      clear(p.x - u, p.z - v) &&
      Math.abs(height(p.x + u, p.z + v) - height(p.x - u, p.z - v)) < 0.29
    )
  }
  function nearest(x: number, z: number) {
    let best = pickupRange,
      found: typeof personal | undefined
    for (const item of fleet) {
      if (item === borrowed) continue
      const p = item.spot
      const d = Math.hypot(x - p.x, z - p.z)
      if (d < best && accessible(x, z, p)) {
        found = item
        best = d
      }
    }
    if (
      parked &&
      Math.hypot(x - personal.spot.x, z - personal.spot.z) < pickupRange &&
      accessible(x, z, personal.spot)
    )
      return personal
    return found
  }
  function take(x: number, z: number) {
    const item = nearest(x, z)
    if (!item || !clear(x, z)) return false
    if (item !== personal) borrowed = item
    item.model.visible = false
    kind = item.kind
    personal.model.visible = false
    personal = personals[kind]
    drive.top = kind === 'bike' ? pedal : cruise
    parked = false
    returnView = undefined
    riding = true
    hintUntil = performance.now() + 6500
    hint.textContent = matchMedia('(pointer: coarse)').matches
      ? (kind === 'bike' ? 'Push up to pedal' : 'Push up to ride') + ' · Drag to steer'
      : (kind === 'bike' ? 'W to pedal' : 'W to ride') + ' · A/D to steer · S to brake'
    document.body.classList.add('scooting')
    return true
  }
  // Keep just the last drop-off, with a clear path back to the player. If
  // there is no room to prop it up, return it to its original pickup.
  function park(x: number, z: number, heading: number) {
    if (!riding) return
    drive.stop()
    riding = false
    document.body.classList.remove('scooting')
    hint.hidden = true
    if (borrowed && Math.hypot(x - borrowed.spot.x, z - borrowed.spot.z) < pickupRange) {
      borrowed = undefined
      return
    }
    for (const distance of [2.15, 1.34, 0.92]) {
      for (const turn of [0.52, -0.52, 1.38, -1.38, 2.18, -2.18, Math.PI]) {
        const bearing = heading + turn
        const p = {
          x: x + Math.sin(bearing) * distance,
          z: z - Math.cos(bearing) * distance,
          heading: bearing + 1.23,
        }
        if (!accessible(x, z, p) || !fit(p, kind === 'bike' ? 0.9 : 0.56)) continue
        personal.spot = p
        personal.locate(p)
        parked = true
        returnView = [x, z, bearing / radians, -21]
        return
      }
    }
    borrowed = undefined
  }
  return {
    drive,
    take,
    park,
    get active() {
      return riding
    },
    get kind() {
      return kind
    },
    get parkedView() {
      return returnView
    },
    update(camera: T.PerspectiveCamera, outdoors: boolean, still: boolean) {
      const { x, z } = camera.position
      root.visible = outdoors
      if (borrowed && Math.hypot(x - borrowed.spot.x, z - borrowed.spot.z) > 48) borrowed = undefined
      for (const item of fleet)
        item.model.visible = item !== borrowed && (x - item.spot.x) ** 2 + (z - item.spot.z) ** 2 < 43 ** 2
      personal.model.visible = parked && Math.hypot(x - personal.spot.x, z - personal.spot.z) < 43
      const canPickUp = outdoors && !riding ? nearest(x, z) : undefined
      const title = riding
        ? kind === 'bike' ? 'Park bike' : 'Park scooter'
        : canPickUp === personal
          ? 'Resume ride'
          : canPickUp
            ? canPickUp.kind === 'bike' ? 'Ride bike' : 'Ride scooter'
            : ''
      if (title !== lastLabel) {
        lastLabel = title
        button.hidden = !title
        label.textContent = title
      }
      hint.hidden = !riding || performance.now() > hintUntil
      cockpits.scooter(camera, riding && kind === 'scooter', drive, still)
      cockpits.bike(camera, riding && kind === 'bike', drive, still)
    },
  }
}
