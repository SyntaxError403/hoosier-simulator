import * as T from 'three/webgpu'
import { clamp, level } from './site'
import { busPins, type BusPin } from './busStops'
import { parts } from './streetParts'
import './busRide.css'

type Jump = (x: number, z: number, heading?: number, pitch?: number) => void
type Shuttle = {
  line: number
  markers: (BusPin & { at: number })[]
  waiting: boolean
  p: T.Vector3
  dir: T.Vector3
  next: T.Vector3
  tail: T.Vector3
  advance: (dt: number, camera: T.PerspectiveCamera, indoor: boolean, riding: boolean) => void
  gapTo: (at: number) => number
  arrive: (i: number) => void
}

const routes = ['Stadium loop', 'Fee Lane loop']
class Ride {
  current?: Shuttle
  private buses: Shuttle[] = []
  private nearest?: BusPin
  private cabin?: T.Group
  private reset?: () => void
  private jump?: Jump
  private look = 0
  private pitch = -0.064
  private pace = 1
  private entry!: HTMLButtonElement
  private bar!: HTMLElement
  private title!: HTMLElement
  private status!: HTMLElement
  private speed!: HTMLButtonElement

  get active() {
    return !!this.current
  }
  get name() {
    return this.current ? routes[this.current.line] : ''
  }

  attach(scene: T.Scene, buses: Shuttle[]) {
    this.buses = buses
    this.entry = document.createElement('button')
    this.entry.id = 'boardBus'
    this.entry.hidden = true
    this.entry.onclick = () => this.board()
    this.bar = document.createElement('aside')
    this.bar.id = 'busRide'
    this.bar.hidden = true
    this.bar.innerHTML = `
      <div><strong></strong><span></span></div>
      <div>
        <button id="busSpeed" aria-label="Change ride speed">1×</button>
        <button id="busFront">Face front</button>
        <button id="busNext">Next stop</button>
        <button id="busExit">Step off · Q</button>
      </div>`
    document.body.append(this.entry, this.bar)
    this.title = this.bar.querySelector('strong')!
    this.status = this.bar.querySelector('span')!
    this.speed = this.bar.querySelector<HTMLButtonElement>('#busSpeed')!
    this.speed.onclick = () => {
      this.pace = this.pace === 4 ? 1 : 2 * this.pace
      this.speed.textContent = this.pace + '×'
    }
    this.bar.querySelector<HTMLButtonElement>('#busFront')!.onclick = () => this.face()
    this.bar.querySelector<HTMLButtonElement>('#busNext')!.onclick = () => {
      if (this.current) this.current.arrive(this.next(this.current).i)
      this.face()
    }
    this.bar.querySelector<HTMLButtonElement>('#busExit')!.onclick = () => this.stepOff()
    this.cabin = windshield()
    scene.add(this.cabin)
    stopSigns(scene)
  }
  private next(bus: Shuttle) {
    return bus.markers.reduce((a, b) => (bus.gapTo(a.at) <= bus.gapTo(b.at) ? a : b))
  }
  private face() {
    this.look = 0
    this.pitch = -0.064
  }
  lookAround(dx: number, dy: number) {
    this.look = clamp(this.look + dx, -1.43, 1.43)
    this.pitch = clamp(this.pitch + dy, -0.48, 0.42)
  }
  board() {
    const pin = this.nearest
    if (!pin || this.active || this.entry.hidden || document.querySelector('dialog[open]')) return
    // Skip the wait for the next vehicle on this line, preferentially using
    // one already at the curb. The selected member of the fleet drives on.
    const route = this.buses.filter((b) => b.line === pin.line)
    const wait = (b: Shuttle) => {
      const d = b.gapTo(b.markers[pin.i].at)
      return b.waiting && Math.hypot(b.p.x - pin.x, b.p.z - pin.z) < 5 ? -1 : d
    }
    this.current = route.reduce((a, b) => (wait(a) < wait(b) ? a : b))
    this.current.arrive(pin.i)
    this.reset?.()
    this.face()
    this.pace = 1
    this.speed.textContent = '1×'
    this.title.textContent = routes[pin.line]
    this.entry.hidden = true
    this.bar.hidden = false
    document.body.classList.add('on-bus')
    document.getElementById('view')?.focus({ preventScroll: true })
  }
  cancel() {
    this.nearest = undefined
    if (this.entry) this.entry.hidden = true
    if (!this.current) return
    this.current = undefined
    this.bar.hidden = true
    if (this.cabin) this.cabin.visible = false
    document.body.classList.remove('on-bus')
    this.reset?.()
  }
  stepOff() {
    const bus = this.current
    if (!bus) return
    // Land at a known walkable curb. Between stops the ride fast-forwards.
    const next = this.next(bus)
    const landing = bus.waiting ? bus.markers[(next.i + bus.markers.length - 1) % bus.markers.length] : next
    bus.arrive(landing.i)
    this.cancel()
    const [x, z, yaw, pitch] = landing.view
    this.jump?.(x, z, yaw, pitch)
  }
  update(
    dt: number,
    camera: T.PerspectiveCamera,
    turn: number,
    available: boolean,
    x: number,
    z: number,
    jump: Jump,
    reset: () => void,
  ) {
    if (!this.cabin) return
    const bus = this.current
    if (!bus) {
      const pin = available ? busPins.find((s) => Math.hypot(x - s.view[0], z - s.view[1]) < 6.7) : undefined
      if (pin !== this.nearest) {
        this.entry.hidden = !pin
        this.nearest = pin
        if (pin) {
          this.jump = jump
          this.reset = reset
          this.entry.textContent = 'Board bus · ' + routes[pin.line] + ' · Q'
        }
      }
      return
    }
    // Update the ridden vehicle before the world tiles and camera. The
    // ambient traffic pass skips this bus, including in reduced motion.
    let remaining = dt * this.pace
    do {
      bus.advance(Math.min(0.04, remaining), camera, false, true)
      remaining -= 0.04
    } while (remaining > 0)
    const stop = this.next(bus)
    const now = bus.markers[(stop.i + bus.markers.length - 1) % bus.markers.length]
    const text = bus.waiting
      ? 'At ' + now.stop
      : 'Next · ' + stop.stop + ' · ' + Math.ceil(bus.gapTo(stop.at)) + ' m'
    if (this.status.textContent !== text) this.status.textContent = text
    const { dir, p, tail, next } = bus
    const yaw = Math.atan2(dir.x, -dir.z)
    const front = level(next.x, next.z),
      rear = level(tail.x, tail.z)
    const slope = clamp(Math.atan2(front - rear, 6.27), -0.1, 0.1)
    const cab = this.cabin
    cab.visible = true
    cab.position.set(p.x + dir.x * 4.51, (front + rear) / 2 + 1.95 + 4.51 * slope, p.z + dir.z * 4.51)
    cab.rotation.set(slope, -yaw, 0, 'YXZ')
    this.lookAround(turn * dt * 1.5, 0)
    camera.position.copy(cab.position)
    camera.rotation.set(slope + this.pitch, -yaw - this.look, 0, 'YXZ')
    return { x: camera.position.x, z: camera.position.z, heading: yaw + this.look, pitch: camera.rotation.x }
  }
}
export const busRide = new Ride()

function windshield() {
  const cab = new T.Group()
  cab.name = 'Shuttle · front passenger area'
  cab.visible = false
  const { box, rail, done } = parts(cab, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.58 }))
  const charcoal = 0x221f22,
    gray = 0x51505a,
    gold = 0xf1ae29
  box(charcoal, 0, -0.665, -1.28, 2.45, 0.23, 0.43, 0.049)
  box(gray, -0.52, -0.54, -1.24, 0.83, 0.14, 0.3, 0.045)
  box(charcoal, 0, 0.764, -1.28, 2.5, 0.28, 0.4, 0.034)
  box(0xeae4d6, 0, 0.872, 1.8, 2.49, 0.12, 6.4)
  box(charcoal, 0, 0.02, -1.433, 0.028, 1.34, 0.05)
  for (const s of [-1, 1]) {
    box(charcoal, s * 1.19, 0, -1.39, 0.139, 1.4, 0.13, 0.015)
    box(charcoal, s * 1.2, -0.71, 1.55, 0.08, 0.47, 6)
    box(charcoal, s * 1.2, 0.65, 1.55, 0.08, 0.38, 6)
    for (let i = 0; i < 5; i++) box(charcoal, s * 1.2, 0, -0.43 + i * 1.092, 0.067, 1.25, 0.067)
    rail([s * 1.04, -1, -0.48], [s * 1.04, 0.78, -0.48], 0.026, gold)
    rail([s * 0.18, -0.55, -1.49], [s * 0.57, -0.39, -1.5], 0.015, charcoal)
    rail([s * 0.19, -0.44, -1.49], [s * 1.03, -0.327, -1.5], 0.014, charcoal)
    for (let i = 0; i < 12; i++) box(0x141317, s * (0.41 + i * 0.023), 0.621, -1.32, 0.01, 0.014, 0.183)
  }
  rail([0.37, -0.8, -0.875], [0.37, -0.396, -0.875], 0.024, gold)
  rail([0.37, -0.396, -0.875], [1.16, -0.396, -0.875], 0.024, gold)
  box(0x942037, 0.684, -0.593, -0.875, 0.64, 0.28, 0.041, 0.03)
  done()
  return cab
}

function stopSigns(scene: T.Scene) {
  const pole = new T.Group()
  const { box, rail, done } = parts(pole, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.67 }))
  rail([0, 0, 0], [0, 2.7, 0], 0.034, 0x777877)
  box(0x94132d, 0, 2.336, 0, 0.58, 0.809, 0.065, 0.03)
  for (const s of [-1, 1]) {
    box(0xfff5eb, 0, 2.553, 0.037 * s, 0.34, 0.316, 0.013, 0.006)
    box(0x831428, 0, 2.584, 0.045 * s, 0.268, 0.139, 0.012)
    for (const a of [-1, 1]) box(0xfff5eb, 0.115 * a, 2.39, 0.041 * s, 0.055, 0.087, 0.013)
  }
  done()
  const paper = document.createElement('canvas')
  paper.width = 768
  paper.height = 1024
  const ctx = paper.getContext('2d')!
  const map = new T.CanvasTexture(paper)
  map.colorSpace = T.SRGBColorSpace
  const print = new T.MeshStandardMaterial({ map, side: T.DoubleSide, roughness: 0.77 })
  for (const [i, pin] of busPins.entries()) {
    const [x, z, yaw] = pin.view
    const a = i % 3,
      b = Math.floor(i / 3)
    ctx.save()
    ctx.translate(a * 256, b * 256)
    ctx.fillStyle = pin.line ? '#133f36' : '#91052b'
    ctx.fillRect(0, 0, 256, 256)
    ctx.textAlign = 'center'
    ctx.fillStyle = '#fff9e9'
    ctx.font = 'bold 34px Arial'
    ctx.fillText('CAMPUS BUS', 128, 56, 232)
    ctx.fillRect(6, 76, 244, 112)
    ctx.fillStyle = '#141416'
    ctx.font = 'bold 32px Arial'
    ctx.fillText(pin.stop, 128, 143, 232)
    ctx.fillStyle = '#fff9e9'
    ctx.font = 'bold 28px Arial'
    ctx.fillText(routes[pin.line].toUpperCase(), 128, 231, 232)
    ctx.restore()
    const face = new T.PlaneGeometry(0.558, 0.359)
    const uv = face.attributes.uv
    for (let j = 0; j < 4; j++)
      uv.setXY(j, (a + 0.01 + uv.getX(j) * 0.98) / 3, 1 - (b + 0.99 - uv.getY(j) * 0.98) / 4)
    const clone = pole.clone()
    const tag = new T.Mesh(face, print)
    tag.position.set(0, 2.129, 0.046)
    clone.add(tag)
    const theta = (yaw * Math.PI) / 180
    const u = x + 0.78 * Math.cos(theta) + 1.73 * Math.sin(theta)
    const v = z + 0.78 * Math.sin(theta) - 1.73 * Math.cos(theta)
    clone.rotation.y = -theta
    clone.position.set(u, level(u, v), v)
    scene.add(clone)
  }
}
