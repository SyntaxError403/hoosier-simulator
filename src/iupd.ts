import * as T from 'three/webgpu'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// IU Police livery fitted to a traffic car's own geometry: a roof lightbar
// and IUPD door lettering. Built in the source mesh's coordinates
// so each overlay shares the car's instance transform.
export const policeWhite = 0xf5f5f2

// After IU photos of IUPD Ford Police Interceptor Utilities: white body,
// crimson "INDIANA UNIVERSITY" with a black keyline along the doors, a big
// black POLICE beneath, a grey badge and black unit number on the fender.
// frontLeft: whether the car's nose sits at the left of this side's decal.
function sideDecal(frontLeft: boolean, unit: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 512
  const ctx = canvas.getContext('2d')!
  const at = (x: number) => (frontLeft ? x : 2048 - x)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  ctx.font = 'bold 128px "Helvetica Neue", Helvetica, Arial, sans-serif'
  ctx.lineWidth = 16
  ctx.strokeStyle = '#121214'
  ctx.strokeText('INDIANA UNIVERSITY', at(1180), 150, 1500)
  ctx.fillStyle = '#c8102e'
  ctx.fillText('INDIANA UNIVERSITY', at(1180), 150, 1500)
  ctx.font = 'italic bold 230px "Helvetica Neue", Helvetica, Arial, sans-serif'
  ctx.lineWidth = 14
  ctx.strokeStyle = '#121214'
  ctx.fillStyle = '#1a1b1f'
  ctx.fillText('POLICE', at(1260), 360, 1250)
  ctx.strokeText('POLICE', at(1260), 360, 1250)
  // Fender badge and unit number.
  ctx.save()
  ctx.translate(at(285), 250)
  ctx.fillStyle = '#9fa3aa'
  ctx.beginPath()
  ctx.moveTo(0, -110)
  ctx.quadraticCurveTo(95, -105, 92, -20)
  ctx.quadraticCurveTo(85, 80, 0, 118)
  ctx.quadraticCurveTo(-85, 80, -92, -20)
  ctx.quadraticCurveTo(-95, -105, 0, -110)
  ctx.fill()
  ctx.strokeStyle = '#6d7178'
  ctx.lineWidth = 7
  ctx.stroke()
  ctx.fillStyle = '#6d7178'
  ctx.beginPath()
  ctx.arc(0, 5, 34, 0, Math.PI * 2)
  ctx.fill()
  ctx.font = 'bold 30px Helvetica, Arial, sans-serif'
  ctx.fillText('POLICE', 0, -62)
  ctx.fillText('IU', 0, 76)
  ctx.restore()
  ctx.fillStyle = '#121214'
  ctx.font = 'bold 120px "Helvetica Neue", Helvetica, Arial, sans-serif'
  ctx.fillText(unit, at(90), 330)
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
  // Door skin at belt height, ignoring the mirrors, and the roof crown.
  let side = 0,
    roof = box.min.y
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) - c.x,
      y = pos.getY(i),
      z = pos.getZ(i) - c.z
    const h = (y - box.min.y) / size.y
    if (Math.abs(z) < size.z * 0.12 && h > 0.3 && h < 0.5) side = Math.max(side, Math.abs(x))
    if (Math.abs(x) < size.x * 0.12 && Math.abs(z) < size.z * 0.12) roof = Math.max(roof, y)
  }
  if (!side) side = size.x * 0.46

  const group = new T.Group()
  group.name = 'IUPD livery'
  group.matrixAutoUpdate = false
  const bar = mergeGeometries([
    colored(new T.BoxGeometry(1.3, 0.06, 0.26).translate(0, 0.035, 0), 0x1d1f24),
    colored(new T.BoxGeometry(0.54, 0.065, 0.22).translate(-0.33, 0.09, 0), 0xd2152b),
    colored(new T.BoxGeometry(0.54, 0.065, 0.22).translate(0.33, 0.09, 0), 0x1745d6),
    colored(new T.BoxGeometry(0.04, 0.07, 0.225).translate(0, 0.09, 0), 0xd9dadc),
  ])!
  bar.scale(unit_, unit_, unit_).translate(c.x, roof - 0.01 * unit_, c.z + size.z * 0.02)
  const lights = new T.Mesh(
    bar,
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, emissive: 0x222222 }),
  )
  group.add(lights)

  const long = size.z * 0.8,
    tall = long / 4
  for (const s of [-1, 1]) {
    // Nose at +z. On the +x face the image runs nose → tail, on −x the reverse.
    const skin = new T.MeshStandardMaterial({
      map: sideDecal(s > 0, unit),
      transparent: true,
      alphaTest: 0.04,
      roughness: 0.45,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    })
    const plane = new T.PlaneGeometry(long, tall).rotateY((s * Math.PI) / 2)
    plane.translate(c.x + s * (side + 0.012 * unit_), box.min.y + size.y * 0.45, c.z + size.z * 0.02)
    group.add(new T.Mesh(plane, skin))
  }
  group.traverse((o) => {
    if (o instanceof T.Mesh) {
      o.frustumCulled = false
      o.receiveShadow = true
    }
  })
  return group
}
