import * as T from 'three/webgpu'
import { driveCurve, shuttlePaths } from './vehicleRoutes'
import { busModel, vehicleMotion } from './vehicles'
import { level, clamp } from './site'
import { busPins } from './busStops'
import { busRide } from './busRide'
import type { Vehicle } from './trafficAudio'

export { busRide }

export function campusBuses(scene: T.Scene, traffic: Vehicle[]) {
  let template: T.Group | undefined
  const loops = shuttlePaths.map((path, line) => {
    const curve = driveCurve(path, true)
    const length = curve.getLength()
    const sample = new T.Vector3()
    // Both the waiting rider and the approaching bus refer to the same
    // arc-length markers. Project each stop once per line, not per bus.
    const markers = busPins.filter(pin => pin.line === line).map(pin => {
      let best = Infinity, at = 0
      for (let a = 0; a < length; a += .75) {
        curve.getPointAt(a / length, sample)
        const d = Math.hypot(pin.x - sample.x, pin.z - sample.z)
        if (d < best) {
          best = d
          at = a
        }
      }
      return { ...pin, at }
    })
    return { curve, length, markers }
  })
  const buses = [
    [0, 165],
    [0, 505],
    [0, 1545],
    [0, 2140],
    [0, 3270],
    [1, 285],
    [1, 650],
    [1, 1500],
    [1, 2280],
    [1, 2890],
  ].map(([index, start]) => {
    const { curve, length, markers } = loops[index]
    const p = new T.Vector3(), dir = new T.Vector3(), next = new T.Vector3(), tail = new T.Vector3()
    const bus = { p, dir, length: 12.2, car: true, speed: 0 }
    traffic.push(bus)
    let mesh: T.Group | undefined, spin: ReturnType<typeof vehicleMotion> | undefined
    let distance = start % length, speed = 7, hold = 0
    let blocked = 0
    const gapTo = (at: number) => (at + length - distance) % length
    function arrive(i: number) {
      distance = (markers[i].at + .1) % length
      blocked = speed = 0
      hold = 3.7
    }
    function pose() {
      curve.getPointAt(distance / length, p)
      curve.getPointAt(((distance + 3.24) % length) / length, next)
      curve.getPointAt(((distance + length - 3.03) % length) / length, tail)
      dir.subVectors(next, tail).normalize()
    }
    // Rejoin this same route outside render range, clear of other vehicles.
    const candidate = new T.Vector3()
    function reroute(eye: T.Vector3) {
      for (let offset = 180; offset < length; offset += 35) {
        const at = (distance + offset) % length
        curve.getPointAt(at / length, candidate)
        if (Math.hypot(candidate.x-eye.x,candidate.z-eye.z) < 170) continue
        if (traffic.some(v => v !== bus && Math.hypot(candidate.x-v.p.x,candidate.z-v.p.z) < 22)) continue
        distance = at
        hold = blocked = 0
        bus.speed = speed = 7
        pose()
        if (mesh) mesh.visible = false
        return
      }
      blocked = 0
    }
    function advance(dt: number, camera: T.PerspectiveCamera, indoor: boolean, riding: boolean) {
      pose()
      const x = camera.position.x - p.x, z = camera.position.z - p.z
      const range = x * x + z * z
      const ahead = x * dir.x + z * dir.z
      let gap = !riding && !indoor && ahead > 0 && Math.abs(x * dir.z - z * dir.x) < 1.81 ? ahead - 7.9 : Infinity
      if (range < 160 ** 2 || riding) {
        for (const other of traffic) {
          if (other.p === p || other.dir.lengthSq() < 0.1) continue
          const dx = other.p.x - p.x, dz = other.p.z - p.z
          const front = dx * dir.x + dz * dir.z
          // A stop skip can put an ambient actor behind the passenger but
          // inside the rear half of this bus. It must yield to the bus rather
          // than deadlock with a passenger it considers to be in its way.
          if (riding && front <= 4.6 + other.length * .5) continue
          if (front > 0 && Math.abs(dx * dir.z - dz * dir.x) < (other.car ? 2.37 : 1.62))
            gap = Math.min(gap, front - 7.1 - other.length / 2)
        }
      }
      // Crossing traffic also yields to the camera. Break a prolonged
      // stand-off at walking speed until the passenger clears the queue.
      blocked = hold === 0 && gap < .02 ? blocked + dt : 0
      if (riding && blocked > 2) gap = .38
      if (!riding && blocked > 30) return reroute(camera.position)
      let stopAt = Infinity
      for (const m of markers) stopAt = Math.min(stopAt, gapTo(m.at))
      hold = Math.max(0, hold - dt)
      if (stopAt < .18 && !hold && gap > .25) {
        hold = 3.7
        distance = (distance + stopAt + .1) % length
        speed = 0
      }
      const limit = Math.min(9, Math.sqrt(Math.max(0, 5.6 * (stopAt + .06))), Math.sqrt(Math.max(0, 6 * gap)))
      speed += clamp((hold ? 0 : limit) - speed, -dt * 4, dt * 2.25)
      const advance = Math.max(0, Math.min(gap, speed * dt, stopAt))
      bus.speed = dt > 0 ? advance / dt : 0
      distance = (distance + advance) % length
      const visible = !riding && range < 156 ** 2 && !indoor &&
        !(Math.abs(x * dir.z - z * dir.x) < 1.32 && Math.abs(ahead) < 6.09)
      if (mesh) mesh.visible = visible
      if (riding) pose()
      if (!visible) return
      if (!mesh) {
        template ??= busModel()
        mesh = template.clone()
        spin = vehicleMotion(mesh, true)
        scene.add(mesh)
      }
      const front = level(next.x, next.z), rear = level(tail.x, tail.z)
      mesh.position.set(p.x, (front + rear) * 0.5 + 0.02, p.z)
      mesh.rotation.set(-Math.atan2(front - rear, 6.27), Math.atan2(dir.x, dir.z), 0, 'YXZ')
      spin!(distance)
    }
    return { line: index, reroute, advance, arrive, markers, gapTo, p, dir, next, tail,
      get waiting() { return hold > 0 } }
  })
  busRide.attach(scene, buses)
  const tick = (dt: number, camera: T.PerspectiveCamera, indoor: boolean) => {
    for (const bus of buses) if (bus !== busRide.current) bus.advance(dt, camera, indoor, false)
  }
  tick.clearTraffic = (eye: T.Vector3) => {
    for (const bus of buses) {
      if (bus !== busRide.current && Math.hypot(bus.p.x-eye.x,bus.p.z-eye.z) < 160) bus.reroute(eye)
    }
  }
  return tick
}
