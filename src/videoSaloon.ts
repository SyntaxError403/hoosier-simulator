import * as T from 'three/webgpu'
import { RoomKit, finish, glowing, paint, pattern, rug, seeded, wood } from './campusFurniture'
import { activity } from './studentActivities'
import { sunglasses } from './people'
import { parts } from './streetParts'
import { studentRig } from './life'
import { phone } from './resources'

// Local metres, playing cloth level. The playable balls are owned by the pool game.
export const vidTable = { x: 0, y: 4.82, z: -19 }
const pi = Math.PI
const sides = [-1, 1]
const ground = 4,
  toe = -1.7,
  run = 6.72,
  top = toe - run,
  ceiling = 7.32

// Original enamel signs, concert bills and pennants inspired by the plate-covered
// ceiling in the pool room. Use one repeated sheet instead of dozens of textures.
function bills() {
  const random = seeded(1980)
  return paint(1024, 1024, (c) => {
    c.fillStyle = '#241c22'
    c.fillRect(0, 0, 1024, 1024)
    const slogans = [
      'THE VID',
      '8',
      'LAGER',
      'MIDWEST',
      'B-TOWN',
      'PILSNER',
      'INDIANA',
      'DARTS',
      '★',
      '7th St.',
      '1980',
      'WALNUT',
    ]
    for (let i = 0; i < 55; i++) {
      c.save()
      c.translate((i % 6) * 166 + 87, Math.floor(i / 6) * 112 + 52)
      c.rotate(random() * 1.35 - 0.68)
      c.fillStyle = ['#8b2517', '#2c4751', '#745729', '#1c1a1b', '#852e2e', '#164640', '#273275'][i % 7]
      c.beginPath()
      if (i % 3) c.roundRect(-87, -40, 174, 80, 7)
      else c.arc(0, 0, 56, 0, pi * 2)
      c.fill()
      c.strokeStyle = '#f0d9a9'
      c.lineWidth = 2
      c.stroke()
      c.fillStyle = '#f8ddad'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = i % 3 ? '900 36px Georgia' : '900 51px Georgia'
      c.fillText(slogans[Math.floor(random() * slogans.length)], 0, 2, i % 3 ? 155 : 94)
      if (i % 3) {
        c.font = 'bold 10px Arial'
        c.fillText('★     B L O O M I N G T O N     ★', 0, 28)
        c.fillRect(-37, -26, 74, 2)
      }
      c.restore()
    }
  })
}

// Screenprinted stair posters. Separate from the ceiling so motifs stay
// legible from the lower landing and work at oblique viewing angles.
function print(style: number) {
  const [bg, fg, ink] = [
    ['#102124', '#e4b269', '#bd3f20'],
    ['#d5ac78', '#1c141d', '#814026'],
    ['#471313', '#ffcc8c', '#191221'],
    ['#211827', '#d6d0b1', '#247d80'],
  ][style]
  return pattern(
    paint(256, 384, (c) => {
      c.fillStyle = bg
      c.fillRect(0, 0, 256, 384)
      c.strokeStyle = fg
      c.lineWidth = 3
      c.strokeRect(9, 9, 238, 366)
      c.translate(128, 192)
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillStyle = fg
      c.font = 'bold 18px Georgia'
      c.fillText('★   THE VID   ★', 0, -148)
      c.font = '900 43px Georgia'
      c.fillText(['8 BALL', 'WALNUT', 'DARTS', 'VINYL'][style], 0, 109, 193)
      c.font = 'bold 13px Arial'
      c.fillText('BLOOMINGTON   •   IN', 0, 152)
      c.translate(0, -21)
      for (let i = 0; i < 24; i++) {
        c.rotate(pi / 12)
        c.fillStyle = i % 2 ? ink : fg
        c.fillRect(-5, 39, 10, i % 2 ? 58 : 52)
      }
      for (const [radius, fill] of [
        [79, ink],
        [73, bg],
        [62, '#161416'],
        [35, fg],
      ] as const) {
        c.fillStyle = fill
        c.beginPath()
        c.arc(0, 0, radius, 0, pi * 2)
        c.fill()
      }
      c.fillStyle = '#171113'
      c.font = 'bold 49px Georgia'
      c.fillText(['8', 'W', '◆', '•'][style], 0, 3)
    }),
    1,
    1,
  )
}

// Nautical flash on the long red wall, opposite a run of old framed bills.
function mural() {
  return pattern(
    paint(1024, 192, (c) => {
      const random = seeded(710)
      c.fillStyle = '#ddbd8d'
      c.fillRect(0, 0, 1024, 192)
      c.fillStyle = '#56291522'
      for (let j = 0; j < 12000; j++) c.fillRect(random() * 1024, random() * 192, random() * 3, 2)
      c.strokeStyle = '#382126'
      c.lineWidth = 3
      c.strokeRect(8, 8, 1008, 176)
      c.translate(512, 96)
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillStyle = '#692317'
      c.font = 'italic bold 76px Georgia'
      c.fillText('Video Saloon', 0, -6)
      c.fillStyle = '#33201f'
      c.font = 'bold 14px Georgia'
      c.fillText('S E V E N T H     ★     W A L N U T', 0, 50)
      for (const s of sides) {
        c.save()
        c.translate(345 * s, 5)
        c.lineWidth = 9
        c.beginPath()
        c.arc(0, -58, 11, 0, pi * 2)
        c.stroke()
        c.beginPath()
        c.moveTo(0, -47)
        c.lineTo(0, 60)
        c.moveTo(-38, -28)
        c.lineTo(38, -28)
        c.stroke()
        c.beginPath()
        c.arc(0, 0, 60, 0.18, pi - 0.18)
        c.stroke()
        c.fillStyle = '#922018'
        c.font = '54px Georgia'
        c.fillText('★', 111 * s, 0)
        c.restore()
      }
    }),
    1,
    1,
  )
}

function dartFace() {
  return new T.MeshBasicMaterial({
    map: paint(256, 256, (c) => {
      c.translate(128, 128)
      c.fillStyle = '#170f0b'
      c.fillRect(-128, -128, 256, 256)
      const numbers = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5]
      for (const [i, n] of numbers.entries()) {
        for (const r of [100, 93, 62, 55]) {
          c.fillStyle =
            r === 100 || r === 62 ? (i % 2 ? '#0b6842' : '#af2624') : i % 2 ? '#e5ceb2' : '#13110d'
          c.beginPath()
          c.moveTo(0, 0)
          c.arc(0, 0, r, -0.55 * pi, -0.45 * pi)
          c.fill()
        }
        c.fillStyle = '#f6eac7'
        c.font = 'bold 14px Arial'
        c.textAlign = 'center'
        c.fillText(String(n), 0, -106)
        c.rotate(pi / 10)
      }
      for (const r of [11, 5]) {
        c.fillStyle = r === 5 ? '#b82621' : '#156341'
        c.beginPath()
        c.arc(0, 0, r, 0, pi * 2)
        c.fill()
      }
    }),
  })
}

function neon(text: string, color: string) {
  return new T.MeshBasicMaterial({
    map: paint(768, 192, (c) => {
      c.fillStyle = '#17111c'
      c.fillRect(0, 0, 768, 192)
      c.strokeStyle = color
      c.lineWidth = 5
      c.beginPath()
      c.roundRect(15, 14, 738, 164, 35)
      c.stroke()
      c.shadowColor = color
      c.shadowBlur = 23
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = 'italic 900 114px Georgia'
      c.fillStyle = '#ffecdd'
      for (let j = 0; j < 4; j++) c.fillText(text, 384, 96, 691)
    }),
  })
}

function doorUniform(model: T.Object3D) {
  sunglasses(model)
  model.traverse((mesh) => {
    if (!(mesh instanceof T.SkinnedMesh)) return
    // The underlying student geometry and textures are shared across campus.
    // Give only the door attendant an independent color attribute.
    const g = new T.BufferGeometry().copy(mesh.geometry)
    mesh.geometry = g
    const { skinIndex, color } = g.attributes
    const shirt = mesh.skeleton.bones.map((b: T.Bone) =>
      /^(chest|spine|shoulder_|upperarm_|forearm_)/.test(b.name),
    )
    for (let i = 0; i < color.count; i++) if (shirt[skinIndex.getX(i)]) color.setXYZ(i, 0.067, 0.055, 0.05)
  })
  const hair = new T.Group()
  const p = parts(hair, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.67 }))
  const random = seeded(77)
  for (const s of sides) {
    p.add(
      new T.SphereGeometry(1, 20, 12)
        .scale(0.073, 0.054, 0.115)
        .rotateZ(-s * 0.38)
        .translate(s * 0.032, 0.113, -0.007),
      0x42291a,
    )
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * 2.27 - 0.69
      const x = s * Math.cos(a),
        z = -Math.sin(a)
      const curve = new T.CatmullRomCurve3([
        new T.Vector3(s * 0.011, 0.161, 0.083 * z),
        new T.Vector3(x * 0.096, 0.095, z * 0.119),
        new T.Vector3(x * 0.107, 0.014, z * 0.115),
        new T.Vector3(x * 0.116, -0.077, z * 0.123),
        new T.Vector3(x * 0.129, -0.153 - random() * 0.043, z * 0.122 + 0.029),
      ])
      p.add(new T.TubeGeometry(curve, 10, 0.012, 5), [0x42291a, 0x462b1e, 0x563524, 0x3d271a][i % 4])
    }
  }
  p.done()
  model.getObjectByName('head')!.add(hair)
  const patch = new T.Mesh(
    new T.PlaneGeometry(0.102, 0.115),
    new T.MeshBasicMaterial({
      map: paint(128, 144, (c) => {
        c.fillStyle = '#17191f'
        c.fillRect(0, 0, 128, 144)
        c.strokeStyle = '#f8efdd'
        c.lineWidth = 4
        c.beginPath()
        c.roundRect(9, 6, 110, 104, 18)
        c.stroke()
        c.fillStyle = '#f8efdd'
        c.textAlign = 'center'
        c.font = 'bold 18px Arial'
        c.fillText('THE VID', 64, 31)
        c.font = '58px Georgia'
        c.fillText('★', 64, 89)
        c.font = 'bold 22px Arial'
        c.fillText('SECURITY', 64, 137, 118)
      }),
    }),
  )
  patch.position.set(0.099, 1.248, 0.248)
  patch.rotation.set(0.115, 0.29, 0)
  model.parent!.add(patch)
}

export function videoSaloon() {
  const k = new RoomKit('Video Saloon · Seventh & Walnut', true)
  k.scene.children.forEach((o) => {
    if (o instanceof T.HemisphereLight) {
      o.intensity = 0.61
      o.color.setHex(0xc7d3ff)
    }
    if (o instanceof T.DirectionalLight) o.intensity = 0.24
  })
  const random = seeded(105)
  const panel = wood(0x9e422b, 9, 0.46),
    oak = wood(0x94553c, 8, 0.48),
    iron = k.black,
    gold = finish(0xd5a959, 0.26, 0.24)
  const posters = [0, 1, 2, 3].map(print)
  const paper = pattern(bills(), 2, 2),
    flooring = wood(0x885844, 12, 0.43, 9, 5)
  const red = glowing(0xff2642),
    warm = glowing(0xffd38b),
    blue = glowing(0x60cce4)
  const wall = pattern(
    paint(512, 512, (c) => {
      c.fillStyle = '#563931'
      c.fillRect(0, 0, 512, 512)
      for (let j = 0; j < 20; j++)
        for (let i = -1; i < 7; i++) {
          const x = i * 85.33 + (j % 2) * 42.67,
            y = j * 25.6
          c.fillStyle = 'hsl(' + (9 + random() * 13) + ' 30% ' + (36 + random() * 12) + '%)'
          c.fillRect(x, y, 83.5, 24)
          for (let p = 0; p < 40; p++) {
            c.fillStyle = p % 2 ? '#21120f1c' : '#ffd7ac17'
            c.fillRect(x + random() * 80, y + random() * 23, 4, 2)
          }
        }
    }),
    5,
    2,
  )

  // Steep straight flight with worn nosings, wall-mounted rails and flyposted walls.
  k.box(oak, 0, -0.07, -0.2, 2.55, 0.14, 3)
  k.box(wall, 0, 2, 1.27, 2.55, 4, 0.16)
  k.box(panel, 0, 1.15, 1.17, 1.5, 2.3, 0.09)
  k.label('EXIT', 0, 2.52, 1.16, 0.65, 0.25, pi, '#8c1217')
  for (let i = 0; i < 24; i++) {
    const y = ((i + 1) * ground) / 24,
      z = toe - ((i + 0.5) * run) / 24
    k.box(oak, 0, y - 0.09, z, 2.44, 0.18, run / 24)
    k.box(iron, 0, y - 0.013, z + 0.123, 2.44, 0.031, 0.054)
    k.box(gold, 0, y + 0.003, z + 0.11, 2.41, 0.006, 0.009)
  }
  for (const s of sides) {
    k.box(wall, s * 1.285, 3.65, -3.58, 0.14, 7.4, 9.72)
    k.bar(oak, [1.065 * s, 1, toe + 0.6], [1.065 * s, 1, toe], 0.048)
    k.bar(oak, [1.065 * s, 1, toe], [1.065 * s, 5, top], 0.048)
    for (let i = 0; i <= 8; i++) {
      const z = toe - (i * run) / 8,
        y = 1 + i * 0.5
      k.bar(iron, [1.065 * s, y, z], [1.21 * s, y - 0.15, z], 0.028)
      if (i % 2 === 0) {
        k.box(iron, s * 1.196, y + 1, z, 0.04, 1.01, 0.72)
        k.flat(posters[(i / 2 + (s === 1 ? 2 : 0)) % 4], s * 1.17, y + 1, z, 0.66, 0.94, (-s * pi) / 2)
      }
    }
  }
  k.box(iron, 0, 7.39, -3.6, 2.5, 0.14, 9.74)
  k.box(iron, 0, 6.98, top, 2.6, 0.69, 0.18)
  k.flat(neon('VIDEO SALOON', '#ff3722'), 0, 6.97, top + 0.1, 2.19, 0.548)
  k.point(0, 3.32, -2.9, 8, 6)
  k.point(0, 6.13, -8.88, 8, 5, 0xffc99b)
  for (const s of sides)
    for (const z of [-1.42, -4.9, -7.8]) {
      const y = 2.68 + Math.max(0, (-z + toe) / run) * ground
      k.box(iron, s * 1.15, y, z, 0.13, 0.145, 0.5)
      k.box(warm, s * 1.079, y, z, 0.035, 0.083, 0.43)
    }

  // Main bar opens onto the pool room through the breezeway between the booths.
  k.box(flooring, 0, 3.915, -18.41, 15.2, 0.17, 19.98)
  k.box(iron, 0, ceiling + 0.07, -12.21, 15.2, 0.14, 7.58)
  k.box(paper, 0, ceiling + 0.07, -22.2, 15.2, 0.14, 12.4)
  k.box(wall, 0, 5.65, -28.49, 15.2, 3.4, 0.18)
  k.box(panel, 0, 4.56, -28.36, 15.2, 1.12, 0.1)
  for (const s of sides) {
    k.box(wall, 4.435 * s, 5.65, -8.32, 6.43, 3.4, 0.2)
    k.box(wall, 7.68 * s, 5.65, -18.41, 0.16, 3.4, 20)
    k.box(panel, 7.555 * s, 4.55, -18.41, 0.1, 1.1, 20)
    k.box(oak, 7.43 * s, 5.13, -18.41, 0.36, 0.075, 20)
    k.bar(k.silver, [2.8 * s, 7.08, top], [2.8 * s, 7.08, -16], 0.17, 0.17, 18)
    for (let j = 0; j < 8; j++) k.bar(iron, [2.8 * s, 7.08, top - j], [2.8 * s, 7.08, top - j - 0.035], 0.18)
    k.box(iron, 4.59 * s, 7.08, -15.3, 6.1, 0.42, 0.16)
    k.box(oak, s * 1.62, 5.49, -15.3, 0.19, 2.98, 0.19)
    k.block(1.62 * s, -15.3, 0.19, 0.19)
    for (let j = 0; j < 62; j++)
      k.add(
        new T.SphereGeometry(0.026, 6, 5),
        j % 3 ? red : warm,
        j * 0.24 - 7.32,
        6.85 - 0.18 * Math.sin((j * pi) / 15) ** 2,
        -15.17,
      )
  }
  k.flat(neon('BILLIARDS', '#26caff'), 0, 6.92, -15.2, 2.03, 0.48)
  k.flat(neon('THE VID', '#fe293e'), 0, 6.25, -28.32, 2.76, 0.69)
  k.label('B L O O M I N G T O N   •   I N D I A N A', 0, 5.68, -28.32, 2.76, 0.22, 0, '#241c19', '#e0ba7a')
  const vinyl = finish(0x782123, 0.31)
  function stool(x: number, z: number, h = 0.75) {
    k.shade(x, z, 0.98, 0.93, 4.008)
    k.bar(vinyl, [x, 4 + h - 0.09, z], [x, 4 + h, z], 0.19, 0.2, 20)
    k.bar(iron, [x, 4 + h - 0.115, z], [x, 4 + h - 0.09, z], 0.2, 0.2, 18)
    for (const a of sides)
      for (const b of sides)
        k.bar(iron, [x + a * 0.15, 4, z + b * 0.15], [x + a * 0.1, 4 + h - 0.1, z + b * 0.1], 0.017)
    k.add(new T.TorusGeometry(0.195, 0.012, 5, 16), k.silver, x, 4.24, z, 0, pi / 2)
  }
  // Original seated host, at the ledger on the landing. No motion or portrait capture.
  function person(id: number, x: number, z: number, yaw: number, seat: number, host = false) {
    void studentRig(id)
      .then(({ model }) => {
        const actor = new T.Group()
        actor.name = host ? 'Mike · Door host' : 'Pool room regular'
        actor.add(model)
        const pose = activity(actor, model, 'book', id, seat, seat - 0.47)
        pose(0, 0)
        actor.getObjectByName('Annotated textbook')?.removeFromParent()
        if (host) doorUniform(model)
        model.getObjectByName('head')?.rotateX(host ? -0.82 : -0.53)
        actor.position.set(x, 4, z)
        actor.rotation.y = yaw
        k.scene.add(actor)
      })
      .catch(() => {
        /* Keep the landing and room available if the shared rig is unavailable. */
      })
  }
  // Leave the width of a landing in front of the desk so the host is visible in portrait.
  stool(-0.97, -11.84, 0.72)
  person(5, -0.97, -11.84, 0.46, 0.72, true)
  k.block(-0.91, -11.63, 0.89, 1.15)
  k.box(oak, -0.83, 4.43, -11.23, 0.74, 0.86, 0.23)
  k.box(iron, -0.83, 4.9, -11.31, 0.83, 0.08, 0.52, 0.022)
  k.box(0xe1d2b9, -0.83, 4.942, -11.39, 0.387, 0.006, 0.295)
  for (let j = 0; j < 10; j++) k.box(0x7a7771, -0.83, 4.946, -11.51 + j * 0.027, 0.334, 0.001, 0.0015)
  k.bar(iron, [-0.585, 4.948, -11.37], [-0.526, 4.948, -11.22], 0.006)
  k.label('MIKE', -0.83, 4.69, -11.1, 0.56, 0.17, 0, '#251c1b', '#ffddb6')
  k.label('HAVE ID READY', -0.83, 4.39, -11.1, 0.69, 0.142, 0, '#872127', '#fff4dc', 'bold 79px Arial')
  k.box(iron, -1.15, 5.03, -11.27, 0.082, 0.19, 0.085)
  k.box(red, -1.15, 5.124, -11.27, 0.083, 0.012, 0.074)
  k.box(vinyl, -1.38, 5.65, -12.35, 1.24, 3.33, 0.39)
  k.block(-1.38, -12.35, 1.24, 0.39)
  k.box(oak, -0.77, 5.65, -12.14, 0.086, 3.33, 0.05)
  k.label('21+ ONLY', -1.38, 6.43, -12.143, 1.05, 0.34, 0, '#ae1621')
  k.label('NO SMOKING', -1.702, 5.476, -12.143, 0.473, 0.141, 0, '#e3ba65', '#301914', 'bold 74px Arial')
  k.label(
    'VALID ID REQUIRED',
    -1.702,
    5.315,
    -12.143,
    0.473,
    0.131,
    0,
    '#eee2c8',
    '#301914',
    'bold 74px Arial',
  )
  const greeting = new T.Sprite(
    new T.SpriteMaterial({
      map: paint(512, 132, (c) => {
        c.fillStyle = '#241b17'
        c.beginPath()
        c.roundRect(0, 0, 512, 132, 24)
        c.fill()
        c.fillStyle = '#ffbd7b'
        c.font = 'bold 28px Arial'
        c.fillText('MIKE', 26, 43)
        c.fillStyle = '#fff4dd'
        c.font = '34px Georgia'
        c.fillText('Table one’s open. You break!', 26, 98, 460)
      }),
      transparent: true,
      depthWrite: false,
    }),
  )
  greeting.position.set(-0.62, 5.93, -11.58)
  greeting.scale.set(1.14, 0.294, 1)
  greeting.visible = false
  k.scene.add(greeting)
  // Varnished counter, backbar rails, mirrored bottle shelves and brass taps.
  k.box(panel, -5.39, 4.51, -11.57, 0.74, 1.02, 5.82)
  k.box(oak, -5.39, 5.09, -11.57, 1.06, 0.14, 5.97, 0.05)
  k.box(gold, -4.847, 5.08, -11.57, 0.027, 0.034, 5.87)
  k.bar(gold, [-4.77, 4.18, -8.71], [-4.77, 4.18, -14.46], 0.035)
  k.block(-6.2, -11.57, 2.75, 6.06)
  k.box(iron, -7.39, 5.32, -11.61, 0.27, 2.58, 5.93)
  const glass = [
    finish(0x295039, 0.17),
    finish(0xac622e, 0.15),
    finish(0x77503e, 0.14),
    finish(0xbac8c2, 0.16),
  ]
  for (let j = 0; j < 3; j++) {
    const y = 4.97 + 0.456 * j
    k.box(oak, -7.12, y, -11.6, 0.46, 0.056, 5.8)
    k.box(warm, -7.23, y + 0.22, -11.6, 0.042, 0.404, 5.67)
    k.bar(gold, [-6.9, y + 0.088, -8.79], [-6.9, y + 0.088, -14.38], 0.011)
    for (let i = 0; i < 40; i++) {
      const z = -8.89 - i * 0.139,
        r = 0.04 + 0.012 * random(),
        m = glass[Math.floor(4 * random())]
      const h = y + 0.19 + random() * 0.074
      k.bar(m, [-7.046, y + 0.02, z], [-7.046, h, z], r, r, 8)
      k.bar(m, [-7.046, h, z], [-7.046, h + 0.04, z], 0.018, r, 8)
      k.bar(m, [-7.046, h + 0.04, z], [-7.046, h + 0.12, z], 0.018, 0.018, 8)
      k.bar(
        i % 4 === 1 ? vinyl : 0xf4e4ba,
        [-7.046, h - 0.12, z],
        [-7.046, h - 0.04, z],
        r + 0.001,
        r + 0.001,
        8,
      )
    }
  }
  for (let i = 0; i < 7; i++) {
    const z = -9 - i * 0.842
    stool(-4.42, z)
    k.block(-4.42, z, 0.39, 0.39)
    if (i % 2 === 0) {
      k.bar(iron, [-5.34, 6.27, z], [-5.34, ceiling, z], 0.012)
      k.bar(vinyl, [-5.34, 6.2, z], [-5.34, 6.41, z], 0.075, 0.253, 16)
      k.bar(k.lamp, [-5.34, 6.17, z], [-5.34, 6.201, z], 0.216, 0.216, 16)
    }
  }
  if (!phone) {
    person(3, -4.42, -12.368, -pi / 2, 0.75)
    k.block(-4.42, -12.368, 0.68, 0.72)
  }
  for (let i = 0; i < 6; i++) {
    const z = -10.62 - 0.13 * i
    k.bar(k.silver, [-5.48, 5.15, z], [-5.48, 5.5, z], 0.032)
    k.bar(k.silver, [-5.48, 5.47, z], [-5.63, 5.41, z], 0.018)
    k.bar([vinyl, gold, iron][i % 3], [-5.48, 5.5, z], [-5.45, 5.65, z], 0.038, 0.02)
  }
  k.flat(neon('D R A F T', '#fab50b'), -7.21, 6.58, -11.54, 1.82, 0.45, pi / 2)
  k.point(-5.97, 6.01, -11.5, 14, 6)
  const darts = dartFace()
  for (let i = 0; i < 4; i++) {
    const z = -10.01 - 1.26 * i
    k.box(oak, 7.31, 5.68, z, 0.24, 1.26, 1.25)
    k.box(0xad2322, 7.18, 5.68, z, 0.04, 1.16, 0.98)
    k.add(new T.CylinderGeometry(0.316, 0.316, 0.096, 36), iron, 7.129, 5.68, z, 0, 0, pi / 2)
    k.add(new T.CircleGeometry(0.31, 48), darts, 7.077, 5.68, z, -pi / 2)
    k.box(iron, 7.14, 6.36, z, 0.58, 0.176, 1.25)
    k.box(k.lamp, 6.94, 6.261, z, 0.084, 0.02, 1.09)
    k.box(0xb9afa4, 4.71, 4.003, z, 0.041, 0.005, 1.04)
  }
  k.block(7.25, -11.9, 0.69, 5.6)
  k.flat(neon('THE VID   ★   DART ROOM', '#ef3440'), 7.134, 6.78, -11.86, 3.34, 0.486, -pi / 2)
  k.point(6.31, 6.1, -11.8, 16, 6, 0xffe1ad)
  // Sit-down booths along the front wall and metal-legged café furniture.
  for (const x of [3.4, 4.95]) {
    k.box(oak, x, 4.5, -9.15, 0.53, 1, 1.27)
    k.box(vinyl, x, 4.55, -9.15, 0.53, 0.145, 1.27, 0.055)
    k.box(vinyl, x + Math.sign(x - 4) * 0.25, 4.88, -9.15, 0.136, 0.55, 1.27, 0.05)
  }
  k.box(oak, 4.175, 4.81, -9.15, 0.76, 0.091, 1.27, 0.036)
  k.bar(iron, [4.175, 4, -9.15], [4.175, 4.82, -9.15], 0.07)
  k.block(4.18, -9.15, 2.22, 1.27)
  k.flat(paper, 4.1, 5.88, -8.45, 3.6, 1.7, pi)
  for (const x of [-2.9, 2.9]) {
    const z = -13.6
    k.box(0xc0ad87, x, 4.765, z, 1.2, 0.089, 1.37, 0.018)
    for (const s of sides)
      for (const a of sides)
        k.bar(k.silver, [x + s * 0.5, 4, z + a * 0.58], [x + s * 0.5, 4.74, z + a * 0.58], 0.023)
    for (const s of sides) stool(x, z + s, 0.49)
    k.block(x, z, 1.19, 2.42)
  }
  if (!phone) person(1, 2.9, -14.6, 0, 0.49)
  // Three-by-two array of coin-operated tables. Cushions finish at the edge
  // of the 50 by 100 inch playing surface. The first table has clear overhead
  // space for aiming. Its light is recessed, the other five lamps hang low.
  const cloth = rug(0x32ac90, 3, 5)
  const pocket = finish(0x090808)
  const sign = [neon('Lager', '#fd1736'), neon('LIGHT', '#244fff'), neon('Pilsner', '#ff991f')]
  const balls = [0xf4cc21, 0x2e519a, 0xc12519, 0x7726bb, 0xf58021, 0x286140, 0x7e1622, 0x111017]
  function table(x: number, z: number, n: number) {
    const y = vidTable.y
    k.block(x, z, 1.61, 2.88)
    k.shade(x, z, 3.73, 5.08, 4.012)
    for (const s of sides) k.shade(x, z + s * 0.93, 2.94, 3.21, 4.009)
    for (const s of sides)
      for (const b of sides) {
        const u = x + s * 0.545,
          v = z + b * 1.12
        k.bar(k.silver, [u, 4, v], [u, 4.074, v], 0.094, 0.137, 16)
        k.box(iron, u, 4.244, v, 0.211, 0.36, 0.234, 0.032)
      }
    k.box(iron, x, 4.52, z, 1.469, 0.428, 2.71, 0.054)
    k.box(oak, x, 4.681, z, 1.521, 0.24, 2.813, 0.043)
    k.box(iron, x, 4.76, z, 1.586, 0.074, 2.881, 0.03)
    k.box(cloth, x, y - 0.014, z, 1.3, 0.028, 2.567)
    for (const s of sides) {
      k.box(gold, x + s * 0.743, 4.502, z, 0.018, 0.178, 0.27)
      k.box(iron, x + s * 0.755, 4.517, z, 0.015, 0.12, 0.187)
      for (const d of sides) k.box(k.silver, x + s * 0.765, 4.526, z + d * 0.038, 0.021, 0.064, 0.014)
      k.box(iron, x, 4.52, z + s * 1.363, 0.91, 0.165, 0.033, 0.012)
      k.box(k.silver, x, 4.429, z + s * 1.378, 0.938, 0.016, 0.042)
      k.box(oak, x, y + 0.009, z + s * 1.367, 1.227, 0.078, 0.14, 0.012)
      k.box(cloth, x, y + 0.015, z + s * 1.294, 1.13, 0.053, 0.048, 0.012)
      for (const b of sides) {
        k.box(oak, x + s * 0.727, y + 0.009, z + b * 0.655, 0.141, 0.078, 1.18, 0.012)
        k.box(cloth, x + s * 0.657, y + 0.015, z + b * 0.641, 0.044, 0.053, 1.157, 0.012)
      }
      for (let i = -1; i <= 1; i++) {
        const v = z + i * 1.267
        k.bar(
          k.silver,
          [x + s * 0.718, y - 0.055, v + i * 0.074],
          [x + s * 0.718, y + 0.05, v + i * 0.074],
          0.083,
          0.083,
          18,
        )
        k.bar(pocket, [x + s * 0.642, y + 0.001, v], [x + s * 0.642, y + 0.051, v], 0.072, 0.068, 20)
        k.box(0xfaf0c4, x + i * 0.317, y + 0.05, z + s * 1.364, 0.023, 0.004, 0.023, 0, pi / 4)
      }
      for (let i = -3; i <= 3; i++)
        if (i) k.box(0xfaf0c4, x + s * 0.716, y + 0.05, z + 0.317 * i, 0.022, 0.004, 0.022, 0, pi / 4)
    }
    k.label(String(n), x + 0.605, 4.54, z + 1.36, 0.12, 0.13, 0, '#d8b36a', '#171519')
    if (n === 1) {
      k.box(iron, x, 7.289, z, 0.84, 0.061, 1.78)
      k.box(k.lamp, x, 7.246, z, 0.757, 0.023, 1.642)
      k.point(x, 6.61, z, 14, 4, 0xe3fbff)
      return
    }
    for (let i = 0; i < 10; i++) {
      const u = x + (random() - 0.5) * 0.965,
        v = z - 1.06 + i * 0.22
      k.add(new T.SphereGeometry(0.0286, 12, 8), i ? balls[i % 8] : 0xfff6e2, u, y + 0.0286, v)
      k.shade(u, v, 0.115, 0.113, y + 0.001)
    }
    for (const s of sides) {
      k.bar(iron, [x, 6.55, z + s * 0.48], [x, ceiling, z + s * 0.48], 0.012)
      k.box(n % 2 ? vinyl : 0x254289, x, 6.42, z + s * 0.722, 0.69, 0.288, 0.031)
      k.flat(sign[n % 3], x, 6.42, z + s * 0.74, 0.65, 0.216, s > 0 ? 0 : pi)
      k.box(n % 2 ? vinyl : 0x254289, x + s * 0.259, 6.42, z, 0.34, 0.025, 1.48, 0, 0, 0, -s * 1.024)
      k.flat(sign[n % 3], x + s * 0.274, 6.422, z, 1.27, 0.3, (s * pi) / 2, 0.55)
    }
    k.box(iron, x, 6.576, z, 0.361, 0.046, 1.484)
    k.box(k.lamp, x, 6.277, z, 0.676, 0.033, 1.443)
  }
  let tableIndex = 1
  for (const z of [-19, -24.67]) for (const x of [0, -4.14, 4.14]) table(x, z, tableIndex++)
  k.point(0, 6.29, -24.67, 16, 7, 0xdefff7)
  for (const s of sides) {
    k.point(s * 4.14, 6.29, -21.7, 21, 8, 0xe4fffe)
    for (let i = 0; i < 8; i++) stool(s * 6.95, -17.52 - i * 1.23)
    if (s < 0) k.flat(mural(), s * 7.465, 5.99, -22.01, 9.68, 1.59, (-s * pi) / 2)
    else
      for (let j = 0; j < 8; j++) {
        const z = -17.66 - j * 1.28
        k.box(iron, 7.504, 5.99, z, 0.067, 1.34, 0.964)
        k.flat(posters[j % 4], 7.465, 5.99, z, 0.88, 1.26, -pi / 2)
      }
    for (let i = 0; i < 3; i++)
      k.flat(sign[i], s * 7.44, 6.948, -18.12 - 3.73 * i, 1.76, 0.425, (-s * pi) / 2)
    k.block(s * 7.23, -21.81, 0.97, 9.18)
    // Wall rack, maple shafts and dark ferrules.
    for (const y of [4.22, 5.5]) k.box(oak, s * 2.36, y, -28.23, 1.12, 0.085, 0.19)
    for (let i = 0; i < 10; i++) {
      const x = s * 2.36 - 0.47 + i * 0.104
      k.bar(iron, [x, 4.22, -28.21], [x, 4.79, -28.21], 0.012, 0.019)
      k.bar(0xeec991, [x, 4.79, -28.21], [x, 5.69, -28.21], 0.006, 0.012)
      k.bar(blue, [x, 5.69, -28.21], [x, 5.711, -28.21], 0.006)
    }
    for (const x of [4.02, 6.12]) {
      k.box(oak, s * x, 5.917, -28.328, 1.64, 2.19, 0.121)
      k.box(0x241925, s * x, 5.917, -28.243, 1.46, 2.024, 0.063)
      for (let i = 0; i < 19; i++)
        k.box(0x6a5046, s * x, 5.01 + i * 0.099, -28.188, 1.44, 0.074, 0.071, 0, 0, -0.39)
      k.flat(sign[x > 5 ? 2 : 1], s * x, 6.27, -28.136, 1.38, 0.357)
    }
  }
  k.done()
  const view = new T.Vector3()
  return {
    scene: k.scene,
    step(x: number, z: number, _y: number) {
      if (z > 1 || z < -28 || Math.abs(x) > 7.2) return
      if (z > top - 0.23 && Math.abs(x) > 0.858) return
      if (!k.clear(x, z)) return
      return ground * T.MathUtils.clamp((toe - z) / run, 0, 1)
    },
    update(_dt: number, camera: T.PerspectiveCamera, _still: boolean) {
      const { x, z } = camera.position
      greeting.visible = z < -7.63 && z > -11.24 && Math.abs(x) < 1.48
      if (greeting.visible) {
        // Fit the sign into the visible portion of the landing in portrait mode.
        camera.updateMatrixWorld()
        view.copy(greeting.position).applyMatrix4(camera.matrixWorldInverse)
        const space = -view.z / camera.projectionMatrix.elements[0] - Math.abs(view.x)
        const width = Math.min(1.14, 1.84 * space)
        greeting.visible = width > 0.33
        if (greeting.visible) greeting.scale.set(width, (width * 132) / 512, 1)
      }
    },
    leave() {
      greeting.visible = false
    },
  }
}
