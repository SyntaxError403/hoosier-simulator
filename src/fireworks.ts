import * as T from 'three/webgpu'

// One dynamic line batch for the rising gold trails and expanding shells.
const colors = [0xff365c, 0xffc454, 0x54dfff, 0xb584ff, 0x51ffab]
const sparks = 128
const capacity = 10
type Shell = { x: number; y: number; z: number; age: number; rise: number; color: T.Color; phase: number }

export function fireworks(scene: T.Scene, sky: T.HemisphereLight) {
  const shells: Shell[] = []
  const geometry = new T.BufferGeometry()
  const buffer = () =>
    new T.BufferAttribute(new Float32Array(capacity * sparks * 3 * 6), 3).setUsage(T.DynamicDrawUsage)
  const position = buffer(),
    color = buffer()
  geometry.setAttribute('position', position)
  geometry.setAttribute('color', color)
  const lines = new T.LineSegments(
    geometry,
    new T.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
      fog: false,
    }),
  )
  lines.name = 'New Year’s Eve · Fireworks'
  lines.frustumCulled = false
  lines.visible = false
  scene.add(lines)
  const flash = new T.Color()
  const gold = new T.Color(0xffbf51)
  let delay = 0,
    cooldown = 0,
    index = 0
  function shoot(x: number, y: number, z: number, rise: number, age = 0) {
    if (shells.length === capacity) shells.shift()
    shells.push({
      x,
      y,
      z,
      rise,
      age,
      color: new T.Color(colors[index++ % colors.length]),
      phase: Math.random() * 6.28,
    })
  }
  function launch(camera: T.PerspectiveCamera, heading: number) {
    if (cooldown > 0) return
    const { x, y, z } = camera.position
    shoot(x + 38 * Math.sin(heading), y - 1, z - 38 * Math.cos(heading), 42)
    cooldown = 1.6
  }
  function advance(dt: number, camera: T.PerspectiveCamera, enabled: boolean, automatic: boolean) {
    if (!enabled) {
      lines.visible = false
      shells.length = delay = cooldown = 0
      return
    }
    cooldown = Math.max(0, cooldown - dt)
    if (automatic && (delay -= dt) <= 0) {
      const { x, y, z } = camera.position
      const forward = camera.getWorldDirection(new T.Vector3())
      const a = Math.atan2(forward.x, -forward.z) + (Math.random() - 0.5) * 1.25
      const distance = 115 + Math.random() * 70
      shoot(
        x + distance * Math.sin(a),
        y,
        z - distance * Math.cos(a),
        48 + Math.random() * 32,
        shells.length ? 0 : 1.54,
      )
      delay = 0.75 + Math.random() * 0.59
    }
    // At midnight the key is moonlight. Tint the existing sky fill with
    // the short-lived bounce from each shell without adding a light per spark.
    sky.color.setHex(0x9cbcf7)
    let n = 0
    function vertex(x: number, y: number, z: number, c: T.Color, power: number) {
      position.setXYZ(n, x, y, z)
      color.setXYZ(n++, c.r * power, c.g * power, c.b * power)
    }
    for (let i = shells.length - 1; i >= 0; i--) {
      const s = shells[i]
      s.age += dt
      const t = s.age - 1.35
      if (t >= 0 && t < 0.95)
        sky.color.add(flash.copy(s.color).multiplyScalar(Math.exp(-5 * t) * (s.rise === 42 ? 0.95 : 0.34)))
      if (t > 2.15) {
        shells.splice(i, 1)
        continue
      }
      const y = s.y + s.rise
      if (t < 0) {
        const height = (a: number) => y - s.rise * (0.45 * a * a - 0.55 * a)
        for (let j = -2; j <= 2; j++) {
          vertex(s.x + j * 0.07, height(t / 1.35), s.z, gold, 3)
          vertex(s.x, height(Math.max(-1, (t - 0.34) / 1.35)), s.z, gold, 0)
        }
        continue
      }
      for (let j = 0; j < sparks; j++) {
        const v = (2 * j + 1) / sparks - 1,
          angle = j * 2.399963 + s.phase
        const r = Math.sqrt(1 - v * v),
          dx = r * Math.cos(angle),
          dz = r * Math.sin(angle)
        const speed = s.rise * (j % 4 ? 0.53 : 0.29)
        const tint = j % 4 ? s.color : gold
        const fade = Math.max(0, 1 - t / (1.6 + (0.55 * (j % 7)) / 6))
        for (let k = 0; k < 4; k++) {
          const a = Math.max(0, t - k * 0.105)
          const d = speed * (1 - Math.exp(-1.35 * a))
          const intensity = fade * (3 - k) * 0.93
          for (let repeat = 0; repeat < (k === 0 || k === 3 ? 1 : 2); repeat++)
            vertex(s.x + d * dx, y + d * v - 3.7 * a * a, s.z + d * dz, tint, intensity)
        }
      }
    }
    lines.visible = n > 0
    geometry.setDrawRange(0, n)
    position.needsUpdate = color.needsUpdate = true
    return cooldown
  }
  return { launch, advance }
}
