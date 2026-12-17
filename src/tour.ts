import { balloon, flights, atBalloon } from './balloon'
import * as T from 'three/webgpu'
import { clamp, level } from './site'
import { stops, driveCurve, type Stop } from './vehicleRoutes'
import { cartModel, vehicleMotion } from './vehicles'
import './tour.css'

export const atPickup = (x: number, z: number) => x > -33 && x < 4 && Math.abs(z) < 13
export function tours(
  scene: T.Scene,
  reset: () => void,
  jump: (x: number, z: number, h: number, p: number) => void,
) {
  const $ = (id: string) => document.getElementById(id)!
  const menu = $('tourPicker') as HTMLDialogElement
  const aircraft = balloon(scene)
  let flight: ReturnType<typeof aircraft.launch> | undefined
  let air = false
  const entry = $('tourEntry')
  const entryIcon = entry.firstElementChild!
  const airIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  airIcon.setAttribute('viewBox', '0 0 24 24')
  airIcon.setAttribute('width', '22')
  airIcon.setAttribute('height', '22')
  airIcon.setAttribute('aria-hidden', 'true')
  airIcon.innerHTML =
    '<path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" d="M9 17c-1-3-5-5-5-9a8 7 0 0 1 16 0c0 4-4 6-5 9H9Zm2 0C6 6 12 1 12 1s6 5 1 16M9 20h6v2H9z"/>'
  const entryText = entry.lastChild!
  const cart = cartModel(),
    spin = vehicleMotion(cart, false)
  scene.add(cart)
  let path: ReturnType<typeof driveCurve> | undefined, stop: Stop
  let distance = 0,
    length = 0,
    speed = 0,
    yaw = 0,
    look = 0,
    pitch = 0,
    paused = false,
    rate = 1
  const point = new T.Vector3(),
    ahead = new T.Vector3(),
    back = new T.Vector3(),
    eye = new T.Vector3()
  function park() {
    const [x, z] = stops[0].path[0]
    cart.position.set(x, level(x, z) + 0.01, z)
    cart.rotation.set(0, Math.atan2(-0.86, -1.98), 0)
  }
  park()
  function cancel() {
    if (!path) return
    path = undefined
    flight = undefined
    reset()
    document.body.classList.remove('on-tour')
    $('tourBar').hidden = true
    park()
  }
  function finish() {
    if (!path) return
    cancel()
    jump(...stop.exit)
  }
  function stepOff() {
    if (!path) return
    if (flight) {
      finish()
      return
    }
    // Exit on the verge to the right of travel.
    const u = point.x + 3.45 * Math.cos(yaw),
      v = point.z + 3.45 * Math.sin(yaw)
    cancel()
    jump(u, v, (yaw * 180) / Math.PI, 3)
  }
  function controls() {
    $('tourPlay').textContent = paused ? 'Resume' : 'Pause'
    $('tourPace').textContent = rate + '×'
  }
  function start(destination: Stop) {
    stop = destination
    if (menu.open) menu.close()
    reset()
    path = driveCurve(stop.path)
    if (air) flight = aircraft.launch(stop)
    length = flight?.duration ?? path.getLength()
    speed = distance = look = 0
    pitch = air ? -0.046 : -0.086
    paused = false
    rate = 1
    controls()
    $('tourBar').setAttribute('aria-label', air ? 'Balloon flight' : 'Golf cart tour')
    $('tourExit').textContent = air ? 'Return' : 'Step off'
    $('tourArrive').textContent = air ? 'Land' : 'Arrive'
    $('tourDestination').textContent = stop.name
    $('tourBar').hidden = false
    $('tourEntry').hidden = true
    document.body.classList.add('on-tour')
    $('view').focus({ preventScroll: true })
  }
  function offer(x: number, z: number, canBoard: boolean) {
    const near = atBalloon(x, z)
    entry.hidden = !!path || !canBoard || !(near || atPickup(x, z))
    if (!entry.hidden && air !== near) {
      air = near
      entry.firstElementChild!.replaceWith(air ? airIcon : entryIcon)
      entryText.textContent = air ? 'Balloon flight · E' : 'Golf cart tour · E'
    }
  }
  function destinations() {
    $('tourTitle').textContent = air ? 'Dunn Meadow flights' : 'Golf cart tours'
    menu.querySelector('p')!.textContent = air
      ? 'Choose a scenic loop. Drag to look around the basket. Land to skip to the descent, or Return to go straight back to the meadow.'
      : 'Depart from Sample Gates. Drag to look around as your guide drives. Step off anywhere along the way.'
    $('tourStops').replaceChildren()
    for (const d of air ? flights : stops) {
      const button = document.createElement('button'),
        desc = document.createElement('small')
      button.textContent = d.name
      desc.textContent = d.via
      button.append(desc)
      button.onclick = () => start(d)
      $('tourStops').append(button)
    }
  }
  $('tourEntry').onclick = () => {
    destinations()
    reset()
    menu.showModal()
  }
  $('tourClose').onclick = () => menu.close()
  $('tourPace').onclick = () => {
    rate = rate === 1 ? 2 : rate === 2 ? 4 : 1
    controls()
  }
  $('tourPlay').onclick = () => {
    paused = !paused
    controls()
  }
  $('tourExit').onclick = stepOff
  $('tourArrive').onclick = () => {
    if (!flight) return finish()
    distance = Math.max(distance, flight.descent)
    paused = false
    controls()
  }
  $('tourLook').onclick = () => {
    look = 0
    pitch = flight ? -0.046 : -0.086
  }
  const progress = $('tourProgress') as HTMLProgressElement
  const label = $('tourDistance')
  function lookAround(dx: number, dy: number) {
    if (flight) {
      look += dx
      pitch = clamp(pitch + dy, -1.31, 1.77)
      return
    }
    look = clamp(look + dx, -2.13, 2.13)
    pitch = clamp(pitch + dy, -0.65, 0.65)
  }
  function update(dt: number, camera: T.PerspectiveCamera, turn: number) {
    if (!flight) aircraft.idle(camera, dt)
    if (!path) {
      const d = cart.position.distanceTo(camera.position)
      cart.visible = d < 80 && d > 1.36
      return
    }
    if (flight) {
      cart.visible = false
      const elapsed = paused ? 0 : dt * rate
      distance += elapsed
      if (distance >= length) {
        finish()
        return
      }
      lookAround(turn * dt * 1.65, 0)
      const sample = flight.sample(distance, camera, look, pitch, elapsed)
      progress.value = distance / length
      const altitude = sample.altitude + ' m up'
      if (label.textContent !== altitude) label.textContent = altitude
      return sample
    }
    cart.visible = true
    const track = path
    const sample = (at: number, target: T.Vector3) => track.getPointAt(clamp(at / length, 0, 1), target)
    sample(distance, point)
    sample(distance + 6, ahead)
    sample(distance - 6, back)
    // Ease through tight turns instead of snapping to a new compass heading.
    const turnAngle =
      Math.atan2(ahead.x - point.x, point.z - ahead.z) - Math.atan2(point.x - back.x, back.z - point.z)
    const bend = Math.abs(Math.sin(turnAngle / 2))
    const dtRide = paused ? 0 : dt * rate
    const desired = Math.min(
      distance < 8 ? 3 : 8.6,
      8.6 - 6.6 * bend,
      Math.sqrt(6 * (length - distance)) + 0.16,
    )
    speed += clamp(desired - speed, -dtRide * 4, dtRide * 2.4)
    distance += speed * dtRide
    if (distance >= length) {
      finish()
      return
    }
    sample(distance, point)
    sample(distance + 1.42, ahead)
    sample(distance - 1.42, back)
    yaw = Math.atan2(ahead.x - back.x, back.z - ahead.z)
    const grade = (level(ahead.x, ahead.z) - level(back.x, back.z)) / Math.max(1, ahead.distanceTo(back))
    const slope = clamp(Math.atan(grade), -0.105, 0.105)
    cart.position.set(point.x, level(point.x, point.z) + 0.016, point.z)
    cart.rotation.set(-slope, Math.PI - yaw, 0, 'YXZ')
    spin(distance)
    lookAround(turn * dt * 1.65, 0)
    eye.set(-0.287, 1.515, -0.31).applyQuaternion(cart.quaternion).add(cart.position)
    camera.position.copy(eye)
    camera.rotation.set(pitch + slope * 0.68, -yaw - look, 0, 'YXZ')
    progress.value = distance / length
    const remaining = Math.ceil(length - distance) + ' m'
    if (label.textContent !== remaining) label.textContent = remaining
    return { x: eye.x, z: eye.z, heading: yaw + look, pitch: camera.rotation.x }
  }
  return {
    offer,
    get flying() {
      return !!flight
    },
    cancel,
    update,
    lookAround,
    stepOff,
    get active() {
      return !!path
    },
    get name() {
      return stop?.name
    },
    get position() {
      return distance
    },
    get total() {
      return length
    },
  }
}
