import * as T from 'three/webgpu'
import { foot, hoop, goalLine } from './arenaFloor'
import { type Kit, type XYZ, crimson, enamel, pearl, iron, pi } from './arenaKit'

export function courtside(k: Kit) {
  const { box, glints, graphics: g, glazing, pole, group } = k
  const rimMat = new T.MeshStandardMaterial({ color: 0xe35114, roughness: 0.34 })
  const rimGeo = new T.TorusGeometry((9 * foot) / 12 + 0.009, 0.009, 10, 64).rotateX(pi / 2)
  const red = 0xb51329
  for (const end of [-1, 1]) {
    const yaw = end < 0 ? 0 : pi
    const behind = goalLine - 4 * foot
    const H = 10 * foot
    const face = behind * end
    // Mobile stanchions, wheel housings, pad covers and overhead brace.
    box(iron, 0, 0.102, end * 16.32, 1.443, 0.194, 2.162)
    box(crimson, 0, 0.395, end * 16.33, 1.519, 0.587, 2.19)
    box(enamel, 0, 0.69, end * 16.32, 1.51, 0.054, 2.196)
    for (const s of [-1, 1]) {
      box(red, s * 0.523, 1.05, end * 16.13, 0.21, 1.126, 1.81, 0, 1, k.solid, 0, s * 0.337)
      box(0x2a2324, s * 0.7, 0.119, end * 17.25, 0.159, 0.235, 0.263)
      pole(pearl, [s * 0.211, 3.44, end * 15.8], [s * 0.706, 3.16, face], 0.04)
      pole(pearl, [s * 0.207, 3.67, end * 15.19], [s * 0.691, 3.807, face], 0.039)
      pole(pearl, [s * 0.165, 2.8, end * 16.13], [s * 0.17, 3.53, end * 14.39], 0.064)
    }
    box(red, 0, 1.865, end * 15.834, 0.78, 2.54, 1.307)
    box(red, 0, 1.126, end * 16.19, 0.967, 0.88, 1.682)
    box(pearl, 0, 3.118, end * 15.88, 0.59, 0.24, 0.979)
    box(pearl, 0, 3.493, end * 14.623, 0.433, 0.235, 2.994, 0, 1, glints, end * 0.039)
    box(pearl, 0, 3.127, end * 15.91, 0.405, 1.1, 0.458, 0, 1, glints, -end * 0.46)
    g.sign(g.logo, 0, 2.165, end * 15.16, 0.747, 0.512, yaw, 'paint')
    g.sign(g.seat, 0, 0.408, end * 15.212, 1.324, 0.371, yaw, 'paint')
    for (const side of [-1, 1])
      g.sign(g.logo, 0.401 * side, 2.18, end * 15.843, 1.115, 0.68, (side * pi) / 2, 'paint')
    // Transparent six-foot glass, white aiming rectangle and regulation ring.
    const width = 6 * foot,
      height = 3.5 * foot,
      base = 9.5 * foot
    box(0xbcd2e3, 0, base + height / 2, face, width, height, 0.029, 0, 1, glazing)
    for (const s of [-1, 1]) {
      box(iron, (s * width) / 2, base + height / 2, face, 0.051, height + 0.036, 0.059)
      box(pearl, s * (width / 2 - 0.05), base + height / 2, face - end * 0.023, 0.043, height - 0.035, 0.027)
      box(pearl, s * 0.285, H + 0.214, face - end * 0.027, 0.041, 0.463, 0.026)
    }
    for (const y of [base, base + height]) {
      box(iron, 0, y, face, width + 0.048, 0.048, 0.074)
      box(pearl, 0, y + (y === base ? 0.047 : -0.047), face - end * 0.023, width - 0.066, 0.044, 0.031)
    }
    for (const y of [H, H + 0.421]) box(pearl, 0, y, face - end * 0.027, 0.612, 0.041, 0.028)
    box(iron, 0, base - 0.035, face, width + 0.136, 0.092, 0.164)
    box(0xf05413, 0, H - 0.021, face - end * 0.078, 0.125, 0.054, 0.156)
    box(0xc2431b, 0, H - 0.096, face - end * 0.048, 0.221, 0.176, 0.05)
    const rim = new T.Mesh(rimGeo, rimMat)
    rim.position.set(0, H - 0.009, end * hoop)
    group.add(rim)
    hangNet(group, end)
    // Backboard-mounted translucent rails and the game and shot clocks.
    for (const a of [-1, 1])
      pole(iron, [a * 0.19, 3.5, face + end * 0.091], [a * 0.219, 4.452, face + end * 0.091], 0.022)
    box(iron, 0, 4.534, face + end * 0.086, 0.78, 0.622, 0.186)
    g.sign(g.clock, 0, 4.534, face - end * 0.024, 0.725, 0.577, yaw)
  }
  function chair(x: number, z: number, angle: number) {
    const point = (u: number, h: number, v: number): XYZ => [
      x + Math.cos(angle) * u + Math.sin(angle) * v,
      h,
      z - Math.sin(angle) * u + Math.cos(angle) * v,
    ]
    for (const s of [-1, 1]) {
      pole(enamel, point(s * 0.201, 0.019, 0.243), point(s * 0.201, 0.831, -0.281), 0.015)
      pole(enamel, point(s * 0.212, 0.015, -0.257), point(s * 0.212, 0.434, 0.185), 0.015)
      box(iron, ...point(s * 0.212, 0.014, -0.254), 0.044, 0.025, 0.047)
      box(iron, ...point(s * 0.201, 0.014, 0.237), 0.044, 0.025, 0.047)
    }
    pole(enamel, point(-0.203, 0.134, -0.159), point(0.203, 0.134, -0.159), 0.016)
    box(crimson, ...point(0, 0.457, 0), 0.445, 0.082, 0.422, angle)
    box(crimson, ...point(0, 0.771, -0.251), 0.469, 0.241, 0.066, angle)
    g.sign(g.seat, ...point(0, 0.772, -0.211), 0.405, 0.132, angle, 'paint')
  }
  for (const side of [-1, 1]) {
    const angle = (-side * pi) / 2
    for (let j = -24; j <= 24; j++) {
      if (side < 0 && Math.abs(j) < 8) continue
      chair(side * 9.209, j * 0.55, angle)
    }
    for (const end of [-1, 1])
      for (let j = 0; j < 10; j++) chair(side * (2.512 + 0.544 * j), end * 18.364, end < 0 ? 0 : pi)
  }
  // The scorer's table carries a bank of synchronized LED displays.
  box(iron, -9.277, 0.449, 0, 0.864, 0.892, 7.98)
  box(0xe6ded3, -9.277, 0.927, 0, 0.944, 0.053, 8.16)
  for (const end of [-1, 1]) {
    g.sign(g.seat, -8.827, 0.463, end * 2.14, 3.162, 0.76, pi / 2)
    for (let j = 0; j < 3; j++) {
      const z = end * (0.67 + j * 1.14)
      box(iron, -9.197, 1.143, z, 0.086, 0.316, 0.456, 0, 1, k.solid, 0, 0.13)
      pole(iron, [-9.178, 0.962, z], [-9.178, 1.126, z], 0.033)
    }
  }
  g.sign(g.logo, -8.826, 0.453, 0, 0.942, 0.77, pi / 2)
}

// The top 12 knots stay tied to the rim. Successive rows flare as the ball
// drops, then swing back under tension. One small instance batch per hoop.
function hangNet(group: T.Group, end: number) {
  const cords = new T.InstancedMesh(
    new T.CylinderGeometry(0.0038, 0.0038, 1, 6, 1, true),
    new T.MeshStandardMaterial({ color: pearl, roughness: 0.85 }),
    144,
  )
  cords.position.set(0, 10 * foot - 0.024, end * hoop)
  cords.name = 'Basket net'
  cords.instanceMatrix.setUsage(T.DynamicDrawUsage)
  group.add(cords)
  const obj = new T.Object3D(),
    up = new T.Vector3(0, 1, 0),
    tangent = new T.Vector3()
  const knots = Array.from({ length: 84 }, () => new T.Vector3())
  const widths = [0.227, 0.186, 0.149, 0.126, 0.121, 0.127, 0.135]
  const heights = [0, 0.119, 0.195, 0.253, 0.311, 0.369, 0.426]
  function update(time: number, swayX: number, swayZ: number) {
    const pull = Math.sin(21 * time) * Math.exp(-5.3 * time)
    const wave = Math.sin(13 * time) * Math.exp(-4.9 * time)
    for (let j = 0; j < 7; j++) {
      const offset = heights[j] / 0.426
      const flare = Math.exp(-(((offset - time * 8) / 0.45) ** 2)) * Math.min(1, time * 42)
      const r = widths[j] + offset * (0.041 * flare + 0.013 * pull)
      for (let i = 0; i < 12; i++) {
        const angle = ((i + 0.5 * (j % 2)) * pi) / 6
        knots[12 * j + i].set(
          r * Math.cos(angle) + swayX * wave * offset,
          -heights[j] * (1 + 0.21 * pull),
          r * Math.sin(angle) + swayZ * wave * offset,
        )
      }
    }
    let k = 0
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 12; i++)
        for (let step = 0; step < 2; step++) {
          const a = knots[j * 12 + i]
          const b = knots[(j + 1) * 12 + ((i + 12 + (j % 2 ? step : -step)) % 12)]
          tangent.subVectors(b, a)
          obj.position.lerpVectors(a, b, 0.5)
          obj.scale.y = tangent.length()
          obj.quaternion.setFromUnitVectors(up, tangent.normalize())
          obj.updateMatrix()
          cords.setMatrixAt(k++, obj.matrix)
        }
    cords.instanceMatrix.needsUpdate = true
  }
  update(0, 0, 0)
  cords.boundingSphere = new T.Sphere(new T.Vector3(0, -0.23, 0), 0.58)
  cords.userData.swing = update
}
