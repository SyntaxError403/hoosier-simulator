import * as T from 'three/webgpu'
import { RoomKit, paint, seeded } from './campusFurniture'
import { chains } from './streetParts'
import { studentRig } from './life'
import { phone, safeStart } from './resources'

export const small = phone || safeStart
export const litPrint = (
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
) => new T.MeshBasicMaterial({ map: paint(w, h, draw) })

export function paintStreet(c: CanvasRenderingContext2D, w: number, h: number) {
  const rnd = seeded(431)
  const sky = c.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, '#97d6ff')
  sky.addColorStop(0.58, '#fff8e6')
  sky.addColorStop(0.59, '#b8b8b2')
  sky.addColorStop(1, '#efe8da')
  c.fillStyle = sky
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 9; i++) {
    const y = 48 + rnd() * 62
    c.fillStyle = ['#c28c76', '#f3e3ca', '#d7cbbb'][i % 3]
    c.fillRect(118 * i, y, 114, 146 - y)
    c.fillStyle = '#fbebda'
    c.fillRect(118 * i, y, 114, 4)
    c.fillStyle = '#646d7b'
    for (let j = 0; j < 5; j++) {
      c.fillRect(118 * i + j * 21 + 7, 118, 18, 26)
      if (y < 85) c.fillRect(118 * i + j * 21 + 9, y + 9, 12, 20)
    }
  }
  for (let i = 0; i < 8; i++) {
    const a = 117 * i + rnd() * 78
    c.fillStyle = '#756757'
    c.fillRect(a, 73, 5, 88)
    for (let n = 0; n < 90; n++) {
      c.fillStyle = ['#879356', '#abbd6c', '#607748'][n % 3]
      c.beginPath()
      c.arc(a + 80 * (rnd() - 0.5), 85 + 63 * (rnd() - 0.5), rnd() * 11, 0, Math.PI * 2)
      c.fill()
    }
  }
  for (let i = 0; i < 7; i++) {
    const u = 162 * i
    c.fillStyle = ['#f9f5ee', '#a64236', '#52657a'][i % 3]
    c.beginPath()
    c.roundRect(u, 167, 116, 22, 6)
    c.roundRect(u + 25, 155, 72, 19, 8)
    c.fill()
    c.fillStyle = '#444751'
    c.fillRect(u + 32, 157, 57, 10)
    for (const offset of [20, 94]) {
      c.beginPath()
      c.arc(u + offset, 187, 10, 0, Math.PI * 2)
      c.fill()
    }
  }
  const glare = c.createLinearGradient(0, 0, 0, h)
  glare.addColorStop(0, '#cbecff40')
  glare.addColorStop(0.53, '#faffeb90')
  glare.addColorStop(1, '#c6dae8ae')
  c.fillStyle = glare
  c.fillRect(0, 0, w, h)
  // Diffuse the skyline behind reflected window light, with a Safari fallback.
  if ('filter' in c) {
    c.filter = 'blur(3px)'
    c.drawImage(c.canvas, 0, 0)
    c.filter = 'none'
  }
  for (let i = 0; i < 7; i++) {
    const u = rnd() * w
    c.fillStyle = '#ffffff22'
    c.beginPath()
    c.moveTo(u, 0)
    c.lineTo(u + 43, 0)
    c.lineTo(u - 70, h)
    c.lineTo(u - 122, h)
    c.fill()
  }
}

// Separate the street, glazing and frames so nearby mullions move with parallax.
export function storefront(
  k: RoomKit,
  x: number,
  z: number,
  span: number,
  height: number,
  count: number,
  yaw: number,
) {
  const width = span / count
  const sx = Math.sin(yaw),
    sz = Math.cos(yaw)
  const street = litPrint(1024, 256, paintStreet)
  k.flat(street, x, height / 2 + 0.16, z, span, height, yaw)
  for (let i = 0; i <= count; i++) {
    const a = width * i - span / 2
    k.box(
      k.black,
      x + sz * a + sx * 0.05,
      height / 2 + 0.16,
      z - sx * a + sz * 0.05,
      0.085,
      height,
      0.14,
      0,
      yaw,
    )
  }
  for (const y of [0.16, height * 0.7, height + 0.16])
    k.box(k.black, x + sx * 0.05, y, z + sz * 0.05, span, 0.094, 0.14, 0, yaw)
}

// Keep the walk cycle out of seated poses. A couple of people per scene on phones.
export function guests(k: RoomKit) {
  const glance: ((t: number) => void)[] = []
  let time = 0,
    id = 0
  function seat(x: number, y: number, z: number, yaw: number, standing = false, floor = 0) {
    const n = ++id
    if (safeStart || n > (phone ? 2 : 7)) return
    void studentRig(n)
      .then(({ model }) => {
        const { hips, orient, pitch, bone, sides } = chains(model)
        hips.position.set(0, y + 0.13, 0)
        orient(hips, pitch(0.12))
        orient(bone('spine'), pitch(0.18))
        orient(bone('chest'), pitch(0.19))
        for (const { side: s, leg, foot, arm } of sides) {
          leg(
            new T.Vector3(0.14 * s, standing ? 0.087 : y - 0.41, standing ? s * 0.094 : 0.36 + s * 0.04),
            new T.Vector3(0.13 * s, 0, 1),
          )
          orient(foot, new T.Quaternion())
          arm(new T.Vector3(0.22 * s, y + 0.34, 0.39 + s * 0.04), new T.Vector3(0.27 * s, -0.31, -1))
        }
        const group = new T.Group()
        group.add(model)
        group.position.set(x, floor, z)
        group.rotation.y = yaw
        k.scene.add(group)
        const head = bone('head'),
          rest = head.quaternion.clone()
        glance.push((t) => {
          head.quaternion.copy(rest)
          head.rotateY(Math.sin(0.8 * t + n * 3) * 0.26)
          head.rotateX(0.11 + 0.13 * Math.sin(0.7 * t + n))
        })
      })
      .catch(() => console.warn('Dining guest unavailable'))
  }
  return {
    seat,
    update(dt: number, _camera: T.PerspectiveCamera, still: boolean) {
      if (still) return
      time += dt
      for (const tick of glance) tick(time)
    },
    // Interiors are cached across visits. Let pending rigs finish loading.
    leave() {},
  }
}
