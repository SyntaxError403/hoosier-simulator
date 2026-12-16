import * as T from 'three/webgpu'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { attribute, materialColor, uniform, uv, texture, vec3, smoothstep, fwidth } from 'three/tsl'
import { indexParts } from './focus'
import { randomSource } from './site'
import { phone, safeStart } from './resources'
export const bounce = uniform(1)
export const V = T.Vector3
export const rng = randomSource(8462)
export type Mat = T.MeshStandardNodeMaterial
export type Point = [number, number, number]
export const rgb = (c: number | string) => new T.Color(c)
export const pending: Promise<void>[] = []
export let textureMemory = 0
const loader = new T.TextureLoader()
const textureCache = new Map<string, T.Texture>()
export function material(tint: number, tex = '', roughness = 0.87, metalness = 0, bumpy = 0.7) {
  const m = new T.MeshStandardNodeMaterial()
  m.color.set(tint)
  m.vertexColors = true
  m.roughness = roughness
  m.metalness = metalness
  if (tex) {
    const get = (name: string) => {
      const key = tex + '-' + name
      const existing = textureCache.get(key)
      if (existing) return existing
      let done!: () => void, fail!: (err: unknown) => void
      pending.push(
        new Promise<void>((yes, no) => {
          done = yes
          fail = no
        }),
      )
      const map = loader.load(
        (phone || safeStart ? '/materials/phone/' : '/materials/') + tex + '-' + name + '.webp' +
          (phone || safeStart ? '?v=2' : ''),
        (t: T.Texture<HTMLImageElement | HTMLCanvasElement>) => {
          if (safeStart && Math.max(t.image.width, t.image.height) > 512) {
            const small = document.createElement('canvas')
            const scale = 512 / Math.max(t.image.width, t.image.height)
            small.width = Math.max(1, Math.round(t.image.width * scale))
            small.height = Math.max(1, Math.round(t.image.height * scale))
            const ctx = small.getContext('2d')
            if (ctx) {
              ctx.drawImage(t.image, 0, 0, small.width, small.height)
              t.image = small
            }
          }
          textureMemory += (t.image.width * t.image.height * 16) / 3
          done()
        },
        undefined,
        fail,
      )
      if (name === 'color') map.colorSpace = T.SRGBColorSpace
      map.wrapS = map.wrapT = T.RepeatWrapping
      map.anisotropy = 8
      textureCache.set(key, map)
      return map
    }
    m.map = get('color')
    m.normalMap = get('normal')
    m.normalScale.setScalar(bumpy)
    m.roughnessMap = get('rough')
  }
  const light = attribute('indirect', 'vec4')
  m.emissiveNode = light.rgb.mul(materialColor.rgb).mul(bounce)
  m.aoNode = light.w.mul(0.78).add(0.22)
  return m
}
export const m = {
  stone: material(0xf4f6ff, 'limestone', 0.96, 0, 0.33),
  paving: material(0xf1f5ff, 'sidewalk', 1, 0, 0.67),
  cast: material(0xded6c5, 'concrete', 1, 0, 0.35),
  rough: material(0xc4cfdb, 'wall', 1, 0, 1.1),
  brick: material(0xe9a88b, 'brick', 0.98, 0, 0.84),
  street: material(0xbbbcbc, 'street'),
  lawn: material(0x96ad54, 'ground'),
  earth: material(0x6b4833, 'soil'),
  iron: material(0x292521, '', 0.47, 0.72),
  brass: material(0xa4804c, '', 0.48, 0.65),
  bark: material(0xb4a69b, 'bark'),
  red: material(0xf1d5bc, 'red'),
  roof: material(0x995938, 'concrete'),
  white: material(0xdddbc9, 'limestone'),
  pane: material(0x344654, '', 0.16, 0.48),
  lamp: material(0x9dabb4, '', 0.2, 0.15),
}
m.pane.envMapIntensity = 1.15
// Six panels per photographic repeat. Bind the tooled joints to the same UVs
// and filter subpixel grooves away when looking along a long walk.
const panel = uv().mul(6)
const edge = panel.add(0.5).fract().sub(0.5).abs()
const footprint = fwidth(panel).max(0.0001)
const grooves = smoothstep(footprint.negate(), footprint, edge.sub(0.0055))
const joint = grooves.x.min(grooves.y).oneMinus().mul(footprint.x.max(footprint.y).mul(32).oneMinus().clamp())
const cement = texture(m.paving.map!).rgb
m.paving.colorNode = cement
  .mul(0.52)
  .add(vec3(cement.g).mul(0.48))
  .mul(vec3(1.09, 1.19, 1.28))
  .mul(joint.mul(0.51).oneMinus())
const batch = new Map<Mat, T.BufferGeometry[]>()
const temp = new T.Vector3()
export function add(g: T.BufferGeometry, mat: Mat, at: Point = [0, 0, 0], tint = 1, scale = 1, project = true) {
  if (g.index) g = g.toNonIndexed()
  g.clearGroups()
  const pos = g.getAttribute('position'),
    normal = g.getAttribute('normal'),
    uv = g.getAttribute('uv')
  const color = new Float32Array(pos.count * 3)
  const du = rng() * 0.68,
    dv = rng() * 0.54
  g.translate(...at)
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i)
    if (project) {
      const a = Math.abs(normal.getX(i)),
        b = Math.abs(normal.getY(i)),
        c = Math.abs(normal.getZ(i))
      uv.setXY(i, (a > c && a > b ? z : x) / scale + du, (b > a && b > c ? z : y) / scale + dv)
    }
    color.fill(tint, i * 3, i * 3 + 3)
  }
  g.setAttribute('color', new T.BufferAttribute(color, 3))
  if (!batch.has(mat)) batch.set(mat, [])
  batch.get(mat)!.push(g)
}
export function box(
  mat: Mat,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  bevel = 0,
  tint = 1,
  spin = 0,
  scale = 1.9,
) {
  const g = bevel ? new RoundedBoxGeometry(w, h, d, 1, bevel) : new T.BoxGeometry(w, h, d)
  if (spin) g.rotateY(spin)
  add(g, mat, [x, y, z], tint, scale)
}
export function rail(mat: Mat, a: Point, b: Point, r: number, end = r, n = 10, tint = 1) {
  const v = new V(...b).sub(new V(...a))
  const g = new T.CylinderGeometry(end, r, v.length(), n)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(temp.set(0, 1, 0), v.normalize()))
  add(g, mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], tint, 1.5)
}
export function carve(
  path: T.Shape,
  depth: number,
  x: number,
  y: number,
  z: number,
  mat = m.stone,
  bevel = 0.009,
  tint = 1,
  side = 0,
) {
  const g = new T.ExtrudeGeometry(path, {
    depth,
    curveSegments: 18,
    bevelEnabled: bevel > 0,
    bevelSegments: 2,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
  })
  g.translate(0, 0, -depth / 2)
  g.rotateY(-Math.PI / 2 + side)
  add(g, mat, [x, y, z], tint, 1.5)
}
export function finish(scene: T.Object3D) {
  scene.updateWorldMatrix(true, false)
  for (const [mat, parts] of batch) {
    const g = mergeGeometries(parts)
    indexParts(g, parts, scene.matrixWorld)
    const light = new Uint8Array(g.attributes.position.count * 4)
    for (let k = 3; k < light.length; k += 4) light[k] = 255
    g.setAttribute('indirect', new T.BufferAttribute(light, 4, true))
    const mesh = new T.Mesh(g, mat)
    mesh.receiveShadow = true
    mesh.castShadow = ![m.street, m.lawn, m.brick, m.earth].includes(mat)
    scene.add(mesh)
  }
  batch.clear()
}
