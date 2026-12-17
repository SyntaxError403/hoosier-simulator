import * as T from 'three/webgpu'
import { footway, width } from './paths'
import { level, walkable } from './site'
import { walkLift, type MapData, type Road } from './world'

type Placement = { x: number; z: number; yaw: number }
const dummy = new T.Object3D()
const offset = new T.Matrix4()

function put(mesh: T.InstancedMesh, placements: Placement[], local: T.Vector3, scale: T.Vector3) {
  for (const [i, p] of placements.entries()) {
    dummy.position.set(p.x, level(p.x, p.z) + walkLift(p.x, p.z), p.z)
    dummy.rotation.set(0, p.yaw, 0)
    dummy.scale.copy(scale)
    dummy.updateMatrix()
    offset.makeTranslation(local.x, local.y, local.z)
    offset.premultiply(dummy.matrix)
    mesh.setMatrixAt(i, offset)
  }
  mesh.instanceMatrix.needsUpdate = true
  mesh.computeBoundingSphere()
}

function batch(
  parent: T.Group,
  geometry: T.BufferGeometry,
  material: T.Material,
  placements: Placement[],
  local = new T.Vector3(),
  scale = new T.Vector3(1, 1, 1),
) {
  if (!placements.length) return
  const tiles = new Map<string, Placement[]>()
  for (const p of placements) {
    const key = `${Math.floor(p.x / 224)},${Math.floor(p.z / 224)}`
    let tile = tiles.get(key)
    if (!tile) tiles.set(key, (tile = []))
    tile.push(p)
  }
  for (const [key, tile] of tiles) {
    const mesh = new T.InstancedMesh(geometry, material, tile.length)
    mesh.name = `Street detail ${key}`
    mesh.castShadow = false
    mesh.receiveShadow = false
    put(mesh, tile, local, scale)
    parent.add(mesh)
  }
}

function sidewalkPoint(x: number, z: number, nx: number, nz: number, half: number, extra: number) {
  // Road centre-lines sit inside the carriageway. Probe outward to the mapped
  // footway and reject lawns, private courts and building footprints.
  for (const d of [half + extra, half + extra + 0.7, half + extra + 1.5, half + extra + 2.2]) {
    const px = x + nx * d,
      pz = z + nz * d
    if (walkable(px, pz)) return { x: px, z: pz }
  }
}

function along(roads: Road[], spacing: number, callback: (road: Road, x: number, z: number, dx: number, dz: number) => void) {
  for (const road of roads) {
    if (footway(road.type) || road.p.length < 2) continue
    let until = spacing * 0.37
    for (let i = 1; i < road.p.length; i++) {
      const [ax, az] = road.p[i - 1], [bx, bz] = road.p[i]
      const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz)
      if (len < 0.01) continue
      let distance = until
      while (distance <= len) {
        const f = distance / len
        callback(road, ax + dx * f, az + dz * f, dx / len, dz / len)
        distance += spacing
      }
      until = distance - len
    }
  }
}

function stopTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  const octagon = (inset: number) => {
    const left = inset, top = inset, right = 256 - inset, bottom = 256 - inset, cut = (256 - inset * 2) * 0.293
    ctx.beginPath()
    ctx.moveTo(left + cut, top)
    ctx.lineTo(right - cut, top)
    ctx.lineTo(right, top + cut)
    ctx.lineTo(right, bottom - cut)
    ctx.lineTo(right - cut, bottom)
    ctx.lineTo(left + cut, bottom)
    ctx.lineTo(left, bottom - cut)
    ctx.lineTo(left, top + cut)
    ctx.closePath()
  }
  ctx.fillStyle = '#fff8e9'
  octagon(7)
  ctx.fill()
  ctx.fillStyle = '#b7202e'
  octagon(17)
  ctx.fill()
  ctx.fillStyle = '#fffdf4'
  ctx.font = '900 69px Arial'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('STOP', 128, 131)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function intersections(roads: Road[]) {
  const nodes = new Map<string, { x: number; z: number; half: number; dirs: [number, number][] }>()
  for (const road of roads) {
    if (footway(road.type) || road.p.length < 2) continue
    for (let i = 0; i < road.p.length; i++) {
      const [x, z] = road.p[i]
      const key = `${Math.round(x * 2)},${Math.round(z * 2)}`
      let node = nodes.get(key)
      if (!node) nodes.set(key, (node = { x, z, half: width(road) * 0.5, dirs: [] }))
      else node.half = Math.max(node.half, width(road) * 0.5)
      for (const j of [i - 1, i + 1]) {
        if (j < 0 || j >= road.p.length) continue
        const dx = road.p[j][0] - x, dz = road.p[j][1] - z, d = Math.hypot(dx, dz)
        if (d > 0.2) node.dirs.push([dx / d, dz / d])
      }
    }
  }
  return [...nodes.values()].filter((node) => {
    if (node.dirs.length < 3) return false
    const unique: [number, number][] = []
    for (const dir of node.dirs) if (!unique.some((v) => v[0] * dir[0] + v[1] * dir[1] > 0.94)) unique.push(dir)
    return unique.length >= 3
  })
}

export function streetProps(scene: T.Scene, data: MapData) {
  const group = new T.Group()
  group.name = 'Mapped street furniture'
  scene.add(group)
  const lamps: Placement[] = [], bins: Placement[] = [], stops: Placement[] = []
  const seenLamp = new Set<string>(), seenBin = new Set<string>(), seenStop = new Set<string>()
  along(data.roads, 43, (road, x, z, dx, dz) => {
    const half = width(road) * 0.5
    for (const side of [-1, 1]) {
      const nx = -dz * side, nz = dx * side
      const point = sidewalkPoint(x, z, nx, nz, half, 2.15)
      if (!point) continue
      const key = `${Math.round(point.x / 4)},${Math.round(point.z / 4)}`
      if (!seenLamp.has(key)) {
        seenLamp.add(key)
        lamps.push({ ...point, yaw: Math.atan2(dx * side, dz * side) })
      }
      if ((Math.floor((x + z) / 41) & 1) === (side > 0 ? 1 : 0)) {
        const bin = sidewalkPoint(x, z, nx, nz, half, 1.18)
        if (bin) {
          const binKey = `${Math.round(bin.x / 5)},${Math.round(bin.z / 5)}`
          if (!seenBin.has(binKey)) {
            seenBin.add(binKey)
            bins.push({ ...bin, yaw: Math.atan2(dx, dz) })
          }
        }
      }
    }
  })

  for (const node of intersections(data.roads)) {
    const dir = node.dirs[0]
    const nx = -dir[1], nz = dir[0]
    for (const side of [-1, 1]) {
      const point = sidewalkPoint(node.x, node.z, nx * side, nz * side, node.half, 0.55)
      if (!point) continue
      const key = `${Math.round(point.x)},${Math.round(point.z)}`
      if (seenStop.has(key)) continue
      seenStop.add(key)
      stops.push({ ...point, yaw: Math.atan2(dir[0], dir[1]) + Math.PI })
      break
    }
  }

  const black = new T.MeshStandardMaterial({ color: 0x292d2d, roughness: 0.49, metalness: 0.61 })
  const galvanized = new T.MeshStandardMaterial({ color: 0x6b716f, roughness: 0.42, metalness: 0.68 })
  const globe = new T.MeshStandardMaterial({ color: 0xfff4d9, emissive: 0xffdca1, emissiveIntensity: 0.14, roughness: 0.28 })
  const lampPole = new T.CylinderGeometry(0.042, 0.079, 4.95, 12, 2)
  const lampBase = new T.CylinderGeometry(0.18, 0.235, 0.24, 16)
  const collar = new T.CylinderGeometry(0.104, 0.12, 0.15, 14)
  const arm = new T.TubeGeometry(new T.CatmullRomCurve3([
    new T.Vector3(0, 0, 0), new T.Vector3(0.36, 0, 0), new T.Vector3(0.56, 0.08, 0), new T.Vector3(0.67, 0.26, 0),
  ]), 8, 0.045, 8, false)
  const shade = new T.CylinderGeometry(0.17, 0.21, 0.14, 16)
  const glass = new T.SphereGeometry(0.135, 12, 10)
  batch(group, lampPole, black, lamps, new T.Vector3(0, 2.59, 0))
  batch(group, lampBase, black, lamps, new T.Vector3(0, 0.12, 0))
  batch(group, collar, black, lamps, new T.Vector3(0, 4.95, 0))
  batch(group, arm, black, lamps, new T.Vector3(0, 4.98, 0))
  batch(group, shade, black, lamps, new T.Vector3(0.67, 5.15, 0), new T.Vector3(1, 0.65, 1))
  batch(group, glass, globe, lamps, new T.Vector3(0.67, 5.04, 0), new T.Vector3(0.8, 0.78, 0.8))

  const canBody = new T.CylinderGeometry(0.27, 0.235, 0.78, 20, 1)
  const canLid = new T.CylinderGeometry(0.3, 0.27, 0.075, 20)
  const canBand = new T.CylinderGeometry(0.281, 0.281, 0.065, 20)
  const binDark = new T.MeshStandardMaterial({ color: 0x25302e, roughness: 0.68, metalness: 0.21 })
  batch(group, canBody, galvanized, bins, new T.Vector3(0, 0.42, 0))
  batch(group, canLid, black, bins, new T.Vector3(0, 0.84, 0))
  batch(group, canBand, binDark, bins, new T.Vector3(0, 0.63, 0))

  const signMaterial = new T.MeshStandardMaterial({ map: stopTexture(), roughness: 0.69, metalness: 0.03, side: T.DoubleSide, transparent: true, alphaTest: 0.45 })
  const postGeo = new T.CylinderGeometry(0.035, 0.055, 2.7, 10)
  const signGeo = new T.PlaneGeometry(0.55, 0.55)
  batch(group, postGeo, galvanized, stops, new T.Vector3(0, 1.35, 0))
  batch(group, signGeo, signMaterial, stops, new T.Vector3(0, 2.25, 0.02), new T.Vector3(1, 1, 1))
  // Tiny amber reflector stud and a narrow border give the octagon a visible
  // edge at normal roaming distances without adding point lights.
  const reflector = new T.SphereGeometry(0.035, 8, 6)
  batch(group, reflector, new T.MeshBasicMaterial({ color: 0xffcc59 }), stops, new T.Vector3(0.215, 2.02, 0.04))

  return { lamps: lamps.length, bins: bins.length, stops: stops.length }
}
