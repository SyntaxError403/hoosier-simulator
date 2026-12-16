import * as T from 'three/webgpu'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { trident } from './arenaFloor'

type Pt = [number, number, number]
type Coating = T.Material | number
const pi = Math.PI
const light = (map: T.Texture) => new T.MeshBasicMaterial({ map })
export function paint(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
) {
  const c = document.createElement('canvas')
  c.width = width
  c.height = height
  draw(c.getContext('2d')!, width, height)
  const texture = new T.CanvasTexture(c)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}
export function pattern(map: T.CanvasTexture, x: number, y: number, tint = 0xffffff, r = 0.74) {
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(x, y)
  return new T.MeshStandardMaterial({ map, color: tint, roughness: r })
}
export function finish(color: number, roughness = 0.7, metalness = 0) {
  return new T.MeshStandardMaterial({ color, roughness, metalness })
}
export function glowing(color: number, amount = 1.8) {
  return new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(amount) })
}
export function seeded(seed: number) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
export function wood(tone = 0xe7b477, boards = 10, roughness = 0.39, rx = 1, ry = 1) {
  const rnd = seeded(5049)
  const map = paint(512, 512, (ctx, w, h) => {
    const step = w / boards
    for (let i = 0; i < boards; i++) {
      ctx.save()
      ctx.beginPath()
      ctx.rect(i * step, 0, step + 1, h)
      ctx.clip()
      const shade = 212 + 38 * rnd()
      ctx.fillStyle = 'rgb(' + shade + ',' + (shade - 4) + ',' + (shade - 10) + ')'
      ctx.fillRect(0, 0, w, h)
      for (let j = 0; j < 100; j++) {
        const x = i * step + step * rnd(),
          a = (rnd() - 0.5) * step * 0.4
        const y = rnd() * h
        ctx.strokeStyle = rnd() > 0.4 ? '#602c0c18' : '#c4723410'
        ctx.lineWidth = 0.2 + rnd()
        ctx.beginPath()
        ctx.moveTo(x, y - h / 2)
        ctx.bezierCurveTo(x, y - h * 0.12, x + a, y + h * 0.1, x, y + h / 2)
        ctx.stroke()
      }
      ctx.fillStyle = '#48210b55'
      ctx.fillRect(i * step, 0, 1, h)
      ctx.fillRect(i * step, h * rnd(), step, 1)
      ctx.restore()
    }
  })
  return pattern(map, rx, ry, tone, roughness)
}
export function rug(tint: number, rx = 1, ry = 1) {
  const rnd = seeded(18)
  return pattern(
    paint(256, 256, (ctx, w, h) => {
      const data = ctx.createImageData(w, h)
      for (let i = 0; i < w * h; i++) {
        const shade = 229 - 68 * rnd() + 24 * Math.sin((i % w) * 1.71)
        data.data.set([shade, shade, shade, 255], 4 * i)
      }
      ctx.putImageData(data, 0, 0)
    }),
    rx,
    ry,
    tint,
  )
}
export class RoomKit {
  readonly scene = new T.Scene()
  private batches = new Map<T.Material, T.BufferGeometry[]>()
  private casters = new Map<T.Material, T.BufferGeometry[]>()
  private blocks: number[][] = []
  private solids = new Map<number, T.Material>()
  private signs = new Map<string, T.Material>()
  shadowMat = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    map: paint(128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
      g.addColorStop(0, '#130805bb')
      g.addColorStop(0.48, '#1b0e084c')
      g.addColorStop(1, '#1a0f0b00')
      c.fillStyle = g
      c.fillRect(0, 0, 128, 128)
    }),
  })
  lamp = glowing(0xffedc9, 4)
  black = finish(0x231c1c, 0.31, 0.12)
  silver = finish(0x929391, 0.34, 0.25)
  private daylight: boolean
  constructor(name: string, warm: boolean) {
    this.daylight = !warm
    this.scene.name = name
    this.scene.background = new T.Color(0x241713)
    const sun = new T.DirectionalLight(warm ? 0xffe9c6 : 0xfff5e3, warm ? 1.36 : 0.76)
    sun.position.set(3, 7, 2)
    this.scene.add(sun, new T.HemisphereLight(warm ? 0xfff7ee : 0xe5efff, 0xffdcc2, warm ? 1.77 : 1.74))
  }
  point(x: number, y: number, z: number, strength: number, range: number, color = 0xffddb1) {
    const p = new T.PointLight(color, strength, range)
    p.position.set(x, y, z)
    this.scene.add(p)
    return p
  }
  solid(m: Coating) {
    if (typeof m !== 'number') return m
    if (!this.solids.has(m)) this.solids.set(m, finish(m))
    return this.solids.get(m)!
  }
  add(geo: T.BufferGeometry, m: Coating, x: number, y: number, z: number, yaw = 0, tilt = 0, roll = 0) {
    const mat = this.solid(m)
    if (yaw || tilt || roll)
      geo.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(tilt, yaw, roll, 'YXZ')))
    geo.translate(x, y, z)
    geo.clearGroups()
    const target =
      this.daylight &&
      mat instanceof T.MeshStandardMaterial &&
      !mat.transparent &&
      y < 6.51 &&
      (x < 6.91 || x > 7.1) &&
      y > 0.022
        ? this.casters
        : this.batches
    if (!target.has(mat)) target.set(mat, [])
    target.get(mat)!.push(geo.index ? geo.toNonIndexed() : geo)
  }
  box(
    m: Coating,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
    yaw = 0,
    tilt = 0,
    roll = 0,
  ) {
    this.add(
      r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d),
      m,
      x,
      y,
      z,
      yaw,
      tilt,
      roll,
    )
  }
  bar(m: Coating, a: Pt, b: Pt, r: number, base = r, sides = 10) {
    const delta = new T.Vector3(...b).sub(new T.Vector3(...a))
    const g = new T.CylinderGeometry(r, base, delta.length(), sides)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize()))
    this.add(g, m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)
  }
  flat(m: Coating, x: number, y: number, z: number, w: number, h: number, yaw = 0, tilt = 0) {
    this.add(new T.PlaneGeometry(w, h), m, x, y, z, yaw, tilt)
  }
  shade(x: number, z: number, w: number, d: number, h = 0.009) {
    this.flat(this.shadowMat, x, h, z, w, d, 0, -pi / 2)
  }
  label(
    s: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    yaw = 0,
    bg = '#92182c',
    fg = '#fff9ed',
    font = 'bold 84px Georgia',
  ) {
    const key = [s, bg, fg, font].join('|')
    if (!this.signs.has(key))
      this.signs.set(
        key,
        light(
          paint(Math.min(1024, Math.ceil((128 * w) / h)), 128, (c, p, q) => {
            c.fillStyle = bg
            c.fillRect(0, 0, p, q)
            c.fillStyle = fg
            c.font = font
            c.textAlign = 'center'
            c.textBaseline = 'middle'
            if (s === 'IU') trident(c, p / 2, q / 2, 102, fg)
            else c.fillText(s, p / 2, 67, p - 18)
          }),
        ),
      )
    this.flat(this.signs.get(key)!, x, y, z, w, h, yaw)
  }
  block(x: number, z: number, w: number, d: number, clearance = 0.21) {
    this.blocks.push([
      x - w / 2 - clearance,
      x + w / 2 + clearance,
      z - d / 2 - clearance,
      z + d / 2 + clearance,
    ])
  }
  clear(x: number, z: number) {
    return !this.blocks.some(([a, b, c, d]) => x > a && x < b && z > c && z < d)
  }
  done() {
    for (const group of [this.casters, this.batches])
      for (const [m, gs] of group) {
        const geometry = mergeGeometries(gs)
        const mesh = new T.Mesh(geometry, m)
        mesh.castShadow = group === this.casters
        mesh.receiveShadow = this.daylight && m instanceof T.MeshStandardMaterial
        this.scene.add(mesh)
      }
    this.batches.clear()
    this.casters.clear()
  }
}
