import { distantCity } from './distantCity'
import { millLots, millTrees } from './millSite'
import { fourthLots } from './fourthParking'
import { fourthShell } from './fourthSites'
import { specialWall } from './streetData'
import { mortonBuilding,mortonWall,fountainSquare, streetSigns, streetWall, variant } from './frontage'
import { shopWall } from './shopSites'
import { phone } from './resources'
import { courtAt } from './tennisSite'
import { parties } from './eventSites'
import { sidewalks } from './sidewalk'
import { turfBlades } from './turf'
import { paintSurface } from './surfaces'
import * as T from 'three/webgpu'
import { texture, positionWorld, mix, vec3, normalMap } from 'three/tsl'
import { m } from './builder'
import { field, inside, level, randomSource, clamp, smooth } from './site'
import { unit, districts, type District, type Poly } from './world'
import { width, footway, freeVerge } from './paths'
import { vegetation, spray } from './canopy'
import { tilePlanner, tileQueue, type Chunk } from './stream'

// Split the ground and context scenery into blocks. One small lane mask per block
// blends the same high-resolution surface maps used on the measured crossing.
const nearMill=(x:number,z:number)=>x< -800&&x+unit> -938&&z< -565&&z+unit> -694
function byFourthLots(x:number,z:number){
  return x < -281 && x + unit > -384 && z < 115 && z + unit > 56
}
function laneMask(x: number, z: number, d?: District) {
  const canvas = document.createElement('canvas')
  const atTenth = x + unit > 621 && x < 804 && z + unit > -579 && z < -560
  const copyLot = x < -119 && x + unit > -140 && z < -574 && z + unit > -600
  const jordanLot = x < 926 && x + unit > 890 && z < 292 && z + unit > 256
  const precise = nearMill(x,z) || byFourthLots(x,z) || atTenth || copyLot || jordanLot || (x >= 0 && x < 224 && Math.abs(z) <= 112)
  const size = precise ? (phone ? 768 : 1536) : (phone ? 384 : 512)
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, size, size)
  ctx.scale(size / unit, size / unit)
  ctx.translate(-x, -z)
  ctx.lineJoin = ctx.lineCap = 'round'
  function trace(p: Poly) {
    ctx.beginPath()
    ctx.moveTo(p[0][0], p[0][1])
    for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1])
  }
  function stroke(w: number, c: string) {
    ctx.strokeStyle = c
    ctx.lineWidth = w
    ctx.stroke()
  }
  if (d) {
    for (const p of d.fields) {
      trace(p)
      ctx.fillStyle = '#081a00'
      ctx.fill()
      stroke(0.18, '#0f0')
    }
    if (d.surface) paintSurface(ctx, d.surface, x, z)
    else
      for (const r of d.roads) {
        trace(r.p)
        stroke(width(r), footway(r.type) ? '#00fa00' : '#f00000')
      }
    for (const p of d.water) {
      trace(p)
      ctx.fillStyle = '#0000ff'
      ctx.fill()
    }
  }
  // Fill the narrow gaps between the city sidewalk edges and the storefronts.
  if (x < -551 && x + unit > -770 && z < 12 && z + unit > -15) {
    ctx.fillStyle = '#00ef00'
    ctx.fillRect(-769.59, -14.5, 41.9, 4.93)
    ctx.fillRect(-566.85, 8.48, 14.28, 3.14)
  }
  if(x < -590 && x+unit > -660 && z < -167 && z+unit > -315){
    ctx.fillStyle='#de0000'
    ctx.fillRect(-657,-276.7,40.3,22.81)
    ctx.fillStyle='#00ef00'
    for (const [u,v,w,h] of [[-616.6,-314,3.7,37],[-639.8,-214.1,22.76,6.4],[-618,-209,4.7,41.2],[-597.62,-208.19,6,40.34],
      [-597.51,-258.9,6.45,26.9],[-597.51,-233.56,26,3.63],[-630,-273,4.9,14.4],[-655,-260.21,29.96,2.82]])
      ctx.fillRect(u,v,w,h)
    ctx.fillStyle='#ffff00'
    for(let i=0;i<5;i++)ctx.fillRect(-625.09,-272.15+i*3.15,5.6,.14)
  }
  // Hardscape within the shop parcels. Keep the alley open to Fourth Street.
  if (x < -147 && x+unit > -221 && z < 209 && z+unit > 170) {
    ctx.fillStyle='#ef0000'
    ctx.fillRect(-220.5,185.4,73.1,22.5)
    ctx.fillStyle='#00ef00'
    ctx.fillRect(-220.5,184.9,73.1,3.83)
    ctx.fillStyle='#ffff00'
    for(let i=0;i<=24;i++) for(const start of [188.8,199.8])
      ctx.fillRect(-219.9+i*2.98,start,.092,4.65)
  }
  if (copyLot) {
    ctx.fillStyle = '#ef0000'
    ctx.fillRect(-139.9, -599, 19.3, 23.9)
    ctx.fillStyle = '#00ef00'
    ctx.fillRect(-134.2, -587, 13.6, 1.36)
    ctx.fillStyle = '#ffff00'
    for (let i = 0; i < 6; i++) ctx.fillRect(-135.2 + i * 2.84, -585.6, .115, 5.25)
  }
  if (jordanLot) {
    ctx.fillStyle = '#ef0000'
    ctx.fillRect(892.3, 258, 21.6, 32.6)
    ctx.fillStyle = '#00ef00'
    ctx.fillRect(911.7, 258, 2.1, 32.6)
    ctx.fillRect(891.7, 288.6, 22.1, 2.1)
    ctx.fillStyle = '#ffff00'
    for (let i = 0; i < 11; i++) ctx.fillRect(906.55, 258.65 + i * 2.92, 5.14, .11)
    for (let i = 0; i < 6; i++) ctx.fillRect(893.15 + i * 2.66, 283.7, .11, 4.9)
  }
  if (x < -659 && x + unit > -710 && z < 165 && z + unit > 118) {
    ctx.fillStyle = '#ef0000'
    ctx.fillRect(-674, 140.8, 14.7, 24.1)
    ctx.fillStyle = '#00ef00'
    ctx.fillRect(-709.8, 121.8, 8.6, 15.7)
    ctx.fillRect(-703, 118.9, 29, 3.4)
  }
  if (x < 976 && x + unit > 895 && z < 258 && z + unit > 219) {
    ctx.fillStyle = '#00ef00'
    ctx.fillRect(930.4, 253.9, 44.78, 3.34)
    ctx.beginPath()
    ctx.arc(904, 227, 7.33, 0, 2 * Math.PI)
    ctx.fill()
  }
  // Align the continuations with the hand-laid plaza paving.
  ctx.fillStyle = '#f00000'
  ctx.fillRect(-171, -4.4, 138, 8.8)
  ctx.fillRect(-33, -79, 10, 158)
  ctx.fillStyle = '#00df00'
  ctx.fillRect(-199, -10.8, 61, 6.4)
  ctx.fillRect(-199, 4.4, 61, 6.4)
  // Concrete of Fine Arts Plaza, its drives and the rear lane at Dunnkirk.
  if (!d?.surface) {
    ctx.fillStyle = '#00ec00'
    ctx.fillRect(649, -249, 20, 66)
    ctx.fillRect(624, -220.6, 84, 8.6)
    ctx.beginPath()
    ctx.ellipse(658.95, -216.34, 12.55, 14.59, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillRect(691, -236, 16, 39)
    ctx.fillStyle = '#ec0000'
    for (const [x0, z0, w, d] of [
      [625, -252, 66, 7.4],
      [625, -187, 66, 7.4],
      [625, -252, 7.9, 72],
      [685, -252, 7.5, 72],
      [-189, 35.28, 43.6, 6.85],
    ])
      ctx.fillRect(x0, z0, w, d)
  }
  ctx.fillStyle = '#ec0000'
  ctx.fillRect(-189, 35.28, 43.6, 6.85)
  if (x + unit > 621 && x < 804 && z + unit > -674 && z < -541) {
    ctx.fillStyle = '#ffff00'
    for (let i = 0; i < 11; i++) {
      ctx.fillRect(647.66 + 1.052 * i, -577.6, 0.51, 2.86)
      ctx.fillRect(641.32, -572.62 + 1.074 * i, 3.18, 0.519)
      ctx.fillRect(657.84, -572.62 + 1.074 * i, 3.15, 0.519)
      ctx.fillRect(758.4, -572.6 + 1.055 * i, 3.39, 0.519)
    }
    ctx.fillRect(646.96, -579, 5.64, 0.433)
    ctx.fillRect(639.8, -566.5, 0.395, 5.1)
    ctx.fillRect(662.13, -572.69, 0.395, 5.37)
    for (const delta of [-0.145, 0.145]) {
      ctx.fillStyle = '#ff9c00'
      ctx.fillRect(652.9 + delta, -664, 0.11, 84.62)
      ctx.fillRect(662.72, -566.8 + delta, 74.42, 0.094)
      ctx.fillRect(613, -566.8 + delta, 26.2, 0.094)
    }
  }
  if (byFourthLots(x,z)) fourthLots(ctx)
  if (nearMill(x,z)) millLots(ctx)
  let pixels: Uint8ClampedArray | undefined = ctx.getImageData(0, 0, size, size).data
  return {
    canvas,
    releasePixels() { pixels = undefined },
    clear: (u: number, v: number) => {
      if (!pixels) return false
      const a = clamp(Math.floor(((u - x) * size) / unit), 0, size - 1),
        b = clamp(Math.floor(((v - z) * size) / unit), 0, size - 1),
        i = 4 * (b * size + a)
      return !(pixels[i] + pixels[i + 1] + pixels[i + 2])
    },
  }
}
function terrain(x: number, z: number, canvas: HTMLCanvasElement) {
  const mask = new T.CanvasTexture(canvas)
  mask.anisotropy = 4
  const mat = new T.MeshStandardNodeMaterial()
  const lane = texture(mask),
    at = positionWorld.xz
  const grass = texture(m.lawn.map!, at.div(3.8)).rgb.mul(vec3(0.225, 0.53, 0.147))
  const road = texture(m.street.map!, at.div(6.5)).rgb.mul(0.52)
  const oldCrescent = x >= 0 && x < 224 && Math.abs(z) <= 112
  const walk = oldCrescent
    ? texture(m.brick.map!, at.div(2.53))
        .rgb.mul(vec3(m.brick.color.r, m.brick.color.g, m.brick.color.b))
        .mul(0.91)
    : texture(m.paving.map!, at.div(9.6)).rgb.mul(vec3(1.1, 1.24, 1.38))
  mat.colorNode = mix(mix(mix(grass, road, lane.r), walk, lane.g), vec3(0.038, 0.145, 0.165), lane.b)
  if (nearMill(x,z) || byFourthLots(x,z) || (x + unit > 621 && x < 804 && z + unit > -674 && z < -541)) {
    const paint = lane.g.sub(0.16).mul(2.42).clamp().mul(lane.r.sub(0.86).mul(7.2).clamp())
    mat.colorNode = mix(
      mat.colorNode.rgb,
      mix(vec3(0.74, 0.48, 0.071), vec3(0.79, 0.784, 0.744), lane.g.sub(0.62).mul(6).clamp()),
      paint,
    )
  }
  mat.normalNode = normalMap(
    mix(
      texture(m.lawn.normalMap!, at.div(3.8)),
      oldCrescent
        ? mix(texture(m.street.normalMap!, at.div(5.4)), texture(m.brick.normalMap!, at.div(2.53)), lane.g)
        : mix(texture(m.street.normalMap!, at.div(5.4)), texture(m.paving.normalMap!, at.div(9.6)), lane.g),
      lane.r.add(lane.g).clamp(),
    ).xyz,
  )
  mat.roughness = 1
  mat.envMapIntensity = 0.74
  const n = oldCrescent ? 112 : 56,
    g = new T.PlaneGeometry(unit, unit, n, n).rotateX(-Math.PI / 2).translate(x + unit * 0.5, 0, z + unit * 0.5)
  const a = g.attributes.position
  for (let i = 0; i < a.count; i++) {
    const u = a.getX(i),
      v = a.getZ(i)
    const lower = (xx: number, zz: number, w: number, h: number) =>
      1 - smooth(Math.max(Math.abs(u - xx) - w, Math.abs(v - zz) - h) / 3)
    const sink = Math.max(
      lower(-91.4, -0.85, 58.6, 11.95),
      lower(-28, 0, 9, 75),
      lower(2, 0, 25, 16),

      lower(field[0], field[1], 35, 68),
      lower(field[0], field[1] + 140.5, 14.2, 16.3),
    )
    a.setY(i, level(u, v) - 0.015 - sink * 0.105)
  }
  g.computeVertexNormals()
  const mesh = new T.Mesh(g, mat)
  mesh.receiveShadow = true
  return {
    mesh,
    dispose() {
      mask.dispose()
      mat.dispose()
      g.dispose()
    },
  }
}
function masonryMaps() {
  // Two families of windows in one shared atlas. Upper row is stone trim
  // with divided lights. Lower row includes metal mullions and a vestibule.
  const cv = document.createElement('canvas')
  cv.width = cv.height = 1024
  const c = cv.getContext('2d')!
  const fill = (color: string, x: number, y: number, w: number, h: number) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  for (let slot = 0; slot < 8; slot++) {
    c.save()
    c.translate((slot % 4) * 256, slot >= 4 ? 512 : 0)
    const metal = slot >= 4,
      k = slot % 4
    fill(metal ? '#1e2426' : '#635e54', 0, 0, 256, 512)
    fill(metal ? '#626362' : k === 3 ? '#482a1d' : '#c8bfae', 5, 5, 246, 497)
    fill('#191e1e', 15, 15, 226, 479)
    const columns = metal && k === 0 ? 3 : 2
    const rows = metal ? 2 : 4
    for (let i = 0; i < columns; i++)
      for (let j = 0; j < rows; j++) {
        const w = 215 / columns,
          h = 467 / rows
        const x = 24 + i * w,
          y = 24 + j * h
        const sky = c.createLinearGradient(x, y, x + 16, y + h)
        sky.addColorStop(0, ['#688597', '#566b76', '#859899', '#41545a'][k])
        sky.addColorStop(1, ['#293e45', '#243331', '#233634', '#142222'][k])
        c.fillStyle = sky
        c.fillRect(x, y, w - 7, h - 8)
        if (k === 1) for (let u = 0; u < h * 0.74; u += 8) fill('#c7beb188', x, y + u, w - 7, 3)
        if (k === 2 && i === 0) fill('#d4d1c160', x, y, w * 0.46, h - 8)
        if (k === 3 && j === rows - 1) fill(metal ? '#4f5757' : '#573c2a', x, y + h - 76, w - 7, 69)
        fill('#1827296b', x, y, w - 7, 8)
        fill('#dee4db60', x, y + h - 7, w - 7, 2)
      }
    if (k === 3) {
      fill('#151b1b', 16, 74, 224, 12)
      fill('#171516', 19, 385, 218, 21)
      for (const x of [104, 144]) fill('#c7ab74', x, 234, 8, 98)
    }
    c.restore()
  }
  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 8
  function wall(from: typeof m.rough) {
    return new T.MeshStandardMaterial({
      map: from.map,
      normalMap: from.normalMap,
      color: from.color,
      vertexColors: true,
      roughness: 0.9,
      side: T.DoubleSide,
    })
  }
  return [
    wall(m.rough),
    wall(m.red),
    wall(m.stone),
    new T.MeshStandardMaterial({
      map: tex,
      roughness: 0.27,
      metalness: 0.25,
      side: T.DoubleSide,
      vertexColors: true,
    }),
    // Neutral material with a per-building slate, metal or membrane tint.
    new T.MeshStandardMaterial({
      map: m.stone.map,
      normalMap: m.stone.normalMap,
      roughness: 0.86,
      vertexColors: true,
      side: T.DoubleSide,
    }),
    new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .72 }),
  ]
}

export class Faces {
  p: number[] = []
  uv: number[] = []
  color: number[] = []
  pigment = new T.Color()
  // Keep hard normals across distinct faces while sharing the diagonal
  // inside each planar quad. This removes two vertices per facade panel.
  indices: number[] = []
  private corner(q: number[], tone: number) {
    const { r, g, b } = this.pigment
    this.p.push(q[0], q[1], q[2])
    this.uv.push(q[3], q[4])
    this.color.push(tone * r, tone * g, tone * b)
  }
  triangle(a: number[], b: number[], c: number[], tone: number) {
    const i = this.p.length / 3
    this.corner(a, tone)
    this.corner(b, tone)
    this.corner(c, tone)
    this.indices.push(i, i + 1, i + 2)
  }
  quad(a: number[], b: number[], c: number[], d: number[], tone: number) {
    const i = this.p.length / 3
    this.triangle(a, b, c, tone)
    this.corner(d, tone)
    this.indices.push(i + 2, i + 3, i)
  }
  mesh(mat: T.Material) {
    const g = new T.BufferGeometry()
    for (const [name, data, size] of [
      ['position', this.p, 3],
      ['uv', this.uv, 2],
      ['color', this.color, 3],
    ] as const)
      g.setAttribute(name, new T.Float32BufferAttribute(data, size))
    g.setIndex(this.indices)
    g.computeVertexNormals()
    const obj = new T.Mesh(g, mat)
    obj.receiveShadow = obj.castShadow = true
    return obj
  }
}

// ArcGIS, city and OSM rings can arrive with different winding and repeated
// closing vertices. Normalize once so the visible wall face points out into
// the street or *into* its courtyard. The source also drives map and collision,
// so never reverse those original arrays in place.
function contour(p: Poly, courtyard = false) {
  const ring: T.Vector2[] = []
  for (const [x, z] of p) {
    const last = ring.at(-1)
    if (Number.isFinite(x) && Number.isFinite(z) && (!last || last.x !== x || last.y !== z))
      ring.push(new T.Vector2(x, z))
  }
  if (ring.length > 1 && ring[0].equals(ring[ring.length - 1])) ring.pop()
  if (ring.length < 3) return []
  const signed = T.ShapeUtils.area(ring)
  if (Math.abs(signed) < 0.005) return []
  if (signed > 0 !== courtyard) ring.reverse()
  return ring
}

function* blocks(group: T.Group, d: District, materials: T.Material[], rng: () => number) {
  const sets = materials.map(() => new Faces())
  const [stone, brick, trim, windows, roof, wood] = sets
  const panels = new Faces()
  const signs = streetSigns(d.blocks, panels)
  let work = 0
  const batches: T.Mesh[] = []
  for (const b of d.blocks) {
    const exterior = contour(b.p)
    if (!exterior.length) continue
    const holes = (b.holes || []).map((p) => contour(p, true)).filter((p) => p.length)
    const rings = [exterior, ...holes]
    const area = -rings.reduce((sum, ring) => sum + T.ShapeUtils.area(ring), 0)
    if (area <= 0) continue

    if (b.name === "Johnson's Creamery Smokestack") {
      // Shortened to 60 ft in 2022. Keep the surveyed circular outline
      // and draw a tapered, banded chimney with a recessed opening.
      const center = exterior.reduce((a,v) => a.add(v), new T.Vector2()).divideScalar(exterior.length)
      const base = level(center.x,center.y)
      brick.pigment.setHex(0xd2a190)
      wood.pigment.setHex(0x3b3330)
      const pt = (v:T.Vector2, y:number, u:number, scale = 1) => {
        const r=(1-y*.009)*scale
        return [center.x+(v.x-center.x)*r,base+y,center.y+(v.y-center.y)*r,u,y/3.6]
      }
      for(let j=0; j<exterior.length; j++){
        const a=exterior[j], b=exterior[(j+1)%exterior.length]
        const u=3*j/exterior.length, v=3*(j+1)/exterior.length
        brick.quad(pt(a,-.48,u),pt(b,-.48,v),pt(b,18.29,v),pt(a,18.29,u),.92)
        for(let h=.8;h<18.3;h+=1.3)
          wood.quad(pt(a,h,u,1.016),pt(b,h,v,1.016),pt(b,h+.087,v,1.016),pt(a,h+.087,u,1.016),1)
        brick.quad(pt(a,18.29,u),pt(b,18.29,v),pt(b,18.29,v,.79),pt(a,18.29,u,.79),.98)
        wood.quad(pt(a,18.29,u,.79),pt(b,18.29,v,.79),pt(b,16,v,.79),pt(a,16,u,.79),.53)
        wood.triangle(pt(a,16,u,.79),pt(b,16,v,.79),pt(center,16,u),.28)
      }
      continue
    }
    const morton = mortonBuilding(b.p[0])
    const fourth = fourthShell(b.p)
    const front = b.front
    const seed = variant(b)
    const kind = front?.[2]
    const campus = !!b.code || b.type === 'university' || b.type === 'college' ||
      (b.source === 'iu' && (kind === undefined || kind === 3))
    const dwelling = /^(apartments|house|residential|detached|dormitory|terrace|semidetached_house)$/.test(
      b.type,
    )
    const utility = kind === 0 || area < 38 || /^(shed|garage|garages|carport|roof|utility|storage_tank)$/.test(b.type)
    const levels = b.floors && b.floors > 0 && Number.isFinite(b.floors) ? Math.max(1, Math.round(b.floors)) : 0
    const step = dwelling ? 3.12 : campus ? 3.94 : 3.53
    // A recorded metric height wins. Otherwise use recorded levels; estimate
    // just the remaining unmeasured buildings from use and floor plate.
    const height =
      b.h && b.h > 0 && Number.isFinite(b.h)
        ? b.h
        : levels
          ? levels * step + 0.48
          : utility
            ? 3.24
            : area > 600
              ? 11 + Math.floor(rng() * 3) * 3.8
              : area > 210
                ? 8.1
                : 5.2
    const terrainSamples = exterior.map((p) => level(p.x, p.y)).sort((a, b) => a - b)
    const ground = terrainSamples[Math.floor(terrainSamples.length / 2)]
    const low = terrainSamples[0] - 0.9
    const top = fourth ? level(fourth.x,fourth.z)+fourth.eave : ground + height
    const floors = levels || Math.max(1, Math.round(height / step))
    const style = rng()
    const modern =
      !utility &&
      (floors >= 6 || /hospital|office|commercial|industrial/.test(b.type) || (area > 450 && style > 0.72))
    const limestone = kind===1 ? seed%4===0 : campus ? !dwelling && style < 0.86 : exterior[0].x > 0 && area > 640
    const facade = morton ? (['horizons','north','workshop'].includes(morton)?stone:brick):limestone ? stone : brick
    const tint = (limestone ? .89 : .79) + .34 * rng()
    const palette = kind===1 && limestone ? [0xe9e1c4,0xe5eceb,0xc1cfda,0xcbd4ca] : limestone
      ? [0xfffaf0, 0xfbf4e5, 0xe5ded5, 0xefe4d8]
      : [0xffebe4, 0xe7c3a9, 0xd6c1b7, 0xf6ddd1]
    facade.pigment.setHex(palette[Math.floor(style * palette.length)])
    if(morton)facade.pigment.setHex(({showers:0xd5ab96,court:0xffedce,village:0xf6bda4,horizons:0xffeaba,north:0xf5dec0,workshop:0x9b9893,solution:0xaa9089})[morton])
    trim.pigment.setHex(modern ? 0xdedfe0 : 0xfbf3df)

    const longest = exterior.reduce(
      (best, p, i) => {
        const span = p.distanceTo(exterior[(i + 1) % exterior.length])
        return span > best.length ? { edge: i, length: span } : best
      },
      { edge: 0, length: 0 },
    )
    // Hip only a verified quadrilateral with near-right angles. All complex
    // buildings retain the surveyed perimeter and their original courtyard cutouts.
    const hip = !fourth &&
      !holes.length &&
      exterior.length === 4 &&
      !modern &&
      floors <= 3 &&
      area < 470 &&
      height > 3.7 &&
      !campus &&
      exterior.every((p, i) => {
        const a = exterior[(i + 1) % 4],
          c = exterior[(i + 3) % 4]
        const product = (a.x - p.x) * (c.x - p.x) + (a.y - p.y) * (c.y - p.y)
        return Math.abs(product) < 0.095 * p.distanceTo(a) * p.distanceTo(c)
      })
    const eave = top - (hip ? Math.min(2.85, (area / longest.length) * 0.293, height * 0.243) : 0)
    const colors = hip
      ? [0x696769, 0x796452, 0x666a6b, 0x625751]
      : modern
        ? [0xc1c2bc, 0xabaca7, 0xb6b6b0, 0xb8b7ae]
        : [0x868181, 0x64696f, 0x999995, 0x8c8682]
    roof.pigment.setHex(colors[Math.floor(rng() * colors.length)])
    const vertex = (p: T.Vector2, y: number) => [p.x, y, p.y, p.x / 4.9, p.y / 4.9]
    if (hip) {
      const pts = exterior.map((_, i) => exterior[(i + longest.edge) % 4])
      const [a, b, c, d] = pts.map((p) => vertex(p, eave))
      const l = pts[0].clone().lerp(pts[3], 0.5)
      const r = pts[1].clone().lerp(pts[2], 0.5)
      const overhang = Math.min(0.388, (0.33 * area) / (longest.length * longest.length))
      const v = vertex(l.clone().lerp(r, overhang), top),
        w = vertex(r.lerp(l, overhang), top)
      roof.quad(a, b, w, v, 0.84)
      roof.triangle(b, c, w, 0.91)
      roof.quad(c, d, v, w, 0.84)
      roof.triangle(d, a, v, 0.91)
    } else {
      // Earcut's indices refer to a single flattened array. Matching that
      // ordering here also handles islands with two or more open courts.
      const flat = holes.length ? rings.flat() : exterior
      const triangles = T.ShapeUtils.triangulateShape(exterior, holes)
      const corners = flat.map((p) => vertex(p, top))
      for (const [i, j, k] of triangles) roof.triangle(corners[k], corners[j], corners[i], 0.935)
    }
    const storey = (eave - ground) / floors
    for (const ring of rings) {
      const court = ring !== exterior
      for (let i = 0; i < ring.length; i++) {
        if (++work >= 56) {
          work = 0
          yield
        }
        const { x, y: z } = ring[i],
          { x: x2, y: z2 } = ring[(i + 1) % ring.length]
        const len = Math.hypot(x2 - x, z2 - z)
        if (len < 0.0001) continue
        const ca = (x2 - x) / len,
          sa = (z2 - z) / len
        function q(a: number, h: number, depth: number, u = a / 3.6, v = h / 3.6) {
          return [x + ca * a - sa * depth, h, z + sa * a + ca * depth, u, v]
        }
        function strip(
          mesh: Faces,
          a: number,
          w: number,
          y: number,
          h: number,
          t: number,
          d: number,
          color: number,
        ) {
          mesh.quad(q(a, y, d), q(a + w, y, d), q(a + w, y + h, d), q(a, y + h, d), color)
          if (t > 0) {
            mesh.quad(q(a, y + h, d), q(a + w, y + h, d), q(a + w, y + h, d - t), q(a, y + h, d - t), color)
            mesh.quad(q(a, y, d), q(a + w, y, d), q(a + w, y, d - t), q(a, y, d - t), color * 0.5)
            for (const end of [a, a + w])
              mesh.quad(q(end, y, d), q(end, y + h, d), q(end, y + h, d - t), q(end, y, d - t), color * 0.79)
          }
        }
        const weather = tint * (court ? 0.819 : 1)
        strip(facade, 0, len, low, eave - low, 0, 0, weather)
        if(morton){
          const eastEnd=morton==='showers'&&sa<-.98
          mortonWall(morton,q,strip,wood,trim,windows,brick,len,ground,eave,level((x+x2)/2,(z+z2)/2),eastEnd||(!court&&i===longest.edge&&morton!=='showers'))
          continue
        }
        if (b.name === 'Fountain Square Mall' && ca < -.99 && z < 13 && len > 5) {
          fountainSquare(q, strip, wood, windows, brick, stone, signs, len, level((x+x2)/2,(z+z2)/2), eave)
          continue
        }
        if (fourth && Math.abs((z+z2)/2-fourth.z)<4.8) continue
        if (b.code === 'BL475') continue
        if (shopWall((x + x2) / 2, (z + z2) / 2)) continue
        if (specialWall(b.name, (x+x2)/2, (z+z2)/2)) continue
        // Preserve short returns in the wall without creating a separate
        // cornice and sill on every few centimetres of a surveyed curve.
        if (len < 0.55) continue
        strip(trim, 0, len, eave - 0.262, 0.262, len > 2.3 ? 0.178 : 0, 0.155, 0.934)
        const isEntry = !court && i === (front?.[0] ?? longest.edge)
        if (len < (isEntry ? 1.5 : 2.3)) continue
        strip(trim, 0, len, low, ground + 0.45 - low, 0, 0.046, 0.641)
        const profile = kind ?? (utility ? 0 : dwelling ? 1 : 3)
        const detail = isEntry && streetWall(q,strip,wood,trim,signs,b,len,ground,eave,profile,seed)
        if (utility || storey < 1.7) {
          if (detail) detail.garage(len/2,level((x+x2)/2,(z+z2)/2))
          continue
        }
        const count = Math.max(1, Math.floor(len / (modern ? 3.67 : 3.334)))
        const bay = len / count
        const entryBay = Math.min(count-1,Math.floor(count * (front?.[1] ?? 50)/100))
        if (modern && len > 8 && floors > 1)
          strip(trim, 0, len, ground + storey - 0.147, 0.176, 0.109, 0.096, 0.876)
        if (!modern && len > 12 && floors > 2)
          for (const pos of [0.084, len - 0.369])
            strip(trim, pos, 0.282, ground + 0.339, eave - ground - 0.65, 0.149, 0.139, 0.973)
        for (let j = 0; j < count; j++) {
          const a = (j + 0.5) * bay
          if (b.name === 'The Tap' && x + ca*a < -761.35 && z + sa*a > -14.6) continue
          const baseWidth = Math.min(bay * (modern ? 0.764 : style < 0.24 ? 0.472 : 0.568), modern ? 2.619 : 1.742)
          const atGrade = level(x + ca * a, z + sa * a)
          for (let k = 0; k < floors; k++) {
            if (++work >= 56) {
              work = 0
              if (trim.p.length > 46080) {
                batches.push(trim.mesh(materials[2]))
                trim.indices = []
                trim.p = []
                trim.uv = []
                trim.color = []
              }
              yield
            }
            const door = isEntry && k === 0 && j === entryBay
            const display = detail && profile===2 && !k && !door
            const w = display ? bay*.91 : door && profile===1 ? Math.min(1.23,baseWidth) : baseWidth
            if (detail && profile===5 && !k && !door && j===0) {
              detail.garage(a,atGrade)
              continue
            }
            const y = door ? atGrade - 0.044 : display ? atGrade+.41 : ground + storey * k + Math.min(0.921, storey * 0.246)
            const h = door
              ? Math.min(profile===1?2.29:2.79, eave - y - 0.486)
              : display ? Math.min(2.54,storey-.72,eave-y-.33)
              : Math.min(2.775, storey * (modern ? 0.604 : 0.628))
            if (h < 0.716 || y + h > eave - 0.205 || (!door && y < atGrade + 0.12)) continue
            const u = (door ? 3 : Math.floor(rng() * 3)) * 0.25 + 0.001
            const v = modern || display ? 0.002 : 0.502
            const p0 = a - w * 0.5,
              p1 = a + w * 0.5
            windows.quad(
              q(p0, y, 0.037, u, v),
              q(p1, y, 0.037, u + 0.248, v),
              q(p1, y + h, 0.037, u + 0.248, v + 0.496),
              q(p0, y + h, 0.037, u, v + 0.496),
              (0.781 + 0.298 * rng()) * (court ? 0.85 : 1),
            )
            if (detail) detail.bay(a,y,w,h,k,door)
            // Shared trim batches are the costliest part of campus tiles.
            // Tall blocks use thin metal heads and continuous sill ribbons.
            if (!door) {
              strip(trim, p0 - 0.086, w + 0.172, y + h, 0.108, 0, 0.074, 0.841)
              strip(
                trim,
                p0 - 0.108,
                w + 0.216,
                y - 0.124,
                0.124,
                modern || k > 4 ? 0 : 0.162,
                modern ? 0.088 : 0.153,
                0.98,
              )
              if (!modern && k < 3 && style < 0.41 && bay > 3.44) {
                strip(trim, a - 0.051, 0.102, y, h, 0, 0.072, 0.86)
              }
            } else {
              for (const t of [p0 - 0.16, p1]) strip(trim, t, 0.16, y, h, 0.237, 0.266, 0.87)
              strip(trim, p0 - 0.32, w + 0.64, y + h, 0.235, 0.53, 0.52, 1.03)
              strip(trim, p0 - 0.48, w + 0.96, y - 0.12, 0.18, 0.36, 0.365, 0.78)
              for (const t of [a - 0.116, a + 0.075]) strip(trim, t, 0.034, y + 1.068, 0.419, 0.09, 0.116, 0.57)
              if (!modern) strip(trim, p0 - 0.391, w + 0.782, y + h + 0.236, 0.107, 0.631, 0.609, 0.97)
            }
          }
        }
      }
    }
  }
  for (let i = 0; i < sets.length; i++) {
    if (!sets[i].p.length) continue
    const mesh = sets[i].mesh(materials[i])
    mesh.userData.solid = i < 2 || i === 4
    batches.push(mesh)
    yield
  }
  const ink=signs.material()
  if (ink) {
    const mesh=panels.mesh(ink)
    mesh.castShadow=false
    mesh.userData.signSheet=signs
    group.add(mesh)
  }
  for (const mesh of batches) group.add(mesh)
}
// A single inexpensive, continuous relief mesh stays under the detailed tiles.
// In a sudden 180° turn or map jump it covers the view immediately, even while
// the newly visible street masks and geometry are still being built.
function backingTerrain(scene: T.Scene) {
  const spacing = 14,
    n = 72
  const g = new T.PlaneGeometry(n * spacing, n * spacing, n, n).rotateX(-Math.PI / 2)
  const material = new T.MeshLambertMaterial({ map: m.lawn.map, color: 0x81b56a })
  const floor = new T.Mesh(g, material)
  floor.name = 'Peripheral ground'
  floor.frustumCulled = false
  floor.raycast = () => {}
  const pos = g.attributes.position as T.BufferAttribute,
    uv = g.attributes.uv as T.BufferAttribute
  pos.setUsage(T.DynamicDrawUsage)
  uv.setUsage(T.DynamicDrawUsage)
  scene.add(floor)
  let cx = Infinity,
    cz = Infinity
  return (x: number, z: number) => {
    if (Math.abs(x - cx) < unit && Math.abs(z - cz) < unit) return
    cx = unit * Math.round(x / unit)
    cz = unit * Math.round(z / unit)
    for (let k = 0; k < pos.count; k++) {
      const u = cx + ((k % (n + 1)) - n / 2) * spacing,
        v = cz + (Math.floor(k / (n + 1)) - n / 2) * spacing
      pos.setXYZ(k, u, level(u, v) - 1.7, v)
      uv.setXY(k, u / 3.8, v / 3.8)
    }
    pos.needsUpdate = uv.needsUpdate = true
    g.computeBoundingSphere()
  }
}
export function streamedWorld(scene: T.Scene, bounds: number[]) {
  const wall = masonryMaps()
  const wood = new T.MeshStandardMaterial({ map: m.bark.map, normalMap: m.bark.normalMap, color: 0x998074 })
  const green = vegetation(true)
  const trunk = new T.CylinderGeometry(0.23, 0.49, 1, 9)
  const leaf = spray(true)
  const backing = backingTerrain(scene)
  const mobile = matchMedia('(pointer: coarse)').matches || innerWidth < 750
  // Footprints are assigned to the tile containing their centroid. Some halls
  // span more than two entire tiles, so the owner bounds include the whole
  // footprint even if its center lies behind the camera.
  const overhangs = new Map<number, T.Box2>()
  const vertex = new T.Vector2()
  for (const [key, d] of districts) {
    if (!d.blocks.length) continue
    const j = Math.round(key / 128),
      i = key - j * 128
    const box = new T.Box2(new T.Vector2(i * unit, j * unit), new T.Vector2((i + 1) * unit, (j + 1) * unit))
    for (const b of d.blocks) for (const [u, v] of b.p) box.expandByPoint(vertex.set(u, v))
    if (box.max.x - box.min.x > unit + 13 || box.max.y - box.min.y > unit + 13) overhangs.set(key, box)
  }
  // Use the finished ground mask for the foreground grass. A tiny per-tile
  // occupancy cache keeps per-blade work independent of polygon complexity.
  const verges = new Map<number, Uint8Array>()
  const vergeSize = unit * 3
  const grassGroup = new T.Group()
  scene.add(grassGroup)
  const grass = turfBlades(grassGroup, {
    cut: 0.072,
    color: 0x658638,
    seed: 3301,
    y: (x, z) => level(x, z) - 0.019,
    contains(x, z) {
      if (courtAt(x,z,.18)) return false
      // Franklin Hall's hand-laid brick entrance path is outside the GIS mask.
      if (x > 26.87 && x < 31.13 && z > -31.1 && z < -7.9) return false
      // Indiana's hand-laid sidewalk reaches x = -38.5. Keep the tips of
      // bent grass blades clear of its outer edge as well as the curb.
      if ((x > -209 && x < 26 && Math.abs(z) < 18) || (x > -38.6 && x < -19 && Math.abs(z) < 79)) return false
      if (
        (Math.abs(x - 1040) < 132 && Math.abs(z + 1580) < 103) ||
        (Math.abs(x - 76) < 116 && Math.abs(z + 1593) < 155)
      )
        return false
      const si = Math.floor(x / unit),
        sj = Math.floor(z / unit),
        mask = verges.get(si + sj * 128)
      return !!mask?.[Math.floor((z - sj * unit) * 3) * vergeSize + Math.floor((x - si * unit) * 3)]
    },
  })
  const plan = tilePlanner(unit, 96, overhangs)
  const context = distantCity(scene,bounds)
  const stages = new Map<number,number>()
  const queue = tileQueue(mobile ? 22 : 31, createTile)
  function createTile(i: number, j: number): Chunk {
    const x = i * unit,
      z = j * unit,
      d = districts.get(i + j * 128)
    const group = new T.Group(),
      rng = randomSource(7813633 + i * 2937 + j * 7261)
    group.userData.district = true
    group.name = 'District ' + i + ',' + j
    const id = i+128*j
    let stage = 0
    let ground: ReturnType<typeof terrain> | undefined
    let laneCanvas: HTMLCanvasElement | undefined
    function* build() {
      const { canvas, clear: unpaved, releasePixels } = laneMask(x, z, d)
      laneCanvas = canvas
      yield
      const verge = new Uint8Array(vergeSize * vergeSize)
      for (let row = 0; row < vergeSize; row++)
        for (let col = 0; col < vergeSize; col++) {
          if (unpaved(x + (col + 0.5) / 3, z + (row + 0.5) / 3)) verge[row * vergeSize + col] = 1
        }
      releasePixels()
      // Planting runs several frames later. Use the compact verge map once
      // the original RGBA road mask has been released.
      const clear = (u: number, v: number) =>
        verge[clamp(Math.floor((v-z)*3),0,vergeSize-1)*vergeSize + clamp(Math.floor((u-x)*3),0,vergeSize-1)]
      verges.set(i + 128 * j, verge)
      ground = terrain(x, z, canvas)
      group.add(ground.mesh)
      stage = 1
      yield
      if (d?.walks) {
        sidewalks(group, ground.mesh.geometry, d.walks)
        yield
      }
      if (d?.blocks.length) {
        yield* blocks(group, d, wall, rng)
        yield
      }
      stage = 2
      const trees: number[][] = []
      if(nearMill(x,z))for(const [u,v,s] of millTrees)
        if(u>=x&&u<x+unit&&v>=z&&v<z+unit)trees.push([u,v,level(u,v),s])
      const place = (u: number, v: number) => {
        if(u> -935 && u< -810 && v< -567 && v> -693)return
        if (
          (u > -374 && u < -283 && v > 55 && v < 102) ||
          d?.yards?.some(([a,b,r]) => Math.hypot(a-u,b-v)<r) ||
          courtAt(u,v,3) ||
          (u>1822 && u<1868 && v>40 && v<56) || // Clark Street yard and open garage
          parties.some(p => Math.abs(p.x-u)<4.55 && Math.abs(p.z-v)<4.65) ||
          (u>325 && u<473 && v> -1838 && v< -1790) ||
          d?.approaches?.some(([px,pz,s,c])=>{
            const dx=u-px,dz=v-pz,forward=dx*s-dz*c
            return forward > -2 && forward < 52 && Math.abs(dx*c+dz*s)<1.85
          }) ||
          (u>396 && u<435 && v>35 && v<49) ||
          (u>439 && u<460 && v> -43 && v< -18) ||
          (u > 842 && u < 867 && v > -17 && v < 5) || // Calder sculpture and its east lawn
          (u>544&&u<591&&v> -268&&v< -207) ||
          (u > 49 && u < 127 && v > -1379 && v < -1338) ||
          Math.hypot(u - 134.84, v + 33.48) < 15.4 ||
          // The city footprints behind these hand-built facades are masked.
          // Keep the entire crown out of occupied rooms, not just the trunk.
          (u > -111 && u < -69 && v > -56 && v < -9) ||
          (u > -61 && u < -30 && v > 32 && v < 105) ||
          (u > -155 && u < -134 && v > -48 && v < -11) ||
          (u > -72 && u < -38 && v > -46 && v < -9) ||
          (u > -190 && u < -146 && v > 35 && v < 44) ||
          (u > 586 && u < 686 && v > -557 && v < -448) ||
          (u > 636 && u < 797 && v > -609 && v < -551) ||
          (u > 640 && u < 679 && v > -666 && v < -647) ||
          (u > 770 && u < 909 && v > -546 && v < -464) ||
          (u > 840 && u < 857 && v > -558 && v < -425) ||
          (u > 181 && u < 201 && v > 5 && v < 16) ||
          (u > 50 && u < 70 && v > 85 && v < 104) ||
          (u > -701 && u < -633 && v > -94 && v < -8) ||
          (u > 26 && u < 160 && v > -215 && v < -149) ||
          (u > 197 && u < 217 && v > -202 && v < -151) ||
          (u > 942 && u < 1142 && v > -1669 && v < -1498) ||
          (u > 620 && u < 710 && v > -242 && v < -193) ||
          (u > 793 && u < 878 && v > -469 && v < -424) ||
          (u > -205 && u < 95 && Math.abs(v) < 19) ||
          (Math.abs(u - 367) < 26 && v < -1498 && v > -1540) ||
          (Math.abs(u - field[0]) < 105 && Math.abs(v - field[1]) < 145)
        )
          return
        if (
          !clear(u, v) ||
          !clear(u + 1.3, v) ||
          !clear(u - 1.3, v) ||
          !clear(u, v + 1.3) ||
          !clear(u, v - 1.3)
        )
          return
        if (d && !freeVerge(u, v, d.roads, 1.62)) return
        if (d?.obstacles.some((p) => inside(u, v, p))) return
        if (d?.fields.some((p) => inside(u, v, p))) return
        if (trees.some((t) => Math.hypot(t[0] - u, t[1] - v) < 4.3)) return
        trees.push([u, v, level(u, v), 0.63 + rng() * 0.64])
      }
      let tested = 0
      for (const [a, b] of d?.trees || []) {
        place(a, b)
        if (++tested % 32 === 0) yield
      }
      for (let a = 0; a < (d?.woods.length ? 245 : 68); a++) {
        if (a % 32 === 0) yield
        const u = x + unit * rng(),
          v = z + unit * rng()
        if (a < 64 || d?.woods.some((p) => inside(u, v, p))) place(u, v)
      }
      if (!trees.length) return
      const foliage = new T.InstancedMesh(leaf, green, trees.length * 43)
      const sticks = new T.InstancedMesh(trunk, wood, trees.length * 4)
      if (trees.length) {
        const obj = new T.Object3D(),
          leafColor = new T.Color()
        let li = 0,
          bi = 0
        const branch = (a: number[], b: number[], r: number) => {
          const delta = new T.Vector3(...b).sub(new T.Vector3(...a))
          obj.position.fromArray(a).addScaledVector(delta, 0.5)
          obj.scale.set(r, delta.length(), r)
          obj.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize())
          obj.updateMatrix()
          sticks.setMatrixAt(bi++, obj.matrix)
        }
        for (const [u, v, h, s] of trees) {
          if (li % (43 * 8) === 0) yield
          const hue = 0.183 + 0.095 * rng()
          branch([u, h - 0.42, v], [u, h + 7.5 * s, v], s * 0.8)
          for (let i = 0; i < 3; i++) {
            const a = i * 2.095
            branch(
              [u, h + s * (3.2 + rng() * 2), v],
              [u + s * 2.7 * Math.cos(a), h + s * 8, v + s * 2.7 * Math.sin(a)],
              s * 0.4,
            )
          }
          for (let i = 0; i < 43; i++) {
            const t = rng() * 6.28,
              r = Math.sqrt(rng()) * 4,
              dy = (rng() - 0.45) * Math.sqrt(16 - r * r) * 2.13
            obj.position.set(
              u + s * r * Math.cos(t),
              h + Math.max(5.65, s * (9.2 + dy)),
              v + s * r * Math.sin(t),
            )
            obj.rotation.set((rng() - 0.5) * 1.67, rng() * 6.28, (rng() - 0.5) * 1.67)
            const len = s * (3.2 + rng() * 2.65)
            obj.scale.setScalar(len * 0.53)
            obj.updateMatrix()
            foliage.setMatrixAt(li, obj.matrix)
            foliage.setColorAt(
              li++,
              leafColor.setHSL(hue + rng() * 0.036, 0.41 + rng() * 0.15, 0.31 + rng() * 0.097 + dy * 0.017),
            )
          }
        }
        for (const m of [sticks, foliage]) {
          m.receiveShadow = m.castShadow = true
          group.add(m)
        }
      }
    }
    const job = build()
    scene.add(group)
    return {
      get visible() {
        return group.visible
      },
      set visible(v) {
        group.visible = v
        if(v) stages.set(id,stage)
        else stages.delete(id)
      },
      get casters() {
        return group.children.length - (ground ? 1 : 0)
      },
      step() {
        const done = job.next().done === true
        if(done) stage = 3
        stages.set(id,stage)
        return done
      },
      dispose() {
        stages.delete(id)
        verges.delete(i + 128 * j)
        job.return()
        scene.remove(group)
        for (const child of group.children) {
          if (child instanceof T.InstancedMesh) child.dispose()
          else if (child instanceof T.Mesh && child !== ground?.mesh) {
            child.geometry.dispose()
            if (child.userData.signSheet) {
              child.material.map.dispose()
              child.material.dispose()
              child.userData.signSheet.dispose()
            }
          }
        }
        ground?.dispose()
        // A partially built tile can be evicted before terrain is created.
        // Release the canvas backing store in both cases, especially on Safari.
        if (laneCanvas) laneCanvas.width = laneCanvas.height = 0
      },
    }
  }
  function update(camera: T.PerspectiveCamera, focusDistance?: number, tier = 0, interior = false) {
    backing(camera.position.x, camera.position.z)
    const visible = plan(camera, focusDistance, level(camera.position.x, camera.position.z))
    const targets = visible.slice(0,mobile ? 17 : 24)
    // The planner has already ranked the ground, gaze ray and adjacent
    // casters first. Only give up the low-priority edge of the view.
    const count = phone
      ? interior ? 4 : tier === 2 ? 7 : 9
      : interior ? (tier === 2 ? 6 : 10) : tier === 2 ? 9 : tier === 1 ? 15 : targets.length
    targets.length = Math.min(targets.length, count)
    const limit = phone ? count + 1 : tier || interior ? count + (tier === 2 ? 1 : 3) : undefined
    const updated = queue.update(targets, phone ? 0.8 : tier === 2 ? 1 : mobile || tier ? 1.8 : 2.8, limit)
    context(visible, stages)
    const { x, z } = camera.position
    grassGroup.visible =
      !interior &&
      verges.has(Math.floor(x / unit) + 128 * Math.floor(z / unit)) &&
      !(Math.abs(x - 1040) < 112 && Math.abs(z + 1580) < 86)
    if (grassGroup.visible) grass(camera)
    return updated
  }
  return Object.assign(update, { stats: queue.stats, clear: () => { context([], stages); return queue.update([], 0, 0) } })
}
