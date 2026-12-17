import * as T from 'three/webgpu'
import { RoomKit, glowing, wood, paint } from './campusFurniture'
import { backbar, brickwork, patrons } from './walnutKit'
import { sportsBroadcast } from './brothers'
import { club } from './sportsClub'

// Walnut is behind the player. +x is north toward the adjoining city footprint.
// Stair run, the connection to the Atrium and bar positions are estimated.
const pi = Math.PI,
  upper = 3.5,
  foot = -5.5,
  landing = -11.5
const stairX = -3.45,
  stairWidth = 2.22
function flight(k: RoomKit) {
  const tread = wood(0x855344, 5, 0.56)
  const edge = glowing(0xa9e850, 1.18)
  const rise = upper / 20
  for (let i = 0; i < 20; i++) {
    const z = foot - 0.3 * (i + 0.5),
      h = (i + 1) * rise
    k.box(tread, stairX, h / 2, z, stairWidth, h, 0.302)
    k.box(k.black, stairX, h + 0.003, z + 0.093, stairWidth, 0.01, 0.08)
    for (const x of [-4.41, -2.49]) k.box(edge, x, h - 0.052, z + 0.154, 0.136, 0.022, 0.012)
  }
  for (const s of [-1, 1]) {
    const x = stairX + s * 1.08
    k.bar(k.silver, [x, 1.01, foot], [x, upper + 1.01, landing], 0.043)
    k.bar(edge, [x, 0.932, foot], [x, upper + 0.932, landing], 0.014)
    for (let i = 0; i < 21; i++)
      k.bar(k.black, [x, i * rise, foot - i * 0.3], [x, i * rise + 1, foot - i * 0.3], 0.022)
  }
  const brick = brickwork()
  k.box(brick, -2.26, 5.12, -8.5, 0.18, 3.38, 6.16)
  k.box(brick, -3.48, 5.12, -5.46, 2.61, 3.38, 0.18)
  k.box(k.black, -3.48, 6.94, -8.5, 2.61, 0.2, 6.16)
  k.box(0x271c21, -3.37, 2.83, -5.39, 2.21, 0.57, 0.18, 0.04)
  k.label('↑   THE  JUNGLE', -3.37, 2.83, -5.29, 2.1, 0.47, 0, '#131019', '#c8f55b', 'bold 72px Arial')
  k.label('SPORTS   ↓', -3.49, 4.78, -5.57, 1.67, 0.39, pi, '#131019', '#ffdf97')
}
function mainSign() {
  return new T.MeshBasicMaterial({
    map: paint(768, 448, (c) => {
      c.fillStyle = '#130e16'
      c.fillRect(0, 0, 768, 448)
      c.save()
      c.translate(384, 259)
      c.lineWidth = 10
      c.shadowBlur = 16
      c.strokeStyle = c.shadowColor = '#00da8c'
      for (const r of [132, 229]) {
        c.beginPath()
        c.arc(0, 0, r, pi, pi * 2)
        c.stroke()
      }
      const name = 'KILROY’S'
      c.font = 'bold 73px Arial'
      c.fillStyle = '#ff5747'
      c.shadowColor = '#ff2317'
      c.textAlign = 'center'
      for (let i = 0; i < name.length; i++) {
        c.save()
        c.rotate((i - 3.5) * 0.367)
        c.fillText(name[i], 0, -155)
        c.restore()
      }
      c.fillStyle = '#fff7e4'
      c.shadowColor = '#ffedcc'
      c.font = 'italic bold 126px Georgia'
      c.fillText('Sports', 0, 135)
      c.lineWidth = 7
      c.strokeStyle = '#fff'
      c.beginPath()
      c.arc(0, -3, 104, pi, 2 * pi)
      c.moveTo(-123, 0)
      c.lineTo(123, 0)
      c.stroke()
      c.fillStyle = '#18101a'
      c.beginPath()
      c.ellipse(0, -3, 20, 68, 0, 0, pi * 2)
      c.fill()
      c.stroke()
      c.fillStyle = '#fff'
      for (const s of [-1, 1]) {
        c.beginPath()
        c.ellipse(s * 43, -36, 14, 23, 0, 0, pi * 2)
        c.fill()
        for (let i = 0; i < 3; i++) {
          c.beginPath()
          c.ellipse(s * (81 + i * 20), 0, 7, 15, 0, 0, pi * 2)
          c.fill()
        }
      }
      c.restore()
    }),
  })
}
function mainHall(k: RoomKit) {
  const floor = wood(0x875439, 16, 0.61, 7, 10),
    wall = brickwork(),
    trim = wood(0x4b2b24)
  const { board, replay } = sportsBroadcast()
  const neon = mainSign()
  k.box(floor, 5.1, -0.091, -14.2, 19.8, 0.18, 31.6)
  k.box(k.black, 5.1, 3.43, -1.93, 19.8, 0.15, 7.18)
  k.box(k.black, 6.39, 3.43, -8.5, 17.22, 0.15, 6)
  k.box(k.black, 5.1, 3.35, -20.76, 19.8, 0.15, 18.5)
  k.box(wall, 5.1, 1.73, 1.6, 19.8, 3.46, 0.22)
  k.box(wall, -4.8, 1.73, -14.2, 0.2, 3.46, 31.6)
  k.box(wall, -4.8, 5.15, -8.5, 0.2, 3.5, 6.04)
  k.box(wall, 5.1, 1.73, -30, 19.8, 3.46, 0.2)
  k.box(wall, 15, 1.75, -3.67, 0.2, 3.5, 10.55)
  k.box(wall, 15, 1.65, -22.44, 0.16, 3.3, 15.13)
  for (const x of [0, 12.8]) {
    for (const s of [-1, 1]) {
      k.box(trim, x + s * 0.54, 1.19, 1.43, 1.07, 2.38, 0.12)
      k.box(k.black, x + s * 0.54, 1.6, 1.36, 0.86, 1.24, 0.045)
      k.box(k.silver, x + s * 0.54, 1.04, 1.28, 0.91, 0.077, 0.12)
    }
    k.label('EXIT', x, 2.59, 1.45, 0.72, 0.29, pi, '#a21521')
  }
  for (let i = 0; i < 10; i++) {
    const z = 0.7 - 3.12 * i
    const cut = z < foot && z > landing
    k.box(trim, cut ? 6.42 : 5.1, 3.24, z, cut ? 17.12 : 19.7, 0.21, 0.16)
    for (const x of [1.9, 8.65, 13.21]) {
      k.bar(k.black, [x, 3.21, z], [x, 2.93, z], 0.02)
      k.bar(k.black, [x, 2.8, z], [x, 2.99, z], 0.063, 0.229)
      k.bar(k.lamp, [x, 2.784, z], [x, 2.8, z], 0.171)
    }
  }
  for (const u of [2.3, 10.4]) k.bar(0x64565a, [u, 3.03, 1.47], [u, 3.03, -29.8], 0.134, 0.134, 16)
  const screen = (x: number, y: number, z: number, w: number, yaw = 0) => {
    k.box(k.black, x, y, z, w + 0.095, w * 0.5625 + 0.1, 0.115, 0.02, yaw)
    k.flat(board, x + Math.sin(yaw) * 0.061, y, z + Math.cos(yaw) * 0.061, w, w * 0.5625, yaw)
  }
  // Long service rail and a second bank of bottles facing the arrival aisle.
  backbar(k, 14.76, -22.45, 9)
  backbar(k, 8.12, -4.63, 5)
  k.box(trim, 8.22, 1.6, -4.63, 0.22, 3.2, 8.1)
  k.box(trim, 6.62, 1.31, -8.62, 3.42, 2.62, 0.18)
  k.box(trim, 6.62, 1.31, -0.63, 3.42, 2.62, 0.18)
  k.block(8.2, -4.63, 0.35, 8.22)
  k.flat(neon, 8.35, 1.66, -4.68, 3.94, 2.3, pi / 2)
  k.flat(neon, 6.61, 1.46, -8.723, 3.27, 1.91, pi)
  k.flat(neon, 6.61, 1.46, -0.525, 3.27, 1.91)
  for (let i = 0; i < 4; i++) {
    screen(14.08, 2.42, -17.5 - 3.28 * i, 2.1, -pi / 2)
    screen(-4.59, 2.11, -15 - 4.14 * i, 2.96, pi / 2)
  }
  for (let i = 0; i < 3; i++) screen(7.4, 2.36, -2.05 - i * 2.58, 2.02, -pi / 2)
  for (const z of [-15.87, -29.77]) {
    k.box(trim, 2.72, 1.53, z, 9.53, 3.06, 0.18)
    k.block(2.72, z, 9.53, 0.18)
    k.flat(neon, 2.72, 1.84, z + 0.109, 3.94, 2.3)
    for (const s of [-1, 1]) screen(2.72 + 3.3 * s, 1.88, z + 0.155, 2.68)
  }
  k.flat(neon, 2.72, 1.71, -15.98, 4.48, 2.6, pi)
  k.label('THE  ATRIUM    →', 2.72, 0.573, -15.753, 3.01, 0.36, 0, '#24101a', '#ffb056', 'bold 86px Arial')
  k.label(
    '←   THE  JUNGLE       •       THE  ATRIUM   →',
    1.06,
    2.84,
    -6.74,
    5.6,
    0.43,
    0,
    '#17111a',
    '#ffddad',
    'bold 76px Arial',
  )
  for (const u of [-1.53, 3.62]) k.bar(k.black, [u, 3.34, -6.74], [u, 3, -6.74], 0.024)
  k.box(k.black, 1.06, 2.84, -6.78, 5.77, 0.5, 0.07)
  k.label(
    'WALNUT   ST     ↑     EXIT',
    1.06,
    2.84,
    -6.82,
    4,
    0.43,
    pi,
    '#17111a',
    '#ffddad',
    'bold 76px Arial',
  )
  k.label('SPORTS    MAIN', 15.25, 2.8, -12.45, 3.4, 0.48, pi / 2, '#150e19', '#ff9a56', 'bold 78px Arial')
  k.label('THE    ATRIUM', 14.81, 2.8, -12.45, 3.4, 0.48, -pi / 2, '#150e19', '#ff9a56', 'bold 78px Arial')
  k.box(k.black, 15.02, 2.8, -12.45, 0.42, 0.61, 4.82)
  for (const v of [-10.15, -14.76]) k.box(trim, 14.88, 1.36, v, 0.22, 2.72, 0.14)
  for (const [x, z] of [
    [-2.59, -2.02],
    [2.48, -3.6],
    [2.48, -7.22],
    [10.04, -2.95],
    [10.04, -7.37],
    [-2.92, -17.5],
    [-2.92, -21.6],
    [1.1, -21.6],
    [5.22, -21.6],
    [1.1, -26.03],
    [5.22, -26.03],
  ]) {
    k.bar(floor, [x, 1.01, z], [x, 1.09, z], 0.6, 0.6, 28)
    k.bar(k.black, [x, 0, z], [x, 1.01, z], 0.08)
    k.bar(k.black, [x, 0.01, z], [x, 0.075, z], 0.137, 0.32, 18)
    for (const d of [-0.81, 0.81]) {
      k.bar(0x882027, [x, 0.71, z + d], [x, 0.79, z + d], 0.215, 0.219, 16)
      k.bar(k.black, [x, 0.02, z + d], [x, 0.71, z + d], 0.044)
      k.bar(k.black, [x, 0.01, z + d], [x, 0.052, z + d], 0.12, 0.23)
      k.add(new T.TorusGeometry(0.154, 0.015, 5, 12), k.silver, x, 0.28, z + d, 0, pi / 2)
    }
    k.block(x, z, 1.26, 2.14)
    k.shade(x, z, 2.46, 3.5)
  }
  flight(k)
  const crowd = patrons(
    k,
    [
      [3.42, 0, -3.5, -0.75, 2],
      [1.54, 0, -7.5, 1.31, 5],
      [9.04, 0, -7.52, 1.41, 0],
      [3.46, 0, -7.31, -1.29, 1],
      [10.78, 0, -20, 1.35, 4],
      [4.18, 0, -22.08, 0.67, 3],
    ],
    false,
  )
  k.done()
  return { crowd, replay }
}

export function kilroysSports() {
  const k = new RoomKit('Kilroy’s Sports', true)
  for (const light of k.scene.children)
    if (light instanceof T.Light) {
      light.color.set(0xffe6e1)
      light.intensity *= 0.4
    }
  k.black.roughness = 0.6
  const main = mainHall(k),
    atrium = club(true),
    jungle = club(false)
  k.scene.add(jungle.k.scene, atrium.k.scene)
  const key = k.point(0, 2.56, -5.8, 19, 9),
    fill = k.point(0, 2.25, -13, 16, 10)
  const accent = k.point(13.6, 2.49, -12.4, 16, 9, 0xff612a)
  let time = 0,
    area = ''
  function lightRoom(next: string) {
    if (area === next) return
    area = next
    if (next === 'jungle') {
      key.position.set(-1, 6.42, -17.4)
      key.color.set(0x8e52ff)
      fill.position.set(3.1, 6.51, -23.62)
      fill.color.set(0xff157e)
      accent.position.set(0.5, 5.87, -26.3)
      accent.color.set(0x4cbdff)
    } else if (next === 'atrium') {
      key.position.set(23.54, 3.19, -16.12)
      key.color.set(0xb135ff)
      fill.position.set(21.23, 3.31, -23.14)
      fill.color.set(0x436aff)
      accent.position.set(23.1, 3.25, -28.65)
      accent.color.set(0xff178d)
    } else {
      key.position.set(-0.57, 2.61, -5.8)
      key.color.set(0xffb763)
      fill.position.set(2.54, 2.31, -13)
      fill.color.set(0xff843e)
      accent.position.set(13.6, 2.49, -12.4)
      accent.color.set(0xff612a)
    }
  }
  return {
    scene: k.scene,
    step(x: number, z: number, y: number) {
      if (x < -4.36 || x > 29.47 || z > 1.04) return
      // Bound the side rails. Only the foot and landing connect to a floor.
      if (z <= foot && z >= landing && x < -1.99) {
        if (Math.abs(x - stairX) > 0.83) return
        const h = ((z - foot) / (landing - foot)) * upper
        return Math.abs(y - h) < 0.14 ? h : undefined
      }
      if (y > upper - 0.14) {
        if (z > landing || z < -25.62 || x > 8.76 || !jungle.k.clear(x, z)) return
        return upper
      }
      if (y > 0.14 || z < -29.49 || !k.clear(x, z)) return
      if (x < -2.01 && z >= landing - 0.32 && z < foot) return
      if (x > 14.57) {
        const inDoor = z < -10.49 && z > -14.42
        if (!inDoor && (x < 15.4 || z > -9.41)) return
        if (!atrium.k.clear(x, z)) return
      }
      return 0
    },
    update(dt: number, camera: T.PerspectiveCamera, still: boolean) {
      const p = camera.position,
        upstairs = p.y > 3.61,
        inAtrium = p.x > 15.3
      if (!still) time += dt
      lightRoom(upstairs ? 'jungle' : inAtrium ? 'atrium' : 'main')
      const clubbing = inAtrium || upstairs
      key.intensity = clubbing ? 44 + 9 * Math.sin(time * 2) : 22
      fill.intensity = clubbing ? 62 + 12 * Math.sin(time * 2.7) : 19
      accent.intensity = clubbing ? 49 : 20
      const elapsed = still ? 0 : dt
      if (!clubbing) {
        main.replay(time)
        main.crowd(elapsed, camera)
      }
      // Don't submit either club's crowd and rig when behind a solid floor.
      jungle.k.scene.visible = p.y > 2 || (p.x < -1.87 && p.z > -11.5)
      atrium.k.scene.visible = !upstairs
      if (jungle.k.scene.visible) jungle.update(time, elapsed, camera)
      if (atrium.k.scene.visible) atrium.update(time, elapsed, camera)
    },
    leave() {
      area = ''
    },
  }
}
