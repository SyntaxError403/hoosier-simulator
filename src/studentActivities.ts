import * as T from 'three/webgpu'
import { chains, parts } from './streetParts'
import { smooth } from './site'

const V = T.Vector3
const finish = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.22, roughness: 0.55 })
const black = 0x20242a,
  rubber = 0x13171b,
  aluminum = 0xb8bac0,
  cream = 0xfff5df,
  crimson = 0x9d1227
const scooters: T.Group[] = []
export function scooter(index: number) {
  const i = index % 2
  if (scooters[i]) return scooters[i].clone()
  const group = new T.Group()
  group.name = 'Electric scooter'
  const p = parts(group, finish),
    paint = [0x32ad86, 0xf0a035][i]
  p.box(black, 0, 0.103, 0, 0.199, 0.073, 0.766, 0.022)
  p.box(rubber, 0, 0.144, 0, 0.191, 0.012, 0.685, 0.005)
  for (let n = -5; n <= 5; n++) p.box(0x363737, n * 0.015, 0.151, 0, 0.005, 0.002, 0.655)
  p.rail([0, 0.099, 0.302], [0, 0.327, 0.468], 0.047, paint)
  p.rail([0, 0.196, 0.505], [0, 1.147, 0.395], 0.028, black)
  p.rail([0, 0.311, 0.492], [0, 1.064, 0.404], 0.035, paint)
  for (const h of [0.37, 0.413, 0.946, 1.024])
    p.rail([0, h, 0.528 - h * 0.116], [0, h + 0.019, 0.526 - h * 0.116], 0.038, black)
  p.rail([-0.271, 1.146, 0.395], [0.271, 1.146, 0.395], 0.016, aluminum)
  p.box(black, 0, 1.147, 0.395, 0.096, 0.078, 0.113, 0.018)
  p.box(0xa2d3c9, 0, 1.188, 0.38, 0.058, 0.005, 0.05)
  p.rail([0, 1.15, 0.434], [0, 1.15, 0.464], 0.03, cream)
  for (const s of [-1, 1]) {
    p.box(paint, 0.1 * s, 0.109, 0, 0.004, 0.023, 0.61)
    p.box(cream, 0.103 * s, 0.106, -0.27, 0.003, 0.026, 0.057)
    p.rail([s * 0.138, 1.146, 0.395], [s * 0.28, 1.146, 0.395], 0.024, rubber)
    p.rail([s * 0.112, 1.131, 0.394], [s * 0.128, 1.122, 0.445], 0.012, black)
    p.rail([s * 0.128, 1.122, 0.445], [s * 0.244, 1.111, 0.461], 0.007, black)
    p.rail([s * 0.061, 0.122, -0.481], [s * 0.061, 0.104, -0.274], 0.019, black)
    p.rail([s * 0.057, 0.122, 0.506], [s * 0.057, 0.284, 0.497], 0.018, black)
    for (const z of [-0.481, 0.506]) p.rail([s * 0.026, 0.122, z], [s * 0.078, 0.122, z], 0.017, aluminum)
  }
  p.box(0xdb1a22, 0, 0.202, -0.582, 0.067, 0.039, 0.022, 0.007)
  const cable = new T.CatmullRomCurve3([
    new V(0.12, 1.13, 0.421),
    new V(0.09, 1.03, 0.53),
    new V(0.032, 0.855, 0.51),
    new V(0.015, 0.667, 0.445),
  ])
  p.add(new T.TubeGeometry(cable, 18, 0.004, 6), rubber)
  for (const z of [-0.481, 0.506]) {
    const guard = Array.from(
      { length: 12 },
      (_, k) => new V(0, 0.122 + 0.136 * Math.cos(k * 0.163 - 0.85), z + 0.136 * Math.sin(k * 0.163 - 0.85)),
    )
    p.add(new T.TubeGeometry(new T.CatmullRomCurve3(guard), 14, 0.014, 8).scale(3.1, 1, 1), black)
  }
  p.done()
  for (const z of [-0.481, 0.506]) {
    const w = parts(group, finish)
    w.ring(0.091, 0.031, rubber)
    w.ring(0.082, 0.013, black)
    w.rail([-0.025, 0, 0], [0.025, 0, 0], 0.071, 0x34363b)
    for (const s of [-1, 1]) {
      w.ring(0.065, 0.004, paint, 0.025 * s)
      for (let j = 0; j < 6; j++) {
        const a = (j * Math.PI) / 3
        w.rail(
          [s * 0.026, 0.023 * Math.sin(a), 0.023 * Math.cos(a)],
          [s * 0.026, 0.059 * Math.sin(a + 0.25), 0.059 * Math.cos(a + 0.25)],
          0.004,
          aluminum,
        )
      }
    }
    w.done().position.set(0, 0.122, z)
  }
  scooters[i] = group
  return group.clone()
}

// A printed spread and a laptop have the same footprint on the student's knees.
// Build a single colored mesh per variant. The screen, keys and book margins
// stay readable up close without another large texture per character.
const studies: T.Group[] = []
function study(book: boolean) {
  const i = Number(book)
  if (studies[i]) return studies[i].clone()
  const group = new T.Group()
  group.name = book ? 'Annotated textbook' : 'Laptop'
  const p = parts(group, finish)
  if (book) {
    p.box(crimson, 0, 0.674, 0.273, 0.403, 0.012, 0.266, 0.005)
    for (const side of [-1, 1]) {
      p.box(cream, side * 0.1, 0.692, 0.273, 0.194, 0.027, 0.256, 0.005)
      p.box(0x752033, side * 0.1, 0.707, 0.379, 0.15, 0.002, 0.009)
      for (let j = 0; j < 17; j++) {
        if (j === 7) continue
        p.box(
          j === 5 ? 0xf3c551 : 0x7a7670,
          side * 0.1,
          0.707,
          0.354 - j * 0.011,
          0.147 - (j % 4) * 0.008,
          0.001,
          j === 5 ? 0.009 : 0.002,
        )
      }
    }
    p.box(0x80372a, 0, 0.703, 0.265, 0.006, 0.003, 0.301)
    p.box(0xf4a12a, -0.207, 0.697, 0.32, 0.035, 0.004, 0.028)
  } else {
    p.box(aluminum, 0, 0.681, 0.272, 0.368, 0.018, 0.248, 0.007)
    p.box(0x92989f, 0, 0.691, 0.191, 0.131, 0.002, 0.072)
    p.box(0x363639, 0, 0.691, 0.299, 0.333, 0.002, 0.127)
    for (let r = 0; r < 6; r++)
      for (let k = 0; k < 15; k++) p.box(0x131618, (k - 7) * 0.022, 0.693, 0.248 + r * 0.02, 0.02, 0.003, 0.017)
    p.rail([-0.163, 0.692, 0.389], [0.163, 0.692, 0.389], 0.01, black)
    const tilt = 0.285
    const lid = (color: number, x: number, y: number, d: number, w: number, h: number, t: number, r = 0) =>
      p.box(
        color,
        x,
        0.692 + y * Math.cos(tilt) - d * Math.sin(tilt),
        0.39 + y * Math.sin(tilt) + d * Math.cos(tilt),
        w,
        h,
        t,
        r,
        tilt,
      )
    lid(aluminum, 0, 0.115, 0, 0.367, 0.234, 0.009, 0.004)
    lid(black, 0, 0.115, -0.005, 0.358, 0.222, 0.003)
    lid(0xf2f4f2, 0, 0.116, -0.007, 0.342, 0.202, 0.001)
    lid(crimson, 0, 0.208, -0.008, 0.342, 0.017, 0.001)
    lid(0x426b85, 0.099, 0.133, -0.008, 0.085, 0.093, 0.001)
    for (let j = 0; j < 13; j++)
      lid(0x526470, -0.052, 0.177 - j * 0.011, -0.008, 0.154 - (j % 3) * 0.015, 0.003, 0.001)
    // Cream vinyl trident on a crimson sticker.
    lid(crimson, 0, 0.117, 0.006, 0.056, 0.064, 0.001)
    for (const s of [-1, 0, 1]) lid(cream, 0.014 * s, 0.122, 0.007, 0.005, s ? 0.028 : 0.044, 0.001)
    lid(cream, 0, 0.107, 0.007, 0.032, 0.005, 0.001)
    lid(cream, 0, 0.099, 0.007, 0.013, 0.004, 0.001)
  }
  // A coffee with a snap lid, spiral notebook, pencil and two extra books.
  const x = book ? -0.475 : 0.433,
    seat = 0.472
  for (const [y, c] of [
    [0.014, crimson],
    [0.046, 0x2e4957],
  ]) {
    p.box(c, x, seat + y, 0.014, 0.198, 0.03, 0.254, 0.004)
    p.box(cream, x, seat + y, 0.019, 0.197, 0.021, 0.249)
  }
  p.box(0xdeb045, x + 0.035, seat + 0.067, 0.027, 0.009, 0.01, 0.175)
  p.box(0xf39d9b, x + 0.035, seat + 0.067, 0.118, 0.009, 0.01, 0.013)
  const cup = book ? 0.35 : -0.38
  p.add(new T.CylinderGeometry(0.045, 0.034, 0.136, 24).translate(cup, seat + 0.068, 0.06), cream)
  p.add(new T.CylinderGeometry(0.043, 0.038, 0.062, 24).translate(cup, seat + 0.071, 0.06), crimson)
  p.add(new T.CylinderGeometry(0.046, 0.048, 0.015, 24).translate(cup, seat + 0.141, 0.06), black)
  p.add(new T.CylinderGeometry(0.042, 0.045, 0.011, 24).translate(cup, seat + 0.152, 0.06), black)
  p.done()
  studies[i] = group
  return group.clone()
}

export type Activity = 'scooter' | 'book' | 'laptop'
export function activity(
  actor: T.Group,
  rig: T.Object3D,
  kind: Activity,
  variant: number,
  seat = 0.472,
  shoeLift = 0,
) {
  const ride = kind === 'scooter',
    book = kind === 'book'
  const { hips, bone, sides, pitch, orient } = chains(rig)
  const height = hips.position.y,
    short = height < 0.92
  const prop = ride ? scooter(variant) : study(book)
  actor.add(prop)
  if (!ride) prop.position.y = seat - 0.472
  const h = seat - 0.472
  const axis = sides.map(({ side, hand }) =>
    bone('middle_01_' + (side > 0 ? 'L' : 'R'))
      .getWorldPosition(new V())
      .sub(hand.getWorldPosition(new V()))
      .normalize(),
  )
  hips.position.set(0, ride ? height + 0.109 : 0.622 + h, ride ? -0.077 : 0.018)
  orient(hips, pitch(ride ? 0.09 : 0.2))
  orient(bone('spine'), pitch(ride ? 0.112 : 0.237))
  orient(bone('chest'), pitch(ride ? 0.144 : 0.34))
  orient(bone('neck'), pitch(ride ? 0.15 : 0.502))
  orient(bone('head'), pitch(ride ? 0.065 : book ? 0.853 : 0.704))
  sides.forEach(({ side: s, leg, foot, hand, arm }, i) => {
    const lead = (variant % 2 ? 1 : -1) * s
    const ankle = ride
      ? new V(0.043 * s, short ? 0.23 : 0.233, lead > 0 ? 0.112 : -0.25)
      : new V(0.137 * s, (short ? 0.078 : 0.081) + shoeLift, (short ? 0.348 : 0.39) + 0.049 * lead)
    leg(ankle, new V(0.13 * s, 0, 1))
    orient(foot, new T.Quaternion().setFromAxisAngle(new V(0, 1, 0), s * (ride ? 0.073 : 0.124)))
    const wrist = ride
      ? new V(0.201 * s, 1.19, short ? 0.323 : 0.316)
      : new V((book ? 0.187 : 0.125) * s, (book ? 0.734 : 0.758) + h, (book ? 0.185 : 0.21) + 0.013 * lead)
    arm(wrist, new V(0.29 * s, -0.34, -1))
    const dir = ride ? new V(0, -0.17, 1) : new V(book ? -0.18 * s : -0.42 * s, book ? -0.062 : -0.28, 1)
    const turn = new T.Quaternion().setFromUnitVectors(axis[i], dir.normalize())
    turn.premultiply(new T.Quaternion().setFromAxisAngle(dir, s * (ride ? 0.815 : 0.86)))
    orient(hand, turn)
    for (const finger of ['index', 'middle', 'ring', 'pinky']) {
      const name = (j: number) => bone(finger + '_0' + j + (s > 0 ? '_L' : '_R'))
      name(1).rotateX(ride ? -0.87 : -0.064)
      name(2).rotateX(ride ? -1.04 : -0.076)
      name(3).rotateX(ride ? -0.42 : -0.11)
    }
  })
  const neck = bone('neck'),
    head = bone('head'),
    base = neck.quaternion.clone(),
    look = head.quaternion.clone()
  const face = rig.getObjectByProperty('isSkinnedMesh', true) as T.SkinnedMesh
  const wrists = sides.map(({ hand }) => ({ hand, q: hand.quaternion.clone() }))
  let time = variant * 1.67
  return (dt: number, travel: number, speed = 1) => {
    time += dt
    const beat = time % (6.9 + variant * 0.21)
    const glance = smooth((beat - 3.4) / 0.6) * (1 - smooth((beat - 4.65) / 0.51))
    const blink = time % (3.64 + variant * 0.12)
    if (face.morphTargetInfluences?.length)
      face.morphTargetInfluences[0] = smooth(blink / 0.067) * (1 - smooth((blink - 0.074) / 0.12))
    neck.quaternion.copy(base)
    neck.rotateX(Math.sin(time * 2.37) * 0.014 - glance * (ride ? 0.025 : 0.245))
    head.quaternion.copy(look)
    head.rotateY(Math.sin(time * 1.3) * 0.025 + glance * (variant % 2 ? -0.32 : 0.3))
    if (ride) {
      prop.children[1].rotation.x = prop.children[2].rotation.x = travel / 0.122
      head.rotateX(0.025 * (1 - speed) + 0.008 * Math.sin(travel * 4))
    } else if (!book) {
      for (const [j, { hand, q }] of wrists.entries()) {
        hand.quaternion.copy(q)
        hand.rotateX(0.043 * Math.sin(time * (j ? 15 : 18) + j) * (1 - glance))
      }
    }
  }
}

// Fit the crown to the head bone, so the brim follows glances and nods.
// One shared mesh per color, with the vent slots, seams and emblem in the mesh.
const hats = new Map<number, T.Group>()
export function headwear(rig: T.Object3D, style: number) {
  const head = rig.getObjectByName('head')!
  if (!hats.has(style)) {
    const group = new T.Group(),
      cap = parts(group, finish)
    const helmet = style === 2
    const color = [0x9c1328, 0xefe4d3, 0x383b42][style]
    const threads = style === 0 ? cream : crimson
    const rx = helmet ? 0.107 : 0.093,
      ry = helmet ? 0.122 : 0.112,
      rz = helmet ? 0.142 : 0.126
    cap.add(
      new T.SphereGeometry(1, 32, 17, 0, Math.PI * 2, 0, 1.67).scale(rx, ry, rz).translate(0, 0.098, -0.004),
      color,
    )
    cap.add(
      new T.TorusGeometry(1, 0.039, 9, 32)
        .rotateX(Math.PI / 2)
        .scale(rx, ry, rz)
        .translate(0, 0.087, -0.004),
      helmet ? rubber : color,
    )
    if (helmet) {
      for (const s of [-1, 1]) {
        for (const z of [-0.05, 0.054])
          cap.rail([s * 0.087, 0.091, z], [s * 0.075, -0.017, 0.039], 0.004, rubber)
        cap.rail([s * 0.075, -0.017, 0.039], [s * 0.03, -0.065, 0.038], 0.004, rubber)
        for (const side of [0.24, 0.59]) {
          const a = Math.asin(side) * s
          cap.add(
            new T.SphereGeometry(1, 14, 9)
              .scale(0.011, 0.008, 0.059)
              .rotateZ(-a)
              .translate(Math.sin(a) * rx, 0.098 + Math.cos(a) * ry, -0.009),
            rubber,
          )
        }
      }
      cap.box(cream, 0, 0.113, -0.145, 0.049, 0.009, 0.002)
    } else {
      const brim = new T.SphereGeometry(1, 32, 12).scale(0.096, 0.006, 0.068)
      const bp = brim.attributes.position
      for (let i = 0; i < bp.count; i++) bp.setY(i, bp.getY(i) - 2.19 * bp.getX(i) ** 2 - 0.096 * bp.getZ(i))
      brim.computeVertexNormals()
      cap.add(brim.translate(0, 0.099, 0.13), color)
      cap.add(new T.SphereGeometry(0.008, 12, 6).translate(0, 0.211, -0.004), color)
      for (let j = 0; j < 6; j++) {
        const theta = (j * Math.PI) / 3 + 0.52
        const seam = Array.from({ length: 9 }, (_, k) => {
          const a = (k * Math.PI) / 16
          return new V(
            Math.cos(a) * rx * Math.sin(theta),
            0.098 + ry * Math.sin(a),
            Math.cos(a) * rz * Math.cos(theta) - 0.004,
          )
        })
        cap.add(new T.TubeGeometry(new T.CatmullRomCurve3(seam), 10, 0.0013, 5), style ? 0xc6b6a3 : 0x841328)
      }
      for (const s of [-1, 0, 1]) {
        cap.box(threads, 0.015 * s, s ? 0.146 : 0.143, 0.113, 0.006, s ? 0.024 : 0.05, 0.003, 0, -0.34)
        cap.box(threads, 0.015 * s, s ? 0.159 : 0.165, 0.107, 0.011, 0.004, 0.003, 0, -0.34)
      }
      cap.box(threads, 0, 0.133, 0.117, 0.035, 0.005, 0.003)
      cap.box(threads, 0, 0.118, 0.122, 0.015, 0.005, 0.003)
    }
    cap.done()
    hats.set(style, group)
  }
  const hat = hats.get(style)!.clone()
  hat.scale.setScalar(rig.getObjectByName('eye_L')!.position.x / 0.03186)
  // The bob is wider than the skull at the temples. Clear the hairline
  // without making the crown taller or moving the visor over the eyes.
  const portrait = rig.getObjectByProperty('isSkinnedMesh', true)?.userData.campusId
  if (portrait === 3 && style !== 2) {
    hat.scale.x *= 1.17
    hat.scale.z *= 1.076
    hat.position.z = -0.004
  }
  head.add(hat)
}
