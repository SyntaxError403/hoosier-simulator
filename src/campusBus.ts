import * as T from 'three/webgpu'
import { driveCurve, shuttlePaths } from './vehicleRoutes'
import { busModel, vehicleMotion } from './vehicles'
import { level, clamp } from './site'

import type {Vehicle} from './trafficAudio'
export function campusBuses(scene: T.Scene, traffic: Vehicle[]) {
  let template: T.Group | undefined
  const loops = shuttlePaths.map((path) => {
    const curve = driveCurve(path, true)
    const length = curve.getLength()
    return { curve, length }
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
    const { curve, length } = loops[index]
    const p = new T.Vector3(),
      dir = new T.Vector3(),
      next = new T.Vector3(),
      tail = new T.Vector3()
    const bus = { p, dir, length: 12.2, car: true, speed: 0 }
    traffic.push(bus)
    let mesh: T.Group | undefined, spin: ReturnType<typeof vehicleMotion> | undefined
    let distance = start % length,
      speed = 7,
      hold = 0
    const stops =
      index === 0
        ? [
            [-26, 17],
            [99, -216],
            [269, -510],
            [318, -1388],
            [-158, -1200],
            [-145, -118],
          ]
        : [
            [-13, -568],
            [616, -564],
            [661, -864],
            [516, -1391],
            [263, -569],
            [118, -220],
          ]
    const markers = stops.map(([x, z]) => {
      let best = Infinity,
        at = 0
      for (let a = 0; a < length; a += 2) {
        curve.getPointAt(a / length, next)
        const d = Math.hypot(x - next.x, z - next.z)
        if (d < best) {
          best = d
          at = a
        }
      }
      return at
    })
    return (dt: number, camera: T.PerspectiveCamera, indoor: boolean) => {
      curve.getPointAt(distance / length, p)
      curve.getPointAt(((distance + 3.24) % length) / length, next)
      curve.getPointAt(((distance + length - 3.03) % length) / length, tail)
      dir.subVectors(next, tail).normalize()
      const x = camera.position.x - p.x,
        z = camera.position.z - p.z
      const range = x * x + z * z
      const ahead = x * dir.x + z * dir.z
      let gap = !indoor && ahead > 0 && Math.abs(x * dir.z - z * dir.x) < 1.81 ? ahead - 7.9 : Infinity
      if (range < 160 ** 2) {
        for (const other of traffic) {
          if (other.p === p || other.dir.lengthSq() < 0.1) continue
          const dx = other.p.x - p.x,
            dz = other.p.z - p.z
          const front = dx * dir.x + dz * dir.z
          if (front > 0 && Math.abs(dx * dir.z - dz * dir.x) < (other.car ? 2.37 : 1.62))
            gap = Math.min(gap, front - 7.1 - other.length / 2)
        }
      }
      let stopAt = Infinity
      for (const m of markers) stopAt = Math.min(stopAt, (m + length - distance) % length)
      hold = Math.max(0, hold - dt)
      if (stopAt < 0.18 && !hold && gap > 0.25) {
        hold = 3.7
        distance = (distance + stopAt + 0.1) % length
      }
      const limit = Math.min(9, Math.sqrt(Math.max(0, 5.6 * (stopAt + 0.06))), Math.sqrt(Math.max(0, 6 * gap)))
      speed += clamp((hold ? 0 : limit) - speed, -dt * 4, dt * 2.25)
      const advance = Math.max(0, Math.min(gap, speed * dt))
      bus.speed = dt > 0 ? advance / dt : 0
      distance = (distance + advance) % length
      const visible =
        range < 156 ** 2 && !indoor && !(Math.abs(x * dir.z - z * dir.x) < 1.32 && Math.abs(ahead) < 6.09)
      if (mesh) mesh.visible = visible
      if (!visible) return
      if (!mesh) {
        template ??= busModel()
        mesh = template.clone()
        spin = vehicleMotion(mesh, true)
        scene.add(mesh)
      }
      const front = level(next.x, next.z),
        rear = level(tail.x, tail.z)
      mesh.position.set(p.x, (front + rear) * 0.5 + 0.02, p.z)
      mesh.rotation.set(-Math.atan2(front - rear, 6.27), Math.atan2(dir.x, dir.z), 0, 'YXZ')
      spin!(distance)
    }
  })
  return (dt: number, camera: T.PerspectiveCamera, indoor: boolean) => {
    for (const bus of buses) bus(dt, camera, indoor)
  }
}
