import { cupTray } from './kokCup'
import * as T from 'three/webgpu'
import { box, rail, material, m, add } from './builder'
import { lettering } from './lettering'
import { sportsBroadcast } from './brothers'
import { level } from './site'

// https://s10.localdatacdn.com/in/bloomington/3446856/original/T07Sz9clR5.jpeg
// https://s1.localdatacdn.com/in/bloomington/3446856/original/foFBPMlTxa.jpg
// The gate position and deck extent are estimates within the alley setbacks.
export function kokYard(root: T.Group, reduced: () => boolean) {
  root.name = 'Kilroy’s on Kirkwood · Backyard'
  const y = level(-125, 45) + 0.048,
    green = material(0x224737),
    mahogany = material(0x63342a, 'bark'),
    red = material(0xa62826)
  const print = lettering(),
    { board, replay } = sportsBroadcast()
  const bulb = material(0xffe5a1)
  bulb.emissive.set(0xffc061).multiplyScalar(1.3)
  for (let i = 0; i < 92; i++)
    box(m.cast, -124.32, y - 0.072, 39.41 + i * 0.14, 18.8, 0.144, 0.137, 0, 0.67 + 0.11 * Math.sin(i * 17))
  box(green, -124.32, y + 2.98, 39.39, 18.8, 6.14, 0.12)
  for (let j = 0; j < 36; j++) box(green, -124.32, y + 0.14 + j * 0.162, 39.46, 18.8, 0.022, 0.044, 0, 0.72)
  for (const x of [-132.1, -125.6, -119.5]) {
    box(m.iron, x, y + 1.22, 39.53, 1.42, 2.44, 0.12)
    box(m.pane, x, y + 1.55, 39.604, 1.22, 1.51, 0.05)
    box(m.brass, x - 0.49, y + 1.1, 39.68, 0.042, 0.39, 0.07)
    box(m.iron, x, y + 4.39, 39.55, 2, 1.47, 0.18)
    for (const dx of [-0.46, 0.46]) box(m.pane, x + dx, y + 4.39, 39.667, 0.86, 1.31, 0.06)
  }
  box(m.red, -124.32, y + 1.52, 52.09, 18.83, 3.52, 0.29)
  box(m.stone, -124.32, y + 3.32, 52.09, 18.91, 0.12, 0.37)
  box(m.red, -115.04, y + 1.57, 45.73, 0.28, 3.5, 12.78)
  for (const z of [40.1, 42.2, 44.4, 47.6, 49.8, 51.87]) {
    box(m.iron, -133.61, y + 0.82, z, 0.097, 1.84, 0.097)
    box(m.iron, -133.61, y + 1.75, z, 0.135, 0.085, 0.135)
  }
  for (const [a, b] of [
    [39.4, 44.4],
    [47.6, 52.04],
  ]) {
    for (const h of [0.1, 1.43, 1.59]) box(m.iron, -133.61, y + h, (a + b) / 2, 0.046, 0.046, b - a)
    for (let z = a; z < b; z += 0.137) {
      box(m.iron, -133.61, y + 0.88, z, 0.024, 1.61, 0.024)
      add(new T.ConeGeometry(0.038, 0.11, 6), m.iron, [-133.61, y + 1.72, z])
    }
  }
  // Brick service bar with matching game feeds.
  box(m.red, -115.43, y + 1.94, 45.62, 0.78, 4.22, 11.98)
  box(green, -116.71, y + 4.13, 45.62, 3.89, 0.19, 12.28)
  box(m.red, -117.85, y + 0.49, 45.62, 0.58, 1.1, 10.89)
  box(m.iron, -117.85, y + 1.08, 45.62, 1.08, 0.103, 11.06)
  for (const z of [40.2, 51.04]) box(m.red, -117.84, y + 2.51, z, 0.47, 3.12, 0.49)
  for (const z of [42.15, 49.09]) {
    box(m.iron, -115.92, y + 2.7, z, 0.17, 1.53, 2.62)
    const tv = new T.Mesh(new T.PlaneGeometry(2.53, 1.43), board)
    tv.rotation.y = -Math.PI / 2
    tv.position.set(-116.02, y + 2.7, z)
    root.add(tv)
  }
  print('K O K', -115.88, y + 2.76, 45.62, 2.93, 1.03, -Math.PI / 2, '#192a23', '#97ffad', 'bold 98px Georgia')
  for (let j = 0; j < 8; j++) {
    const z = 41.31 + j * 1.23
    rail(m.brass, [-117.65, y + 1.1, z], [-117.65, y + 1.49, z], 0.042)
    rail(m.brass, [-117.65, y + 1.46, z], [-117.86, y + 1.46, z], 0.033)
    box(red, -117.65, y + 1.53, z, 0.077, 0.21, 0.062)
  }
  for (let j = 0; j < 5; j++) {
    const x = -132.89 + j * 3.53
    const height = (t: number) => y + 4.04 - 3 * t * (1 - t)
    for (let a = 0; a < 16; a++) {
      const t = a / 16,
        v = (a + 1) / 16
      rail(m.iron, [x, height(t), 39.52 + t * 12.48], [x, height(v), 39.52 + v * 12.48], 0.012)
      add(new T.SphereGeometry(0.057, 7, 6), bulb, [x, height(t) - 0.068, 39.52 + t * 12.48])
    }
    box(m.iron, x, y + 3.48, 51.96, 0.047, 1.15, 0.047)
    rail(m.iron, [x, y + 2.8, 51.95], [x, y + 2.8, 51.45], 0.034)
    add(new T.CylinderGeometry(0.04, 0.22, 0.17, 16), mahogany, [x, y + 2.72, 51.45])
    add(new T.SphereGeometry(0.092, 8, 6), bulb, [x, y + 2.61, 51.45])
  }
  const tray = cupTray(root)
  for (const x of [-131.4, -128.4, -125.4, -122.4]) {
    for (const z of [41.9, 48.19]) {
      tray.cup(x - 0.27, y + 1.103, z + 0.16, -2.93)
      tray.cup(x + 0.24, y + 1.103, z - 0.21, 2.84)
      box(red, x, y + 1.06, z, 1.02, 0.086, 0.89)
      for (const s of [-1, 1])
        for (const d of [-1, 1]) box(red, x + s * 0.4, y + 0.51, z + d * 0.33, 0.073, 1.02, 0.073)
      for (const s of [-1, 1]) {
        const a = x + s * 0.86
        box(m.iron, a, y + 0.71, z, 0.41, 0.046, 0.41)
        for (const dx of [-0.15, 0.15])
          for (const dz of [-0.15, 0.15])
            rail(m.iron, [a + dx * 1.32, y, z + dz * 1.32], [a + dx, y + 0.7, z + dz], 0.017)
      }
    }
  }
  tray.finish()
  for (const x of [-131.48, -127.44]) {
    box(mahogany, x, y + 0.56, 51.47, 3.71, 1.14, 0.16)
    box(mahogany, x, y + 0.245, 51.12, 3.71, 0.5, 0.63)
    for (const s of [-1, 1]) box(mahogany, x + s * 1.55, y + 0.46, 50.58, 0.59, 0.94, 1.75)
    box(mahogany, x, y + 0.71, 50.24, 1.69, 0.13, 1.14)
    box(mahogany, x, y + 0.35, 50.24, 0.89, 0.71, 0.62)
  }
  box(mahogany, -122.12, y + 0.31, 50.6, 4.51, 0.62, 2.52)
  box(m.iron, -122.12, y + 1.13, 50.24, 2.02, 1.03, 0.64)
  for (const s of [-1, 1]) {
    box(m.iron, -122.12 + s * 1.68, y + 1.22, 50.13, 0.69, 1.2, 0.67)
    for (const h of [0.99, 1.47])
      rail(m.lamp, [-122.12 + s * 1.68, y + h, 49.8], [-122.12 + s * 1.68, y + h, 49.75], 0.19, 0.19, 16)
    rail(
      m.lamp,
      [-122.12 + s * 0.56, y + 1.65, 50.24],
      [-122.12 + s * 0.56, y + 1.706, 50.24],
      0.239,
      0.239,
      20,
    )
  }
  // Fit spear tips to the existing front fence without changing the baked street mesh.
  for (const [a, b] of [
    [0, 3.77],
    [6.203, 14.437],
    [16.946, 18.8],
  ]) {
    const panels = Math.ceil((b - a) / 2.3),
      n = Math.ceil((b - a) / panels / 0.153)
    for (let j = 1; j < panels * n; j++) {
      if (j % n === 0) continue
      const x = -114.93 - a - ((b - a) * j) / (panels * n),
        h = level(x, 10.44)
      box(m.iron, x, h + 1.19, 10.44, 0.018, 0.16, 0.018)
      add(new T.ConeGeometry(0.031, 0.078, 6), m.iron, [x, h + 1.296, 10.44])
    }
  }
  const bannerY = level(-125.25, 10.44) + 0.64
  box(m.iron, -125.25, bannerY, 10.376, 3.54, 0.87, 0.034)
  print('LineLeap', -125.25, bannerY, 10.35, 3.49, 0.82, Math.PI, '#0c67ff', '#ffffff', 'italic 900 96px Arial')
  for (const side of [-1, 1])
    for (const sign of [-1, 1])
      rail(
        m.brass,
        [-125.25 + side * 1.68, bannerY + sign * 0.35, 10.36],
        [-125.25 + side * 1.68, bannerY + sign * 0.35, 10.335],
        0.025,
      )
  const lasers = stageLasers(root, y)
  let time = 0
  replay(0)
  return (dt: number) => {
    if (reduced()) return
    time += dt
    replay(time)
    lasers(time)
  }
}

// Two scanning heads, one shared instance batch per optical layer.
// Endpoints stay on the green rear elevation, above head height.
function stageLasers(root: T.Group, y: number) {
  const rays = 14,
    axis = new T.Vector3(0, 1, 0),
    direction = new T.Vector3(),
    obj = new T.Object3D()
  const group = new T.Group()
  group.name = 'KOK · DJ laser fans'
  group.position.set(-122.12, y, 49.83)
  root.add(group)
  function layer(geometry: T.BufferGeometry, opacity: number, glow = false) {
    const mat = new T.MeshBasicMaterial({
      transparent: true,
      opacity,
      depthWrite: false,
      toneMapped: false,
      blending: glow ? T.AdditiveBlending : T.NormalBlending,
    })
    const mesh = new T.InstancedMesh(geometry, mat, rays)
    mesh.boundingSphere = new T.Sphere(new T.Vector3(-2, 3, -5), 12)
    group.add(mesh)
    return mesh
  }
  const core = layer(new T.CylinderGeometry(0.018, 0.008, 1, 6), 0.95)
  const haze = layer(new T.CylinderGeometry(0.123, 0.034, 1, 8), 0.145, true)
  const dots = layer(new T.SphereGeometry(0.062, 8, 6), 0.98, true)
  for (const side of [-1, 1]) {
    const x = -122.12 + side * 1.68
    box(m.iron, x, y + 1.99, 50.06, 0.44, 0.33, 0.44)
    rail(m.lamp, [x, y + 2, 49.87], [x, y + 2, 49.823], 0.116, 0.116, 14)
  }
  for (let i = 0; i < rays; i++) {
    const color = new T.Color(i < 7 ? 0x22ff93 : 0xff238b)
    core.setColorAt(i, color)
    haze.setColorAt(i, color.clone().multiplyScalar(2.5))
    dots.setColorAt(i, color.clone().multiplyScalar(4))
  }
  function sweep(t: number) {
    for (let i = 0; i < rays; i++) {
      const side = i < 7 ? -1 : 1,
        u = ((i % 7) - 3) / 3,
        origin = side * 1.68
      const x = -2.2 + side * 2.25 * Math.sin(t * 1.06) + u * (3.3 + 1.08 * Math.cos(t * 1.48))
      const h = 3.25 + 0.68 * Math.sin(t * 1.53 + side) + u * side * 0.39
      direction.set(x - origin, h - 2, -10.29)
      obj.position.set(origin, 2, 0).addScaledVector(direction, 0.5)
      obj.scale.set(1, direction.length(), 1)
      obj.quaternion.setFromUnitVectors(axis, direction.normalize())
      obj.updateMatrix()
      core.setMatrixAt(i, obj.matrix)
      haze.setMatrixAt(i, obj.matrix)
      obj.position.set(x, h, -10.29)
      obj.scale.setScalar(1)
      obj.updateMatrix()
      dots.setMatrixAt(i, obj.matrix)
    }
    for (const mesh of [core, haze, dots]) mesh.instanceMatrix.needsUpdate = true
  }
  sweep(0)
  return sweep
}
