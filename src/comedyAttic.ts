import * as T from 'three/webgpu'
import { RoomKit, wood, glowing, paint, finish } from './campusFurniture'
import { brickwork, patrons } from './walnutKit'
import { phone, safeStart } from './resources'

const pi = Math.PI
// The Comedy Attic, 123 S Walnut at Fourth. The club is upstairs from the
// street door, a low-ceilinged attic room with small tables packed close
// together facing a brick-backed stage (IDS, "Uncovering Bloomington", 2016).
// Room: x ±4.8, stage at −z, the stair door at z ≈ 1.6.
export const featuring = 'Parker Busick'
const ceiling = 2.72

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
  const boards = wood(0x3a2620, 12, 0.39, 8, 6),
    brick = brickwork(),
    plaster = finish(0x4a2126, 0.85, 0),
    joist = wood(0x241713, 6, 0.5, 2, 1),
    curtain = finish(0x5c0f1c, 0.92, 0)
  // Shell: floor, low flat ceiling with attic knee walls sloping to the sides.
  k.box(boards, 0, -0.066, -5.5, 9.8, 0.13, 14.6)
  k.box(0x16100f, 0, ceiling + 0.08, -5.5, 6.2, 0.14, 14.6)
  for (const s of [-1, 1]) {
    const slope = Math.atan2(ceiling - 1.9, 1.8)
    k.box(0x1d1514, s * 3.95, (ceiling + 1.9) / 2 + 0.06, -5.5, 2.0, 0.12, 14.6, 0, 0, 0, -s * slope)
    k.box(plaster, s * 4.9, 0.95, -5.5, 0.14, 1.9, 14.6)
    k.box(joist, s * 4.82, 0.12, -5.5, 0.06, 0.24, 14.6)
    for (let z = 1.2; z > -12.4; z -= 1.2) {
      k.box(joist, s * 3.95, (ceiling + 1.9) / 2, z, 2.0, 0.16, 0.12, 0, 0, 0, -s * slope)
    }
  }
  for (let z = 1.2; z > -12.4; z -= 1.2) k.box(joist, 0, ceiling - 0.04, z, 6.2, 0.16, 0.12)
  // Stair door end.
  k.box(plaster, 0, 1.4, 1.9, 9.8, 2.8, 0.14)
  k.box(k.black, -3.2, 1.05, 1.82, 1.1, 2.1, 0.08)
  k.label('EXIT', -3.2, 2.32, 1.8, 0.5, 0.2, pi, '#a90010')
  k.label('TO STREET ↓', -3.2, 1.25, 1.77, 0.8, 0.16, pi, '#1b1414', '#e8d5b5')

  // Stage: raised platform, brick back wall, red side curtains, sign.
  const stageZ = -10.9
  k.box(brick, 0, 1.4, -12.85, 9.8, 2.8, 0.2)
  k.box(k.black, 0, 0.18, stageZ, 5.6, 0.36, 3.6)
  k.box(0x2a1d18, 0, 0.365, stageZ, 5.64, 0.02, 3.64)
  k.block(0, stageZ, 5.6, 3.6, 0.05)
  for (const s of [-1, 1]) k.box(curtain, s * 3.35, 1.4, -12.6, 1.1, 2.8, 0.18)
  const sign = paint(1024, 256, (c, w, h) => {
    c.fillStyle = '#120d0d'
    c.fillRect(0, 0, w, h)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.shadowColor = '#ff5b4a'
    c.shadowBlur = 26
    c.fillStyle = '#ffd7c2'
    c.font = 'bold 120px Georgia'
    c.fillText('the comedy attic', w / 2, h / 2 + 6, w * 0.92)
  })
  k.flat(new T.MeshBasicMaterial({ map: sign, toneMapped: false }), 0, 2.18, -12.73, 3.4, 0.85)
  // Mic, stand, stool and water.
  const steel = finish(0x2b2b2f, 0.3, 0.6)
  k.bar(steel, [0, 0.38, -10.35], [0, 1.52, -10.35], 0.012)
  k.bar(steel, [0, 0.38, -10.35], [0, 0.4, -10.35], 0.16, 0.16, 16)
  k.bar(steel, [0, 1.52, -10.35], [0, 1.6, -10.22], 0.009)
  k.bar(0x111114, [0, 1.6, -10.22], [0, 1.66, -10.13], 0.02, 0.016)
  k.bar(k.black, [1.25, 0.38, -11.4], [1.25, 1.05, -11.4], 0.025)
  k.bar(k.black, [1.25, 1.05, -11.4], [1.25, 1.09, -11.4], 0.19, 0.19, 18)
  k.bar(finish(0xbfe3f5, 0.1, 0), [1.32, 1.09, -11.4], [1.32, 1.3, -11.4], 0.032)
  // Spotlight cone and fixture.
  k.bar(k.black, [0, ceiling - 0.05, -7.4], [0, ceiling - 0.3, -7.6], 0.11, 0.13)
  const cone = new T.MeshBasicMaterial({
    color: 0xfff1d6,
    transparent: true,
    opacity: 0.06,
    depthWrite: false,
    side: T.DoubleSide,
  })
  const beam = new T.Mesh(new T.ConeGeometry(1.1, 3.9, 24, 1, true), cone)
  beam.position.set(0, 1.55, -9.4)
  beam.rotation.x = -0.86
  k.scene.add(beam)

  // Posters for the featured act.
  const poster = new T.MeshStandardMaterial({ map: showPoster(), roughness: 0.7 })
  for (const s of [-1, 1]) {
    k.box(k.black, s * 4.81, 1.42, -2.2, 0.04, 1.12, 0.78)
    k.flat(poster, s * 4.78, 1.42, -2.2, 0.7, 1.05, (-s * pi) / 2)
  }
  k.box(k.black, 1.2, 1.45, 1.81, 0.78, 1.12, 0.04)
  k.flat(poster, 1.2, 1.45, 1.78, 0.7, 1.05, pi)
  k.label('FEATURING ' + featuring.toUpperCase(), 0, 0.2, -9.09, 3.6, 0.22, 0, '#120d0d', '#e8b54a')

  // Small round two-tops in tight rows, with an aisle on the left.
  const top = wood(0x2b1b16, 2, 0.4, 1, 1),
    chair = finish(0x1a1414, 0.5, 0.1),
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

  k.point(0, 2.3, -9.6, phone ? 9 : 14, 6, 0xfff0d8)
  k.point(0, 2.3, -4.5, 7, 8, 0xff9a5c)
  if (!phone && !safeStart) k.point(3.5, 2.2, 0.4, 5, 5, 0xffc480)
  // The comedian at the mic, facing the room.
  const stage = patrons(k, [[0, 0.37, -10.75, 0, 2]], false)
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
