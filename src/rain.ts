import * as T from 'three/webgpu'
import { randomSource } from './site'

// Wrap drops across the edges of a box around the eye. Their actual motion
// stays in world space, independent of the player's heading and speed.
// One dynamic draw, allocated only on the first outdoor shower.
export function rainfall(scene: T.Scene) {
  const rand = randomSource(1109)
  const count = 1360
  const position = new T.BufferAttribute(new Float32Array(count * 6), 3).setUsage(T.DynamicDrawUsage)
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', position)
  const drops = new T.LineSegments(
    geometry,
    new T.LineBasicMaterial({
      transparent: true,
      opacity: 0.25,
      color: 0xdcecff,
      depthWrite: false,
      fog: false,
    }),
  )
  drops.name = 'Bloomington rain'
  drops.frustumCulled = false
  scene.add(drops)
  const seeds = Array.from({ length: count }, () => ({
    x: rand() * 28,
    y: rand() * 14,
    z: rand() * 28,
    speed: 6.2 + rand() * 2.85,
  }))
  const wrap = (offset: number, width: number) => offset - width * Math.round(offset / width)
  let t = 0
  return (dt: number, eye: T.Vector3) => {
    drops.visible = dt > 0
    if (!drops.visible) return
    t += dt
    drops.position.copy(eye)
    let index = 0
    for (const seed of seeds) {
      const x = wrap(seed.x + 1.08 * t - eye.x, 28)
      const y = wrap(seed.y - seed.speed * t - eye.y, 14)
      const z = wrap(seed.z - 0.48 * t - eye.z, 28)
      if (x * x + z * z < 1.2) continue
      position.setXYZ(index++, x, y, z)
      position.setXYZ(index++, x - 0.022, y + seed.speed * 0.02, z + 0.01)
    }
    geometry.setDrawRange(0, index)
    position.needsUpdate = true
  }
}
