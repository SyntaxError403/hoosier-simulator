import * as T from 'three/webgpu'
import { studentRig, contactTexture } from './life'
import { chains } from './streetParts'
import type { Rooms } from './innovatesWalk'

const V = T.Vector3,
  E = Math.PI / 2,
  W = -E,
  N = Math.PI,
  S = 0
type Work = 'keyboard' | 'board' | 'pitch' | 'listen' | 'talk' | 'sofa'
type Place = [Work, number, number, number]
// Floor-local chair centers. Positive Z is forward in the student rigs.
const downstairs: Place[] = [
  ['keyboard', -8.96, -7.95, W],
  ['board', -9.57, -11.34, N],
  ['sofa', 4.55, -5.58, N],
  ['sofa', 7.2, -7.22, W],
  ['keyboard', 6.838, -13.198, N],
  ['talk', -3.269, -20.676, E],
  ['talk', -0.281, -20.676, W],
  ['talk', -0.281, -22.312, W],
  ['board', 6.49, -20.452, N],
  ['talk', 5.193, -18.19, E],
  ['keyboard', -7.945, -17.602, W],
  ['keyboard', -7.945, -19.225, W],
  ['keyboard', -9.298, -23.67, W],
  ['keyboard', -9.298, -26.74, W],
  ['keyboard', -9.257, -34.123, W],
  ['keyboard', 4.762, -25.157, E],
  ['keyboard', 7.212, -28.672, W],
  ['keyboard', 7.212, -32.008, W],
  ['keyboard', -3.279, -28.819, E],
  ['keyboard', -0.171, -28.819, W],
  ['keyboard', -3.679, -31.881, S],
  ['keyboard', 0.19, -31.881, S],
  ['sofa', 6.46, -37.4, S],
  ['sofa', 7.22, -36.018, W],
]
const upstairs: Place[] = [
  ['keyboard', 3.71, -9.581, W],
  ['keyboard', 5.42, -9.941, S],
  ['board', 7.12, -6.68, E],
  ['keyboard', -4.5, -7.529, N],
  ['keyboard', -4.5, -9.994, S],
  ['talk', -10.077, -10.846, E],
  ['talk', -10.077, -10.072, E],
  ['talk', -9.565, -15.35, W],
  ['talk', -9.565, -17.25, W],
  ['sofa', 7.12, -17.12, W],
  ['sofa', 3.92, -19.89, E],
  ['pitch', -10.09, -20.97, E + 0.38],
  ['pitch', -9.77, -23.96, E - 0.32],
  ['listen', -6.997, -23.54, W],
  ['listen', -6.997, -22.664, W],
  ['listen', -3.957, -22.664, W],
  ['listen', -3.957, -19.52, W],
  ['listen', -0.938, -23.54, W],
  ['listen', -0.938, -20.396, W],
  ['board', 5.24, -26.848, N],
  ['sofa', 4.63, -22.42, N],
  ['board', 7.12, -29.42, E],
  ['talk', 4.56, -31.008, E],
  ['talk', -8.171, -35.85, W],
  ['talk', 5.72, -34.93, N],
]

function slide(title: string, subtitle: string, bars: number[]) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 576
  const c = canvas.getContext('2d')!
  c.fillStyle = '#142839'
  c.fillRect(0, 0, 1024, 576)
  c.fillStyle = '#79e2bf'
  c.font = 'bold 30px Arial'
  c.fillText('IU INNOVATES     /     DEMO DAY', 60, 76)
  c.fillStyle = 'white'
  c.font = 'bold 83px Arial'
  c.fillText(title, 56, 201, 910)
  c.font = '39px Arial'
  c.fillText(subtitle, 60, 266, 908)
  bars.forEach((height, i) => {
    c.fillStyle = i === bars.length - 1 ? '#ffbd63' : '#62caba'
    c.fillRect(60 + 92 * i, 517 - height, 70, height)
  })
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return new T.MeshBasicMaterial({ map, toneMapped: false })
}

// Solve both ends of each gesture in bind space. Only interpolate the joints
// during playback, so a room full of people doesn't need a live IK solver.
export function animateFounder(model: T.Object3D, work: Work, id: number) {
  const { hips, bone, sides, pitch, orient } = chains(model)
  const writer = work === 'board',
    speaker = work === 'pitch',
    desk = work === 'keyboard'
  const seated = !writer && !speaker
  const head = bone('head')
  const axes = sides.map(({ hand, side }) =>
    bone('middle_01_' + (side > 0 ? 'L' : 'R'))
      .getWorldPosition(new V())
      .sub(hand.getWorldPosition(new V()))
      .normalize(),
  )
  if (seated) {
    hips.position.set(0, work === 'sofa' ? 0.586 : 0.62, 0)
    orient(hips, pitch(0.1))
    for (const { leg, foot, side: s } of sides) {
      leg(new V(s * 0.14, 0.087, 0.37 + s * 0.032), new V(s * 0.12, 0, 1))
      orient(foot, pitch(0))
    }
  }
  const lean = desk ? 0.17 + (id % 5) * 0.033 : writer ? 0.09 : seated ? 0.105 : 0.03
  orient(bone('spine'), pitch(lean * 0.65))
  orient(bone('chest'), pitch(lean))
  orient(bone('neck'), pitch(lean))
  orient(head, pitch(desk ? 0.27 : work === 'talk' ? 0.17 : 0.04))
  const base = head.quaternion.clone()
  const arms = sides.map(({ side: s, arm, hand }, i) => {
    const suffix = s > 0 ? '_L' : '_R'
    const nodes = [bone('upperarm' + suffix), bone('forearm' + suffix), hand]
    const poses = [0, 1].map((k) => {
      let target = new V(0.16 * s, 0.81 + 0.035 * k, 0.345)
      if (desk) target.set((0.1 + k * 0.017) * s, 0.812 + 0.018 * k, 0.451 + 0.027 * k)
      if (work === 'talk' && i === id % 2) target.set(s * (0.16 + 0.105 * k), 0.825 + 0.26 * k, 0.366)
      if (work === 'sofa') target.set(0.14 * s, 0.694, 0.26 + 0.03 * k)
      if (writer) target = s < 0 ? new V(-0.25 + 0.18 * k, 1.45 + 0.14 * k, 0.48) : new V(0.26, 0.93, 0.13)
      if (speaker) target = new V(s * (0.24 + 0.16 * k), 1.02 + 0.33 * k, 0.28 + 0.09 * k)
      arm(target, new V(s * 0.38, -0.7, -1))
      orient(
        hand,
        new T.Quaternion().setFromUnitVectors(
          axes[i],
          new V(-0.24 * s, writer && s < 0 ? 0.35 : speaker ? 0.18 : -0.1, 1).normalize(),
        ),
      )
      return nodes.map((n) => n.quaternion.clone())
    })
    if (writer && s < 0) {
      const marker = new T.Mesh(
        new T.CylinderGeometry(0.012, 0.012, 0.155, 10),
        new T.MeshStandardMaterial({ color: 0x174993 }),
      )
      marker.rotation.x = Math.PI / 2
      marker.position.copy(hand.getWorldPosition(new V())).add(new V(0.02, 0.03, 0.052))
      hand.attach(marker)
    }
    return (t: number, pause: number) => {
      const phase = desk ? 13 + ((id + i) % 7) : writer ? 4.8 : speaker ? 1.57 : 1.4
      const k =
        (0.5 + 0.5 * Math.sin(t * phase + i * 2.2)) * (1 - pause) +
        pause * (0.11 + 0.07 * Math.sin(t * 2 + i))
      nodes.forEach((node, j) => node.quaternion.slerpQuaternions(poses[0][j], poses[1][j], k))
    }
  })
  return (time: number) => {
    const t = time + id * 2.43
    // A short pause to read the screen between bursts of typing.
    const pause = desk ? T.MathUtils.smoothstep(Math.sin(t * (0.65 + (id % 5) * 0.07)), 0.38, 0.87) : 0
    head.quaternion.copy(base)
    head.rotateY((work === 'listen' ? 0.18 : 0) + (desk ? 0.04 : 0.16) * Math.sin(t * 0.94))
    head.rotateX(0.043 * Math.sin(t * 2.2) - pause * 0.16)
    for (const arm of arms) arm(t, pause)
  }
}

function planningBoard() {
  const canvas = document.createElement('canvas')
  canvas.width = 1280
  canvas.height = 480
  const c = canvas.getContext('2d')!
  c.fillStyle = '#f8f9f7'
  c.fillRect(0, 0, 1280, 480)
  c.lineWidth = 4
  c.lineCap = 'round'
  c.font = 'bold 48px "Bradley Hand", cursive'
  c.fillStyle = '#913345'
  c.fillText('LoopCart   /   Return flow', 68, 82)
  c.textAlign = 'center'
  for (const [i, title] of ['Scan tote', 'Drop off', 'Get credit'].entries()) {
    const x = 226 + i * 408
    c.strokeStyle = i === 1 ? '#a7283a' : '#275698'
    c.beginPath()
    c.ellipse(x, 224, 150, 64, 0.03 - i * 0.027, 0, Math.PI * 2)
    c.stroke()
    c.fillStyle = '#253752'
    c.fillText(title, x, 240, 251)
    if (i < 2) {
      c.beginPath()
      c.moveTo(x + 156, 220)
      c.lineTo(x + 246, 220)
      c.lineTo(x + 222, 204)
      c.moveTo(x + 246, 220)
      c.lineTo(x + 224, 234)
      c.stroke()
    }
  }
  c.font = '40px "Bradley Hand", cursive'
  c.fillText('Pilot sites      •      IMU      /      Wells Library      /      Kirkwood', 640, 400)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return new T.MeshStandardMaterial({ map })
}

export function founders(two: T.Group, three: T.Group, rooms: Rooms) {
  const plan = planningBoard()
  for (const [x, y, z, yaw, w, h] of [
    [5.12, 1.579, -27.451, S, 3.33, 1.15],
    [7.723, 1.529, -29.436, W, 2.79, 1.22],
    [7.723, 1.57, -6.7, W, 2.24, 1.07],
  ]) {
    const board = new T.Mesh(new T.PlaneGeometry(w, h), plan)
    board.position.set(x, y, z)
    board.rotation.y = yaw
    three.add(board)
  }
  const slides = [
    slide('LoopCart', 'Reusable delivery totes for campus', [38, 52, 48, 90, 112, 123, 120, 151, 164, 196]),
    slide('Pilot returns', 'Totes returned each week', [21, 48, 78, 91, 131, 142, 144, 165, 176, 204]),
    slide('Next stop', 'Three more campus pickup sites', [50, 50, 50, 92, 92, 137, 137, 137, 182, 182]),
  ]
  const screen = new T.Mesh(new T.PlaneGeometry(2.275, 1.26), slides[0])
  screen.position.set(-10.736, 1.42, -22.65)
  screen.rotation.y = E
  screen.name = 'Demo Day · LoopCart'
  three.add(screen)
  const shadow = new T.MeshBasicMaterial({
    map: contactTexture(),
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
  })
  const patch = new T.PlaneGeometry(1.12, 0.8).rotateX(-Math.PI / 2)
  const actors = [two, three].flatMap((floor, index) =>
    (index ? upstairs : downstairs).map(([work, x, z, yaw], i) => {
      const actor = new T.Group()
      actor.position.set(x, 0, z)
      actor.rotation.y = yaw
      actor.name = 'Founder · ' + work
      floor.add(actor)
      const standing = work === 'board' || work === 'pitch'
      if (standing) {
        const blocks = index ? rooms.three : rooms.two
        blocks.push([x - 0.19, x + 0.19, z - 0.19, z + 0.19])
        const spot = new T.Mesh(patch, shadow)
        spot.position.y = 0.032
        actor.add(spot)
      }
      const id = i + index * downstairs.length
      let tick: ReturnType<typeof animateFounder> | undefined
      let requested = false
      return (time: number, frustum: T.Frustum, sphere: T.Sphere) => {
        if (!floor.visible) return
        actor.getWorldPosition(sphere.center)
        sphere.center.y += standing ? 0.9 : 0.7
        actor.visible = frustum.intersectsSphere(sphere)
        if (!actor.visible) return
        if (!requested) {
          requested = true
          studentRig((id * 7) % 12)
            .then(({ model }) => {
              tick = animateFounder(model, work, id)
              tick(time)
              actor.add(model)
            })
            .catch((error) => console.warn('Founder unavailable', error))
        }
        tick?.(time)
      }
    }),
  )
  const frustum = new T.Frustum(),
    matrix = new T.Matrix4(),
    sphere = new T.Sphere(new V(), 1.16)
  let time = 0
  return (dt: number, camera: T.PerspectiveCamera) => {
    time += dt
    screen.material = slides[Math.floor(time / 9) % slides.length]
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(
      matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
      camera.coordinateSystem,
    )
    for (const actor of actors) actor(time, frustum, sphere)
  }
}
