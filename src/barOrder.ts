import * as T from 'three/webgpu'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { cupTray } from './kokCup'
import { level } from './site'
import { pubX, pubY, pubZ } from './pubSite'
import type { PlazaAudio } from './audio'

// Countertops in the pub's local coordinates, including the terrace window.
const counters = [
  { x: 5.54, z: -4.31, y: 4.562, dx: 4.32, dz: 0 },
  { x: 16.23, z: -10.701, y: 4.648, dx: 7.31, dz: 0 },
  { x: 29.54, z: -18.97, y: 4.685, dx: 0, dz: 9.77 },
  { x: 2.38, z: -19.948, y: 4.58, dx: 1.06, dz: 0 },
]

// Serve along the guest-facing edge of each counter, in scene coordinates.
type Rail = (typeof counters)[number]
function rail(x: number, y: number, start: number, end: number): Rail {
  return { x, y, z: start, dx: 0, dz: end - start }
}
function backbar(x: number, z: number, bays: number, floor = 0) {
  return rail(x - 2.46, floor + 1.11, z - bays * 0.8 + 0.18, z + bays * 0.8 - 0.18)
}
const longIsland = { name: 'Long Island', color: 0x512718 }
const menu: Record<string, { name: string; color: number; bars: Rail[] }> = {
  pub: {
    name: 'blue AMF',
    color: 0x008deb,
    bars: counters.map((b) => ({ ...b, x: pubX - b.x, y: pubY + b.y, z: pubZ - b.z, dx: -b.dx, dz: -b.dz })),
  },
  kok: { ...longIsland, bars: [backbar(8.96, -10, 10)] },
  yard: { ...longIsland, bars: [rail(-118.22, 0, 40.55, 50.7)] },
  nicks: { name: 'lager', color: 0xda8921, bars: [rail(-0.28, 1.135, -18.6, -15.18)] },
  vid: { name: 'whiskey sour', color: 0xcf7521, bars: [rail(-5.05, 5.16, -14.3, -8.8)] },
  cellar: { name: 'cranberry fizz', color: 0xbe2148, bars: [rail(-3.24, -1.685, -14.74, -6.47)] },
  alley: { name: 'bourbon cola', color: 0x592115, bars: [rail(-1.84, 1.123, -11.34, -3.2)] },
  yogis: { name: 'amber ale', color: 0xb3550e, bars: [rail(-7.26, 1.126, -13.68, 0.85)] },
  cade: { name: 'cherry limeade', color: 0xe93258, bars: [backbar(4.87, -4.25, 5)] },
  brothers: { name: 'rum punch', color: 0xf15131, bars: [backbar(6.22, -12.97, 8)] },
  bluebird: { name: 'gin tonic', color: 0xbadac6, bars: [backbar(6.06, -4.65, 5)] },
  sports: {
    name: 'pink lemonade',
    color: 0xfe7892,
    bars: [
      backbar(14.76, -22.45, 9),
      backbar(8.12, -4.63, 5),
      backbar(29.45, -23.74, 6),
      backbar(9, -20.9, 10, 3.5),
    ],
  },
}
export function barOrder(sound: PlazaAudio) {
  const cup = new T.Group(),
    glass = new T.Group(),
    kok = new T.Group()
  cup.name = 'Bar order'
  cup.add(glass, kok)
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
  const liquid = new T.MeshStandardMaterial({
    color: 0x008deb,
    emissive: 0x008aff,
    emissiveIntensity: 0.74,
    roughness: 0.19,
  })
  const clear = new T.MeshStandardMaterial({ color: 0xb3e9ff, roughness: 0.24 })
  function add(
    geometry: T.BufferGeometry,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
    parent: T.Group = glass,
  ) {
    const part = new T.Mesh(geometry, mat)
    part.position.set(x, y, z)
    parent.add(part)
    return part
  }
  add(new T.CylinderGeometry(0.053, 0.036, 0.16, 40, 1, true), plastic, 0, 0.08, 0)
  add(new T.CylinderGeometry(0.049, 0.035, 0.137, 40), liquid, 0, 0.074, 0)
  for (const h of [0.006, 0.146, 0.151, 0.16])
    add(
      new T.TorusGeometry(0.036 + h * 0.107, h === 0.16 ? 0.002 : 0.001, 6, 48).rotateX(Math.PI / 2),
      clear,
      0,
      h,
      0,
    )
  const foam = add(
    new T.CylinderGeometry(0.051, 0.049, 0.014, 40),
    new T.MeshStandardMaterial({ color: 0xffefd3 }),
    0,
    0.149,
    0,
  )
  const garnish = new T.Group()
  glass.add(garnish)
  const cube = new RoundedBoxGeometry(0.025, 0.023, 0.023, 2, 0.004)
  for (let i = 0; i < 7; i++)
    add(
      cube,
      ice,
      0.032 * Math.sin(i * 2.4),
      0.143 + i * 0.0014,
      0.03 * Math.cos(i * 2.4),
      garnish,
    ).rotation.set(i, 2 * i, 0.42)
  add(
    new T.CylinderGeometry(0.003, 0.003, 0.143, 10),
    new T.MeshStandardMaterial({ color: 0x151223 }),
    0.016,
    0.201,
    0.008,
    garnish,
  ).rotation.z = -0.37
  add(
    new T.CylinderGeometry(0.031, 0.031, 0.009, 26, 1, false, 0, Math.PI),
    new T.MeshStandardMaterial({ color: 0xffda32 }),
    -0.036,
    0.16,
    0,
    garnish,
  ).rotation.set(0, 0, -1.21)
  const button = document.createElement('button')
  button.id = 'orderAMF'
  button.hidden = true
  button.style.cssText =
    'position:fixed;right:clamp(14px,2vw,28px);bottom:118px;background:#123e61ed;color:#ecfaff;border-color:#89dfff99;touch-action:manipulation'
  document.body.append(button)
  const point = new T.Vector3(),
    local = new T.Vector3()
  let venue: string | undefined
  let servingHeight = 0
  let stage: 'idle' | 'served' | 'carry' = 'idle',
    near = false,
    age = 0,
    available = false
  function action() {
    if (!available || button.hidden || document.querySelector('dialog[open],#groupPanel:not([hidden])'))
      return
    if (stage === 'idle' && near) {
      servingHeight = point.y
      cup.position.copy(point)
      cup.rotation.set(0, Math.atan2(cameraPosition.x - point.x, cameraPosition.z - point.z), 0)
      age = 0
      stage = 'served'
      sound.glass()
    } else if (stage === 'served') stage = 'carry'
    else stage = 'idle'
  }
  button.onclick = action
  document.addEventListener('keydown', (e) => {
    if (
      !(e.target instanceof HTMLElement && e.target.matches('input,textarea,[contenteditable]')) &&
      e.code === 'KeyO' &&
      !e.repeat &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey
    )
      action()
  })
  const cameraPosition = new T.Vector3()
  return (dt: number, camera: T.PerspectiveCamera, scene: T.Scene, id?: string) => {
    const item = id ? menu[id] : undefined
    if (id !== venue) {
      venue = id
      stage = 'idle'
      cup.removeFromParent()
      button.hidden = true
      available = false
      if (item) {
        const branded = id === 'kok' || id === 'yard'
        if (branded && !kok.children.length) {
          const tray = cupTray(kok)
          tray.cup(0, 0, 0, 0)
          tray.finish()
        }
        glass.visible = !branded
        foam.visible = id === 'nicks' || id === 'yogis'
        garnish.visible = !foam.visible
        kok.visible = branded
        liquid.color.setHex(item.color)
        liquid.emissive.setHex(item.color)
        liquid.emissiveIntensity = id === 'pub' ? 0.74 : 0.12
        button.id = id === 'pub' ? 'orderAMF' : 'orderDrink'
        scene.add(cup)
      }
    }
    if (!item) return
    cameraPosition.copy(camera.position)
    const { x, z } = cameraPosition
    let best = Infinity
    for (const bar of item.bars) {
      const height = id === 'yard' ? level(-125, 45) + 0.048 + 1.1315 : bar.y
      if (Math.abs(cameraPosition.y - height - 0.55) > 1) continue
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
        point.set(u, height, v)
      }
    }
    available = true
    near = best < 3.02
    const byDrink = cameraPosition.distanceToSquared(cup.position) < 3.4 ** 2
    if (stage === 'served' && !byDrink) stage = 'idle'
    cup.visible = stage !== 'idle'
    if (stage === 'served') {
      age += dt
      cup.position.y = servingHeight + 0.145 * Math.max(0, 1 - age * 3) ** 2
    }
    if (stage === 'carry') {
      local
        .set(0.185 * Math.min(1, camera.aspect), camera.aspect < 1 ? -0.228 : -0.27, -0.509)
        .applyQuaternion(camera.quaternion)
        .add(camera.position)
      cup.position.copy(local)
      cup.quaternion.copy(camera.quaternion)
    }
    button.hidden = stage === 'idle' && !near
    const label =
      stage === 'idle'
        ? 'Order ' + item.name + ' · O'
        : (stage === 'served' ? 'Pick up ' : 'Put away ') + (id === 'pub' ? 'AMF' : 'drink') + ' · O'
    if (label !== button.textContent) button.textContent = label
  }
}
