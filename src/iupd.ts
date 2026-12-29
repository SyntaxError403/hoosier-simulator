import * as T from 'three/webgpu'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// IU Police livery fitted to a traffic car's own geometry: a roof lightbar
// and IUPD door lettering. Built in the source mesh's coordinates
// so each overlay shares the car's instance transform.
export const policeWhite = 0xf5f5f2

// After IU photos of IUPD Ford Police Interceptor Utilities: white body,
// crimson "INDIANA UNIVERSITY" with a black keyline along the doors, a big
// black POLICE beneath, a shield and unit number on the front door.
// frontLeft: whether the car's nose sits at the left of this side's decal.
function sideDecal(frontLeft: boolean, unit: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 336
  const ctx = canvas.getContext('2d')!
  const at = (x: number) => (frontLeft ? x : 1024 - x)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  ctx.font = '900 94px Helvetica, Arial, sans-serif'
  ctx.lineWidth = 12
  ctx.strokeStyle = '#17161c'
  ctx.strokeText('INDIANA UNIVERSITY', 512, 65, 980)
  ctx.fillStyle = '#ba1231'
  ctx.fillText('INDIANA UNIVERSITY', 512, 65, 980)
  ctx.font = 'italic 900 206px Helvetica, Arial, sans-serif'
  ctx.lineWidth = 8
  ctx.fillStyle = ctx.strokeStyle = '#11131a'
  ctx.fillText('POLICE', at(625), 231, 705)
  ctx.strokeText('POLICE', at(625), 231, 705)
  ctx.save()
  ctx.translate(at(143), 220)
  ctx.scale(0.83, 0.82)
  ctx.fillStyle = '#304058'
  ctx.beginPath()
  ctx.moveTo(0, -110)
  ctx.quadraticCurveTo(95, -105, 92, -20)
  ctx.quadraticCurveTo(85, 80, 0, 118)
  ctx.quadraticCurveTo(-85, 80, -92, -20)
  ctx.quadraticCurveTo(-95, -105, 0, -110)
  ctx.fill()
  ctx.strokeStyle = '#e2c484'
  ctx.lineWidth = 7
  ctx.stroke()
  ctx.fillStyle = '#e2c484'
  ctx.beginPath()
  ctx.arc(0, 5, 34, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#22304a'
  ctx.font = 'bold 39px Helvetica, Arial, sans-serif'
  ctx.fillText('IU', 0, 8)
  ctx.fillStyle = '#fff6d9'
  ctx.font = 'bold 30px Helvetica, Arial, sans-serif'
  ctx.fillText('POLICE', 0, -62)
  ctx.fillText(unit, 0, 76)
  ctx.restore()
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

function colored(g: T.BufferGeometry, c: number) {
  g = g.index ? g.toNonIndexed() : g
  const n = g.attributes.position.count,
    rgb = new Float32Array(n * 3),
    color = new T.Color(c)
  for (let i = 0; i < n; i++) color.toArray(rgb, i * 3)
  return g.setAttribute('color', new T.BufferAttribute(rgb, 3))
}

export function policeKit(geo: T.BufferGeometry, metres: number, unit: string) {
  geo.computeBoundingBox()
  const box = geo.boundingBox!,
    c = box.getCenter(new T.Vector3()),
    size = box.getSize(new T.Vector3())
  const unit_ = size.z / metres
  const pos = geo.attributes.position
  const roof = box.max.y
  const group = new T.Group()
  group.name = 'IUPD livery'
  group.matrixAutoUpdate = false
  const parts = [colored(new T.BoxGeometry(1.36, 0.036, 0.306).translate(0, 0.055, 0), 0x141821)]
  for (const sign of [-1, 1]) {
    parts.push(colored(new T.BoxGeometry(0.1, 0.12, 0.18).translate(0.51 * sign, -0.018, 0), 0x20232c))
    for (let k = 0; k < 5; k++)
      parts.push(
        colored(
          new T.BoxGeometry(0.124, 0.073, 0.283).translate((k + 0.5) * 0.133 * sign, 0.11, 0),
          k === 1 ? 0xdde6ec : sign > 0 ? 0x1255da : 0xc41320,
        ),
      )
  }
  parts.push(colored(new T.BoxGeometry(1.34, 0.009, 0.29).translate(0, 0.15, 0), 0x49515a))
  const bar = mergeGeometries(parts)!
  bar.scale(unit_, unit_, unit_).translate(c.x, roof, c.z + 0.13 * unit_)
  group.add(
    new T.Mesh(bar, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.24 })),
  )

  // Project onto the actual SUV door triangles. Keep the transparent margin
  // in the atlas so clamped UVs cannot smear along the rest of the panel.
  const index = geo.index,
    normal = geo.attributes.normal
  for (const side of [-1, 1]) {
    const points: number[] = [],
      normals: number[] = [],
      uv: number[] = []
    for (let i = 0; i < (index?.count ?? pos.count); i += 3) {
      const ids = [i, i + 1, i + 2].map((j) => (index ? index.getX(j) : j))
      if (ids.some((j) => side * (pos.getX(j) - c.x) < 0.72 * unit_)) continue
      const zs = ids.map((j) => (pos.getZ(j) - c.z) / unit_)
      const ys = ids.map((j) => (pos.getY(j) - box.min.y) / unit_)
      if (
        Math.max(...zs) < -0.91 ||
        Math.min(...zs) > 0.89 ||
        Math.max(...ys) < 0.53 ||
        Math.min(...ys) > 1.12
      )
        continue
      ids.forEach((j, t) => {
        points.push(pos.getX(j) + side * 0.003 * unit_, pos.getY(j), pos.getZ(j))
        normals.push(normal.getX(j), normal.getY(j), normal.getZ(j))
        uv.push(0.5 - (side * (zs[t] - 0.018)) / 1.61, (ys[t] - 0.53) / 0.59)
      })
    }
    const surface = new T.BufferGeometry()
    surface.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    surface.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
    surface.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    const skin = new T.MeshStandardMaterial({
      map: sideDecal(side > 0, unit),
      alphaTest: 0.35,
      roughness: 0.46,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
    group.add(new T.Mesh(surface, skin))
  }
  group.traverse((o) => {
    if (o instanceof T.Mesh) {
      o.frustumCulled = false
      o.receiveShadow = true
    }
  })
  return group
}
