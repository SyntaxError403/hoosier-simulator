import * as T from 'three/webgpu'
import { RoomKit, wood, paint } from './campusFurniture'
import { backbar, brickwork } from './walnutKit'
import { arcade, colors, titles } from './cadeGames'

// Cabinet bank, marquee and glowing tabletops from https://www.thecade812.com/
export function cade() {
  const k = new RoomKit('The Cade', true),
    board = wood(0x683933),
    brick = brickwork()
  k.box(wood(0x49353a, 15, 0.55, 5, 8), 0, -0.09, -5, 10, 0.18, 14)
  k.box(k.black, 0, 3.84, -5, 10, 0.2, 14)
  for (const s of [-1, 1]) k.box(brick, s * 5, 1.9, -5, 0.18, 3.8, 14)
  k.box(board, 0, 1.9, -12, 10, 3.8, 0.2)
  k.box(k.black, 0, 1.9, 2, 10, 3.8, 0.16)
  for (let i = -4; i <= 4; i++) {
    k.box(0x334461, i, 1.65, 1.89, 0.91, 2.61, 0.07)
    k.box(k.black, i, 2.52, 1.84, 0.95, 0.055, 0.07)
  }
  k.label('EXIT', 0, 3.15, 1.83, 0.64, 0.24, Math.PI)
  for (let i = 0; i < 7; i++) k.box(k.black, 0, 3.56, 1 - i * 2, 10, 0.29, 0.13)
  backbar(k, 4.87, -4.25, 5, true)
  const led = new T.MeshBasicMaterial({ color: 0xff245d })
  const grid = new T.MeshBasicMaterial({
    map: paint(256, 256, (c) => {
      c.fillStyle = '#35123a'
      c.fillRect(0, 0, 256, 256)
      for (let a = 0; a < 16; a++)
        for (let b = 0; b < 16; b++) {
          c.fillStyle = 'hsl(' + (219 + a * 6 + b * 4) + ',95%,65%)'
          c.fillRect(a * 16, b * 16, 12, 12)
        }
    }),
  })
  for (const z of [-0.45, -3.45, -6.45]) {
    for (const s of [-1, 1]) {
      k.box(board, -3.8, 0.28, z + s * 0.99, 2, 0.56, 0.58, 0.05)
      k.box(0x752136, -3.8, 0.84, z + s * 1.24, 2, 0.89, 0.18, 0.05)
    }
    k.box(board, -3.8, 0.44, z, 1, 0.88, 0.52)
    k.box(k.black, -3.8, 0.92, z, 1.94, 0.1, 1.13)
    k.flat(grid, -3.8, 0.975, z, 1.85, 1.06, 0, -Math.PI / 2)
    k.block(-3.8, z, 2.1, 2.7)
  }
  k.box(led, -4.83, 1.38, -3.45, 0.05, 0.052, 8.9)
  k.label('C A D E', -0.68, 2.95, -11.78, 3.92, 0.86, 0, '#281525', '#ffcd73', '900 108px monospace')
  for (let i = 0; i < 4; i++) {
    const x = -3.12 + i * 1.6,
      neon = new T.MeshBasicMaterial({ color: colors[i] })
    k.box(k.black, x, 0.55, -11.3, 1.23, 1.1, 1.02, 0.055)
    k.box(k.black, x, 1.55, -11.45, 1.23, 1.08, 0.8, 0.035)
    for (const s of [-1, 1]) {
      k.box(neon, x + s * 0.594, 1.03, -10.75, 0.028, 0.12, 0.57)
      k.box(neon, x + s * 0.593, 1.56, -11.035, 0.027, 1.07, 0.025)
      k.box(board, x + s * 0.61, 1.54, -11.39, 0.045, 1.14, 0.74)
    }
    k.box(k.black, x, 2.1, -11.29, 1.3, 0.36, 1.12, 0.045)
    k.label(titles[i].toUpperCase(), x, 2.1, -10.71, 1.22, 0.252, 0, '#110924', colors[i], '900 70px monospace')
    const screen = new T.MeshBasicMaterial({
      map: paint(320, 240, (c) => {
        c.fillStyle = '#0b0922'
        c.fillRect(0, 0, 320, 240)
        for (let j = 0; j < 80; j++) {
          c.fillStyle = colors[(i + j) % 4]
          if (i === 0) c.fillRect((j * 79) % 320, 30 + (j % 5) * 29, 29, 10)
          else if (i === 2) c.fillRect(((j * 57) % 16) * 20, Math.floor(j / 16) * 36, 14, 22)
          else c.fillRect((j * 79) % 320, (j * 37) % 165, 5, 5)
        }
        c.fillStyle = 'white'
        c.font = 'bold 23px monospace'
        c.textAlign = 'center'
        c.fillText('PRESS START', 160, 211)
      }),
    })
    k.flat(screen, x, 1.54, -11.018, 1.04, 0.73)
    k.box(k.black, x, 1.07, -10.83, 1.23, 0.11, 0.68, 0.03)
    k.bar(k.silver, [x - 0.32, 1.12, -10.71], [x - 0.32, 1.25, -10.71], 0.017)
    k.add(new T.SphereGeometry(0.06, 12, 8), led, x - 0.32, 1.25, -10.71)
    for (let j = 0; j < 3; j++)
      k.bar(neon, [x + 0.09 + j * 0.14, 1.12, -10.7], [x + 0.09 + j * 0.14, 1.16, -10.7], 0.047)
    k.box(neon, x, 0.58, -10.778, 0.18, 0.056, 0.024)
  }
  k.point(-0.9, 2.55, -10, 11, 5, 0xff9238)
  k.point(-2.5, 2.3, -4, 14, 6, 0xd62686)
  k.point(1.4, 2.7, -3, 12, 6, 0x5c65ff)
  k.done()
  const game = arcade()
  return {
    scene: k.scene,
    allowed: (x: number, z: number) => x > -4.62 && x < 4.6 && z > -10.2 && z < 1.55 && k.clear(x, z),
    update(_: number, camera: T.PerspectiveCamera) {
      const { x, z } = camera.position,
        i = Math.round((x + 3.12) / 1.6)
      game.near(z < -8.35 && i >= 0 && i < 4 ? i : -1)
    },
    leave: game.leave,
  }
}
