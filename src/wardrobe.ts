import { parts } from './streetParts'
import { attribute } from 'three/tsl'
import * as T from 'three/webgpu'

// Median sampled garment colours in the four packed campus atlases. A tint
// is a linear reflectance ratio, so a navy source can also become light linen.
const tailoring = [
  [0x404862, 0x454c57, 0x425a6e, 0x9b654a, 0x47584b, 0x909eac, 0x612236, 0x39404a], // collared knit
  [0x291a1b, 0x41607c, 0x872b39, 0x355366, 0x5c4f60, 0x38605c, 0x9f6646, 0x414550], // striped blouse
  [0xcfcfcf, 0x405f7a, 0xa41e32, 0xe2d2b3, 0x295577, 0x35625b, 0x514864, 0x393d44], // short sleeve
  [0x40443e, 0x41607c, 0x326158, 0x623149, 0x384253, 0x916640, 0x952b3a, 0x53584b], // quilted jacket
]
const denim = [0x394559, 0x586882, 0x434247, 0x646257, 0x324255, 0x353944]
const boots = [0x503933, 0x493730, 0x292a30, 0x392d29, 0x734631, 0x352f30]
const cache = new WeakMap<T.BufferGeometry, T.BufferGeometry[]>()

// The red bit flags fabric, including trousers. Classify connected pieces
// once to avoid a horizontal colour cut across lowered sleeves and hems.
function garmentMask(g: T.BufferGeometry) {
  const { position: p, color: c } = g.attributes
  const link = new Int32Array(p.count).map((_, i) => i)
  function root(i: number) {
    while (link[i] !== i) i = link[i] = link[link[i]]
    return i
  }
  const ids = g.index!.array
  for (let i = 0; i < ids.length; i += 3) {
    const a = root(ids[i])
    link[root(ids[i + 1])] = a
    link[root(ids[i + 2])] = a
  }
  const low = new Float32Array(p.count).fill(2)
  for (let i = 0; i < p.count; i++) {
    const k = root(i)
    low[k] = Math.min(low[k], p.getY(i))
  }
  return new Uint8Array(p.count).map((_, i) =>
    c.getX(i) < 0.999 ? (low[root(i)] > 0.64 ? 1 : 2) : c.getY(i) > 0.999 && p.getY(i) < 0.25 ? 3 : 0,
  )
}
const masks = new WeakMap<T.BufferGeometry, Uint8Array>()
export type Outfit = { shirt: number; hair?: number[]; complexion?: number[] }
export function campusOutfit(source: T.BufferGeometry, id: number, index: number, outfit?: Outfit) {
  let variants = cache.get(source)
  if (!variants) cache.set(source, (variants = []))
  const slot = Math.floor(Math.abs(index) / 4) % 6
  if (!outfit && variants[slot]) return variants[slot]
  const g = new T.BufferGeometry()
  g.setIndex(source.index)
  g.attributes = { ...source.attributes }
  const { position: p, normal: n } = source.attributes
  const pattern = tailoring[id]
  const ratio = (target: number, original: number) => {
    const a = new T.Color(target),
      b = new T.Color(original)
    return a.setRGB(a.r / b.r, a.g / b.g, a.b / b.b)
  }
  const palette = [
    new T.Color(0xffffff),
    ratio(outfit?.shirt ?? pattern[slot + 2], pattern[0]),
    ratio(denim[(slot + id) % 6], pattern[1]),
    ratio(boots[(slot * 5 + id) % 6], 0x834e39),
  ]
  let mask = masks.get(source)
  if (!mask) masks.set(source, (mask = garmentMask(source)))
  const profile = features(source, id, mask)
  g.setAttribute('finish', profile.finish)
  g.morphAttributes.position = [profile.blink]
  g.morphTargetsRelative = true
  // The packed portrait albedos were photographed under different light.
  // Correct each exposure independently, preserving eye and hair islands.
  const eyeLine = [1.651, 1.578, 1.65, 1.577][id]
  const skinExposure = [0.68, 0.63, 1.04, 0.66][id]
  const shade = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) {
    const part = mask[i],
      y = p.getY(i),
      color = palette[part]
    if (source.attributes.color.getY(i) < 0.999) {
      const x = Math.abs(p.getX(i)),
        z = p.getZ(i)
      const underChin = Math.exp(-(((y - eyeLine + 0.108) / 0.035) ** 2) - (x / 0.069) ** 4)
      const brow =
        Math.exp(-(((y - eyeLine) / 0.018) ** 2) - ((x - 0.032) / 0.024) ** 2) *
        T.MathUtils.smoothstep(z, 0.012, 0.062)
      const scale = skinExposure * (1 - 0.28 * underChin - 0.13 * brow)
      const tone = outfit?.complexion
      shade[3 * i] = scale * (tone?.[0] ?? 1)
      shade[3 * i + 1] = scale * 0.948 * (tone?.[1] ?? 1)
      shade[3 * i + 2] = scale * 0.923 * (tone?.[2] ?? 1)
      continue
    }
    if (outfit?.hair && part === 0 && y > eyeLine - .21 &&
        !(source.attributes.uv.getX(i) < .5 && source.attributes.uv.getY(i) > .75)) {
      shade.set(outfit.hair, 3 * i)
      continue
    }
    // Fabric below the arms and along the waistband receives less skylight.
    const occlusion =
      part === 0
        ? 1
        : (0.91 + 0.09 * n.getY(i)) *
          (part === 3
            ? 0.58 + 0.42 * T.MathUtils.smoothstep(y, 0, 0.08)
            : 1 - 0.21 * Math.exp(-(((y - [1.01, 0.93, 0.91, 0.85][id]) / 0.069) ** 2)))
    shade[3 * i] = color.r * occlusion
    shade[3 * i + 1] = color.g * occlusion
    shade[3 * i + 2] = color.b * occlusion
  }
  g.setAttribute('color', new T.BufferAttribute(shade, 3))
  if (!outfit) variants[slot] = g
  return g
}

const bags = new Map<number, T.Group>()
const canvas = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.81 })
export function schoolBag(model: T.Object3D) {
  const chest = model.getObjectByName('chest')
  const id = model.getObjectByProperty('isSkinnedMesh', true)?.userData.campusId
  if (!chest || id === undefined) return
  if (!bags.has(id)) {
    const [top, back, front, width, tone] = [
      [1.524, 0.143, 0.102, 0.119, 0x344357],
      [1.443, 0.113, 0.121, 0.103, 0x514235],
      [1.516, 0.127, 0.121, 0.119, 0x282932],
      [1.476, 0.121, 0.116, 0.109, 0x863734],
    ][id]
    const group = new T.Group()
    const kit = parts(group, canvas)
    const black = 0x212227,
      leather = 0x925c3c
    const z = -back - 0.07,
      y = top - 0.246
    kit.box(tone, 0, y, z, 0.322, 0.445, 0.179, 0.069)
    kit.box(black, 0, y - 0.168, z, 0.325, 0.12, 0.184, 0.043)
    kit.box(tone, 0, y - 0.087, z - 0.094, 0.277, 0.189, 0.085, 0.033)
    kit.box(black, 0, y - 0.042, z - 0.137, 0.235, 0.008, 0.004)
    kit.box(leather, 0.088, y - 0.056, z - 0.141, 0.012, 0.038, 0.005)
    kit.box(leather, 0, y + 0.095, z - 0.09, 0.047, 0.048, 0.005, 0.002)
    for (const k of [-1, 1]) {
      kit.box(black, k * 0.008, y + 0.095, z - 0.093, 0.004, 0.018, 0.002)
      const path = new T.CatmullRomCurve3(
        [
          [width, y + 0.102, z],
          [width, top - 0.034, -back],
          [width, top, -0.04],
          [width, top - 0.039, id === 3 ? 0.032 : 0.046],
          [width, top - 0.159, front - 0.004],
          [width + 0.011, top - 0.23, front - 0.004],
          [width + 0.047, top - 0.3, 0.074],
          [width + 0.052, top - 0.354, -0.034],
          [0.133, y - 0.15, z],
        ].map(([x, y, z]) => new T.Vector3(k * x, y, z)),
      )
      // Flatten the tubular section across the shoulder into a padded strap.
      const strap = new T.TubeGeometry(path, 24, 0.009, 8)
      const p = strap.attributes.position
      for (let i = 0; i < p.count; i++) {
        const center = path.getPointAt(Math.floor(i / 9) / 24)
        p.setX(i, center.x + (p.getX(i) - center.x) * 2.76)
      }
      strap.computeVertexNormals()
      kit.add(strap, black)
      kit.box(0x54575a, k * (width + 0.006), top - 0.215, front + 0.004, 0.052, 0.024, 0.009, 0.003)
    }
    kit.done()
    model.updateMatrixWorld(true)
    group.applyMatrix4(chest.matrixWorld.clone().invert().multiply(model.matrixWorld))
    bags.set(id, group)
  }
  chest.add(bags.get(id)!.clone())
}
// The campus heads have separate eyelash and eyeball UV islands. Follow
// the upper lashes with the lid, leaving the eyeball itself stationary.
const profiles = new WeakMap<T.BufferGeometry, { blink: T.BufferAttribute; finish: T.BufferAttribute }>()
const fabrics = new WeakMap<T.Material, T.MeshStandardNodeMaterial>()
export function campusFabric(original: T.MeshStandardMaterial) {
  let mat = fabrics.get(original)
  if (mat) return mat
  mat = new T.MeshStandardNodeMaterial({
    name: original.name,
    map: original.map,
    side: original.side,
    alphaTest: original.alphaTest,
    vertexColors: true,
    roughness: 0.84,
  })
  mat.roughnessNode = attribute('finish', 'float')
  fabrics.set(original, mat)
  return mat
}
function features(source: T.BufferGeometry, id: number, mask: Uint8Array) {
  let profile = profiles.get(source)
  if (profile) return profile
  const { position: p, color: c, uv } = source.attributes
  const blink = new Float32Array(3 * p.count),
    finish = new Float32Array(p.count)
  const [cx, cy] = [
    [0.032, 1.6505],
    [0.031, 1.5776],
    [0.031, 1.6502],
    [0.0324, 1.5774],
  ][id]
  for (let i = 0; i < p.count; i++) {
    const skin = c.getY(i) < 0.999
    const eye = uv.getX(i) < 0.5 && uv.getY(i) > 0.75
    const part = mask[i]
    finish[i] =
      part === 3
        ? 0.52
        : part === 2
          ? 0.94
          : part === 1
            ? [0.86, 0.78, 0.91, 0.66][id]
            : skin
              ? 0.56
              : eye
                ? 0.29
                : 0.49
    if ((!skin && !eye) || p.getZ(i) < 0.069) continue
    const u = (Math.abs(p.getX(i)) - cx) / 0.015,
      v = (p.getY(i) - cy) / 0.011
    if (Math.abs(u) > 1.15 || Math.abs(v) > 1.1) continue
    const fall = Math.exp(-(u ** 4)) * T.MathUtils.smoothstep(1.1 - Math.abs(v), 0, 0.64)
    if (eye && p.getZ(i) < 0.081) continue
    blink[i * 3 + 1] = (-0.0019 - v * 0.011) * fall
    blink[i * 3 + 2] = 0.003 * fall
  }
  profile = { blink: new T.BufferAttribute(blink, 3), finish: new T.BufferAttribute(finish, 1) }
  profiles.set(source, profile)
  return profile
}
