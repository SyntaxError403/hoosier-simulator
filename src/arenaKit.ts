import * as T from 'three/webgpu'
import { graphics } from './arenaType'

export type XYZ = [number, number, number]
export const pi = Math.PI
export const chalk = 0xe9ddcb,
  iron = 0x29272d,
  crimson = 0x92132a,
  enamel = 0x710f24,
  pearl = 0xeee8db
const up = new T.Vector3(0, 1, 0)
class Instances {
  private matrices: number[] = []
  private colors: number[] = []
  private readonly tint = new T.Color()
  constructor(
    readonly geometry: T.BufferGeometry,
    readonly material: T.Material,
    readonly name: string,
  ) {}
  put(obj: T.Object3D, color: number, intensity = 1) {
    obj.updateMatrix()
    this.matrices.push(...obj.matrix.elements)
    const c = this.tint.set(color)
    this.colors.push(c.r * intensity, c.g * intensity, c.b * intensity)
  }
  finish(group: T.Group) {
    if (!this.colors.length) return
    const mesh = new T.InstancedMesh(this.geometry, this.material, this.colors.length / 3)
    mesh.instanceMatrix.array.set(this.matrices)
    mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(this.colors), 3)
    mesh.name = this.name
    group.add(mesh)
    this.matrices.length = this.colors.length = 0
  }
}
function glowMap() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(232,241,255,.66)')
  g.addColorStop(0.21, 'rgba(194,216,248,.22)')
  g.addColorStop(0.53, 'rgba(171,207,247,.04)')
  g.addColorStop(1, 'rgba(133,169,205,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  return map
}
// Low-frequency aggregate and pores on architectural acoustic panels.
function panels() {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 512
  const c = canvas.getContext('2d')!
  let state = 17222
  const sample = () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return state / 4294967296
  }
  const image = c.createImageData(128, 512)
  for (let y = 0; y < 512; y++)
    for (let x = 0; x < 128; x++) {
      const i = 4 * (128 * y + x)
      const value =
        218 + 25 * sample() + 3 * Math.sin(x * 0.196 + 0.2 * Math.cos(y * 0.052)) + (sample() < 0.012 ? -46 : 0)
      image.data[i] = image.data[i + 1] = image.data[i + 2] = value
      image.data[i + 3] = 255
    }
  c.putImageData(image, 0, 0)
  c.strokeStyle = '#857664'
  c.lineWidth = 2
  c.strokeRect(0.5, 0.5, 127, 511)
  for (const x of [12, 116])
    for (const y of [16, 496]) {
      c.beginPath()
      c.arc(x, y, 1.64, 0, pi * 2)
      c.fillStyle = '#8a7d70'
      c.fill()
    }
  const map = new T.CanvasTexture(canvas)
  map.anisotropy = 4
  map.colorSpace = T.SRGBColorSpace
  return map
}
function shadowMap() {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 256
  const ctx = c.getContext('2d')!
  for (let i = 0; i < 30; i++) {
    ctx.fillStyle = 'rgba(31,13,14,.024)'
    ctx.fillRect(i, 2 * i, 128 - 2 * i, 256 - 4 * i)
  }
  return new T.CanvasTexture(c)
}
// Curved crimson shells and ivory open seat bottoms. The top contour and
// rolled lip are modeled to retain their profile against the back wall.
function seatShell() {
  const xyz: number[] = [],
    rgb: number[] = []
  const tri = (a: XYZ, b: XYZ, c: XYZ, tint: number, brightness: number) => {
    const color = new T.Color(tint).multiplyScalar(brightness)
    for (const p of [a, b, c]) {
      xyz.push(...p)
      rgb.push(color.r, color.g, color.b)
    }
  }
  const quad = (a: XYZ, b: XYZ, c: XYZ, d: XYZ, t: number, s: number) => {
    tri(a, b, c, t, s)
    tri(a, c, d, t, s)
  }
  function cross(i: number, segment: number): XYZ {
    const s = i * 0.5 - 1,
      curve = s * s
    const [y, z] = [
      [0.265, -0.079],
      [0.868 - 0.057 * curve, -0.174],
      [0.928 - 0.064 * curve, -0.136],
      [0.892 - 0.059 * curve, -0.096],
      [0.375, -0.038],
      [0.263, 0.146],
      [0.362 - 0.017 * curve, 0.358],
      [0.406 - 0.017 * curve, 0.337],
    ][segment]
    return [s * 0.221, y, z + 0.047 * curve]
  }
  for (let i = 0; i < 4; i++) {
    for (const [j, tint, tone] of [
      [0, crimson, 0.68],
      [1, crimson, 1.08],
      [2, 0xb82939, 1.08],
      [3, 0x8d1028, 0.85],
      [4, iron, 0.54],
      [5, 0xc3b7aa, 0.7],
      [6, crimson, 1.34],
    ]) {
      quad(cross(i, j), cross(i + 1, j), cross(i + 1, j + 1), cross(i, j + 1), tint, tone)
    }
  }
  for (const side of [-1, 1]) {
    const x = side * 0.228
    quad([x, 0, -0.06], [x, 0.59, -0.1], [x, 0.59, 0.144], [x, 0.31, 0.075], iron, 0.7)
    quad([x, 0.58, -0.11], [x, 0.58, 0.26], [x + 0.035, 0.58, 0.26], [x + 0.035, 0.58, -0.11], crimson, 1.31)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  g.computeVertexNormals()
  return g
}
export function kit(group: T.Group) {
  const painted = new T.MeshStandardMaterial({ roughness: 0.67 })
  const steel = new T.MeshStandardMaterial({ roughness: 0.43, metalness: 0.24 })
  const glass = new T.MeshStandardMaterial({
    transparent: true,
    opacity: 0.17,
    depthWrite: false,
    metalness: 0.31,
    roughness: 0.12,
  })
  const lit = new T.MeshBasicMaterial()
  const lampGlow = new T.MeshBasicMaterial({
    map: glowMap(),
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
  })
  const unit = new T.BoxGeometry()
  const acoustic = new Instances(
    unit,
    new T.MeshStandardMaterial({ roughness: 0.88, map: panels() }),
    'Acoustic wall panels',
  )
  const shades = new Instances(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({ map: shadowMap(), transparent: true, depthWrite: false }),
    'Contact shadows',
  )
  const solid = new Instances(unit, painted, 'Architectural details')
  const glints = new Instances(unit, steel, 'Metalwork')
  const tube = new Instances(new T.CylinderGeometry(1, 1, 1, 6, 1, true), steel, 'Railings and supports')
  const glazing = new Instances(unit, glass, 'Glazing')
  const bulbs = new Instances(unit, lit, 'Arena lamps')
  const glow = new Instances(new T.PlaneGeometry(), lampGlow, 'Light spill')
  const cushion = new T.MeshStandardMaterial({ roughness: 0.54, vertexColors: true, side: T.DoubleSide })
  const seats = seatShell()
  const banks = [new Instances(seats, cushion, 'West stands'), new Instances(seats, cushion, 'East stands')]
  const obj = new T.Object3D()
  const diff = new T.Vector3()
  const box = (
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    yaw = 0,
    brightness = 1,
    material = solid,
    tilt = 0,
    roll = 0,
  ) => {
    obj.position.set(x, y, z)
    obj.rotation.set(tilt, yaw, roll, 'YXZ')
    obj.scale.set(w, h, d)
    material.put(obj, color, brightness)
  }
  const pole = (color: number, a: XYZ, b: XYZ, r = 0.025) => {
    obj.position.fromArray(a)
    diff.fromArray(b).sub(obj.position)
    obj.position.addScaledVector(diff, 0.5)
    obj.scale.set(r, diff.length(), r)
    obj.quaternion.setFromUnitVectors(up, diff.normalize())
    tube.put(obj, color)
  }
  const chair = (x: number, y: number, z: number, yaw: number, tone: number) => {
    obj.position.set(x, y, z)
    obj.rotation.set(0, yaw, 0)
    obj.scale.setScalar(1)
    banks[x > 0 ? 1 : 0].put(obj, 0xffffff, tone)
  }
  const graphicsSet = graphics(group)
  const finish = () => {
    for (const batch of [solid, glints, tube, glazing, bulbs, glow, acoustic, shades, ...banks])
      batch.finish(group)
    graphicsSet.finish()
  }
  return {
    box,
    pole,
    chair,
    group,
    solid,
    acoustic,
    shades,
    glints,
    glazing,
    bulbs,
    glow,
    finish,
    graphics: graphicsSet,
  }
}
export type Kit = ReturnType<typeof kit>
