// Branch McCracken Court. The painting convention here is +X right, +Z down.
// All line coordinates refer to the outside edge where the NCAA specifies one.
import * as T from 'three/webgpu'

export const foot = 0.3048
export const goalLine = 47 * foot
export const hoop = goalLine - (63 * foot) / 12
const pi = Math.PI
const crimson = '#8d1727',
  cream = '#fff9e8'
type Ctx = CanvasRenderingContext2D

export function trident(c: Ctx, x: number, y: number, h: number, color: string) {
  c.save()
  c.translate(x, y)
  c.scale(h / 100, h / 100)
  c.fillStyle = color
  c.fillRect(-7, -46, 14, 89)
  c.fillRect(-16, -50, 32, 9)
  c.fillRect(-17, 40, 34, 10)
  for (let i = 0; i < 2; i++) {
    c.scale(-1, 1)
    c.beginPath()
    c.moveTo(0, 12)
    c.lineTo(20, 12)
    c.lineTo(23, 9)
    c.lineTo(23, -24)
    c.lineTo(18, -24)
    c.lineTo(18, -33)
    c.lineTo(42, -33)
    c.lineTo(42, -24)
    c.lineTo(36, -24)
    c.lineTo(36, 14)
    c.lineTo(27, 23)
    c.lineTo(0, 23)
    c.closePath()
    c.fill()
  }
  c.restore()
}

// Narrow maple strips with staggered joints and anisotropic wood grain.
// A small, smoothly wandering grain profile is shared by all the pixels in a plank.
function maple(canvas: HTMLCanvasElement, width: number, length: number, rng: () => number) {
  const c = canvas.getContext('2d')!
  const w = canvas.width,
    h = canvas.height
  const bitmap = c.createImageData(w, h),
    rgba = bitmap.data
  const profile = new Float32Array(1024)
  for (let i = 0; i < 1024; i++) profile[i] = (rng() - 0.5) * 10
  const board = (0.05715 * w) / width
  for (let col = 0; col * board < w; col++) {
    const l = Math.round(col * board),
      r = Math.min(w, Math.round((col + 1) * board))
    for (let y0 = -Math.round((rng() * h) / length); y0 < h;) {
      const y1 = y0 + Math.round(((0.45 + rng() * 1.58) * h) / length)
      const value = (rng() + rng() - 1) * 21,
        tone = rng() * 7
      const offset = Math.floor(rng() * 1024),
        curve = (rng() - 0.5) * 0.064
      for (let j = Math.max(0, y0); j < Math.min(h, y1); j++) {
        const drift = offset + j * curve + 1.46 * Math.sin(j * 0.021 + offset)
        const yedge = j === y0 ? 13 : 0
        for (let i = l; i < r; i++) {
          const g = drift + (i - l) * 2.63,
            a = Math.floor(g)
          const grain = profile[a & 1023] * (1 - g + a) + profile[(a + 1) & 1023] * (g - a)
          const light = value + grain + (rng() - 0.5) * 6 - (i === l ? 9 : 0) - yedge
          const idx = 4 * (w * j + i)
          rgba[idx] = 212 + light
          rgba[idx + 1] = 164 + light + tone
          rgba[idx + 2] = 107 + light * 1.12 + tone
          rgba[idx + 3] = 255
        }
      }
      y0 = y1
    }
  }
  c.putImageData(bitmap, 0, 0)
}
function varnish(rng: () => number) {
  const canvas = document.createElement('canvas')
  const w = (canvas.width = 512),
    h = (canvas.height = 1024)
  const c = canvas.getContext('2d')!
  c.fillStyle = '#b6b6b6'
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 14000; i++) {
    c.fillStyle = i % 2 ? 'rgba(235,235,235,.26)' : 'rgba(90,90,90,.25)'
    c.fillRect(rng() * w, rng() * h - 18, 0.5 + rng() * 2, 2 + rng() * 42)
  }
  const map = new T.CanvasTexture(canvas)
  map.anisotropy = 4
  return map
}
export function parquet(rng: () => number) {
  const width = 24,
    length = 42
  const canvas = document.createElement('canvas')
  canvas.width = 1792
  canvas.height = 3136
  maple(canvas, width, length, rng)
  const c = canvas.getContext('2d')!
  c.translate(canvas.width / 2, canvas.height / 2)
  c.scale(canvas.width / width, canvas.height / length)
  const line = foot / 6
  const edge = 25 * foot,
    six = 6 * foot - line / 2
  const laneEnd = goalLine - 19 * foot + line / 2
  const arc = (x: number, y: number, r: number, a: number, b: number) => {
    c.beginPath()
    c.arc(x, y, r, a, b)
    c.stroke()
  }
  const type = (s: string, x: number, y: number, w: number, h: number, serif = true) => {
    c.save()
    c.font = serif ? 'bold 128px Georgia, serif' : '900 128px Arial, sans-serif'
    c.fillStyle = crimson
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    const box = c.measureText(s)
    c.translate(x, y)
    c.scale(w / box.width, h / (box.actualBoundingBoxAscent + box.actualBoundingBoxDescent))
    c.fillText(s, 0, (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) * 0.5)
    c.restore()
  }
  c.strokeStyle = crimson
  c.lineWidth = line
  c.strokeRect(-edge - line / 2, -goalLine - line / 2, 2 * edge + line, 2 * goalLine + line)
  c.fillStyle = crimson
  c.fillRect(-edge, -line / 2, 2 * edge, line)
  for (let end = 0; end < 2; end++) {
    c.save()
    if (end) c.rotate(pi)
    const R = (22 + 1.75 / 12) * foot - line / 2,
      side = (21 + 7.875 / 12) * foot - line / 2
    const theta = Math.acos(side / R),
      corner = -hoop + Math.sqrt(R * R - side * side)
    c.beginPath()
    c.moveTo(side, -goalLine)
    c.lineTo(side, corner)
    c.arc(0, -hoop, R, theta, pi - theta)
    c.lineTo(-side, -goalLine)
    c.stroke()
    c.beginPath()
    c.moveTo(-six, -goalLine)
    c.lineTo(-six, -laneEnd)
    c.lineTo(six, -laneEnd)
    c.lineTo(six, -goalLine)
    c.stroke()
    arc(0, -laneEnd, six, 0, pi)
    c.setLineDash([0.296, 0.236])
    arc(0, -laneEnd, six, pi, 2 * pi)
    c.setLineDash([])
    const restricted = 4 * foot + line / 2
    arc(0, -hoop, restricted, 0, pi)
    for (const s of [-1, 1]) {
      c.fillRect(restricted * s - line / 2, -hoop - 0.38, line, 0.38)
      for (const d of [4, 7, 11, 14, 17])
        c.fillRect(s * (six + line / 2), -goalLine + d * foot, (s * 8 * foot) / 12, d === 7 ? foot : line)
      c.fillRect(s * edge, -goalLine + 28 * foot, s * foot, line)
    }
    for (let k = 0; k < 7; k++) type('INDIANA'[k], (k - 3) * 1.6, -goalLine - 0.83, 1.27, 1.16)
    c.save()
    c.translate(0, -11.1)
    c.rotate(pi / 2)
    type('B1G', 0, 0, 1.72, 0.89, false)
    c.restore()
    c.save()
    c.translate(-6.43, -3.24)
    c.rotate(pi / 2)
    type('BRANCH McCRACKEN COURT', 0, 0, 3.27, 0.227, false)
    c.restore()
    c.restore()
  }
  c.save()
  c.rotate(pi / 2)
  const state = new Path2D(
    'M-1.73 -2.49 L-1.18 -2.34 -.82 -2.54 1.62 -2.54 1.68 1.07 1.21 1.23 1.03 1.49 .64 1.41 .53 1.91 .15 2.08 -.21 1.93 -.37 2.34 -.76 2.12 -1.07 2.27 -1.37 2.07 -1.58 2.4 -1.94 2.32 -1.78 1.81 -1.48 1.08 -1.68 .76 Z',
  )
  c.fillStyle = cream
  c.fill(state)
  c.lineWidth = 0.024
  c.stroke(state)
  c.lineWidth = line
  arc(0, 0, six, 0, 2 * pi)
  trident(c, 0, 0, 1.95, crimson)
  c.restore()
  // Worn finish near each lane, faint scuff marks and local contact shadows.
  for (let n = 0; n < 940; n++) {
    const x = (rng() - 0.5) * 11,
      z = (n % 2 ? 1 : -1) * (8 + rng() * 6)
    c.lineWidth = 0.006 + rng() * 0.012
    c.strokeStyle = n % 3 ? '#724a2922' : '#fff8e844'
    const start = rng() * pi
    arc(x, z, 0.06 + rng() * 0.093, start, start + 0.32 + rng())
  }
  const shade = (x: number, z: number, rx: number, rz: number, opacity: number) => {
    c.save()
    c.translate(x, z)
    c.scale(rx, rz)
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
    g.addColorStop(0, 'rgba(41,22,12,' + opacity + ')')
    g.addColorStop(1, 'rgba(41,22,12,0)')
    c.fillStyle = g
    c.fillRect(-1, -1, 2, 2)
    c.restore()
  }
  for (const s of [-1, 1]) {
    shade(0, s * 16.21, 1.84, 2.55, 0.69)
    for (let i = -24; i <= 24; i++)
      for (const a of [-1, 1]) {
        shade(s * 9.197, 0.55 * i + 0.206 * a, 0.385, 0.157, 0.59)
        for (const d of [-1, 1]) shade(s * 9.197 + 0.216 * d, 0.55 * i + 0.206 * a, 0.083, 0.1, 0.54)
      }
    for (const side of [-1, 1])
      for (let j = 0; j < 10; j++) {
        shade(side * (2.512 + 0.544 * j), s * 18.364, 0.423, 0.51, 0.66)
      }
    shade(-9.212, 0, 0.735, 5.318, 0.58)
    shade(0, s * 16.18, 1.06, 1.88, 0.65)
    shade(0, s * 14.6, 1.4, 2.15, 0.18)
    shade(0, s * 20.2, 19, 2.2, 0.73)
    shade(s * 11.9, 0, 5.2, 35, 0.66)
    for (let i = 0; i < 50; i++) shade(s * 9.19, -13.46 + 0.55 * i, 0.66, 0.57, 0.48)
    for (const x of [-5.1, 5.1]) shade(x, s * 18.45, 4.63, 0.99, 0.46)
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 12
  const mat = new T.MeshPhysicalMaterial({
    map,
    color: 0xf1e4cf,
    roughness: 0.189,
    roughnessMap: varnish(rng),
    clearcoat: 0.97,
    clearcoatRoughness: 0.074,
    metalness: 0.025,
    reflectivity: 0.68,
  })
  const floor = new T.Mesh(new T.PlaneGeometry(width, length).rotateX(-pi / 2), mat)
  floor.name = 'Branch McCracken Court'
  return floor
}
