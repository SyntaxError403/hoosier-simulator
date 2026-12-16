import * as T from 'three/webgpu'
import {
  attribute,
  cos,
  float,
  mix,
  positionGeometry,
  sin,
  smoothstep,
  texture,
  transformNormalToView,
  uniform,
  varying,
  vec3,
} from 'three/tsl'
import { randomSource } from './site'

/** Local coordinates in metres. Supply the same height function and inclusion
 * test as the ground mesh. A zero stripe width gives a natural unstriped lawn. */
export type Turf = {
  y: number | ((x: number, z: number) => number)
  contains: (x: number, z: number) => boolean
  painted?: (x: number, z: number) => boolean
  stripeWidth?: number
  color?: number
  cut?: number
  seed?: number
}

const defaultGreen = 0x507531
const chalk = 0xe4e3c7
const pi = Math.PI

// A repeatable swatch of cut tips, shadows in the thatch, and field-scale
// variations in moisture. The two frequency bands use separate mip levels.
// Headless construction and a one-megabyte footprint keep it usable on mobile.
let sample: T.DataTexture | undefined
function swatch() {
  if (sample) return sample
  const n = 512,
    mask = n - 1
  const random = randomSource(861041)
  const data = new Uint8Array(n * n * 4)
  const channel = new Float32Array(n * n)
  const index = (x: number, y: number) => (x & mask) + (y & mask) * n
  const addNoise = (freq: number, power: number) => {
    const field = Float32Array.from({ length: freq * freq }, () => random() * 2 - 1)
    const at = (x: number, y: number) => field[(x % freq) + (y % freq) * freq]
    for (let y = 0; y < n; y++) {
      const v = (y * freq) / n,
        b = v | 0
      const fy = (v - b) ** 2 * (3 - 2 * (v - b))
      for (let x = 0; x < n; x++) {
        const u = (x * freq) / n,
          a = u | 0
        const fx = (u - a) ** 2 * (3 - 2 * (u - a))
        const lo = at(a, b) * (1 - fx) + at(a + 1, b) * fx
        const hi = at(a, b + 1) * (1 - fx) + at(a + 1, b + 1) * fx
        channel[index(x, y)] += power * (lo * (1 - fy) + hi * fy)
      }
    }
  }
  addNoise(4, 69)
  addNoise(9, 47)
  addNoise(23, 35)
  addNoise(63, 28)
  for (let k = 0; k < channel.length; k++) {
    data[k * 4 + 1] = Math.max(0, Math.min(255, 128 + channel[k]))
    data[k * 4 + 3] = 255
    channel[k] = 95 + random() * 38
  }
  // Each short stroke includes its own dark contact and a tapering highlight.
  for (let j = 0; j < 32400; j++) {
    const x = random() * n,
      y = random() * n,
      theta = random() * 2 * pi
    const dx = Math.cos(theta),
      dy = Math.sin(theta)
    const length = 3 + ((random() * 9) | 0),
      arc = random() * 3 - 1.5
    const light = 68 + random() * 110
    for (let i = 0; i < length; i++) {
      const t = i / length,
        bend = arc * t * t
      const u = Math.floor(x + dx * i + dy * bend),
        v = Math.floor(y + dy * i - dx * bend)
      channel[index(u + 2, v + 1)] *= 0.729
      channel[index(u + 1, v)] = 0.36 * channel[index(u + 1, v)] + 0.64 * (light + t * 79)
      channel[index(u, v)] = light + t * 77
    }
  }
  for (let k = 0; k < channel.length; k++) data[k * 4] = Math.max(0, Math.min(255, channel[k]))
  sample = new T.DataTexture(data, n, n, T.RGBAFormat)
  sample.wrapS = sample.wrapT = T.RepeatWrapping
  sample.magFilter = T.LinearFilter
  sample.minFilter = T.LinearMipmapLinearFilter
  sample.generateMipmaps = true
  sample.anisotropy = 8
  sample.needsUpdate = true
  return sample
}

// Lambert shading keeps the broad sun reflection off the playing surface.
// Local coordinates keep the mowing direction locked to a rotated pitch.
export function turfMaterial(style: Pick<Turf, 'color' | 'stripeWidth'> = {}, paint?: T.Node<'float'>) {
  const mat = new T.MeshLambertNodeMaterial()
  const p = positionGeometry.xz,
    tile = swatch()
  const blades = texture(tile, p.div(1.173)).r
  const thatch = texture(tile, p.yx.div(4.531))
  const moss = texture(tile, p.div(28.361)).g
  const stripe = style.stripeWidth
    ? sin(p.y.mul(pi / style.stripeWidth))
        .mul(9)
        .clamp(-1, 1)
        .mul(0.117)
        .add(1)
    : float(1)
  const brightness = blades.mul(0.787).add(thatch.r.mul(0.265)).add(0.464)
  const shade = moss.mul(0.437).add(thatch.g.mul(0.286)).add(0.639)
  const base = new T.Color(style.color ?? defaultGreen),
    white = new T.Color(chalk)
  const green = vec3(base.r, base.g, base.b).mul(stripe).mul(shade)
  const turf = green.mul(brightness).mul(vec3(moss.mul(0.175).add(0.911), 1, moss.mul(-0.26).add(1.13)))
  mat.colorNode = paint
    ? mix(turf, vec3(white.r, white.g, white.b).mul(brightness.mul(0.266).add(0.714)), paint)
    : turf
  return mat
}

type Tier = { size: number; steps: number; from: number; to: number; leaves: number; bent: boolean }

// Every clump has a different yaw, scale and hue. The near mesh has a
// broad, shaded base, a knee with slight twist and a narrow overhanging tip.
function clump(tier: Tier) {
  const points: number[] = [],
    shades: number[] = [],
    indices: number[] = []
  for (let j = 0; j < tier.leaves; j++) {
    const t = j * 2.39996,
      c = Math.cos(t),
      s = Math.sin(t)
    const h = 0.842 + 0.151 * Math.sin(j * 3.769)
    const bend = 0.286 + 0.335 * (0.5 + 0.5 * Math.cos(j * 1.279))
    const distance = 0.147 + (j / tier.leaves) * 0.244
    const w = tier.bent ? 0.102 : 0.164
    const start = points.length / 3
    function vertex(side: number, offset: number, lift: number, shade: number) {
      const d = distance + offset * bend
      points.push(d * c - side * w * s, lift * h, d * s + side * w * c)
      shades.push(shade)
    }
    vertex(-1, 0, -0.075, 0.294)
    vertex(1, 0, -0.075, 0.411)
    if (tier.bent) {
      vertex(-0.584, 0.262, 0.605, 1.035)
      vertex(0.827, 0.262, 0.605, 1.131)
      vertex(0.447, 1, 1, 1.749)
      indices.push(
        start,
        start + 1,
        start + 2,
        start + 2,
        start + 1,
        start + 3,
        start + 2,
        start + 3,
        start + 4,
      )
    } else {
      vertex(0.464, 0.877, 0.976, 1.881)
      indices.push(start, start + 1, start + 2)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setAttribute('cutShade', new T.Float32BufferAttribute(shades, 1))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}
function foliage(tier: Tier, eye: T.Vector3) {
  const root = attribute('grassRoot', 'vec4'),
    dye = attribute('grassColor', 'vec4')
  const mat = new T.MeshLambertNodeMaterial()
  const distance = root.xyz.sub(uniform(eye)).length()
  const growth = smoothstep(tier.from, tier.to, distance).oneMinus()
  const pos = positionGeometry.mul(root.w).mul(growth)
  const c = cos(dye.w),
    s = sin(dye.w)
  mat.positionNode = root.xyz.add(vec3(pos.x.mul(c).sub(pos.z.mul(s)), pos.y, pos.z.mul(c).add(pos.x.mul(s))))
  mat.colorNode = varying(dye.rgb.mul(attribute('cutShade', 'float')))
  // Thin leaves scatter light through both faces. A shared sky-facing normal
  // avoids bright flashes as the camera passes the edge of a ribbon.
  mat.normalNode = transformNormalToView(vec3(0, 1, 0)).normalize()
  mat.side = T.DoubleSide
  return mat
}

function cover(parent: T.Object3D, style: Turf, tier: Tier, eye: T.Vector3) {
  const { size, steps } = tier
  const root = new T.Group()
  root.name = tier.bent ? 'Curved foreground turf' : 'Short turf tips'
  parent.add(root)
  const base = clump(tier),
    mat = foliage(tier, eye)
  const green = new T.Color(style.color ?? defaultGreen)
  const white = new T.Color(chalk)
  const stripe = style.stripeWidth ?? 0
  const height = style.cut ?? 0.058
  function make() {
    const g = new T.InstancedBufferGeometry()
    g.index = base.index
    g.attributes = { ...base.attributes }
    const data = new T.InstancedInterleavedBuffer(new Float32Array(steps * steps * 8), 8)
    g.setAttribute('grassRoot', new T.InterleavedBufferAttribute(data, 4, 0))
    g.setAttribute('grassColor', new T.InterleavedBufferAttribute(data, 4, 4))
    g.boundingSphere = new T.Sphere()
    g.instanceCount = 0
    const mesh = new T.Mesh(g, mat)
    mesh.receiveShadow = true
    mesh.visible = false
    root.add(mesh)
    return { mesh, data }
  }
  type Batch = ReturnType<typeof make>
  const visible = new Map<number, Batch>()
  const cache: Batch[] = []
  const spacing = size / steps
  function fill(batch: Batch, i: number, j: number) {
    const { data, mesh } = batch
    const seed =
      (Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ Math.imul(steps, 83492791) ^ (style.seed ?? 451)) >>> 0
    const random = randomSource(seed)
    let k = 0,
      low = Infinity,
      high = -Infinity
    for (let row = 0; row < steps; row++) {
      for (let col = 0; col < steps; col++) {
        const x = i * size + (col + random()) * spacing,
          z = j * size + (row + random()) * spacing
        if (!style.contains(x, z)) continue
        const y = typeof style.y === 'number' ? style.y : style.y(x, z)
        low = Math.min(low, y)
        high = Math.max(high, y)
        const ink = style.painted?.(x, z)
        const lane = stripe ? Math.min(1, Math.max(-1, Math.sin((z * pi) / stripe) * 9)) : 0
        const color = ink ? white : green
        const variation = ink ? 0.869 + random() * 0.171 : (0.776 + random() * 0.494) * (1 + 0.117 * lane)
        const warm = ink ? 0 : random() - 0.427
        const d = data.array
        d[k++] = x
        d[k++] = y - 0.001
        d[k++] = z
        d[k++] = height * (0.715 + random() * 0.599) * (ink ? 0.866 : 1)
        d[k++] = color.r * variation * (1 + 0.441 * warm)
        d[k++] = color.g * variation
        d[k++] = color.b * variation * (1 - 0.369 * warm)
        d[k++] = random() * 2 * pi
      }
    }
    const g = mesh.geometry
    g.instanceCount = k / 8
    mesh.visible = k > 0
    if (!k) return
    // Explicit bounds for the shader-translated blades allow ordinary
    // frustum culling of entire batches behind the player.
    g.boundingSphere!.center.set((i + 0.5) * size, (high + low) / 2, (j + 0.5) * size)
    g.boundingSphere!.radius = Math.hypot(size * Math.SQRT1_2, (high - low) / 2) + height * 2
    data.needsUpdate = true
  }
  let lastI = Infinity,
    lastJ = Infinity
  // Only refill the entering row/column. Reuse its buffers on teleports too.
  const reach = Math.ceil(tier.to / size)
  function update() {
    const i = Math.floor(eye.x / size),
      j = Math.floor(eye.z / size)
    if (lastI === i && lastJ === j) return
    lastI = i
    lastJ = j
    const needed = new Set<number>()
    for (let u = -reach; u <= reach; u++)
      for (let v = -reach; v <= reach; v++) {
        const dx = Math.max(0, Math.abs(u) - 1),
          dz = Math.max(0, Math.abs(v) - 1)
        if ((dx * dx + dz * dz) * size * size > tier.to * tier.to) continue
        needed.add(i + u + 65536 * (j + v))
      }
    for (const [key, batch] of visible)
      if (!needed.has(key)) {
        batch.mesh.visible = false
        cache.push(batch)
        visible.delete(key)
      }
    for (const key of needed)
      if (!visible.has(key)) {
        const batch = cache.pop() ?? make(),
          row = Math.round(key / 65536)
        fill(batch, key - row * 65536, row)
        visible.set(key, batch)
      }
  }
  return update
}

/** Attach to the same local frame as the surface and tick with the active camera.
 * All coordinates and masks use that frame. Outside the mask no leaves are drawn. */
export function turfBlades(parent: T.Object3D, style: Turf) {
  const eye = new T.Vector3()
  const small = typeof window !== 'undefined' && window.innerWidth < 750
  const near = cover(
    parent,
    style,
    { size: 2.8, steps: small ? 31 : 46, from: 4.72, to: 7.16, leaves: 6, bent: true },
    eye,
  )
  const far = cover(
    parent,
    style,
    { size: 4, steps: small ? 21 : 32, from: 9.45, to: 14.4, leaves: 5, bent: false },
    eye,
  )
  return (camera?: T.Camera) => {
    if (!camera) return
    camera.getWorldPosition(eye)
    parent.worldToLocal(eye)
    near()
    far()
  }
}
