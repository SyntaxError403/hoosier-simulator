import * as T from 'three/webgpu'
import { box, rail, m, material, type Point } from './builder'
import { globeX as x, globeZ as z, north as y } from './ballantineSite'
import { lettering } from './lettering'

const stainless = material(0xc9c6be, '', 0.26, 0.62)
const dark = material(0x242528, '', 0.4, 0.25)
const marble = material(0xd0caba, '', 0.34, 0.04)
const jade = material(0x395516, '', 0.37, 0.09)
// Seamless mineral veins shared by the polished stone slabs around the globe.
export function polishedStone() {
  if (!marble.map) {
    const size = 512,
      data = new Uint8Array(size * size * 4)
    const tau = 2 * Math.PI
    for (let j = 0; j < size; j++)
      for (let i = 0; i < size; i++) {
        const x = (tau * i) / size,
          y = (tau * j) / size
        let v = 2 * x - y,
          l = 0
        for (let k = 1; k <= 64; k *= 2) {
          const f = Math.sin((3 * x + 2 * y) * k + Math.sin(k * x * 2) + Math.sin(6 * k * y))
          v += (1.07 * f) / Math.sqrt(k)
          l += (Math.cos((x - 3 * y) * k + f * 4) * 0.38) / Math.sqrt(k)
        }
        const a = Math.abs(Math.sin(v)),
          line = Math.exp(-a * 14)
        const b = 176 + 48 * l + 48 * line + 20 * Math.sin(v * 3)
        const q = 4 * (j * size + i)
        data[q] = data[q + 1] = data[q + 2] = Math.min(255, b)
        data[q + 3] = 255
      }
    const map = new T.DataTexture(data, size, size)
    map.wrapS = map.wrapT = T.RepeatWrapping
    map.colorSpace = T.SRGBColorSpace
    map.generateMipmaps = true
    map.minFilter = T.LinearMipmapLinearFilter
    map.magFilter = T.LinearFilter
    map.needsUpdate = true
    marble.map = jade.map = map
    marble.emissiveMap = jade.emissiveMap = map
    marble.emissive.setScalar(0.25)
    jade.emissive.setRGB(0.03, 0.11, 0.1)
    jade.color.set(0x345e56)
  }
  return marble
}
const globeLabels: [string, number, number][] = [
  ['A F R I C A', 18, 8],
  ['EUROPE', 20, 52],
  ['A S I A', 91, 49],
  ['AUSTRALIA', 133, -25],
  ['NORTH AMERICA', -105, 51],
  ['SOUTH AMERICA', -61, -13],
  ['ANTARCTICA', 20, -78],
  ['N O R T H   A T L A N T I C', -39, 31],
  ['S O U T H   A T L A N T I C', -17, -28],
  ['P A C I F I C   O C E A N', -137, 8],
  ['I N D I A N   O C E A N', 79, -23],
  ['S A H A R A', 8, 23],
  ['ARABIA', 46, 23],
  ['GREENLAND', -41, 73],
  ['INDIA', 78, 20],
  ['AMAZON', -67, -3],
  ['S I B E R I A', 100, 64],
  ['A R C T I C   O C E A N', -147, 81],
]
// Spherical latitude/longitude overlay on an equirectangular relief texture.
function chart(map: T.Texture) {
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 1024
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(map.image as HTMLImageElement, 0, 0, 2048, 1024)
  const pixels = ctx.getImageData(0, 0, 2048, 1024),
    data = pixels.data
  for (let i = 0; i < data.length; i += 4) {
    const sea = data[i + 2] > data[i] + 12 && data[i + 2] > data[i + 1] + 7
    if (sea) {
      data[i] *= 0.76
      data[i + 1] = data[i + 1] * 1.45 + 25
      data[i + 2] = data[i + 2] * 1.23 + 72
    } else {
      data[i] = data[i] * 1.13 + 11
      data[i + 1] = data[i + 1] * 1.24 + 12
      data[i + 2] = data[i + 2] * 0.91 + 9
    }
  }
  ctx.putImageData(pixels, 0, 0)
  for (let i = 0; i < 24; i++) {
    const a = (2048 * i) / 24
    ctx.fillStyle = 'rgba(237,232,190,.24)'
    ctx.fillRect(a, 0, 0.85, 1024)
    if (i < 12) ctx.fillRect(0, a, 2048, i === 6 ? 1.6 : 0.9)
  }
  ctx.textAlign = 'center'
  ctx.font = 'bold 12px Georgia'
  ctx.lineWidth = 1.7
  for (const [text, lon, lat] of globeLabels) {
    const u = 1024 + (lon * 1024) / 180,
      v = 512 - (lat * 512) / 180
    ctx.fillStyle = '#fff2c6'
    ctx.strokeStyle = '#142426b0'
    ctx.strokeText(text, u, v)
    ctx.fillText(text, u, v)
  }
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

export function turningGlobe(root: T.Group, print: ReturnType<typeof lettering>) {
  // The short flight on the viewer's left is separate from the main stair.
  polishedStone()
  for (let i = -3; i <= 3; i++)
    for (let j = 0; j <= 2; j++)
      box(marble, x + i * 1.706, y + 0.672 + j * 1.344, z + 1.58, 1.701, 1.339, 0.34, 0, 1, 0, 2.7)
  box(stainless, x, y + 0.061, z + 1.382, 11.94, 0.122, 0.085)
  box(dark, x, y + 0.033, z, 2.05, 0.066, 1.996)
  for (let i = -2; i <= 2; i++) box(stainless, x + 2.275 * i, y + 3.65, z + 1.22, 0.032, 0.22, 0.02)
  for (let i = 0; i < 3; i++) box(m.lamp, x, y + 0.162 + i * 0.041, z - 0.22, 0.89 - i * 0.069, 0.041, 1)

  for (let i = -1; i <= 1; i++) box(jade, x + i * 1.15, y + 1.87, z + 1.37, 1.146, 3.74, 0.11)
  for (const side of [-1, 1]) {
    box(m.brass, x + side * 2.12, y + 1.93, z + 1.375, 0.24, 0.19, 0.08)
    box(stainless, x + side * 2.12, y + 1.93, z + 1.33, 0.015, 0.015, 0.04)
  }
  box(dark, x, y + 0.054, z, 1.97, 0.108, 1.91)
  box(stainless, x, y + 0.057, z - 0.96, 1.99, 0.108, 0.03)
  rail(dark, [x, y + 0.09, z], [x, y + 0.292, z], 0.56, 0.34, 44)
  rail(stainless, [x, y + 0.24, z], [x, y + 0.29, z], 0.43, 0.43, 48)
  const skin = new T.MeshStandardNodeMaterial({ roughness: 0.36, metalness: 0.08, color: 0xe6f1fa })
  const globe = new T.Mesh(new T.SphereGeometry(0.9144, 96, 64), skin)
  globe.name = 'Ballantine · Revolving geophysical globe'
  globe.position.set(x, y + 1.155, z)
  globe.rotation.y = 1.4
  globe.castShadow = true
  globe.receiveShadow = true
  root.add(globe)
  new T.TextureLoader().load('/materials/ballantine-earth.webp', (map) => {
    skin.map = chart(map)
    skin.emissiveMap = skin.map
    skin.emissive.setScalar(0.26)
    skin.needsUpdate = true
    map.dispose()
  })
  // Two polished rails, open on the platform side.
  const curve = (a: number, h: number): Point => [x + 1.58 * Math.sin(a), y + h, z - 1.58 * Math.cos(a)]
  for (let i = 0; i <= 54; i++) {
    const a = -2.04 + i * 0.068
    if (i % 9 === 0) rail(stainless, curve(a, 0), curve(a, 0.99), 0.021, 0.021, 10)
    if (i > 0)
      for (const h of [0.48, 0.99]) rail(stainless, curve(a - 0.068, h), curve(a, h), h > 0.5 ? 0.032 : 0.02)
  }
  for (let i = 0; i < 4; i++) {
    const h = 0.16 * (i + 1)
    box(m.cast, x + 3.39, y + h / 2, -10.5 + (i + 0.5) * 0.33, 2.04, h, 0.33)
    box(stainless, x + 3.39, y + h, -10.48 + i * 0.33, 2.04, 0.012, 0.045)
  }
  box(m.cast, x + 3.39, y + 0.32, -8.22, 2.04, 0.64, 1.92)
  for (const dx of [2.38, 4.4]) {
    const a: Point = [x + dx, y + 0.91, -10.52],
      b: Point = [x + dx, y + 1.55, -9.18],
      c: Point = [x + dx, y + 1.55, -7.39]
    rail(stainless, a, b, 0.034)
    rail(stainless, b, c, 0.034)
    for (const [u, v, w] of [a, b, c]) rail(stainless, [u, v, w], [u, v - 0.9, w], 0.023)
  }
  box(m.brass, x - 2.92, y + 1.25, z + 1.36, 1.04, 0.63, 0.05)
  print(
    'GEOPHYSICAL GLOBE',
    x - 2.92,
    y + 1.33,
    z + 1.328,
    0.97,
    0.18,
    Math.PI,
    '#594430',
    '#ffe1a0',
    'bold 65px Georgia',
  )
  print('1961', x - 2.92, y + 1.14, z + 1.328, 0.58, 0.14, Math.PI, '#594430', '#ffe1a0', '62px Georgia')
  return (dt: number) => {
    globe.rotation.y = (globe.rotation.y - (dt * Math.PI) / 90) % (2 * Math.PI)
  }
}
