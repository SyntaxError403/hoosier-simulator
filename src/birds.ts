import * as T from 'three/webgpu'
import { level } from './site'

// A few loose flocks on repeating world-space routes. Wrap beyond the fog
// distance, never on a camera turn. All bodies and articulated wings share
// a single small dynamic vertex buffer.
export function birds(scene: T.Scene) {
  const flocks = [
    [54, -17, 34, 3, 0.36],
    [-82, 52, 41, 2, 2.8],
    [1, -134, 58, 4, 1.92],
    [126, 111, 51, 2, 4.31],
    [-157, -108, 44, 3, 4.9],
    [165, -142, 60, 4, 2.14],
    [-37, 159, 48, 3, 5.6],
    [-171, 99, 39, 2, 3.5],
    [125, -2, 52, 3, 1.52],
  ].map(([x, z, height, count, course], i) => ({
    x,
    z,
    height,
    count,
    course,
    phase: i * 2.685,
    speed: 7.6 + 1.2 * Math.sin(i),
  }))
  const capacity = flocks.reduce((n, f) => n + f.count, 0) * 22
  const vertices = new T.BufferAttribute(new Float32Array(capacity * 3), 3).setUsage(T.DynamicDrawUsage)
  const geometry = new T.BufferGeometry()
  const indices: number[] = [],
    colors: number[] = []
  const ink = [0x363b45, 0x494b53, 0x222831, 0x555965].map((c) => new T.Color(c))
  for (let i = 0; i < capacity; i += 22) {
    // Keel, beak and forked tail, then a pair of swept, tapered wings.
    const tri = (a: number, b: number, c: number) => indices.push(i + a, i + b, i + c)
    tri(0, 1, 2)
    tri(0, 2, 3)
    tri(0, 3, 4)
    tri(0, 4, 1)
    tri(5, 1, 2)
    tri(5, 2, 3)
    tri(5, 3, 4)
    tri(5, 4, 1)
    tri(5, 6, 1)
    tri(5, 7, 3)
    for (const k of [8, 15]) {
      for (let j = 0; j < 4; j++) tri(k + j, k + j + 1, k + j + 2)
      tri(k + 4, k + 5, k + 6)
    }
    for (let k = 0; k < 22; k++) colors.push(...ink[k === 4 ? 3 : k < 8 ? 0 : k % 7 < 4 ? 1 : 2].toArray())
  }
  geometry.setAttribute('position', vertices)
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  const flock = new T.Mesh(geometry, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }))
  flock.name = 'Campus swifts'
  flock.frustumCulled = false
  scene.add(flock)
  const { sin, cos } = Math
  const wrap = (p: number, eye: number) => p - 406 * Math.round((p - eye) / 406)
  let time = 0
  return (dt: number, cam: T.PerspectiveCamera) => {
    flock.visible = dt > 0
    if (!flock.visible) return
    time += dt
    let cursor = 0
    for (const f of flocks) {
      const bend = sin(time * 0.235 + f.phase)
      const a = f.course + 0.39 * bend
      f.x += sin(a) * dt * f.speed
      f.z += cos(a) * dt * f.speed
      const x = wrap(f.x, cam.position.x),
        z = wrap(f.z, cam.position.z)
      const range = Math.hypot(x - cam.position.x, z - cam.position.z)
      if (range > 195) continue
      const y = level(x, z) + f.height + 1.7 * sin(time * 0.43 + f.phase)
      for (let j = 0; j < f.count; j++) {
        const id = f.phase + j * 2.13,
          yaw = a + 0.098 * sin(id + time * 0.53)
        const u = sin(yaw),
          v = cos(yaw),
          drift = j * (2.75 + 0.7 * sin(id)),
          lateral = sin(id) * 4.9
        const ox = x - u * drift + v * lateral,
          oz = z - v * drift - u * lateral,
          oy = y + 2.4 * cos(id) + 0.46 * sin(time * 0.86 + id)
        const size = (0.9 + 0.14 * cos(id)) * T.MathUtils.smoothstep(195 - range, 0, 47)
        const bank = 0.31 * cos(0.235 * time + f.phase) + 0.145 * sin(id + time * 0.9)
        function point(side: number, h: number, forward: number) {
          const right = side * cos(bank) - h * sin(bank)
          vertices.setXYZ(
            cursor++,
            ox + size * (v * right + u * forward),
            oy + size * (side * sin(bank) + h * cos(bank)),
            oz + size * (v * forward - u * right),
          )
        }
        point(0, 0, 0.205)
        point(-0.052, 0, 0.026)
        point(0, 0.055, 0.055)
        point(0.052, 0, 0.026)
        point(0, -0.067, 0.024)
        point(0, 0, -0.17)
        point(-0.093, 0, -0.31)
        point(0.093, 0, -0.31)
        const phase = time * (23 + 1.4 * cos(id)) + id
        const beat = T.MathUtils.smoothstep(sin(time * 1.68 + id), -0.4, 0.49)
        const lift = 0.09 + beat * 0.57 * sin(phase)
        const wrist = lift - 0.07 + beat * 0.46 * sin(phase - 1.06)
        for (const s of [-1, 1]) {
          const r = 0.24 * cos(lift),
            h = 0.24 * sin(lift)
          point(s * 0.026, 0, 0.08)
          point(s * 0.017, 0, -0.108)
          point(s * r, h, 0.094)
          point(s * r * 0.93, h - 0.012, -0.075)
          point(s * (r + 0.16 * cos(wrist)), h + 0.16 * sin(wrist), 0.025)
          point(s * (r + 0.14 * cos(wrist)), h + 0.14 * sin(wrist), -0.085)
          point(s * (r + 0.33 * cos(wrist)), h + 0.33 * sin(wrist), -0.18 - 0.05 * beat)
        }
      }
    }
    geometry.setDrawRange(0, (cursor / 22) * 54)
    vertices.needsUpdate = true
  }
}
