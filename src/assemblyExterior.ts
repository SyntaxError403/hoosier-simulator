import { atlasContext } from './atlas'
import * as T from 'three/webgpu'
import { m, material, box, add, type Mat } from './builder'
import { assembly, level } from './site'

// The glass south lobby follows the recess of the mapped wall. The red
// INDIANA panels are behind the curtain wall, visible between the fins.
export function southLobby(outside: T.Group, outline: number[][]) {
  const X = assembly[0],
    Z = -1536.35,
    Y = level(X, Z)
  const granite = material(0xc7c5be, 'concrete', 0.91, 0, 0.24)
  const charcoal = material(0x272931, '', 0.36, 0.4)
  const silver = material(0xcac8c1, '', 0.29, 0.59)
  const glass = material(0x395064, '', 0.125, 0.36)
  const b = (
    mat: Mat,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    yaw = 0,
    shade = 1,
    edge = 0,
  ) => box(mat, X + x, Y + y, Z + z, w, h, d, edge, shade, yaw, mat === granite ? 4.1 : 2.9)
  // Limestone wings and arena shell. Retain each mapped return along the sides.
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      q = outline[(i + 1) % outline.length]
    const u = (a[0] + q[0]) / 2 - X,
      v = (a[1] + q[1]) / 2 - Z
    if (v > -5 && Math.abs(u) < 27) continue
    const w = Math.hypot(q[0] - a[0], q[1] - a[1])
    const yaw = -Math.atan2(q[1] - a[1], q[0] - a[0])
    const h = v > -9 ? 13 : 22
    b(granite, u, (h - 5) / 2, v, w + 0.18, h + 5, 0.44, yaw, 0.96)
    b(charcoal, u, h, v, w + 0.23, 0.24, 0.53, yaw)
  }
  b(granite, 0, 7.8, -57, 84, 24, 89)
  b(granite, 0, 16.5, -57, 76, 19.6, 70)
  for (const side of [-1, 1]) {
    b(granite, side * 34.8, 12.85, -9, 14.6, 24, 26, -side * 0.3)
    b(glass, side * 25.25, 6.3, -2.5, 8.8, 14.2, 16, -side * 0.25)
    b(charcoal, side * 25.2, 4.1, 5.8, 8.75, 0.29, 2.9, -side * 0.25)
    for (let j = 0; j < 6; j++) b(silver, side * (21.4 + j * 1.4), 6.7, 5.8 + (j - 2) * 0.36, 0.085, 13.5, 0.17)
    for (let j = 0; j < 6; j++) b(charcoal, side * 25.25, 1.74 + j * 2.28, 5.88, 8.8, 0.126, 0.17, -side * 0.25)
  }
  const ink = document.createElement('canvas')
  const ctx = atlasContext(ink, 2048, 320)
  const gradient = ctx.createLinearGradient(0, 0, 0, 320)
  gradient.addColorStop(0, '#790614')
  gradient.addColorStop(0.34, '#d10d29')
  gradient.addColorStop(1, '#6c0615')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 2048, 320)
  ctx.fillStyle = '#fff5df'
  ctx.textAlign = 'center'
  ctx.font = 'bold 174px Georgia,serif'
  Array.from('INDIANA').forEach((letter, i) => ctx.fillText(letter, ((i + 0.5) * 2048) / 7, 213))
  const print = material(0xffffff, '', 0.88)
  const map = new T.CanvasTexture(ink)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  print.map = map
  print.emissiveMap = map
  print.emissive.set(0x786965)
  const windows = new T.MeshPhysicalMaterial({
    color: 0x7ba0bc,
    metalness: 0.25,
    roughness: 0.18,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
    side: T.DoubleSide,
  })
  const pane = new T.PlaneGeometry(3.86, 10.94)
  const face = (u: number) => u * u * 0.00805
  const width = 42 / 11
  for (let i = -5.5; i <= 5.5; i++) {
    const x = i * width,
      z = face(x)
    const yaw = -Math.atan(0.0161 * x)
    b(m.stone, x, 10.4, z + 0.038, 0.51, 13.1, 1.26, yaw, 0.94, 0.044)
    b(silver, x, 10, z + 0.688, 0.55, 12.55, 0.053, yaw)
    if (i === 5.5) continue
    const u = x + width / 2,
      v = face(u),
      angle = -Math.atan(0.0161 * u),
      w = width / Math.cos(angle)
    b(granite, u, 10.1, v - 5.05, w + 0.3, 12, 1, angle, 0.78)
    b(charcoal, u, 15.96, v - 2.63, w + 0.13, 0.38, 5.94, angle)
    b(m.cast, u, 4.02, v - 2.37, w + 0.15, 0.23, 8.73, angle)
    b(charcoal, u, 4.1, v + 1.85, w + 0.15, 0.37, 0.32, angle)
    b(charcoal, u, 12.51, v, w + 0.15, 0.43, 0.54, angle)
    const panel = new T.Mesh(pane, windows)
    panel.position.set(X + u, Y + 9.81, Z + v + 0.12)
    panel.rotation.y = angle
    outside.add(panel)
    for (const h of [4.42, 7.18, 10.16, 12.41, 15.33]) b(silver, u, h, v + 0.17, w, 0.065, 0.125, angle)
    b(silver, u, 9.91, v + 0.21, 0.066, 11.11, 0.12, angle)
    for (let j = 0; j < 2; j++) {
      const dx = u + ((j - 0.5) * width) / 2,
        dz = face(dx) - 0.46
      const opening = Math.abs(dx) > 6.2 && Math.abs(dx) < 19.1
      b(glass, dx, 1.46, dz, w / 2, 3.92, 0.24, angle, opening ? 0.91 : 0.66)
      b(charcoal, dx, 2.58, dz + 0.16, w * 0.51, 0.13, 0.19, angle)
      b(silver, dx + width / 4, 1.77, face(dx + width / 4) - 0.26, 0.1, 4.13, 0.17)
      b(charcoal, dx, 3.28, dz + 0.15, 0.065, 1.23, 0.11)
      if (!opening) continue
      for (const side of [-1, 1]) {
        b(silver, dx + side * 0.049, 1.24, dz + 0.22, 0.063, 2.57, 0.085)
        b(silver, dx + side * 0.185, 1.05, dz + 0.34, 0.036, 0.57, 0.05)
        b(silver, dx + side * 0.535, 0.12, dz + 0.21, 1.02, 0.25, 0.11, angle)
        b(silver, dx + side * 0.535, 1.07, dz + 0.21, 1.03, 0.076, 0.08, angle)
      }
    }
  }
  // The print is recessed and curved with the lobby.
  const lettering = new T.PlaneGeometry(29.25, 6.6, 36, 1)
  const pos = lettering.attributes.position
  for (let i = 0; i < pos.count; i++) pos.setZ(i, face(pos.getX(i)))
  lettering.computeVertexNormals()
  add(lettering, print, [X, Y + 8.01, Z - 2.48], 1, 1, false)
  b(charcoal, 0, 1.4, -3, 43, 5, 0.68)
  const plaza = new T.PlaneGeometry(46, 29, 28, 24).rotateX(-Math.PI / 2)
  const pts = plaza.attributes.position
  for (let i = 0; i < pts.count; i++) pts.setY(i, level(X + pts.getX(i), Z + pts.getZ(i) + 14.3) + 0.04)
  plaza.computeVertexNormals()
  add(plaza, m.cast, [X, 0, Z + 14.3], 0.92, 3.14)
  for (const side of [-1, 1]) {
    for (const z of [8, 16, 23]) {
      const x = side * (z < 9 ? 14 : z < 20 ? 10 : 7.6)
      const base = level(X + x, Z + z) - Y
      b(charcoal, x, base + 1.57, z, 0.133, 3.14, 0.133)
      b(m.white, x, base + 3.51, z, 0.164, 0.74, 0.164)
      b(charcoal, x, base + 3.92, z, 0.203, 0.08, 0.203)
      b(charcoal, x, base + 0.26, z, 0.23, 0.52, 0.23)
    }
  }
}
