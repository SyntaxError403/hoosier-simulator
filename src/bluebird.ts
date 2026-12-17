import * as T from 'three/webgpu'
import { RoomKit, wood, glowing, paint, pattern, finish } from './campusFurniture'
import { backbar, brickwork, patrons } from './walnutKit'
import { phone, safeStart } from './resources'

const pi = Math.PI
// Stage and emblem reference: https://bloomingtononline.com/business-directory/the-bluebird-nightclub/
// Draw at sign scale so the edge lighting survives the walk from the door to the apron.
function marquee() {
  const map = paint(1024, 512, (c) => {
    c.lineJoin = 'round'
    c.lineCap = 'round'
    c.shadowColor = '#33dfff'
    c.shadowBlur = 18
    for (let i = 0; i < 5; i++) {
      c.lineWidth = 9 - i
      c.strokeStyle = ['#7bdeff', '#2da7ec', '#147bc7', '#045497', '#033f7b'][i]
      c.beginPath()
      c.arc(512, 271, 207 - i * 31, Math.PI, 2 * Math.PI)
      c.stroke()
    }
    c.fillStyle = '#37baff'
    c.strokeStyle = '#040b16'
    c.lineWidth = 29
    const bird = new Path2D(
      'M540 249 Q555 223 554 207 Q488 201 497 119 Q514 77 510 52 Q533 28 565 67 Q603 114 613 89 L660 21 Q706 36 706 68 Q650 115 619 171 Q611 192 575 206 L576 234 L603 250 Z',
    )
    c.stroke(bird)
    c.fill(bird)
    c.shadowBlur = 0
    c.lineWidth = 13
    c.stroke(new Path2D('M622 114 Q564 82 548 141 Q540 195 603 186'))
    c.beginPath()
    c.arc(532, 76, 5, 0, pi * 2)
    c.fillStyle = '#03182e'
    c.fill()
    c.font = '1000 220px "Arial Rounded MT Bold", "Arial Black", sans-serif'
    c.textAlign = 'center'
    c.fillStyle = '#39bdff'
    c.shadowBlur = 15
    c.lineWidth = 42
    c.strokeText('BLUEBiRD', 512, 409, 935)
    c.shadowBlur = 0
    c.fillText('BLUEBiRD', 512, 409, 935)
  })
  return new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
}
function sound(k: RoomKit) {
  const black = k.black,
    silver = k.silver,
    shell = finish(0x14324c, 0.18, 0.32),
    brass = finish(0xf2bd5c, 0.27, 0.52)
  // Kick with front hoop and offset sound port, toms, hat, crashes and their stands.
  k.box(black, 1.85, 0.89, -14.54, 3.06, 0.26, 2.18)
  k.add(new T.CylinderGeometry(0.413, 0.413, 0.67, 32), shell, 1.8, 1.46, -14.33, 0, pi / 2)
  k.add(new T.CircleGeometry(0.393, 32), black, 1.8, 1.46, -13.989)
  k.add(new T.CircleGeometry(0.082, 24), 0x050509, 1.98, 1.31, -13.978)
  k.label('BB', 1.8, 1.56, -13.98, 0.27, 0.17, 0, '#111623', '#adf7ff')
  for (const z of [-14.66, -13.995]) k.add(new T.TorusGeometry(0.416, 0.018, 5, 32), silver, 1.8, 1.46, z)
  for (const [x, y, z, r] of [
    [1.48, 1.87, -14.44, 0.2],
    [2.01, 1.89, -14.48, 0.23],
    [2.55, 1.53, -14.73, 0.3],
    [1.17, 1.58, -14.79, 0.23],
  ]) {
    k.bar(silver, [x, 1, z], [x, y, z], 0.023)
    k.bar(shell, [x, y - 0.16, z], [x, y + 0.16, z], r, r, 20)
    for (const side of [-1, 1])
      k.bar(silver, [x, y + side * 0.15, z], [x, y + side * 0.17, z], r + 0.012, r + 0.012, 20)
  }
  for (const [x, y, z] of [
    [0.83, 2.33, -14.57],
    [2.62, 2.28, -14.21],
    [2, 2.48, -15.02],
  ]) {
    k.bar(silver, [x, 1, z], [x, y + 0.1, z], 0.018)
    k.bar(brass, [x, y, z], [x, y + 0.055, z], 0.07, 0.385, 28)
    for (let a = 0; a < 6; a += 2.0944)
      k.bar(silver, [x, 1.37, z], [x + 0.23 * Math.cos(a), 1.02, z + 0.23 * Math.sin(a)], 0.012)
  }
  // Sub cabinets, grille rings, folded wedges and gooseneck mics.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const y = 1.39 + i * 1.26
      k.box(black, side * 4.32, y, -12.46, 1.04, 1.23, 0.88, 0.047)
      for (const r of [0.34, 0.25, 0.12])
        k.add(new T.TorusGeometry(r, 0.032, 6, 24), 0x101016, side * 4.32, y - 0.09, -12.01)
      k.box(0x0a0b12, side * 4.32, y + 0.4, -12, 0.66, 0.14, 0.03)
    }
    for (const x of [side * 1.33, side * 3.06]) {
      k.box(black, x, 0.952, -12.01, 0.89, 0.345, 0.59, 0.03, 0, -0.32)
      k.box(silver, x, 0.953, -11.683, 0.13, 0.041, 0.016)
    }
    const x = side * 2.84
    k.bar(black, [x, 0.76, -12.9], [x, 2.16, -12.9], 0.018)
    k.bar(silver, [x, 2.07, -12.76], [x, 2.36, -13.22], 0.013)
    k.bar(black, [x, 2.34, -13.15], [x, 2.37, -13.31], 0.037)
    k.bar(black, [x, 0.755, -12.9], [x, 0.79, -12.9], 0.18)
  }
  // Turntables, mixer, and an open laptop in front of the student DJ.
  k.box(black, -0.49, 1.19, -12.82, 2.18, 0.87, 0.68, 0.03)
  k.box(silver, -0.49, 1.6, -12.82, 2.215, 0.038, 0.71)
  for (const x of [-1.24, 0.23]) {
    k.box(black, x, 1.69, -12.82, 0.642, 0.152, 0.624)
    k.bar(silver, [x, 1.76, -12.82], [x, 1.79, -12.82], 0.233, 0.233, 24)
    k.bar(black, [x, 1.79, -12.82], [x, 1.81, -12.82], 0.2, 0.2, 24)
  }
  k.box(0x303039, -1.31, 1.962, -12.53, 0.514, 0.355, 0.025, 0.012, 0, 0.26)
  k.add(new T.CircleGeometry(0.044, 16), k.lamp, -1.31, 1.959, -12.512, 0, 0.26)
  const meter = glowing(0x53defa)
  for (let i = 0; i < 14; i++)
    k.box(i % 3 ? meter : k.lamp, -0.855 + i * 0.055, 1.637, -12.51, 0.034, 0.051 + (i % 4) * 0.033, 0.053)
}
function stageLights(k: RoomKit) {
  const colors = [0x13ffc2, 0xff215a, 0x227bff, 0x5ccfff, 0xff1a67, 0xb540ff, 0x29caff, 0x11ffba]
  const map = paint(128, 128, (c, w, h) => {
    const fade = c.createLinearGradient(0, 0, 0, h)
    fade.addColorStop(0, '#ffffff6a')
    fade.addColorStop(0.18, '#ffffff21')
    fade.addColorStop(1, '#ffffff00')
    c.fillStyle = fade
    for (let i = 0; i < w; i++) {
      c.globalAlpha = 0.045 + 0.84 * Math.cos((i * 2 * pi) / w) ** 2
      c.fillRect(i, 0, 1, h)
    }
  })
  const beams: T.Mesh[] = []
  const beam = new T.CylinderGeometry(0.09, 1.26, 6.2, 18, 1, true).translate(0, -3.1, 0)
  for (const [i, color] of colors.entries()) {
    const x = (i - 3.5) * 1.02,
      y = 5.18,
      z = -14.6
    const led = glowing(color, 4)
    k.add(new T.CylinderGeometry(0.191, 0.18, 0.38, 16), k.black, x, y, z, 0, -0.88)
    for (let j = 0; j < 7; j++) {
      const a = (j * pi) / 3,
        dy = j ? 0.099 * Math.sin(a) : 0
      k.add(
        new T.CircleGeometry(0.044, 9),
        led,
        x + (j ? 0.099 * Math.cos(a) : 0),
        y - 0.14 + 0.77 * dy,
        z + 0.161 + 0.64 * dy,
        0,
        0.7,
      )
    }
    const light = new T.Mesh(
      beam,
      new T.MeshBasicMaterial({
        map,
        color,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: T.DoubleSide,
      }),
    )
    light.position.set(x, y - 0.125, z + 0.14)
    k.scene.add(light)
    beams.push(light)
  }
  const times = [0, 0.55, 1.7, 2.6, 3, 3.8, 4.4, 5.65]
  return (time: number) => {
    for (const [i, b] of beams.entries()) {
      b.rotation.x = -0.565 + 0.175 * Math.sin(time * 0.61 + times[i])
      b.rotation.z = 0.41 * Math.cos(time * 0.84 + times[i])
    }
  }
}
// Screen-printed gig posters. Vary the art while sharing artwork across both walls.
function gigPoster(i: number) {
  const palette = ['#342168', '#7b263b', '#274544', '#5d2848', '#16487a']
  const names = ['OPEN MIC', 'SOUL', 'INDIE', 'ACOUSTIC', 'ROCK']
  const map = paint(256, 384, (c, w, h) => {
    c.fillStyle = '#dec391'
    c.fillRect(0, 0, w, h)
    c.fillStyle = palette[i]
    c.fillRect(5, 5, w - 10, h - 10)
    c.save()
    c.beginPath()
    c.rect(12, 78, 232, 231)
    c.clip()
    c.translate(128, 196)
    for (let a = 0; a < 26; a++) {
      c.rotate(Math.PI / 13)
      c.fillStyle = '#c0763b'
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(-8, 190)
      c.lineTo(9, 190)
      c.fill()
    }
    for (let r = 85; r > 20; r -= 7) {
      c.beginPath()
      c.arc(0, 0, r, 0, 2 * pi)
      c.fillStyle = r % 2 ? '#111325' : '#342d3b'
      c.fill()
    }
    c.fillStyle = '#f3bc61'
    c.beginPath()
    c.arc(0, 0, 28, 0, pi * 2)
    c.fill()
    c.fillStyle = '#211c29'
    c.beginPath()
    c.arc(0, 0, 6, 0, pi * 2)
    c.fill()
    c.restore()
    c.fillStyle = '#ffdf99'
    c.textAlign = 'center'
    c.font = 'bold 58px Georgia'
    c.fillText(names[i], 128, 59, 234)
    c.font = 'bold 26px Georgia'
    c.fillText('THE BLUEBIRD', 128, 342, 224)
    c.font = 'bold 14px Arial'
    c.fillText('B L O O M I N G T O N    •    I N', 128, 366, 217)
  })
  return new T.MeshStandardMaterial({ map, roughness: 0.79 })
}
export function bluebird() {
  const k = new RoomKit('The Bluebird', true)
  for (const light of k.scene.children)
    if (light instanceof T.Light) {
      light.intensity *= 0.39
      light.color.set(0xc3caff)
    }
  const boards = wood(0x442a31, 12, 0.39, 8, 6),
    brick = brickwork()
  k.box(boards, 0, -0.066, -7, 13, 0.13, 18)
  k.box(0x1b1921, 0, 5.93, -7, 13, 0.15, 18)
  k.box(brick, 0, 3, 2, 13, 6, 0.18)
  k.box(k.black, 0, 1.3, 1.88, 2.8, 2.6, 0.13)
  for (const x of [-0.71, 0.71]) {
    k.box(0x4e2c27, x, 1.25, 1.8, 1.37, 2.48, 0.062)
    k.box(k.silver, x, 1.08, 1.743, 1.25, 0.09, 0.087)
  }
  const posters = [0, 1, 2, 3, 4].map(gigPoster)
  k.label('EXIT', 0, 2.88, 1.872, 0.76, 0.29, pi, '#a90010')
  for (const s of [-1, 1]) {
    k.box(brick, 6.5 * s, 3, -7, 0.21, 6, 18)
    k.box(boards, 6.345 * s, 0.69, -7, 0.12, 1.38, 18)
    k.box(k.black, 6.291 * s, 1.41, -7, 0.18, 0.1, 18)
    for (let i = 0; i < 5; i++) {
      const z = -i * 2.72
      const y = s > 0 && i > 0 && i < 4 ? 3.85 : 2.63
      k.box(k.black, 6.25 * s, y, z, 0.15, 1.6, 1.16)
      const side = (-s * pi) / 2
      k.flat(posters[i], 6.161 * s, y, z, 0.985, 1.46, side)
    }
  }
  for (let z = 1; z > -16; z -= 3.15) {
    k.box(k.black, 0, 5.62, z, 12.95, 0.32, 0.22)
    k.bar(k.silver, [-6.4, 5.37, z], [6.4, 5.37, z], 0.045)
    for (let j = -6; j < 6; j++) k.bar(0x483843, [j, 5.37, z], [j + 0.54, 5.74, z], 0.024)
  }
  for (const side of [-1, 1]) {
    const x = side * 4.79
    k.bar(0x373244, [x, 5.04, 1.8], [x, 5.04, -14.6], 0.19, 0.19, 16)
    for (let i = 0; i < 11; i++) {
      const z = 1 - i * 1.47
      k.add(new T.TorusGeometry(0.2, 0.023, 5, 16), k.silver, x, 5.04, z)
      if (i % 2 === 0) {
        k.bar(k.black, [x, 4.9, z], [x, 4.701, z], 0.024)
        k.bar(k.black, [x, 4.73, z], [x, 4.56, z], 0.284, 0.063)
        k.add(new T.SphereGeometry(0.065, 10, 6), k.lamp, x, 4.561, z)
      }
    }
  }
  k.box(k.black, 0, 0.37, -13.83, 12.9, 0.75, 4.36)
  k.box(0x4c4a50, 0, 0.725, -11.64, 12.87, 0.054, 0.07)
  const curtains = pattern(
    paint(128, 128, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, w, 0)
      for (const [i, v] of ['#0a0617', '#292855', '#100e25', '#221a3e', '#0a0617'].entries())
        g.addColorStop(i / 4, v)
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
    }),
    21,
    1,
  )
  k.flat(curtains, 0, 3, -15.99, 13, 6)
  k.flat(marquee(), 0, 3.53, -15.91, 5.35, 2.67)
  sound(k)
  const swing = stageLights(k)
  backbar(k, 6.06, -4.65, 5, true)
  k.label('THE BLUEBIRD', 5.54, 2.27, -4.65, 3.6, 0.53, -pi / 2, '#0a1029', '#38c6f4')
  for (const z of [-1, -3.6, -6.2, -8.8]) {
    k.bar(boards, [-4.87, 1, z], [-4.87, 1.08, z], 0.555, 0.555, 28)
    k.bar(k.black, [-4.87, 0, z], [-4.87, 1, z], 0.074)
    k.bar(k.black, [-4.87, 0, z], [-4.87, 0.1, z], 0.128, 0.385)
    k.shade(-4.87, z, 1.76, 1.76)
    k.block(-4.87, z, 1.11, 1.11)
  }
  k.point(-2.05, 3.51, -11.45, 46, 10, 0xff286e)
  k.point(2.33, 3.4, -12.24, 56, 11, 0x35beff)
  k.point(3.6, 3.1, -4.5, 22, 7, 0xf49c64)
  if (!phone && !safeStart) k.point(-2.92, 3.56, -4.9, 29, 8, 0x4c65ff)
  const crowd = patrons(
    k,
    [
      [-0.46, 0.75, -13.51, 0, 0],
      [-1.23, 0, -6.67, 2.6, 5],
      [1.45, 0, -5.9, -2.7, 2],
      [-2.7, 0, -9.4, 2.3, 4],
      [1.12, 0, -9.42, -2.88, 3],
      [-1.29, 0, -10.04, 2.91, 1],
      [1.86, 0, -3.42, -2.25, 0],
      [-2.43, 0, -4, 2.84, 4],
      [2.79, 0, -9.86, -2.48, 5],
      [-2.98, 0, -7.67, 2.25, 3],
      [1.99, 0, -7.72, -2.61, 1],
      [-1.67, 0, -8.16, 2.51, 2],
    ],
    true,
  )
  k.done()
  let t = 0
  swing(0)
  return {
    scene: k.scene,
    allowed: (x: number, z: number) => Math.abs(x) < 6 && z > -11.35 && z < 1.45 && k.clear(x, z),
    update(dt: number, camera: T.PerspectiveCamera, still: boolean) {
      if (!still) swing((t += dt))
      crowd(still ? 0 : dt, camera)
    },
    leave() {},
  }
}
