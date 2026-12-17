// The Jungle's strip canopy and the Atrium's neon A, roof and lighting rig are
// based on the venue's VIP photos and the LineLeap view from the back of the crowd.
import * as T from 'three/webgpu'
import { RoomKit, glowing, paint, wood, seeded, finish } from './campusFurniture'
import { backbar, brickwork, patrons } from './walnutKit'
import { phone, safeStart } from './resources'

const pi = Math.PI
const compact = phone || safeStart

function emblem(atrium: boolean) {
  const map = paint(768, 384, (c, w, h) => {
    c.fillStyle = '#100c18'
    c.fillRect(0, 0, w, h)
    c.lineCap = 'round'
    c.textAlign = 'center'
    c.save()
    c.shadowBlur = 26
    if (atrium) {
      c.shadowColor = '#ff3100'
      c.beginPath()
      c.moveTo(301, 249)
      c.quadraticCurveTo(355, 121, 460, 45)
      c.lineTo(402, 249)
      c.moveTo(303, 165)
      c.lineTo(450, 190)
      for (const [index, col] of ['#d22a0b', '#ff6420', '#fff8ce'].entries()) {
        c.lineWidth = [22, 13, 5][index]
        c.strokeStyle = col
        c.stroke()
      }
      c.shadowColor = '#657bff'
      c.fillStyle = '#fcfaff'
      c.font = '500 48px Arial'
      c.fillText('T H E   A T R I U M', 384, 331)
    } else {
      c.shadowColor = '#9cff15'
      c.strokeStyle = '#abed46'
      c.lineWidth = 8
      for (const d of [-1, 1]) {
        c.beginPath()
        c.ellipse(326, 192, 168, 153, d * 0.72, 0, 2 * pi)
        c.stroke()
      }
      c.fillStyle = '#100c18'
      c.shadowBlur = 0
      c.fillRect(122, 151, 431, 116)
      c.shadowColor = '#eff2ff'
      c.shadowBlur = 9
      c.fillStyle = 'white'
      c.font = 'italic 54px Georgia'
      c.fillText('The', 204, 141)
      c.font = '500 86px Arial'
      c.strokeStyle = '#fff'
      c.lineWidth = 2
      c.strokeText('J U N G L E', 384, 222)
      c.font = '500 22px Arial'
      c.fillText('N I G H T C L U B', 384, 258)
    }
    c.restore()
  })
  return new T.MeshBasicMaterial({ map })
}
function glowPool(color: number) {
  return new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    color,
    map: paint(96, 96, (c) => {
      const g = c.createRadialGradient(48, 48, 0, 48, 48, 48)
      g.addColorStop(0, '#ffffffb0')
      g.addColorStop(0.27, '#ffffff65')
      g.addColorStop(1, '#ffffff00')
      c.fillStyle = g
      c.fillRect(0, 0, 96, 96)
    }),
  })
}
function booth(k: RoomKit, x: number, z: number, atrium: boolean) {
  const edge = glowing(atrium ? 0xff4824 : 0x9fdd56)
  const badge = emblem(atrium)
  const grille = finish(0x191622, 0.5, 0.67)
  const blue = glowing(0x56dcff)
  k.box(k.black, x, 0.24, z, 9, 0.48, 4)
  k.box(grille, x, 0.488, z, 8.9, 0.02, 3.99)
  k.box(edge, x, 0.438, z + 2, 0.18 + 8.8, 0.026, 0.014)
  k.box(k.black, x, 1.02, z + 0.62, 4.3, 1.06, 0.92)
  k.box(0x343345, x, 1.55, z + 0.62, 4.44, 0.085, 1.05, 0.03)
  for (let i = 0; i < 40; i++) k.box(grille, x - 2.06 + i * 0.106, 1, z + 1.101, 0.045, 1.05, 0.04)
  const levels = seeded(193)
  for (let i = 0; i < 39; i++) {
    const xBar = x + (i - 19) * 0.098
    const height = 0.06 + levels() * 0.41
    k.box(i % 3 === 1 ? blue : edge, xBar, 1.04, z + 1.13, 0.036, height, 0.01)
  }
  k.flat(badge, x, atrium ? 3.58 : 2.43, z - 1.88, atrium ? 5.8 : 3.1, atrium ? 2.9 : 1.55)
  for (const s of [-1, 1]) {
    const a = x + s * 3.24
    for (let i = 0; i < 2; i++) {
      const y = 1.03 + i * 1.1
      k.box(grille, a, y, z + 0.68, 0.88, 1.08, 0.91, 0.028)
      for (const [r, b] of [
        [0.315, 0.025],
        [0.25, 0.044],
        [0.102, 0.058],
      ]) {
        k.bar(
          r === 0.25 ? k.black : 0x3a3740,
          [a, y - 0.087, z + 1.14],
          [a, y - 0.087, z + 1.14 + b],
          r,
          r,
          22,
        )
      }
      k.box(k.black, a, y + 0.362, z + 1.14, 0.63, 0.115, 0.03)
      k.box(blue, a + 0.38, y - 0.471, z + 1.14, 0.027, 0.023, 0.025)
    }
    const deck = x + 0.686 * s
    k.box(grille, deck, 1.646, z + 0.64, 1, 0.12, 0.59)
    k.bar(k.black, [deck, 1.7, z + 0.64], [deck, 1.733, z + 0.64], 0.218, 0.22, 28)
    k.add(new T.TorusGeometry(0.177, 0.009, 4, 24), blue, deck, 1.735, z + 0.64, 0, pi / 2)
    for (let i = 0; i < 6; i++)
      k.box(i % 2 ? edge : blue, deck + s * 0.37, 1.716, z + 0.44 + 0.07 * i, 0.08, 0.03, 0.04)
  }
  k.box(grille, x - 0.69, 1.935, z + 0.87, 0.52, 0.36, 0.025, 0.01, 0, 0.18)
  k.box(blue, x - 0.69, 1.935, z + 0.9, 0.048, 0.051, 0.014)
  if (atrium) {
    k.flat(badge, x - 7.32, 2.39, -17.42, 3.7, 1.85, pi / 2)
    k.flat(badge, x, 3.48, -9.14, 4, 2, pi)
  }
}

// A single line buffer per projector. No flashing or full-screen bloom.
function projectors(k: RoomKit, x: number, z: number) {
  const fans: T.LineSegments[] = []
  const glow = glowPool(0x42ceff)
  for (const s of [-1, 1]) {
    const points = []
    for (let i = 0; i <= 17; i++) {
      const u = (i / 17 - 0.5) * 2
      points.push(0, 0, 0, u * 6.1, 1.3 + u * u * 1.5, 14 - Math.abs(u) * 4)
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    const mat = new T.LineBasicMaterial({
      color: s === 1 ? 0x28ffcc : 0xbe61ff,
      transparent: true,
      opacity: 0.57,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
    const ray = new T.LineSegments(geo, mat)
    ray.position.set(x + 1.93 * s, 2.65, z + 0.78)
    k.scene.add(ray)
    k.flat(glow, ray.position.x, ray.position.y, z + 0.8, 2.45, 2.45)
    k.box(k.black, ray.position.x, 2.65, z + 0.55, 0.42, 0.25, 0.44)
    fans.push(ray)
  }
  return (time: number) => {
    for (const [i, fan] of fans.entries()) {
      fan.rotation.z = Math.sin(time * 0.57 + i * 2.3) * 0.198
      fan.rotation.x = 0.045 * Math.sin(time * 0.8 + i)
      fan.rotation.y = (i ? -0.13 : 0.13) + Math.sin(time * 0.4 + i) * 0.105
    }
  }
}

function canopy(k: RoomKit) {
  const strips = [0xd6bbff, 0x9ba8ff, 0xff83e6, 0x737dff].map((c) => glowing(c, 1.45))
  for (let i = 0; i < 36; i++) {
    const z = -14.8 - i * 0.345
    k.box(k.black, 0.44, 3.14, z, 8.37, 0.127, 0.117)
    k.box(strips[i % 4], 0.44, 3.071, z, 8.22, 0.018, 0.048)
  }
  for (const s of [-1, 1]) k.box(k.silver, 0.44 + 3.99 * s, 3.21, -20.86, 0.068, 0.11, 12.52)
  const glow = glowPool(0x7844ff)
  glow.opacity = 0.23
  for (let i = 0; i < 7; i++) {
    k.flat(glow, 0.44, 3.012, -15.54 - i * 1.77, 10, 3.4, 0, pi / 2)
    k.flat(glow, 0.44, 0.012, -15.54 - i * 1.77, 9.4, 2.3, 0, -pi / 2)
  }
  return (time: number) => {
    for (const [i, m] of strips.entries())
      m.color
        .setHSL(0.684 + 0.081 * Math.sin(time * 0.7 - i), 0.97, 0.74 + 0.085 * Math.sin(time * 2 - i * 1.57))
        .multiplyScalar(1.7)
  }
}
function trusses(k: RoomKit, x: number) {
  const steel = finish(0x524d60, 0.51, 0.5)
  const panel = finish(0x736685, 0.54, 0.18)
  const amber = glowing(0xff9d43),
    cyan = glowing(0x79bcff)
  for (const s of [-1, 1]) {
    k.box(panel, x + 3.81 * s, 5.93, -21.55, 8.11, 0.18, 25.5, 0, 0, 0, -s * 0.299)
    for (let i = 0; i < 20; i++) {
      const u = (i + 0.5) * 0.38
      k.box(steel, x + u * s, 6.97 - u * 0.308, -21.55, 0.045, 0.105, 25.18)
    }
    const a = x + s * 5.07
    for (const h of [3.81, 4.14]) k.bar(k.silver, [a, h, -9.41], [a, h, -33.81], 0.04)
    for (let i = 0; i < 66; i++) {
      const z = -9.5 - 0.364 * i
      k.bar(k.silver, [a, 3.81 + 0.33 * (i % 2), z], [a, 4.14 - 0.33 * (i % 2), z - 0.364], 0.022)
      if (i % 8 === 1) {
        k.box(k.black, a, 3.61, z, 0.43, 0.41, 0.47, 0.04)
        k.bar(k.black, [a, 3.65, z], [a - s * 0.23, 3.31, z], 0.188, 0.136)
        k.bar(cyan, [a - s * 0.23, 3.31, z], [a - s * 0.24, 3.295, z], 0.15)
      }
    }
  }
  for (let i = 0; i < 8; i++) {
    const z = -9.25 - i * 3.48
    k.box(steel, x, 4.47, z, 15, 0.19, 0.15)
    k.box(steel, x, 5.68, z, 0.214, 2.34, 0.164)
    for (const s of [-1, 1]) {
      k.box(steel, x + s * 3.71, 5.78, z, 7.96, 0.19, 0.164, 0, 0, 0, -s * 0.299)
      k.bar(steel, [x, 4.51, z], [x + s * 2.95, 6.04, z], 0.082)
      k.bar(steel, [x + s * 3.4, 4.5, z], [x + s * 4.8, 5.45, z], 0.068)
      k.box(steel, x + s * 7.32, 2.36, z, 0.24, 4.72, 0.25)
    }
  }
  const halo = glowPool(0xff813b)
  for (let i = 0; i < 8; i++) {
    const z = -10.8 - 2.79 * i
    k.box(k.black, x + 7.23, 2.06, z, 0.16, 3.25, 2.22)
    k.flat(halo, x + 7.11, 2.06, z, 3.2, 4.2, -pi / 2)
    for (const u of [-1, 1]) k.box(amber, x + 7.08, 1.82, z + u, 0.04, 2.65, 0.03)
    for (let j = 0; j < 24; j++) k.box(steel, x + 7.1, 0.6 + j * 0.1, z, 0.04, 0.035, 2)
    for (let j = 0; j < 14; j++) {
      const t = (j * pi) / 14
      k.bar(
        amber,
        [x + 7.08, 3.15 + 0.58 * Math.sin(t), z + Math.cos(t)],
        [x + 7.08, 3.15 + 0.58 * Math.sin(t + pi / 14), z + Math.cos(t + pi / 14)],
        0.017,
      )
    }
  }
}
export function club(atrium: boolean) {
  const k = new RoomKit(atrium ? 'The Atrium' : 'The Jungle', true)
  // Each space has its own material batches. The parent scene owns the lights.
  k.scene.clear()
  const x = atrium ? 22.5 : 0.35,
    z = atrium ? -32 : -28
  const brick = brickwork(),
    floor = wood(0x64404b, 14, 0.42, 5, 7)
  if (atrium) {
    k.box(floor, x, -0.081, -21.5, 15, 0.16, 25)
    k.box(brick, x, 2.45, -9, 15, 4.9, 0.22)
    k.box(brick, x, 2.45, -34.04, 15, 4.9, 0.22)
    const peak = new T.Shape()
    peak.moveTo(-7.56, 0)
    peak.lineTo(7.56, 0)
    peak.lineTo(0, 2.4)
    peak.closePath()
    for (const v of [-9.1, -34.07])
      k.add(new T.ExtrudeGeometry(peak, { depth: 0.14, bevelEnabled: false }), brick, x, 4.75, v)
    k.box(brick, 30, 2.4, -21.5, 0.2, 4.8, 25)
    k.box(brick, 15, 2.4, -24.4, 0.2, 4.8, 19.2)
    k.box(brick, 15, 3.97, -11.9, 0.2, 1.66, 5.8)
    k.box(brick, 15, 1.6, -9.58, 0.2, 3.2, 1.16)
    trusses(k, x)
    backbar(k, 29.45, -23.74, 6, true)
    k.label('THE   ATRIUM', 28.89, 2.26, -23.74, 4.4, 0.55, -pi / 2, '#180c19', '#ffab6d')
  } else {
    k.scene.position.y = 3.5
    k.box(floor, 2.2, -0.08, -20.76, 14, 0.16, 18.5)
    k.box(k.black, 2.2, 3.45, -20.76, 14, 0.16, 18.5)
    k.box(brick, 2.2, 1.73, -30.05, 14, 3.46, 0.16)
    k.box(brick, 3.47, 1.72, -11.5, 11.46, 3.44, 0.14)
    k.box(brick, -4.8, 1.72, -20.75, 0.17, 3.44, 18.5)
    k.box(brick, 9.2, 1.72, -20.75, 0.17, 3.44, 18.5)
    backbar(k, 9, -20.9, 10, true)
    k.label('↓   SPORTS  MAIN', -3.37, 2.79, -11.66, 1.92, 0.31, pi, '#09131b', '#a7ef4b', 'bold 68px Arial')
    for (let i = 0; i < 4; i++) {
      const v = -16 - i * 2.8
      k.box(0x462147, -4.28, 0.28, v, 0.79, 0.51, 2.4, 0.085)
      k.box(0x462147, -4.55, 0.8, v, 0.22, 0.76, 2.4, 0.065)
      k.block(-4.22, v, 0.93, 2.54)
    }
  }
  booth(k, x, z, atrium)
  const pulse = atrium ? projectors(k, x, z) : canopy(k)
  const rnd = seeded(atrium ? 637 : 554)
  const spots = [[x, 0.5, z - 0.28, 0, 3]]
  const guests = [5, 1, 3, 0, 1, 5, 4, 3, 5, 1, 3, 2]
  // Stagger the groups along both sides of the center aisle.
  for (let i = 0; i < (compact ? 5 : 20); i++) {
    const side = i % 2 === 0 ? 1 : -1
    spots.push([
      x + side * (1.06 + rnd() * (atrium && side < 0 ? 3.5 : 1.5)),
      0,
      z + 3.18 + ((Math.floor(i / 2) * 3) % 10) * 1.045 + rnd() * 0.29,
      pi + 1.8 * (rnd() - 0.5),
      guests[i % guests.length],
    ])
  }
  const crowd = patrons(k, spots, true)
  k.done()
  return {
    k,
    update(t: number, dt: number, camera: T.PerspectiveCamera) {
      pulse(t)
      crowd(dt, camera)
    },
  }
}
