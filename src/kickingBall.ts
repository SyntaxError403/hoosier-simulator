import * as T from 'three/webgpu'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { randomSource } from './site'
import { ballLength, ballRadius } from './kickingPhysics'

const radius = (t: number) => ballRadius * Math.max(0, 1 - t * t) ** 0.74

// Pointed, four-panel leather cover. The joining line sits under raised
// cross-stitches, on the side facing away from the kicker.
export function gameBall() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 320
  const c = canvas.getContext('2d')!
  c.fillStyle = '#883e26'
  c.fillRect(0, 0, 512, 320)
  const random = randomSource(1960)
  for (let y = 0; y < 320; y += 3)
    for (let x = 0; x < 512; x += 3) {
      c.fillStyle = random() < 0.5 ? '#a5502f' : '#6c2a1b'
      c.fillRect(x + random(), y + random(), 1.9, 2)
    }
  for (const y of [56, 244]) {
    c.fillStyle = '#f4e8cc'
    c.fillRect(59, y, 394, 20)
  }
  for (let i = 0; i <= 512; i += 128) {
    c.fillStyle = '#43190e'
    c.fillRect(i - 1.5, 0, 3, 320)
    c.fillStyle = '#bc6f48'
    c.fillRect(i + 1.5, 0, 1, 320)
  }
  c.fillStyle = '#e2bd7a'
  c.font = 'bold 16px Georgia'
  c.textAlign = 'center'
  c.fillText('INDIANA', 64, 164)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const profile = Array.from({ length: 65 }, (_, i) => {
    const t = i / 32 - 1
    return new T.Vector2(radius(t), t * ballLength)
  })
  const cover = new T.Mesh(
    new T.LatheGeometry(profile, 64),
    new T.MeshStandardMaterial({ map, roughness: 0.77 }),
  )
  const thread: T.BufferGeometry[] = []
  function stitch(dx: number, dy: number, y: number) {
    const path = Array.from({ length: 7 }, (_, i) => {
      const step = i / 3 - 1,
        v = y + dy * step,
        r = radius(v / ballLength)
      const x = dx * step
      return new T.Vector3(x, v, -Math.sqrt(r * r - x * x) - 0.003 * (1 - step * step))
    })
    thread.push(new T.TubeGeometry(new T.CatmullRomCurve3(path), 10, 0.0026, 7))
  }
  stitch(0, 0.056, 0)
  for (let i = 0; i < 8; i++) stitch(0.017, 0, (i - 3.5) * 0.013)
  cover.add(
    new T.Mesh(mergeGeometries(thread), new T.MeshStandardMaterial({ color: 0xfff3df, roughness: 0.74 })),
  )
  cover.receiveShadow = true
  cover.name = 'Indiana · Placekick'
  const shade = document.createElement('canvas')
  shade.width = shade.height = 64
  const ctx = shade.getContext('2d')!
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, '#100905')
  g.addColorStop(0.42, '#100905a4')
  g.addColorStop(1, '#10090500')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 64)
  const shadow = new T.Mesh(
    new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ map: new T.CanvasTexture(shade), transparent: true, depthWrite: false }),
  )
  return { cover, shadow }
}
