import { phone } from './resources'
import * as T from 'three/webgpu'
import { footway, roadDistance, width } from './paths'
import { level, walkable } from './site'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { paved } from './surfaces'
import { cell, districts, unit, walkLift, type MapData, type Road } from './world'

type Placement = { x: number; z: number; yaw: number }
const clusterSize = 448
const dummy = new T.Object3D()
const offset = new T.Vector3()

function put(mesh: T.InstancedMesh, placements: Placement[], local: T.Vector3) {
  for (const [i, p] of placements.entries()) {
    dummy.position.set(p.x, level(p.x, p.z) + walkLift(p.x, p.z), p.z)
    dummy.rotation.set(0, p.yaw, 0)

    dummy.position.add(offset.copy(local).applyQuaternion(dummy.quaternion))
    dummy.updateMatrix()
    mesh.setMatrixAt(i, dummy.matrix)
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
) {
  if (!placements.length) return
  const tiles = new Map<string, Placement[]>()
  for (const p of placements) {
    const key = `${Math.floor(p.x / clusterSize)},${Math.floor(p.z / clusterSize)}`
    let tile = tiles.get(key)
    if (!tile) tiles.set(key, (tile = []))
    tile.push(p)
  }
  for (const [key, tile] of tiles) {
    const mesh = new T.InstancedMesh(geometry, material, tile.length)
    mesh.name = `Street detail ${key}`
    mesh.castShadow = false
    mesh.receiveShadow = false
    put(mesh, tile, local)
    parent.add(mesh)
  }
}

// A walking player may cross a road or a parking aisle. Street furniture
// belongs on the verge or a walk, outside the entire intersection.
function curbClear(x:number,z:number) {
  const d = districts.get(cell(x,z))
  if (!d || !walkable(x,z)) return false
  if (d.roads.some(r=>!footway(r.type) && roadDistance(x,z,r)<.55)) return false
  const u=x-unit*Math.floor(x/unit),v=z-unit*Math.floor(z/unit)
  if (d.surface && (paved(d.surface,u,v,1,3)||paved(d.surface,u,v,4,5)))return false
  if (x > -373 && x < -283 && z > 56 && z < 100) return false
  return true
}
function sidewalkPoint(x: number, z: number, nx: number, nz: number, half: number, extra: number) {
  // Road centre-lines sit inside the carriageway. Probe outward to the mapped
  // footway and reject lawns, private courts and building footprints.
  for (const d of [half + extra, half + extra + 0.7, half + extra + 1.5, half + extra + 2.2]) {
    const px = x + nx * d,
      pz = z + nz * d
    // Keep alley fixtures off the fenced Kirkwood deck.
    if (px > -133.8 && px < -114.9 && pz > 39.3 && pz < 52.25) continue
    if (px > -376 && px < -285 && pz > 95 && pz < 106) continue
    if (curbClear(px, pz)) return { x: px, z: pz }
  }
}

function curbsideStopPoint(
  x: number,
  z: number,
  nx: number,
  nz: number,
  ux: number,
  uz: number,
  half: number,
  roads: Road[],
) {
  // Walkability alone includes the carriageway. A perpendicular search from
  // the junction center can land in the crossing street, so move back along
  // the approach and outward onto the actual mapped sidewalk corner.
  for (const setback of [2.5, 4, 6, 8])
    for (const extra of [0.55, 1.1, 1.8, 2.7, 3.8]) {
      const px = x - ux * setback + nx * (half + extra)
      const pz = z - uz * setback + nz * (half + extra)
      if (!curbClear(px, pz)) continue
      // Keep the entire post/sign assembly on the pedestrian side of the
      // curb. A narrow buffer allowed the sign to visually sit in Kirkwood's
      // wide carriageway near the intersection, so require a clear sidewalk
      // margin beyond every mapped road edge. If no curbside point qualifies,
      // omit that sign rather than placing it in traffic.
      if (roads.some((road) => !footway(road.type) && roadDistance(px, pz, road) < 2.0)) continue
      return { x: px, z: pz }
    }
}

function along(roads: Road[], spacing: number, callback: (road: Road, x: number, z: number, dx: number, dz: number) => void) {
  for (const road of roads) {
    if (footway(road.type) || road.type === 'service' || road.p.length < 2) continue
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

export function streetProps(scene: T.Scene, data: MapData, plaza: T.Vector3[]) {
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
        lamps.push({ ...point, yaw: Math.atan2(nz, -nx) })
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

  // The city's asphalt polygon includes the Fourth Street tree lawn.
  // Use the restored verge, keeping both driveway mouths free.
  for (const x of [-370.7,-350.4,-327.6,-290.8]) {
    const z = 102.8
    if (!walkable(x,z)) continue
    lamps.push({x,z,yaw:-Math.PI/2})
    if(x===-350.4 || x===-290.8)bins.push({x:x+1.3,z,yaw:0})
  }

  // Stop-sign controls are surveyed per road vertex. Signals (kind 2) and
  // uncontrolled intersections must not acquire invented stop signs.
  for (const [roadIndex, , controls] of data.links ?? []) {
    const road = data.roads[roadIndex]
    if (!road || footway(road.type) || road.p.length < 2) continue
    for (const [index, kind] of controls) {
      if (kind !== 1 || !road.p[index]) continue
      const [x, z] = road.p[index]
      const before = road.p[Math.max(0, index - 1)]
      const after = road.p[Math.min(road.p.length - 1, index + 1)]
      const dx = after[0] - before[0], dz = after[1] - before[1], len = Math.hypot(dx, dz)
      if (len < 0.01) continue
      const ux = dx / len, uz = dz / len, nx = -uz, nz = ux
      for (const side of [-1, 1]) {
        const point = curbsideStopPoint(x, z, nx * side, nz * side, ux, uz, width(road) * 0.5, data.roads)
        if (!point) continue
        const key = `${Math.round(point.x)},${Math.round(point.z)}`
        if (seenStop.has(key)) break
        seenStop.add(key)
        stops.push({ ...point, yaw: Math.atan2(ux, uz) + Math.PI })
        break
      }
    }
  }

  const black = new T.MeshStandardMaterial({ color: 0x292d2d, roughness: 0.49, metalness: 0.61 })
  const galvanized = new T.MeshStandardMaterial({ color: 0x6b716f, roughness: 0.42, metalness: 0.68 })
  const globe = new T.MeshStandardMaterial({ color: 0xfff4d9, emissive: 0xffdca1, emissiveIntensity: 0.14, roughness: 0.28 })
  // Build the metalwork in metres around one pivot. Scale geometry only,
  // never the offset from the post to a light's mount.
  const arm = new T.TubeGeometry(new T.CatmullRomCurve3([
    new T.Vector3(0, 4.77, 0), new T.Vector3(.23, 5.04, 0),
    new T.Vector3(.53, 5.14, 0), new T.Vector3(.82, 5.05, 0),
    new T.Vector3(.88, 4.89, 0),
  ]), 12, .039, 8, false)
  const fixture = mergeGeometries([
    new T.CylinderGeometry(.045,.08,4.84,12).translate(0,2.49,0),
    new T.CylinderGeometry(.145,.218,.36,16).translate(0,.09,0),
    new T.CylinderGeometry(.158,.16,.055,16).translate(0,.28,0),
    new T.CylinderGeometry(.084,.109,.14,14).translate(0,4.84,0),
    new T.SphereGeometry(.078,12,8).translate(0,4.937,0),
    // Stepped collars and cast foot flange, sharing the post instance.
    new T.CylinderGeometry(.228,.242,.062,16).translate(0,.047,0),
    new T.CylinderGeometry(.124,.15,.12,12).translate(0,.365,0),
    new T.CylinderGeometry(.095,.128,.058,12).translate(0,.444,0),
    new T.CylinderGeometry(.071,.076,.052,12).translate(0,4.46,0),
    arm,
    new T.CylinderGeometry(.068,.093,.127,12).translate(.88,4.862,0),
    new T.CylinderGeometry(.086,.243,.13,20).translate(.88,4.743,0),
    new T.CylinderGeometry(.25,.25,.032,20).translate(.88,4.677,0),
  ])
  fixture.name = 'Cast post, arm and shade'
  const glass = new T.SphereGeometry(.163,16,10).scale(1,1.13,1).translate(.88,4.57,0)
  glass.name = 'Pendant globe'
  batch(group, fixture, black, lamps)
  batch(group, glass, globe, lamps)

  // Recess the liner inside an open rolled rim. Rib and belt geometry
  // share one draw for the entire cluster of bins.
  const canBody = new T.CylinderGeometry(.232,.212,.66,20)
  const canLid = new T.LatheGeometry([
    [.242,-.078],[.287,-.055],[.301,-.02],[.30,.005],[.281,.027],
    [.212,.034],[.19,.018],[.185,-.02],[.193,-.149],
  ].map(([x,y])=>new T.Vector2(x,y)),24)
  const count = phone ? 12 : 20
  const canBand = mergeGeometries([
    new T.CylinderGeometry(.263,.252,.06,20).translate(0,-.56,0),
    new T.CylinderGeometry(.278,.278,.051,20),
    ...Array.from({length:count},(_,i)=>new T.BoxGeometry(.046,.747,.028)
      .translate(0,-.214,.248).rotateY(i*2*Math.PI/count))
  ])
  canBand.name = 'Ribbed cast litter basket'
  const binDark = new T.MeshStandardMaterial({ color: 0x25302e, roughness: 0.68, metalness: 0.21 })
  batch(group, canBody, black, bins, new T.Vector3(0, 0.37, 0))
  batch(group, canLid, black, bins, new T.Vector3(0, 0.84, 0))
  batch(group, canBand, binDark, bins, new T.Vector3(0, 0.63, 0))

  const signMaterial = new T.MeshStandardMaterial({ map: stopTexture(), roughness: 0.69, metalness: 0.03, side: T.FrontSide, transparent: true, alphaTest: 0.45 })
  const postGeo = new T.CylinderGeometry(0.035, 0.055, 2.7, 10)
  const signGeo = new T.PlaneGeometry(0.55, 0.55)
  batch(group, postGeo, galvanized, stops, new T.Vector3(0, 1.35, 0))
  // Use two independently front-facing panels so STOP stays readable from
  // either approach. The sign faces sit clear of the post instead of sharing
  // its centerline, which previously made the pole bisect the lettering.
  const signFaces = stops.map((p) => ({ ...p, yaw: p.yaw + Math.PI }))
  batch(group, signGeo, signMaterial, stops, new T.Vector3(0, 2.25, 0.085))
  batch(group, signGeo, signMaterial, signFaces, new T.Vector3(0, 2.25, 0.085))

  const counts = { lamps: lamps.length, bins: bins.length, stops: stops.length }
  group.userData.streetProps = counts
  const bulbs = lamps.map(({ x, z, yaw }) =>
    new T.Vector3(x + .88 * Math.cos(yaw), level(x,z) + walkLift(x,z) + 4.57, z - .88 * Math.sin(yaw)))
  return lampBloom(group, globe, [...plaza, ...bulbs])
}

// Local lens glow. Depth-tested, camera-facing quads keep the effect behind
// buildings and cost one draw for the nearby lamps, without a screen blur.
function lampBloom(group:T.Group, globe:T.MeshStandardMaterial, bulbs:T.Vector3[]) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const radial = ctx.createRadialGradient(64,64,0,64,64,64)
  for (const [r,a] of [[0,1],[.09,.82],[.18,.38],[.36,.13],[.65,.04],[1,0]])
    radial.addColorStop(r, 'rgba(255,255,255,' + a + ')')
  ctx.fillStyle = radial
  ctx.fillRect(0,0,128,128)
  const glow = new T.MeshBasicMaterial({
    color: 0xffc175, map: new T.CanvasTexture(canvas), transparent: true,
    blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false,
  })
  const halos = new T.InstancedMesh(new T.PlaneGeometry(1,1), glow, bulbs.length)
  halos.name = 'Streetlamp halos'
  halos.frustumCulled = false
  halos.visible = false
  halos.instanceMatrix.setUsage(T.DynamicDrawUsage)
  group.add(halos)
  const quad = new T.Object3D()
  const forward = new T.Vector3()
  const delta = new T.Vector3()
  return (camera:T.PerspectiveCamera, night:number) => {
    globe.emissiveIntensity = .14 + 3.4 * night
    halos.visible = night > .01
    if (!halos.visible) return
    camera.getWorldDirection(forward)
    glow.opacity = night * .82
    quad.quaternion.copy(camera.quaternion)
    halos.count = 0
    for (const bulb of bulbs) {
      delta.subVectors(bulb,camera.position)
      const d2 = delta.lengthSq()
      if (d2 > 175 ** 2 || delta.dot(forward) < .35) continue
      const d = Math.sqrt(d2)
      quad.position.copy(bulb).addScaledVector(delta,-.26/d)
      quad.scale.setScalar((2.55 + .025*d)*(1-T.MathUtils.smoothstep(d,95,175)))
      quad.updateMatrix()
      halos.setMatrixAt(halos.count++,quad.matrix)
    }
    halos.instanceMatrix.needsUpdate = true
  }
}
