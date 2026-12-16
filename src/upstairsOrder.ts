import * as T from 'three/webgpu'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { pubX, pubZ } from './pubSite'
import type { PlazaAudio } from './audio'

// Countertops in the pub's local coordinates, including the terrace window.
const counters = [
  { x: 5.54, z: -4.31, y: 4.562, dx: 4.32, dz: 0 },
  { x: 16.23, z: -10.701, y: 4.648, dx: 7.31, dz: 0 },
  { x: 29.54, z: -18.97, y: 4.685, dx: 0, dz: 9.77 },
  { x: 2.38, z: -19.948, y: 4.58, dx: 1.06, dz: 0 },
]
export function upstairsOrder(root: T.Group, sound: PlazaAudio) {
  const cup = new T.Group()
  cup.name = 'Upstairs · Blue AMF'
  cup.visible = false
  root.add(cup)
  const plastic = new T.MeshStandardMaterial({
    color: 0xc2efff,
    transparent: true,
    opacity: 0.24,
    roughness: 0.19,
    side: T.DoubleSide,
    depthWrite: false,
  })
  const ice = new T.MeshStandardMaterial({
    color: 0xb4edff,
    roughness: 0.15,
    transparent: true,
    opacity: 0.69,
  })
  const blue = new T.MeshStandardMaterial({
    color: 0x008deb,
    emissive: 0x008aff,
    emissiveIntensity: 0.74,
    roughness: 0.19,
  })
  const clear = new T.MeshStandardMaterial({ color: 0xb3e9ff, roughness: 0.24 })
  function add(geometry: T.BufferGeometry, mat: T.Material, x: number, y: number, z: number) {
    const part = new T.Mesh(geometry, mat)
    part.position.set(x, y, z)
    cup.add(part)
    return part
  }
  add(new T.CylinderGeometry(0.053, 0.036, 0.16, 40, 1, true), plastic, 0, 0.08, 0)
  add(new T.CylinderGeometry(0.049, 0.035, 0.137, 40), blue, 0, 0.074, 0)
  for (const h of [0.006, 0.146, 0.151, 0.16])
    add(
      new T.TorusGeometry(0.036 + h * 0.107, h === 0.16 ? 0.002 : 0.001, 6, 48).rotateX(Math.PI / 2),
      clear,
      0,
      h,
      0,
    )
  const cube = new RoundedBoxGeometry(0.025, 0.023, 0.023, 2, 0.004)
  for (let i = 0; i < 7; i++)
    add(cube, ice, 0.032 * Math.sin(i * 2.4), 0.143 + i * 0.0014, 0.03 * Math.cos(i * 2.4)).rotation.set(
      i,
      2 * i,
      0.42,
    )
  add(
    new T.CylinderGeometry(0.003, 0.003, 0.143, 10),
    new T.MeshStandardMaterial({ color: 0x151223 }),
    0.016,
    0.201,
    0.008,
  ).rotation.z = -0.37
  add(
    new T.CylinderGeometry(0.031, 0.031, 0.009, 26, 1, false, 0, Math.PI),
    new T.MeshStandardMaterial({ color: 0xffda32 }),
    -0.036,
    0.16,
    0,
  ).rotation.set(0, 0, -1.21)
  const button = document.createElement('button')
  button.id = 'orderAMF'
  button.hidden = true
  button.style.cssText =
    'position:fixed;right:clamp(14px,2vw,28px);bottom:118px;background:#123e61ed;color:#ecfaff;border-color:#89dfff99;touch-action:manipulation'
  document.body.append(button)
  const point = new T.Vector3(),
    local = new T.Vector3()
  let servingHeight = 0
  let stage: 'idle' | 'served' | 'carry' = 'idle',
    near = false,
    age = 0,
    available = false
  function action() {
    if (!available || button.hidden || document.querySelector('dialog[open]')) return
    if (stage === 'idle' && near) {
      servingHeight = point.y
      cup.position.copy(point)
      cup.rotation.set(0, 0, 0)
      age = 0
      stage = 'served'
      sound.glass()
    } else if (stage === 'served') stage = 'carry'
    else stage = 'idle'
  }
  button.onclick = action
  document.addEventListener('keydown', (e) => {
    if (e.code === 'KeyO' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) action()
  })
  return (dt: number, camera: T.PerspectiveCamera, active: boolean) => {
    available = active
    if (!active) {
      stage = 'idle'
      cup.visible = false
      button.hidden = true
      return
    }
    const x = pubX - camera.position.x,
      z = pubZ - camera.position.z
    let best = Infinity
    for (const bar of counters) {
      const t = T.MathUtils.clamp(
        ((x - bar.x) * bar.dx + (z - bar.z) * bar.dz) / (bar.dx ** 2 + bar.dz ** 2),
        0,
        1,
      )
      const u = bar.x + bar.dx * t,
        v = bar.z + bar.dz * t
      const dist = Math.hypot(u - x, v - z)
      if (dist < best) {
        best = dist
        point.set(u, bar.y, v)
      }
    }
    near = best < 3.02
    const byDrink = Math.hypot(x - cup.position.x, z - cup.position.z) < 3.4
    if (stage === 'served' && !byDrink) stage = 'idle'
    cup.visible = stage !== 'idle'
    if (stage === 'served') {
      age += dt
      cup.position.y = servingHeight + 0.145 * Math.max(0, 1 - age * 3) ** 2
    }
    if (stage === 'carry') {
      local
        .set(0.185 * Math.min(1, camera.aspect), -0.27, -0.509)
        .applyQuaternion(camera.quaternion)
        .add(camera.position)
      cup.position.copy(root.worldToLocal(local))
      cup.quaternion.copy(root.quaternion).invert().multiply(camera.quaternion)
    }
    button.hidden = stage === 'idle' && !near
    const label =
      stage === 'idle' ? 'Order blue AMF · O' : stage === 'served' ? 'Pick up AMF · O' : 'Put away AMF · O'
    if (label !== button.textContent) button.textContent = label
  }
}
