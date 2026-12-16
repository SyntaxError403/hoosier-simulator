import * as T from 'three/webgpu'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { printedCard } from './campusPeople'
import { practicePair } from './tennisPlayers'
import { parts } from './streetParts'
import { randomSource } from './site'
import {
  woodlawn,
  courts,
  banks,
  spacing,
  halfWidth,
  row,
  inner,
  outer,
  gateHalf,
  benches,
} from './tennisSite'

function grit() {
  const rng = randomSource(500)
  const pixels = new Uint8Array(512 * 512 * 4)
  for (let i = 0; i < pixels.length; i += 4) {
    const shade = 149 + Math.floor((rng() + rng()) * 53)
    pixels[i] = pixels[i + 1] = pixels[i + 2] = shade
    pixels[i + 3] = 255
  }
  const map = new T.DataTexture(pixels, 512, 512)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.anisotropy = 4
  map.needsUpdate = true
  return map
}

// Mipmapped cord instead of thousands of strands. The distant mesh converges
// to the average thread coverage, avoiding shimmer through the backstop.
function weave(diagonal: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const g = canvas.getContext('2d')!
  g.strokeStyle = '#fff'
  g.lineWidth = diagonal ? 5 : 10
  if (diagonal) {
    g.moveTo(0, 0)
    g.lineTo(64, 64)
    g.moveTo(0, 64)
    g.lineTo(64, 0)
  } else {
    g.moveTo(32, 0)
    g.lineTo(32, 64)
    g.moveTo(0, 32)
    g.lineTo(64, 32)
  }
  g.stroke()
  const map = new T.CanvasTexture(canvas)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 4
  return new T.MeshBasicMaterial({
    map,
    color: 0x0b1c1b,
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    forceSinglePass: true,
  })
}
export function woodlawnCourts(root: T.Group, playing: () => boolean) {
  root.name = 'Woodlawn Tennis Courts'
  root.position.set(woodlawn.x, 0, woodlawn.z)
  root.rotation.y = -woodlawn.angle
  const hard = new T.MeshStandardMaterial({ map: grit(), roughness: 1, vertexColors: true })
  const painted = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.79 })
  const chain = weave(true),
    string = weave(false)
  const steel = 0x203533,
    silver = 0x91a6a2,
    white = 0xf9f8ee
  for (const { sign, y } of banks) {
    const bank = new T.Group()
    root.add(bank)
    bank.position.set(0, y, sign * row)
    const p = parts(bank, painted),
      paint = parts(bank, hard)
    const half = (outer - inner) / 2,
      mid = sign * ((outer + inner) / 2 - row)
    const wire: T.BufferGeometry[] = [],
      nets: T.BufferGeometry[] = []
    function asphalt(color: number, x: number, z: number, w: number, d: number, h: number) {
      const geo = new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, h, z)
      const uv = geo.attributes.uv
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / 2, (uv.getY(i) * d) / 2)
      paint.add(geo, color)
    }
    p.box(0x59635b, 0, -0.12, mid, 2 * halfWidth, 0.23, 2 * half)
    asphalt(0x30604f, 0, mid, 2 * halfWidth, 2 * half, 0)
    function fence(x: number, z: number, length: number, alongZ = false) {
      const pieces = Math.ceil(length / 3.25)
      for (let i = 0; i <= pieces; i++) {
        const offset = length * (i / pieces - 0.5),
          px = x + (alongZ ? 0 : offset),
          pz = z + (alongZ ? offset : 0)
        p.rail([px, 0, pz], [px, 3.69, pz], 0.04, steel)
        p.rail([px, 3.68, pz], [px, 3.73, pz], 0.054, silver)
      }
      const dx = alongZ ? 0 : length / 2,
        dz = alongZ ? length / 2 : 0
      for (const h of [0.09, 3.63]) p.rail([x - dx, h, z - dz], [x + dx, h, z + dz], 0.028, steel)
      const web = new T.PlaneGeometry(length, 3.54)
      const uv = web.attributes.uv
      for (let i = 0; i < uv.count; i++)
        uv.setXY(i, (uv.getX(i) * length) / 0.087, (uv.getY(i) * 3.54) / 0.087)
      wire.push(web.rotateY(alongZ ? Math.PI / 2 : 0).translate(x, 1.86, z))
    }
    for (const side of [-1, 1]) {
      fence(side * halfWidth, mid, 2 * half, true)
      const x = side * (halfWidth - 0.058)
      for (let j = 0; j < 4; j++) {
        const z = mid + ((j - 1.5) * half) / 2
        p.box(0x20463e, x, 1.27, z, 0.016, 2.22, half / 2 - 0.065)
        for (const h of [0.19, 2.35]) p.box(0x315748, x - side * 0.011, h, z, 0.012, 0.04, half / 2 - 0.065)
      }
    }
    const end = sign * (outer - row),
      path = sign * (inner - row)
    fence(0, end, 2 * halfWidth)
    let from = -halfWidth
    for (const { u, id } of courts.filter((a) => Math.sign(a.v) === sign)) {
      const to = u - gateHalf
      fence((from + to) / 2, path, to - from)
      from = u + gateHalf
      // Doubles and singles share the same painted service boxes.
      asphalt(0x10548a, u, 0, 10.97, 23.77, 0.007)
      const line = (x: number, z: number, w: number, d: number) => p.box(white, u + x, 0.012, z, w, 0.006, d)
      for (const k of [-1, 1]) {
        for (const offset of [5.46, 4.09]) line(k * offset, 0, 0.05, 23.62)
        line(0, k * 11.845, 10.97, 0.08)
        line(0, k * 11.75, 0.05, 0.11)
        line(0, k * 6.375, 8.22, 0.05)
        p.rail([u + k * 6.4, 0.01, 0], [u + k * 6.4, 1.1, 0], 0.043, steel)
        p.rail([u + k * 6.4, 0.014, 0], [u + k * 6.4, 0.05, 0], 0.09, silver)
        p.rail([u + k * 6.4, 1.08, 0], [u + k * 6.4, 1.115, 0], 0.047, silver)
        p.box(steel, u + k * 6.35, 0.54, 0, 0.046, 1.03, 0.033)
      }
      line(0, 0, 0.05, 12.7)
      const net = new T.PlaneGeometry(12.7, 1, 24, 1)
      const pos = net.attributes.position,
        uv = net.attributes.uv
      const height = (x: number) => 0.914 + 0.156 * (x / 6.35) ** 2
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i)
        pos.setY(i, pos.getY(i) > 0 ? height(x) - 0.04 : 0.036)
        uv.setXY(i, uv.getX(i) * 310, uv.getY(i) * 22)
      }
      nets.push(net.translate(u, 0, 0))
      for (let j = 0; j < 24; j++) {
        const a = ((j - 12) * 12.7) / 24,
          b = ((j - 11) * 12.7) / 24
        const g = new T.BoxGeometry(b - a + 0.002, 0.051, 0.019).rotateZ(
          Math.atan((height(b) - height(a)) / (b - a)),
        )
        p.add(g.translate(u + (a + b) / 2, (height(a) + height(b)) / 2 - 0.025, 0), white)
      }
      p.box(white, u, 0.46, 0, 0.051, 0.89, 0.024)
      p.box(steel, u, 0.033, 0, 12.7, 0.012, 0.016)
      // Stitched windbreak panels, rec sports colors and numbered entrances.
      const number = printedCard(0.54, 0.49, [String(id).padStart(2, '0')], '#772033', '#fff8ed')
      number.material.side = T.FrontSide
      // Share one printed face between the windscreen and both sides of the gate.
      for (const [z, side] of [
        [end, -sign],
        [path, sign],
        [path, -sign],
      ]) {
        const tag = number.clone()
        tag.position.set(u + gateHalf + 0.49, 1.72, z + (z === end ? 0.086 : 0.018) * side)
        tag.rotation.y = side > 0 ? 0 : Math.PI
        bank.add(tag)
      }
      const z = end - sign * 0.065
      p.box(0x183f39, u, 1.32, z, spacing - 0.06, 2.32, 0.018)
      for (const h of [0.19, 2.45]) p.box(0x35594f, u, h, z, spacing - 0.06, 0.038, 0.03)
      if (Math.abs(u) > 0.1) continue
      const title = printedCard(3.8, 0.66, ['WOODLAWN  COURTS'], '#731930', '#fff8ed')
      title.position.set(u, 1.62, z - sign * 0.03)
      title.rotation.y = sign > 0 ? Math.PI : 0
      bank.add(title)
    }
    fence((from + halfWidth) / 2, path, halfWidth - from)
    for (const x of benches) {
      const z = path + sign * 0.77
      for (const a of [-1, 1]) {
        p.rail([x + a, 0.01, z + sign * 0.16], [x + a, 0.43, z + sign * 0.16], 0.032, steel)
        p.rail([x + a, 0.01, z - sign * 0.19], [x + a, 0.95, z - sign * 0.28], 0.032, steel)
        p.box(steel, x + a, 0.397, z, 0.055, 0.051, 0.48)
      }
      for (let j = 0; j < 5; j++) p.box(0x254f47, x, 0.454, z + (j - 2) * 0.093, 2.55, 0.044, 0.084, 0.009)
      for (let j = 0; j < 3; j++)
        p.box(0x254f47, x, 0.693 + j * 0.104, z - sign * 0.26, 2.55, 0.091, 0.045, 0.008)
      p.box(0x8d203a, x - 0.67, 0.63, z, 0.64, 0.3, 0.32, 0.085)
      for (const a of [-0.85, -0.49]) p.box(0x392e31, x + a, 0.644, z, 0.045, 0.31, 0.33, 0.019)
      p.rail([x + 0.94, 0.48, z], [x + 0.94, 0.72, z], 0.05, 0xdce3da)
      p.rail([x + 0.94, 0.72, z], [x + 0.94, 0.76, z], 0.036, 0x901429)
      for (const d of [0.58, 0.67, 0.75])
        p.add(
          new T.SphereGeometry(0.034, 12, 8).translate(x + d, 0.51, z + 0.05 * Math.sin(d * 43)),
          0xd9ed39,
        )
    }
    paint.done()
    p.done().castShadow = true
    bank.add(new T.Mesh(mergeGeometries(wire), chain), new T.Mesh(mergeGeometries(nets), string))
  }

  const practice = [practicePair(root, courts[1]), practicePair(root, courts[8])]
  return (dt: number, camera?: T.PerspectiveCamera) => {
    if (!camera) return
    for (const update of practice) update(dt, camera, playing())
  }
}
