import * as T from 'three/webgpu'
import { RoomKit, wood, glowing, paint, finish } from './campusFurniture'
import { brickwork, patrons } from './walnutKit'
import { phone, safeStart } from './resources'

const pi = Math.PI
// The Comedy Attic, 123 S Walnut at Fourth. The club is upstairs from the
// street door: a black drop-tile ceiling hung under the old water-damaged
// cathedral roof, small tables packed close, red chairs, red and mustard walls
// hung with framed posters, and a barely raised stage against bare brick under
// a black scalloped valance, with the grey stair-step logo panel, PA speakers,
// a stool and a mic stand. After:
//  Visit Bloomington room photo: https://www.visitbloomington.com/listing/the-comedy-attic/1035/
//  IDS stage photos 2015–2025, e.g. https://snworksceo.imgix.net/ids/19edcf61-2745-40d0-b393-6ace93155761.sized-1000x1000.jpg
//    and https://snworksceo.imgix.net/ids/2c9d5562-75b4-457f-b04e-667628300a12.sized-1000x1000.jpg
//  IDS 2025-04 (drop ceiling, 164 seats, stairs only): https://www.idsnews.com/article/2025/05/behind-closed-doors-former-comedy-attic-employees-comedians-allege-pattern-of-manipulation-from-owner
// Room: x ±4.8, stage at −z, the stair door at z ≈ 1.6.
export const featuring = 'Parker Busick'
const ceiling = 2.92,
  riser = 0.22

export function showPoster(width = 512, height = 768) {
  return paint(width, height, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#1a1216')
    g.addColorStop(1, '#3b1018')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#e8b54a'
    c.lineWidth = w * 0.02
    c.strokeRect(w * 0.04, h * 0.03, w * 0.92, h * 0.94)
    c.textAlign = 'center'
    c.fillStyle = '#f5e9d2'
    c.font = `bold ${w * 0.075}px Georgia`
    c.fillText('THE COMEDY ATTIC', w / 2, h * 0.11, w * 0.84)
    c.font = `italic ${w * 0.06}px Georgia`
    c.fillStyle = '#e8b54a'
    c.fillText('Tonight · Live stand-up', w / 2, h * 0.18, w * 0.84)
    // Mic silhouette.
    c.fillStyle = '#f5e9d2'
    c.beginPath()
    c.ellipse(w / 2, h * 0.33, w * 0.07, w * 0.1, 0, 0, pi * 2)
    c.fill()
    c.fillRect(w / 2 - w * 0.012, h * 0.39, w * 0.024, h * 0.2)
    c.fillRect(w / 2 - w * 0.09, h * 0.59, w * 0.18, h * 0.012)
    c.fillStyle = '#e8b54a'
    c.font = `${w * 0.06}px Georgia`
    c.fillText('FEATURING', w / 2, h * 0.7, w * 0.8)
    c.fillStyle = '#ffffff'
    c.font = `bold ${w * 0.13}px Georgia`
    const [first, ...rest] = featuring.toUpperCase().split(' ')
    c.fillText(first, w / 2, h * 0.79, w * 0.86)
    c.fillText(rest.join(' '), w / 2, h * 0.88, w * 0.86)
    c.font = `${w * 0.04}px Arial`
    c.fillStyle = '#cdb9a0'
    c.fillText('123 S WALNUT  ·  BLOOMINGTON', w / 2, h * 0.94, w * 0.8)
  })
}

export function comedyAttic() {
  const k = new RoomKit('The Comedy Attic', true)
  for (const light of k.scene.children)
    if (light instanceof T.Light) {
      light.intensity *= 0.62
      light.color.set(0xffd9b0)
    }
  const boards = wood(0x2f2420, 12, 0.39, 8, 6),
    brick = brickwork(),
    red = finish(0x8e1d24, 0.85, 0),
    mustard = finish(0xc79a3c, 0.85, 0),
    tile = finish(0x121214, 0.95, 0),
    grid = finish(0x26262a, 0.5, 0.3),
    plaster = red
  // Shell: floor, red and mustard walls, black drop ceiling on a grid.
  k.box(boards, 0, -0.066, -5.5, 9.8, 0.13, 14.6)
  k.box(tile, 0, ceiling + 0.06, -5.5, 9.8, 0.1, 14.6)
  for (let x = -4.8; x <= 4.81; x += 1.2) k.box(grid, x, ceiling, -5.5, 0.03, 0.02, 14.6)
  for (let z = 1.8; z > -12.8; z -= 0.6) k.box(grid, 0, ceiling, z, 9.8, 0.02, 0.03)
  k.box(red, -4.9, ceiling / 2, -5.5, 0.14, ceiling, 14.6)
  k.box(mustard, 4.9, ceiling / 2, -5.5, 0.14, ceiling, 14.6)
  for (const s of [-1, 1]) k.box(k.black, s * 4.82, 0.06, -5.5, 0.04, 0.12, 14.6)
  // Recessed cans and a track of spots aimed at the stage.
  const can = glowing(0xfff0d8, 1.6)
  for (const z of [-7.8, -5.4, -3, -0.6])
    for (const x of [-3, 0, 3]) k.bar(can, [x, ceiling, z], [x, ceiling - 0.01, z], 0.09, 0.09, 14)
  k.box(k.black, 0, ceiling - 0.04, -8.6, 6.4, 0.05, 0.06)
  for (const x of [-2.4, -1.2, 1.2, 2.4]) {
    k.bar(k.black, [x, ceiling - 0.06, -8.6], [x, ceiling - 0.2, -8.75], 0.012)
    k.bar(k.black, [x, ceiling - 0.2, -8.7], [x, ceiling - 0.32, -8.95], 0.07, 0.09, 12)
  }
  // Stair door end.
  k.box(plaster, 0, ceiling / 2, 1.9, 9.8, ceiling, 0.14)
  k.box(k.black, -3.2, 1.05, 1.82, 1.1, 2.1, 0.08)
  k.label('EXIT', -3.2, 2.32, 1.8, 0.5, 0.2, pi, '#a90010')
  k.label('TO STREET ↓', -3.2, 1.25, 1.77, 0.8, 0.16, pi, '#1b1414', '#e8d5b5')

  // Stage: a low riser against bare brick under a black scalloped valance.
  const stageZ = -10.9
  k.box(brick, 0, 1.46, -12.85, 9.8, ceiling, 0.2)
  k.box(finish(0x1f3a3c, 0.7, 0), 0, riser / 2, stageZ, 6.4, riser, 3.6)
  k.box(k.black, 0, riser / 2, stageZ + 1.81, 6.4, riser, 0.02)
  k.block(0, stageZ, 6.4, 3.6, 0.05)
  const drape = finish(0x0c0c0e, 0.95, 0)
  k.box(drape, 0, ceiling - 0.14, -12.6, 9.8, 0.28, 0.08)
  for (let x = -4.4; x <= 4.41; x += 0.98) {
    const swag = new T.SphereGeometry(0.49, 14, 6, 0, pi * 2, pi / 2, pi / 2).scale(1, 0.62, 0.16)
    k.add(swag, drape, x, ceiling - 0.27, -12.58)
  }
  for (const s of [-1, 1]) k.box(drape, s * 4.4, 1.4, -12.4, 0.8, 2.8, 0.14)
  // Grey stair-step logo panel, as on the brick since the 2020s.
  const sign = paint(512, 512, (c, w) => {
    c.fillStyle = '#3b3d40'
    c.fillRect(0, 0, w, w)
    c.strokeStyle = '#c9c7c0'
    c.lineWidth = w * 0.035
    c.beginPath()
    c.moveTo(w * 0.06, w * 0.08)
    c.lineTo(w * 0.42, w * 0.08)
    c.lineTo(w * 0.42, w * 0.38)
    c.lineTo(w * 0.66, w * 0.38)
    c.lineTo(w * 0.66, w * 0.66)
    c.lineTo(w * 0.94, w * 0.66)
    c.lineTo(w * 0.94, w * 0.94)
    c.stroke()
    c.fillStyle = '#e6e3da'
    c.shadowColor = '#000'
    c.shadowBlur = 14
    c.shadowOffsetY = 8
    c.font = `bold ${w * 0.2}px "Arial Narrow", "Helvetica Neue", Arial`
    c.fillText('THE', w * 0.08, w * 0.3, w * 0.32)
    c.fillText('COMEDY', w * 0.08, w * 0.58, w * 0.56)
    c.font = `bold ${w * 0.24}px "Arial Narrow", "Helvetica Neue", Arial`
    c.fillText('ATTIC', w * 0.08, w * 0.88, w * 0.82)
  })
  k.box(k.black, -0.9, 1.62, -12.74, 2.1, 1.9, 0.03)
  k.flat(new T.MeshStandardMaterial({ map: sign, roughness: 0.6 }), -0.9, 1.62, -12.72, 2.04, 1.84)
  // PA speakers hung either side.
  for (const s of [-1, 1]) {
    k.box(0x111113, s * 3.5, 2.2, -12.4, 0.55, 0.85, 0.45)
    k.box(0x1d1d20, s * 3.5, 2.2, -12.17, 0.47, 0.74, 0.01)
  }
  // Mic, stand, stool and water.
  const steel = finish(0x2b2b2f, 0.3, 0.6)
  k.bar(steel, [0, riser, -10.35], [0, 1.4, -10.35], 0.012)
  k.bar(steel, [0, riser, -10.35], [0, riser + 0.02, -10.35], 0.16, 0.16, 16)
  k.bar(steel, [0, 1.4, -10.35], [0, 1.48, -10.22], 0.009)
  k.bar(0x111114, [0, 1.48, -10.22], [0, 1.54, -10.13], 0.02, 0.016)
  for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]])
    k.bar(k.black, [-1.55 + a * 0.14, riser, -11.2 + b * 0.14], [-1.55 + a * 0.12, riser + 0.74, -11.2 + b * 0.12], 0.018)
  k.bar(k.black, [-1.55, riser + 0.36, -11.2], [-1.55, riser + 0.38, -11.2], 0.16, 0.16, 16)
  k.bar(k.black, [-1.55, riser + 0.74, -11.2], [-1.55, riser + 0.78, -11.2], 0.18, 0.18, 18)
  k.bar(finish(0xbfe3f5, 0.1, 0), [-1.5, riser + 0.78, -11.2], [-1.5, riser + 1.0, -11.2], 0.032)
  // Spotlight cone and fixture.
    const cone = new T.MeshBasicMaterial({
    color: 0xfff1d6,
    transparent: true,
    opacity: 0.03,
    depthWrite: false,
    side: T.DoubleSide,
  })
  const beam = new T.Mesh(new T.ConeGeometry(1.1, 3.9, 24, 1, true), cone)
  beam.position.set(0, 1.55, -9.4)
  beam.rotation.x = -0.86
  k.scene.add(beam)

  // Posters for the featured act.
  const poster = new T.MeshStandardMaterial({ map: showPoster(), roughness: 0.7 })
  for (const s of [-1, 1])
    for (const z of [-8.4, -5.8, -3.2, -0.6]) {
      k.box(k.black, s * 4.81, 1.62, z, 0.04, 1.12, 0.78)
      k.flat(poster, s * 4.78, 1.62, z, 0.7, 1.05, (-s * pi) / 2)
    }
  k.box(k.black, 1.2, 1.45, 1.81, 0.78, 1.12, 0.04)
  k.flat(poster, 1.2, 1.45, 1.78, 0.7, 1.05, pi)
  k.label('FEATURING ' + featuring.toUpperCase(), 0, riser / 2, -9.085, 3.6, 0.22, 0, '#120d0d', '#e8b54a')

  // Small round two-tops in tight rows, with an aisle on the left.
  const top = wood(0x2b1b16, 2, 0.4, 1, 1),
    chair = finish(0xa3202a, 0.55, 0.05),
    flame = glowing(0xffb45a, 3)
  const tables: [number, number][] = []
  for (const z of [-8.3, -6.9, -5.5, -4.1, -2.7])
    for (const x of [-2.6, -1.25, 0.1, 1.45, 2.8]) tables.push([x, z])
  for (const [x, z] of tables) {
    k.bar(top, [x, 0.72, z], [x, 0.75, z], 0.3, 0.3, 20)
    k.bar(k.black, [x, 0, z], [x, 0.72, z], 0.025)
    k.bar(k.black, [x, 0, z], [x, 0.03, z], 0.2, 0.2, 14)
    k.bar(finish(0x7a1f24, 0.2, 0), [x, 0.75, z], [x, 0.82, z], 0.035, 0.03, 10)
    k.add(new T.SphereGeometry(0.014, 6, 4), flame, x, 0.835, z)
    k.block(x, z, 0.6, 0.6, 0.08)
    k.block(x, z + 0.48, 0.84, 0.36, 0.04)
    for (const dx of [-0.24, 0.24]) {
      const cz = z + 0.48
      k.box(chair, x + dx, 0.46, cz, 0.36, 0.04, 0.36)
      k.box(chair, x + dx, 0.72, cz + 0.17, 0.36, 0.48, 0.03)
      for (const a of [-1, 1])
        for (const b of [-1, 1]) k.bar(chair, [x + dx + a * 0.15, 0, cz + b * 0.15], [x + dx + a * 0.15, 0.45, cz + b * 0.15], 0.012)
      k.shade(x + dx, cz, 0.5, 0.5)
    }
  }
  // Back bar: a short counter by the door.
  k.box(wood(0x5a3424), 3.6, 0.52, 0.2, 2.2, 1.04, 0.6)
  k.box(wood(0x2b1b16), 3.6, 1.06, 0.2, 2.3, 0.06, 0.7)
  k.block(3.6, 0.2, 2.2, 0.6)
  for (let i = 0; i < 6; i++)
    k.bar(finish([0x4a6b3a, 0x7a3b1c, 0xc9b27a][i % 3], 0.15, 0), [2.75 + i * 0.32, 1.09, 0.35], [2.75 + i * 0.32, 1.38, 0.35], 0.035)

  k.point(0, 2.5, -9.6, phone ? 9 : 14, 6, 0xfff0d8)
  k.point(0, 2.3, -4.5, 7, 8, 0xff9a5c)
  if (!phone && !safeStart) k.point(3.5, 2.2, 0.4, 5, 5, 0xffc480)
  // The comedian at the mic, facing the room.
  const stage = patrons(k, [[0, riser + 0.01, -10.75, 0, 2]], false)
  k.done()
  return {
    scene: k.scene,
    allowed: (x: number, z: number) => Math.abs(x) < 4.55 && z > -9.0 && z < 1.45 && k.clear(x, z),
    update(dt: number, camera: T.PerspectiveCamera, still: boolean) {
      stage(still ? 0 : dt, camera)
    },
    leave() {},
  }
}
